
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { 
  LayoutDashboard, 
  Package, 
  FileText, 
  Wrench, 
  BarChart3, 
  ScanLine, 
  History,
  Settings,
  LogOut,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Globe,
  Sun,
  Moon
} from 'lucide-react';

import { Logo } from './Logo';

const Sidebar: React.FC = () => {
  const location = useLocation();
  const { logout, currentUser, isSidebarOpen, toggleSidebar, hasPermission, t, language, setLanguage, theme, toggleTheme } = useData();
  
  // State to manage floating tooltip position and content
  const [tooltip, setTooltip] = useState<{ label: string; top: number } | null>(null);

  const menuItems = [
    { 
      path: '/', 
      label: 'menu_dashboard', 
      icon: LayoutDashboard, 
      perm: null,
      activeClass: 'bg-gradient-to-r from-blue-600 to-blue-500 shadow-blue-500/30',
      textClass: 'text-blue-600 dark:text-blue-400',
      bgHover: 'hover:bg-blue-50 dark:hover:bg-blue-900/20'
    },
    { 
      path: '/assets', 
      label: 'menu_assets', 
      icon: Package, 
      perm: 'ASSET_VIEW',
      activeClass: 'bg-gradient-to-r from-emerald-600 to-teal-500 shadow-emerald-500/30',
      textClass: 'text-emerald-600 dark:text-emerald-400',
      bgHover: 'hover:bg-emerald-50 dark:hover:bg-emerald-900/20'
    },
    { 
      path: '/requests', 
      label: 'menu_requests', 
      icon: FileText, 
      perm: 'REQ_VIEW', 
      activeClass: 'bg-gradient-to-r from-violet-600 to-purple-500 shadow-violet-500/30',
      textClass: 'text-violet-600 dark:text-violet-400',
      bgHover: 'hover:bg-violet-50 dark:hover:bg-violet-900/20'
    },
    { 
      path: '/maintenance', 
      label: 'menu_maintenance', 
      icon: Wrench, 
      perm: 'MAINT_VIEW',
      activeClass: 'bg-gradient-to-r from-amber-500 to-orange-500 shadow-amber-500/30',
      textClass: 'text-amber-600 dark:text-amber-400',
      bgHover: 'hover:bg-amber-50 dark:hover:bg-amber-900/20'
    },
    { 
      path: '/report-issue', 
      label: 'menu_report_issue', 
      icon: AlertTriangle, 
      perm: 'MAINT_CREATE',
      activeClass: 'bg-gradient-to-r from-rose-600 to-red-500 shadow-rose-500/30',
      textClass: 'text-rose-600 dark:text-rose-400',
      bgHover: 'hover:bg-rose-50 dark:hover:bg-rose-900/20'
    },
    { 
      path: '/audit', 
      label: 'menu_audit', 
      icon: ScanLine, 
      perm: 'AUDIT_VIEW',
      activeClass: 'bg-gradient-to-r from-cyan-600 to-sky-500 shadow-cyan-500/30',
      textClass: 'text-cyan-600 dark:text-cyan-400',
      bgHover: 'hover:bg-cyan-50 dark:hover:bg-cyan-900/20'
    },
    { 
      path: '/reports', 
      label: 'menu_reports', 
      icon: BarChart3, 
      perm: 'ASSET_VIEW',
      activeClass: 'bg-gradient-to-r from-indigo-600 to-blue-500 shadow-indigo-500/30',
      textClass: 'text-indigo-600 dark:text-indigo-400',
      bgHover: 'hover:bg-indigo-50 dark:hover:bg-indigo-900/20'
    },
    { 
      path: '/history', 
      label: 'menu_history', 
      icon: History, 
      perm: 'ASSET_VIEW',
      // Changed to Pink/Rose to stand out as requested
      activeClass: 'bg-gradient-to-r from-pink-600 to-rose-500 shadow-pink-500/30',
      textClass: 'text-pink-600 dark:text-pink-400',
      bgHover: 'hover:bg-pink-50 dark:hover:bg-pink-900/20'
    },
  ];

  // Filter items based on permissions
  const filteredMenuItems = menuItems.filter(item => !item.perm || hasPermission(item.perm));

  const toggleLanguage = () => {
      setLanguage(language === 'vi' ? 'en' : 'vi');
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden backdrop-blur-sm transition-opacity"
          onClick={toggleSidebar}
        />
      )}

      <aside 
        className={`fixed top-0 left-0 h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-white flex flex-col z-40 shadow-2xl border-r border-slate-200 dark:border-slate-800 transition-all duration-300 ease-in-out group/sidebar
          ${isSidebarOpen ? 'w-64 translate-x-0' : '-translate-x-full md:translate-x-0 md:w-20'}
        `}
      >
        {/* Toggle Button */}
        <button 
          onClick={toggleSidebar}
          className="absolute -right-3 top-9 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-white border border-slate-200 dark:border-slate-700 hover:border-blue-500 rounded-full p-1 shadow-lg transition-all hover:scale-110 z-50 focus:outline-none flex items-center justify-center group hidden md:flex"
          title={isSidebarOpen ? t('toggle_collapse') : t('toggle_expand')}
        >
          {isSidebarOpen ? <ChevronLeft size={14} className="group-hover:text-blue-500" /> : <ChevronRight size={14} className="group-hover:text-blue-500" />}
        </button>

        {/* Header / Logo */}
        <div className={`h-16 flex items-center border-b border-slate-200 dark:border-slate-800 transition-all duration-300 flex-shrink-0 ${isSidebarOpen ? 'px-6 gap-3' : 'justify-center px-0'}`}>
          {/* <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex-shrink-0 flex items-center justify-center font-bold text-xl text-white shadow-lg shadow-blue-900/50">
             A
          </div> */}
          <Logo className="h-12 w-12 mr-1" />
          <div className={`overflow-hidden transition-all duration-300 ${isSidebarOpen ? 'w-32 opacity-100' : 'w-0 opacity-0 hidden md:block'}`}>
            <h1 className="text-lg font-bold tracking-wide whitespace-nowrap bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400 bg-clip-text text-transparent">AssetFlow</h1>
          </div>
        </div>

        {/* User Info Snippet */}
        {currentUser && (
          <div className={`py-6 border-b border-slate-200 dark:border-slate-800/50 transition-all duration-300 flex-shrink-0 ${isSidebarOpen ? 'px-6' : 'px-2 flex justify-center'}`}>
             <div className={`flex items-center gap-3 ${!isSidebarOpen && 'justify-center'}`}>
               <div className="relative group">
                  <img 
                    src={currentUser.avatar} 
                    alt="Avatar" 
                    className="w-10 h-10 rounded-full border-2 border-slate-200 dark:border-slate-700 flex-shrink-0 object-cover group-hover:border-blue-500 transition-colors"
                  />
                  <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full"></div>
               </div>
               <div className={`overflow-hidden transition-all duration-300 ${isSidebarOpen ? 'w-full opacity-100' : 'w-0 opacity-0 hidden md:block'}`}>
                 <p className="text-sm font-medium text-slate-900 dark:text-slate-200 truncate">{currentUser.name}</p>
                 <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-500 truncate font-semibold">{currentUser.role}</p>
               </div>
             </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4 custom-scrollbar">
          <ul className="space-y-1.5 px-3">
            {filteredMenuItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <li 
                  key={item.path} 
                  className="relative group"
                  onMouseEnter={(e) => {
                    // Only show tooltip on desktop when sidebar is collapsed
                    if (!isSidebarOpen && window.innerWidth >= 768) {
                      const rect = e.currentTarget.getBoundingClientRect();
                      setTooltip({ label: t(item.label), top: rect.top + rect.height / 2 });
                    }
                  }}
                  onMouseLeave={() => setTooltip(null)}
                >
                  <Link
                    to={item.path}
                    onClick={() => {
                        // Close sidebar on mobile when a link is clicked
                        if (window.innerWidth < 768) toggleSidebar();
                    }}
                    className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-300 ${
                      isActive 
                        ? `${item.activeClass} text-white shadow-md` 
                        : `${item.bgHover} text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100`
                    } ${!isSidebarOpen && 'justify-center'}`}
                  >
                    <item.icon size={20} className={`flex-shrink-0 transition-colors duration-300 ${isActive ? 'text-white' : item.textClass}`} />
                    
                    <span className={`whitespace-nowrap font-medium transition-all duration-300 ${isSidebarOpen ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4 w-0 overflow-hidden hidden md:block'}`}>
                      {t(item.label)}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer / Settings / Language / Theme */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-1 flex-shrink-0 bg-white dark:bg-slate-950">
          
          {/* Theme Switcher */}
          <div className="relative group">
             <button 
              onClick={toggleTheme}
              className={`flex items-center gap-3 px-3 py-2 text-slate-500 dark:text-slate-400 hover:text-amber-600 dark:hover:text-indigo-400 hover:bg-amber-50 dark:hover:bg-indigo-900/20 w-full transition-all rounded-xl ${!isSidebarOpen && 'justify-center'}`}
             >
              {theme === 'dark' ? <Sun size={20} className="flex-shrink-0 text-yellow-400" /> : <Moon size={20} className="flex-shrink-0 text-indigo-500" />}
              <span className={`whitespace-nowrap font-medium transition-all duration-300 flex items-center justify-between w-full ${isSidebarOpen ? 'opacity-100 w-auto' : 'opacity-0 w-0 overflow-hidden hidden md:block'}`}>
                  <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
              </span>
            </button>
          </div>

          {/* Language Switcher - Added Color */}
          <div className="relative group">
             <button 
              onClick={toggleLanguage}
              className={`flex items-center gap-3 px-3 py-2 text-slate-500 dark:text-slate-400 hover:text-pink-600 dark:hover:text-pink-400 hover:bg-pink-50 dark:hover:bg-pink-900/20 w-full transition-all rounded-xl ${!isSidebarOpen && 'justify-center'}`}
             >
              <Globe size={20} className="flex-shrink-0 text-pink-500 dark:text-pink-400" />
              <span className={`whitespace-nowrap font-medium transition-all duration-300 flex items-center justify-between w-full ${isSidebarOpen ? 'opacity-100 w-auto' : 'opacity-0 w-0 overflow-hidden hidden md:block'}`}>
                  <span>{language === 'vi' ? 'Tiếng Việt' : 'English'}</span>
                  <span className="text-[10px] bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700">{language.toUpperCase()}</span>
              </span>
            </button>
          </div>

          {(hasPermission('SYS_SETTINGS') || hasPermission('SYS_USERS')) && (
            <div className="relative group">
              <Link 
                to="/settings"
                onClick={() => { if (window.innerWidth < 768) toggleSidebar(); }}
                className={`flex items-center gap-3 px-3 py-3 w-full transition-all rounded-xl ${
                  location.pathname === '/settings' 
                  ? 'bg-gradient-to-r from-sky-600 to-cyan-600 text-white shadow-md shadow-sky-500/20' 
                  : 'text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-900/20'
                } ${!isSidebarOpen && 'justify-center'}`}
              >
                <Settings size={20} className={`flex-shrink-0 group-hover:rotate-45 transition-transform duration-500 ${location.pathname === '/settings' ? 'text-white' : 'text-sky-500 dark:text-sky-400'}`} />
                <span className={`whitespace-nowrap font-medium transition-all duration-300 ${isSidebarOpen ? 'opacity-100 w-auto' : 'opacity-0 w-0 overflow-hidden hidden md:block'}`}>{t('menu_settings')}</span>
              </Link>
            </div>
          )}

          <div className="relative group">
             <button 
              onClick={logout}
              className={`flex items-center gap-3 px-3 py-3 text-red-500 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300 w-full transition-all hover:bg-red-50 dark:hover:bg-red-900/10 rounded-xl ${!isSidebarOpen && 'justify-center'}`}
             >
              <LogOut size={20} className="flex-shrink-0" />
              <span className={`whitespace-nowrap font-medium transition-all duration-300 ${isSidebarOpen ? 'opacity-100 w-auto' : 'opacity-0 w-0 overflow-hidden hidden md:block'}`}>{t('menu_logout')}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Render Floating Tooltip Portal (Desktop Only) */}
      {tooltip && !isSidebarOpen && (
        <div 
          className="fixed left-20 ml-3 px-3 py-1.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-medium rounded-md shadow-xl border border-slate-700 dark:border-slate-200 z-[60] pointer-events-none whitespace-nowrap animate-in fade-in zoom-in-95 duration-150 hidden md:block"
          style={{ top: tooltip.top, transform: 'translateY(-50%)' }}
        >
          {tooltip.label}
          <div className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-2 bg-slate-900 dark:bg-white border-l border-b border-slate-700 dark:border-slate-200 transform rotate-45"></div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
