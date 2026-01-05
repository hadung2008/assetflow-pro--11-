
import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import AssetList from './components/AssetList';
import RequestManager from './components/RequestManager';
import Audit from './components/Audit';
import Settings from './components/Settings';
import Login from './components/Login';
import Maintenance from './components/Maintenance';
import ReportIssue from './components/ReportIssue';
import Reports from './components/Reports';
import History from './components/History';
import { useData } from './context/DataContext';
import { Menu } from 'lucide-react';

const App: React.FC = () => {
  const { currentUser, isSidebarOpen, toggleSidebar, isDemoMode } = useData();

  if (!currentUser) {
    return <Login />;
  }

  return (
    <Router>
      <div className="flex min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 relative transition-colors duration-300">
        <Sidebar />
        
        {/* Main Content Wrapper */}
        <main className={`flex-1 transition-all duration-300 flex flex-col min-w-0 ${isSidebarOpen ? 'md:ml-64' : 'md:ml-20'} ml-0 ${isDemoMode ? 'pb-8' : ''}`}>
          
          {/* Mobile Header */}
          <div className="md:hidden flex items-center justify-between p-4 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30">
            <div className="flex items-center gap-3">
               <button onClick={toggleSidebar} className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg active:bg-slate-100 dark:active:bg-slate-800">
                 <Menu size={24} />
               </button>
               <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center font-bold text-white shadow-lg">
                  A
               </div>
               <span className="font-bold text-lg text-slate-900 dark:text-slate-100">AssetFlow</span>
            </div>
            {currentUser && (
               <img src={currentUser.avatar} alt="Avatar" className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700" />
            )}
          </div>

          {/* Content Routes */}
          <div className="flex-1 w-full max-w-full">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/assets" element={<AssetList />} />
              <Route path="/requests" element={<RequestManager />} />
              <Route path="/audit" element={<Audit />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/maintenance" element={<Maintenance />} />
              <Route path="/report-issue" element={<ReportIssue />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/history" element={<History />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>

          {/* Demo Mode Banner */}
          {isDemoMode && (
            <div className="fixed bottom-0 left-0 right-0 z-50 bg-orange-500/90 backdrop-blur-sm text-white text-[10px] md:text-xs font-bold text-center px-4 py-1.5 shadow-lg border-t border-orange-400">
                CHẾ ĐỘ DEMO: Hệ thống đang chạy trên dữ liệu mẫu (Mock Data). Một số thay đổi có thể không được lưu vĩnh viễn.
            </div>
          )}
        </main>
      </div>
    </Router>
  );
};

export default App;
