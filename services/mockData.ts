
import { Asset, AssetStatus, RequestTicket, RequestType, RequestStatus, InventorySession, AssetType, Department, Supplier, AssetCategory, DepreciationConfig, AuditStatus, Branch, ApprovalWorkflow, User, MaintenanceRecord, AssetDocument, AssetHistory, Role } from '../types';

export const MOCK_BRANCHES: Branch[] = [
  { id: 'b1', name: 'Trụ sở chính Hà Nội', code: 'HQ-HN', address: 'Tòa nhà Keangnam, Hà Nội', manager: 'Nguyễn Văn Giám Đốc' },
  { id: 'b2', name: 'Chi nhánh TP.HCM', code: 'BR-HCM', address: 'Quận 1, TP.HCM', manager: 'Lê Thị Quản Lý' },
  { id: 'b3', name: 'Chi nhánh Đà Nẵng', code: 'BR-DN', address: 'Hải Châu, Đà Nẵng', manager: 'Trần Văn Trưởng' },
  { id: 'b4', name: 'Nhà máy Bắc Ninh', code: 'FAC-BN', address: 'KCN VSIP, Bắc Ninh', manager: 'Phạm Kỹ Thuật' }
];

export const MOCK_ASSET_TYPES: AssetType[] = [
  { id: '1', name: 'Laptop', code: 'LT', description: 'Máy tính xách tay cho nhân viên' },
  { id: '2', name: 'Máy in', code: 'PR', description: 'Máy in, photocopy văn phòng' },
  { id: '3', name: 'Bàn ghế', code: 'FU', description: 'Bàn ghế làm việc, tủ hồ sơ' },
  { id: '4', name: 'Xe nâng', code: 'FL', description: 'Xe nâng hàng trong kho' },
  { id: '5', name: 'Máy chủ', code: 'SV', description: 'Hệ thống server, tủ rack' },
  { id: '6', name: 'Máy chiếu', code: 'PJ', description: 'Máy chiếu phòng họp' },
  { id: '7', name: 'Điều hòa', code: 'AC', description: 'Máy lạnh treo tường/âm trần' }
];

export const MOCK_ASSET_CATEGORIES: AssetCategory[] = [
  { id: 'c1', name: 'Thiết bị CNTT', description: 'Các thiết bị điện tử, máy tính, mạng' },
  { id: 'c2', name: 'Nội thất', description: 'Bàn ghế, tủ kệ, đồ trang trí' },
  { id: 'c3', name: 'Máy móc & Thiết bị', description: 'Máy công nghiệp, xe nâng, máy phát điện' },
  { id: 'c4', name: 'Văn phòng phẩm', description: 'Vật tư tiêu hao, dụng cụ văn phòng' },
  { id: 'c5', name: 'Phương tiện vận tải', description: 'Ô tô, xe máy công ty' }
];

export const MOCK_DEPARTMENTS: Department[] = [
  // Hà Nội (b1)
  { id: 'd1', name: 'Phòng Kỹ thuật', code: 'TECH', branchId: 'b1', manager: 'Nguyễn Văn A', location: 'Tầng 3' },
  { id: 'd2', name: 'Phòng HCNS', code: 'HR', branchId: 'b1', manager: 'Lê Thị B', location: 'Tầng 2' },
  { id: 'd3', name: 'Ban Giám đốc', code: 'BOD', branchId: 'b1', manager: 'Hoàng Văn E', location: 'Tầng 4' },
  { id: 'd9', name: 'Phòng Kế toán', code: 'ACC', branchId: 'b1', manager: 'Trần Văn Tiền', location: 'Tầng 2' },
  
  // TP.HCM (b2)
  { id: 'd4', name: 'Phòng Kinh doanh HCM', code: 'SALE-HCM', branchId: 'b2', manager: 'Phạm Văn Sale', location: 'Tầng 1' },
  { id: 'd5', name: 'Kho HCM', code: 'WH-HCM', branchId: 'b2', manager: 'Trần Văn Kho', location: 'Khu A' },
  { id: 'd10', name: 'Phòng CSKH', code: 'CS-HCM', branchId: 'b2', manager: 'Lê Thị Vui', location: 'Tầng 1' },

  // Đà Nẵng (b3)
  { id: 'd6', name: 'Phòng Marketing ĐN', code: 'MKT-DN', branchId: 'b3', manager: 'Trần C', location: 'Tầng 2' },
  { id: 'd11', name: 'Văn phòng đại diện', code: 'REP-DN', branchId: 'b3', manager: 'Phạm D', location: 'Tầng 3' },

  // Bắc Ninh (b4)
  { id: 'd7', name: 'Xưởng sản xuất', code: 'PROD', branchId: 'b4', manager: 'Kỹ sư Hùng', location: 'Khu xưởng' },
  { id: 'd8', name: 'Kho nguyên liệu', code: 'WH-MAT', branchId: 'b4', manager: 'Thủ kho Tâm', location: 'Khu B' },
  { id: 'd12', name: 'Phòng QA/QC', code: 'QA', branchId: 'b4', manager: 'Nguyễn Kiểm Tra', location: 'Khu Lab' }
];

