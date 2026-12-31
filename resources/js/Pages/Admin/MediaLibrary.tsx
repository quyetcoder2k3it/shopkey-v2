import React, { useRef } from 'react';
import { Head, router } from '@inertiajs/react';
import { toast } from '@/lib/toast';
import { Copy, ImagePlus, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function AdminMediaLibrary({
    files,
}: {
    files: { name: string; url: string; size: number; modified: string }[];
}) {
    const inputRef = useRef<HTMLInputElement>(null);

    const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        router.post('/admin/media-library/upload', { file }, {
            forceFormData: true,
            preserveScroll: true,
            onFinish: () => { if (inputRef.current) inputRef.current.value = ''; },
        });
    };

    return (
        <AdminLayout title="Thư viện ảnh (Media Library)">
            <Head title="Admin - Thư viện ảnh" />
            <div className="space-y-5">
                <Card className="p-5 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="font-semibold">Tải ảnh lên hệ thống</h2>
                        <p className="text-xs text-muted-foreground">Hỗ trợ PNG, JPG, WEBP, GIF (tối đa 5MB). Dùng URL để gắn vào sản phẩm, slider, blog.</p>
                    </div>
                    <div>
                        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleUpload} />
                        <Button onClick={() => inputRef.current?.click()}>
                            <ImagePlus className="size-4" /> Chọn ảnh tải lên
                        </Button>
                    </div>
                </Card>

                {files.length === 0 ? (
                    <Card className="p-12 text-center text-muted-foreground">
                        Thư viện ảnh đang trống. Nhấn <strong>"Chọn ảnh tải lên"</strong> để thêm ảnh mới.
                    </Card>
                ) : (
                    <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
                        {files.map((f) => (
                            <Card key={f.name} className="overflow-hidden group">
                                <div className="aspect-square bg-muted overflow-hidden">
                                    <img src={f.url} alt={f.name} className="h-full w-full object-cover" />
                                </div>
                                <div className="p-2.5 space-y-1.5">
                                    <div className="text-[11px] font-medium truncate" title={f.name}>{f.name}</div>
                                    <div className="text-[10px] text-muted-foreground">{f.size} KB</div>
                                    <div className="flex gap-1 pt-1">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="flex-1 h-7 text-[11px]"
                                            onClick={() => { navigator.clipboard.writeText(f.url); toast.success('Đã sao chép URL ảnh!'); }}
                                        >
                                            <Copy className="size-3" /> Copy
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="size-7 text-destructive"
                                            onClick={() => router.delete(`/admin/media-library/${encodeURIComponent(f.name)}`, { preserveScroll: true })}
                                        >
                                            <Trash2 className="size-3.5" />
                                        </Button>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
