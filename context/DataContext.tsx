
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { 
  Asset, AssetType, AssetCategory, Branch, Department, Supplier, 
  DepreciationConfig, RequestTicket, InventorySession, ApprovalWorkflow, User, MaintenanceRecord, Role
} from '../types';
import { translations } from '../services/translations';
import { api } from '../services/api';
import { 
  MOCK_ASSETS, MOCK_ASSET_TYPES, MOCK_ASSET_CATEGORIES, MOCK_BRANCHES, 
  MOCK_DEPARTMENTS, MOCK_SUPPLIERS, MOCK_REQUESTS, MOCK_INVENTORY, 
  MOCK_APPROVAL_WORKFLOWS, MOCK_MAINTENANCE_RECORDS, MOCK_USERS, MOCK_ROLES 
} from '../services/mockData';

type Language = 'vi' | 'en';
type Theme = 'light' | 'dark';

interface DataContextType {
  currentUser: User | null;
  login: (username: string, pass: string) => Promise<boolean>;
  logout: () => Promise<void>;
  hasPermission: (permissionCode: string) => boolean;
  
  // App State
  isDemoMode: boolean;

  // Language & Translation
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;

  // Theme
  theme: Theme;
  toggleTheme: () => void;

  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  createUser: (user: any) => Promise<boolean>;
  updateUser: (user: any) => Promise<boolean>;
  deleteUser: (id: string) => Promise<boolean>;

  roles: Role[];
  setRoles: React.Dispatch<React.SetStateAction<Role[]>>;
  createRole: (role: any) => Promise<boolean>;
  updateRole: (role: any) => Promise<boolean>;
  deleteRole: (id: string) => Promise<boolean>;

  assets: Asset[];
  setAssets: React.Dispatch<React.SetStateAction<Asset[]>>;
  createAsset: (asset: Asset) => Promise<boolean>;
  updateAsset: (asset: Asset) => Promise<boolean>;
  deleteAsset: (id: string) => Promise<boolean>;
  
  assetTypes: AssetType[];
  setAssetTypes: React.Dispatch<React.SetStateAction<AssetType[]>>;
  createAssetType: (item: any) => Promise<boolean>;
  updateAssetType: (item: any) => Promise<boolean>;
  deleteAssetType: (id: string) => Promise<boolean>;
  
  assetCategories: AssetCategory[];
  setAssetCategories: React.Dispatch<React.SetStateAction<AssetCategory[]>>;
  createAssetCategory: (item: any) => Promise<boolean>;
  updateAssetCategory: (item: any) => Promise<boolean>;
  deleteAssetCategory: (id: string) => Promise<boolean>;
  
  branches: Branch[];
  setBranches: React.Dispatch<React.SetStateAction<Branch[]>>;
  createBranch: (item: any) => Promise<boolean>;
  updateBranch: (item: any) => Promise<boolean>;
  deleteBranch: (id: string) => Promise<boolean>;
  
  departments: Department[];
  setDepartments: React.Dispatch<React.SetStateAction<Department[]>>;
  createDepartment: (item: any) => Promise<boolean>;
  updateDepartment: (item: any) => Promise<boolean>;
  deleteDepartment: (id: string) => Promise<boolean>;
  
  suppliers: Supplier[];
  setSuppliers: React.Dispatch<React.SetStateAction<Supplier[]>>;
  createSupplier: (item: any) => Promise<boolean>;
  updateSupplier: (item: any) => Promise<boolean>;
  deleteSupplier: (id: string) => Promise<boolean>;
  
  depreciationConfig: DepreciationConfig;
  setDepreciationConfig: React.Dispatch<React.SetStateAction<DepreciationConfig>>;
  
  requests: RequestTicket[];
  setRequests: React.Dispatch<React.SetStateAction<RequestTicket[]>>;
  createRequest: (req: RequestTicket) => Promise<boolean>;
  updateRequest: (req: RequestTicket) => Promise<boolean>;
  
  inventorySessions: InventorySession[];
  setInventorySessions: React.Dispatch<React.SetStateAction<InventorySession[]>>;
  createInventorySession: (session: InventorySession) => Promise<boolean>;
  updateInventorySession: (session: InventorySession) => Promise<boolean>;

