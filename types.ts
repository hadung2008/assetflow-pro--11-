
export enum AssetStatus {
  NEW = 'Mới',
  IN_USE = 'Đang sử dụng',
  AVAILABLE = 'Sẵn sàng',
  MAINTENANCE = 'Đang bảo trì',
  BROKEN = 'Hỏng',
  LIQUIDATED = 'Đã thanh lý'
}

export enum RequestType {
  PURCHASE = 'Mua sắm',
  MAINTENANCE = 'Sửa chữa',
  LIQUIDATION = 'Thanh lý',
  TRANSFER = 'Điều chuyển'
}

export enum RequestStatus {
  PENDING = 'Chờ duyệt',
  IN_PROGRESS = 'Đang xử lý',
  APPROVED = 'Đã duyệt',
  REJECTED = 'Từ chối',
  COMPLETED = 'Hoàn thành'
}

export enum AuditStatus {
  PLANNED = 'Lên kế hoạch',
  IN_PROGRESS = 'Đang kiểm kê',
  COMPLETED = 'Hoàn thành',
  RECONCILED = 'Đã đối chiếu',
  LOCKED = 'Đã khóa sổ'
}

export interface User {
  id: string;
  username: string;
  name: string;
  role: string; // Links to Role.name or Role.code
  avatar: string;
  password?: string;
}

export interface Role {
  id: string;
  name: string;
  code: string;
  description: string;
  permissions: string[]; // List of permission codes (e.g. 'ASSET_VIEW', 'USER_MANAGE')
}

export interface Branch {
  id: string;
  name: string;
  code: string;
  address: string;
  manager: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  branchId: string;
  manager: string;
  location: string;
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  phone: string;
  address: string;
}

export interface AssetType {
  id: string;
  name: string;
  code: string;
  description: string;
}

export interface AssetCategory {
  id: string;
  name: string;
  description: string;
}

export interface DepreciationConfig {
  defaultMethod: string;
  fiscalYearStartMonth: number;
  autoCalculate: boolean;
  currencyUnit: string;
}

export interface AssetDocument {
  id: string;
  name: string;
  type: string;
  url: string;
  uploadDate: string;
  description?: string;
  senderSignature?: string;
}

export interface AssetHistory {
  id: string;
  date: string;
  action: string;
  details: string;
  actor: string;
}

export interface Asset {
  id: string;
  code: string;
  name: string;
  type: string;
  category: string;
  branch: string;
  location: string;
  supplier: string;
  purchaseDate: string;
  price: number;
  currentValue: number;
  serialNumber: string;
  depreciationPeriodMonths: number;
  depreciationMethod: string;
  status: AssetStatus;
  image: string;
  assignedTo?: string;
  history: AssetHistory[];
  documents: AssetDocument[];
}

export interface ApprovalStep {
  id: string;
  type: 'ROLE' | 'USER';
  value: string;
  label: string;
  order: number;
  notifyViaEmail?: boolean;
}

export interface ApprovalWorkflow {
  id: string;
  name: string;
  description: string;
  type: RequestType | 'ALL';
  minAmount?: number;
  maxAmount?: number;
  isActive: boolean;
  steps: ApprovalStep[];
}

export interface ApprovalLog {
    stepId: string;
    stepName: string;
    approverName: string;
    action: 'APPROVE' | 'REJECT';
    date: string;
    comment?: string;
}

export interface RequestTicket {
  id: string;
  type: RequestType;
  title: string;
  description: string;
  requester: string;
  date: string;
  status: RequestStatus;
  priority: 'Thấp' | 'Trung bình' | 'Cao';
  costEstimate: number;
  workflowId?: string;
  currentStepIndex: number;
  approvalLogs: ApprovalLog[];
  assetId?: string;
}

export type MaintenanceStatus = 'Mới' | 'Đang xử lý' | 'Chờ linh kiện' | 'Chờ duyệt' | 'Hoàn thành' | 'Đã nghiệm thu' | 'Hủy';

export interface WorkTask {
    id: string;
    description: string;
    isDone: boolean;
}

export interface SparePart {
    id: string;
    name: string;
    quantity: number;
    unitPrice: number;
}

export interface MaintenanceRecord {
  id: string;
  assetId: string;
  assetName: string;
  type: string;
  priority: 'Thấp' | 'Trung bình' | 'Cao' | 'Khẩn cấp';
  requestDate: string;
  requester: string;
  technician?: string;
  description: string;
  cause?: string;
  solution?: string;
  estimatedCost?: number;
  cost: number;
  status: MaintenanceStatus;
  approvalStatus?: string;
  tasks?: WorkTask[];
  parts?: SparePart[];
  startDate?: string;
  completionDate?: string;
  conclusion?: string;
  nextScheduledDate?: string;
  estimatedDuration?: string;
  images?: string[];
}

export interface AuditRecord {
  id: string;
  assetId: string;
  assetCode: string;
  assetName: string;
  systemLocation: string;
  scannedLocation: string;
  status: 'MATCH' | 'MISMATCH' | 'MISSING' | 'EXTRA'; 
  scannedBy: string;
  scannedAt: string;
  note?: string;
  image?: string; 
}

export interface AuditAssignment {
    id: string;
    assignee: string;
    area: string;
    status: 'Chưa xong' | 'Đã xong';
}

export interface InventorySession {
  id: string;
  code: string;
  name: string;
  startDate: string;
  endDate: string;
  location: string; 
  manager: string;
  status: AuditStatus;
  note?: string;
  stats: {
    total: number;
    counted: number;
    mismatch: number;
  };
  assignments: AuditAssignment[];
  records: AuditRecord[];
}