<?php

namespace App\Class;

use Illuminate\Support\Facades\Http;

class TECHCOMBANK
{
    public $user = '';
    public $pass = '';
    private array $cookies = [];
    public function setCookies(array $cookies): void { $this->cookies = $cookies; }
    public function getCookies(): array { return $this->cookies; }

    public function __construct()
    {
    }

    private function getUserAgent()
    {
        return 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36';
    }

    private function generateCodeVerifierAndChallenge()
    {
        $chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        $verifier = '';
        for ($i = 0; $i < 60; $i++) {
            $verifier .= $chars[rand(0, strlen($chars) - 1)];
        }

        $hash = hash('sha256', $verifier, true);
        $base64 = base64_encode($hash);
        $challenge = str_replace(
            ['+', '/', '='],
            ['-', '_', ''],
            $base64
        );

        return ['verifier' => $verifier, 'challenge' => $challenge];
    }

    private function extractCookiesFromHeaders($headers)
    {
        $cookies = [];
        foreach ($headers as $header) {
            if (preg_match('/^Set-Cookie:\s*([^;]+)/i', $header, $matches)) {
                $cookies[] = $matches[1];
            }
        }
        return $cookies;
    }

    private function extractFormActionUrl($html)
    {
        if (preg_match('/<form\b(?=[^>]*\bid=["\']kc-form-login["\'])[^>]*\baction=["\']([^"\']+)["\']/i', $html, $matches)
            || preg_match('/<form\b(?=[^>]*\baction=["\']([^"\']+)["\'])[^>]*\bid=["\']kc-form-login["\']/i', $html, $matches)) {
            return html_entity_decode($matches[1], ENT_QUOTES | ENT_HTML5, 'UTF-8');
        }
        return null;
    }

    private function extractDecodedUrl($html)
    {
        $patterns = [
            '/<form\b[^>]*\baction=["\']([^"\']+)["\']/i',
            '/<meta\b[^>]*http-equiv=["\']refresh["\'][^>]*content=["\'][^"\']*url=([^"\']+)["\']/i',
            '/(?:window\.)?location(?:\.href)?\s*=\s*["\']([^"\']+)["\']/i',
            '/["\'](?:redirectUrl|redirect_uri|actionUrl)["\']\s*:\s*["\']([^"\']+)["\']/i',
        ];
        foreach ($patterns as $pattern) {
            if (preg_match($pattern, $html, $matches)) {
                return html_entity_decode(str_replace('\\/', '/', $matches[1]), ENT_QUOTES | ENT_HTML5, 'UTF-8');
            }
        }
        $decodedHtml = str_replace('\\/', '/', html_entity_decode((string) $html, ENT_QUOTES | ENT_HTML5, 'UTF-8'));
        if (preg_match('~https?://[^\s"\'<>]+(?:confirmation|confirm|oob-authn)[^\s"\'<>]*~i', $decodedHtml, $matches)) {
            return str_replace('\\/', '/', $matches[0]);
        }
        return null;
    }

