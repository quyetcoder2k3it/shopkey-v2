<?php

namespace App\Services;

use App\Models\BankInvoice;
use App\Models\Setting;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use RuntimeException;

/**
 * Native ACB Mobile API Client (Auto Deposit).
 *
 * Uses the exact login & v2/notifications history normalization flow from smmv5/backend/app/Class/Acb.php.
 */
class AcbService
{
    private const DEFAULT_CLIENT_ID = 'iuSuHYVufIUuNIREV0FB9EoLn9kHsDbm';

    private const BASE_URL = 'https://apiapp.acb.com.vn';

    private string $clientId;

    private string $username;

    private string $password;

    private string $accountNumber;

    public function __construct(
        ?string $username = null,
        ?string $password = null,
        ?string $accountNumber = null,
        ?string $clientId = null
    ) {
        $this->username = trim((string) ($username ?? Setting::getValue('acb_username', '')));
        $this->password = (string) ($password ?? Setting::getValue('acb_password', ''));
        $this->accountNumber = trim((string) ($accountNumber ?? Setting::getValue('acb_account_number', '')));
        $configuredClientId = trim((string) ($clientId ?? Setting::getValue('acb_client_id', '')));
        $this->clientId = $configuredClientId !== '' ? $configuredClientId : self::DEFAULT_CLIENT_ID;
    }

    /**
     * Authenticate with ACB Mobile API and cache the access token.
     */
    public function login(bool $forceRefresh = false): string
    {
        if ($this->username === '' || $this->password === '') {
            throw new RuntimeException('Chưa cấu hình Username hoặc Password ACB.');
        }

        $cacheKey = 'acb_access_token_'.md5($this->username.'|'.$this->clientId);
        if (! $forceRefresh && Cache::has($cacheKey)) {
            return (string) Cache::get($cacheKey);
        }

        $response = Http::timeout(20)
            ->withoutVerifying()
            ->withHeaders([
                'Content-Type' => 'application/json; charset=utf-8',
                'Host' => 'apiapp.acb.com.vn',
                'Accept' => 'application/json',
                'User-Agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/85.0.4183.26 Safari/537.36 Edg/85.0.564.13',
            ])
            ->post(self::BASE_URL.'/mb/v2/auth/tokens', [
                'clientId' => $this->clientId,
                'username' => $this->username,
                'password' => $this->password,
            ]);

        $json = $response->json();
        if (! $response->successful() || empty($json['accessToken'])) {
            $msg = $json['messageStatus'] ?? $json['message'] ?? $json['error'] ?? "HTTP {$response->status()}";
            throw new RuntimeException("Đăng nhập ACB thất bại: {$msg}");
        }

        $token = (string) $json['accessToken'];
        $ttl = max(300, (int) ($json['expiresIn'] ?? 1800) - 60);
        Cache::put($cacheKey, $token, $ttl);

        return $token;
    }

    /**
     * Fetch recent transactions via ACB v2/notifications (matching smmv5 Acb.php).
     *
     * @return array<int, array<string, mixed>>
     */
    public function getTransactions(int $rows = 20): array
    {
        $rows = max(1, min(100, $rows));
        $token = $this->login();
        $url = self::BASE_URL.'/mb/legacy/ss/cs/bankservice/v2/notifications?page=0&size='.$rows.'&language=en';

        $response = Http::timeout(20)
            ->withoutVerifying()
            ->withToken($token)
            ->withHeaders([
                'Content-Type' => 'application/json; charset=utf-8',
                'Accept' => 'application/json',
            ])
            ->get($url);

        $json = $response->json();
        $codeStatus = (int) ($json['codeStatus'] ?? $response->status());

        // Retry once with fresh token if expired / unauthorized
        if ($response->status() === 401 || $codeStatus === 401 || ! empty($json['errorCode'])) {
            $token = $this->login(true);
            $response = Http::timeout(20)
                ->withoutVerifying()
                ->withToken($token)
                ->withHeaders([
                    'Content-Type' => 'application/json; charset=utf-8',
                    'Accept' => 'application/json',
                ])
                ->get($url);
            $json = $response->json();
        }

        if (! $response->successful() || ! is_array($json)) {
            $msg = $json['messageStatus'] ?? $json['message'] ?? "HTTP {$response->status()}";
            throw new RuntimeException("Không thể lấy lịch sử giao dịch ACB: {$msg}");
        }

        return $this->normalizeTransactions($json, $this->accountNumber);
    }