export const MOCK_SUPPLIERS: Supplier[] = [
  { id: 's1', name: 'FPT Shop', contact: 'Mr. Tuấn', phone: '0901234567', address: 'Hà Nội' },
  { id: 's2', name: 'Hòa Phát Furniture', contact: 'Ms. Lan', phone: '0987654321', address: 'Hưng Yên' },
  { id: 's3', name: 'Toyota Forklift VN', contact: 'Mr. Hùng', phone: '0912345678', address: 'Bình Dương' },
  { id: 's4', name: 'Lê Bảo Minh (Canon)', contact: 'CSKH', phone: '19001234', address: 'TP.HCM' },
  { id: 's5', name: 'Dell Vietnam', contact: 'Sales Team', phone: '1800545455', address: 'TP.HCM' },
  { id: 's6', name: 'Thiên Long', contact: 'Ms. Hoa', phone: '0998877665', address: 'TP.HCM' },
  { id: 's7', name: 'Daikin Vietnam', contact: 'Mr. Lạnh', phone: '18006777', address: 'Hà Nội' }
];

export const MOCK_DEPRECIATION_CONFIG: DepreciationConfig = {
    defaultMethod: 'STRAIGHT_LINE',
    fiscalYearStartMonth: 1,
    autoCalculate: true,
    currencyUnit: 'VND'
};

// --- PERMISSIONS & ROLES ---

export const SYSTEM_PERMISSIONS = [
  // Assets
  { id: 'ASSET_VIEW', label: 'Xem danh sách tài sản', group: 'Tài sản' },
  { id: 'ASSET_CREATE', label: 'Thêm mới tài sản', group: 'Tài sản' },
  { id: 'ASSET_EDIT', label: 'Chỉnh sửa tài sản', group: 'Tài sản' },
  { id: 'ASSET_DELETE', label: 'Xóa tài sản', group: 'Tài sản' },
  { id: 'ASSET_ASSIGN', label: 'Bàn giao / Thu hồi', group: 'Tài sản' },
  
  // Requests
  { id: 'REQ_VIEW', label: 'Xem yêu cầu', group: 'Yêu cầu & Phê duyệt' },
  { id: 'REQ_CREATE', label: 'Tạo yêu cầu mới', group: 'Yêu cầu & Phê duyệt' },
  { id: 'REQ_APPROVE', label: 'Phê duyệt yêu cầu', group: 'Yêu cầu & Phê duyệt' },
  
  // Maintenance
  { id: 'MAINT_VIEW', label: 'Xem bảo trì', group: 'Bảo trì' },
  { id: 'MAINT_CREATE', label: 'Báo hỏng / Lập phiếu', group: 'Bảo trì' },
  { id: 'MAINT_EXECUTE', label: 'Cập nhật tiến độ', group: 'Bảo trì' },
  
  // Audit
  { id: 'AUDIT_VIEW', label: 'Xem đợt kiểm kê', group: 'Kiểm kê' },
  { id: 'AUDIT_MANAGE', label: 'Tạo & Quản lý kiểm kê', group: 'Kiểm kê' },
  
  // System
  { id: 'SYS_SETTINGS', label: 'Cấu hình hệ thống', group: 'Hệ thống' },
  { id: 'SYS_USERS', label: 'Quản lý người dùng & Role', group: 'Hệ thống' }
];

