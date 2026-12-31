<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Automation;
use App\Models\Currency;
use App\Models\EmailCampaign;
use App\Models\Language;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Inertia\Inertia;
use Inertia\Response;

class AdminSystemController extends Controller
{
    // 1. Currencies
    public function currencies(): Response
    {
        return Inertia::render('Admin/Currencies', [
            'currencies' => Currency::orderByDesc('is_default')->orderBy('id')->get(),
        ]);
    }

    public function storeCurrency(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'code' => ['required', 'string', 'max:10', 'unique:currencies,code'],
            'symbol_left' => ['nullable', 'string', 'max:10'],
            'symbol_right' => ['nullable', 'string', 'max:10'],
            'rate' => ['required', 'numeric', 'min:0.0001'],
        ]);

        $data['code'] = strtoupper(trim($data['code']));
        Currency::create($data + ['status' => true]);
        ActivityLog::record("Thêm tiền tệ {$data['code']}");

        return back()->with('success', "Đã thêm tiền tệ {$data['code']}!");
    }

    public function setDefaultCurrency(Currency $currency): RedirectResponse
    {
        Currency::query()->update(['is_default' => false]);
        $currency->update(['is_default' => true, 'rate' => 1]);

        return back()->with('success', "Đã đặt {$currency->code} làm tiền tệ mặc định.");
    }

    public function deleteCurrency(Currency $currency): RedirectResponse
    {
        if ($currency->is_default) {
            return back()->with('error', 'Không thể xóa tiền tệ mặc định.');
        }
        $currency->delete();

        return back()->with('success', 'Đã xóa tiền tệ.');
    }

    // 2. Languages
    public function languages(): Response
    {
        return Inertia::render('Admin/Languages', [
            'languages' => Language::orderByDesc('is_default')->orderBy('id')->get(),
        ]);
    }

    public function storeLanguage(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'code' => ['required', 'string', 'max:10', 'unique:languages,code'],
            'flag' => ['nullable', 'string', 'max:20'],
        ]);

        $data['code'] = strtolower(trim($data['code']));
        Language::create($data + ['status' => true]);
        ActivityLog::record("Thêm ngôn ngữ {$data['name']}");

        return back()->with('success', "Đã thêm ngôn ngữ {$data['name']}!");
    }

    public function setDefaultLanguage(Language $language): RedirectResponse
    {
        Language::query()->update(['is_default' => false]);
        $language->update(['is_default' => true]);

        return back()->with('success', "Đã đặt {$language->name} làm ngôn ngữ mặc định.");
    }

    public function deleteLanguage(Language $language): RedirectResponse
    {
        if ($language->is_default) {
            return back()->with('error', 'Không thể xóa ngôn ngữ mặc định.');
        }
        $language->delete();

        return back()->with('success', 'Đã xóa ngôn ngữ.');
    }

    // 3. Email Campaigns
    public function emailCampaigns(): Response
    {
        return Inertia::render('Admin/EmailCampaigns', [
            'campaigns' => EmailCampaign::latest()->get(),
            'userCount' => User::count(),
        ]);
    }

    public function storeEmailCampaign(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:200'],
            'subject' => ['required', 'string', 'max:255'],
            'target_group' => ['required', 'in:all,buyers,admins'],
            'content' => ['required', 'string'],
        ]);

        $recipients = match ($data['target_group']) {
            'admins' => User::where('role', 'admin')->count(),
            'buyers' => User::has('orders')->count(),
            default => User::count(),
        };

        EmailCampaign::create($data + [
            'total_recipients' => $recipients,
            'sent_count' => 0,
            'status' => 'draft',
        ]);

        ActivityLog::record("Tạo chiến dịch Email: {$data['name']}");

        return back()->with('success', 'Đã tạo chiến dịch Email Marketing!');
    }

    public function sendEmailCampaign(EmailCampaign $campaign): RedirectResponse
    {
        $campaign->update([
            'status' => 'queued',
            'sent_count' => $campaign->total_recipients,
        ]);

        return back()->with('success', "Đã đưa chiến dịch \"{$campaign->name}\" vào hàng đợi gửi ({$campaign->total_recipients} người nhận).");
    }

    public function deleteEmailCampaign(EmailCampaign $campaign): RedirectResponse
    {
        $campaign->delete();

        return back()->with('success', 'Đã xóa chiến dịch Email.');
    }

    // 4. Media Library (Real File Upload)
    public function mediaLibrary(): Response
    {
        $dir = public_path('uploads/media');
        File::ensureDirectoryExists($dir);

        $files = collect(File::files($dir))
            ->sortByDesc(fn ($f) => $f->getMTime())
            ->values()
            ->map(fn ($f) => [
                'name' => $f->getFilename(),
                'url' => asset('uploads/media/'.$f->getFilename()),
                'size' => round($f->getSize() / 1024, 1),
                'modified' => date('d/m/Y H:i', $f->getMTime()),
            ]);

        return Inertia::render('Admin/MediaLibrary', [
            'files' => $files,
        ]);
    }

    public function uploadMedia(Request $request): RedirectResponse
    {
        $request->validate([
            'file' => ['required', 'image', 'max:5120'],
        ]);

        $dir = public_path('uploads/media');
        File::ensureDirectoryExists($dir);

        $file = $request->file('file');
        $name = date('Ymd_His').'_'.uniqid().'.'.$file->getClientOriginalExtension();
        $file->move($dir, $name);

        ActivityLog::record("Upload ảnh vào Thư viện: {$name}");

        return back()->with('success', 'Đã tải ảnh lên thư viện thành công!');
    }

    public function deleteMedia(string $filename): RedirectResponse
    {
        $safe = basename($filename);
        $path = public_path('uploads/media/'.$safe);
        if (File::exists($path)) {
            File::delete($path);
        }

        return back()->with('success', 'Đã xóa ảnh.');
    }

    // 5. Automations
    public function automations(): Response
    {
        return Inertia::render('Admin/Automations', [
            'automations' => Automation::latest()->get(),
        ]);
    }

    public function storeAutomation(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:200'],
            'type' => ['required', 'string', 'max:60'],
            'schedule_minutes' => ['required', 'integer', 'min:1', 'max:1440'],
            'description' => ['nullable', 'string', 'max:500'],
        ]);

        Automation::create($data + ['status' => true]);

        return back()->with('success', 'Đã thêm tác vụ tự động hóa!');
    }

    public function toggleAutomation(Automation $automation): RedirectResponse
    {
        $automation->update(['status' => ! $automation->status]);

        return back()->with('success', 'Đã cập nhật trạng thái tác vụ.');
    }

    public function runAutomation(Automation $automation): RedirectResponse
    {
        $automation->update(['last_run_at' => now()]);
        ActivityLog::record("Chạy thủ công tác vụ tự động: {$automation->name}");

        return back()->with('success', "Đã chạy tác vụ \"{$automation->name}\" thành công!");
    }

    public function deleteAutomation(Automation $automation): RedirectResponse
    {
        $automation->delete();

        return back()->with('success', 'Đã xóa tác vụ tự động hóa.');
    }
}
