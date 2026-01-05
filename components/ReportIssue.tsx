
import React, { useState, useRef, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { Asset, MaintenanceRecord, AssetStatus } from '../types';
import { 
    Camera, Send, AlertTriangle, CheckCircle, Clock, Image as ImageIcon, 
    X, Loader, History, Search, ChevronRight, BarChart3, UploadCloud, 
    FileText, CheckCircle2, AlertCircle, ArrowLeft, ArrowRight, Sparkles
} from 'lucide-react';
import { analyzeMaintenanceImage } from '../services/geminiService';

const ReportIssue: React.FC = () => {
  const { assets, setAssets, maintenanceRecords, setMaintenanceRecords, currentUser, t } = useData();
  
  // State
  const [step, setStep] = useState<'LIST' | 'FORM'>('LIST');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Form State
  const [selectedAssetId, setSelectedAssetId] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'Thấp' | 'Trung bình' | 'Cao' | 'Khẩn cấp'>('Trung bình');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Data Processing
  const myAssets = assets.filter(a => 
    a.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    a.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const myHistory = useMemo(() => {
    return maintenanceRecords
        .filter(r => r.requester === currentUser?.name)
        .sort((a, b) => new Date(b.requestDate).getTime() - new Date(a.requestDate).getTime());
  }, [maintenanceRecords, currentUser]);

  const stats = useMemo(() => {
      return {
          total: myHistory.length,
          pending: myHistory.filter(r => r.status !== 'Hoàn thành' && r.status !== 'Đã nghiệm thu' && r.status !== 'Hủy').length,
          completed: myHistory.filter(r => r.status === 'Hoàn thành' || r.status === 'Đã nghiệm thu').length
      }
  }, [myHistory]);

  // Handlers
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        setImagePreview(base64);
        
        // AI Analysis
        setIsAnalyzing(true);
        const analysis = await analyzeMaintenanceImage(base64);
        setAiSuggestion(analysis);
        if (!description) setDescription(analysis); // Auto-fill if empty
        setIsAnalyzing(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssetId || !description) return;

    const asset = assets.find(a => a.id === selectedAssetId);
    const newRecord: MaintenanceRecord = {
      id: `m-${Date.now()}`,
      assetId: selectedAssetId,
      assetName: asset?.name || 'Unknown',
      type: 'Sửa chữa',
      priority: priority,
      requestDate: new Date().toISOString().split('T')[0],
      requester: currentUser?.name || 'Nhân viên',
      description: description,
      cost: 0,
      status: 'Mới',
      images: imagePreview ? [imagePreview] : []
    };

    // Save Record
    setMaintenanceRecords([newRecord, ...maintenanceRecords]);

    // Update Asset Status (Sync)
    const updatedAssets = assets.map(a => {
        if (a.id === selectedAssetId) {
            return {
                ...a,
                status: AssetStatus.MAINTENANCE,
                history: [
                    {
                        id: `h-${Date.now()}`,
                        date: new Date().toISOString().split('T')[0],
                        action: 'Báo hỏng',
                        details: `Yêu cầu sửa chữa: ${description}`,
                        actor: currentUser?.name || 'User'
                    },
                    ...a.history
                ]
            };
        }
        return a;
    });
    setAssets(updatedAssets);

    // Reset and go back
    resetForm();
    setStep('LIST');
  };

  const resetForm = () => {
      setSelectedAssetId('');
      setDescription('');
      setPriority('Trung bình');
      setImagePreview(null);
      setAiSuggestion('');
  }

  const getStatusColor = (status: string) => {
      if (status === 'Hoàn thành' || status === 'Đã nghiệm thu') return 'bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20';
      if (status === 'Mới') return 'bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-500/20';
      if (status === 'Hủy') return 'bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400 border-red-200 dark:border-red-500/20';
      return 'bg-orange-100 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-500/20'; // Processing, Waiting
  }

  const getPriorityColor = (p: string) => {
      switch(p) {
          case 'Khẩn cấp': return 'bg-red-500 border-red-600 shadow-red-900/20';
          case 'Cao': return 'bg-orange-500 border-orange-600 shadow-orange-900/20';
          case 'Trung bình': return 'bg-blue-500 border-blue-600 shadow-blue-900/20';
          default: return 'bg-slate-500 border-slate-600';
      }
  }

  const translateStatus = (status: string) => {
      switch (status) {
          case 'Mới': return t('maint_status_new');
          case 'Đang xử lý': return t('maint_status_inprogress');
          case 'Chờ linh kiện': return t('maint_status_waiting_parts');
          case 'Chờ duyệt': return t('maint_status_waiting_approval');
          case 'Hoàn thành': return t('maint_status_completed');
          case 'Đã nghiệm thu': return t('maint_status_accepted');
          case 'Hủy': return t('maint_status_cancelled');
          default: return status;
      }
  };

  const translatePriority = (p: string) => {
      switch (p) {
          case 'Thấp': return t('prio_low');
          case 'Trung bình': return t('prio_medium');
          case 'Cao': return t('prio_high');
          case 'Khẩn cấp': return t('prio_urgent');
          default: return p;
      }
  };

  return (
    <div className="p-4 md:p-8 h-full flex flex-col animate-fade-in max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 flex-shrink-0">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100">{t('issue_title')}</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">{t('issue_subtitle')}</p>
        </div>
        {step === 'LIST' && (
            <button 
                onClick={() => setStep('FORM')}
                className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-red-900/20 flex items-center gap-2 transition-all hover:scale-105 group"
            >
                <AlertTriangle size={20} className="group-hover:rotate-12 transition-transform"/>
                <span>{t('issue_btn_new')}</span>
            </button>
        )}
      </div>

      {step === 'LIST' ? (
        <div className="flex flex-col gap-8">
            {/* Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center gap-4 relative overflow-hidden group hover:shadow-md transition-all">
                    <div className="p-4 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        <FileText size={24} />
                    </div>
                    <div>
                        <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{t('stat_total_req')}</p>
                        <h3 className="text-3xl font-bold text-slate-900 dark:text-slate-100">{stats.total}</h3>
                    </div>
                    <div className="absolute -right-6 -bottom-6 text-slate-100 dark:text-slate-700/10 group-hover:text-blue-50 dark:group-hover:text-blue-500/10 transition-colors">
                        <FileText size={100} />
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center gap-4 relative overflow-hidden group hover:shadow-md transition-all">
                    <div className="p-4 bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400 rounded-xl group-hover:bg-orange-500 group-hover:text-white transition-colors">
                        <Clock size={24} />
                    </div>
                    <div>
                        <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{t('maint_metric_processing')}</p>
                        <h3 className="text-3xl font-bold text-slate-900 dark:text-slate-100">{stats.pending}</h3>
                    </div>
                    <div className="absolute -right-6 -bottom-6 text-slate-100 dark:text-slate-700/10 group-hover:text-orange-50 dark:group-hover:text-orange-500/10 transition-colors">
                        <Clock size={100} />
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center gap-4 relative overflow-hidden group hover:shadow-md transition-all">
                    <div className="p-4 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                        <CheckCircle2 size={24} />
                    </div>
                    <div>
                        <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{t('maint_status_completed')}</p>
                        <h3 className="text-3xl font-bold text-slate-900 dark:text-slate-100">{stats.completed}</h3>
                    </div>
                    <div className="absolute -right-6 -bottom-6 text-slate-100 dark:text-slate-700/10 group-hover:text-emerald-50 dark:group-hover:text-emerald-500/10 transition-colors">
                        <CheckCircle2 size={100} />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left: Active/History List */}
                <div className="lg:col-span-2 space-y-4">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-200 flex items-center gap-2">
                        <History size={20} className="text-blue-600 dark:text-blue-400" />
                        {t('issue_history')}
                    </h3>
                    
                    <div className="space-y-4">
                        {myHistory.length > 0 ? myHistory.map(record => (
                            <div key={record.id} className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-slate-500 transition-all shadow-sm group">
                                <div className="flex flex-col sm:flex-row gap-5">
                                    {/* Thumbnail */}
                                    <div className="w-full sm:w-32 h-32 sm:h-auto flex-shrink-0 bg-slate-100 dark:bg-slate-900 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 relative">
                                        {record.images && record.images.length > 0 ? (
                                            <img src={record.images[0]} className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-slate-400 dark:text-slate-600">
                                                <ImageIcon size={32} />
                                            </div>
                                        )}
                                        <div className={`absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold text-white shadow-sm ${getPriorityColor(record.priority)}`}>
                                            {translatePriority(record.priority)}
                                        </div>
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 flex flex-col justify-between">
                                        <div>
                                            <div className="flex justify-between items-start mb-2">
                                                <div>
                                                    <h4 className="font-bold text-lg text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{record.assetName}</h4>
                                                    <p className="text-xs text-slate-500 font-mono">ID: {record.id}</p>
                                                </div>
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(record.status)}`}>
                                                    {translateStatus(record.status)}
                                                </span>
                                            </div>
                                            <p className="text-slate-600 dark:text-slate-400 text-sm line-clamp-2 mb-3 leading-relaxed">{record.description}</p>
                                        </div>
                                        
                                        <div className="flex items-center gap-6 text-xs text-slate-500 border-t border-slate-100 dark:border-slate-700 pt-3 mt-auto">
                                            <div className="flex items-center gap-1.5">
                                                <Clock size={14}/> 
                                                <span>{record.requestDate}</span>
                                            </div>
                                            {record.technician && (
                                                <div className="flex items-center gap-1.5">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                                                    <span className="text-slate-700 dark:text-slate-300">{t('lbl_technician')}: {record.technician}</span>
                                                </div>
                                            )}
                                            <div className="ml-auto flex items-center gap-1 text-blue-600 dark:text-blue-400 font-medium group-hover:translate-x-1 transition-transform cursor-pointer">
                                                {t('detail')} <ChevronRight size={14}/>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )) : (
                            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 border-dashed p-12 text-center flex flex-col items-center justify-center">
                                <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center mb-4 shadow-sm">
                                    <FileText size={32} className="text-slate-400 dark:text-slate-600" />
                                </div>
                                <h4 className="text-slate-700 dark:text-slate-300 font-bold mb-1">{t('no_requests')}</h4>
                                <p className="text-slate-500 text-sm mb-6 max-w-xs mx-auto">{t('no_requests_desc')}</p>
                                <button onClick={() => setStep('FORM')} className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 text-sm font-medium flex items-center gap-2">
                                    {t('btn_create_first')} <ArrowRight size={16}/>
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right: Quick Guide */}
                <div className="space-y-6">
                    <div className="bg-gradient-to-br from-indigo-50 to-white dark:from-indigo-900/40 dark:to-slate-900 border border-indigo-100 dark:border-indigo-500/30 rounded-2xl p-6 relative overflow-hidden shadow-sm">
                        <div className="relative z-10">
                            <h3 className="font-bold text-indigo-900 dark:text-white mb-4 flex items-center gap-2">
                                <AlertCircle size={20} className="text-indigo-500 dark:text-indigo-400" />
                                {t('issue_guide')}
                            </h3>
                            <ul className="space-y-4">
                                {[
                                    { text: t('guide_1'), icon: Camera },
                                    { text: t('guide_2'), icon: FileText },
                                    { text: t('guide_3'), icon: BarChart3 },
                                    { text: t('guide_4'), icon: AlertTriangle },
                                ].map((item, idx) => (
                                    <li key={idx} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300">
                                        <div className="mt-0.5 p-1 bg-white dark:bg-indigo-500/20 rounded text-indigo-600 dark:text-indigo-300 shadow-sm border border-indigo-50 dark:border-transparent">
                                            <item.icon size={14} />
                                        </div>
                                        <span>{item.text}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        {/* Decorative BG */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 dark:bg-indigo-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
                    </div>

                    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-sm">
                        <h4 className="font-bold text-slate-900 dark:text-slate-200 mb-2">{t('support_urgent')}</h4>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{t('support_desc')}</p>
                        <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700">
                            <div className="w-10 h-10 rounded-full bg-white dark:bg-green-900/30 text-green-600 dark:text-green-500 flex items-center justify-center shadow-sm border border-green-100 dark:border-transparent">
                                <Clock size={20} />
                            </div>
                            <div>
                                <div className="text-xs text-slate-500 uppercase font-bold">{t('support_hotline')}</div>
                                <div className="text-lg font-bold text-slate-900 dark:text-slate-200">1900 8888 (Ext 102)</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      ) : (
        <div className="max-w-4xl mx-auto animate-in slide-in-from-bottom-4 duration-300">
            <button onClick={() => setStep('LIST')} className="flex items-center gap-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white mb-6 transition-colors">
                <ArrowLeft size={20} /> {t('back_to_list')}
            </button>
            
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col md:flex-row">
                {/* Form Side */}
                <div className="flex-1 p-8">
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-6 flex items-center gap-2">
                        {t('issue_detail_title')}
                    </h3>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Asset Selection */}
                        <div>
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">{t('report_lbl_device')} <span className="text-red-500">*</span></label>
                            <div className="relative group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={18} />
                                <select 
                                    required 
                                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl pl-11 pr-4 py-3.5 text-slate-900 dark:text-slate-100 appearance-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                                    value={selectedAssetId}
                                    onChange={(e) => setSelectedAssetId(e.target.value)}
                                >
                                    <option value="">{t('ph_select_device')}</option>
                                    {myAssets.map(asset => (
                                        <option key={asset.id} value={asset.id}>{asset.code} - {asset.name}</option>
                                    ))}
                                </select>
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">▼</div>
                            </div>
                        </div>

                        {/* Priority Selection */}
                        <div>
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">{t('report_lbl_priority')}</label>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                {['Thấp', 'Trung bình', 'Cao', 'Khẩn cấp'].map(p => (
                                    <button
                                        key={p}
                                        type="button"
                                        onClick={() => setPriority(p as any)}
                                        className={`py-3 rounded-xl text-sm font-medium border-2 transition-all relative overflow-hidden ${priority === p 
                                            ? (p === 'Khẩn cấp' ? 'bg-red-500/10 border-red-500 text-red-500 dark:text-red-400' : 
                                               p === 'Cao' ? 'bg-orange-500/10 border-orange-500 text-orange-500 dark:text-orange-400' :
                                               'bg-blue-500/10 border-blue-500 text-blue-600 dark:text-blue-400') 
                                            : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                                    >
                                        {translatePriority(p)}
                                        {priority === p && <div className="absolute inset-0 bg-current opacity-5"></div>}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">{t('report_lbl_desc')}</label>
                            <textarea 
                                required 
                                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl px-4 py-3 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 h-[140px] resize-none outline-none transition-all" 
                                placeholder={t('ph_desc_issue')}
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                            />
                        </div>

                         {/* AI Suggestion Area (Inline) */}
                        {(isAnalyzing || aiSuggestion) && (
                            <div className={`p-4 rounded-xl text-sm flex gap-3 items-start animate-fade-in ${isAnalyzing ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300' : 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-800/50'}`}>
                                {isAnalyzing ? <Loader className="animate-spin shrink-0 mt-0.5" size={16} /> : <Sparkles className="shrink-0 mt-0.5 text-indigo-500 dark:text-indigo-400" size={16} />}
                                <div>
                                    {isAnalyzing ? (
                                        <span className="font-medium">{t('ai_analyzing_img')}</span>
                                    ) : (
                                        <>
                                            <div className="font-bold text-indigo-600 dark:text-indigo-400 mb-1">{t('ai_suggestion')}</div>
                                            <p className="leading-relaxed opacity-90">{aiSuggestion}</p>
                                        </>
                                    )}
                                </div>
                            </div>
                        )}

                        <div className="pt-4 flex gap-4">
                             <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl font-bold shadow-lg shadow-blue-900/30 flex items-center justify-center gap-2 transition-transform active:scale-95 text-lg">
                                <Send size={20} /> {t('issue_submit')}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Image Upload Side */}
                <div className="w-full md:w-80 bg-slate-50 dark:bg-slate-900/50 border-l border-slate-200 dark:border-slate-700 p-8 flex flex-col">
                    <h4 className="text-sm font-bold text-slate-500 dark:text-slate-300 mb-4 uppercase tracking-wider">{t('lbl_evidence_img')}</h4>
                    
                    <div 
                        className="flex-1 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-2xl bg-white dark:bg-slate-800/30 hover:bg-slate-100 dark:hover:bg-slate-800 hover:border-blue-500 dark:hover:border-blue-500 transition-all cursor-pointer flex flex-col items-center justify-center p-4 relative group min-h-[300px]"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                        
                        {imagePreview ? (
                            <>
                                <img src={imagePreview} className="w-full h-full object-contain rounded-lg" />
                                <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl backdrop-blur-sm">
                                    <Camera size={32} className="text-white mb-2" />
                                    <span className="text-white font-medium">{t('btn_change_img')}</span>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-sm">
                                    <UploadCloud size={32} className="text-slate-400 group-hover:text-blue-500" />
                                </div>
                                <p className="text-slate-600 dark:text-slate-300 font-medium text-center">{t('btn_upload_img')}</p>
                                <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 text-center px-4">{t('drag_drop_img')}</p>
                            </>
                        )}
                    </div>
                    
                    <div className="mt-6 text-xs text-slate-500 text-center">
                        <p className="flex items-center justify-center gap-2 mb-2">
                            <Sparkles size={12} className="text-indigo-500 dark:text-indigo-400"/> 
                            <span className="text-indigo-600 dark:text-indigo-300">{t('powered_by_ai')}</span>
                        </p>
                        {t('ai_help_text')}
                    </div>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default ReportIssue;