export const MOCK_ROLES: Role[] = [
  {
    id: 'r1',
    name: 'Admin',
    code: 'ADMIN',
    description: 'Quản trị viên hệ thống, toàn quyền truy cập.',
    permissions: SYSTEM_PERMISSIONS.map(p => p.id) // All permissions
  },
  {
    id: 'r2',
    name: 'Manager',
    code: 'MANAGER',
    description: 'Trưởng bộ phận, có quyền phê duyệt và quản lý tài sản trong bộ phận.',
    permissions: ['ASSET_VIEW', 'REQ_VIEW', 'REQ_CREATE', 'REQ_APPROVE', 'MAINT_VIEW', 'MAINT_CREATE', 'AUDIT_VIEW']
  },
  {
    id: 'r3',
    name: 'Accountant',
    code: 'ACC',
    description: 'Kế toán, theo dõi giá trị và khấu hao.',
    permissions: ['ASSET_VIEW', 'ASSET_EDIT', 'REQ_VIEW', 'REQ_APPROVE', 'SYS_SETTINGS']
  },
  {
    id: 'r4',
    name: 'IT_Admin',
    code: 'IT',
    description: 'Quản trị thiết bị CNTT.',
    permissions: ['ASSET_VIEW', 'ASSET_CREATE', 'ASSET_EDIT', 'ASSET_ASSIGN', 'REQ_VIEW', 'MAINT_VIEW', 'MAINT_EXECUTE']
  },
  {
    id: 'r5',
    name: 'Warehouse',
    code: 'WH',
    description: 'Thủ kho, quản lý nhập xuất.',
    permissions: ['ASSET_VIEW', 'ASSET_CREATE', 'ASSET_ASSIGN', 'AUDIT_MANAGE']
  },
  {
    id: 'r6',
    name: 'Director',
    code: 'DIR',
    description: 'Ban Giám đốc, xem báo cáo và phê duyệt cấp cao.',
    permissions: ['ASSET_VIEW', 'REQ_VIEW', 'REQ_APPROVE']
  },
  {
    id: 'r7',
    name: 'User',
    code: 'USER',
    description: 'Nhân viên thông thường.',
    permissions: ['ASSET_VIEW', 'REQ_CREATE', 'MAINT_CREATE']
  }
];

export const STANDARD_ROLES = MOCK_ROLES.map(r => ({ value: r.name, label: r.name })); // Deprecated compatibility helper

export const MOCK_APPROVAL_WORKFLOWS: ApprovalWorkflow[] = [
  {
    id: 'wf1',
    name: 'Quy trình Mua sắm cơ bản',
    description: 'Áp dụng cho đơn hàng dưới 20 triệu',
    type: RequestType.PURCHASE,
    maxAmount: 20000000,
    isActive: true,
    steps: [
      { id: 's1', type: 'ROLE', value: 'Manager', label: 'Trưởng bộ phận', order: 1, notifyViaEmail: true },
      { id: 's2', type: 'ROLE', value: 'Accountant', label: 'Kế toán trưởng', order: 2, notifyViaEmail: true }
    ]
  },
  {
    id: 'wf2',
    name: 'Quy trình Mua sắm Giá trị cao',
    description: 'Áp dụng cho đơn hàng trên 20 triệu',
    type: RequestType.PURCHASE,
    minAmount: 20000001,
    isActive: true,
    steps: [
      { id: 's1', type: 'ROLE', value: 'Manager', label: 'Trưởng bộ phận', order: 1, notifyViaEmail: true },
      { id: 's2', type: 'ROLE', value: 'Accountant', label: 'Kế toán trưởng', order: 2 },
      { id: 's3', type: 'ROLE', value: 'Director', label: 'Ban Giám đốc', order: 3, notifyViaEmail: true }
    ]
  },
  {
    id: 'wf3',
    name: 'Quy trình Thanh lý',
    description: 'Phê duyệt thanh lý tài sản',
    type: RequestType.LIQUIDATION,
    isActive: true,
    steps: [
      { id: 's1', type: 'ROLE', value: 'Manager', label: 'Trưởng bộ phận', order: 1 },
      { id: 's2', type: 'ROLE', value: 'IT_Admin', label: 'IT Manager', order: 2, notifyViaEmail: true },
      { id: 's3', type: 'ROLE', value: 'Director', label: 'Ban Giám đốc', order: 3 }
    ]
  }
];

