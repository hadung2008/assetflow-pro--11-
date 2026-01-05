
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { InventorySession, AuditStatus, AuditAssignment, AuditRecord, Asset, Branch, Department, AssetCategory } from '../types';
import { 
    Camera, ScanLine, Plus, Calendar, MapPin, User, 
    CheckCircle2, AlertCircle, Lock, Search, MoreHorizontal, X, Save,
    CheckSquare, ListChecks, Play, FileCheck, AlertTriangle, XCircle, Layers, Building2, Map,
    Filter, RefreshCw, Loader, Image as ImageIcon, Download, Eye, Upload, ChevronRight, BarChart3,
    Clock, CheckCircle
} from 'lucide-react';
import * as XLSX from "xlsx";

const Audit: React.FC = () => {
  const { inventorySessions, createInventorySession, updateInventorySession, branches, departments, assets, assetCategories, hasPermission, t } = useData();
  const [selectedSession, setSelectedSession] = useState<InventorySession | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const stats = useMemo(() => {
      const active = inventorySessions.filter(s => s.status === AuditStatus.IN_PROGRESS).length;
      const planned = inventorySessions.filter(s => s.status === AuditStatus.PLANNED).length;
      const totalMismatch = inventorySessions.reduce((acc, s) => acc + s.stats.mismatch, 0);
      const totalCounted = inventorySessions.reduce((acc, s) => acc + s.stats.counted, 0);
      return { active, planned, totalMismatch, totalCounted };
  }, [inventorySessions]);

  const filteredSessions = inventorySessions.filter(s => {
      const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.code.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'ALL' || s.status === filterStatus;
      return matchesSearch && matchesStatus;
  });

  const handleCreateSession = async (newSession: InventorySession) => {
    await createInventorySession(newSession);
    setIsCreateModalOpen(false);
  };

  const handleUpdateStatus = async (id: string, newStatus: AuditStatus) => {
    const session = inventorySessions.find(s => s.id === id);
    if (!session) return;
    const updatedSession = { 
        ...session, 
        status: newStatus,
        stats: newStatus === AuditStatus.COMPLETED ? { ...session.stats, counted: session.stats.total, mismatch: 0 } : session.stats
    };
    await updateInventorySession(updatedSession);
    if (selectedSession?.id === id) {
        setSelectedSession(updatedSession);
    }
  };

  const handleUpdateSessionData = async (updatedSession: InventorySession) => {
      await updateInventorySession(updatedSession);
      setSelectedSession(updatedSession);
  }

  const translateAuditStatus = (status: string) => {
    switch(status) {
        case AuditStatus.PLANNED: return t('audit_status_planned');
        case AuditStatus.IN_PROGRESS: return t('audit_status_inprogress');
        case AuditStatus.COMPLETED: return t('audit_status_completed');
        case AuditStatus.RECONCILED: return t('audit_status_reconciled');
        case AuditStatus.LOCKED: return t('audit_status_locked');
        default: return status;
    }
  }

  return (
    <div className="p-4 md:p-8 space-y-6 animate-fade-in h-full flex flex-col">
      {!selectedSession ? (
        <>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 flex-shrink-0">
                <div>
                    <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-100">{t('audit_title')}</h2>
                    <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm md:text-base">{t('audit_subtitle')}</p>
                </div>
                {hasPermission('AUDIT_MANAGE') && (
                    <button onClick={() => setIsCreateModalOpen(true)} className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-lg shadow-blue-900/20 transition-all hover:scale-105 w-full md:w-auto justify-center font-bold">
                        <Plus size={20} /> <span>{t('audit_btn_create')}</span>
                    </button>
                )}
            </div>

            {/* Redesigned Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm relative overflow-hidden group">
                    <div className="absolute right-0 top-0 w-24 h-24 bg-blue-50 dark:bg-blue-900/10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl">
                                <ScanLine size={22} />
                            </div>
                            <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.active}</span>
                        </div>
                        <div className="text-slate-500 dark:text-slate-400 text-sm font-medium">{t('audit_stat_inprogress')}</div>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm relative overflow-hidden group">
                    <div className="absolute right-0 top-0 w-24 h-24 bg-slate-100 dark:bg-slate-700/20 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-3 bg-slate-100 dark:bg-slate-700/50 text-slate-600 dark:text-slate-300 rounded-xl">
                                <Calendar size={22} />
                            </div>
                            <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.planned}</span>
                        </div>
                        <div className="text-slate-500 dark:text-slate-400 text-sm font-medium">{t('audit_stat_planned')}</div>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm relative overflow-hidden group">
                    <div className="absolute right-0 top-0 w-24 h-24 bg-emerald-50 dark:bg-emerald-900/10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-xl">
                                <CheckCircle2 size={22} />
                            </div>
                            <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.totalCounted}</span>
                        </div>
                        <div className="text-slate-500 dark:text-slate-400 text-sm font-medium">{t('audit_stat_counted_total')}</div>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm relative overflow-hidden group">
                    <div className="absolute right-0 top-0 w-24 h-24 bg-red-50 dark:bg-red-900/10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-3 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-xl">
                                <AlertCircle size={22} />
                            </div>
                            <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.totalMismatch}</span>
                        </div>
                        <div className="text-slate-500 dark:text-slate-400 text-sm font-medium">{t('audit_stat_mismatch_total')}</div>
                    </div>
                </div>
            </div>

            {/* Redesigned Search & Filter Toolbar */}
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-800 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex-shrink-0">
                {/* Search Input */}
                <div className="relative flex-1 w-full group">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                    </div>
                    <input 
                        type="text" 
                        placeholder={t('audit_search_placeholder')}
                        className="block w-full pl-10 pr-3 py-2.5 bg-transparent border-none text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-0 sm:text-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                {/* Vertical Divider (Desktop) */}
                <div className="hidden md:block w-px h-8 bg-slate-200 dark:bg-slate-700 mx-2"></div>

                {/* Filter Pills */}
                <div className="flex gap-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0 no-scrollbar items-center px-1">
                    {['ALL', AuditStatus.PLANNED, AuditStatus.IN_PROGRESS, AuditStatus.COMPLETED, AuditStatus.LOCKED].map(status => {
                        const isActive = filterStatus === status;
                        return (
                            <button 
                                key={status} 
                                onClick={() => setFilterStatus(status)} 
                                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                                    isActive 
                                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100 shadow-md' 
                                    : 'bg-transparent text-slate-500 dark:text-slate-400 border-transparent hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-700 dark:hover:text-slate-200'
                                }`}
                            > 
                                {status === 'ALL' ? t('audit_filter_all') : translateAuditStatus(status)} 
                            </button>
                        );
                    })} 
                </div>
            </div>

            {/* Session Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-8">
                {filteredSessions.map(session => (
                    <AuditSessionCard 
                        key={session.id} 
                        session={session} 
                        onClick={() => setSelectedSession(session)} 
                        translateStatus={translateAuditStatus}
                    />
                ))}
                {filteredSessions.length === 0 && (
                    <div className="col-span-full text-center py-12 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 border-dashed">
                        <Search size={48} className="mx-auto text-slate-400 dark:text-slate-600 mb-4" />
                        <p className="text-slate-500 dark:text-slate-400 font-medium">{t('audit_no_session_found')}</p>
                    </div>
                )}
            </div>
        </>
      ) : (
          <AuditDetailView 
            session={selectedSession} 
            onBack={() => setSelectedSession(null)}
            onUpdateStatus={handleUpdateStatus}
            onUpdateSessionData={handleUpdateSessionData}
            translateStatus={translateAuditStatus}
          />
      )}

      {isCreateModalOpen && ( <CreateAuditModal onClose={() => setIsCreateModalOpen(false)} onCreate={handleCreateSession} branches={branches} departments={departments} assets={assets} categories={assetCategories} /> )}
    </div>
  );
};

/* --- SUB-COMPONENTS --- */
const AuditSessionCard: React.FC<{ session: InventorySession, onClick: () => void, translateStatus: (s:string) => string }> = ({ session, onClick, translateStatus }) => {
    const { t } = useData();
    const getStatusColor = (status: AuditStatus) => { switch(status) { case AuditStatus.PLANNED: return 'bg-slate-100 dark:bg-slate-600/20 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-600/30'; case AuditStatus.IN_PROGRESS: return 'bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-500/30'; case AuditStatus.COMPLETED: return 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30'; case AuditStatus.RECONCILED: return 'bg-orange-100 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-500/30'; case AuditStatus.LOCKED: return 'bg-purple-100 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-500/30'; default: return 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'; } };
    const progress = session.stats.total > 0 ? Math.round((session.stats.counted / session.stats.total) * 100) : 0;
    return ( <div onClick={onClick} className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/10 dark:hover:shadow-blue-900/10 transition-all cursor-pointer group flex flex-col h-full relative overflow-hidden"> <div className={`absolute top-0 left-0 bottom-0 w-1 ${ session.status === AuditStatus.IN_PROGRESS ? 'bg-blue-500' : session.status === AuditStatus.COMPLETED ? 'bg-emerald-500' : session.status === AuditStatus.LOCKED ? 'bg-purple-500' : 'bg-slate-400 dark:bg-slate-600' }`}></div> <div className="flex justify-between items-start mb-3 pl-2"> <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-500 bg-slate-50 dark:bg-slate-900 px-2 py-1 rounded border border-slate-200 dark:border-slate-700/50">{session.code}</span> <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wide ${getStatusColor(session.status)}`}>{translateStatus(session.status)}</span> </div> <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100 mb-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1 pl-2">{session.name}</h3> <div className="space-y-2 mt-4 flex-1 pl-2"> <div className="flex items-start gap-2 text-sm text-slate-500 dark:text-slate-400"> <MapPin size={14} className="mt-0.5 shrink-0 text-slate-400 dark:text-slate-500"/> <span className="line-clamp-2 leading-tight">{session.location}</span> </div> <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400"> <Calendar size={14} className="shrink-0 text-slate-400 dark:text-slate-500"/> <span>{session.startDate} - {session.endDate}</span> </div> <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400"> <User size={14} className="shrink-0 text-slate-400 dark:text-slate-500"/> <span>{session.manager}</span> </div> </div> <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-700/50 pl-2"> <div className="flex justify-between text-xs mb-1.5 font-medium"> <span className="text-slate-500 dark:text-slate-400">{t('audit_progress_label')}</span> <span className="text-slate-700 dark:text-slate-200">{progress}%</span> </div> <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 mb-3"> <div className={`h-2 rounded-full transition-all duration-500 ${session.status === AuditStatus.LOCKED ? 'bg-purple-500' : session.status === AuditStatus.COMPLETED ? 'bg-emerald-500' : 'bg-blue-500'}`} style={{ width: `${progress}%` }} ></div> </div> <div className="flex justify-between items-center text-xs"> <div className="flex gap-3"> <span className="text-slate-500 dark:text-slate-400">{t('audit_label_total')}: <strong className="text-slate-700 dark:text-slate-200">{session.stats.total}</strong></span> <span className="text-slate-500 dark:text-slate-400">{t('audit_label_counted')}: <strong className="text-blue-600 dark:text-blue-400">{session.stats.counted}</strong></span> </div> {session.stats.mismatch > 0 && ( <span className="text-red-600 dark:text-red-400 font-bold bg-red-100 dark:bg-red-900/20 px-2 py-0.5 rounded border border-red-200 dark:border-red-900/30 flex items-center gap-1"> <AlertCircle size={10} /> {t('audit_label_mismatch')}: {session.stats.mismatch} </span> )} </div> </div> </div> )
}

const AuditDetailView: React.FC<{ session: InventorySession, onBack: () => void, onUpdateStatus: (id: string, s: AuditStatus) => void, onUpdateSessionData: (s: InventorySession) => void, translateStatus: (s: string) => string }> = ({ session, onBack, onUpdateStatus, onUpdateSessionData, translateStatus }) => {
    // ... (rest of the component remains the same)
    const { t, assets } = useData();
    const [activeTab, setActiveTab] = useState<'overview' | 'assets'>('overview');
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const [scannedAsset, setScannedAsset] = useState<Asset | null>(null);
    const [scanNote, setScanNote] = useState('');
    const [scanStatus, setScanStatus] = useState<'MATCH' | 'MISMATCH' | 'MISSING' | 'EXTRA'>('MATCH');
    const [scannedImage, setScannedImage] = useState<string | null>(null);
    const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const miniVideoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    
    useEffect(() => { if (!scannedAsset && isCameraOpen && mediaStream && videoRef.current) { videoRef.current.srcObject = mediaStream; } if (scannedAsset && isCameraOpen && mediaStream && !scannedImage && miniVideoRef.current) { miniVideoRef.current.srcObject = mediaStream; } }, [scannedAsset, isCameraOpen, mediaStream, scannedImage]);
    const startCamera = async () => { try { setIsCameraOpen(true); setScannedAsset(null); setScannedImage(null); const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); setMediaStream(stream); } catch (err) { console.error("Error accessing camera:", err); alert("Không thể truy cập Camera. Vui lòng cấp quyền hoặc kiểm tra thiết bị."); setIsCameraOpen(false); } };
    const stopCamera = () => { if (mediaStream) { const tracks = mediaStream.getTracks(); tracks.forEach(track => track.stop()); setMediaStream(null); } if (videoRef.current) videoRef.current.srcObject = null; if (miniVideoRef.current) miniVideoRef.current.srcObject = null; setIsCameraOpen(false); setScannedAsset(null); setScannedImage(null); };
    const captureFrame = () => { const activeVideo = miniVideoRef.current || videoRef.current; const canvas = canvasRef.current; if (activeVideo && canvas && activeVideo.readyState === 4) { canvas.width = activeVideo.videoWidth; canvas.height = activeVideo.videoHeight; const ctx = canvas.getContext('2d'); if (ctx) { ctx.drawImage(activeVideo, 0, 0, canvas.width, canvas.height); const dataUrl = canvas.toDataURL('image/png'); setScannedImage(dataUrl); } } }
    
    const processScanResult = () => { if (!assets || assets.length === 0) { alert("Không có tài sản trong hệ thống để kiểm tra."); return; } const randomAsset = assets[Math.floor(Math.random() * assets.length)]; if (session.records.find(r => r.assetId === randomAsset.id)) { alert(`Tài sản ${randomAsset.code} đã được quét trước đó!`); return; } setScannedAsset(randomAsset); setScanStatus('MATCH'); setScanNote(''); };
    const handleSaveScanResult = () => { if (!scannedAsset) return; const newRecord: AuditRecord = { id: `rec-${Date.now()}`, assetId: scannedAsset.id, assetCode: scannedAsset.code, assetName: scannedAsset.name, systemLocation: scannedAsset.location, scannedLocation: 'Vị trí hiện tại (Scan)', status: scanStatus, scannedBy: 'Admin User', scannedAt: new Date().toLocaleString('vi-VN'), note: scanNote, image: scannedImage || undefined }; const newCounted = session.stats.counted + 1; const newMismatch = session.stats.mismatch + (scanStatus !== 'MATCH' ? 1 : 0); const updatedSession: InventorySession = { ...session, stats: { ...session.stats, counted: newCounted, mismatch: newMismatch }, records: [newRecord, ...session.records] }; onUpdateSessionData(updatedSession); stopCamera(); setScanNote(''); setActiveTab('assets'); }
    const handleExportExcel = () => { const data = session.records.map(r => ({ 'Mã TS': r.assetCode, 'Tên tài sản': r.assetName, 'Vị trí hệ thống': r.systemLocation, 'Vị trí kiểm kê': r.scannedLocation, 'Kết quả': r.status, 'Ghi chú': r.note || '', 'Người quét': r.scannedBy, 'Thời gian': r.scannedAt })); const ws = XLSX.utils.json_to_sheet(data); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, "Chi tiet kiem ke"); XLSX.writeFile(wb, `Audit_Detail_${session.code}.xlsx`); }
    
    const StatusStepper = () => { const steps = [AuditStatus.PLANNED, AuditStatus.IN_PROGRESS, AuditStatus.COMPLETED, AuditStatus.RECONCILED, AuditStatus.LOCKED]; const currentIndex = steps.indexOf(session.status); return ( <div className="flex items-center justify-between w-full max-w-4xl mx-auto px-4 py-4 min-w-[600px]"> {steps.map((step, idx) => { const isCompleted = idx <= currentIndex; const isCurrent = idx === currentIndex; return ( <React.Fragment key={step}> <div className="flex flex-col items-center gap-2 relative z-10 group"> <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all flex-shrink-0 ${ isCurrent ? 'bg-blue-600 text-white ring-4 ring-blue-100 dark:ring-blue-500/20 scale-110' : isCompleted ? 'bg-emerald-500 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400' }`}> {isCompleted ? (isCurrent ? (idx + 1) : <CheckCircle2 size={16}/>) : (idx + 1)} </div> <span className={`text-[10px] uppercase font-bold tracking-wider absolute -bottom-6 w-32 text-center transition-colors ${isCompleted ? 'text-slate-800 dark:text-slate-200' : 'text-slate-400 dark:text-slate-600'}`}> {translateStatus(step)} </span> </div> {idx < steps.length - 1 && ( <div className={`flex-1 h-1 mx-2 rounded-full transition-all ${idx < currentIndex ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-800'}`}></div> )} </React.Fragment> ) })} </div> ) }

    return (
        <div className="flex flex-col h-full animate-fade-in space-y-6">
             {isCameraOpen && ( <div className="fixed inset-0 z-[60] bg-black flex flex-col animate-fade-in"> <canvas ref={canvasRef} className="hidden"></canvas> <div className="relative flex-1 overflow-hidden bg-black flex flex-col"> {!scannedAsset ? ( <div className="relative flex-1"> <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" /> <div className="absolute inset-0 flex items-center justify-center pointer-events-none"> <div className="w-64 h-64 border-2 border-blue-500 relative shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]"> <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-blue-500 -mt-1 -ml-1"></div> <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-blue-500 -mt-1 -mr-1"></div> <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-blue-500 -mb-1 -ml-1"></div> <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-blue-500 -mb-1 -mr-1"></div> <div className="w-full h-0.5 bg-red-500 absolute top-1/2 shadow-[0_0_10px_rgba(239,68,68,0.8)] animate-[pulse_2s_ease-in-out_infinite]"></div> </div> <div className="absolute bottom-20 text-white text-sm font-medium bg-black/50 px-4 py-2 rounded-full backdrop-blur-sm"> {t('audit_scan_instruction')} </div> </div> </div> ) : ( <div className="flex-1 bg-slate-900 flex flex-col items-center justify-center p-6 animate-in zoom-in-95"> <div className="w-full max-w-md bg-slate-800 rounded-xl shadow-2xl border border-slate-700 overflow-hidden"> <div className="p-4 border-b border-slate-700 bg-emerald-900/20 flex items-center gap-3"> <CheckCircle2 className="text-emerald-400" size={24} /> <div> <h3 className="font-bold text-emerald-400">{t('audit_scan_found')}</h3> <p className="text-xs text-emerald-300/70">{t('audit_scan_confirm')}</p> </div> </div> <div className="p-4 space-y-4"> <div className="flex gap-4 p-3 bg-slate-700/30 rounded-lg border border-slate-700"> <img src={scannedAsset.image} className="w-16 h-16 rounded bg-slate-900 object-cover border border-slate-600" /> <div> <h4 className="font-bold text-slate-100">{scannedAsset.name}</h4> <p className="text-sm text-blue-400 font-mono mb-1">{scannedAsset.code}</p> <p className="text-xs text-slate-400">{scannedAsset.location}</p> </div> </div> <div> <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">{t('audit_scan_current_img')}</label> {scannedImage ? ( <div className="relative group"> <img src={scannedImage} className="w-full h-40 object-cover rounded-lg border border-slate-600" /> <button onClick={() => setScannedImage(null)} className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-full hover:bg-red-600 transition-colors"><X size={16} /></button> </div> ) : ( <div className="relative w-full h-40 bg-black rounded-lg overflow-hidden border border-slate-600 group"> <video ref={miniVideoRef} autoPlay playsInline muted className="w-full h-full object-cover opacity-80" /> <button onClick={captureFrame} className="absolute inset-0 flex flex-col items-center justify-center text-white hover:bg-black/20 transition-all gap-2 z-10"> <div className="p-3 bg-white/20 backdrop-blur rounded-full border border-white/50"><Camera size={24} /></div> <span className="text-sm font-medium drop-shadow-md">{t('audit_scan_capture')}</span> </button> </div> )} </div> <div className="grid grid-cols-2 gap-3"> <div> <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">{t('audit_scan_result')}</label> <select className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 outline-none focus:border-blue-500" value={scanStatus} onChange={(e) => setScanStatus(e.target.value as any)}> <option value="MATCH">{t('audit_scan_match')}</option> <option value="MISMATCH">{t('audit_scan_mismatch')}</option> <option value="MISSING">{t('audit_scan_missing')}</option> <option value="EXTRA">{t('audit_scan_extra')}</option> </select> </div> <div> <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">{t('audit_scan_note')}</label> <input type="text" className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 outline-none focus:border-blue-500" placeholder="..." value={scanNote} onChange={e => setScanNote(e.target.value)} /> </div> </div> </div> <div className="p-4 bg-slate-900/50 border-t border-slate-700 flex gap-3"> <button onClick={() => { setScannedAsset(null); setScannedImage(null); }} className="flex-1 py-3 bg-slate-700 text-slate-300 rounded-lg font-medium hover:bg-slate-600">{t('cancel')}</button> <button onClick={handleSaveScanResult} disabled={!scannedImage} className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"><Save size={18} /> {t('audit_btn_save_result')}</button> </div> </div> </div> )} <button onClick={stopCamera} className="absolute top-6 right-6 p-3 bg-black/50 text-white rounded-full hover:bg-red-900/50 transition-colors z-50"><X size={24} /></button> </div> {!scannedAsset && ( <div className="p-6 bg-slate-900 border-t border-slate-800 flex flex-col items-center gap-4 pb-10"> <button onClick={processScanResult} className="w-full max-w-sm px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 rounded-xl font-medium shadow flex items-center justify-center gap-3 transition-all active:scale-95"><RefreshCw size={20} /> {t('audit_btn_simulate')}</button> </div> )} </div> )}
            <div className="flex items-center gap-4 mb-2"> <button onClick={onBack} className="p-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors border border-slate-200 dark:border-slate-700"> <ChevronRight size={20} className="rotate-180" /> </button> <div className="flex-1"> <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex flex-col md:flex-row md:items-center gap-1 md:gap-2"> {session.name} <span className={`px-2 py-0.5 rounded text-xs font-bold border uppercase tracking-wide w-fit ${ session.status === AuditStatus.IN_PROGRESS ? 'bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-500/30' : session.status === AuditStatus.COMPLETED ? 'bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30' : 'bg-slate-200 dark:bg-slate-700/50 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-600' }`}>{translateStatus(session.status)}</span> </h2> <p className="text-slate-500 dark:text-slate-400 text-sm">{session.code}</p> </div> <div className="flex gap-2"> {session.status !== AuditStatus.PLANNED && <button onClick={handleExportExcel} className="bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600 px-3 md:px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors"><Download size={18}/> <span className="hidden md:inline">Excel</span></button>} {session.status === AuditStatus.PLANNED && <button onClick={() => onUpdateStatus(session.id, AuditStatus.IN_PROGRESS)} className="bg-blue-600 hover:bg-blue-700 text-white px-3 md:px-4 py-2 rounded-lg font-medium flex items-center gap-2 shadow"><Play size={18} /> <span className="hidden md:inline">{t('audit_btn_start')}</span></button>} {session.status === AuditStatus.IN_PROGRESS && ( <> <button onClick={startCamera} className="bg-blue-600 hover:bg-blue-700 text-white px-3 md:px-4 py-2 rounded-lg font-medium flex items-center gap-2 shadow animate-pulse"><Camera size={18} /> <span className="hidden md:inline">{t('audit_btn_scan_qr')}</span></button> <button onClick={() => onUpdateStatus(session.id, AuditStatus.COMPLETED)} className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 md:px-4 py-2 rounded-lg font-medium flex items-center gap-2 shadow"><CheckSquare size={18} /> <span className="hidden md:inline">{t('audit_btn_complete')}</span></button> </> )} {session.status === AuditStatus.COMPLETED && <button onClick={() => onUpdateStatus(session.id, AuditStatus.RECONCILED)} className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 shadow"><ListChecks size={18} /> {t('audit_btn_reconcile')}</button>} {session.status === AuditStatus.RECONCILED && <button onClick={() => onUpdateStatus(session.id, AuditStatus.LOCKED)} className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 shadow"><Lock size={18} /> {t('audit_btn_lock')}</button>} </div> </div>
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl mb-6 shadow-sm overflow-x-auto"> <StatusStepper /> </div>
            <div className="flex flex-col lg:flex-row gap-6 h-full min-h-0"> <div className="lg:w-80 flex-shrink-0 space-y-6 overflow-y-auto pr-0 lg:pr-2 grid grid-cols-1 md:grid-cols-2 lg:block gap-4 lg:gap-6"> <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm h-fit"> <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2 uppercase text-xs tracking-wider"><BarChart3 size={16}/> {t('audit_detail_stats_progress')}</h4> <div className="space-y-4"> <div> <div className="flex justify-between text-sm mb-1 text-slate-500 dark:text-slate-400"> <span>{t('audit_detail_counted')}</span> <span className="text-slate-900 dark:text-slate-200">{session.stats.counted}/{session.stats.total}</span> </div> <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2"> <div className="bg-blue-500 h-2 rounded-full transition-all duration-500" style={{ width: `${(session.stats.counted / Math.max(session.stats.total, 1)) * 100}%` }}></div> </div> </div> <div className="grid grid-cols-2 gap-4 pt-2"> <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-lg p-3 border border-emerald-200 dark:border-emerald-900/30 text-center"> <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{session.stats.counted - session.stats.mismatch}</div> <div className="text-[10px] text-emerald-500 dark:text-emerald-300 uppercase font-bold">{t('audit_detail_match')}</div> </div> <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-3 border border-red-200 dark:border-red-900/30 text-center"> <div className="text-2xl font-bold text-red-600 dark:text-red-400">{session.stats.mismatch}</div> <div className="text-[10px] text-red-500 dark:text-red-300 uppercase font-bold">{t('audit_detail_mismatch')}</div> </div> </div> </div> </div> <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm h-fit"> <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2 uppercase text-xs tracking-wider"><User size={16}/> {t('audit_detail_general_info')}</h4> <div className="space-y-4 text-sm"> <div className="flex gap-3"> <div className="p-2 bg-slate-100 dark:bg-slate-700 rounded-lg text-slate-500 dark:text-slate-400 h-fit"><MapPin size={16}/></div> <div> <span className="block text-xs text-slate-500">{t('audit_detail_scope')}</span> <span className="text-slate-900 dark:text-slate-200">{session.location}</span> </div> </div> <div className="flex gap-3"> <div className="p-2 bg-slate-100 dark:bg-slate-700 rounded-lg text-slate-500 dark:text-slate-400 h-fit"><Calendar size={16}/></div> <div> <span className="block text-xs text-slate-500">{t('audit_detail_time')}</span> <span className="text-slate-900 dark:text-slate-200">{session.startDate} - {session.endDate}</span> </div> </div> <div className="flex gap-3"> <div className="p-2 bg-slate-100 dark:bg-slate-700 rounded-lg text-slate-500 dark:text-slate-400 h-fit"><User size={16}/></div> <div> <span className="block text-xs text-slate-500">{t('audit_detail_manager')}</span> <span className="text-slate-900 dark:text-slate-200">{session.manager}</span> </div> </div> </div> </div> </div> <div className="flex-1 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col overflow-hidden shadow-sm"> <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex flex-col md:flex-row items-start md:items-center justify-between bg-slate-50 dark:bg-slate-900/30 gap-4"> <div className="flex gap-4"> <button onClick={() => setActiveTab('overview')} className={`text-sm font-medium transition-colors ${activeTab === 'overview' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}>{t('audit_tab_scanned_list')} ({session.records.length})</button> </div> <div className="relative w-full md:w-auto"> <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /> <input type="text" placeholder={t('audit_search_asset_placeholder')} className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-900 dark:text-slate-200 focus:outline-none focus:border-blue-500 w-full md:w-48" /> </div> </div> <div className="flex-1 overflow-auto bg-white dark:bg-slate-800"> {session.records.length > 0 ? ( <table className="w-full text-left border-collapse min-w-[600px]"> <thead className="bg-slate-50 dark:bg-slate-900/50 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider sticky top-0 z-10 backdrop-blur-sm"> <tr> <th className="p-4 w-16 text-center">{t('audit_col_system_img')}</th> <th className="p-4">{t('audit_col_asset')}</th> <th className="p-4 w-20 text-center">{t('audit_col_evidence')}</th> <th className="p-4">{t('audit_col_location')}</th> <th className="p-4 text-center">{t('audit_col_status')}</th> <th className="p-4 text-right">{t('audit_col_detail')}</th> </tr> </thead> <tbody className="divide-y divide-slate-200 dark:divide-slate-700 text-sm"> {session.records.map((record) => { const asset = assets.find(a => a.id === record.assetId); return ( <tr key={record.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors group"> <td className="p-3 text-center"> <div className="w-10 h-10 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-600 mx-auto"> <img src={asset?.image || 'https://via.placeholder.com/150'} className="w-full h-full object-cover" /> </div> </td> <td className="p-4"> <div className="font-medium text-slate-900 dark:text-slate-200">{record.assetName}</div> <div className="text-xs text-blue-500 font-mono">{record.assetCode}</div> </td> <td className="p-3 text-center"> {record.image ? ( <div className="w-12 h-12 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-600 mx-auto cursor-pointer hover:scale-110 transition-transform shadow-sm" onClick={() => setPreviewImage(record.image!)}> <img src={record.image} className="w-full h-full object-cover" /> </div> ) : <div className="w-12 h-12 mx-auto bg-slate-100 dark:bg-slate-700 rounded-lg flex items-center justify-center text-xs text-slate-400">No Img</div>} </td> <td className="p-4"> <div className="text-slate-500 dark:text-slate-400 text-xs">Sys: {record.systemLocation}</div> <div className="text-slate-800 dark:text-slate-200 font-medium">Scan: {record.scannedLocation}</div> </td> <td className="p-4 text-center"> <span className={`px-2 py-1 rounded text-xs font-bold border ${ record.status === 'MATCH' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800' : record.status === 'MISMATCH' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800' : record.status === 'MISSING' ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800' }`}> {record.status} </span> </td> <td className="p-4 text-right text-xs text-slate-500 dark:text-slate-400"> <div>{record.scannedAt}</div> <div>{record.scannedBy}</div> </td> </tr> )})} </tbody> </table> ) : ( <div className="flex flex-col items-center justify-center h-full text-slate-500 py-12"> <ScanLine size={48} className="mb-4 opacity-50"/> <p>{t('audit_no_scan_data')}</p> </div> ) } </div> </div> </div> </div> ) }

const CreateAuditModal: React.FC<{ 
    onClose: () => void, 
    onCreate: (s: InventorySession) => void,
    branches: Branch[],
    departments: Department[],
    assets: Asset[],
    categories: AssetCategory[] 
}> = ({ onClose, onCreate, branches, departments, assets, categories }) => {
    const { t } = useData();
    const [name, setName] = useState('');
    const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
    const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
    const [scopeType, setScopeType] = useState<'DEPT' | 'CAT'>('DEPT');
    const [selectedScopeId, setSelectedScopeId] = useState('');
    const [manager, setManager] = useState('');
    const [note, setNote] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        let scopeName = '';
        if (scopeType === 'DEPT') {
            const d = departments.find(x => x.id === selectedScopeId);
            const b = branches.find(x => x.id === d?.branchId);
            scopeName = `Chi nhánh: ${b?.name} - PB: ${d?.name}`;
        } else {
            const c = categories.find(x => x.id === selectedScopeId);
            scopeName = `Nhóm tài sản: ${c?.name}`;
        }

        const newSession: InventorySession = {
            id: `inv-${Date.now()}`,
            code: `INV-${new Date().getFullYear()}-${Math.floor(Math.random()*1000)}`,
            name,
            startDate,
            endDate,
            location: scopeName,
            manager,
            status: AuditStatus.PLANNED,
            note,
            stats: {
                total: 0,
                counted: 0,
                mismatch: 0
            },
            assignments: [],
            records: []
        };
        
        if (scopeType === 'DEPT') {
            const dept = departments.find(d => d.id === selectedScopeId);
            if (dept) {
                const count = assets.filter(a => a.location === dept.name || a.branch === branches.find(b=>b.id===dept.branchId)?.name).length;
                newSession.stats.total = count;
            }
        } else {
            const cat = categories.find(c => c.id === selectedScopeId);
            if (cat) {
                const count = assets.filter(a => a.category === cat.name).length;
                newSession.stats.total = count;
            }
        }

        onCreate(newSession);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-lg border border-slate-200 dark:border-slate-700 flex flex-col max-h-[90vh]">
                <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50 rounded-t-xl">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">{t('audit_create_title')}</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"><X size={24}/></button>
                </div>
                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">{t('audit_create_name')} <span className="text-red-500">*</span></label>
                        <input required type="text" className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2.5 text-slate-900 dark:text-slate-100 focus:border-blue-500 outline-none" placeholder={t('audit_create_ph_name')} value={name} onChange={e => setName(e.target.value)} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">{t('audit_create_start_date')}</label>
                            <input required type="date" className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2.5 text-slate-900 dark:text-slate-100 focus:border-blue-500 outline-none" value={startDate} onChange={e => setStartDate(e.target.value)} />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">{t('audit_create_end_date')}</label>
                            <input required type="date" className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2.5 text-slate-900 dark:text-slate-100 focus:border-blue-500 outline-none" value={endDate} onChange={e => setEndDate(e.target.value)} />
                        </div>
                    </div>
                    
                    <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-700">
                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">{t('audit_create_scope_title')}</label>
                        <div className="flex gap-4 mb-4">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="radio" name="scope" className="text-blue-600 focus:ring-0" checked={scopeType === 'DEPT'} onChange={() => setScopeType('DEPT')} />
                                <span className="text-sm text-slate-700 dark:text-slate-300">{t('audit_scope_dept')}</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="radio" name="scope" className="text-blue-600 focus:ring-0" checked={scopeType === 'CAT'} onChange={() => setScopeType('CAT')} />
                                <span className="text-sm text-slate-700 dark:text-slate-300">{t('audit_scope_cat')}</span>
                            </label>
                        </div>
                        
                        {scopeType === 'DEPT' ? (
                            <select required className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 focus:border-blue-500 outline-none" value={selectedScopeId} onChange={e => setSelectedScopeId(e.target.value)}>
                                <option value="">-- {t('audit_select_dept')} --</option>
                                {departments.map(d => (
                                    <option key={d.id} value={d.id}>{d.name} ({branches.find(b=>b.id===d.branchId)?.name})</option>
                                ))}
                            </select>
                        ) : (
                            <select required className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 focus:border-blue-500 outline-none" value={selectedScopeId} onChange={e => setSelectedScopeId(e.target.value)}>
                                <option value="">-- {t('audit_select_cat')} --</option>
                                {categories.map(c => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">{t('audit_create_manager')}</label>
                        <input type="text" className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2.5 text-slate-900 dark:text-slate-100 focus:border-blue-500 outline-none" placeholder="..." value={manager} onChange={e => setManager(e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">{t('note')}</label>
                        <textarea className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2.5 text-slate-900 dark:text-slate-100 focus:border-blue-500 outline-none h-20 resize-none" placeholder={t('ph_note')} value={note} onChange={e => setNote(e.target.value)} />
                    </div>
                </form>
                <div className="p-6 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 rounded-b-xl flex justify-end gap-3">
                    <button type="button" onClick={onClose} className="px-5 py-2.5 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl font-medium transition-colors">{t('cancel')}</button>
                    <button type="submit" onClick={handleSubmit} className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-900/20 transition-transform active:scale-95">{t('audit_create_btn')}</button>
                </div>
            </div>
        </div>
    );
};

export default Audit;
