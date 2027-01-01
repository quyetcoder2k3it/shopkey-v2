<?php

namespace App\Class;

use RuntimeException;

/** MSB web login (Keycloak + OOB confirmation). */
class MSB
{
    private const HOST = 'https://digibank-identity-retail.msb.com.vn';
    private const CLIENT_ID = 'bb-web-client';
    private const REDIRECT_URI = 'https://digibank.msb.com.vn/select-context';
    private array $cookies = [];
    private ?string $userContext = null;

    private const API = 'https://digibank.msb.com.vn/api';

    private function ensureContext(string $token): void
    {
        $this->ensurePublicSession($token);
        if ($this->userContext !== null) {
            return;
        }
        // MSB checks the service-agreement context before allowing account/transaction APIs.
        $agreements = $this->api('/access-control/client-api/v3/accessgroups/user-context/service-agreements?from=0&size=8', $token);
        $contextId = $this->find($agreements, ['serviceAgreementId', 'serviceAgreementID'])
            ?: (is_array($agreements) && isset($agreements[0]['id']) ? $agreements[0]['id'] : null)
            ?: $this->jwtClaim($token, 'leid');
        if ($contextId) {
            try {
                $this->api('/access-control/client-api/v3/accessgroups/service-agreements/context', $token, 'PUT', ['serviceAgreementId' => $contextId]);
            } catch (RuntimeException $e) {
            }
            $this->userContext = (string) $contextId;
        }
    }

    public function getAccountSnapshot(string $token, ?string $accountNumber = null): array
    {
        $this->ensureContext($token);
        $data = $this->api('/user-manager/client-api/v2/users/me', $token);
        $arrangementId = null;
        if ($accountNumber) {
            $arrangement = $this->api('/arrangement-manager-extension/client-api/v1/arrangements/' . rawurlencode($accountNumber), $token);
            $arrangementId = $arrangement['id'] ?? null;
            $data = array_merge($data, $arrangement);
        }
        return [
            'account_name' => (string) ($this->find($data, ['fullName', 'name', 'customerName', 'givenName']) ?? ''),
            'account_number' => (string) ($this->find($data, ['accountNumber', 'accountNo', 'account_number', 'externalArrangementId']) ?? ''),
            'balance' => $this->find($data, ['availableBalance', 'availableAmount', 'currentBalance', 'balance']),
            'arrangement_id' => $arrangementId ?: $this->find($data, ['arrangementId', 'arrangementID']),
            'raw' => $data,
        ];
    }

    /** Đổi refresh_token lấy access_token mới (không cần phê duyệt lại trên app). */
    public function refreshTokens(string $refreshToken): ?array
    {
        try {
            $res = $this->request(self::HOST . '/auth/realms/customer/protocol/openid-connect/token', 'POST', http_build_query([
                'grant_type' => 'refresh_token', 'refresh_token' => $refreshToken, 'client_id' => self::CLIENT_ID,
            ]), true, ['Origin: https://digibank.msb.com.vn']);
            $tokens = json_decode($res['body'], true);
            return !empty($tokens['access_token']) ? $tokens : null;
        } catch (\Throwable $e) {
            return null;
        }
    }

    private function tokenExpired(string $token, int $skew = 30): bool
    {
        $exp = $this->jwtClaim($token, 'exp');
        return $exp !== null && (int) $exp <= time() + $skew;
    }