// --- MOCK USERS ---
export const MOCK_USERS: User[] = [
    { 
        id: 'u1', 
        username: 'admin', 
        name: 'Administrator', 
        role: 'Admin', 
        avatar: 'https://ui-avatars.com/api/?name=Admin&background=0D8ABC&color=fff',
        password: '123456'
    },
    { 
        id: 'u2', 
        username: 'manager', 
        name: 'Nguyễn Văn A', 
        role: 'Manager', 
        avatar: 'https://ui-avatars.com/api/?name=Nguyen+Van+A&background=random',
        password: '123456'
    },
    { 
        id: 'u3', 
        username: 'accountant', 
        name: 'Trần Văn Tiền', 
        role: 'Accountant', 
        avatar: 'https://ui-avatars.com/api/?name=Tran+Van+Tien&background=random',
        password: '123456'
    },
    { 
        id: 'u4', 
        username: 'director', 
        name: 'Hoàng Văn E', 
        role: 'Director', 
        avatar: 'https://ui-avatars.com/api/?name=Hoang+Van+E&background=random',
        password: '123456'
    }
];

// --- GENERATOR FUNCTION ---
const generateMockAssets = (count: number): Asset[] => {
    const assets: Asset[] = [];
    const statuses = [AssetStatus.IN_USE, AssetStatus.IN_USE, AssetStatus.IN_USE, AssetStatus.AVAILABLE, AssetStatus.AVAILABLE, AssetStatus.MAINTENANCE, AssetStatus.BROKEN, AssetStatus.LIQUIDATED];
    const firstNames = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Huỳnh', 'Phan', 'Vũ', 'Đặng', 'Bùi'];
    const lastNames = ['Văn A', 'Thị B', 'Văn C', 'Thị D', 'Văn E', 'Thị F', 'Văn G', 'Thị H'];
    
    for (let i = 0; i < count; i++) {
        // 1. Random Branch
        const branch = MOCK_BRANCHES[Math.floor(Math.random() * MOCK_BRANCHES.length)];
        
        // 2. Filter Depts by Branch
        const branchDepts = MOCK_DEPARTMENTS.filter(d => d.branchId === branch.id);
        const dept = branchDepts.length > 0 
            ? branchDepts[Math.floor(Math.random() * branchDepts.length)].name 
            : 'Kho tạm';

        // 3. Type & Category & Name
        const type = MOCK_ASSET_TYPES[Math.floor(Math.random() * MOCK_ASSET_TYPES.length)];
        let categoryName = 'Thiết bị chung';
        let basePrice = 0;
        
        switch(type.code) {
            case 'LT': 
                categoryName = 'Thiết bị CNTT'; 
                basePrice = 20000000; 
                break;
            case 'PR': 
                categoryName = 'Thiết bị CNTT'; 
                basePrice = 5000000; 
                break;
            case 'FU': 
                categoryName = 'Nội thất'; 
                basePrice = 2000000; 
                break;
            case 'FL': 
                categoryName = 'Máy móc & Thiết bị'; 
                basePrice = 300000000; 
                break;
            case 'SV': 
                categoryName = 'Thiết bị CNTT'; 
                basePrice = 80000000; 
                break;
            case 'AC': 
                categoryName = 'Máy móc & Thiết bị'; 
                basePrice = 15000000; 
                break;
            case 'PJ': 
                categoryName = 'Thiết bị CNTT'; 
                basePrice = 12000000; 
                break;
        }

        const supplier = MOCK_SUPPLIERS[Math.floor(Math.random() * MOCK_SUPPLIERS.length)].name;
        const status = statuses[Math.floor(Math.random() * statuses.length)];
        
        // Random Price with variation
        const price = basePrice + Math.floor(Math.random() * (basePrice * 0.5));
        
        // Random Date (last 4 years)
        const currentYear = new Date().getFullYear();
        const year = currentYear - Math.floor(Math.random() * 4);
        const month = Math.floor(Math.random() * 12) + 1;
        const day = Math.floor(Math.random() * 28) + 1;
        const purchaseDate = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
        
        // Simple depreciation calc
        const ageMonths = (currentYear - year) * 12 + (new Date().getMonth() + 1 - month);
        const depPeriod = 60; // 5 years default
        const currentValue = Math.max(0, price - (price / depPeriod * ageMonths));

        const assetName = `${type.name} ${type.code}-${Math.floor(Math.random() * 1000)}`;
        const code = `AST-${(100 + i).toString().padStart(4, '0')}`;

        // Assignee if In Use
        let assignedTo = undefined;
        let assetDocuments: AssetDocument[] = [];
        let assetHistory: AssetHistory[] = [
            { id: `h-gen-${i}`, date: purchaseDate, action: 'Nhập kho', details: 'Nhập mới', actor: 'System' }
        ];

        if (status === AssetStatus.IN_USE) {
            assignedTo = `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`;
            
            // Auto-generate Handover Document for assets in use
            assetDocuments.push({
                id: `doc-gen-${i}`,
                name: `Biên bản bàn giao - ${assignedTo}`,
                type: 'Contract',
                url: '#', // Mock URL
                uploadDate: purchaseDate
            });

            // Add assignment history
            assetHistory.push({
                id: `h-assign-${i}`,
                date: purchaseDate,
                action: 'Gán tài sản',
                details: `Gán cho ${assignedTo} tại ${dept}`,
                actor: 'System'
            });
        }

        assets.push({
            id: `gen-${i}`,
            code,
            name: assetName,
            type: type.name,
            category: categoryName,
            branch: branch.name,
            serialNumber: `${type.code}${Date.now().toString().slice(-6)}-${i}`,
            image: `https://picsum.photos/seed/${code}/200/200`,
            supplier,
            purchaseDate,
            price,
            currentValue: Math.round(currentValue),
            depreciationPeriodMonths: depPeriod,
            depreciationMethod: 'Đường thẳng',
            location: dept,
            assignedTo,
            status,
            history: assetHistory,
            documents: assetDocuments
        });
    }
    return assets;
};

