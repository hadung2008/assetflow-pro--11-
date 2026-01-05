
import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { User, Lock, ArrowRight, CheckCircle2, AlertCircle, Loader, Globe, Mail, ArrowLeft } from 'lucide-react';
import { MOCK_USERS } from '../services/mockData';

const Login: React.FC = () => {
  const { login, t, language, setLanguage } = useData();
  const [view, setView] = useState<'login' | 'forgot'>('login');
  
  // Login State
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Forgot Password State
  const [forgotUsername, setForgotUsername] = useState('');
  const [resetStatus, setResetStatus] = useState<'idle' | 'loading' | 'success'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // UI Protection Layer: Auto-reset loading after 12s if API hangs indefinitely (backup for API timeout)
    const uiTimeout = setTimeout(() => {
        setIsLoading(prev => {
            if (prev) {
                setError(t('login_error')); // Generic error on timeout
                return false;
            }
            return prev;
        });
    }, 12000);

    try {
        const success = await login(username, password);
        clearTimeout(uiTimeout); // Operation finished in time

        if (!success) {
            setError(t('login_error'));
            setIsLoading(false);
        }
        // If success is true, DataContext updates state -> App redirects/re-renders.
    } catch (err) {
        clearTimeout(uiTimeout);
        console.error("Login submit error", err);
        setError(t('login_error'));
        setIsLoading(false);
    }
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!forgotUsername) return;
      
      setResetStatus('loading');
      // Simulate API call
      setTimeout(() => {
          setResetStatus('success');
      }, 1500);
  };

  const handleQuickLogin = (u: string) => {
      setUsername(u);
      setPassword('123456');
      setView('login'); // Ensure we are in login view
  }

  const toggleLanguage = () => {
    setLanguage(language === 'vi' ? 'en' : 'vi');
  };

  return (
    <div className="min-h-screen flex bg-white dark:bg-slate-950 transition-colors duration-300 font-sans relative">
      
      {/* Language Switcher - Absolute position */}
      <button 
        onClick={toggleLanguage}
        className="absolute top-6 right-6 z-50 flex items-center gap-2 px-3 py-2 bg-white/10 hover:bg-white/20 dark:bg-slate-800/50 dark:hover:bg-slate-800 backdrop-blur-md rounded-full text-slate-600 dark:text-slate-300 transition-all border border-transparent hover:border-slate-300 dark:hover:border-slate-700"
        title="Switch Language"
      >
        <Globe size={18} />
        <span className="text-sm font-medium uppercase">{language}</span>
      </button>

      {/* Left Panel - Hero / Branding (Hidden on mobile) */}
      <div className="hidden lg:flex w-1/2 bg-slate-900 relative overflow-hidden flex-col justify-between p-16 text-white">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900"></div>
        <div className="absolute top-[-20%] left-[-20%] w-[70%] h-[70%] bg-blue-600/20 rounded-full blur-[150px]"></div>
        <div className="absolute bottom-[-20%] right-[-20%] w-[70%] h-[70%] bg-indigo-600/20 rounded-full blur-[150px]"></div>
        
        {/* Pattern Overlay */}
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '32px 32px' }}></div>

        {/* Branding Content */}
        <div className="relative z-10">
            <div className="flex items-center gap-3 mb-10">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center font-bold text-2xl shadow-xl shadow-blue-500/20 text-white">A</div>
                <span className="text-2xl font-bold tracking-wide text-white">AssetFlow Pro</span>
            </div>
            
            <h1 className="text-5xl lg:text-6xl font-extrabold leading-tight mb-8">
                {t('login_hero_title_1')} <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-300">{t('login_hero_title_2')}</span>
            </h1>
            <p className="text-slate-400 text-lg max-w-lg leading-relaxed font-light">
                {t('login_hero_desc')}
            </p>
        </div>

        {/* Feature List */}
        <div className="relative z-10 space-y-5">
             <div className="flex items-center gap-4 text-slate-300 group">
                 <div className="p-2.5 bg-white/5 rounded-xl border border-white/10 group-hover:bg-emerald-500/20 group-hover:border-emerald-500/50 transition-all">
                    <CheckCircle2 size={20} className="text-emerald-400"/>
                 </div>
                 <span className="font-medium">{t('login_feature_1')}</span>
             </div>
             <div className="flex items-center gap-4 text-slate-300 group">
                 <div className="p-2.5 bg-white/5 rounded-xl border border-white/10 group-hover:bg-blue-500/20 group-hover:border-blue-500/50 transition-all">
                    <CheckCircle2 size={20} className="text-blue-400"/>
                 </div>
                 <span className="font-medium">{t('login_feature_2')}</span>
             </div>
             <div className="flex items-center gap-4 text-slate-300 group">
                 <div className="p-2.5 bg-white/5 rounded-xl border border-white/10 group-hover:bg-purple-500/20 group-hover:border-purple-500/50 transition-all">
                    <CheckCircle2 size={20} className="text-purple-400"/>
                 </div>
                 <span className="font-medium">{t('login_feature_3')}</span>
             </div>
        </div>

        <div className="relative z-10 text-slate-500 text-sm">
            {t('login_copyright')}
        </div>
      </div>

      {/* Right Panel - Dynamic Content */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 lg:p-24 relative">
         <div className="w-full max-w-md space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
             
             {view === 'login' ? (
                 <>
                    <div className="text-center lg:text-left">
                        <h2 className="text-3xl font-bold text-slate-900 dark:text-white">{t('login_title')}</h2>
                        <p className="text-slate-500 dark:text-slate-400 mt-2">{t('login_subtitle')}</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {error && (
                            <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/50 rounded-xl text-red-600 dark:text-red-400 text-sm flex items-center gap-3 animate-in slide-in-from-top-2">
                                <AlertCircle size={20} />
                                {error}
                            </div>
                        )}

                        <div className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">{t('username')}</label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <User className="h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                                    </div>
                                    <input
                                        type="text"
                                        required
                                        className="block w-full pl-11 pr-4 py-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                        placeholder="Enter your username"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div>
                                <div className="flex justify-between items-center mb-1.5">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">{t('password')}</label>
                                    <button 
                                        type="button" 
                                        onClick={() => { setView('forgot'); setError(''); }} 
                                        className="text-sm font-medium text-blue-600 hover:text-blue-500 transition-colors"
                                    >
                                        {t('forgot_password')}
                                    </button>
                                </div>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <Lock className="h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                                    </div>
                                    <input
                                        type="password"
                                        required
                                        className="block w-full pl-11 pr-4 py-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center">
                            <input
                                id="remember-me"
                                name="remember-me"
                                type="checkbox"
                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-slate-300 rounded cursor-pointer"
                            />
                            <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-600 dark:text-slate-400 cursor-pointer select-none">
                                {t('remember_me')}
                            </label>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full flex justify-center items-center gap-2 py-3.5 px-4 border border-transparent rounded-xl text-sm font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 shadow-lg shadow-blue-500/30 transition-all disabled:opacity-70 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98]"
                        >
                            {isLoading ? (
                                <>
                                    <Loader className="animate-spin" size={20} />
                                    {t('processing')}
                                </>
                            ) : (
                                <>
                                    {t('login_btn')}
                                    <ArrowRight size={20} />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Demo Accounts Section */}
                    <div className="mt-10 pt-8 border-t border-slate-100 dark:border-slate-800/50">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 text-center">{t('demo_accounts')}</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {MOCK_USERS.slice(0, 4).map(user => (
                                <button
                                    key={user.id}
                                    onClick={() => handleQuickLogin(user.username)}
                                    className="flex items-center gap-3 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all text-left group"
                                >
                                    <img src={user.avatar} className="w-8 h-8 rounded-full bg-slate-100" alt={user.name} />
                                    <div className="min-w-0">
                                        <div className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400">{user.name}</div>
                                        <div className="text-[10px] text-slate-500 truncate">{user.role}</div>
                                    </div>
                                </button>
                            ))}
                        </div>
                        <p className="text-center text-xs text-slate-400 mt-4">
                            {t('default_password')} <span className="font-mono text-slate-600 dark:text-slate-300">123456</span>
                        </p>
                    </div>
                 </>
             ) : (
                 /* FORGOT PASSWORD VIEW */
                 <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                     <div className="text-center lg:text-left mb-8">
                         <h2 className="text-3xl font-bold text-slate-900 dark:text-white">{t('forgot_password_title')}</h2>
                         <p className="text-slate-500 dark:text-slate-400 mt-2">{t('forgot_password_desc')}</p>
                     </div>

                     {resetStatus === 'success' ? (
                         <div className="flex flex-col items-center justify-center text-center p-6 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl border border-emerald-200 dark:border-emerald-800">
                             <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mb-4">
                                 <Mail size={32} />
                             </div>
                             <h4 className="text-lg font-bold text-emerald-700 dark:text-emerald-300 mb-2">{t('reset_success_msg')}</h4>
                             <p className="text-sm text-emerald-600/80 dark:text-emerald-400/70 mb-6 max-w-xs">{t('reset_email_sent_desc')}</p>
                             <button 
                                onClick={() => { setView('login'); setResetStatus('idle'); setForgotUsername(''); }}
                                className="w-full py-2.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl font-medium transition-colors"
                             >
                                 {t('btn_back_login')}
                             </button>
                         </div>
                     ) : (
                         <form onSubmit={handleForgotSubmit} className="space-y-6">
                             <div>
                                 <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">{t('username')}</label>
                                 <div className="relative group">
                                     <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                         <User className="h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                                     </div>
                                     <input
                                         type="text"
                                         required
                                         className="block w-full pl-11 pr-4 py-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                         placeholder={t('reset_username_placeholder')}
                                         value={forgotUsername}
                                         onChange={(e) => setForgotUsername(e.target.value)}
                                     />
                                 </div>
                             </div>

                             <button
                                 type="submit"
                                 disabled={!forgotUsername || resetStatus === 'loading'}
                                 className="w-full flex justify-center items-center gap-2 py-3.5 px-4 border border-transparent rounded-xl text-sm font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 shadow-lg shadow-blue-500/30 transition-all disabled:opacity-70 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98]"
                             >
                                 {resetStatus === 'loading' ? (
                                     <>
                                         <Loader className="animate-spin" size={20} />
                                         {t('processing')}
                                     </>
                                 ) : (
                                     t('btn_send_reset')
                                 )}
                             </button>

                             <button 
                                type="button" 
                                onClick={() => setView('login')}
                                className="w-full flex items-center justify-center gap-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors text-sm font-medium py-2"
                             >
                                 <ArrowLeft size={16} />
                                 {t('btn_back_login')}
                             </button>
                         </form>
                     )}
                 </div>
             )}
         </div>
      </div>
    </div>
  );
};

export default Login;