    /**
     * Chạy $fn($token, $msb) với phiên hợp lệ: tự làm mới token khi hết hạn / HTTP 401
     * và lưu token mới vào DB.
     */
    public function withSession(\App\Models\UserAcbAccount $account, callable $fn)
    {
        $token = (string) $account->access_token;
        $refresh = function () use ($account, &$token): bool {
            $rt = (string) $account->refresh_token;
            if ($rt === '') return false;
            $tokens = $this->refreshTokens($rt);
            if (!$tokens) return false;
            $token = $tokens['access_token'];
            $account->update(['access_token' => $token, 'refresh_token' => $tokens['refresh_token'] ?? $rt, 'last_synced_at' => now()]);
            $this->cookies = [];
            return true;
        };
        $relogin = function () use ($account, &$token): bool {
            try {
                $password = \Illuminate\Support\Facades\Crypt::decryptString($account->password);
                if (empty($account->username) || empty($password)) return false;
                $login = $this->login_msb($account->username, $password);
                if (($login['status'] ?? '') === 'success' && !empty($login['access_token'])) {
                    $token = $login['access_token'];
                    $account->update([
                        'access_token' => $token,
                        'refresh_token' => $login['refresh_token'] ?? $account->refresh_token,
                        'last_synced_at' => now(),
                    ]);
                    $this->cookies = [];
                    return true;
                }
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::warning('MSB auto silent re-login failed: ' . $e->getMessage());
            }
            return false;
        };
        if (($token === '' || $this->tokenExpired($token)) && !$refresh()) {
            if (!$relogin() && $token === '') {
                throw new RuntimeException('MSB chưa có phiên đăng nhập. Vui lòng đăng nhập lại.');
            }
        }
        try {
            return $fn($token, $this);
        } catch (RuntimeException $e) {
            if (!str_contains($e->getMessage(), 'HTTP 401') && !str_contains($e->getMessage(), 'HTTP 403')) throw $e;
            if (!$refresh() && !$relogin()) {
                throw new RuntimeException('Phiên MSB đã hết hạn và không thể tự làm mới. Vui lòng bấm đăng nhập lại (cần phê duyệt trên ứng dụng MSB).');
            }
            return $fn($token, $this);
        }
    }

    private function ensurePublicSession(string $token): void
    {
        if ($this->hasCookie('XSRF-TOKEN')) return;
        $headers = ['Authorization: Bearer ' . $token, 'X-App-Version: 2024.09.3-LTS', 'Origin: https://digibank.msb.com.vn'];
        $leid = $this->jwtClaim($token, 'leid');
        if ($leid) $headers[] = 'x-user-context: ' . $leid;
        $this->request('https://digibank.msb.com.vn/', 'GET', null, true, $headers);
        $this->request(self::REDIRECT_URI, 'GET', null, true, $headers);
    }

    public function getHistory(string $token, string $arrangementId, int $rows = 50): array
    {
        $this->ensureContext($token);
        $from = date('Y-m-d', strtotime('-90 days'));
        $to = date('Y-m-d');
        $path = '/transaction-manager-extension/client-api/v1/transactions?' . http_build_query([
            'bookingDateGreaterThan' => $from, 'bookingDateLessThan' => $to,
            'arrangementId' => $arrangementId, 'from' => 0, 'size' => max(1, min(100, $rows)),
            'orderBy' => 'creationTime', 'direction' => 'DESC',
        ]);
        $data = $this->api($path, $token);
        $items = $data['transactions'] ?? $data['data'] ?? (is_array($data) && array_is_list($data) ? $data : []);
        $out = [];
        foreach ($items as $item) {
            if (!is_array($item)) continue;
            $amount = $this->find($item, ['amount', 'transactionAmount', 'instructedAmount']) ?? 0;
            if (is_array($amount)) $amount = $this->find($amount, ['amount', 'value']) ?? 0;
            $credit = $this->find($item, ['creditDebitIndicator', 'direction', 'type']);
            $type = in_array(strtoupper(trim((string)$credit)), ['CRDT', 'CREDIT', 'CR', 'IN', 'INCOMING', 'C'], true) ? 'IN' : 'OUT';
            $txId = (string)($this->find($item, ['id','transactionId','reference']) ?? '');
            $creation = $this->find($item, ['creationTime', 'bookingDateTime', 'bookingDate', 'valueDate']);
            $txDate = $creation;
            if (preg_match('/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/', $txId, $m)) {
                $txDate = "{$m[1]}-{$m[2]}-{$m[3]} {$m[4]}:{$m[5]}:{$m[6]}";
            }
            $out[] = [
                'transactionID' => $txId,
                'amount' => abs((float)$amount),
                'type' => $type,
                'description' => (string)($this->find($item, ['description','remittanceInformation','reference']) ?? ''),
                'postingDate' => $creation,
                'transactionDate' => $txDate,
            ];
        }
        return ['transactions' => $out, 'raw' => $data];
    }