const MANUAL_ASSETS: Asset[] = [
  {
    id: '1',
    code: 'AST-001',
    name: 'MacBook Pro M2 14"',
    type: 'Laptop',
    category: 'Thiết bị CNTT',
    branch: 'Trụ sở chính Hà Nội',
    serialNumber: 'C02XYZ123',
    image: 'https://picsum.photos/seed/mac/200/200',
    supplier: 'FPT Shop',
    purchaseDate: '2023-01-15',
    price: 45000000,
    currentValue: 35000000,
    depreciationPeriodMonths: 36,
    depreciationMethod: 'Đường thẳng',
    location: 'Phòng Kỹ thuật',
    assignedTo: 'Nguyễn Văn A',
    status: AssetStatus.IN_USE,
    history: [
      { id: 'h1', date: '2023-01-15', action: 'Nhập kho', details: 'Mua mới từ FPT', actor: 'Admin' },
      { id: 'h2', date: '2023-01-20', action: 'Gán', details: 'Gán cho Nguyễn Văn A', actor: 'Trưởng phòng' }
    ],
    documents: [
        { id: 'd1', name: 'Hóa đơn GTGT', type: 'Invoice', url: '#', uploadDate: '2023-01-15' },
        { id: 'd2', name: 'Biên bản bàn giao', type: 'Contract', url: '#', uploadDate: '2023-01-20' }
    ]
  },
  {
    id: '2',
    code: 'AST-002',
    name: 'Ghế công thái học Herman Miller',
    type: 'Bàn ghế',
    category: 'Nội thất',
    branch: 'Trụ sở chính Hà Nội',
    serialNumber: 'HM-999888',
    image: 'https://picsum.photos/seed/chair/200/200',
    supplier: 'Hòa Phát Furniture',
    purchaseDate: '2022-06-10',
    price: 25000000,
    currentValue: 18000000,
    depreciationPeriodMonths: 60,
    depreciationMethod: 'Đường thẳng',
    location: 'Ban Giám đốc',
    assignedTo: 'Lê Thị B',
    status: AssetStatus.IN_USE,
    history: [],
    documents: [
         { id: 'd-chair-1', name: 'Biên bản bàn giao - Lê Thị B', type: 'Contract', url: '#', uploadDate: '2022-06-10' }
    ]
  },
  {
    id: '3',
    code: 'AST-003',
    name: 'Máy in Canon LBP2900',
    type: 'Máy in',
    category: 'Thiết bị CNTT',
    branch: 'Chi nhánh TP.HCM',
    serialNumber: 'CN-112233',
    image: 'https://picsum.photos/seed/printer/200/200',
    supplier: 'Lê Bảo Minh (Canon)',
    purchaseDate: '2021-03-01',
    price: 4000000,
    currentValue: 1500000,
    depreciationPeriodMonths: 48,
    depreciationMethod: 'Theo năm',
    location: 'Kho HCM',
    status: AssetStatus.AVAILABLE,
    history: [
        { id: 'h3', date: '2024-01-10', action: 'Thu hồi', details: 'Thu hồi từ Phòng HCNS', actor: 'Admin' }
    ],
    documents: [
        { id: 'd3', name: 'Hướng dẫn sử dụng', type: 'Manual', url: '#', uploadDate: '2021-03-01' }
    ]
  },
  {
    id: '4',
    code: 'AST-004',
    name: 'Xe nâng Toyota 2.5T',
    type: 'Xe nâng',
    category: 'Máy móc & Thiết bị',
    branch: 'Nhà máy Bắc Ninh',
    serialNumber: 'TYT-445566',
    image: 'https://picsum.photos/seed/truck/200/200',
    supplier: 'Toyota Forklift VN',
    purchaseDate: '2020-11-20',
    price: 500000000,
    currentValue: 200000000,
    depreciationPeriodMonths: 120,
    depreciationMethod: 'Theo giờ hoạt động',
    location: 'Kho nguyên liệu',
    status: AssetStatus.MAINTENANCE,
    history: [],
    documents: [
        { id: 'd4', name: 'Hợp đồng bảo trì', type: 'Contract', url: '#', uploadDate: '2020-11-20' }
    ]
  },
   {
    id: '5',
    code: 'AST-005',
    name: 'Dell XPS 15',
    type: 'Laptop',
    category: 'Thiết bị CNTT',
    branch: 'Chi nhánh Đà Nẵng',
    serialNumber: 'DLL-778899',
    image: 'https://picsum.photos/seed/dell/200/200',
    supplier: 'Dell Vietnam',
    purchaseDate: '2023-05-20',
    price: 55000000,
    currentValue: 48000000,
    depreciationPeriodMonths: 36,
    depreciationMethod: 'Đường thẳng',
    location: 'Phòng Marketing ĐN',
    assignedTo: 'Trần C',
    status: AssetStatus.IN_USE,
    history: [],
    documents: [
         { id: 'd-dell-1', name: 'Biên bản bàn giao - Trần C', type: 'Contract', url: '#', uploadDate: '2023-05-20' }
    ]
  }
];