    private function redirectFromHeaders(array $headers): ?string
    {
        foreach ($headers as $header) {
            if (preg_match('/^Location:\s*(.+)$/i', trim($header), $matches)) {
                return html_entity_decode(trim($matches[1]), ENT_QUOTES | ENT_HTML5, 'UTF-8');
            }
        }
        return null;
    }
    public function curlRequest($url, $method = 'GET', $data = null, $headers = [], $cookies = [], $follow_location = true, $header_out = true)
    {
        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_HEADER, $header_out);
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
        curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, false);
        curl_setopt($ch, CURLOPT_ENCODING, ''); // Tự động giải nén gzip/deflate/br
        
        if (!$follow_location) {
            curl_setopt($ch, CURLOPT_FOLLOWLOCATION, false);
        } else {
            curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
            curl_setopt($ch, CURLOPT_MAXREDIRS, 10);
        }

        if ($method === 'POST') {
            curl_setopt($ch, CURLOPT_POST, true);
            if ($data) {
                curl_setopt($ch, CURLOPT_POSTFIELDS, $data);
            }
        } elseif ($method === 'HEAD') {
            curl_setopt($ch, CURLOPT_NOBODY, true);
        }

        $defaultHeaders = [
            'User-Agent: ' . $this->getUserAgent(),
        ];
        
        if (!empty($cookies)) {
            $defaultHeaders[] = 'Cookie: ' . implode('; ', $cookies);
        }

        $finalHeaders = array_merge($defaultHeaders, $headers);
        curl_setopt($ch, CURLOPT_HTTPHEADER, $finalHeaders);
        curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 10);
        curl_setopt($ch, CURLOPT_TIMEOUT, 20);

        $response = curl_exec($ch);
        $status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $redirectUrl = curl_getinfo($ch, CURLINFO_REDIRECT_URL);
        $effectiveUrl = curl_getinfo($ch, CURLINFO_EFFECTIVE_URL);

        $responseHeaders = [];
        $body = '';

        if ($header_out) {
            // CURLOPT_HEADER = true → response includes headers + body
            $header_size = curl_getinfo($ch, CURLINFO_HEADER_SIZE);
            $headerStr = substr($response, 0, $header_size);
            $body = substr($response, $header_size);
            $responseHeaders = explode("\r\n", $headerStr);
        } else {
            // CURLOPT_HEADER = false → response is body only
            $body = $response;
        }

        if (is_resource($ch)) {
            @curl_close($ch);
        }

        return [
            'status'       => $status,
            'headers'      => $responseHeaders,
            'body'         => $body,
            'redirect_url' => $redirectUrl,
            'effective_url'=> $effectiveUrl
        ];
    }

    public function login()
    {
        try {
            $crypto = $this->generateCodeVerifierAndChallenge();
            $verifier = $crypto['verifier'];
            $challenge = $crypto['challenge'];

            $state = rtrim(strtr(base64_encode(random_bytes(36)), '+/', '-_'), '=');
            $query = http_build_query([
                'response_type'          => 'code',
                'client_id'              => 'tcb-web-client',
                'state'                  => $state,
                'redirect_uri'           => 'https://onlinebanking.techcombank.com.vn/redirect',
                'scope'                  => 'openid',
                'code_challenge'         => $challenge,
                'code_challenge_method'  => 'S256',
                'nonce'                  => $state,
                'ui_locales'             => 'en-US',
                'utm_medium'             => 'Owned_media',
                'utm_campaign'           => 'Other_BAU_All_Website_LoginButton',
                'af_xp'                  => 'custom',
                'is_retargeting'         => 'true',
                'af_reengagement_window' => '7d',
                'af_force_deeplink'      => 'true',
                'deep_link_value'        => 'OnO.accountIntroduction',
                'af_dp'                  => 'tcb://applink',
                'pid'                    => 'Website',
                'c'                      => 'Other_BAU_All_Website_LoginButton',
                'deep_link_sub1'         => 'tcb://applink?targetPage=OnO.accountIntroduction',
                'utm_source'             => 'Website',
            ], '', '&', PHP_QUERY_RFC3986);
            $initialUrl = 'https://onlinebanking.techcombank.com.vn/auth/realms/backbase/protocol/openid-connect/auth?' . $query;
            
            // Step 1: Resolve URL and Get Cookies
            $headers1 = [
                'accept: text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
                'accept-language: vi-VN,vi;q=0.9,fr-FR;q=0.8,fr;q=0.7,en-US;q=0.6,en;q=0.5',
                'priority: u=0, i',
                'sec-ch-ua: "Not;A=Brand";v="8", "Chromium";v="150", "Google Chrome";v="150"',
                'sec-ch-ua-mobile: ?0',
                'sec-ch-ua-platform: "Windows"',
                'sec-fetch-dest: document',
                'sec-fetch-mode: navigate',
                'sec-fetch-site: none',
                'sec-fetch-user: ?1',
                'upgrade-insecure-requests: 1'
            ];
            $step1 = $this->curlRequest($initialUrl, 'HEAD', null, $headers1);
            $resolvedUrl = $step1['effective_url'] ? $step1['effective_url'] : $initialUrl;
            $cookies = $this->extractCookiesFromHeaders($step1['headers']);

            // Step 2: Get Login Form Details
            $headers2 = $headers1;
            $step2 = $this->curlRequest($resolvedUrl, 'GET', null, $headers2, $cookies);
            $newCookies = $this->extractCookiesFromHeaders($step2['headers']);
            $cookies = array_unique(array_merge($cookies, $newCookies));
            
            $actionUrl = $this->extractFormActionUrl($step2['body']);
            if (!$actionUrl) throw new \Exception("Could not find login form in HTML");

            $parsedUrl = parse_url($actionUrl);
            parse_str($parsedUrl['query'] ?? '', $queryParams);

            $formData = [
                'session_code' => $queryParams['session_code'] ?? '',
                'execution' => $queryParams['execution'] ?? '',
                'client_id' => $queryParams['client_id'] ?? '',
                'tab_id' => $queryParams['tab_id'] ?? '',
                'kc_locale' => $queryParams['kc_locale'] ?? '',
                'username' => $this->user,
                'password' => $this->pass,
                'threatMetrixBrowserType' => 'DESKTOP_BROWSER'
            ];

            // Step 3: Submit Login Credentials
            $headers3 = [
                'Content-Type: application/x-www-form-urlencoded',
                'accept: text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
                'accept-language: vi-VN,vi;q=0.9,fr-FR;q=0.8,fr;q=0.7,en-US;q=0.6,en;q=0.5',
                'cache-control: max-age=0',
                'origin: https://onlinebanking.techcombank.com.vn',
                'priority: u=0, i',
                'referer: https://onlinebanking.techcombank.com.vn/',
                'sec-ch-ua: "Not;A=Brand";v="8", "Chromium";v="150", "Google Chrome";v="150"',
                'sec-ch-ua-mobile: ?0',
                'sec-ch-ua-platform: "Windows"',
                'sec-fetch-dest: document',
                'sec-fetch-mode: navigate',
                'sec-fetch-site: same-origin',
                'sec-fetch-user: ?1',
                'upgrade-insecure-requests: 1'
            ];
            $step3 = $this->curlRequest($actionUrl, 'POST', http_build_query($formData), $headers3, $cookies, false);
            
            $decodedUrl = $this->extractDecodedUrl($step3['body'])
                ?: ($step3['redirect_url'] ?? null)
                ?: $this->redirectFromHeaders($step3['headers'] ?? []);
            if (!$decodedUrl) {
                $rawBody = (string) ($step3['body'] ?? '');
                $plainBody = trim(preg_replace('/\s+/', ' ', strip_tags(html_entity_decode($rawBody, ENT_QUOTES | ENT_HTML5, 'UTF-8'))));
                $lowerBody = strtolower($plainBody);
                $safePreview = str_ireplace([$this->user, $this->pass], ['[USERNAME]', '[PASSWORD]'], mb_substr($plainBody, 0, 1200));
                error_log('[TECHCOMBANK_LOGIN] status=' . ($step3['status'] ?? 0) . ' redirect=' . ($step3['redirect_url'] ?? '') . ' body=' . $safePreview);
                if (in_array((int) ($step3['status'] ?? 0), [401, 403], true)
                    || str_contains($lowerBody, 'invalid') || str_contains($lowerBody, 'incorrect')
                    || str_contains($lowerBody, 'không chính xác') || str_contains($lowerBody, 'không hợp lệ')) {
                    throw new \Exception("Tên đăng nhập hoặc mật khẩu Techcombank không chính xác.");
                }
                if ((int) ($step3['status'] ?? 0) >= 500) {
                    throw new \Exception("Hệ thống đăng nhập Techcombank đang tạm thời gián đoạn (HTTP " . ($step3['status'] ?? 0) . "). Vui lòng thử lại sau.");
                }
                    throw new \Exception("Techcombank chưa tạo yêu cầu xác nhận đăng nhập (HTTP " . ($step3['status'] ?? 0) . "). Vui lòng thử lại; hệ thống đã lưu log chẩn đoán an toàn.");
            }
            if (str_starts_with($decodedUrl, '/')) {
                $decodedUrl = 'https://onlinebanking.techcombank.com.vn' . $decodedUrl;
            }

            // Step 4: Poll for confirmation
            $postFields = "oob-authn-action=confirmation-poll";
            $currentUrl = $decodedUrl;
            $timeoutMs = 60000; // 60 giây chờ xác nhận trên app
            $pollIntervalMs = 1500; // Poll mỗi 1.5 giây
            $startTime = microtime(true) * 1000;
            $confirmedData = null;

            while ((microtime(true) * 1000) - $startTime < $timeoutMs) {
                $headersPoll = [
                    'Content-Type: application/x-www-form-urlencoded',
                    'Origin: https://onlinebanking.techcombank.com.vn'
                ];
                $pollRes = $this->curlRequest($currentUrl, 'POST', $postFields, $headersPoll, $cookies);
                $data = json_decode($pollRes['body'], true);

                if (isset($data['status']) && $data['status'] === "CONFIRMED") {
                    $confirmedData = $data;
                    break;
                }
                
                if (isset($data['status']) && $data['status'] === "PENDING" && !empty($data['actionUrl'])) {
                    $currentUrl = $data['actionUrl'];
                    usleep($pollIntervalMs * 1000); // usleep takes microseconds
                    continue;
                }

                if(isset($data['errorMessage'])) {
                     throw new \Exception($data['errorMessage']);
                }

                $statusMsg = isset($data['status']) ? $data['status'] : 'unknown';
                $errorMsg = isset($data['errorMessage']) ? $data['errorMessage'] : 'No details';
                throw new \Exception("Unexpected status: " . $statusMsg . " | Error: " . $errorMsg);
            }

            if (!$confirmedData) {
                throw new \Exception("Quá trình xác nhận đăng nhập đã hết hạn sau 60 giây. Vui lòng kiểm tra ứng dụng Techcombank trên điện thoại và phê duyệt yêu cầu đăng nhập.");
            }

            // Step 5: Sending confirmation-continue request
            $finalUrl = $confirmedData['actionUrl'];
            $finalPayload = "oob-authn-action=confirmation-continue";
            $headersCont = [
                'Content-Type: application/x-www-form-urlencoded',
                'Origin: https://onlinebanking.techcombank.com.vn'
            ];
            
            $step5 = $this->curlRequest($finalUrl, 'POST', $finalPayload, $headersCont, $cookies, false); // Don't follow to catch Location
            
            $location = '';
            foreach ($step5['headers'] as $header) {
                if (preg_match('/^Location:\s*(.*)$/i', $header, $matches)) {
                    $location = trim($matches[1]);
                    break;
                }
            }

            if (!$location) {
                throw new \Exception("No Location header found in final response");
            }

            // Step 6: Follow redirect to get final code URL
            $headersRedirect = [
                'Accept: text/html,application/xhtml+xml,application/xml;q=0.9,image/*,*/*;q=0.8'
            ];
            // Follow redirects to get the final URL containing the auth code
            $step6 = $this->curlRequest($location, 'GET', null, $headersRedirect, $cookies, true);

            // Step 7: Extract code from effective URL (after all redirects)
            $tokenUrl = "https://onlinebanking.techcombank.com.vn/auth/realms/backbase/protocol/openid-connect/token";

            // Try effective URL first, fall back to $location
            $finalCodeUrl = !empty($step6['effective_url']) ? $step6['effective_url'] : $location;
            $parsedLocation = parse_url($finalCodeUrl);
            parse_str($parsedLocation['query'] ?? '', $locationQuery);
            $code = $locationQuery['code'] ?? null;

            // If still no code, try Location header from step5
            if (!$code) {
                $parsedFallback = parse_url($location);
                parse_str($parsedFallback['query'] ?? '', $fallbackQuery);
                $code = $fallbackQuery['code'] ?? null;
            }

            if (!$code) {
                throw new \Exception("Không tìm được mã xác thực (authorization code). URL: " . $finalCodeUrl);
            }

            $tokenPayload = http_build_query([
                'grant_type' => 'authorization_code',
                'code' => $code,
                'redirect_uri' => 'https://onlinebanking.techcombank.com.vn/redirect',
                'code_verifier' => $verifier,
                'client_id' => 'tcb-web-client',
                'ui_locales' => 'en-US'
            ]);

            $headersToken = [
                'Content-Type: application/x-www-form-urlencoded',
                'Accept: application/json, text/plain, */*',
                'sec-ch-ua: "Not(A:Brand";v="99", "Google Chrome";v="133", "Chromium";v="133"',
                'sec-ch-ua-mobile: ?0',
                'sec-ch-ua-platform: "Windows"',
                'Origin: https://onlinebanking.techcombank.com.vn',
                'sec-fetch-site: same-site',
                'sec-fetch-mode: cors',
                'sec-fetch-dest: empty',
                'Referer: https://onlinebanking.techcombank.com.vn/',
                'accept-language: en-US,en;q=0.9,vi;q=0.8',
                'priority: u=1, i'
            ];

            $step7 = $this->curlRequest($tokenUrl, 'POST', $tokenPayload, $headersToken, [], true, false); // Don't need headers returned for this
            
            $tokenData = json_decode($step7['body'], true);
            
            if(isset($tokenData['access_token'])) {
                 return [
                    'status' => 'success',
                    'access_token' => $tokenData['access_token'],
                    'refresh_token' => $tokenData['refresh_token'] ?? null,
                    'cookies' => $cookies,
                    'message' => 'Login successful'
                 ];
            } else {
                $errDetail = $tokenData['error_description'] ?? $tokenData['error'] ?? json_encode($tokenData);
                return [
                    'status' => 'error',
                    'message' => 'Lỗi khi lấy access token: ' . $errDetail,
                ];
            }

        } catch (\Exception $e) {
             return [
                'status' => 'error',
                'message' => $e->getMessage()
             ];
        }
    }

    /**
     * Làm mới access token bằng refresh_token (không cần xác nhận app lại)
     */
    public function refresh_access_token($refreshToken, ?string $currentAccessToken = null)
    {
        $tokenUrl = "https://onlinebanking.techcombank.com.vn/auth/realms/backbase/protocol/openid-connect/token";
        $payload = http_build_query([
            'grant_type'    => 'refresh_token',
            'scope'         => 'openid',
            'refresh_token' => $refreshToken,
            'client_id'     => 'tcb-web-client',
            'ui_locales'    => 'vi',
        ]);
        $headers = [
            'Content-Type: application/x-www-form-urlencoded',
            'Accept: application/json',
            'Origin: https://onlinebanking.techcombank.com.vn',
            'Referer: https://onlinebanking.techcombank.com.vn/',
        ];
        if ($currentAccessToken) $headers[] = 'Authorization: Bearer ' . trim($currentAccessToken);
        if ($this->cookies) $headers[] = 'Cookie: ' . implode('; ', $this->cookies);
        $res = $this->curlRequest($tokenUrl, 'POST', $payload, $headers, [], true, false);
        $data = json_decode($res['body'], true);
        if (isset($data['access_token'])) {
            return [
                'status'        => 'success',
                'access_token'  => $data['access_token'],
                'refresh_token' => $data['refresh_token'] ?? $refreshToken,
            ];
        }
        return ['status' => 'error', 'message' => 'Refresh token failed'];
    }

    private function refreshAndPersist($BVQ, array $getData, string &$accessToken, string &$refreshToken): bool
    {
        if ($refreshToken === '') return false;
        $refresh = $this->refresh_access_token($refreshToken);
        if (($refresh['status'] ?? '') !== 'success' || empty($refresh['access_token'])) return false;
        $accessToken = (string) $refresh['access_token'];
        $refreshToken = (string) ($refresh['refresh_token'] ?? $refreshToken);
        $BVQ->update('account_techcombank', ['access_token' => $accessToken, 'refreshToken' => $refreshToken, 'time' => time()], " `id` = '" . (int) $getData['id'] . "' ");
        return true;
    }
    /**
     * Lấy tên thật của chủ tài khoản từ userinfo endpoint hoặc JWT payload
     */
    public function get_user_name($accessToken)
    {
        // Cách 1: Gọi userinfo endpoint (Keycloak standard)
        $url = "https://onlinebanking.techcombank.com.vn/auth/realms/backbase/protocol/openid-connect/userinfo";
        $headers = [
            'Accept: application/json',
            'Authorization: Bearer ' . trim($accessToken),
        ];
        $res  = $this->curlRequest($url, 'GET', null, $headers, [], true, false);
        $info = json_decode($res['body'], true);
        if (!empty($info['name'])) return strtoupper($info['name']);
        if (!empty($info['given_name'])) return strtoupper(($info['given_name'] ?? '') . ' ' . ($info['family_name'] ?? ''));

        // Cách 2: Decode JWT payload
        $parts = explode('.', $accessToken);
        if (count($parts) === 3) {
            $pad     = strlen($parts[1]) % 4;
            $b64     = str_replace(['-', '_'], ['+', '/'], $parts[1]);
            if ($pad) $b64 .= str_repeat('=', 4 - $pad);
            $payload = json_decode(base64_decode($b64), true);
            if (!empty($payload['name'])) return strtoupper($payload['name']);
            if (!empty($payload['given_name'])) return strtoupper($payload['given_name'] . ' ' . ($payload['family_name'] ?? ''));
        }

        return null; // Không lấy được tên
    }

    /**
     * Lấy arrangementId (UUID nội bộ TCB) từ kết quả transaction API
     * Vì scope token không cho phép gọi arrangement API,
     * ta gọi transactions API để lấy arrangementId từ transaction đầu tiên
     */
    public function get_account_snapshot(string $accessToken, ?string $accountNumber = null): array
    {
        $accountNumber = (string) ($accountNumber ?? '');
        $url = 'https://onlinebanking.techcombank.com.vn/api/arrangement-manager/client-api/v2/productsummary';
        $headers = ['Accept: application/json', 'Authorization: Bearer ' . trim($accessToken), 'Referer: https://onlinebanking.techcombank.com.vn/'];
        $response = $this->curlRequest($url, 'GET', null, $headers, [], true, false);
        $summary = json_decode((string) ($response['body'] ?? ''), true) ?: [];
        $find=function($value) use (&$find){ if(!is_array($value)) return null; foreach(['BBAN','accountNumber','accountNo','account_number'] as $key){ if(isset($value[$key]) && is_scalar($value[$key]) && trim((string)$value[$key])!=='') return (string)$value[$key]; } foreach($value as $child){$found=$find($child);if($found!==null)return $found;} return null; };
        $discovered=$find($summary); if($accountNumber==='' && $discovered!==null)$accountNumber=$discovered;
        foreach (['currentAccounts', 'savingsAccounts'] as $category) {
            foreach (($summary[$category]['products'] ?? []) as $item) {
                if ($accountNumber !== '' && str_replace(' ', '', (string) ($item['BBAN'] ?? '')) !== str_replace(' ', '', $accountNumber)) continue;
                return ['account_number' => $item['BBAN'] ?? $accountNumber, 'account_name' => $item['accountName'] ?? $item['name'] ?? '', 'balance' => (float) ($item['availableBalance'] ?? $item['bookedBalance'] ?? 0), 'arrangement_id' => $item['id'] ?? null];
            }
        }
        return ['account_number' => $accountNumber, 'account_name' => '', 'balance' => null];
    }

    public function get_arrangement_id($accessToken, $accountNumber)
    {
        // Gọi transactions API v3 lấy 50 giao dịch gần nhất để tìm arrangementId (UUID)
        $query = http_build_query([
            'bookingDateGreaterThan' => date('Y-m-d', strtotime('-30 days')),
            'bookingDateLessThan'    => date('Y-m-d', strtotime('+1 day')),
            'from'                   => 0,
            'size'                   => 20,
        ]);
        $url = "https://onlinebanking.techcombank.com.vn/api/transaction-manager/client-api/v3/transactions?" . $query;

        $headers = [
            'accept: application/json',
            'authorization: Bearer ' . trim($accessToken),
            'accept-language: vi-VN,vi;q=0.9,fr-FR;q=0.8,fr;q=0.7,en-US;q=0.6,en;q=0.5',
            'priority: u=1, i',
            'referer: https://onlinebanking.techcombank.com.vn/',
            'sec-ch-ua: "Not;A=Brand";v="8", "Chromium";v="150", "Google Chrome";v="150"',
            'sec-ch-ua-mobile: ?0',
            'sec-ch-ua-platform: "Windows"',
            'sec-fetch-dest: empty',
            'sec-fetch-mode: cors',
            'sec-fetch-site: same-origin'
        ];
        if ($this->cookies) $headers[] = 'Cookie: ' . implode('; ', $this->cookies);

        $res  = $this->curlRequest($url, 'GET', null, $headers, [], true, false);
        $data = json_decode($res['body'], true);

        // Lấy arrangementId từ giao dịch đầu tiên có UUID
        if (is_array($data) && !empty($data)) {
            foreach ($data as $tx) {
                if (isset($tx['arrangementId']) && preg_match('/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i', $tx['arrangementId'])) {
                    return $tx['arrangementId'];
                }
            }
        }

        return null;
    }

    public function syncAccounts(string $accessToken): array
    {
        $headers = ['accept: application/json, text/plain, */*', 'content-type: application/json', 'authorization: Bearer ' . trim($accessToken), 'origin: https://onlinebanking.techcombank.com.vn', 'referer: https://onlinebanking.techcombank.com.vn/', 'user-agent: Mozilla/5.0'];
        if ($this->cookies) $headers[] = 'Cookie: ' . implode('; ', $this->cookies);
        $response = $this->curlRequest('https://onlinebanking.techcombank.com.vn/api/bb-ingestion-service/client-api/v2/accounts/sync', 'POST', json_encode(['types' => ['ACCOUNT'], 'refreshAll' => true]), $headers, [], true, false);
        return ['status' => (int)($response['status'] ?? 0), 'data' => json_decode($response['body'] ?? '', true), 'raw' => $response['body'] ?? ''];
    }

    public function refreshTransactions(string $accessToken, string $externalArrangementId): array
    {
        $headers = ['accept: application/json, text/plain, */*', 'content-type: application/json', 'authorization: Bearer ' . trim($accessToken), 'origin: https://onlinebanking.techcombank.com.vn', 'referer: https://onlinebanking.techcombank.com.vn/', 'user-agent: Mozilla/5.0'];
        if ($this->cookies) $headers[] = 'Cookie: ' . implode('; ', $this->cookies);
        $response = $this->curlRequest('https://onlinebanking.techcombank.com.vn/api/sync-dis/client-api/v1/transactions/refresh/arrangements', 'POST', json_encode(['externalArrangementIds' => [$externalArrangementId]], JSON_UNESCAPED_SLASHES), $headers, [], true, false);
        return ['status' => (int)($response['status'] ?? 0), 'data' => json_decode($response['body'] ?? '', true), 'raw' => $response['body'] ?? ''];
    }

    public function get_lsgd($accessToken, $arrangementId = null)
    {
        // Ghi log để debug (tệp này sẽ nằm ở thư mục gốc của web)
        $logFile = __DIR__ . '/../../tcb_api_debug.log';
        $log = "[" . date('Y-m-d H:i:s') . "] Calling get_lsgd (Arr: " . ($arrangementId ?: 'NONE') . ")\n";

        $params = [
            'bookingDateGreaterThan' => date('Y-m-d', strtotime('-90 days')),
            'bookingDateLessThan'    => date('Y-m-d', strtotime('+3 days')),
            'from'                   => 0,
            'size'                   => 50,
            'includePending'         => 'true',
            'direction'              => 'DESC',
            'orderBy'                => 'bookingDate'
        ];

        $headers = [
            'accept: application/json',
            'cache-control: no-cache, no-store',
            'pragma: no-cache',
            'x-request-id: ' . bin2hex(random_bytes(12)),
            'authorization: Bearer ' . trim($accessToken),
            'accept-language: vi-VN,vi;q=0.9,fr-FR;q=0.8,fr;q=0.7,en-US;q=0.6,en;q=0.5',
            'priority: u=1, i',
            'referer: https://onlinebanking.techcombank.com.vn/',
            'sec-ch-ua: "Not;A=Brand";v="8", "Chromium";v="150", "Google Chrome";v="150"',
            'sec-ch-ua-mobile: ?0',
            'sec-ch-ua-platform: "Windows"',
            'sec-fetch-dest: empty',
            'sec-fetch-mode: cors',
            'sec-fetch-site: same-origin'
        ];

        // ─── Try v3 with arrangementId ────────────────────────────────────
        if ($arrangementId) {
            $accountPageHeaders = ['accept: text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8', 'authorization: Bearer ' . trim($accessToken), 'referer: https://onlinebanking.techcombank.com.vn/', 'user-agent: Mozilla/5.0'];
            if ($this->cookies) $accountPageHeaders[] = 'Cookie: ' . implode('; ', $this->cookies);
            $this->curlRequest('https://onlinebanking.techcombank.com.vn/accounts/' . rawurlencode($arrangementId), 'GET', null, $accountPageHeaders, [], true, false);
            usleep(800000);
            $syncQuery = http_build_query(['businessFunction'=>'Product Summary','resourceName'=>'Product Summary','privilege'=>'view','productKindName'=>'Current Account','size'=>1000000]);
            $syncUrl = 'https://onlinebanking.techcombank.com.vn/api/arrangement-manager/client-api/v2/productsummary/context/arrangements?' . $syncQuery;
            $this->curlRequest($syncUrl, 'GET', null, $headers, [], true, false);
            usleep(250000);
        }

        if ($this->cookies) $headers[] = 'Cookie: ' . implode('; ', $this->cookies);
        $currentParams = $params;
        if ($arrangementId && preg_match('/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i', $arrangementId)) {
            $currentParams['arrangementId'] = $arrangementId;
        }
        
        $urlV2 = "https://onlinebanking.techcombank.com.vn/api/transaction-manager/client-api/v3/transactions?" . http_build_query($currentParams);
        $resV2 = $this->curlRequest($urlV2, 'GET', null, $headers, [], true, false);
        $dataV2 = json_decode($resV2['body'], true);
        if (is_array($dataV2) && !array_is_list($dataV2)) {
            foreach (['transactions', 'content', 'items', 'data'] as $key) {
                if (isset($dataV2[$key]) && is_array($dataV2[$key])) {
                    $nested = $dataV2[$key];
                    if (isset($nested['content']) && is_array($nested['content'])) $nested = $nested['content'];
                    if (isset($nested['transactions']) && is_array($nested['transactions'])) $nested = $nested['transactions'];
                    $dataV2 = $nested;
                    break;
                }
            }
        }
        $log .= "V3 Status: " . $resV2['status'] . " | Count: " . (is_array($dataV2) ? count($dataV2) : 'ERROR') . " | URL: $urlV2\n";
        if ((int) ($resV2['status'] ?? 0) === 401) {
            $log .= "Unauthorized token\n";
            file_put_contents($logFile, $log, FILE_APPEND);
            return json_encode(['status' => 401, 'error' => 'Techcombank access token expired'], JSON_UNESCAPED_UNICODE);
        }

        // Nếu v3 rỗng hoặc lỗi và có filter → Thử lại v3 KHÔNG filter
        if ((!is_array($dataV2) || empty($dataV2)) && isset($currentParams['arrangementId'])) {
            $paramsNoArr = $params;
            $urlV2No = "https://onlinebanking.techcombank.com.vn/api/transaction-manager/client-api/v3/transactions?" . http_build_query($paramsNoArr);
            $resV2No = $this->curlRequest($urlV2No, 'GET', null, $headers, [], true, false);
            $dataV2 = json_decode($resV2No['body'], true);
            $log .= "V3 (Unfiltered) Status: " . $resV2No['status'] . " | Count: " . (is_array($dataV2) ? count($dataV2) : 'ERROR') . "\n";
        }

        // ─── Merge & Deduplicate ──────────────────────────────────────────
        $merged = [];
        $seenRefs = [];
        if (is_array($dataV2)) {
            foreach ($dataV2 as $tx) {
                if (!is_array($tx)) continue;
                $ref = $tx['reference'] ?? $tx['transactionId'] ?? null;
                if ($ref && !isset($seenRefs[$ref])) {
                    $merged[] = $tx;
                    $seenRefs[$ref] = true;
                } elseif (!$ref) {
                    $merged[] = $tx;
                }
            }
        }

        // Sắp xếp theo ngày giảm dần
        usort($merged, function($a, $b) {
            $da = strtotime($a['additions']['valueDateTime'] ?? $a['valueDate'] ?? $a['bookingDate'] ?? '0');
            $db = strtotime($b['additions']['valueDateTime'] ?? $b['valueDate'] ?? $b['bookingDate'] ?? '0');
            return $db - $da;
        });

        $log .= "Total Merged: " . count($merged) . "\n\n";
        file_put_contents($logFile, $log, FILE_APPEND);

        return json_encode($merged, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    }

    /**
     * Lấy LSGD thông minh: luôn refresh token trước, lấy arrangementId, rồi lấy LSGD
     * Dùng thay cho get_lsgd() khi cần tự động quản lý token
     */
    public function get_lsgd_smart($BVQ, $getData)
    {
        $accessToken  = $getData['access_token'];
        $refreshToken = $getData['refreshToken'];

        // Kiểm tra thời gian hết hạn của token (JWT exp)
        $isExpired = true;
        try {
            $parts = explode('.', $accessToken);
            if (count($parts) === 3) {
                $payload = json_decode(base64_decode(str_replace(['-', '_'], ['+', '/'], $parts[1])), true);
                if ($payload) {
                    $exp = $payload['exp'] ?? 0;
                    // Nếu còn hơn 2 phút thì coi như chưa hết hạn
                    if (($exp - time()) > 120) {
                        $isExpired = false;
                    }
                }
            }
        } catch (\Exception $e) {}

        // Chỉ refresh nếu token hết hạn hoặc sắp hết hạn
        if ($isExpired && $refreshToken) {
            $this->refreshAndPersist($BVQ, $getData, $accessToken, $refreshToken);
        }

        // Lấy arrangementId và thông tin tài khoản
        $arrangementId = null;
        $urlSum = "https://onlinebanking.techcombank.com.vn/api/arrangement-manager/client-api/v2/productsummary";
        $headers = [
            'accept: application/json',
            'authorization: Bearer ' . trim($accessToken),
            'referer: https://onlinebanking.techcombank.com.vn/',
            'accept-language: vi-VN,vi;q=0.9,fr-FR;q=0.8,fr;q=0.7,en-US;q=0.6,en;q=0.5',
            'priority: u=1, i',
            'sec-ch-ua: "Not;A=Brand";v="8", "Chromium";v="150", "Google Chrome";v="150"',
            'sec-ch-ua-mobile: ?0',
            'sec-ch-ua-platform: "Windows"',
            'sec-fetch-dest: empty',
            'sec-fetch-mode: cors',
            'sec-fetch-site: same-origin'
        ];
        $resSum = $this->curlRequest($urlSum, 'GET', null, $headers, [], true, false);
        if ((int) ($resSum['status'] ?? 0) === 401 && $this->refreshAndPersist($BVQ, $getData, $accessToken, $refreshToken)) {
            $headers[1] = 'authorization: Bearer ' . trim($accessToken);
            $resSum = $this->curlRequest($urlSum, 'GET', null, $headers, [], true, false);
        }
        $summary = json_decode($resSum['body'], true);        
        $logFile = __DIR__ . '/../../tcb_api_debug.log';
        $logSum = "[" . date('Y-m-d H:i:s') . "] Summary check: ";

        if (is_array($summary)) {
            foreach (['currentAccounts', 'savingsAccounts', 'creditCards'] as $cat) {
                if (isset($summary[$cat]['products']) && is_array($summary[$cat]['products'])) {
                    foreach ($summary[$cat]['products'] as $acc) {
                        if (isset($acc['BBAN']) && str_replace(' ', '', $acc['BBAN']) == str_replace(' ', '', $getData['account'])) {
                            $arrangementId = $acc['id'] ?? null;
                            $logSum .= "Found BBAN " . $acc['BBAN'] . " | Bal: " . ($acc['bookedBalance'] ?? 'N/A') . " | Avail: " . ($acc['availableBalance'] ?? 'N/A') . "\n";
                            break 2;
                        }
                    }
                }
            }
        }
        if (!$arrangementId) $logSum .= "BBAN " . $getData['account'] . " not found in summary body: " . substr($resSum['body'],0,200) . "\n";
        file_put_contents($logFile, $logSum, FILE_APPEND);

        // Fallback arrangementId từ transactions nếu summary hụt
        if (!$arrangementId) {
            $arrangementId = $this->get_arrangement_id($accessToken, $getData['account']);
        }

        // Bắn thêm 1 request rác vào để Techcombank ép đồng bộ Ledger trước khi fetch transactions lấy LSGD
     if ($arrangementId) {
    $query = http_build_query([
        'businessFunction' => 'Product Summary',
        'resourceName' => 'Product Summary',
        'privilege' => 'view',
        'productKindName' => 'Current Account',
        'size' => 1000000,
    ]);

    $urlSync = 'https://onlinebanking.techcombank.com.vn/api/arrangement-manager/client-api/v2/productsummary/context/arrangements?' . $query;

    $response = $this->curlRequest(
        $urlSync,
        'GET',
        null,
        $headers,
        [],
        true,
        false
    );
}

        // Lấy lịch sử giao dịch (Triple-Fetch trong get_lsgd)
        $raw     = $this->get_lsgd($accessToken, $arrangementId);
        $decoded = json_decode($raw, true);

        // Nếu vẫn Unauthorized sau khi refresh (refresh_token hết hạn)
        if (is_array($decoded) && isset($decoded['status']) && (int) $decoded['status'] === 401) {
            if ($this->refreshAndPersist($BVQ, $getData, $accessToken, $refreshToken)) {
                $arrangementId = $this->get_arrangement_id($accessToken, $getData['account']);
                $decoded = json_decode($this->get_lsgd($accessToken, $arrangementId), true);
            }
            if (is_array($decoded) && isset($decoded['status']) && (int) $decoded['status'] === 401) {
                return ['error' => 'Phiên đăng nhập Techcombank đã hết hạn, vui lòng liên kết lại tài khoản', 'transactions' => []];
            }
        }
        return is_array($decoded) ? $decoded : [];
    }

    /**
     * Auto-refresh tất cả token Techcombank sắp hết hạn trong DB
     * Gọi từ cron mỗi 30 giây để duy trì token liên tục
     * @param object $BVQ       Database instance
     * @param int    $threshold Số giây trước hết hạn thì refresh (default 180 = 3 phút)
     * @return array [refreshed, failed, skipped]
     */
    public static function auto_refresh_all_tokens($BVQ, $threshold = 180)
    {
        $refreshed = 0;
        $failed    = 0;
        $skipped   = 0;
        $accounts  = $BVQ->get_list("SELECT * FROM `account_techcombank`");
        if (!$accounts) return compact('refreshed', 'failed', 'skipped');

        $tcb = new self();

        foreach ($accounts as $row) {
            if (empty($row['refreshToken'])) { $skipped++; continue; }

            // Decode JWT để lấy exp
            $exp   = 0;
            $parts = explode('.', $row['access_token']);
            if (count($parts) === 3) {
                $b64 = str_replace(['-','_'],['+','/'], $parts[1]);
                $pad = strlen($b64) % 4;
                if ($pad) $b64 .= str_repeat('=', 4 - $pad);
                $pl  = json_decode(base64_decode($b64), true);
                $exp = $pl['exp'] ?? 0;
            }

            // Bỏ qua nếu token còn hơn $threshold giây
            if ($exp > 0 && ($exp - time()) >= $threshold) { $skipped++; continue; }

            $result = $tcb->refresh_access_token($row['refreshToken']);
            if ($result['status'] === 'success') {
                $BVQ->update("account_techcombank", [
                    'access_token' => $result['access_token'],
                    'refreshToken' => $result['refresh_token'],
                ], " `id` = '" . $row['id'] . "' ");
                $refreshed++;
            } else {
                $failed++;
            }
        }

        return compact('refreshed', 'failed', 'skipped');
    }

    /**
     * Tự động lấy LSGD và xử lý giao dịch mới (nạp tiền, webhook)
     * Gọi từ index.php mỗi 30 giây thay cho cron
     */
    public static function auto_check_transactions($BVQ)
    {
        $processed = 0;
        $accounts  = $BVQ->get_list("SELECT * FROM `account_techcombank`");
        if (!$accounts) return $processed;

        $tcb     = new self();
        $keyword = $BVQ->site('noidungnap'); // từ khoá nội dung nạp tiền

        foreach ($accounts as $row) {
            // Kiểm tra user còn hạn không
            $myUser = $BVQ->get_row("SELECT * FROM `users` WHERE `id` = '" . $row['user_id'] . "'");
            if (!$myUser || $myUser['time_momo'] < time()) continue;

            // Lấy LSGD (có tự refresh token bên trong)
            $transactions = $tcb->get_lsgd_smart($BVQ, $row);
            if (!is_array($transactions) || isset($transactions['error'])) continue;

            foreach ($transactions as $tx) {
                if (!isset($tx['arrangementId'])) continue;

                // Chỉ xử lý giao dịch THU (CRDT)
                $indicator = $tx['creditDebitIndicator'] ?? $tx['type'] ?? '';
                if ($indicator !== 'CRDT') continue;

                $amount  = (float)($tx['transactionAmountCurrency']['amount'] ?? $tx['amount'] ?? 0);
                $tranId  = $tx['reference'] ?? $tx['transactionId'] ?? '';
                $desc    = $tx['additions']['narration'] ?? $tx['description'] ?? '';

                // TCB Narration thường nằm sâu trong additions.additionalInfo (JSON string)
                if (isset($tx['additions']['additionalInfo'])) {
                    $info = json_decode($tx['additions']['additionalInfo'], true);
                    if (isset($info['PAY.DETAILS'])) {
                        $desc = $info['PAY.DETAILS'];
                    }
                }
                
                // Fallback nếu vẫn rỗng
                if (empty($desc)) $desc = $tx['counterPartyName'] ?? '';

                if ($amount <= 0 || empty($tranId)) continue;

                // Tìm user theo nội dung chuyển khoản
                $user_id = parse_order_id($desc, $keyword);
                $getUser = $user_id ? $BVQ->get_row("SELECT * FROM `users` WHERE `id` = '$user_id'") : null;
                if (!$getUser) continue;

                // Kiểm tra đã xử lý chưa
                if ($BVQ->num_rows("SELECT * FROM `invoices` WHERE `trans_id` = '$tranId' AND `payment_method` = 'TECHCOMBANK'") > 0) continue;

                // Lưu invoice + cộng tiền
                $insert = $BVQ->insert("invoices", [
                    'trans_id'       => $tranId,
                    'payment_method' => 'TECHCOMBANK',
                    'user_id'        => $getUser['id'],
                    'description'    => $desc,
                    'amount'         => $amount,
                    'status'         => 1,
                    'create_time'    => time()
                ]);

                if ($insert) {
                    PlusCredits($getUser['id'], $amount, "Nạp tiền tự động qua Techcombank (#$tranId - $desc)");

                    // Trigger Webhook
                    $webhook_data = [
                        'status'       => 'success',
                        'message'      => 'Thành công',
                        'transactions' => [[
                            'type'          => 'IN',
                            'transactionID' => $tranId,
                            'amount'        => $amount,
                            'description'   => $desc
                        ]]
                    ];
                    triggerWebhook($getUser['id'], 'TECHCOMBANK', $row['account'], $webhook_data);
                    $processed++;
                }
            }
        }

        return $processed;
    }
}

