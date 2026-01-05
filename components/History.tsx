
import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { 
    Search, Filter, Clock, Package, FileText, Wrench, 
    CheckCircle2, User, Calendar, ArrowRight, Activity,
    MoreHorizontal, Shield, AlertCircle, Download, ChevronDown
} from 'lucide-react';
import * as XLSX from 'xlsx';

type ActivityType = 'ALL' | 'ASSET' | 'REQUEST' | 'MAINTENANCE' | 'SYSTEM';

interface TimelineEvent {
    id: string;
    type: 'ASSET' | 'REQUEST' | 'MAINTENANCE' | 'SYSTEM';
    subType?: string; // e.g., 'CREATE', 'UPDATE', 'APPROVE'
    title: string;
    description: string;
    date: string;
    user: string;
    timestamp: number;
    metadata?: string;
    refId?: string; // Link to asset/request ID
}

const History: React.FC = () => {
    const { assets, requests, maintenanceRecords, users, t, language } = useData();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState<ActivityType>('ALL');
    const [filterUser, setFilterUser] = useState<string>('ALL');

    // --- DATA AGGREGATION ENGINE ---
    const timelineEvents = useMemo(() => {
        let events: TimelineEvent[] = [];

        // 1. Asset History
        assets.forEach(asset => {
            if (asset.history) {
                asset.history.forEach(h => {
                    events.push({
                        id: h.id,
                        type: 'ASSET',
                        subType: h.action.toUpperCase(),
                        title: h.action,
                        description: `${h.details} - ${asset.name} (${asset.code})`,
                        date: h.date,
                        user: h.actor,
                        timestamp: new Date(h.date).getTime(),
                        refId: asset.id
                    });
                });
            }
        });

        // 2. Request History
        requests.forEach(req => {
            // Creation Event
            events.push({
                id: `req-create-${req.id}`,
                type: 'REQUEST',
                subType: 'CREATE',
                title: 'Tạo yêu cầu mới',
                description: `${req.title} (${req.type})`,
                date: req.date,
                user: req.requester,
                timestamp: new Date(req.date).getTime(),
                refId: req.id
            });

            // Approval Logs
            if (req.approvalLogs) {
                req.approvalLogs.forEach((log, idx) => {
                    const logDate = log.date.split(' ')[0]; // Extract YYYY-MM-DD from "YYYY-MM-DD HH:mm"
                    events.push({
                        id: `req-log-${req.id}-${idx}`,
                        type: 'REQUEST',
                        subType: log.action,
                        title: `Phê duyệt yêu cầu: ${req.title}`,
                        description: `Bước: ${log.stepName}. Trạng thái: ${log.action === 'APPROVE' ? 'Đã duyệt' : 'Từ chối'}`,
                        date: logDate, // Simple date parsing
                        user: log.approverName,
                        timestamp: new Date(log.date).getTime() || Date.now(),
                        refId: req.id
                    });
                });
            }
        });

        // 3. Maintenance History
        maintenanceRecords.forEach(rec => {
            events.push({
                id: `maint-${rec.id}`,
                type: 'MAINTENANCE',
                subType: 'REPORT',
                title: 'Phiếu bảo trì mới',
                description: `${rec.type}: ${rec.assetName}. Lỗi: ${rec.description}`,
                date: rec.requestDate,
                user: rec.requester,
                timestamp: new Date(rec.requestDate).getTime(),
                refId: rec.id
            });
            
            if (rec.completionDate) {
                 events.push({
                    id: `maint-complete-${rec.id}`,
                    type: 'MAINTENANCE',
                    subType: 'COMPLETE',
                    title: 'Hoàn thành bảo trì',
                    description: `Đã nghiệm thu phiếu ${rec.id}. Chi phí: ${new Intl.NumberFormat(language === 'en' ? 'en-US' : 'vi-VN').format(rec.cost)} ${language === 'en' ? 'VND' : 'đ'}`,
                    date: rec.completionDate,
                    user: rec.technician || 'Kỹ thuật viên',
                    timestamp: new Date(rec.completionDate).getTime(),
                    refId: rec.id
                });
            }
        });

        // Sort by newest first
        return events.sort((a, b) => b.timestamp - a.timestamp);
    }, [assets, requests, maintenanceRecords, language]);

    // Filtering
    const filteredEvents = timelineEvents.filter(event => {
        const matchesSearch = event.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                              event.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              event.title.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = filterType === 'ALL' || event.type === filterType;
        const matchesUser = filterUser === 'ALL' || event.user === filterUser;
        return matchesSearch && matchesType && matchesUser;
    });

    // Stats
    const stats = {
        total: timelineEvents.length,
        thisMonth: timelineEvents.filter(e => {
            const d = new Date(e.timestamp);
            const now = new Date();
            return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        }).length,
        assets: timelineEvents.filter(e => e.type === 'ASSET').length,
        maintenance: timelineEvents.filter(e => e.type === 'MAINTENANCE').length
    };

    // Helper: Group by Date
    const groupedEvents = filteredEvents.reduce((groups, event) => {
        const date = event.date;
        if (!groups[date]) {
            groups[date] = [];
        }
        groups[date].push(event);
        return groups;
    }, {} as Record<string, TimelineEvent[]>);

    const sortedDates = Object.keys(groupedEvents).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

    // Helper: Styles - Enhanced for Light/Dark modes
    const getTypeStyles = (type: string, subType?: string) => {
        switch (type) {
            case 'ASSET': 
                return { 
                    icon: Package, 
                    color: 'text-blue-600 dark:text-blue-400', 
                    bg: 'bg-blue-100 dark:bg-blue-500/20', 
                    border: 'border-blue-200 dark:border-blue-500/30' 
                };
            case 'REQUEST': 
                if (subType === 'REJECT') return { 
                    icon: AlertCircle, 
                    color: 'text-red-600 dark:text-red-400', 
                    bg: 'bg-red-100 dark:bg-red-500/20', 
                    border: 'border-red-200 dark:border-red-500/30' 
                };
                if (subType === 'APPROVE') return { 
                    icon: CheckCircle2, 
                    color: 'text-emerald-600 dark:text-emerald-400', 
                    bg: 'bg-emerald-100 dark:bg-emerald-500/20', 
                    border: 'border-emerald-200 dark:border-emerald-500/30' 
                };
                return { 
                    icon: FileText, 
                    color: 'text-orange-600 dark:text-orange-400', 
                    bg: 'bg-orange-100 dark:bg-orange-500/20', 
                    border: 'border-orange-200 dark:border-orange-500/30' 
                };
            case 'MAINTENANCE': 
                return { 
                    icon: Wrench, 
                    color: 'text-purple-600 dark:text-purple-400', 
                    bg: 'bg-purple-100 dark:bg-purple-500/20', 
                    border: 'border-purple-200 dark:border-purple-500/30' 
                };
            default: 
                return { 
                    icon: Activity, 
                    color: 'text-slate-500 dark:text-slate-400', 
                    bg: 'bg-slate-100 dark:bg-slate-800', 
                    border: 'border-slate-200 dark:border-slate-700' 
                };
        }
    };

    const formatDateHeader = (dateStr: string) => {
        if (!dateStr) return 'Unknown Date';
        const date = new Date(dateStr);
        const today = new Date();
        const yesterday = new Date();
        yesterday.setDate(today.getDate() - 1);

        if (date.toDateString() === today.toDateString()) return t('history_today');
        if (date.toDateString() === yesterday.toDateString()) return t('history_yesterday');
        
        return new Date(dateStr).toLocaleDateString(language === 'en' ? 'en-US' : 'vi-VN', {
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric'
        });
    }

    const handleExport = () => {
        const data = filteredEvents.map(e => ({
            'Ngày': e.date,
            'Thời gian': new Date(e.timestamp).toLocaleTimeString('vi-VN'),
            'Loại hoạt động': e.type,
            'Hành động': e.title,
            'Chi tiết': e.description,
            'Người thực hiện': e.user
        }));
        
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "History_Log");
        XLSX.writeFile(wb, `History_Log_${new Date().toISOString().split('T')[0]}.xlsx`);
    }

    // Get unique users for filter
    const userOptions = useMemo(() => {
        const uniqueUsers = Array.from(new Set(timelineEvents.map(e => e.user))).filter(Boolean);
        return uniqueUsers.sort();
    }, [timelineEvents]);

    const getFilterButtonStyle = (type: string, isActive: boolean) => {
        if (!isActive) return 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700';

        switch (type) {
            case 'ASSET': return 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/30';
            case 'REQUEST': return 'bg-orange-600 text-white border-orange-600 shadow-md shadow-orange-500/30';
            case 'MAINTENANCE': return 'bg-purple-600 text-white border-purple-600 shadow-md shadow-purple-500/30';
            default: return 'bg-slate-800 text-white border-slate-800 shadow-md shadow-slate-500/30 dark:bg-slate-700 dark:border-slate-600';
        }
    };

    return (
        <div className="p-4 md:p-8 space-y-6 animate-fade-in h-full flex flex-col">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 flex-shrink-0">
                <div>
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100">{t('history_title')}</h2>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">{t('history_subtitle')}</p>
                </div>
                <button 
                    onClick={handleExport}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg shadow-lg shadow-emerald-900/20 flex items-center gap-2 transition-colors font-medium w-full md:w-auto justify-center"
                >
                    <Download size={18} />
                    <span>{t('btn_export_report')}</span>
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 flex-shrink-0">
                <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-4 shadow-sm relative overflow-hidden border-l-4 border-indigo-500">
                    <div className="absolute right-0 bottom-0 opacity-5"><Activity size={64}/></div>
                    <div className="p-3 bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 rounded-lg relative z-10"><Activity size={24}/></div>
                    <div className="relative z-10">
                        <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.total}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wide">{t('history_total_activity')}</div>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-4 shadow-sm relative overflow-hidden border-l-4 border-emerald-500">
                    <div className="absolute right-0 bottom-0 opacity-5"><Calendar size={64}/></div>
                    <div className="p-3 bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-lg relative z-10"><Calendar size={24}/></div>
                    <div className="relative z-10">
                        <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.thisMonth}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wide">{t('history_this_month')}</div>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-4 shadow-sm relative overflow-hidden border-l-4 border-blue-500">
                    <div className="absolute right-0 bottom-0 opacity-5"><Package size={64}/></div>
                    <div className="p-3 bg-blue-50 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded-lg relative z-10"><Package size={24}/></div>
                    <div className="relative z-10">
                        <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.assets}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wide">{t('history_asset_impact')}</div>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-4 shadow-sm relative overflow-hidden border-l-4 border-purple-500">
                    <div className="absolute right-0 bottom-0 opacity-5"><Wrench size={64}/></div>
                    <div className="p-3 bg-purple-50 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400 rounded-lg relative z-10"><Wrench size={24}/></div>
                    <div className="relative z-10">
                        <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.maintenance}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wide">{t('history_maintenance_logs')}</div>
                    </div>
                </div>
            </div>

            {/* Filter Toolbar */}
            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col xl:flex-row gap-4 flex-shrink-0 sticky top-0 z-20 shadow-sm md:shadow-md">
                <div className="relative flex-1 group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-500 transition-colors group-focus-within:text-indigo-600" size={18} />
                    <input 
                        type="text" 
                        placeholder={t('history_search_placeholder')}
                        className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-indigo-100 dark:border-slate-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-200 transition-all placeholder-slate-400 dark:placeholder-slate-500 shadow-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                
                <div className="flex gap-3 overflow-x-auto pb-1 xl:pb-0">
                    <div className="relative min-w-[180px] group">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 text-purple-500 transition-colors group-focus-within:text-purple-600" size={16} />
                        <select
                            className="w-full pl-10 pr-8 py-2.5 bg-white dark:bg-slate-900 border border-purple-100 dark:border-slate-600 rounded-lg text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500 appearance-none shadow-sm cursor-pointer hover:border-purple-300 dark:hover:border-purple-700 transition-colors"
                            value={filterUser}
                            onChange={(e) => setFilterUser(e.target.value)}
                        >
                            <option value="ALL">{t('history_filter_user_all')}</option>
                            {userOptions.map(u => <option key={u} value={u}>{u}</option>)}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-400 pointer-events-none" size={14} />
                    </div>

                    <div className="flex gap-2">
                        {[
                            { id: 'ALL', label: t('history_filter_all'), icon: Activity },
                            { id: 'ASSET', label: t('history_filter_asset'), icon: Package },
                            { id: 'REQUEST', label: t('history_filter_request'), icon: FileText },
                            { id: 'MAINTENANCE', label: t('history_filter_maintenance'), icon: Wrench }
                        ].map(type => (
                            <button
                                key={type.id}
                                onClick={() => setFilterType(type.id as ActivityType)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all border ${getFilterButtonStyle(type.id, filterType === type.id)}`}
                            >
                                <type.icon size={16} />
                                <span className="hidden sm:inline">{type.label}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Timeline Content */}
            <div className="flex-1 overflow-y-auto min-h-0 pr-2 custom-scrollbar">
                {sortedDates.length > 0 ? (
                    <div className="space-y-8 pb-10">
                        {sortedDates.map(date => (
                            <div key={date} className="relative animate-in slide-in-from-bottom-2 duration-300">
                                {/* Date Header Sticky */}
                                <div className="sticky top-0 z-10 py-3 bg-slate-50/95 dark:bg-slate-900/95 backdrop-blur-sm mb-4 border-b border-slate-200 dark:border-slate-800/50 flex items-center gap-3">
                                    <div className="ml-2.5 w-3 h-3 bg-blue-500 rounded-full ring-4 ring-blue-500/20"></div>
                                    <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm uppercase tracking-wider">
                                        {formatDateHeader(date)}
                                    </h3>
                                    <span className="text-xs text-slate-500 font-mono bg-white dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                                        {groupedEvents[date].length} {t('history_activity_count')}
                                    </span>
                                </div>

                                {/* Timeline Items */}
                                <div className="ml-4 border-l-2 border-slate-200 dark:border-slate-800 pl-4 md:pl-8 space-y-6 pb-4 relative">
                                    {groupedEvents[date].map(event => {
                                        const style = getTypeStyles(event.type, event.subType);
                                        const Icon = style.icon;
                                        
                                        return (
                                            <div key={event.id} className="relative group">
                                                {/* Timeline Connector Dot */}
                                                <div className={`absolute -left-[28px] md:-left-[44px] top-5 w-6 h-6 rounded-full bg-slate-50 dark:bg-slate-900 border-2 ${style.color.replace('text-', 'border-')} flex items-center justify-center z-10 transition-colors group-hover:bg-slate-200 dark:group-hover:bg-slate-800`}>
                                                    <div className={`w-2 h-2 rounded-full ${style.color.replace('text-', 'bg-')}`}></div>
                                                </div>

                                                {/* Card */}
                                                <div className={`bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-500 transition-all hover:shadow-lg relative overflow-hidden group-hover:translate-x-1 duration-200`}>
                                                    {/* Decorative background icon */}
                                                    <div className={`absolute -right-4 -top-4 opacity-5 rotate-12 transition-transform group-hover:scale-110 ${style.color}`}>
                                                        <Icon size={80} />
                                                    </div>

                                                    <div className="flex flex-col md:flex-row gap-4 relative z-10">
                                                        {/* Icon Box */}
                                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${style.bg} ${style.color} border ${style.border} hidden md:flex`}>
                                                            <Icon size={24} />
                                                        </div>

                                                        <div className="flex-1">
                                                            <div className="flex justify-between items-start mb-1 gap-2">
                                                                <h4 className="font-bold text-slate-900 dark:text-slate-200 text-base">{event.title}</h4>
                                                                <span className="text-xs font-mono text-slate-500 flex items-center gap-1 bg-slate-50 dark:bg-slate-900 px-2 py-1 rounded border border-slate-200 dark:border-slate-700/50 whitespace-nowrap">
                                                                    <Clock size={12}/> {new Date(event.timestamp).toLocaleTimeString(language === 'en' ? 'en-US' : 'vi-VN', { hour: '2-digit', minute: '2-digit' })}
                                                                </span>
                                                            </div>
                                                            <p className="text-slate-600 dark:text-slate-400 text-sm mb-3 leading-relaxed">
                                                                {event.description}
                                                            </p>
                                                            
                                                            <div className="flex flex-wrap items-center gap-2 md:gap-4 text-xs">
                                                                <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900/50 px-2 py-1 rounded-lg text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/50">
                                                                    <User size={14} className="text-slate-500" />
                                                                    <span className="font-medium">{event.user}</span>
                                                                </div>
                                                                {event.refId && (
                                                                    <span className="text-slate-500 font-mono bg-slate-50 dark:bg-slate-900/30 px-2 py-1 rounded border border-slate-100 dark:border-transparent">
                                                                        ID: {event.refId}
                                                                    </span>
                                                                )}
                                                                <span className={`px-2 py-1 rounded font-medium text-[10px] border ${style.bg} ${style.color} ${style.border}`}>
                                                                    {event.type} {event.subType ? `• ${event.subType}` : ''}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-500 opacity-60">
                        <div className="w-24 h-24 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6 shadow-inner">
                            <Activity size={48} className="text-slate-400 dark:text-slate-600" />
                        </div>
                        <p className="text-xl font-medium text-slate-500 dark:text-slate-400">{t('history_no_activity')}</p>
                        <p className="text-sm mt-2">{t('history_no_activity_desc')}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default History;
