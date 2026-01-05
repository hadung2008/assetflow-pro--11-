import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
    PieChart, Pie, Cell, Legend, LineChart, Line, AreaChart, Area
} from 'recharts';
import { 
    FileText, Download, Filter, Calendar, TrendingDown, 
    TrendingUp, DollarSign, AlertTriangle, Sparkles, PieChart as PieIcon,
    ScanLine, CheckCircle2, XCircle, Search
} from 'lucide-react';
import * as XLSX from "xlsx";
import { generateAssetReport } from '../services/geminiService';
import { AuditStatus } from '../types';

const Reports: React.FC = () => {
  const { assets, maintenanceRecords, requests, inventorySessions, t, language, theme } = useData();
  const [activeTab, setActiveTab] = useState<'overview' | 'finance' | 'maintenance' | 'audit'>('overview');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState('');

  // --- DATA PROCESSING ---

  // 1. Overview Stats
  const totalOriginalValue = assets.reduce((sum, a) => sum + a.price, 0);
  const totalCurrentValue = assets.reduce((sum, a) => sum + a.currentValue, 0);
  const totalDepreciation = totalOriginalValue - totalCurrentValue;
  const depreciationRate = totalOriginalValue > 0 ? (totalDepreciation / totalOriginalValue) * 100 : 0;

  // 2. Data for Charts
  const assetsByCategory = useMemo(() => {
    const data: Record<string, number> = {};
    assets.forEach(a => {
        data[a.category] = (data[a.category] || 0) + a.currentValue;
    });
    return Object.keys(data).map(k => ({ name: k, value: data[k] }));
  }, [assets]);

  const assetsByStatus = useMemo(() => {
      const data: Record<string, number> = {};
      assets.forEach(a => {
          data[a.status] = (data[a.status] || 0) + 1;
      });
      return Object.keys(data).map(k => ({ name: k, value: data[k] }));
  }, [assets]);

  // 3. Maintenance Costs by Month (Last 6 months)
  const maintenanceCostsByMonth = useMemo(() => {
      const months: Record<string, number> = {};
      // Initialize last 6 months
      for (let i = 5; i >= 0; i--) {
          const d = new Date();
          d.setMonth(d.getMonth() - i);
          const key = `${d.getMonth() + 1}/${d.getFullYear()}`;
          months[key] = 0;
      }
      
      maintenanceRecords.forEach(rec => {
          if (rec.requestDate) {
              const d = new Date(rec.requestDate);
              const key = `${d.getMonth() + 1}/${d.getFullYear()}`;
              if (months[key] !== undefined) {
                  months[key] += rec.cost || 0;
              }
          }
      });
      return Object.keys(months).map(k => ({ name: k, cost: months[k] }));
  }, [maintenanceRecords]);

  // 4. Top Depreciated Assets (Loss value)
  const topDepreciatedAssets = useMemo(() => {
      return [...assets]
          .sort((a, b) => (b.price - b.currentValue) - (a.price - a.currentValue))
          .slice(0, 10);
  }, [assets]);

  // 5. Audit Statistics
  const auditStats = useMemo(() => {
      const totalSessions = inventorySessions.length;
      const completedSessions = inventorySessions.filter(s => s.status === AuditStatus.COMPLETED || s.status === AuditStatus.RECONCILED || s.status === AuditStatus.LOCKED).length;
      const totalCounted = inventorySessions.reduce((acc, s) => acc + s.stats.counted, 0);
      const totalMismatch = inventorySessions.reduce((acc, s) => acc + s.stats.mismatch, 0);
      
      const sessionStatusDistribution = [
          { name: t('report_status_finished'), value: completedSessions },
          { name: t('report_status_inprogress'), value: inventorySessions.filter(s => s.status === AuditStatus.IN_PROGRESS).length },
          { name: t('report_status_planned'), value: inventorySessions.filter(s => s.status === AuditStatus.PLANNED).length }
      ];

      const accuracyBySession = inventorySessions.map(s => ({
          name: s.code,
          match: s.stats.counted - s.stats.mismatch,
          mismatch: s.stats.mismatch
      }));

      return {
          totalSessions,
          completedSessions,
          totalCounted,
          totalMismatch,
          sessionStatusDistribution,
          accuracyBySession,
          overallAccuracy: totalCounted > 0 ? ((totalCounted - totalMismatch) / totalCounted) * 100 : 100
      };
  }, [inventorySessions, t]);

  // --- HANDLERS ---

  const handleExportExcel = () => {
    // Sheet 1: Asset List
    const assetData = assets.map(a => ({
        'Mã TS': a.code,
        'Tên': a.name,
        'Loại': a.type,
        'Nhóm': a.category,
        'Chi nhánh': a.branch,
        'Nguyên giá': a.price,
        'Giá trị còn lại': a.currentValue,
        'Trạng thái': a.status
    }));

    // Sheet 2: Maintenance
    const maintData = maintenanceRecords.map(m => ({
        'Mã phiếu': m.id,
        'Tài sản': m.assetName,
        'Loại bảo trì': m.type,
        'Chi phí': m.cost,
        'Ngày': m.requestDate,
        'Trạng thái': m.status
    }));

     // Sheet 3: Audit Summary
     const auditData = inventorySessions.map(s => ({
        'Mã đợt': s.code,
        'Tên đợt': s.name,
        'Trạng thái': s.status,
        'Tổng TS': s.stats.total,
        'Đã kiểm': s.stats.counted,
        'Lệch': s.stats.mismatch,
        'Tỷ lệ chính xác': s.stats.counted > 0 ? ((s.stats.counted - s.stats.mismatch)/s.stats.counted * 100).toFixed(2) + '%' : '0%'
    }));

    const wb = XLSX.utils.book_new();
    const ws1 = XLSX.utils.json_to_sheet(assetData);
    const ws2 = XLSX.utils.json_to_sheet(maintData);
    const ws3 = XLSX.utils.json_to_sheet(auditData);

    XLSX.utils.book_append_sheet(wb, ws1, "Danh sách tài sản");
    XLSX.utils.book_append_sheet(wb, ws2, "Lịch sử bảo trì");
    XLSX.utils.book_append_sheet(wb, ws3, "Báo cáo kiểm kê");
    XLSX.writeFile(wb, `AssetReport_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleAiAnalysis = async () => {
      setIsGeneratingAi(true);
      // Pass inventorySessions as the 4th argument, and language as 5th
      const report = await generateAssetReport(assets, requests, maintenanceRecords, inventorySessions, language);
      setAiAnalysis(report);
      setIsGeneratingAi(false);
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
  const AUDIT_COLORS = ['#10b981', '#3b82f6', '#64748b']; // Finished, In Progress, Planned

  // Dynamic colors for charts based on theme
  const chartGridColor = theme === 'dark' ? '#334155' : '#e2e8f0';
  const chartTextColor = theme === 'dark' ? '#94a3b8' : '#64748b';
  const tooltipStyle = { 
      backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff', 
      borderColor: theme === 'dark' ? '#334155' : '#e2e8f0', 
      color: theme === 'dark' ? '#f1f5f9' : '#0f172a',
      borderRadius: '8px',
      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
  };

  return (
    <div className="p-4 md:p-8 space-y-6 animate-fade-in h-full flex flex-col max-w-[1920px] mx-auto w-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 flex-shrink-0">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100">{t('report_title')}</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">{t('report_subtitle')}</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
            <button 
                onClick={handleAiAnalysis}
                disabled={isGeneratingAi}
                className="flex-1 md:flex-none bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 shadow transition-colors disabled:opacity-50"
            >
                {isGeneratingAi ? <div className="animate-spin w-4 h-4 border-2 border-white/30 border-t-white rounded-full"></div> : <Sparkles size={18} />}
                <span>{t('report_btn_ai')}</span>
            </button>
            <button 
                onClick={handleExportExcel}
                className="flex-1 md:flex-none bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 shadow transition-colors"
            >
                <Download size={18} />
                <span>{t('report_btn_excel')}</span>
            </button>
        </div>
      </div>

      {/* AI Insight Section */}
      {aiAnalysis && (
          <div className="bg-indigo-50 dark:bg-slate-800 border-l-4 border-indigo-500 p-6 rounded-r-lg shadow-sm flex-shrink-0 animate-in slide-in-from-top-4 border-y border-r border-indigo-100 dark:border-slate-700">
            <div className="flex items-center gap-2 mb-3 text-indigo-600 dark:text-indigo-400 font-semibold">
              <Sparkles size={20} />
              <h3>{t('report_ai_insight')}</h3>
            </div>
            <div className="prose prose-sm prose-slate dark:prose-invert max-w-none whitespace-pre-wrap">
              {aiAnalysis}
            </div>
          </div>
      )}

      {/* Navigation Tabs */}
      <div className="border-b border-slate-200 dark:border-slate-700 flex gap-6 flex-shrink-0 overflow-x-auto no-scrollbar">
          <button 
            onClick={() => setActiveTab('overview')}
            className={`pb-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${activeTab === 'overview' ? 'border-blue-500 text-blue-600 dark:text-blue-400' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'}`}
          >
              <PieIcon size={16} /> {t('report_tab_overview')}
          </button>
          <button 
            onClick={() => setActiveTab('finance')}
            className={`pb-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${activeTab === 'finance' ? 'border-blue-500 text-blue-600 dark:text-blue-400' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'}`}
          >
              <DollarSign size={16} /> {t('report_tab_finance')}
          </button>
          <button 
            onClick={() => setActiveTab('maintenance')}
            className={`pb-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${activeTab === 'maintenance' ? 'border-blue-500 text-blue-600 dark:text-blue-400' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'}`}
          >
              <TrendingUp size={16} /> {t('report_tab_maintenance')}
          </button>
          <button 
            onClick={() => setActiveTab('audit')}
            className={`pb-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${activeTab === 'audit' ? 'border-blue-500 text-blue-600 dark:text-blue-400' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'}`}
          >
              <ScanLine size={16} /> {t('report_tab_audit')}
          </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto min-h-0 pb-10 custom-scrollbar">
          
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
              <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200">
                  {/* Summary Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mt-4">
                      <div className="bg-white dark:bg-slate-800 p-5 md:p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-slate-300 dark:hover:border-slate-600 transition-all border-l-4 border-blue-500">
                          <div className="flex justify-between items-start gap-4">
                              <div className="min-w-0">
                                  <p className="text-slate-500 dark:text-slate-400 text-sm mb-1 truncate">{t('report_stat_orig_value')}</p>
                                  <h3 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-slate-100 truncate" title={new Intl.NumberFormat(language === 'en' ? 'en-US' : 'vi-VN').format(totalOriginalValue) + (language === 'en' ? ' VND' : ' đ')}>
                                    {new Intl.NumberFormat(language === 'en' ? 'en-US' : 'vi-VN').format(totalOriginalValue)}{language === 'en' ? ' VND' : ' đ'}
                                  </h3>
                              </div>
                              <div className="p-3 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg flex-shrink-0"><DollarSign size={20}/></div>
                          </div>
                      </div>
                      <div className="bg-white dark:bg-slate-800 p-5 md:p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-slate-300 dark:hover:border-slate-600 transition-all border-l-4 border-emerald-500">
                           <div className="flex justify-between items-start gap-4">
                              <div className="min-w-0">
                                  <p className="text-slate-500 dark:text-slate-400 text-sm mb-1 truncate">{t('report_stat_curr_value')}</p>
                                  <h3 className="text-xl md:text-2xl font-bold text-emerald-600 dark:text-emerald-400 truncate" title={new Intl.NumberFormat(language === 'en' ? 'en-US' : 'vi-VN').format(totalCurrentValue) + (language === 'en' ? ' VND' : ' đ')}>
                                    {new Intl.NumberFormat(language === 'en' ? 'en-US' : 'vi-VN').format(totalCurrentValue)}{language === 'en' ? ' VND' : ' đ'}
                                  </h3>
                              </div>
                              <div className="p-3 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-lg flex-shrink-0"><TrendingUp size={20}/></div>
                          </div>
                      </div>
                      <div className="bg-white dark:bg-slate-800 p-5 md:p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-slate-300 dark:hover:border-slate-600 transition-all sm:col-span-2 lg:col-span-1 border-l-4 border-orange-500">
                           <div className="flex justify-between items-start gap-4">
                              <div className="min-w-0">
                                  <p className="text-slate-500 dark:text-slate-400 text-sm mb-1 truncate">{t('report_stat_depreciated')}</p>
                                  <h3 className="text-xl md:text-2xl font-bold text-orange-500 dark:text-orange-400 truncate">{depreciationRate.toFixed(1)}%</h3>
                                  <p className="text-xs text-slate-500 dark:text-slate-500 mt-1 truncate">{t('report_stat_equivalent')} {new Intl.NumberFormat(language === 'en' ? 'en-US' : 'vi-VN').format(totalDepreciation)}{language === 'en' ? ' VND' : ' đ'}</p>
                              </div>
                              <div className="p-3 bg-orange-50 dark:bg-orange-900/30 text-orange-500 dark:text-orange-400 rounded-lg flex-shrink-0"><TrendingDown size={20}/></div>
                          </div>
                      </div>
                  </div>

                  {/* Charts */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 h-[400px] shadow-sm">
                          <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-6">{t('report_chart_val_by_group')}</h4>
                          <ResponsiveContainer width="100%" height="90%">
                              <BarChart data={assetsByCategory} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                                  <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} horizontal={false} />
                                  <XAxis type="number" tickFormatter={(v) => `${v/1000000}M`} stroke={chartTextColor} />
                                  <YAxis dataKey="name" type="category" width={120} stroke={chartTextColor} fontSize={12} />
                                  <Tooltip 
                                    cursor={{fill: chartGridColor, opacity: 0.2}}
                                    contentStyle={tooltipStyle}
                                    formatter={(value: number) => new Intl.NumberFormat(language === 'en' ? 'en-US' : 'vi-VN').format(value) + (language === 'en' ? ' VND' : ' đ')}
                                    wrapperStyle={{ zIndex: 1000, outline: 'none' }}
                                  />
                                  <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
                              </BarChart>
                          </ResponsiveContainer>
                      </div>

                      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 h-[400px] shadow-sm">
                          <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-6">{t('report_chart_status_ratio')}</h4>
                          <ResponsiveContainer width="100%" height="90%">
                              <PieChart>
                                  <Pie
                                    data={assetsByStatus}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={80}
                                    outerRadius={110}
                                    paddingAngle={5}
                                    dataKey="value"
                                  >
                                      {assetsByStatus.map((entry, index) => (
                                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                      ))}
                                  </Pie>
                                  <Tooltip 
                                    contentStyle={tooltipStyle}
                                    wrapperStyle={{ zIndex: 1000, outline: 'none' }}
                                  />
                                  <Legend 
                                    verticalAlign="bottom" 
                                    height={36} 
                                    formatter={(value) => <span style={{ color: chartTextColor }}>{value}</span>}
                                  />
                              </PieChart>
                          </ResponsiveContainer>
                      </div>
                  </div>
              </div>
          )}

          {/* FINANCE TAB */}
          {activeTab === 'finance' && (
               <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200">
                   <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 mt-4 shadow-sm">
                       <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-4">{t('report_top_depreciated')}</h4>
                       <div className="overflow-x-auto">
                           <table className="w-full text-left min-w-[700px]">
                               <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 text-sm border-b border-slate-200 dark:border-slate-700">
                                   <tr>
                                       <th className="p-3 font-semibold">{t('report_col_asset')}</th>
                                       <th className="p-3 font-semibold">{t('report_col_orig_price')}</th>
                                       <th className="p-3 font-semibold">{t('report_col_curr_value')}</th>
                                       <th className="p-3 font-semibold">{t('report_col_depreciated')}</th>
                                       <th className="p-3 font-semibold">{t('report_col_progress')}</th>
                                   </tr>
                               </thead>
                               <tbody className="divide-y divide-slate-200 dark:divide-slate-700 text-sm">
                                   {topDepreciatedAssets.map(asset => {
                                       const loss = asset.price - asset.currentValue;
                                       const percent = (loss / asset.price) * 100;
                                       return (
                                           <tr key={asset.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                                               <td className="p-3">
                                                   <div className="font-medium text-slate-900 dark:text-slate-200">{asset.name}</div>
                                                   <div className="text-xs text-slate-500 font-mono">{asset.code}</div>
                                               </td>
                                               <td className="p-3 text-slate-600 dark:text-slate-300">{new Intl.NumberFormat(language === 'en' ? 'en-US' : 'vi-VN').format(asset.price)}</td>
                                               <td className="p-3 text-emerald-600 dark:text-emerald-400 font-medium">{new Intl.NumberFormat(language === 'en' ? 'en-US' : 'vi-VN').format(asset.currentValue)}</td>
                                               <td className="p-3 text-red-500 dark:text-red-400">{new Intl.NumberFormat(language === 'en' ? 'en-US' : 'vi-VN').format(loss)}</td>
                                               <td className="p-3 w-48">
                                                   <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                                                       <div 
                                                        className="bg-orange-500 h-2 rounded-full" 
                                                        style={{ width: `${percent}%` }}
                                                        title={`${percent.toFixed(1)}%`}
                                                       ></div>
                                                   </div>
                                               </td>
                                           </tr>
                                       )
                                   })}
                               </tbody>
                           </table>
                       </div>
                   </div>
               </div>
          )}

          {/* MAINTENANCE TAB */}
          {activeTab === 'maintenance' && (
              <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4">
                      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 h-[400px] shadow-sm">
                          <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-6">{t('report_chart_maint_cost')}</h4>
                          <ResponsiveContainer width="100%" height="90%">
                              <AreaChart data={maintenanceCostsByMonth} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                  <defs>
                                      <linearGradient id="colorCost" x1="0" y1="0" x2="0" y2="1">
                                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                                      </linearGradient>
                                  </defs>
                                  <XAxis dataKey="name" stroke={chartTextColor} />
                                  <YAxis tickFormatter={(v) => `${v/1000}k`} stroke={chartTextColor} />
                                  <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} />
                                  <Tooltip 
                                    contentStyle={tooltipStyle}
                                    formatter={(value: number) => new Intl.NumberFormat(language === 'en' ? 'en-US' : 'vi-VN').format(value) + (language === 'en' ? ' VND' : ' đ')}
                                    wrapperStyle={{ zIndex: 1000, outline: 'none' }}
                                  />
                                  <Area type="monotone" dataKey="cost" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorCost)" />
                              </AreaChart>
                          </ResponsiveContainer>
                      </div>

                      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 h-[400px] overflow-y-auto custom-scrollbar shadow-sm">
                           <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-4">{t('report_recent_maint_logs')}</h4>
                           <div className="space-y-4">
                               {maintenanceRecords.slice(0, 10).map(rec => (
                                   <div key={rec.id} className="flex gap-4 pb-4 border-b border-slate-100 dark:border-slate-700 last:border-0 last:pb-0">
                                       <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                                           rec.priority === 'Khẩn cấp' || rec.priority === 'Cao' ? 'bg-red-100 dark:bg-red-900/30 text-red-500 dark:text-red-400' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-500 dark:text-blue-400'
                                       }`}>
                                           <AlertTriangle size={18} />
                                       </div>
                                       <div className="flex-1 min-w-0">
                                           <div className="flex justify-between w-full gap-4">
                                                <h5 className="font-medium text-slate-900 dark:text-slate-200 text-sm truncate">{rec.assetName}</h5>
                                                <span className="text-xs text-slate-500 whitespace-nowrap">{rec.requestDate}</span>
                                           </div>
                                           <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">{rec.description}</p>
                                           <div className="flex items-center gap-2 mt-2">
                                               <span className="text-xs px-2 py-0.5 bg-slate-100 dark:bg-slate-700 rounded text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600">{rec.status}</span>
                                               <span className="text-xs text-slate-500 font-medium">Chi phí: {new Intl.NumberFormat(language === 'en' ? 'en-US' : 'vi-VN').format(rec.cost)} {language === 'en' ? 'VND' : 'đ'}</span>
                                           </div>
                                       </div>
                                   </div>
                               ))}
                           </div>
                      </div>
                  </div>
              </div>
          )}

          {/* AUDIT TAB */}
          {activeTab === 'audit' && (
              <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200">
                  {/* Summary Cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mt-4">
                      <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-blue-300 dark:hover:border-slate-600 transition-all border-l-4 border-blue-500">
                          <div className="flex justify-between items-center">
                              <div className="min-w-0">
                                  <p className="text-slate-500 dark:text-slate-400 text-sm mb-1 truncate">{t('report_stat_total_audit')}</p>
                                  <h3 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-slate-100">{auditStats.totalSessions}</h3>
                              </div>
                              <div className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg flex-shrink-0"><ScanLine size={24}/></div>
                          </div>
                      </div>
                      <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-emerald-300 dark:hover:border-slate-600 transition-all border-l-4 border-emerald-500">
                          <div className="flex justify-between items-center">
                              <div className="min-w-0">
                                  <p className="text-slate-500 dark:text-slate-400 text-sm mb-1 truncate">{t('report_stat_completed')}</p>
                                  <h3 className="text-xl md:text-2xl font-bold text-emerald-600 dark:text-emerald-400">{auditStats.completedSessions}</h3>
                              </div>
                              <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-lg flex-shrink-0"><CheckCircle2 size={24}/></div>
                          </div>
                      </div>
                      <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-red-300 dark:hover:border-slate-600 transition-all border-l-4 border-red-500">
                          <div className="flex justify-between items-center">
                              <div className="min-w-0">
                                  <p className="text-slate-500 dark:text-slate-400 text-sm mb-1 truncate">{t('report_stat_mismatch')}</p>
                                  <h3 className="text-xl md:text-2xl font-bold text-red-500 dark:text-red-400">{auditStats.totalMismatch}</h3>
                              </div>
                              <div className="p-3 bg-red-100 dark:bg-red-900/30 text-red-500 dark:text-red-400 rounded-lg flex-shrink-0"><XCircle size={24}/></div>
                          </div>
                      </div>
                      <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-indigo-300 dark:hover:border-slate-600 transition-all border-l-4 border-indigo-500">
                           <div className="flex justify-between items-center">
                              <div className="min-w-0">
                                  <p className="text-slate-500 dark:text-slate-400 text-sm mb-1 truncate">{t('report_stat_accuracy')}</p>
                                  <h3 className="text-xl md:text-2xl font-bold text-indigo-600 dark:text-indigo-400">{auditStats.overallAccuracy.toFixed(1)}%</h3>
                              </div>
                              <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg flex-shrink-0"><TrendingUp size={24}/></div>
                          </div>
                      </div>
                  </div>

                  {/* Charts */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 h-[400px] shadow-sm">
                          <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-6">{t('report_chart_audit_status')}</h4>
                          <ResponsiveContainer width="100%" height="90%">
                              <PieChart>
                                  <Pie
                                    data={auditStats.sessionStatusDistribution}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={80}
                                    outerRadius={110}
                                    paddingAngle={5}
                                    dataKey="value"
                                  >
                                      {auditStats.sessionStatusDistribution.map((entry, index) => (
                                          <Cell key={`cell-${index}`} fill={AUDIT_COLORS[index % AUDIT_COLORS.length]} />
                                      ))}
                                  </Pie>
                                  <Tooltip 
                                    contentStyle={tooltipStyle}
                                    wrapperStyle={{ zIndex: 1000, outline: 'none' }}
                                  />
                                  <Legend 
                                    verticalAlign="bottom" 
                                    height={36} 
                                    formatter={(value) => <span style={{ color: chartTextColor }}>{value}</span>}
                                  />
                              </PieChart>
                          </ResponsiveContainer>
                      </div>

                      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 h-[400px] shadow-sm">
                           <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-6">{t('report_chart_audit_accuracy')}</h4>
                           <ResponsiveContainer width="100%" height="90%">
                               <BarChart data={auditStats.accuracyBySession} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} />
                                    <XAxis dataKey="name" stroke={chartTextColor} fontSize={12} />
                                    <YAxis stroke={chartTextColor} />
                                    <Tooltip 
                                        contentStyle={tooltipStyle}
                                        wrapperStyle={{ zIndex: 1000, outline: 'none' }}
                                    />
                                    <Legend formatter={(value) => <span style={{ color: chartTextColor }}>{value}</span>} />
                                    <Bar dataKey="match" name={t('report_chart_audit_match')} stackId="a" fill="#10b981" />
                                    <Bar dataKey="mismatch" name={t('report_chart_audit_mismatch')} stackId="a" fill="#ef4444" />
                               </BarChart>
                           </ResponsiveContainer>
                      </div>
                  </div>

                  {/* Recent Sessions Table */}
                  <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
                       <div className="p-6 border-b border-slate-200 dark:border-slate-700">
                           <h4 className="font-bold text-slate-800 dark:text-slate-200">{t('report_audit_list_title')}</h4>
                       </div>
                       <div className="overflow-x-auto">
                           <table className="w-full text-left min-w-[700px]">
                               <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 text-sm font-semibold">
                                   <tr>
                                       <th className="p-4">{t('report_col_code')}</th>
                                       <th className="p-4">{t('report_col_name')}</th>
                                       <th className="p-4">{t('report_col_scope')}</th>
                                       <th className="p-4 text-center">{t('report_col_progress_audit')}</th>
                                       <th className="p-4 text-center">{t('report_col_result')}</th>
                                       <th className="p-4 text-right">{t('table_status')}</th>
                                   </tr>
                               </thead>
                               <tbody className="divide-y divide-slate-200 dark:divide-slate-700 text-sm">
                                   {inventorySessions.map(session => (
                                       <tr key={session.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                                           <td className="p-4 font-mono text-slate-500 text-xs">{session.code}</td>
                                           <td className="p-4 font-medium text-slate-900 dark:text-slate-200">{session.name}</td>
                                           <td className="p-4 text-slate-600 dark:text-slate-400">{session.location}</td>
                                           <td className="p-4 text-center">
                                               <div className="w-24 bg-slate-200 dark:bg-slate-700 h-2 rounded-full mx-auto mb-1">
                                                   <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${(session.stats.counted / Math.max(session.stats.total, 1)) * 100}%` }}></div>
                                               </div>
                                               <span className="text-xs text-slate-500">{session.stats.counted}/{session.stats.total}</span>
                                           </td>
                                           <td className="p-4 text-center">
                                                <span className="text-emerald-600 dark:text-emerald-400 font-medium">{session.stats.counted - session.stats.mismatch}</span>
                                                <span className="text-slate-400 mx-1">/</span>
                                                <span className={`${session.stats.mismatch > 0 ? 'text-red-500 dark:text-red-400' : 'text-slate-500'} font-medium`}>{session.stats.mismatch}</span>
                                           </td>
                                           <td className="p-4 text-right">
                                               <span className={`px-2 py-1 rounded text-xs font-medium border ${
                                                   session.status === 'Hoàn thành' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800' :
                                                   session.status === 'Đang kiểm kê' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800' :
                                                   'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600'
                                               }`}>
                                                   {session.status}
                                               </span>
                                           </td>
                                       </tr>
                                   ))}
                               </tbody>
                           </table>
                       </div>
                  </div>
              </div>
          )}
      </div>
    </div>
  );
};

export default Reports;