    private function api(string $path, string $token, string $method = 'GET', ?array $payload = null): array
    {
        $ch = curl_init(self::API . $path);
        $headers = ['Accept: application/json', 'Authorization: Bearer ' . $token, 'Origin: https://digibank.msb.com.vn', 'Referer: https://digibank.msb.com.vn/', 'X-App-Version: 2024.09.3-LTS', 'User-Agent: Mozilla/5.0'];
        if ($payload !== null) { $headers[] = 'Content-Type: application/json'; $body = json_encode($payload); } else $body = null;
        foreach ($this->cookies as $cookie) if (str_starts_with($cookie, 'XSRF-TOKEN=')) $headers[] = 'X-XSRF-TOKEN: ' . urldecode(substr($cookie, 11));
        if ($this->cookies) $headers[] = 'Cookie: ' . implode('; ', array_unique($this->cookies));
        $parts = explode('.', $token);
        if (isset($parts[1])) {
            $jwtPayload = json_decode(base64_decode(strtr($parts[1], '-_', '+/')), true);
            $context = $this->userContext ?: ($jwtPayload['leid'] ?? null);
            if ($context) $headers[] = 'x-user-context: ' . $context;
        } elseif ($this->userContext) {
            $headers[] = 'x-user-context: ' . $this->userContext;
        }
        curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_HEADERFUNCTION => function ($handle, $line) {
            if (preg_match('/^Set-Cookie:\s*([^;]+)/i', $line, $m)) $this->storeCookie($m[1]);
            return strlen($line);
        }, CURLOPT_CUSTOMREQUEST => $method, CURLOPT_POSTFIELDS => $body, CURLOPT_HTTPHEADER => $headers, CURLOPT_TIMEOUT => 30]);
        $body = curl_exec($ch); $status = curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
        $data = json_decode((string)$body, true);
        if ($status === 204) return [];
        if ($status >= 400 || !is_array($data)) {
            $detail = is_array($data) ? ($data['message'] ?? $data['error'] ?? $data['errors'] ?? '') : trim((string)$body);
            if (is_array($detail)) $detail = json_encode($detail, JSON_UNESCAPED_UNICODE);
            throw new RuntimeException('MSB API lỗi HTTP ' . $status . ' tại ' . $path . ($detail ? ': ' . mb_substr((string)$detail, 0, 300) : '.'));
        }
        return $data;
    }

    private function jwtClaim(string $token, string $claim)
    {
        $parts = explode('.', $token);
        if (!isset($parts[1])) return null;
        $payload = json_decode(base64_decode(strtr($parts[1], '-_', '+/')), true);
        return $payload[$claim] ?? null;
    }

    private function find($data, array $keys)
    {
        if (!is_array($data)) return null;
        foreach ($keys as $key) if (array_key_exists($key, $data) && $data[$key] !== null && $data[$key] !== '') return $data[$key];
        foreach ($data as $value) { $found = $this->find($value, $keys); if ($found !== null && $found !== '') return $found; }
        return null;
    }

    public function login_msb(string $username, string $password): array
    {
        try {
            $state = $this->base64Url(random_bytes(32));
            $verifier = $this->base64Url(random_bytes(48));
            $challenge = $this->base64Url(hash('sha256', $verifier, true));
            $query = http_build_query([
                'response_type' => 'code', 'client_id' => self::CLIENT_ID,
                'redirect_uri' => self::REDIRECT_URI, 'scope' => 'openid',
                'state' => $state, 'nonce' => $state,
                'code_challenge' => $challenge, 'code_challenge_method' => 'S256',
                'kc_locale' => 'vi',
            ], '', '&', PHP_QUERY_RFC3986);

            $authUrl = self::HOST . '/auth/realms/customer/protocol/openid-connect/auth?' . $query;
            $page = $this->request($authUrl);
            $action = $this->formAction($page['body']);
            // Some MSB deployments return the action URL without a normal form
            // attribute (or with attributes in a different order).
            if (!$action && preg_match('~(?:https?:)?//[^"\'<>\s]*login-actions/authenticate[^"\'<>\s]*~i', html_entity_decode($page['body'], ENT_QUOTES | ENT_HTML5, 'UTF-8'), $match)) {
                $action = $match[0];
            }
            if (!$action && !empty($page['effective_url']) && str_contains($page['effective_url'], 'login-actions/authenticate')) {
                $action = $page['effective_url'];
            }
            if (!$action) throw new RuntimeException('Không lấy được form đăng nhập MSB.');

            $fields = $this->query($action);
            $fields['username'] = $username;
            $fields['password'] = $password;
            $submitted = $this->request($action, 'POST', http_build_query($fields), false);
            $submittedJson = json_decode($submitted['body'], true);
            $pollUrl = $this->findUrl($submitted['body'])
                ?: ($submittedJson['actionUrl'] ?? $submittedJson['url'] ?? null)
                ?: $this->formAction($submitted['body'])
                ?: $submitted['location'];
            if (!$pollUrl && preg_match('~(?:https?:)?//[^"\'<>\s]*(?:login-actions|oob-authn)[^"\'<>\s]*~i', html_entity_decode($submitted['body'], ENT_QUOTES | ENT_HTML5, 'UTF-8'), $match)) {
                $pollUrl = $match[0];
            }
            if (!$pollUrl) throw new RuntimeException('MSB không tạo yêu cầu xác thực trên ứng dụng.');
            $pollUrl = $this->absolute($pollUrl);

            $confirmed = null;
            $until = microtime(true) + 120;
            while (microtime(true) < $until) {
                $poll = $this->request($pollUrl, 'POST', 'oob-authn-action=confirmation-poll');
                $data = json_decode($poll['body'], true);
                if (($data['status'] ?? '') === 'CONFIRMED') { $confirmed = $data; break; }
                if (($data['status'] ?? '') === 'PENDING') {
                    $pollUrl = $this->absolute($data['actionUrl'] ?? $pollUrl);
                    usleep(1500000);
                    continue;
                }
                if (!empty($data['errorMessage'])) throw new RuntimeException($data['errorMessage']);
                throw new RuntimeException('Trạng thái xác thực MSB không hợp lệ.');
            }
            if (!$confirmed) throw new RuntimeException('Hết thời gian chờ phê duyệt đăng nhập MSB.');

            $continued = $this->request($this->absolute($confirmed['actionUrl'] ?? $pollUrl), 'POST', 'oob-authn-action=confirmation-continue', false);
            $location = $continued['location'] ?? null;
            if (!$location) throw new RuntimeException('MSB không trả về redirect sau khi xác thực.');
            $final = $this->request($this->absolute($location));
            $url = $final['effective_url'] ?: $this->absolute($location);
            parse_str(parse_url($url, PHP_URL_QUERY) ?: '', $result);
            if (empty($result['code'])) throw new RuntimeException('Không lấy được authorization code MSB.');
            if (($result['state'] ?? $state) !== $state) throw new RuntimeException('State MSB không hợp lệ.');

            $token = $this->request(self::HOST . '/auth/realms/customer/protocol/openid-connect/token', 'POST', http_build_query([
                'grant_type' => 'authorization_code', 'code' => $result['code'],
                'redirect_uri' => self::REDIRECT_URI, 'client_id' => self::CLIENT_ID,
                'code_verifier' => $verifier,
            ]));
            $tokens = json_decode($token['body'], true);
            if (empty($tokens['access_token'])) throw new RuntimeException('MSB không trả về access token.');
            $contextHeaders = ['Authorization: Bearer ' . $tokens['access_token'], 'X-App-Version: 2024.09.3-LTS', 'Origin: https://digibank.msb.com.vn'];
            $jwtParts = explode('.', $tokens['access_token']);
            if (isset($jwtParts[1])) { $jwtPayload = json_decode(base64_decode(strtr($jwtParts[1], '-_', '+/')), true); if (!empty($jwtPayload['leid'])) $contextHeaders[] = 'x-user-context: ' . $jwtPayload['leid']; }
            // Bootstrap cookies on the public digibank host (XSRF-TOKEN is
            // host-scoped and is not issued by the identity host).
            $this->request('https://digibank.msb.com.vn/', 'GET', null, true, $contextHeaders);
            $this->request(self::REDIRECT_URI, 'GET', null, true, $contextHeaders);
            return ['status' => 'success', 'access_token' => $tokens['access_token'], 'refresh_token' => $tokens['refresh_token'] ?? null, 'data' => $tokens];
        } catch (\Throwable $e) {
            return ['status' => 'error', 'msg' => $e->getMessage()];
        }
    }

    private function request(string $url, string $method = 'GET', ?string $body = null, bool $follow = true, array $extraHeaders = []): array
    {
        $ch = curl_init($url);
        curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_HEADER => true, CURLOPT_HEADERFUNCTION => function ($handle, $line) {
            if (preg_match('/^Set-Cookie:\s*([^;]+)/i', $line, $m)) $this->storeCookie($m[1]);
            return strlen($line);
        }, CURLOPT_FOLLOWLOCATION => $follow, CURLOPT_MAXREDIRS => 10, CURLOPT_SSL_VERIFYPEER => true, CURLOPT_ENCODING => '', CURLOPT_TIMEOUT => 30, CURLOPT_CUSTOMREQUEST => $method, CURLOPT_HTTPHEADER => array_merge(['User-Agent: Mozilla/5.0', 'Accept: text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8'], $extraHeaders, $body !== null ? ['Content-Type: application/x-www-form-urlencoded'] : [], $this->cookies ? ['Cookie: ' . implode('; ', $this->cookies)] : []), CURLOPT_POSTFIELDS => $body]);
        $raw = curl_exec($ch); if ($raw === false) throw new RuntimeException(curl_error($ch));
        $size = curl_getinfo($ch, CURLINFO_HEADER_SIZE); $header = substr($raw, 0, $size); $bodyOut = substr($raw, $size);
        foreach (preg_split('/\r\n|\n|\r/', $header) as $line) {
            if (preg_match('/^Set-Cookie:\s*([^;]+)/i', $line, $m)) {
                $this->storeCookie($m[1]);
            }
        }
        $out = ['body' => $bodyOut, 'location' => null, 'effective_url' => curl_getinfo($ch, CURLINFO_EFFECTIVE_URL)];
        foreach (preg_split('/\r\n|\n|\r/', $header) as $line) if (stripos($line, 'Location:') === 0) $out['location'] = trim(substr($line, 9));
        curl_close($ch); return $out;
    }

    private function storeCookie(string $cookie): void
    {
        [$cookieName] = explode('=', $cookie, 2);
        $this->cookies = array_values(array_filter($this->cookies, fn ($item) => !str_starts_with($item, $cookieName . '=')));
        $this->cookies[] = $cookie;
    }

    private function hasCookie(string $name): bool
    {
        foreach ($this->cookies as $cookie) if (str_starts_with($cookie, $name . '=')) return true;
        return false;
    }
    private function formAction(string $html): ?string
    {
        $html = html_entity_decode($html, ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $patterns = [
            '/<form\b[^>]*\baction\s*=\s*["\']([^"\']+)["\']/i',
            '/<form\b[^>]*\baction\s*=\s*([^\s>]+)/i',
            '/action\s*[:=]\s*["\']([^"\']*login-actions[^"\']*)["\']/i',
        ];
        foreach ($patterns as $pattern) if (preg_match($pattern, $html, $m)) return trim($m[1], " \t\r\n\"'");
        return null;
    }
    private function findUrl(string $html): ?string { return preg_match('~https?://[^"\'<>\s]*(?:confirm|confirmation|oob-authn)[^"\'<>\s]*~i', html_entity_decode($html), $m) ? $m[0] : null; }
    private function query(string $url): array { parse_str(parse_url($url, PHP_URL_QUERY) ?: '', $q); return $q; }
    private function absolute(string $url): string { return str_starts_with($url, '/') ? self::HOST . $url : $url; }
    private function base64Url(string $v): string { return rtrim(strtr(base64_encode($v), '+/', '-_'), '='); }
}