    /**
     * Normalize notification items into standard transaction records.
     *
     * @return array<int, array<string, mixed>>
     */
    private function normalizeTransactions(array $result, string $accountNo): array
    {
        $items = [];
        if (isset($result['responseData']) && is_array($result['responseData'])) {
            $rd = $result['responseData'];
            if (array_is_list($rd)) {
                $items = $rd;
            } else {
                foreach (['notifications', 'data', 'items', 'content'] as $key) {
                    if (isset($rd[$key]) && is_array($rd[$key])) {
                        $items = $rd[$key];
                        break;
                    }
                }
            }
        } elseif (isset($result['data']) && is_array($result['data'])) {
            $items = $result['data'];
        }

        $transactions = [];
        foreach ($items as $item) {
            if (! is_array($item)) {
                continue;
            }

            $itemAccount = $this->firstValue($item, ['accountNumber', 'accountNo', 'account']);
            if ($itemAccount !== null && $accountNo !== '' && (string) $itemAccount !== $accountNo) {
                continue;
            }

            $amount = (float) $this->firstValue($item, ['amount', 'totalAmount', 'creditAmount', 'debitAmount'], 0);
            $type = strtoupper((string) $this->firstValue($item, ['type', 'transactionType'], ''));
            $rawDesc = (string) $this->firstValue($item, ['description', 'message', 'title', 'content'], '');

            if (preg_match('/\)\s*[-]\s*[0-9,]+/u', $rawDesc)) {
                $type = 'OUT';
            } elseif (preg_match('/\)\s*[+]\s*[0-9,]+/u', $rawDesc)) {
                $type = 'IN';
            }

            $transactions[] = [
                'transactionNumber' => (string) $this->firstValue($item, ['transactionNumber', 'transactionRef', 'refNo', 'id'], ''),
                'amount' => abs($amount),
                'description' => $this->transactionDescription($item),
                'type' => $type,
                'postingDate' => $this->firstValue($item, ['activeDatetime', 'postingDate', 'createdAt', 'createdDate', 'notificationDate']),
            ];
        }

        return $transactions;
    }

    private function transactionDescription(array $item): string
    {
        $value = $this->firstValue($item, ['content', 'transactionContent', 'remark', 'remarks', 'narrative', 'memo', 'message', 'description', 'transactionDescription'], '');
        if (is_array($value)) {
            $value = $this->firstValue($value, ['vi', 'en', 'text', 'value'], '');
        }
        if ($value === '' && isset($item['transaction']) && is_array($item['transaction'])) {
            $value = $this->firstValue($item['transaction'], ['description', 'content', 'remark', 'message'], '');
        }
        if (is_string($value) && preg_match('/Transaction:\s*(.*)$/isu', $value, $m)) {
            $value = trim($m[1]);
        }

        return trim((string) $value);
    }

    private function firstValue(array $data, array $keys, mixed $default = null): mixed
    {
        foreach ($keys as $key) {
            if (array_key_exists($key, $data) && $data[$key] !== null && $data[$key] !== '') {
                return $data[$key];
            }
        }

        return $default;
    }

    /**
     * Poll ACB transactions and automatically approve matching waiting invoices.
     *
     * @return array{checked: int, approved: int, total_amount: float, message: string}
     */
    public function syncDeposits(OrderService $orderService): array
    {
        if (Setting::getValue('acb_enabled', '0') !== '1') {
            throw new RuntimeException('Tự động nạp tiền ACB đang tắt.');
        }

        $transactions = $this->getTransactions(30);
        $checked = count($transactions);
        $approved = 0;
        $totalAmount = 0.0;

        $waitingInvoices = BankInvoice::with('user')
            ->where('status', 'waiting')
            ->latest()
            ->get();

        foreach ($transactions as $tx) {
            if (! is_array($tx)) {
                continue;
            }

            if (strtoupper((string) ($tx['type'] ?? '')) !== 'IN') {
                continue;
            }

            $amount = (float) ($tx['amount'] ?? 0);
            $desc = (string) ($tx['description'] ?? '');
            $tid = trim((string) ($tx['transactionNumber'] ?? $tx['postingDate'] ?? ''));
            if ($tid === '' || $amount <= 0) {
                continue;
            }

            if (BankInvoice::where('api_tid', $tid)->exists()) {
                continue;
            }

            $normalizedDesc = strtoupper(str_replace(' ', '', $desc));

            foreach ($waitingInvoices as $invoice) {
                if ($invoice->status !== 'waiting') {
                    continue;
                }

                $needle1 = strtoupper(str_replace(' ', '', (string) $invoice->transfer_content));
                $needle2 = strtoupper(str_replace(' ', '', (string) $invoice->trans_id));

                $matchedContent = ($needle1 !== '' && str_contains($normalizedDesc, $needle1))
                    || ($needle2 !== '' && str_contains($normalizedDesc, $needle2));

                if (! $matchedContent || $amount < (float) $invoice->amount) {
                    continue;
                }

                $invoice->update([
                    'status' => 'completed',
                    'api_tid' => $tid,
                    'received' => $amount,
                    'completed_at' => now(),
                    'note' => "Auto ACB #{$tid}",
                ]);

                if ($invoice->user) {
                    $orderService->adjustUserBalance(
                        $invoice->user,
                        $amount,
                        "Nạp tiền tự động ACB #{$invoice->trans_id} (TID: {$tid})",
                        'deposit',
                        $invoice->trans_id
                    );
                }

                $invoice->status = 'completed';
                $approved++;
                $totalAmount += $amount;
                break;
            }
        }

        $msg = "Đã quét {$checked} GD ACB — Tự duyệt {$approved} hóa đơn (".number_format($totalAmount, 0, ',', '.').'đ).';
        Setting::setValue('acb_last_sync_at', now()->format('H:i d/m/Y'));
        Setting::setValue('acb_last_sync_msg', $msg);

        return [
            'checked' => $checked,
            'approved' => $approved,
            'total_amount' => $totalAmount,
            'message' => $msg,
        ];
    }
}
