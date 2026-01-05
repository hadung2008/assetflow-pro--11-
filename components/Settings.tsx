
import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { 
    Plus, Edit, Trash2, Settings as SettingsIcon, Save, X, 
    Building2, Users, Tag, Calculator, Layers, Map, FileCheck, 
    Shield, Key, Phone, Briefcase, DollarSign, Search, AlertTriangle
} from 'lucide-react';
import { RequestType, ApprovalStep } from '../types';
import { SYSTEM_PERMISSIONS } from '../services/mockData';

type SettingsTab = 'types' | 'categories' | 'departments' | 'suppliers' | 'branches' | 'config' | 'approval' | 'users' | 'roles';

const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('users'); // Default to users as per screenshot focus

  // Use Global State from Context
  const {
    assetTypes, createAssetType, updateAssetType, deleteAssetType,
    assetCategories, createAssetCategory, updateAssetCategory, deleteAssetCategory,
    branches, createBranch, updateBranch, deleteBranch,
    departments, createDepartment, updateDepartment, deleteDepartment,
    suppliers, createSupplier, updateSupplier, deleteSupplier,
    depreciationConfig, setDepreciationConfig,
    approvalWorkflows, createWorkflow, updateWorkflow, deleteWorkflow,
    users, createUser, updateUser, deleteUser,
    roles, createRole, updateRole, deleteRole,
    hasPermission,
    t
  } = useData();

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Unified Form Data
  const [formData, setFormData] = useState<any>({});
  
  // Specific state for approval workflow steps
  const [workflowSteps, setWorkflowSteps] = useState<ApprovalStep[]>([]);
  
  // Specific state for Role Permissions
  const [rolePermissions, setRolePermissions] = useState<string[]>([]);

  // --- ACCESS CONTROL CHECK ---
  if (!hasPermission('SYS_SETTINGS') && !hasPermission('SYS_USERS')) {
    return (
        <div className="p-12 text-center h-full flex flex-col items-center justify-center animate-fade-in">
            <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-full text-red-500 mb-4 border border-red-200 dark:border-red-900/50">
                <AlertTriangle size={48} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">{t('settings_access_denied')}</h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-md">{t('settings_access_denied_desc')}</p>
        </div>
    );
  }

  // --- HANDLERS ---

  const handleAdd = () => {
    setEditingId(null);
    setFormData({});
    setWorkflowSteps([]);
    setRolePermissions([]);
    
    // Default avatar for new users
    if (activeTab === 'users') {
        setFormData({ avatar: `https://ui-avatars.com/api/?name=User&background=random` });
    }

    setIsModalOpen(true);
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    setFormData({ ...item });
    if (activeTab === 'approval' && item.steps) {
        setWorkflowSteps([...item.steps]);
    }
    if (activeTab === 'users') {
        setFormData({ ...item, password: '' });
    }
    if (activeTab === 'roles' && item.permissions) {
        setRolePermissions([...item.permissions]);
    }
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string, deleteFunc: (id: string) => Promise<boolean>) => {
    if (window.confirm(t('settings_confirm_delete'))) {
      await deleteFunc(id);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    let newItem = { ...formData, id: editingId || '' };
    let success = false;

    if (activeTab === 'types') {
        success = editingId ? await updateAssetType(newItem) : await createAssetType(newItem);
    }
    else if (activeTab === 'categories') {
        success = editingId ? await updateAssetCategory(newItem) : await createAssetCategory(newItem);
    }
    else if (activeTab === 'departments') {
        success = editingId ? await updateDepartment(newItem) : await createDepartment(newItem);
    }
    else if (activeTab === 'suppliers') {
        success = editingId ? await updateSupplier(newItem) : await createSupplier(newItem);
    }
    else if (activeTab === 'branches') {
        success = editingId ? await updateBranch(newItem) : await createBranch(newItem);
    }
    else if (activeTab === 'approval') {
        newItem = { ...newItem, steps: workflowSteps };
        success = editingId ? await updateWorkflow(newItem) : await createWorkflow(newItem);
    } 
    else if (activeTab === 'roles') {
        newItem = { ...newItem, permissions: rolePermissions };
        success = editingId ? await updateRole(newItem) : await createRole(newItem);
    } 
    else if (activeTab === 'users') {
        // Handle password logic
        if (editingId) {
             const existingUser = users.find(u => u.id === editingId);
             if (!formData.password && existingUser) newItem.password = existingUser.password;
             success = await updateUser(newItem);
        } else {
             if (!newItem.avatar) newItem.avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(newItem.name)}&background=random`;
             success = await createUser(newItem);
        }
    }

    if (success) {
        setIsModalOpen(false);
    } else {
        alert("Failed to save. Please try again.");
    }
  };

  const handleSaveConfig = () => {
      alert(t('settings_msg_saved'));
  }

  // Workflow helpers
  const addWorkflowStep = () => {
      setWorkflowSteps([...workflowSteps, { 
          id: Date.now().toString(), 
          type: 'ROLE', 
          value: 'Manager', 
          label: 'Trưởng bộ phận', 
          order: workflowSteps.length + 1,
          notifyViaEmail: true 
      }]);
  };

  const removeWorkflowStep = (index: number) => {
      const newSteps = workflowSteps.filter((_, i) => i !== index).map((s, i) => ({ ...s, order: i + 1 }));
      setWorkflowSteps(newSteps);
  };

  const updateWorkflowStep = (index: number, field: keyof ApprovalStep, value: any) => {
      const newSteps = [...workflowSteps];
      let updatedStep = { ...newSteps[index], [field]: value };
      
      if (field === 'type') {
          updatedStep.value = value === 'ROLE' ? 'Manager' : (users[0]?.id || '');
          updatedStep.label = value === 'ROLE' ? 'Trưởng bộ phận' : (users[0]?.name || '');
      } else if (field === 'value') {
          if (updatedStep.type === 'ROLE') {
              const role = roles.find(r => r.name === value);
              if (role) updatedStep.label = role.name;
          } else {
              const user = users.find(u => u.id === value);
              if (user) updatedStep.label = user.name;
          }
      }
      newSteps[index] = updatedStep;
      setWorkflowSteps(newSteps);
  };
  
  const togglePermission = (permId: string) => {
      setRolePermissions(prev => prev.includes(permId) ? prev.filter(p => p !== permId) : [...prev, permId]);
  }

  const getBranchName = (branchId: string) => branches.find(b => b.id === branchId)?.name || 'N/A';

  // Helper to get icon for active tab
  const getActiveTabIcon = () => {
      switch(activeTab) {
          case 'types': return <Tag size={20} className="text-blue-500" />;
          case 'categories': return <Layers size={20} className="text-indigo-500" />;
          case 'branches': return <Map size={20} className="text-emerald-500" />;
          case 'departments': return <Building2 size={20} className="text-teal-500" />;
          case 'suppliers': return <Briefcase size={20} className="text-orange-500" />;
          case 'users': return <Users size={20} className="text-pink-500" />;
          case 'roles': return <Shield size={20} className="text-violet-500" />;
          case 'approval': return <FileCheck size={20} className="text-cyan-500" />;
          case 'config': return <Calculator size={20} className="text-amber-500" />;
          default: return <SettingsIcon size={20} />;
      }
  };

  // --- RENDER HELPERS ---

  const SidebarGroup = ({ title, items }: { title: string, items: { id: SettingsTab, label: string, icon: React.ReactNode, perm?: string, color?: string }[] }) => (
      <div className="mb-6 last:mb-0 lg:block flex flex-col min-w-max">
          <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 px-3 hidden lg:block">{title}</h4>
          <div className="space-y-1 flex lg:flex-col gap-2 lg:gap-1">
              {items.map(item => {
                  if (item.perm && !hasPermission(item.perm)) return null;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                        key={item.id}
                        onClick={() => { setActiveTab(item.id); setSearchTerm(''); }}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium whitespace-nowrap group relative overflow-hidden ${
                            isActive 
                            ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20' 
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                    >
                        {isActive && <div className="absolute inset-0 bg-white/10 opacity-50"></div>}
                        {React.cloneElement(item.icon as React.ReactElement<any>, { size: 18, className: isActive ? 'text-white' : (item.color || 'text-slate-500 dark:text-slate-400') })}
                        <span className="relative z-10">{item.label}</span>
                        {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white hidden lg:block shadow-sm"></div>}
                    </button>
                  )
              })}
          </div>
      </div>
  );

  return (
    <div className="p-4 md:p-8 h-full flex flex-col animate-fade-in">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 flex-shrink-0 gap-4">
            <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <SettingsIcon className="text-blue-600 dark:text-blue-500" size={24} />
                    </div>
                    {t('settings_title')}
                </h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{t('settings_subtitle')}</p>
            </div>
        </header>

        <div className="flex flex-col lg:flex-row gap-6 flex-1 min-h-0">
            {/* Sidebar Navigation */}
            <div className="w-full lg:w-64 flex-shrink-0 overflow-x-auto lg:overflow-y-auto lg:pr-2 custom-scrollbar flex lg:flex-col gap-4 lg:gap-0 pb-2 lg:pb-0">
                <SidebarGroup 
                    title={t('settings_grp_assets')}
                    items={[
                        { id: 'types', label: t('settings_tab_types'), icon: <Tag />, color: 'text-blue-500' },
                        { id: 'categories', label: t('settings_tab_categories'), icon: <Layers />, color: 'text-indigo-500' },
                        { id: 'suppliers', label: t('settings_tab_suppliers'), icon: <Briefcase />, color: 'text-orange-500' },
                    ]}
                />
                <SidebarGroup 
                    title={t('settings_grp_org')}
                    items={[
                        { id: 'branches', label: t('settings_tab_branches'), icon: <Map />, color: 'text-emerald-500' },
                        { id: 'departments', label: t('settings_tab_departments'), icon: <Building2 />, color: 'text-teal-500' },
                    ]}
                />
                <SidebarGroup 
                    title={t('settings_grp_system')}
                    items={[
                        { id: 'users', label: t('settings_tab_users'), icon: <Users />, perm: 'SYS_USERS', color: 'text-pink-500' },
                        { id: 'roles', label: t('settings_tab_roles'), icon: <Shield />, perm: 'SYS_USERS', color: 'text-violet-500' },
                        { id: 'approval', label: t('settings_tab_approval'), icon: <FileCheck />, color: 'text-cyan-500' },
                        { id: 'config', label: t('settings_tab_config'), icon: <Calculator />, color: 'text-amber-500' },
                    ]}
                />
            </div>

            {/* Main Content Area */}
            <div className="flex-1 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col overflow-hidden w-full">
                
                {/* Redesigned Content Header - Floating Toolbar Style */}
                <div className="p-5 flex flex-col md:flex-row justify-between items-center flex-shrink-0 gap-4 bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <div className="p-2.5 rounded-xl bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 shadow-sm">
                            {getActiveTabIcon()}
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 truncate">
                            {activeTab === 'types' && t('settings_list_types')}
                            {activeTab === 'categories' && t('settings_list_categories')}
                            {activeTab === 'branches' && t('settings_list_branches')}
                            {activeTab === 'departments' && t('settings_list_departments')}
                            {activeTab === 'suppliers' && t('settings_list_suppliers')}
                            {activeTab === 'approval' && t('settings_list_approval')}
                            {activeTab === 'roles' && t('settings_list_roles')}
                            {activeTab === 'users' && t('settings_list_users')}
                            {activeTab === 'config' && t('settings_config_financial')}
                        </h3>
                    </div>
                    {activeTab !== 'config' && (
                        <div className="flex items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-1 w-full md:w-auto shadow-sm gap-2">
                            <div className="relative flex-1 md:w-64 group">
                                <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                                <input 
                                    type="text" 
                                    placeholder={t('search_placeholder')}
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)} 
                                    className="bg-transparent border-none rounded-xl pl-10 pr-3 py-2.5 text-sm text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-0 w-full placeholder-slate-400"
                                />
                            </div>
                            <div className="w-px h-6 bg-slate-200 dark:bg-slate-700"></div>
                            <button 
                                onClick={handleAdd}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-md shadow-blue-500/20 whitespace-nowrap"
                            >
                                <Plus size={18} /> <span className="hidden sm:inline">{t('add_new')}</span>
                            </button>
                        </div>
                    )}
                </div>

                {/* Content Body */}
                <div className="flex-1 overflow-auto p-0">
                    {/* TABLE: ASSET TYPES */}
                    {activeTab === 'types' && (
                        <SettingsTable 
                            columns={[t('settings_th_code'), t('settings_th_name'), t('settings_th_desc')]}
                            data={assetTypes}
                            searchTerm={searchTerm}
                            renderRow={(item: any) => (
                                <>
                                    <td className="p-4 w-32">
                                        <span className="font-mono text-xs font-bold bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 border border-blue-200 dark:border-blue-800 px-2.5 py-1 rounded-md">
                                            {item.code}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400"><Tag size={16}/></div>
                                            <span className="font-medium text-slate-900 dark:text-slate-200">{item.name}</span>
                                        </div>
                                    </td>
                                    <td className="p-4 text-slate-500 dark:text-slate-400 text-sm hidden md:table-cell">{item.description}</td>
                                </>
                            )}
                            onEdit={handleEdit}
                            onDelete={(id: string) => handleDelete(id, deleteAssetType)}
                            t={t}
                        />
                    )}

                    {/* TABLE: ASSET CATEGORIES */}
                    {activeTab === 'categories' && (
                        <SettingsTable 
                            columns={[t('settings_th_name'), t('settings_th_desc')]}
                            data={assetCategories}
                            searchTerm={searchTerm}
                            renderRow={(item: any) => (
                                <>
                                    <td className="p-4 font-medium text-slate-900 dark:text-slate-200">
                                        <div className="flex items-center gap-3">
                                            <div className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 text-indigo-500 dark:text-indigo-400"><Layers size={16}/></div>
                                            {item.name}
                                        </div>
                                    </td>
                                    <td className="p-4 text-slate-500 dark:text-slate-400 text-sm">{item.description}</td>
                                </>
                            )}
                            onEdit={handleEdit}
                            onDelete={(id: string) => handleDelete(id, deleteAssetCategory)}
                            t={t}
                        />
                    )}

                    {/* TABLE: BRANCHES */}
                    {activeTab === 'branches' && (
                        <SettingsTable 
                            columns={[t('settings_th_code'), t('settings_th_branch'), t('settings_th_address'), t('settings_th_manager')]}
                            data={branches}
                            searchTerm={searchTerm}
                            renderRow={(item: any) => (
                                <>
                                    <td className="p-4 w-32">
                                        <span className="font-mono text-xs font-bold bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 px-2.5 py-1 rounded-md">
                                            {item.code}
                                        </span>
                                    </td>
                                    <td className="p-4 font-medium text-slate-900 dark:text-slate-200">{item.name}</td>
                                    <td className="p-4 text-slate-500 dark:text-slate-400 text-sm hidden md:table-cell"><div className="flex items-center gap-2"><Map size={14} className="text-slate-400"/> {item.address}</div></td>
                                    <td className="p-4 text-slate-700 dark:text-slate-300 text-sm hidden md:table-cell"><div className="flex items-center gap-2"><Users size={14} className="text-slate-400"/> {item.manager || '--'}</div></td>
                                </>
                            )}
                            onEdit={handleEdit}
                            onDelete={(id: string) => handleDelete(id, deleteBranch)}
                            t={t}
                        />
                    )}

                    {/* TABLE: DEPARTMENTS */}
                    {activeTab === 'departments' && (
                        <SettingsTable 
                            columns={[t('settings_th_code'), t('settings_th_name'), t('settings_th_branch'), t('settings_th_manager')]}
                            data={departments}
                            searchTerm={searchTerm}
                            renderRow={(item: any) => (
                                <>
                                    <td className="p-4 w-28">
                                        <span className="font-mono text-xs font-bold bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-300 border border-teal-200 dark:border-teal-800 px-2.5 py-1 rounded-md">
                                            {item.code}
                                        </span>
                                    </td>
                                    <td className="p-4 font-medium text-slate-900 dark:text-slate-200">
                                        <div className="flex items-center gap-2">
                                            <Building2 size={16} className="text-teal-500 dark:text-teal-400"/>
                                            {item.name}
                                        </div>
                                        <div className="md:hidden text-xs text-blue-500 dark:text-blue-400 mt-1 pl-6">{getBranchName(item.branchId)}</div>
                                    </td>
                                    <td className="p-4 text-sm text-blue-600 dark:text-blue-400 hidden md:table-cell">{getBranchName(item.branchId)}</td>
                                    <td className="p-4 text-slate-700 dark:text-slate-300 text-sm hidden md:table-cell">
                                        <div className="flex items-center gap-2">
                                            <div className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-600">{item.manager?.charAt(0)}</div>
                                            {item.manager}
                                        </div>
                                    </td>
                                </>
                            )}
                            onEdit={handleEdit}
                            onDelete={(id: string) => handleDelete(id, deleteDepartment)}
                            t={t}
                        />
                    )}

                    {/* TABLE: SUPPLIERS */}
                    {activeTab === 'suppliers' && (
                        <SettingsTable 
                            columns={[t('settings_th_name'), t('settings_th_contact'), t('settings_th_phone')]}
                            data={suppliers}
                            searchTerm={searchTerm}
                            renderRow={(item: any) => (
                                <>
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-orange-600 dark:text-orange-400 font-bold text-xs">
                                                {item.name.substring(0, 2).toUpperCase()}
                                            </div>
                                            <span className="font-medium text-slate-900 dark:text-slate-200">{item.name}</span>
                                        </div>
                                    </td>
                                    <td className="p-4 text-slate-700 dark:text-slate-300 text-sm hidden md:table-cell">{item.contact}</td>
                                    <td className="p-4 text-slate-500 dark:text-slate-400 text-sm"><div className="flex items-center gap-2"><Phone size={14}/> {item.phone}</div></td>
                                </>
                            )}
                            onEdit={handleEdit}
                            onDelete={(id: string) => handleDelete(id, deleteSupplier)}
                            t={t}
                        />
                    )}

                    {/* TABLE: USERS */}
                    {activeTab === 'users' && hasPermission('SYS_USERS') && (
                        <SettingsTable 
                            columns={[t('settings_th_name'), t('settings_th_username'), t('settings_th_role')]}
                            data={users}
                            searchTerm={searchTerm}
                            renderRow={(item: any) => (
                                <>
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <img src={item.avatar} alt={item.name} className="w-9 h-9 rounded-full border border-slate-200 dark:border-slate-600 object-cover shadow-sm" />
                                            <div className="font-medium text-slate-900 dark:text-slate-200">{item.name}</div>
                                        </div>
                                    </td>
                                    <td className="p-4 text-sm text-slate-500 dark:text-slate-400 font-mono hidden md:table-cell">{item.username}</td>
                                    <td className="p-4">
                                        <span className={`text-xs px-2.5 py-1 rounded-full border font-bold whitespace-nowrap inline-block min-w-[80px] text-center ${
                                            item.role === 'Admin' ? 'bg-red-500 text-white border-red-600 shadow-sm shadow-red-500/20' :
                                            item.role === 'Director' ? 'bg-blue-600 text-white border-blue-700 shadow-sm shadow-blue-500/20' :
                                            item.role === 'Manager' ? 'bg-emerald-500 text-white border-emerald-600 shadow-sm shadow-emerald-500/20' :
                                            item.role === 'Accountant' ? 'bg-purple-500 text-white border-purple-600 shadow-sm shadow-purple-500/20' :
                                            'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600'
                                        }`}>
                                            {item.role}
                                        </span>
                                    </td>
                                </>
                            )}
                            onEdit={handleEdit}
                            onDelete={(id: string) => handleDelete(id, deleteUser)}
                            t={t}
                        />
                    )}

                    {/* TABLE: ROLES */}
                    {activeTab === 'roles' && hasPermission('SYS_USERS') && (
                        <SettingsTable 
                            columns={[t('settings_th_role'), t('settings_th_code'), t('settings_th_permissions')]}
                            data={roles}
                            searchTerm={searchTerm}
                            renderRow={(item: any) => (
                                <>
                                    <td className="p-4 font-bold text-slate-900 dark:text-slate-200 flex items-center gap-2">
                                        <Shield size={16} className="text-violet-500" />
                                        {item.name}
                                    </td>
                                    <td className="p-4 text-xs font-mono text-blue-600 dark:text-blue-400 hidden md:table-cell">{item.code}</td>
                                    <td className="p-4">
                                        <span className="bg-violet-50 dark:bg-violet-900/30 text-violet-600 dark:text-violet-300 text-xs px-2.5 py-1 rounded-full border border-violet-100 dark:border-violet-800 whitespace-nowrap font-medium">
                                            {item.permissions?.length || 0} quyền
                                        </span>
                                    </td>
                                </>
                            )}
                            onEdit={handleEdit}
                            onDelete={(id: string) => handleDelete(id, deleteRole)}
                            t={t}
                        />
                    )}

                    {/* TABLE: APPROVAL WORKFLOWS */}
                    {activeTab === 'approval' && (
                        <SettingsTable 
                            columns={[t('settings_th_workflow'), t('settings_th_req_type'), t('settings_th_workflow')]}
                            data={approvalWorkflows}
                            searchTerm={searchTerm}
                            renderRow={(item: any) => (
                                <>
                                    <td className="p-4">
                                        <div className="font-medium text-slate-900 dark:text-slate-200 flex items-center gap-2">
                                            <FileCheck size={16} className="text-cyan-500" />
                                            {item.name}
                                        </div>
                                        <div className="text-xs text-slate-500 truncate max-w-[150px] hidden md:block pl-6">{item.description}</div>
                                    </td>
                                    <td className="p-4 text-sm text-blue-600 dark:text-blue-300 hidden md:table-cell">{item.type === 'ALL' ? t('req_filter_all') : item.type}</td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-1">
                                            {item.steps.map((step: any, idx: number) => (
                                                <React.Fragment key={step.id}>
                                                    <div className="w-6 h-6 rounded-full bg-cyan-100 dark:bg-cyan-900/40 border border-cyan-200 dark:border-cyan-800 flex items-center justify-center text-[10px] font-bold text-cyan-700 dark:text-cyan-300 flex-shrink-0 cursor-default" title={step.label}>
                                                        {idx + 1}
                                                    </div>
                                                    {idx < item.steps.length - 1 && <div className="w-2 md:w-3 h-0.5 bg-cyan-200 dark:bg-cyan-800"></div>}
                                                </React.Fragment>
                                            ))}
                                        </div>
                                    </td>
                                </>
                            )}
                            onEdit={handleEdit}
                            onDelete={(id: string) => handleDelete(id, deleteWorkflow)}
                            t={t}
                        />
                    )}

                    {/* CONFIG FORM */}
                    {activeTab === 'config' && (
                        <div className="p-4 md:p-8 max-w-4xl mx-auto">
                            <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl p-4 md:p-6 shadow-sm">
                                <h4 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-6 flex items-center gap-2">
                                    <Calculator className="text-amber-500" /> {t('settings_config_financial')}
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-400 mb-2">{t('settings_cfg_dep_method')}</label>
                                        <select 
                                            className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-slate-200 outline-none"
                                            value={depreciationConfig.defaultMethod}
                                            onChange={(e) => setDepreciationConfig({...depreciationConfig, defaultMethod: e.target.value as any})}
                                        >
                                            <option value="STRAIGHT_LINE">Đường thẳng (Straight Line)</option>
                                            <option value="DECLINING_BALANCE">Số dư giảm dần (Declining Balance)</option>
                                            <option value="UNITS_OF_PRODUCTION">Sản lượng (Units of Production)</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-400 mb-2">{t('settings_cfg_fiscal_year')}</label>
                                        <select 
                                            className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-slate-200 outline-none"
                                            value={depreciationConfig.fiscalYearStartMonth}
                                            onChange={(e) => setDepreciationConfig({...depreciationConfig, fiscalYearStartMonth: Number(e.target.value)})}
                                        >
                                            {Array.from({length: 12}, (_, i) => i + 1).map(m => (
                                                <option key={m} value={m}>Tháng {m}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-400 mb-2">{t('settings_cfg_currency')}</label>
                                        <div className="flex items-center bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-3">
                                            <DollarSign size={18} className="text-emerald-500 mr-3"/>
                                            <select 
                                                className="w-full bg-transparent text-slate-900 dark:text-slate-200 outline-none"
                                                value={depreciationConfig.currencyUnit}
                                                onChange={(e) => setDepreciationConfig({...depreciationConfig, currencyUnit: e.target.value as any})}
                                            >
                                                <option value="VND">VND (Việt Nam Đồng)</option>
                                                <option value="USD">USD (Đô la Mỹ)</option>
                                            </select>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center">
                                        <label className="flex items-center gap-3 cursor-pointer group">
                                            <div className="relative">
                                                <input 
                                                    type="checkbox" 
                                                    className="sr-only peer"
                                                    checked={depreciationConfig.autoCalculate}
                                                    onChange={(e) => setDepreciationConfig({...depreciationConfig, autoCalculate: e.target.checked})}
                                                />
                                                <div className="w-11 h-6 bg-slate-300 dark:bg-slate-700 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                            </div>
                                            <span className="text-sm font-medium text-slate-700 dark:text-slate-300 group-hover:text-blue-600 dark:group-hover:text-white transition-colors">
                                                {t('settings_cfg_auto_calc')}
                                            </span>
                                        </label>
                                    </div>
                                </div>
                                <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700 flex justify-end">
                                    <button 
                                        onClick={handleSaveConfig}
                                        className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-900/20 flex items-center gap-2 transition-transform active:scale-95 w-full md:w-auto justify-center"
                                    >
                                        <Save size={20} /> {t('settings_btn_save_config')}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>

        {/* --- MODAL FORM --- */}
        {isModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in">
                <div className={`bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full ${activeTab === 'roles' || activeTab === 'approval' ? 'max-w-2xl' : 'max-w-lg'} border border-slate-200 dark:border-slate-700 flex flex-col max-h-[90vh]`}>
                    <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50 rounded-t-2xl">
                        <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                            {editingId ? t('settings_modal_update') : t('settings_modal_add')}
                        </h3>
                        <button type="button" onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors">
                            <X size={24} />
                        </button>
                    </div>
                    
                    <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-5 custom-scrollbar">
                        {/* Dynamic Fields based on activeTab */}
                        {activeTab === 'types' && (
                            <>
                                <Input label={t('settings_lbl_name')} required value={formData.name} onChange={(v: string) => setFormData({...formData, name: v})} placeholder="Ví dụ: Laptop, Máy in..." />
                                <Input label={t('settings_lbl_code')} required value={formData.code} onChange={(v: string) => setFormData({...formData, code: v.toUpperCase()})} placeholder="VD: LT, PR..." />
                                <Input label={t('settings_lbl_desc')} value={formData.description} onChange={(v: string) => setFormData({...formData, description: v})} textarea />
                            </>
                        )}

                        {activeTab === 'categories' && (
                            <>
                                <Input label={t('settings_lbl_name')} required value={formData.name} onChange={(v: string) => setFormData({...formData, name: v})} />
                                <Input label={t('settings_lbl_desc')} value={formData.description} onChange={(v: string) => setFormData({...formData, description: v})} textarea />
                            </>
                        )}

                        {activeTab === 'branches' && (
                            <>
                                <Input label={t('settings_lbl_name')} required value={formData.name} onChange={(v: string) => setFormData({...formData, name: v})} />
                                <Input label={t('settings_lbl_code')} required value={formData.code} onChange={(v: string) => setFormData({...formData, code: v.toUpperCase()})} />
                                <Input label={t('settings_lbl_address')} required value={formData.address} onChange={(v: string) => setFormData({...formData, address: v})} icon={<Map size={16}/>} />
                                <Input label={t('settings_lbl_manager')} value={formData.manager} onChange={(v: string) => setFormData({...formData, manager: v})} icon={<Users size={16}/>} />
                            </>
                        )}

                        {activeTab === 'departments' && (
                            <>
                                <Input label={t('settings_lbl_name')} required value={formData.name} onChange={(v: string) => setFormData({...formData, name: v})} />
                                <Input label={t('settings_lbl_code')} required value={formData.code} onChange={(v: string) => setFormData({...formData, code: v.toUpperCase()})} />
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">{t('settings_lbl_branch')} <span className="text-red-500">*</span></label>
                                    <select 
                                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2.5 text-slate-900 dark:text-slate-100 focus:border-blue-500 outline-none"
                                        value={formData.branchId || ''}
                                        onChange={e => setFormData({...formData, branchId: e.target.value})}
                                        required
                                    >
                                        <option value="">-- {t('settings_lbl_branch')} --</option>
                                        {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                                    </select>
                                </div>
                                <Input label={t('settings_lbl_manager')} value={formData.manager} onChange={(v: string) => setFormData({...formData, manager: v})} />
                                <Input label={t('settings_lbl_location')} value={formData.location} onChange={(v: string) => setFormData({...formData, location: v})} />
                            </>
                        )}

                        {activeTab === 'suppliers' && (
                            <>
                                <Input label={t('settings_lbl_name')} required value={formData.name} onChange={(v: string) => setFormData({...formData, name: v})} />
                                <div className="grid grid-cols-2 gap-4">
                                    <Input label={t('settings_lbl_contact')} value={formData.contact} onChange={(v: string) => setFormData({...formData, contact: v})} icon={<Users size={16}/>} />
                                    <Input label={t('settings_lbl_phone')} value={formData.phone} onChange={(v: string) => setFormData({...formData, phone: v})} icon={<Phone size={16}/>} />
                                </div>
                                <Input label={t('settings_lbl_address')} value={formData.address} onChange={(v: string) => setFormData({...formData, address: v})} icon={<Map size={16}/>} />
                            </>
                        )}

                        {activeTab === 'users' && (
                            <>
                                <Input label={t('settings_lbl_fullname')} required value={formData.name} onChange={(v: string) => setFormData({...formData, name: v})} />
                                <Input label={t('settings_lbl_username')} required value={formData.username} onChange={(v: string) => setFormData({...formData, username: v})} />
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">{t('settings_lbl_role')} <span className="text-red-500">*</span></label>
                                    <select 
                                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2.5 text-slate-900 dark:text-slate-100 focus:border-blue-500 outline-none"
                                        value={formData.role || 'User'}
                                        onChange={e => setFormData({...formData, role: e.target.value})}
                                        required
                                    >
                                        {roles.map(r => <option key={r.code} value={r.name}>{r.name}</option>)}
                                    </select>
                                </div>
                                <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700 mt-2">
                                     <div className="flex items-center gap-2 mb-3">
                                        <Key size={16} className="text-yellow-500"/>
                                        <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{t('settings_lbl_security')}</span>
                                     </div>
                                     <Input 
                                        label={editingId ? t('settings_lbl_password') + " (Mới)" : t('settings_lbl_password')} 
                                        type="password" 
                                        required={!editingId}
                                        value={formData.password} 
                                        onChange={(v: string) => setFormData({...formData, password: v})} 
                                     />
                                </div>
                            </>
                        )}

                        {activeTab === 'roles' && (
                            <>
                                <div className="grid grid-cols-2 gap-4">
                                    <Input label={t('settings_lbl_name')} required value={formData.name} onChange={(v: string) => setFormData({...formData, name: v})} />
                                    <Input label={t('settings_lbl_code')} required value={formData.code} onChange={(v: string) => setFormData({...formData, code: v.toUpperCase()})} />
                                </div>
                                <Input label={t('settings_lbl_desc')} value={formData.description} onChange={(v: string) => setFormData({...formData, description: v})} />
                                
                                <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">{t('settings_lbl_permissions')}</label>
                                    <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700 max-h-60 overflow-y-auto custom-scrollbar">
                                        {Object.entries(SYSTEM_PERMISSIONS.reduce((acc, perm) => {
                                            (acc[perm.group] = acc[perm.group] || []).push(perm);
                                            return acc;
                                        }, {} as Record<string, typeof SYSTEM_PERMISSIONS>)).map(([group, perms]) => (
                                            <div key={group} className="mb-5 last:mb-0">
                                                <h5 className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase mb-3 flex items-center gap-2">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span> {group}
                                                </h5>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-2">
                                                    {perms.map(perm => (
                                                        <label key={perm.id} className="flex items-center gap-3 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 p-2 rounded-lg transition-colors group">
                                                            <div className="relative flex items-center">
                                                                <input 
                                                                    type="checkbox" 
                                                                    className="peer sr-only"
                                                                    checked={rolePermissions.includes(perm.id)} 
                                                                    onChange={() => togglePermission(perm.id)}
                                                                />
                                                                <div className="w-5 h-5 border-2 border-slate-400 dark:border-slate-600 rounded bg-white dark:bg-slate-800 peer-checked:bg-blue-600 peer-checked:border-blue-600 transition-colors"></div>
                                                                <svg className="absolute w-3.5 h-3.5 text-white left-1 top-1 opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none" viewBox="0 0 17 12" fill="none" stroke="currentColor" strokeWidth="3"><path d="M1 5.917L5.724 10.5L15 1.5"/></svg>
                                                            </div>
                                                            <span className="text-sm text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-200 select-none">{perm.label}</span>
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </>
                        )}

                        {activeTab === 'approval' && (
                            <>
                                <Input label={t('settings_lbl_name')} required value={formData.name} onChange={(v: string) => setFormData({...formData, name: v})} />
                                <Input label={t('settings_lbl_desc')} value={formData.description} onChange={(v: string) => setFormData({...formData, description: v})} />
                                
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">{t('settings_lbl_req_type')}</label>
                                        <select 
                                            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2.5 text-slate-900 dark:text-slate-100 focus:border-blue-500 outline-none"
                                            value={formData.type || 'ALL'}
                                            onChange={e => setFormData({...formData, type: e.target.value})}
                                        >
                                            <option value="ALL">{t('req_filter_all')}</option>
                                            {Object.values(RequestType).map(t => <option key={t} value={t}>{t}</option>)}
                                        </select>
                                    </div>
                                    <Input label={t('settings_lbl_min_amount')} value={formData.minAmount} onChange={(v: string) => setFormData({...formData, minAmount: Number(v)})} type="number" />
                                    <Input label={t('settings_lbl_max_amount')} value={formData.maxAmount} onChange={(v: string) => setFormData({...formData, maxAmount: Number(v)})} type="number" />
                                </div>

                                <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                                     <div className="flex justify-between items-center mb-4">
                                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">{t('settings_lbl_steps')}</label>
                                        <button type="button" onClick={addWorkflowStep} className="text-xs bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-white px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors"><Plus size={14}/> {t('settings_btn_add_step')}</button>
                                     </div>
                                     <div className="space-y-3">
                                         {workflowSteps.map((step, idx) => (
                                             <div key={step.id} className="flex flex-col gap-3 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-700 relative group">
                                                 <div className="flex justify-between items-center">
                                                    <div className="flex items-center gap-3">
                                                        <span className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold text-white shadow-sm">{idx + 1}</span>
                                                        <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{t('settings_step')} {idx + 1}</span>
                                                    </div>
                                                    <button type="button" onClick={() => removeWorkflowStep(idx)} className="text-slate-400 hover:text-red-500 p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded transition-colors"><Trash2 size={16}/></button>
                                                 </div>
                                                 <div className="grid grid-cols-2 gap-3">
                                                    <select 
                                                        className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-slate-200 outline-none focus:border-blue-500"
                                                        value={step.type}
                                                        onChange={e => updateWorkflowStep(idx, 'type', e.target.value)}
                                                    >
                                                        <option value="ROLE">{t('settings_step_role')}</option>
                                                        <option value="USER">{t('settings_step_user')}</option>
                                                    </select>
                                                    {step.type === 'ROLE' ? (
                                                        <select 
                                                            className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-slate-200 outline-none focus:border-blue-500"
                                                            value={step.value}
                                                            onChange={e => updateWorkflowStep(idx, 'value', e.target.value)}
                                                        >
                                                            {roles.map(r => <option key={r.name} value={r.name}>{r.name}</option>)}
                                                        </select>
                                                    ) : (
                                                        <select 
                                                            className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-slate-200 outline-none focus:border-blue-500"
                                                            value={step.value}
                                                            onChange={e => updateWorkflowStep(idx, 'value', e.target.value)}
                                                        >
                                                            {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
                                                        </select>
                                                    )}
                                                 </div>
                                                 <label className="flex items-center gap-2 cursor-pointer">
                                                     <input 
                                                        type="checkbox" 
                                                        className="rounded bg-slate-200 dark:bg-slate-700 border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-0 w-4 h-4"
                                                        checked={step.notifyViaEmail} 
                                                        onChange={(e) => updateWorkflowStep(idx, 'notifyViaEmail', e.target.checked)} 
                                                     />
                                                     <span className="text-xs text-slate-600 dark:text-slate-400">{t('settings_step_notify')}</span>
                                                 </label>
                                             </div>
                                         ))}
                                         {workflowSteps.length === 0 && <div className="text-sm text-slate-500 text-center py-4 bg-slate-50 dark:bg-slate-900/30 rounded-lg border border-dashed border-slate-300 dark:border-slate-700">{t('no_data')}</div>}
                                     </div>
                                </div>
                            </>
                        )}
                    </form>

                    <div className="p-5 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 rounded-b-2xl flex justify-end gap-3">
                        <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl font-medium transition-colors">{t('cancel')}</button>
                        <button type="submit" onClick={handleSave} className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-900/20 flex items-center gap-2 transition-transform active:scale-95">
                            <Save size={18} /> {t('save')}
                        </button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

// --- REUSABLE COMPONENTS ---

const SettingsTable = ({ columns, data, searchTerm, renderRow, onEdit, onDelete, t }: any) => {
    // Filter Data
    const filteredData = data.filter((item: any) => {
        if (!searchTerm) return true;
        return Object.values(item).some(val => 
            String(val).toLowerCase().includes(searchTerm.toLowerCase())
        );
    });

    return (
        <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 dark:bg-slate-900/80 sticky top-0 z-10 backdrop-blur-sm text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-bold border-b border-slate-200 dark:border-slate-700">
                <tr>
                    {columns.map((col: string, idx: number) => (
                        <th key={idx} className="p-4 whitespace-nowrap">{col}</th>
                    ))}
                    <th className="p-4 text-right whitespace-nowrap">{t('action')}</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700/50">
                {filteredData.length > 0 ? filteredData.map((item: any) => (
                    <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors group">
                        {renderRow(item)}
                        <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-2 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => onEdit(item)} className="p-2 text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors" title={t('edit')}><Edit size={16}/></button>
                                <button onClick={() => onDelete(item.id)} className="p-2 text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors" title={t('delete')}><Trash2 size={16}/></button>
                            </div>
                        </td>
                    </tr>
                )) : (
                    <tr>
                        <td colSpan={columns.length + 1} className="p-8 text-center text-slate-500 italic">
                            {t('no_data')}
                        </td>
                    </tr>
                )}
            </tbody>
        </table>
    );
}

const Input = ({ label, value, onChange, required, textarea, type = "text", icon, placeholder }: any) => (
    <div>
        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">{label} {required && <span className="text-red-500">*</span>}</label>
        <div className="relative">
            {icon && <div className="absolute left-3 top-3 text-slate-400 dark:text-slate-500">{icon}</div>}
            {textarea ? (
                <textarea 
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2.5 text-slate-900 dark:text-slate-100 focus:border-blue-500 outline-none transition-all placeholder-slate-400 dark:placeholder-slate-600"
                    rows={3}
                    value={value || ''}
                    onChange={e => onChange(e.target.value)}
                    placeholder={placeholder}
                />
            ) : (
                <input 
                    type={type}
                    className={`w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg py-2.5 text-slate-900 dark:text-slate-100 focus:border-blue-500 outline-none transition-all placeholder-slate-400 dark:placeholder-slate-600 ${icon ? 'pl-10 pr-4' : 'px-4'}`}
                    value={value || ''}
                    onChange={e => onChange(e.target.value)}
                    required={required}
                    placeholder={placeholder}
                />
            )}
        </div>
    </div>
);

export default Settings;