export const MOCK_ASSETS: Asset[] = [
    ...MANUAL_ASSETS,
    ...generateMockAssets(100)
];

export const MOCK_REQUESTS: RequestTicket[] = [
  {
    id: 'R001',
    type: RequestType.PURCHASE,
    title: 'Mua thêm 5 màn hình Dell U2422',
    description: 'Phục vụ cho team Dev mới onboard tháng sau.',
    requester: 'Phạm Văn D',
    date: '2024-05-20',
    status: RequestStatus.IN_PROGRESS,
    priority: 'Cao',
    costEstimate: 35000000,
    workflowId: 'wf2', // Quy trình giá trị cao
    currentStepIndex: 1, // Đang ở bước 2 (Kế toán)
    approvalLogs: [
        { stepId: 's1', stepName: 'Trưởng bộ phận', approverName: 'Nguyễn Văn A', action: 'APPROVE', date: '2024-05-21 09:00', comment: 'Đồng ý duyệt' }
    ]
  },
  {
    id: 'R002',
    type: RequestType.MAINTENANCE,
    title: 'Sửa chữa xe nâng',
    description: 'Xe nâng AST-004 bị chảy dầu thủy lực.',
    requester: 'Nguyễn Văn E',
    assetId: '4',
    date: '2024-05-22',
    status: RequestStatus.APPROVED,
    priority: 'Cao',
    costEstimate: 5000000,
    workflowId: 'wf1',
    currentStepIndex: 2,
    approvalLogs: [
        { stepId: 's1', stepName: 'Trưởng bộ phận', approverName: 'Nguyễn Văn A', action: 'APPROVE', date: '2024-05-22 10:00' },
        { stepId: 's2', stepName: 'Kế toán trưởng', approverName: 'Trần Văn Tiền', action: 'APPROVE', date: '2024-05-22 14:00' }
    ]
  },
  {
    id: 'R003',
    type: RequestType.LIQUIDATION,
    title: 'Thanh lý bàn ghế cũ kho B',
    description: 'Các bàn ghế đã hỏng chân, không thể sửa chữa.',
    requester: 'Lê Thị F',
    date: '2024-05-15',
    status: RequestStatus.COMPLETED,
    priority: 'Thấp',
    costEstimate: 0,
    workflowId: 'wf3',
    currentStepIndex: 3,
    approvalLogs: []
  }
];

