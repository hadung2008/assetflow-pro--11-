import React, { useState } from 'react';
import { AssetStatus, RequestStatus } from '../types';
import { useData } from '../context/DataContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { Wallet, AlertCircle, CheckCircle, Package, RefreshCw, Sparkles } from 'lucide-react';
import { generateAssetReport } from '../services/geminiService';

const Dashboard: React.FC = () => {
  // Use Global Data
  const { assets, requests, maintenanceRecords, inventorySessions, t, language, currentUser, theme } = useData();
  
  const [aiReport, setAiReport] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState(false);

  // Calculate Statistics
  const totalValue = assets.reduce((sum, asset) => sum + Number(asset.currentValue), 0);
  const totalAssets = assets.length;
  const maintenanceCount = assets.filter(a => a.status === AssetStatus.MAINTENANCE).length;
  const requestPending = requests.filter(r => r.status === RequestStatus.PENDING).length;

  // Data for Charts
  const statusData = [
    { name: t('status_in_use'), value: assets.filter(a => a.status === AssetStatus.IN_USE).length },
    { name: t('status_available'), value: assets.filter(a => a.status === AssetStatus.AVAILABLE).length },
    { name: t('status_maintenance'), value: maintenanceCount },
    { name: t('status_broken') + '/' + t('status_liquidated'), value: assets.filter(a => a.status === AssetStatus.BROKEN || a.status === AssetStatus.LIQUIDATED).length },
  ];

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

  // Aggregate data by Category
  const categoryData = Object.values(assets.reduce((acc, asset) => {
    if (!acc[asset.type]) acc[asset.type] = { name: asset.type, value: 0 };
    acc[asset.type].value += asset.currentValue;
    return acc;
  }, {} as Record<string, { name: string, value: number }>));

  // Aggregate data by Branch
  const branchData = Object.values(assets.reduce((acc, asset) => {
      const branchName = asset.branch || 'Chưa phân loại';
      if (!acc[branchName]) acc[branchName] = { name: branchName, value: 0 };
      acc[branchName].value += asset.currentValue;
      return acc;
  }, {} as Record<string, { name: string, value: number }>));


  const handleGenerateReport = async () => {
    setLoadingAi(true);
    const report = await generateAssetReport(assets, requests, maintenanceRecords, inventorySessions, language);
    setAiReport(report);
    setLoadingAi(false);
  };

  const chartTextColor = theme === 'dark' ? '#94a3b8' : '#475569';
  const tooltipStyle = { 
      backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff', 
      borderColor: theme === 'dark' ? '#334155' : '#e2e8f0', 
      color: theme === 'dark' ? '#f1f5f9' : '#0f172a', 
      borderRadius: '8px', 
      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' 
  };

  return (
    <div className="p-8 space-y-8 animate-fade-in">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100">{t('dash_overview')}</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">{t('dash_welcome')}, {currentUser?.name || 'Admin'}.</p>
        </div>
        <div className="flex gap-2">
             <button 
                onClick={handleGenerateReport}
                disabled={loadingAi}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg shadow transition-colors disabled:opacity-50"
            >
                <Sparkles size={18} />
                {loadingAi ? t('dash_analyzing') : t('dash_analyze_ai')}
            </button>
        </div>
      </header>

      {/* AI Report Section */}
      {aiReport && (
        <div className="bg-white dark:bg-slate-800 border-l-4 border-indigo-500 p-6 rounded-r-lg shadow-sm">
          <div className="flex items-center gap-2 mb-3 text-indigo-600 dark:text-indigo-400 font-semibold">
            <Sparkles size={20} />
            <h3>{t('dash_ai_insight')}</h3>
          </div>
          <div className="prose prose-slate dark:prose-invert max-w-none whitespace-pre-wrap">
            {aiReport}
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
            title={t('stat_total_value')} 
            value={totalValue.toLocaleString(language === 'en' ? 'en-US' : 'vi-VN') + (language === 'en' ? ' VND' : ' đ')} 
            icon={<Wallet className="text-blue-500 dark:text-blue-400" />} 
            color="border-blue-500"
        />
        <StatCard 
            title={t('stat_total_qty')} 
            value={totalAssets.toString()} 
            icon={<Package className="text-emerald-500 dark:text-emerald-400" />} 
            color="border-emerald-500"
        />
        <StatCard 
            title={t('stat_maintenance')} 
            value={maintenanceCount.toString()} 
            icon={<RefreshCw className="text-orange-500 dark:text-orange-400" />} 
            color="border-orange-500"
        />
        <StatCard 
            title={t('stat_pending_req')} 
            value={requestPending.toString()} 
            icon={<AlertCircle className="text-red-500 dark:text-red-400" />} 
            color="border-red-500"
        />
      </div>

      {/* Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Asset Status Distribution */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">{t('chart_status')}</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={tooltipStyle}
                  wrapperStyle={{ zIndex: 1000, outline: 'none' }}
                  formatter={(value) => [value, t('stat_total_qty')]} 
                />
                <Legend formatter={(value) => <span style={{ color: chartTextColor }}>{value}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Value by Category */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">{t('chart_category')}</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#334155' : '#e2e8f0'} />
                <XAxis dataKey="name" tick={{fill: chartTextColor, fontSize: 12}} />
                <YAxis tick={{fill: chartTextColor, fontSize: 12}} tickFormatter={(value) => `${value / 1000000}M`} />
                <Tooltip 
                  cursor={{fill: theme === 'dark' ? '#334155' : '#f1f5f9', opacity: 0.2}}
                  contentStyle={tooltipStyle}
                  wrapperStyle={{ zIndex: 1000, outline: 'none' }}
                  formatter={(value: number) => new Intl.NumberFormat(language === 'en' ? 'en-US' : 'vi-VN').format(value) + (language === 'en' ? ' VND' : ' đ')} 
                />
                <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Value by Branch (New) */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 lg:col-span-2">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">{t('chart_branch')}</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={branchData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#334155' : '#e2e8f0'} />
                <XAxis dataKey="name" tick={{fill: chartTextColor, fontSize: 12}} />
                <YAxis tick={{fill: chartTextColor, fontSize: 12}} tickFormatter={(value) => `${value / 1000000}M`} />
                <Tooltip 
                  cursor={{fill: theme === 'dark' ? '#334155' : '#f1f5f9', opacity: 0.2}}
                  contentStyle={tooltipStyle}
                  wrapperStyle={{ zIndex: 1000, outline: 'none' }}
                  formatter={(value: number) => new Intl.NumberFormat(language === 'en' ? 'en-US' : 'vi-VN').format(value) + (language === 'en' ? ' VND' : ' đ')} 
                />
                <Bar dataKey="value" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color }: { title: string, value: string, icon: React.ReactNode, color: string }) => (
  <div className={`bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-800/80 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex items-center justify-between hover:shadow-md hover:shadow-slate-900/5 dark:hover:shadow-slate-900/20 transition-all border-l-4 ${color}`}>
    <div>
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{title}</p>
      <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{value}</h3>
    </div>
    <div className={`p-3 rounded-full bg-white dark:bg-slate-700 shadow-sm`}>
      {icon}
    </div>
  </div>
);

export default Dashboard;