  approvalWorkflows: ApprovalWorkflow[];
  setApprovalWorkflows: React.Dispatch<React.SetStateAction<ApprovalWorkflow[]>>;
  createWorkflow: (wf: ApprovalWorkflow) => Promise<boolean>;
  updateWorkflow: (wf: ApprovalWorkflow) => Promise<boolean>;
  deleteWorkflow: (id: string) => Promise<boolean>;

  maintenanceRecords: MaintenanceRecord[];
  setMaintenanceRecords: React.Dispatch<React.SetStateAction<MaintenanceRecord[]>>;
  createMaintenanceRecord: (rec: MaintenanceRecord) => Promise<boolean>;
  updateMaintenanceRecord: (rec: MaintenanceRecord) => Promise<boolean>;

  // Sidebar State
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [language, setLanguage] = useState<Language>('vi');
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('theme') as Theme) || 'dark');

  // Core Data States
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [assetTypes, setAssetTypes] = useState<AssetType[]>([]);
  const [assetCategories, setAssetCategories] = useState<AssetCategory[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [requests, setRequests] = useState<RequestTicket[]>([]);
  const [inventorySessions, setInventorySessions] = useState<InventorySession[]>([]);
  const [approvalWorkflows, setApprovalWorkflows] = useState<ApprovalWorkflow[]>([]);
  const [maintenanceRecords, setMaintenanceRecords] = useState<MaintenanceRecord[]>([]);
  const [depreciationConfig, setDepreciationConfig] = useState<DepreciationConfig>({
    defaultMethod: 'STRAIGHT_LINE',
    fiscalYearStartMonth: 1,
    autoCalculate: true,
    currencyUnit: 'VND'
  });

  const toggleSidebar = () => setIsSidebarOpen(prev => !prev);
  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  const t = (key: string): string => (translations[language] as any)[key] || key;

  // 1. Initial Load from Backend API
  const fetchAllData = async () => {
    try {
      const response = await api.getInitialData();
      if (response.success && response.data) {
        const { data } = response;
        setAssets(data.assets);
        setAssetTypes(data.assetTypes);
        setAssetCategories(data.assetCategories);
        setBranches(data.branches);
        setDepartments(data.departments);
        setSuppliers(data.suppliers);
        setRequests(data.requests);
        setInventorySessions(data.inventorySessions);
        setApprovalWorkflows(data.approvalWorkflows);
        setMaintenanceRecords(data.maintenanceRecords);
        setUsers(data.users);
        setRoles(data.roles);
        setIsDemoMode(false);
      } else {
        throw new Error("Failed to fetch from API");
      }
    } catch (err) {
      console.warn("Backend API unavailable, falling back to MOCK DATA", err);
      // Fallback to mock data if API fails
      setAssets(MOCK_ASSETS);
      setAssetTypes(MOCK_ASSET_TYPES);
      setAssetCategories(MOCK_ASSET_CATEGORIES);
      setBranches(MOCK_BRANCHES);
      setDepartments(MOCK_DEPARTMENTS);
      setSuppliers(MOCK_SUPPLIERS);
      setRequests(MOCK_REQUESTS);
      setInventorySessions(MOCK_INVENTORY);
      setApprovalWorkflows(MOCK_APPROVAL_WORKFLOWS);
      setMaintenanceRecords(MOCK_MAINTENANCE_RECORDS);
      setUsers(MOCK_USERS);
      setRoles(MOCK_ROLES);
      setIsDemoMode(true);
    }
  };

  useEffect(() => {
    fetchAllData();
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      try {
        setCurrentUser(JSON.parse(storedUser));
      } catch (e) {
        localStorage.removeItem('currentUser');
      }
    }
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    theme === 'dark' ? root.classList.add('dark') : root.classList.remove('dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  // 2. Authentication Logic
  const login = async (username: string, pass: string): Promise<boolean> => {
    try {
      const res = await api.login(username, pass);
      if (res.success && res.user) {
        // IMPORTANT: Ensure we fetch permissions for this user's role
        setCurrentUser(res.user);
        localStorage.setItem('currentUser', JSON.stringify(res.user));
        return true;
      }
    } catch (e) {
      console.error("API Login failed", e);
    }

    // Local Fallback if API is down
    const matchedUser = users.find(u => u.username.toLowerCase() === username.trim().toLowerCase() && u.password === pass.trim());
    if (matchedUser) {
      setCurrentUser(matchedUser);
      localStorage.setItem('currentUser', JSON.stringify(matchedUser));
      return true;
    }
    return false;
  };

  const logout = async () => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
  };

  const hasPermission = (permissionCode: string): boolean => {
    if (!currentUser) return false;
    if (currentUser.role === 'Admin' || currentUser.role === 'ADMIN') return true;
    const userRole = roles.find(r => r.name === currentUser.role || r.code === currentUser.role);
    return userRole?.permissions?.includes(permissionCode) || false;
  };

  // 3. CRUD Operations with API Synchronization
  const handleApiRequest = async (apiCall: Promise<any>, onSuccess: () => void) => {
    try {
      const res = await apiCall;
      if (res.success) {
        onSuccess();
        return true;
      }
    } catch (e) {
      console.error("API Error", e);
    }
    // If not in demo mode and API fails, return false. 
    // In demo mode, we still allow local state update for UI experience.
    if (isDemoMode) {
      onSuccess();
      return true;
    }
    return false;
  };

  // Assets
  const createAsset = async (asset: Asset) => 
    handleApiRequest(api.assets.create(asset), () => setAssets(p => [asset, ...p]));
  
  const updateAsset = async (asset: Asset) => 
    handleApiRequest(api.assets.update(asset.id, asset), () => setAssets(p => p.map(a => a.id === asset.id ? asset : a)));
  
  const deleteAsset = async (id: string) => 
    handleApiRequest(api.assets.delete(id), () => setAssets(p => p.filter(a => a.id !== id)));

  // Requests
  const createRequest = async (req: RequestTicket) => 
    handleApiRequest(api.requests.create(req), () => setRequests(p => [req, ...p]));
  
  const updateRequest = async (req: RequestTicket) => 
    handleApiRequest(api.requests.update(req.id, req), () => setRequests(p => p.map(r => r.id === req.id ? req : r)));

  // Maintenance
  const createMaintenanceRecord = async (rec: MaintenanceRecord) => 
    handleApiRequest(api.maintenance.create(rec), () => setMaintenanceRecords(p => [rec, ...p]));
  
  const updateMaintenanceRecord = async (rec: MaintenanceRecord) => 
    handleApiRequest(api.maintenance.update(rec.id, rec), () => setMaintenanceRecords(p => p.map(r => r.id === rec.id ? rec : r)));

  // Inventory
  const createInventorySession = async (session: InventorySession) => 
    handleApiRequest(api.inventory.create(session), () => setInventorySessions(p => [session, ...p]));
  
  const updateInventorySession = async (session: InventorySession) => 
    handleApiRequest(api.inventory.update(session.id, session), () => setInventorySessions(p => p.map(s => s.id === session.id ? session : s)));

  // Settings: User & Role
  const createUser = async (user: any) => handleApiRequest(api.users.create(user), () => setUsers(p => [user, ...p]));
  const updateUser = async (user: any) => handleApiRequest(api.users.update(user.id, user), () => {
    setUsers(p => p.map(u => u.id === user.id ? user : u));
    if (currentUser?.id === user.id) {
        const updated = { ...currentUser, ...user };
        setCurrentUser(updated);
        localStorage.setItem('currentUser', JSON.stringify(updated));
    }
  });
  const deleteUser = async (id: string) => handleApiRequest(api.users.delete(id), () => setUsers(p => p.filter(u => u.id !== id)));

  const createRole = async (role: any) => handleApiRequest(api.roles.create(role), () => setRoles(p => [role, ...p]));
  const updateRole = async (role: any) => handleApiRequest(api.roles.update(role.id, role), () => setRoles(p => p.map(r => r.id === role.id ? role : r)));
  const deleteRole = async (id: string) => handleApiRequest(api.roles.delete(id), () => setRoles(p => p.filter(r => r.id !== id)));

  // Settings: Catalogs
  const createBranch = async (item: any) => handleApiRequest(api.branches.create(item), () => setBranches(p => [item, ...p]));
  const updateBranch = async (item: any) => handleApiRequest(api.branches.update(item.id, item), () => setBranches(p => p.map(x => x.id === item.id ? item : x)));
  const deleteBranch = async (id: string) => handleApiRequest(api.branches.delete(id), () => setBranches(p => p.filter(x => x.id !== id)));

  const createDepartment = async (item: any) => handleApiRequest(api.departments.create(item), () => setDepartments(p => [item, ...p]));
  const updateDepartment = async (item: any) => handleApiRequest(api.departments.update(item.id, item), () => setDepartments(p => p.map(x => x.id === item.id ? item : x)));
  const deleteDepartment = async (id: string) => handleApiRequest(api.departments.delete(id), () => setDepartments(p => p.filter(x => x.id !== id)));

  const createSupplier = async (item: any) => handleApiRequest(api.suppliers.create(item), () => setSuppliers(p => [item, ...p]));
  const updateSupplier = async (item: any) => handleApiRequest(api.suppliers.update(item.id, item), () => setSuppliers(p => p.map(x => x.id === item.id ? item : x)));
  const deleteSupplier = async (id: string) => handleApiRequest(api.suppliers.delete(id), () => setSuppliers(p => p.filter(x => x.id !== id)));

  const createAssetType = async (item: any) => handleApiRequest(api.assetTypes.create(item), () => setAssetTypes(p => [item, ...p]));
  const updateAssetType = async (item: any) => handleApiRequest(api.assetTypes.update(item.id, item), () => setAssetTypes(p => p.map(x => x.id === item.id ? item : x)));
  const deleteAssetType = async (id: string) => handleApiRequest(api.assetTypes.delete(id), () => setAssetTypes(p => p.filter(x => x.id !== id)));

  const createAssetCategory = async (item: any) => handleApiRequest(api.assetCategories.create(item), () => setAssetCategories(p => [item, ...p]));
  const updateAssetCategory = async (item: any) => handleApiRequest(api.assetCategories.update(item.id, item), () => setAssetCategories(p => p.map(x => x.id === item.id ? item : x)));
  const deleteAssetCategory = async (id: string) => handleApiRequest(api.assetCategories.delete(id), () => setAssetCategories(p => p.filter(x => x.id !== id)));

  const createWorkflow = async (item: any) => handleApiRequest(api.workflows.create(item), () => setApprovalWorkflows(p => [item, ...p]));
  const updateWorkflow = async (item: any) => handleApiRequest(api.workflows.update(item.id, item), () => setApprovalWorkflows(p => p.map(x => x.id === item.id ? item : x)));
  const deleteWorkflow = async (id: string) => handleApiRequest(api.workflows.delete(id), () => setApprovalWorkflows(p => p.filter(x => x.id !== id)));

  return (
    <DataContext.Provider value={{
      currentUser, login, logout, hasPermission,
      isDemoMode,
      language, setLanguage, t,
      theme, toggleTheme,
      
      users, setUsers, createUser, updateUser, deleteUser,
      roles, setRoles, createRole, updateRole, deleteRole,
      
      assets, setAssets, createAsset, updateAsset, deleteAsset,
      assetTypes, setAssetTypes, createAssetType, updateAssetType, deleteAssetType,
      assetCategories, setAssetCategories, createAssetCategory, updateAssetCategory, deleteAssetCategory,
      
      branches, setBranches, createBranch, updateBranch, deleteBranch,
      departments, setDepartments, createDepartment, updateDepartment, deleteDepartment,
      suppliers, setSuppliers, createSupplier, updateSupplier, deleteSupplier,
      
      depreciationConfig, setDepreciationConfig,
      
      requests, setRequests, createRequest, updateRequest,
      inventorySessions, setInventorySessions, createInventorySession, updateInventorySession,
      
      approvalWorkflows, setApprovalWorkflows, createWorkflow, updateWorkflow, deleteWorkflow,
      maintenanceRecords, setMaintenanceRecords, createMaintenanceRecord, updateMaintenanceRecord,
      
      isSidebarOpen, toggleSidebar
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