export const MOCK_INVENTORY: InventorySession[] = [
  {
    id: '1',
    code: 'INV-2024-001',
    name: 'Kiểm kê tài sản Q4/2023',
    startDate: '2023-12-25',
    endDate: '2023-12-31',
    location: 'Chi nhánh: Trụ sở chính Hà Nội - PB: Toàn bộ',
    manager: 'Nguyễn Văn A',
    status: AuditStatus.LOCKED,
    note: 'Đã hoàn tất và chốt sổ.',
    stats: {
        total: 150,
        counted: 148,
        mismatch: 2
    },
    assignments: [
        { id: 'a1', assignee: 'Trần Văn B', area: 'Phòng Kỹ thuật', status: 'Đã xong' },
        { id: 'a2', assignee: 'Lê Thị C', area: 'Kho Tổng', status: 'Đã xong' }
    ],
    records: [
        { id: 'r1', assetId: '1', assetCode: 'AST-001', assetName: 'MacBook Pro M2 14"', systemLocation: 'Phòng Kỹ thuật', scannedLocation: 'Phòng Kỹ thuật', status: 'MATCH', scannedBy: 'Trần Văn B', scannedAt: '2023-12-26 09:30' },
        { id: 'r2', assetId: '2', assetCode: 'AST-002', assetName: 'Ghế Herman Miller', systemLocation: 'Ban Giám đốc', scannedLocation: 'Ban Giám đốc', status: 'MATCH', scannedBy: 'Trần Văn B', scannedAt: '2023-12-26 10:15' },
        { id: 'r3', assetId: '4', assetCode: 'AST-004', assetName: 'Xe nâng Toyota', systemLocation: 'Kho Tổng', scannedLocation: 'Sân sau', status: 'MISMATCH', scannedBy: 'Lê Thị C', scannedAt: '2023-12-27 14:00', note: 'Xe đang để ngoài sân' }
    ]
  },
  {
    id: '2',
    code: 'INV-2024-002',
    name: 'Kiểm kê định kỳ tháng 6',
    startDate: '2024-06-15',
    endDate: '2024-06-20',
    location: 'Chi nhánh: Chi nhánh TP.HCM - PB: Khối Văn phòng',
    manager: 'Phạm Văn D',
    status: AuditStatus.IN_PROGRESS,
    note: 'Tập trung kiểm kê thiết bị CNTT.',
    stats: {
        total: 85,
        counted: 42,
        mismatch: 0
    },
    assignments: [
        { id: 'a3', assignee: 'Hoàng E', area: 'Phòng Marketing', status: 'Đã xong' },
        { id: 'a4', assignee: 'Ngô F', area: 'Phòng HCNS', status: 'Chưa xong' }
    ],
    records: [
        { id: 'r4', assetId: '5', assetCode: 'AST-005', assetName: 'Dell XPS 15', systemLocation: 'Phòng Marketing', scannedLocation: 'Phòng Marketing', status: 'MATCH', scannedBy: 'Hoàng E', scannedAt: '2024-06-16 08:45' }
    ]
  },
   {
    id: '3',
    code: 'INV-2024-003',
    name: 'Kiểm kê kho đột xuất',
    startDate: '2024-07-01',
    endDate: '2024-07-02',
    location: 'Chi nhánh: Nhà máy Bắc Ninh - PB: Kho Tổng',
    manager: 'Lê Thị B',
    status: AuditStatus.PLANNED,
    note: '',
    stats: {
        total: 200,
        counted: 0,
        mismatch: 0
    },
    assignments: [
         { id: 'a5', assignee: 'Trần G', area: 'Khu A', status: 'Chưa xong' },
         { id: 'a6', assignee: 'Lê H', area: 'Khu B', status: 'Chưa xong' }
    ],
    records: []
  }
];

