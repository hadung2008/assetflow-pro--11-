
import React, { useState, useRef, useEffect } from 'react';
import { Asset, AssetStatus, AssetDocument } from '../types';
import { useData } from '../context/DataContext';
import { 
    Search, Filter, Plus, Eye, Edit, Trash2, 
    UserPlus, ArrowRightLeft, Building2, PenTool, Eraser, Check, RotateCcw, Camera, Lock, Download, Paperclip, Briefcase, Clock, MapPin, FileText, Upload, FileSpreadsheet, Image as ImageIcon, X, AlertTriangle,
    ChevronDown, LayoutGrid, List, Layers, Activity
} from 'lucide-react';
import { jsPDF } from "jspdf";
import html2canvas from 'html2canvas';
import * as XLSX from "xlsx";

// ... (SignaturePad, AssetDetailModal, AssignTransferModal, AssetFormModal components remain the same, just keeping structure)
const SignaturePad: React.FC<{ value: string | null; onChange: (val: string | null) => void; }> = ({ value, onChange }) => {
    // ... implementation
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    useEffect(() => { if (!value && canvasRef.current) { const ctx = canvasRef.current.getContext('2d'); ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height); } }, [value]);
    const startDrawing = (e: React.MouseEvent | React.TouchEvent) => { const canvas = canvasRef.current; if (!canvas) return; const ctx = canvas.getContext('2d'); if (!ctx) return; const rect = canvas.getBoundingClientRect(); let x, y; if ('touches' in e) { x = e.touches[0].clientX - rect.left; y = e.touches[0].clientY - rect.top; } else { x = (e as React.MouseEvent).clientX - rect.left; y = (e as React.MouseEvent).clientY - rect.top; } ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.strokeStyle = '#000000'; ctx.beginPath(); ctx.moveTo(x, y); setIsDrawing(true); }
    const draw = (e: React.MouseEvent | React.TouchEvent) => { if (!isDrawing) return; const canvas = canvasRef.current; if (!canvas) return; const ctx = canvas.getContext('2d'); if (!ctx) return; const rect = canvas.getBoundingClientRect(); let x, y; if ('touches' in e) { x = e.touches[0].clientX - rect.left; y = e.touches[0].clientY - rect.top; } else { x = (e as React.MouseEvent).clientX - rect.left; y = (e as React.MouseEvent).clientY - rect.top; } ctx.lineTo(x, y); ctx.stroke(); }
    const endDrawing = () => { if (isDrawing) { setIsDrawing(false); if (canvasRef.current) { onChange(canvasRef.current.toDataURL()); } } }
    return ( <div className="border border-dashed border-slate-300 dark:border-slate-400 rounded bg-slate-50 dark:bg-slate-100 relative group mx-auto w-full max-w-[200px]"> <canvas ref={canvasRef} className="w-full h-24 cursor-crosshair touch-none" width={200} height={96} onMouseDown={startDrawing} onMouseMove={draw} onMouseUp={endDrawing} onMouseLeave={endDrawing} onTouchStart={startDrawing} onTouchMove={draw} onTouchEnd={endDrawing} /> <button type="button" onClick={() => onChange(null)} className="absolute top-1 right-1 p-1 bg-white rounded-full shadow border border-slate-200 text-slate-500 hover:text-red-500" title="Ký lại"> <Eraser size={10} /> </button> {!value && !isDrawing && ( <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-slate-400 text-[10px] italic"> Ký tên tại đây </div> )} </div> );
};

// Re-exporting helpers if needed, but keeping logic consistent
export const AssetDetailModal: React.FC<{ asset: Asset; onClose: () => void; onAssign?: () => void; onRevoke?: () => void; onTransfer?: () => void; }> = ({ asset, onClose, onAssign, onRevoke, onTransfer }) => {
    const { t } = useData();
    const [activeTab, setActiveTab] = useState<'info' | 'history' | 'docs'>('info');
    const [previewDoc, setPreviewDoc] = useState<{doc: AssetDocument, asset: Asset} | null>(null);
    const printRef = useRef<HTMLDivElement>(null);
    const remainingPercent = asset.price > 0 ? Math.round((asset.currentValue / asset.price) * 100) : 0;
    
    // Auto-trigger printing
    useEffect(() => {
        if (previewDoc && printRef.current) {
            const generatePdf = async () => {
                try {
                    await new Promise(resolve => setTimeout(resolve, 500));
                    if (!printRef.current) return;
                    const canvas = await html2canvas(printRef.current, { scale: 2.5, useCORS: true, backgroundColor: '#ffffff', logging: false, onclone: (clonedDoc) => { const printEl = clonedDoc.getElementById('print-template-root'); if (printEl) { printEl.style.color = '#000000'; printEl.style.letterSpacing = 'normal'; printEl.style.fontVariantLigatures = 'normal'; const textElements = printEl.querySelectorAll('*'); textElements.forEach((el: any) => { if (!el.classList.contains('text-red-600')) { el.style.color = '#000000'; } else { el.style.color = '#dc2626'; } el.style.letterSpacing = 'normal'; }); const tableElements = printEl.querySelectorAll('table, th, td'); tableElements.forEach((el: any) => { el.style.borderColor = '#000000'; }); } } });
                    const imgData = canvas.toDataURL('image/png');
                    const pdf = new jsPDF('p', 'mm', 'a4');
                    const pdfWidth = pdf.internal.pageSize.getWidth();
                    const imgProps = pdf.getImageProperties(imgData);
                    const pdfImgHeight = (imgProps.height * pdfWidth) / imgProps.width;
                    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfImgHeight);
                    pdf.save(`${previewDoc.doc.name}.pdf`);
                } catch (error) { console.error("Lỗi tạo PDF:", error); alert("Không thể tạo file PDF. Vui lòng thử lại."); } finally { setPreviewDoc(null); }
            };
            generatePdf();
        }
    }, [previewDoc]);

    const handleDownload = async (doc: AssetDocument) => {
         if (doc.url && doc.url !== '#' && !doc.url.startsWith('data:')) { window.open(doc.url, '_blank'); return; }
         setPreviewDoc({ doc, asset });
    };

    const isRevoke = previewDoc ? previewDoc.doc.name.toLowerCase().includes('thu hồi') : false;
    const isTransfer = previewDoc ? previewDoc.doc.name.toLowerCase().includes('điều chuyển') : false;
    const docNameParts = previewDoc ? previewDoc.doc.name.split(' - ') : [];
    const relatedPersonName = docNameParts.length > 1 ? docNameParts[1] : '';

    return (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto animate-fade-in flex flex-col md:flex-row overflow-hidden border border-slate-200 dark:border-slate-700">
                <div className="w-full md:w-1/3 bg-slate-50 dark:bg-slate-900/50 border-r border-slate-200 dark:border-slate-700 p-6 flex flex-col gap-6">
                    <div className="relative group">
                        <img src={asset.image} alt={asset.name} className="w-full h-48 object-cover rounded-xl shadow-sm border border-slate-200 dark:border-slate-600" />
                        <div className={`absolute top-2 right-2 px-2 py-1 rounded text-xs font-bold shadow-sm bg-black/60 backdrop-blur text-white`}>{asset.status}</div>
                    </div>
                    <div><h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 leading-tight">{asset.name}</h3><p className="text-slate-500 dark:text-slate-400 font-mono text-sm mt-1">{asset.code}</p></div>
                    <div className="bg-white dark:bg-slate-800 p-4 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
                         <div className="flex justify-between text-sm mb-1"><span className="text-slate-500 dark:text-slate-400">{t('val_remaining')}</span><span className="font-bold text-slate-800 dark:text-slate-200">{new Intl.NumberFormat('vi-VN').format(asset.currentValue)} đ</span></div>
                         <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 mb-2"><div className="bg-blue-500 h-2 rounded-full transition-all duration-500" style={{ width: `${remainingPercent}%` }}></div></div>
                         <div className="flex justify-between text-xs text-slate-500"><span>{t('val_original')}: {new Intl.NumberFormat('vi-VN').format(asset.price)}</span><span>{remainingPercent}%</span></div>
                    </div>
                    <div className="flex flex-col gap-3 mt-auto">
                        {(asset.status === AssetStatus.AVAILABLE || asset.status === AssetStatus.NEW) ? (
                             onAssign && <button onClick={onAssign} className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex justify-center items-center gap-2 shadow-sm"><UserPlus size={18} /> {t('btn_assign')}</button>
                        ) : (
                            <>
                                {onTransfer && <button onClick={onTransfer} className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors flex justify-center items-center gap-2 shadow-sm"><ArrowRightLeft size={18} /> {t('btn_transfer')}</button>}
                                {onRevoke && <button onClick={onRevoke} className="w-full py-2.5 px-4 bg-transparent border border-orange-500 text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/20 rounded-lg font-medium transition-colors flex justify-center items-center gap-2"><RotateCcw size={18} /> {t('btn_revoke')}</button>}
                            </>
                        )}
                    </div>
                </div>
                <div className="flex-1 flex flex-col h-full min-h-[500px]">
                    <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
                        <div className="flex gap-6 overflow-x-auto">
                            <button onClick={() => setActiveTab('info')} className={`pb-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'info' ? 'border-blue-500 text-blue-600 dark:text-blue-400' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}>{t('tab_info')}</button>
                            <button onClick={() => setActiveTab('history')} className={`pb-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'history' ? 'border-blue-500 text-blue-600 dark:text-blue-400' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}>{t('tab_history')} ({asset.history.length})</button>
                            <button onClick={() => setActiveTab('docs')} className={`pb-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'docs' ? 'border-blue-500 text-blue-600 dark:text-blue-400' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}>{t('tab_docs')} ({asset.documents.length})</button>
                        </div>
                        <button onClick={onClose} className="p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"><X size={20}/></button>
                    </div>
                    <div className="p-6 overflow-y-auto flex-1 bg-white dark:bg-slate-800">
                        {activeTab === 'info' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                                <div><h4 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase mb-3">{t('info_general')}</h4><dl className="space-y-3 text-sm"><div className="flex justify-between border-b border-slate-200 dark:border-slate-700/50 pb-2"><dt className="text-slate-500">{t('lbl_type')}</dt><dd className="font-medium text-slate-800 dark:text-slate-300">{asset.type}</dd></div><div className="flex justify-between border-b border-slate-200 dark:border-slate-700/50 pb-2"><dt className="text-slate-500">{t('lbl_category')}</dt><dd className="font-medium text-slate-800 dark:text-slate-300">{asset.category}</dd></div><div className="flex justify-between border-b border-slate-200 dark:border-slate-700/50 pb-2"><dt className="text-slate-500">Serial Number</dt><dd className="font-mono text-slate-800 dark:text-slate-300">{asset.serialNumber}</dd></div><div className="flex justify-between border-b border-slate-200 dark:border-slate-700/50 pb-2"><dt className="text-slate-500">{t('lbl_purchase_date')}</dt><dd className="font-medium text-slate-800 dark:text-slate-300">{asset.purchaseDate}</dd></div><div className="flex justify-between border-b border-slate-200 dark:border-slate-700/50 pb-2"><dt className="text-slate-500">{t('lbl_supplier')}</dt><dd className="font-medium text-slate-800 dark:text-slate-300">{asset.supplier}</dd></div></dl></div>
                                <div><h4 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase mb-3">{t('info_location')}</h4><dl className="space-y-3 text-sm"><div className="flex justify-between border-b border-slate-200 dark:border-slate-700/50 pb-2"><dt className="text-slate-500">{t('lbl_branch')}</dt><dd className="font-medium text-slate-800 dark:text-slate-300">{asset.branch}</dd></div><div className="flex justify-between border-b border-slate-200 dark:border-slate-700/50 pb-2"><dt className="text-slate-500">{t('lbl_location')}</dt><dd className="font-medium text-slate-800 dark:text-slate-300">{asset.location}</dd></div><div className="flex justify-between border-b border-slate-200 dark:border-slate-700/50 pb-2"><dt className="text-slate-500">{t('table_user')}</dt><dd className="font-medium text-blue-600 dark:text-blue-400">{asset.assignedTo || 'Chưa gán'}</dd></div><div className="flex justify-between border-b border-slate-200 dark:border-slate-700/50 pb-2"><dt className="text-slate-500">Khấu hao</dt><dd className="font-medium text-slate-800 dark:text-slate-300">{asset.depreciationPeriodMonths} tháng</dd></div></dl></div>
                            </div>
                        )}
                        {activeTab === 'history' && (
                             <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                                {asset.history.map((h, idx) => (
                                    <div key={h.id} className="relative pl-6 pb-4 border-l border-slate-200 dark:border-slate-700 last:border-0">
                                        <div className="absolute left-[-5px] top-0 w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-white dark:ring-slate-800"></div>
                                        <div className="flex justify-between items-start mb-1">
                                            <span className="text-sm font-bold text-slate-800 dark:text-slate-300">{h.action}</span>
                                            <span className="text-xs text-slate-500 font-mono">{h.date}</span>
                                        </div>
                                        <p className="text-sm text-slate-600 dark:text-slate-400">{h.details}</p>
                                        <div className="text-xs text-slate-500 mt-1 italic">Thực hiện bởi: {h.actor}</div>
                                    </div>
                                ))}
                            </div>
                        )}
                        {activeTab === 'docs' && (
                             <div className="grid grid-cols-1 gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
                                {asset.documents.length > 0 ? asset.documents.map(doc => (
                                    <div key={doc.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 group transition-all">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-white dark:bg-slate-800 text-blue-500 dark:text-blue-400 rounded-lg shadow-sm"><FileText size={20}/></div>
                                            <div>
                                                <div className="font-medium text-slate-800 dark:text-slate-300 text-sm group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{doc.name}</div>
                                                <div className="text-xs text-slate-500">{doc.uploadDate} • {doc.type}</div>
                                            </div>
                                        </div>
                                        <button onClick={() => handleDownload(doc)} className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition-colors"><Download size={18}/></button>
                                    </div>
                                )) : <div className="text-center py-8 text-slate-500 italic">Chưa có tài liệu nào.</div>}
                             </div>
                        )}
                    </div>
                </div>
                {previewDoc && (
                    <div className="absolute top-0 left-0 w-full z-[-1] opacity-0 pointer-events-none">
                            <div id="print-template-root" ref={printRef} className="bg-white text-black p-12 w-[210mm] min-h-[297mm] mx-auto relative" style={{ fontFamily: '"Times New Roman", Times, serif' }}>
                            <div className="flex justify-between items-start mb-10">
                                <div className="text-center"><h4 className="font-bold text-sm uppercase">CÔNG TY ASSETFLOW PRO</h4><p className="text-sm">Số: {previewDoc.asset.code}/BB-BG</p></div>
                                <div className="text-center"><h4 className="font-bold text-sm uppercase">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</h4><p className="font-bold text-xs underline underline-offset-4">Độc lập - Tự do - Hạnh phúc</p></div>
                            </div>
                            <div className="text-center mb-10">
                                <h1 className="text-2xl font-bold uppercase mb-2">{isRevoke ? 'BIÊN BẢN THU HỒI TÀI SẢN' : (isTransfer ? 'BIÊN BẢN ĐIỀU CHUYỂN TÀI SẢN' : 'BIÊN BẢN BÀN GIAO TÀI SẢN')}</h1>
                                <p className="italic">Hôm nay, ngày {new Date().getDate()} tháng {new Date().getMonth() + 1} năm {new Date().getFullYear()}</p>
                                <p className="italic">Tại: {previewDoc.asset.location}</p>
                            </div>
                            <div className="space-y-6">
                                <div><h3 className="font-bold uppercase text-base mb-2">I. BÊN GIAO (BÊN A):</h3><div className="pl-6 space-y-2"><p><span className="font-bold">- Ông/Bà:</span> {isRevoke ? relatedPersonName : 'Phòng Quản trị Thiết bị'}</p><p><span className="font-bold">- Chức vụ:</span> {isRevoke ? 'Nhân viên' : 'Quản lý tài sản'}</p></div></div>
                                <div><h3 className="font-bold uppercase text-base mb-2">II. BÊN NHẬN (BÊN B):</h3><div className="pl-6 space-y-2"><p><span className="font-bold">- Ông/Bà:</span> {isRevoke ? 'Phòng Quản trị Thiết bị' : relatedPersonName}</p><p><span className="font-bold">- Bộ phận:</span> {isRevoke ? 'Kho tài sản' : previewDoc.asset.location}</p></div></div>
                                <div><h3 className="font-bold uppercase text-base mb-4">{isTransfer ? 'III. NỘI DUNG ĐIỀU CHUYỂN:' : 'III. NỘI DUNG BÀN GIAO:'}</h3><p className="mb-4 pl-6">Bên A tiến hành {isRevoke ? 'thu hồi từ' : (isTransfer ? 'điều chuyển cho' : 'bàn giao cho')} Bên B tài sản với chi tiết như sau:</p><table className="w-full border-collapse border border-black mt-2"><thead><tr className="bg-gray-100"><th className="border border-black p-3 text-center w-16">STT</th><th className="border border-black p-3 text-left">Mã TS</th><th className="border border-black p-3 text-left">Tên tài sản</th><th className="border border-black p-3 text-left">Thông số / Serial</th><th className="border border-black p-3 text-center">Tình trạng</th></tr></thead><tbody><tr><td className="border border-black p-3 text-center">1</td><td className="border border-black p-3 font-mono">{previewDoc.asset.code}</td><td className="border border-black p-3">{previewDoc.asset.name}</td><td className="border border-black p-3">{previewDoc.asset.serialNumber}</td><td className="border border-black p-3 text-center">{previewDoc.asset.status}</td></tr></tbody></table>{previewDoc.doc.description && previewDoc.doc.description.includes('Ghi chú:') && (<p className="italic mt-4 pl-6"><span className="font-bold">Ghi chú:</span> {previewDoc.doc.description.split('Ghi chú:')[1].split('.')[0]}</p>)}{isRevoke && previewDoc.doc.description && previewDoc.doc.description.includes('Lý do:') && (<p className="mt-2 pl-6 text-red-600"><span className="font-bold">Lý do thu hồi:</span> {previewDoc.doc.description.split('Lý do:')[1]}</p>)}</div>
                                <div><h3 className="font-bold uppercase text-base mb-2">IV. CAM KẾT:</h3><div className="pl-6 space-y-1">{isTransfer ? (<><p>Bên Giao xác nhận tài sản còn đủ điều kiện bàn giao và đúng tình trạng như mô tả.</p><p>Bên Nhận xác nhận đã nhận đầy đủ tài sản và chịu trách nhiệm bảo quản, sử dụng theo quy định.</p><p>Việc điều chuyển không làm thay đổi quyền sở hữu tài sản, chỉ thay đổi đơn vị quản lý/sử dụng.</p><p>Mọi phát sinh liên quan đến tài sản sau thời điểm điều chuyển sẽ do Bên Nhận chịu trách nhiệm.</p></>) : (<><p>Bên Nhận xác nhận đã kiểm tra và tiếp nhận đầy đủ tài sản nêu trên.</p><p>Bên Nhận có trách nhiệm bảo quản và sử dụng tài sản đúng mục đích.</p><p>Mọi hư hỏng, mất mát (nếu có) sẽ được xử lý theo quy định của công ty.</p></>)}</div></div>
                            </div>
                            <div className="grid grid-cols-2 gap-16 mt-16">
                                <div className="text-center"><h3 className="font-bold uppercase mb-1">ĐẠI DIỆN BÊN GIAO</h3><p className="italic mb-4">(Ký, ghi rõ họ tên)</p><div className="h-20 flex items-center justify-center">{previewDoc.doc.senderSignature && previewDoc.doc.senderSignature.startsWith('data:image') ? ( <img src={previewDoc.doc.senderSignature} alt="Sender Signature" className="max-h-full max-w-full object-contain" /> ) : ( <span style={{ fontFamily: '"Dancing Script", cursive' }} className="text-3xl font-bold">{isRevoke ? relatedPersonName : 'Phòng Quản trị'}</span> )}</div><p className="font-bold">{isRevoke ? relatedPersonName : 'Phòng Quản trị'}</p></div>
                                <div className="text-center"><h3 className="font-bold uppercase mb-1">ĐẠI DIỆN BÊN NHẬN</h3><p className="italic mb-4">(Ký, ghi rõ họ tên)</p><div className="h-20 flex items-center justify-center">{previewDoc.doc.url && previewDoc.doc.url.startsWith('data:image') ? ( <img src={previewDoc.doc.url} alt="Signature" className="max-h-full max-w-full object-contain" /> ) : ( <span style={{ fontFamily: '"Dancing Script", cursive' }} className="text-3xl font-bold">{isRevoke ? 'Phòng Quản trị' : (relatedPersonName || '(Đã ký)')}</span> )}</div><p className="font-bold mt-2">{isRevoke ? 'Phòng Quản trị' : (relatedPersonName || 'Người nhận')}</p></div>
                            </div>
                            </div>
                    </div>
                )}
            </div>
        </div>
    )
}

const AssignTransferModal: React.FC<{
    type: 'assign' | 'transfer' | 'revoke',
    asset: Asset,
    onClose: () => void,
    branches: any[],
    departments: any[],
    currentUser?: any,
    onConfirm: (p1: string, p2: string, p3: string, receiverSign?: string, senderSign?: string, note?: string) => void
}> = ({ type, asset, onClose, onConfirm, branches, departments, currentUser }) => {
    // ... (logic remains same, just ensuring it's properly exported)
    const { t } = useData();
    const [step, setStep] = useState(1);
    const [employeeName, setEmployeeName] = useState(''); 
    const [targetBranch, setTargetBranch] = useState(asset.branch || '');
    const [targetDept, setTargetDept] = useState('');
    const [returnLocation, setReturnLocation] = useState('Kho Tổng');
    const [assetCondition, setAssetCondition] = useState('Bình thường');
    const [revokeReason, setRevokeReason] = useState('Hết nhu cầu sử dụng');
    const [handoverNote, setHandoverNote] = useState('Kèm theo phụ kiện (nếu có)');
    const [senderSignature, setSenderSignature] = useState<string | null>(null);
    const [receiverSignature, setReceiverSignature] = useState<string | null>(null);
    const [showSignatureWarning, setShowSignatureWarning] = useState(false);
    const selectedBranchId = branches.find(b => b.name === targetBranch)?.id;
    const availableDepartments = departments.filter(d => d.branchId === selectedBranchId);
    const handleNext = () => setStep(2);
    const handleFinalConfirm = () => { if (!senderSignature || !receiverSignature) { setShowSignatureWarning(true); return; } if (type === 'revoke') { onConfirm(returnLocation, assetCondition, revokeReason, receiverSignature || undefined, senderSignature || undefined); } else { onConfirm(employeeName, targetBranch, targetDept, receiverSignature || undefined, senderSignature || undefined, handoverNote); } }
    const getModalTitle = () => { if (type === 'assign') return t('modal_assign_title'); if (type === 'transfer') return t('modal_transfer_title'); return t('modal_revoke_title'); }
    
    // ... JSX ...
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-3xl animate-fade-in border border-slate-200 dark:border-slate-700 flex flex-col max-h-[90vh] relative">
                <div className="p-6 border-b border-slate-200 dark:border-slate-700">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">{step === 1 ? getModalTitle() : (type === 'revoke' ? 'Biên bản thu hồi tài sản' : (type === 'transfer' ? 'Biên bản điều chuyển tài sản' : 'Biên bản bàn giao tài sản'))}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{step === 1 ? `${asset.code} - ${asset.name}` : t('step_sign')}</p>
                </div>
                <div className="flex-1 overflow-y-auto p-6">
                    {step === 1 ? (
                        <div className="space-y-4">
                            {type === 'assign' && ( <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t('lbl_receiver')}</label><input autoFocus type="text" className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100" placeholder="..." value={employeeName} onChange={e => setEmployeeName(e.target.value)} /></div> )}
                            {type !== 'revoke' && ( <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t('lbl_target_branch')} {type === 'transfer' && '(Mới)'}</label><select className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100" value={targetBranch} onChange={e => { setTargetBranch(e.target.value); setTargetDept(''); }} disabled={type === 'assign'}> <option value="">-- Chọn Chi nhánh --</option> {branches.map(b => <option key={b.id} value={b.name}>{b.name}</option>)} </select></div> )}
                            {type !== 'revoke' && ( <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t('lbl_target_dept')}</label><select className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100" value={targetDept} onChange={e => setTargetDept(e.target.value)} disabled={!targetBranch}> <option value="">-- Chọn phòng ban / Vị trí --</option> {availableDepartments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)} </select> {!targetBranch && <p className="text-xs text-slate-500 mt-1">* Vui lòng chọn chi nhánh trước</p>} </div> )}
                            {type !== 'revoke' && ( <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t('lbl_note')}</label><textarea className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100" rows={2} placeholder="Ví dụ: Kèm theo sạc, chuột, túi..." value={handoverNote} onChange={e => setHandoverNote(e.target.value)} /> </div> )}
                            {type === 'revoke' && ( <> <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t('lbl_return_loc')}</label><input type="text" className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100" value={returnLocation} onChange={e => setReturnLocation(e.target.value)} /></div> <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t('lbl_condition')}</label><select className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100" value={assetCondition} onChange={e => setAssetCondition(e.target.value)}> <option value="Bình thường">Bình thường</option> <option value="Cần bảo trì">Cần bảo trì</option> <option value="Hỏng">Hỏng</option> </select></div> <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t('lbl_revoke_reason')}</label><textarea className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100" rows={2} value={revokeReason} onChange={e => setRevokeReason(e.target.value)}/></div> </> )}
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div className="bg-white text-slate-900 p-8 rounded-lg text-sm shadow-inner border border-slate-300" style={{ fontFamily: '"Times New Roman", Times, serif', letterSpacing: '0px', fontVariantLigatures: 'none' }}>
                                {/* ... Print Template Preview ... */}
                                <div className="flex justify-between items-start mb-8"><div className="text-center"><h4 className="font-bold text-xs uppercase">CÔNG TY ASSETFLOW PRO</h4><p className="text-xs">Số: {asset.code}/BB-BG</p></div><div className="text-center"><h4 className="font-bold text-xs uppercase">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</h4><p className="font-bold text-[10px] underline underline-offset-2">Độc lập - Tự do - Hạnh phúc</p></div></div>
                                <div className="text-center mb-6"><h3 className="font-bold text-xl uppercase mb-1">{type === 'revoke' ? 'BIÊN BẢN THU HỒI TÀI SẢN' : (type === 'transfer' ? 'BIÊN BẢN ĐIỀU CHUYỂN TÀI SẢN' : 'BIÊN BẢN BÀN GIAO TÀI SẢN')}</h3><p className="italic text-xs">Hôm nay, ngày {new Date().getDate()} tháng {new Date().getMonth() + 1} năm {new Date().getFullYear()}</p><p className="italic text-xs">Tại: {type === 'revoke' ? returnLocation : targetDept}</p></div>
                                <div className="space-y-4">
                                    <div><h4 className="font-bold uppercase text-sm mb-1">I. BÊN GIAO (BÊN A):</h4><div className="pl-4 space-y-1"><p><span className="font-medium">- Ông/Bà:</span> {type === 'revoke' ? (asset.assignedTo || 'Người sử dụng') : (currentUser?.name || 'Phòng Quản trị Thiết bị')}</p><p><span className="font-medium">- Chức vụ:</span> {type === 'revoke' ? 'Nhân viên' : (currentUser?.role || 'Quản lý tài sản')}</p></div></div>
                                    <div><h4 className="font-bold uppercase text-sm mb-1">II. BÊN NHẬN (BÊN B):</h4><div className="pl-4 space-y-1"><p><span className="font-medium">- Ông/Bà:</span> {type === 'revoke' ? 'Phòng Quản trị Thiết bị' : (employeeName || targetDept)}</p><p><span className="font-medium">- Bộ phận:</span> {type === 'revoke' ? 'Kho tài sản' : targetDept}</p>{targetBranch && <p><span className="font-medium">- Chi nhánh:</span> {targetBranch}</p>}</div></div>
                                    <div><h4 className="font-bold uppercase text-sm mb-2">{type === 'transfer' ? 'III. NỘI DUNG ĐIỀU CHUYỂN:' : 'III. NỘI DUNG BÀN GIAO:'}</h4><p className="mb-2 pl-4">Bên A tiến hành {type === 'revoke' ? 'thu hồi từ' : (type === 'transfer' ? 'điều chuyển cho' : 'bàn giao cho')} Bên B tài sản với chi tiết như sau:</p><table className="w-full border-collapse border border-slate-900 mt-2 text-slate-900 text-xs"><thead><tr className="bg-slate-100 font-bold"><th className="border border-slate-900 p-2 text-center w-10">STT</th><th className="border border-slate-900 p-2 text-left">Mã TS</th><th className="border border-slate-900 p-2 text-left">Tên tài sản</th><th className="border border-slate-900 p-2 text-left">Thông số / Serial</th><th className="border border-slate-900 p-2 text-center">Tình trạng</th></tr></thead><tbody><tr><td className="border border-slate-900 p-2 text-center">1</td><td className="border border-slate-900 p-2 font-mono">{asset.code}</td><td className="border border-slate-900 p-2">{asset.name}</td><td className="border border-slate-900 p-2">{asset.serialNumber}</td><td className="border border-slate-900 p-2 text-center">{type === 'revoke' ? assetCondition : asset.status}</td></tr></tbody></table><div className="mt-2 pl-4 flex items-start gap-2"><span className="italic text-xs font-bold whitespace-nowrap mt-1">Ghi chú:</span><textarea value={handoverNote} onChange={(e) => setHandoverNote(e.target.value)} className="flex-1 bg-transparent border-b border-dotted border-slate-400 focus:border-blue-600 outline-none text-xs italic resize-none" rows={2} placeholder="Nhập ghi chú tại đây..." /></div>{type === 'revoke' && (<div className="mt-2 pl-4 flex items-start gap-2"><span className="font-bold text-xs text-red-600 whitespace-nowrap mt-1">Lý do thu hồi:</span><textarea value={revokeReason} onChange={(e) => setRevokeReason(e.target.value)} className="flex-1 bg-transparent border-b border-dotted border-red-300 focus:border-red-600 outline-none text-xs text-red-600 resize-none" rows={2} /></div>)}</div>
                                    <div><h4 className="font-bold uppercase text-sm mb-2">IV. CAM KẾT:</h4><div className="pl-4 space-y-1">{type === 'transfer' ? (<><p>Bên Giao xác nhận tài sản còn đủ điều kiện bàn giao và đúng tình trạng như mô tả.</p><p>Bên Nhận xác nhận đã nhận đầy đủ tài sản và chịu trách nhiệm bảo quản, sử dụng theo quy định.</p><p>Việc điều chuyển không làm thay đổi quyền sở hữu tài sản, chỉ thay đổi đơn vị quản lý/sử dụng.</p><p>Mọi phát sinh liên quan đến tài sản sau thời điểm điều chuyển sẽ do Bên Nhận chịu trách nhiệm.</p></>) : (<><p>Bên Nhận xác nhận đã kiểm tra và tiếp nhận đầy đủ tài sản nêu trên.</p><p>Bên Nhận có trách nhiệm bảo quản và sử dụng tài sản đúng mục đích.</p><p>Mọi hư hỏng, mất mát (nếu có) sẽ được xử lý theo quy định của công ty.</p></>)}</div></div>
                                </div>
                                <div className="grid grid-cols-2 gap-8 mt-12 mb-8"><div className="text-center"><h4 className="font-bold uppercase text-sm mb-1">ĐẠI DIỆN BÊN GIAO</h4><p className="italic text-xs mb-4">(Ký, ghi rõ họ tên)</p><SignaturePad value={senderSignature} onChange={setSenderSignature} /><p className="font-bold mt-2">{type === 'revoke' ? (asset.assignedTo || 'Người trả') : (currentUser?.name || 'Phòng Quản trị')}</p></div><div className="text-center"><h4 className="font-bold uppercase text-sm mb-1">ĐẠI DIỆN BÊN NHẬN</h4><p className="italic text-xs mb-2">(Ký, ghi rõ họ tên)</p><SignaturePad value={receiverSignature} onChange={setReceiverSignature} /><p className="font-bold mt-2">{type === 'revoke' ? (currentUser?.name || 'Quản trị viên') : (employeeName || targetDept || 'Người nhận')}</p></div></div>
                            </div>
                        </div>
                    )}
                </div>
                <div className="p-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-700 rounded-b-xl flex justify-between items-center">
                    <button onClick={step === 2 ? () => setStep(1) : onClose} className="px-4 py-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg">{step === 2 ? t('btn_back') : t('cancel')}</button>
                    <button onClick={step === 1 ? handleNext : handleFinalConfirm} disabled={step === 1 && (type === 'assign' ? (!employeeName || !targetDept) : (type === 'transfer' ? (!targetBranch || !targetDept) : !returnLocation))} className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium disabled:opacity-50">{step === 1 ? t('btn_next') : t('btn_sign_confirm')}</button>
                </div>
                {showSignatureWarning && ( <div className="absolute inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center rounded-xl p-4"> <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 p-6 rounded-xl shadow-2xl max-w-sm w-full animate-in zoom-in-95"> <div className="flex flex-col items-center text-center gap-4"> <div className="w-12 h-12 rounded-full bg-yellow-500/20 text-yellow-500 flex items-center justify-center mb-2"> <AlertTriangle size={24} /> </div> <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100">Chưa ký tên xác nhận</h4> <p className="text-slate-500 dark:text-slate-400 text-sm"> Vui lòng ký tên đầy đủ ở cả hai bên (Bên giao và Bên nhận) trước khi xác nhận biên bản. </p> <button onClick={() => setShowSignatureWarning(false)} className="mt-2 w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"> Đã hiểu </button> </div> </div> </div> )}
            </div>
        </div>
    )
}

const AssetFormModal: React.FC<{ assetToEdit?: Asset | null, assets?: Asset[], onClose: () => void, onSave: (a: Asset) => void, branches: any[], departments: any[], types: any[], categories: any[], suppliers: any[] }> = ({ assetToEdit, assets, onClose, onSave, branches, departments, types, categories, suppliers }) => {
    // ... (same as before)
    const { t } = useData();
    const [formData, setFormData] = useState<Partial<Asset>>(assetToEdit || { status: AssetStatus.NEW, type: types[0]?.name || 'Laptop', category: categories[0]?.name || 'Thiết bị CNTT', branch: '', depreciationMethod: 'Đường thẳng', documents: [], history: [], image: `https://picsum.photos/seed/${Date.now()}/200/200` });
    useEffect(() => { if (!assetToEdit && assets) { let maxId = 0; assets.forEach(a => { const match = a.code.match(/AST-(\d+)/); if (match) { const num = parseInt(match[1], 10); if (num > maxId) maxId = num; } }); const nextCode = `AST-${(maxId + 1).toString().padStart(4, '0')}`; setFormData(prev => ({ ...prev, code: nextCode })); } }, [assetToEdit, assets]);
    const selectedBranchId = branches.find(b => b.name === formData.branch)?.id;
    const availableDepartments = departments.filter(d => d.branchId === selectedBranchId);
    const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); const newAsset = { ...formData, id: assetToEdit?.id || '', currentValue: assetToEdit ? formData.currentValue : formData.price, } as Asset; onSave(newAsset); }
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => { const file = e.target.files?.[0]; if (file) { const reader = new FileReader(); reader.onloadend = () => { setFormData({ ...formData, image: reader.result as string }); }; reader.readAsDataURL(file); } };
    return ( <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"> <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-fade-in border border-slate-200 dark:border-slate-700"> <form onSubmit={handleSubmit}> <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center"> <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">{assetToEdit ? t('form_edit_title') : t('form_add_title')}</h3> <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">✕</button> </div> <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6"> <div className="space-y-4"> <div> <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-2">{t('lbl_image')}</label> <div className="flex items-start gap-4"> <div className="relative group w-24 h-24 rounded-lg overflow-hidden border border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-900"> <img src={formData.image} alt="Preview" className="w-full h-full object-cover" /> </div> <div className="flex flex-col justify-center pt-1"> <label className="cursor-pointer bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-white px-3 py-1.5 rounded-md text-sm font-medium transition-colors inline-flex items-center gap-2 border border-slate-300 dark:border-slate-600"> <Camera size={16} /> {t('btn_choose_img')} <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} /> </label> </div> </div> </div> <div> <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{t('lbl_code')}</label> <div className="relative"> <input required type="text" className={`w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 ${!assetToEdit ? 'opacity-80' : ''}`} value={formData.code || ''} readOnly={!assetToEdit} /> {!assetToEdit && <Lock size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />} </div> </div> <div> <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{t('lbl_name')}</label> <input required type="text" className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100" value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} /> </div> <div className="grid grid-cols-2 gap-3"> <div> <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{t('lbl_type')}</label> <select className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}> {types.map(t => <option key={t.id} value={t.name}>{t.name}</option>)} </select> </div> <div> <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{t('lbl_category')}</label> <select className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}> {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)} </select> </div> </div> <div> <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{t('lbl_branch')}</label> <select required className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100" value={formData.branch} onChange={e => setFormData({...formData, branch: e.target.value, location: ''})}> <option value="">-- {t('lbl_branch')} --</option> {branches.map(b => <option key={b.id} value={b.name}>{b.name}</option>)} </select> </div> </div> <div className="space-y-4"> <div> <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{t('lbl_supplier')}</label> <select className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100" value={formData.supplier} onChange={e => setFormData({...formData, supplier: e.target.value})}> <option value="">-- {t('lbl_supplier')} --</option> {suppliers.map(s => <option key={s.id} value={s.name}>{s.name}</option>)} </select> </div> <div className="grid grid-cols-2 gap-3"> <div> <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{t('lbl_purchase_date')}</label> <input type="date" className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100" value={formData.purchaseDate || ''} onChange={e => setFormData({...formData, purchaseDate: e.target.value})} /> </div> <div> <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{t('lbl_price')}</label> <input type="number" className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100" value={formData.price || 0} onChange={e => setFormData({...formData, price: Number(e.target.value)})} /> </div> </div> <div> <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{t('lbl_location')}</label> <select className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 disabled:opacity-50" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} disabled={!formData.branch}> <option value="">-- {t('lbl_location')} --</option> {availableDepartments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)} </select> </div> <div> <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{t('lbl_depreciation')}</label> <select className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100" value={formData.depreciationMethod} onChange={e => setFormData({...formData, depreciationMethod: e.target.value as any})}> <option>Đường thẳng</option> <option>Theo năm</option> <option>Theo giờ hoạt động</option> </select> </div> </div> </div> <div className="p-6 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-3 bg-slate-50 dark:bg-slate-900/50 rounded-b-xl"> <button type="button" onClick={onClose} className="px-4 py-2 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg">{t('cancel')}</button> <button type="submit" className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium shadow">{assetToEdit ? t('save') : t('add_new')}</button> </div> </form> </div> </div> )
}