export const MOCK_MAINTENANCE_RECORDS: MaintenanceRecord[] = [
  {
    id: 'm1',
    assetId: '4',
    assetName: 'Xe nâng Toyota 2.5T',
    type: 'Sửa chữa',
    priority: 'Cao',
    requestDate: '2024-05-22',
    requester: 'Nguyễn Văn A',
    technician: 'Toyota Service Team',
    description: 'Xe bị chảy dầu và phanh không ăn',
    cause: 'Gioăng cao su lão hóa, má phanh mòn',
    solution: 'Thay gioăng, thay má phanh',
    estimatedCost: 5000000,
    cost: 5000000,
    status: 'Đã nghiệm thu',
    approvalStatus: 'Approved',
    tasks: [
        { id: 't1', description: 'Kiểm tra rò rỉ dầu', isDone: true },
        { id: 't2', description: 'Thay thế gioăng', isDone: true },
        { id: 't3', description: 'Kiểm tra phanh', isDone: true }
    ],
    parts: [
        { id: 'p1', name: 'Gioăng thủy lực D50', quantity: 2, unitPrice: 500000 },
        { id: 'p2', name: 'Má phanh ceramic', quantity: 1, unitPrice: 2000000 }
    ],
    completionDate: '2024-05-25',
    conclusion: 'Xe hoạt động tốt sau khi sửa.',
    nextScheduledDate: '2024-11-22'
  },
  {
    id: 'm2',
    assetId: '1',
    assetName: 'MacBook Pro M2 14"',
    type: 'Bảo trì định kỳ',
    priority: 'Thấp',
    requestDate: '2024-01-15',
    requester: 'Hệ thống',
    technician: 'IT Support',
    description: 'Vệ sinh, tra keo tản nhiệt',
    cost: 500000,
    status: 'Đã nghiệm thu',
    approvalStatus: 'Not Required',
    tasks: [
        { id: 't1', description: 'Thổi bụi quạt', isDone: true },
        { id: 't2', description: 'Tra keo MX-4', isDone: true }
    ],
    completionDate: '2024-01-15',
    nextScheduledDate: '2025-01-15'
  },
  {
    id: 'm3',
    assetId: '3',
    assetName: 'Máy in Canon LBP2900',
    type: 'Sửa chữa',
    priority: 'Trung bình',
    requestDate: '2024-06-01',
    requester: 'Lê Thị B',
    technician: 'Lê Bảo Minh',
    description: 'Kẹt giấy liên tục, bản in bị mờ',
    cost: 1200000,
    status: 'Đang xử lý',
    estimatedDuration: '2 ngày',
    approvalStatus: 'Pending',
    tasks: [
        { id: 't1', description: 'Kiểm tra cụm sấy', isDone: false }
    ]
  }
];