const AssetList: React.FC = () => {
  const { 
    assets, createAsset, updateAsset,
    branches, assetCategories, departments, assetTypes, suppliers,
    currentUser, hasPermission, t
  } = useData();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [filterType, setFilterType] = useState<string>('ALL');
  
  const [activeBranchTab, setActiveBranchTab] = useState<string>('ALL');
  const [activeCategoryTab, setActiveCategoryTab] = useState<string>('ALL');
  
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [assignModalData, setAssignModalData] = useState<{asset: Asset, type: 'assign' | 'transfer' | 'revoke'} | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setActiveCategoryTab('ALL'); }, [activeBranchTab]);

  const filteredAssets = assets.filter(asset => {
    const matchesSearch = asset.name.toLowerCase().includes(searchTerm.toLowerCase()) || asset.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'ALL' || asset.status === filterStatus;
    const matchesType = filterType === 'ALL' || asset.type === filterType;
    const activeBranchName = activeBranchTab === 'ALL' ? null : branches.find(b => b.id === activeBranchTab)?.name;
    const matchesBranch = activeBranchTab === 'ALL' || asset.branch === activeBranchName;
    const matchesCategory = activeCategoryTab === 'ALL' || asset.category === activeCategoryTab;
    return matchesSearch && matchesStatus && matchesBranch && matchesCategory && matchesType;
  });

  const getStatusColor = (status: AssetStatus) => {
    switch (status) {
      case AssetStatus.IN_USE: return 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-200 border border-blue-200 dark:border-blue-800';
      case AssetStatus.AVAILABLE: return 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800';
      case AssetStatus.MAINTENANCE: return 'bg-orange-100 dark:bg-orange-900/50 text-orange-700 dark:text-orange-200 border border-orange-200 dark:border-orange-800';
      case AssetStatus.BROKEN: return 'bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-200 border border-red-200 dark:border-red-800';
      case AssetStatus.LIQUIDATED: return 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600';
      default: return 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300';
    }
  };

  const translateStatus = (status: AssetStatus) => {
    switch (status) {
      case AssetStatus.NEW: return t('status_new');
      case AssetStatus.IN_USE: return t('status_in_use');
      case AssetStatus.AVAILABLE: return t('status_available');
      case AssetStatus.MAINTENANCE: return t('status_maintenance');
      case AssetStatus.BROKEN: return t('status_broken');
      case AssetStatus.LIQUIDATED: return t('status_liquidated');
      default: return status;
    }
  };

  const handleOpenAddModal = () => { setEditingAsset(null); setIsFormModalOpen(true); };
  const handleOpenEditModal = (asset: Asset) => { setEditingAsset(asset); setIsFormModalOpen(true); };

  const handleSaveAssetForm = async (assetData: Asset) => {
      if (editingAsset) {
          await updateAsset(assetData);
      } else {
          await createAsset(assetData);
      }
      setIsFormModalOpen(false);
      setEditingAsset(null);
  };

  const handleUpdateAsset = async (updatedAsset: Asset) => {
    await updateAsset(updatedAsset);
    if (selectedAsset?.id === updatedAsset.id) {
        setSelectedAsset(updatedAsset);
    }
  };

  const handleAssign = async (assetId: string, employee: string, department: string, receiverSignature?: string, senderSignature?: string, note?: string) => {
     const asset = assets.find(a => a.id === assetId);
     if (!asset) return;
     const today = new Date().toISOString().split('T')[0];
     const noteText = note ? `Ghi chú: ${note}` : '';
     const newDocuments = [...(asset.documents || [])];
     newDocuments.unshift({ id: `doc-${Date.now()}`, name: `Biên bản bàn giao - ${employee}`, type: 'Contract', url: receiverSignature || '#', senderSignature: senderSignature, uploadDate: today, description: `Bàn giao cho ${employee} tại ${department}. ${noteText}` });
     const updatedAsset: Asset = { ...asset, status: AssetStatus.IN_USE, assignedTo: employee, location: department, documents: newDocuments, history: [ { id: Date.now().toString(), date: today, action: 'Gán tài sản', details: `Gán cho ${employee} - ${department} (Đã ký bàn giao). ${noteText}`, actor: currentUser?.name || 'Admin' }, ...asset.history ] };
     await handleUpdateAsset(updatedAsset);
     setAssignModalData(null);
  };

  const handleTransfer = async (assetId: string, newBranch: string, newLocation: string, receiverSignature?: string, senderSignature?: string, note?: string) => {
    const asset = assets.find(a => a.id === assetId);
    if (!asset) return;
    const today = new Date().toISOString().split('T')[0];
    const isBranchChange = newBranch && newBranch !== asset.branch;
    let details = isBranchChange ? `Chuyển từ ${asset.branch} (${asset.location}) sang ${newBranch} (${newLocation})` : `Chuyển từ ${asset.location} sang ${newLocation}`;
    if (note) details += `. Ghi chú: ${note}`;
     const newDocuments = [...(asset.documents || [])];
     newDocuments.unshift({ id: `doc-${Date.now()}`, name: `Biên bản điều chuyển - ${newLocation}`, type: 'Contract', url: receiverSignature || '#', senderSignature: senderSignature, uploadDate: today, description: details });
    const updatedAsset: Asset = { ...asset, branch: newBranch || asset.branch, location: newLocation, documents: newDocuments, history: [ { id: Date.now().toString(), date: today, action: 'Điều chuyển', details: details, actor: currentUser?.name || 'Admin' }, ...asset.history ] };
    await handleUpdateAsset(updatedAsset);
    setAssignModalData(null);
  };

  const handleRevokeAction = async (assetId: string, returnLocation: string, condition: string, reason: string, receiverSignature?: string, senderSignature?: string) => {
    const asset = assets.find(a => a.id === assetId);
    if (!asset) return;
    const today = new Date().toISOString().split('T')[0];
    let newStatus = AssetStatus.AVAILABLE;
    if (condition === 'Hỏng') newStatus = AssetStatus.BROKEN;
    if (condition === 'Cần bảo trì') newStatus = AssetStatus.MAINTENANCE;
    const newDocuments = [...(asset.documents || [])];
    newDocuments.unshift({ id: `doc-${Date.now()}`, name: `Biên bản thu hồi - ${asset.assignedTo}`, type: 'Contract', url: receiverSignature || '#', senderSignature: senderSignature, uploadDate: today, description: `Thu hồi. Lý do: ${reason}` });
    const updatedAsset: Asset = { ...asset, status: newStatus, assignedTo: undefined, location: returnLocation || 'Kho', documents: newDocuments, history: [ { id: Date.now().toString(), date: today, action: 'Thu hồi', details: `Thu hồi từ ${asset.assignedTo} về ${returnLocation}. Lý do: ${reason}`, actor: currentUser?.name || 'Admin' }, ...asset.history ] };
    await handleUpdateAsset(updatedAsset);
    setAssignModalData(null);
  };

  const handleDownloadTemplate = () => {
    const templateData = [ { 'Mã tài sản': 'AST-9999', 'Tên tài sản': 'Tên thiết bị mẫu', 'Loại': 'Laptop', 'Nhóm': 'Thiết bị CNTT', 'Chi nhánh': 'Trụ sở chính Hà Nội', 'Phòng ban/Vị trí': 'Phòng Kỹ thuật', 'Nhà cung cấp': 'FPT Shop', 'Ngày mua': '2024-01-01', 'Giá trị': 15000000, 'Serial': 'SN123456', 'Khấu hao (tháng)': 36 } ];
    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    XLSX.writeFile(wb, "Asset_Import_Template.xlsx");
  };

  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const arrayBuffer = evt.target?.result;
        const wb = XLSX.read(arrayBuffer, { type: 'array' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);
        if (data.length === 0) { alert("File không có dữ liệu!"); return; }
        
        let count = 0;
        for (const row of data as any[]) {
             const type = row['Loại'] || 'Khác';
             const category = row['Nhóm'] || 'Thiết bị chung';
             const branch = row['Chi nhánh'] || 'Chưa phân loại';
             const code = row['Mã tài sản'] || `AST-IMP-${Date.now()}-${count}`;
             
             const newAsset: Asset = {
                  id: '', 
                  code: code,
                  name: row['Tên tài sản'] || 'Tài sản chưa đặt tên',
                  type: type,
                  category: category,
                  branch: branch,
                  location: row['Phòng ban/Vị trí'] || 'Kho',
                  supplier: row['Nhà cung cấp'] || '',
                  purchaseDate: row['Ngày mua'] || new Date().toISOString().split('T')[0],
                  price: Number(row['Giá trị']) || 0,
                  currentValue: Number(row['Giá trị']) || 0,
                  serialNumber: row['Serial'] || `SN-${Date.now()}-${count}`,
                  depreciationPeriodMonths: Number(row['Khấu hao (tháng)']) || 36,
                  depreciationMethod: 'Đường thẳng',
                  status: AssetStatus.AVAILABLE,
                  image: `https://picsum.photos/seed/${code}/200/200`,
                  history: [ { id: `h-imp-${Date.now()}-${count}`, date: new Date().toISOString().split('T')[0], action: 'Import', details: 'Import từ Excel', actor: currentUser?.name || 'Admin' } ],
                  documents: []
             };
             await createAsset(newAsset);
             count++;
        }
        alert(`Đã nhập khẩu thành công ${count} tài sản!`);
      } catch (error) { console.error("Lỗi Import Excel:", error); alert("Có lỗi xảy ra khi đọc file. Vui lòng kiểm tra lại định dạng file Excel."); } finally { if (fileInputRef.current) fileInputRef.current.value = ''; }
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <div className="p-4 md:p-8 space-y-4 h-full flex flex-col w-full overflow-hidden">
      {/* Header and Actions */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 flex-shrink-0 mb-2">
        <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-100">{t('asset_list_title')}</h2>
        {hasPermission('ASSET_CREATE') && (
            <div className="grid grid-cols-2 sm:flex gap-2 w-full xl:w-auto">
                <input type="file" accept=".xlsx, .xls" ref={fileInputRef} className="hidden" onChange={handleImportExcel} onClick={(e) => { (e.target as HTMLInputElement).value = '' }} />
                <button onClick={handleDownloadTemplate} className="bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 px-3 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors border border-slate-200 dark:border-slate-600 text-sm whitespace-nowrap shadow-sm" title={t('btn_template')}> <FileSpreadsheet size={18} /> <span className="hidden sm:inline">{t('btn_template')}</span> </button>
                <button onClick={() => fileInputRef.current?.click()} className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all text-sm font-medium whitespace-nowrap"> <Upload size={18} /> <span>{t('btn_import')}</span> </button>
                <button onClick={handleOpenAddModal} className="col-span-2 sm:col-span-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all text-sm font-medium whitespace-nowrap"> <Plus size={18} /> <span>{t('btn_add_asset')}</span> </button>
            </div>
        )}
      </div>
      {/* Branch Tabs (Dynamic) */}
      <div className="border-b border-slate-200 dark:border-slate-700 flex-shrink-0 overflow-x-auto w-full no-scrollbar"> <div className="flex min-w-max"> <button onClick={() => setActiveBranchTab('ALL')} className={`px-4 md:px-6 py-3 text-sm font-bold whitespace-nowrap border-b-2 transition-all ${ activeBranchTab === 'ALL' ? 'border-blue-600 text-blue-700 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-900/10' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600' }`}> {t('tab_all_branches')} </button> {branches.map(branch => ( <button key={branch.id} onClick={() => setActiveBranchTab(branch.id)} className={`px-4 md:px-6 py-3 text-sm font-bold whitespace-nowrap border-b-2 transition-all ${ activeBranchTab === branch.id ? 'border-blue-600 text-blue-700 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-900/10' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600' }`}> {branch.name} </button> ))} </div> </div>
      {/* Category Sub-Tabs */}
      <div className="flex-shrink-0 pb-2 overflow-x-auto w-full no-scrollbar"> <div className="flex min-w-max gap-2 py-2"> <button onClick={() => setActiveCategoryTab('ALL')} className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-all shadow-sm ${ activeCategoryTab === 'ALL' ? 'bg-blue-100 dark:bg-blue-900/60 border-blue-200 dark:border-blue-700 text-blue-700 dark:text-blue-200' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-slate-200' }`}> {t('tab_all_groups')} </button> {assetCategories.map(cat => ( <button key={cat.id} onClick={() => setActiveCategoryTab(cat.name)} className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-all shadow-sm ${ activeCategoryTab === cat.name ? 'bg-indigo-100 dark:bg-indigo-900/60 border-indigo-200 dark:border-indigo-700 text-indigo-700 dark:text-indigo-200' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-slate-200' }`}> {cat.name} </button> ))} </div> </div>
      
      {/* Search & Filter Toolbar (Redesigned) */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-800 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex-shrink-0">
        
        {/* Search Input */}
        <div className="relative flex-1 w-full md:max-w-md group">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
            </div>
            <input 
                type="text" 
                placeholder={t('filter_search_placeholder')}
                className="block w-full pl-10 pr-3 py-2.5 bg-transparent border-none text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-0 sm:text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>

        {/* Vertical Divider (Desktop) */}
        <div className="hidden md:block w-px h-8 bg-slate-200 dark:bg-slate-700 mx-2"></div>

        {/* Filters */}
        <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0 no-scrollbar">
            
            {/* Type Filter */}
            <div className="relative group min-w-[140px]">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Layers className={`h-4 w-4 ${filterType !== 'ALL' ? 'text-blue-500' : 'text-slate-400'}`} />
                </div>
                <select 
                    className={`block w-full pl-9 pr-8 py-2 text-sm rounded-xl appearance-none cursor-pointer focus:outline-none transition-all font-medium border
                    ${filterType !== 'ALL' 
                        ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-800' 
                        : 'bg-slate-100 dark:bg-slate-700/50 text-slate-600 dark:text-slate-300 border-transparent hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                    value={filterType} 
                    onChange={(e) => setFilterType(e.target.value)}
                >
                    <option value="ALL">{t('filter_all_types')}</option>
                    {assetTypes.map(t => ( <option key={t.id} value={t.name}>{t.name}</option> ))}
                </select>
                <div className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none">
                    <ChevronDown className={`h-4 w-4 ${filterType !== 'ALL' ? 'text-blue-500' : 'text-slate-400'}`} />
                </div>
            </div>

            {/* Status Filter */}
            <div className="relative group min-w-[150px]">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Activity className={`h-4 w-4 ${filterStatus !== 'ALL' ? 'text-blue-500' : 'text-slate-400'}`} />
                </div>
                <select 
                    className={`block w-full pl-9 pr-8 py-2 text-sm rounded-xl appearance-none cursor-pointer focus:outline-none transition-all font-medium border
                    ${filterStatus !== 'ALL' 
                        ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-800' 
                        : 'bg-slate-100 dark:bg-slate-700/50 text-slate-600 dark:text-slate-300 border-transparent hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                    value={filterStatus} 
                    onChange={(e) => setFilterStatus(e.target.value)}
                >
                    <option value="ALL">{t('filter_all_statuses')}</option>
                    <option value={AssetStatus.AVAILABLE}>{t('status_available')}</option>
                    <option value={AssetStatus.IN_USE}>{t('status_in_use')}</option>
                    <option value={AssetStatus.MAINTENANCE}>{t('status_maintenance')}</option>
                    <option value={AssetStatus.LIQUIDATED}>{t('status_liquidated')}</option>
                </select>
                <div className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none">
                    <ChevronDown className={`h-4 w-4 ${filterStatus !== 'ALL' ? 'text-blue-500' : 'text-slate-400'}`} />
                </div>
            </div>
        </div>
      </div>

      {/* Asset Table / Cards */}
      <div className="flex flex-col flex-1 min-h-0 bg-white dark:bg-slate-800 md:bg-transparent rounded-lg md:rounded-none border md:border-none border-slate-200 dark:border-slate-700 overflow-hidden">
        {/* MOBILE CARD VIEW */}
        <div className="md:hidden overflow-y-auto h-full p-4 space-y-4 bg-slate-50 dark:bg-slate-900/50"> {filteredAssets.length > 0 ? ( filteredAssets.map(asset => ( <div key={asset.id} className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col gap-3"> <div className="flex gap-3"> <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 border border-slate-200 dark:border-slate-600"> <img src={asset.image} alt={asset.name} className="w-full h-full object-cover bg-slate-100 dark:bg-slate-900" /> </div> <div className="flex-1 min-w-0"> <h4 className="font-bold text-slate-900 dark:text-slate-100 truncate text-base">{asset.name}</h4> <div className="text-xs font-mono text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-1.5 py-0.5 rounded w-fit mb-1 border border-blue-100 dark:border-blue-800">{asset.code}</div> <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border ${getStatusColor(asset.status)}`}> {translateStatus(asset.status)} </span> </div> </div> <div className="grid grid-cols-2 gap-2 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-700 pt-3"> <div> <span className="block text-slate-400 dark:text-slate-500 mb-0.5">{t('table_type_group')}</span> <span className="text-slate-700 dark:text-slate-200 truncate block font-medium">{asset.type}</span> </div> <div> <span className="block text-slate-400 dark:text-slate-500 mb-0.5">{t('table_location')}</span> <span className="text-slate-700 dark:text-slate-200 truncate block font-medium">{asset.location}</span> </div> <div> <span className="block text-slate-400 dark:text-slate-500 mb-0.5">{t('table_user')}</span> <span className="text-slate-700 dark:text-slate-200 truncate block font-medium">{asset.assignedTo || '-'}</span> </div> <div> <span className="block text-slate-400 dark:text-slate-500 mb-0.5">{t('table_value')}</span> <span className="text-slate-900 dark:text-slate-100 font-bold">{new Intl.NumberFormat('vi-VN').format(asset.currentValue)} đ</span> </div> </div> <div className="flex justify-end gap-2 mt-1"> <button onClick={() => setSelectedAsset(asset)} className="flex-1 bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 text-blue-600 dark:text-blue-400 py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1 transition-colors border border-slate-200 dark:border-slate-600"> <Eye size={14} /> {t('detail')} </button> {hasPermission('ASSET_EDIT') && ( <button onClick={() => handleOpenEditModal(asset)} className="flex-1 bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 text-indigo-600 dark:text-indigo-400 py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1 transition-colors border border-slate-200 dark:border-slate-600"> <Edit size={14} /> {t('edit')} </button> )} {hasPermission('ASSET_ASSIGN') && ( <button onClick={() => { if(asset.status === AssetStatus.AVAILABLE || asset.status === AssetStatus.NEW) { setAssignModalData({ asset, type: 'assign' }); } else if(asset.status === AssetStatus.IN_USE) { setAssignModalData({ asset, type: 'transfer' }); } }} disabled={asset.status === AssetStatus.MAINTENANCE || asset.status === AssetStatus.LIQUIDATED || asset.status === AssetStatus.BROKEN} className="flex-1 bg-emerald-50 dark:bg-emerald-900/20 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1 transition-colors disabled:opacity-30 disabled:cursor-not-allowed" > {asset.status === AssetStatus.IN_USE ? <ArrowRightLeft size={14}/> : <UserPlus size={14}/>} {asset.status === AssetStatus.IN_USE ? t('btn_transfer') : t('btn_assign')} </button> )} </div> </div> )) ) : ( <div className="text-center py-12 text-slate-500 italic">{t('no_assets_found')}</div> )} </div>
        {/* DESKTOP TABLE VIEW */}
        <div className="hidden md:block overflow-auto h-full bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm"> <table className="w-full text-left border-collapse"> <thead className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-10 backdrop-blur-sm"> <tr> <th className="p-4 font-semibold text-slate-500 dark:text-slate-400 text-sm w-32 whitespace-nowrap">{t('table_asset')}</th> <th className="p-4 font-semibold text-slate-500 dark:text-slate-400 text-sm whitespace-nowrap">{t('table_type_group')}</th> <th className="p-4 font-semibold text-slate-500 dark:text-slate-400 text-sm whitespace-nowrap">{t('table_location')}</th> <th className="p-4 font-semibold text-slate-500 dark:text-slate-400 text-sm whitespace-nowrap">{t('table_user')}</th> <th className="p-4 font-semibold text-slate-500 dark:text-slate-400 text-sm whitespace-nowrap">{t('table_value')}</th> <th className="p-4 font-semibold text-slate-500 dark:text-slate-400 text-sm whitespace-nowrap text-center">{t('table_status')}</th> <th className="p-4 font-semibold text-slate-500 dark:text-slate-400 text-sm whitespace-nowrap text-right">{t('table_action')}</th> </tr> </thead> <tbody className="divide-y divide-slate-200 dark:divide-slate-700"> {filteredAssets.length > 0 ? ( filteredAssets.map(asset => ( <tr key={asset.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors group"> <td className="p-4"> <div className="flex items-center gap-3"> <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 overflow-hidden flex-shrink-0 shadow-sm"> <img src={asset.image} alt="" className="w-full h-full object-cover" /> </div> <div> <div className="font-bold text-slate-900 dark:text-slate-200 text-sm">{asset.name}</div> <div className="text-xs font-mono text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-1.5 py-0.5 rounded w-fit mt-0.5 border border-blue-100 dark:border-blue-800">{asset.code}</div> </div> </div> </td> <td className="p-4"> <div className="text-sm font-medium text-slate-700 dark:text-slate-300">{asset.type}</div> <div className="text-xs text-slate-500">{asset.category}</div> </td> <td className="p-4"> <div className="text-sm text-slate-700 dark:text-slate-300 font-medium">{asset.location}</div> <div className="text-xs text-slate-500">{asset.branch}</div> </td> <td className="p-4 text-sm text-slate-700 dark:text-slate-300"> {asset.assignedTo ? <span className="font-medium text-blue-600 dark:text-blue-400">{asset.assignedTo}</span> : <span className="text-slate-400 italic">-</span>} </td> <td className="p-4 text-sm font-bold text-slate-800 dark:text-slate-200"> {new Intl.NumberFormat('vi-VN').format(asset.currentValue)} </td> <td className="p-4 text-center"> <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${getStatusColor(asset.status)}`}> {translateStatus(asset.status)} </span> </td> <td className="p-4 text-right"> <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity"> <button onClick={() => setSelectedAsset(asset)} className="p-1.5 text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:text-blue-300 dark:hover:bg-blue-900/30 rounded transition-colors" title={t('detail')}> <Eye size={18} /> </button> {hasPermission('ASSET_EDIT') && ( <button onClick={() => handleOpenEditModal(asset)} className="p-1.5 text-indigo-500 hover:text-indigo-700 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:text-indigo-300 dark:hover:bg-indigo-900/30 rounded transition-colors" title={t('edit')}> <Edit size={18} /> </button> )} {hasPermission('ASSET_ASSIGN') && (asset.status === AssetStatus.AVAILABLE || asset.status === AssetStatus.NEW) && ( <button onClick={() => setAssignModalData({ asset, type: 'assign' })} className="p-1.5 text-emerald-500 hover:text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:text-emerald-300 dark:hover:bg-emerald-900/30 rounded transition-colors" title={t('btn_assign')}> <UserPlus size={18} /> </button> )} {hasPermission('ASSET_ASSIGN') && asset.status === AssetStatus.IN_USE && ( <button onClick={() => setAssignModalData({ asset, type: 'transfer' })} className="p-1.5 text-orange-500 hover:text-orange-700 hover:bg-orange-50 dark:text-orange-400 dark:hover:text-orange-300 dark:hover:bg-orange-900/30 rounded transition-colors" title={t('btn_transfer')}> <ArrowRightLeft size={18} /> </button> )} </div> </td> </tr> )) ) : ( <tr> <td colSpan={7} className="p-12 text-center text-slate-500 italic">{t('no_assets_found')}</td> </tr> )} </tbody> </table> </div>
      </div>
      {selectedAsset && ( <AssetDetailModal asset={selectedAsset} onClose={() => setSelectedAsset(null)} onAssign={hasPermission('ASSET_ASSIGN') ? () => { setSelectedAsset(null); setAssignModalData({ asset: selectedAsset, type: 'assign' }); } : undefined} onTransfer={hasPermission('ASSET_ASSIGN') ? () => { setSelectedAsset(null); setAssignModalData({ asset: selectedAsset, type: 'transfer' }); } : undefined} onRevoke={hasPermission('ASSET_ASSIGN') ? () => { setSelectedAsset(null); setAssignModalData({ asset: selectedAsset, type: 'revoke' }); } : undefined} /> )}
      {isFormModalOpen && ( <AssetFormModal assetToEdit={editingAsset} assets={assets} onClose={() => setIsFormModalOpen(false)} onSave={handleSaveAssetForm} branches={branches} departments={departments} types={assetTypes} categories={assetCategories} suppliers={suppliers} /> )}
      {assignModalData && ( <AssignTransferModal type={assignModalData.type} asset={assignModalData.asset} onClose={() => setAssignModalData(null)} branches={branches} departments={departments} currentUser={currentUser} onConfirm={(p1, p2, p3, p4, p5, p6) => { if (assignModalData.type === 'assign') handleAssign(assignModalData.asset.id, p1, p3, p4, p5, p6); else if (assignModalData.type === 'transfer') handleTransfer(assignModalData.asset.id, p2, p3, p4, p5, p6); else if (assignModalData.type === 'revoke') handleRevokeAction(assignModalData.asset.id, p1, p2, p3, p4, p5); }} /> )}
    </div>
  );
};

export default AssetList;
