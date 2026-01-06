
import pkg from 'pg';
import dotenv from 'dotenv';


dotenv.config();

const { Pool } = pkg;

// Cấu hình kết nối từ .env
// const pool = new Pool({
//   user: process.env.DB_USER || 'postgres',
//   host: process.env.DB_HOST || 'localhost',
//   database: process.env.DB_NAME || 'assetflow',
//   password: process.env.DB_PASSWORD || 'password',
//   port: parseInt(process.env.DB_PORT || '5432'),
// });

// 1. Đảm bảo biến môi trường DATABASE_URL chứa Chuỗi Kết Nối Pooler của Supabase
// (Ví dụ: postgres://postgres.[PROJECT_REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres)

const connectionString = process.env.SUPABASE_CONNECTION_STRING;

// Cấu hình kết nối
const poolConfig = {
    connectionString: connectionString,
    max: 10, // Trên Supabase free tier không nên để quá cao
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 15000, // Tăng lên để tránh lỗi Timeout
    ssl: {
        rejectUnauthorized: false // Bắt buộc cho Supabase
    }
};

// 2. Thêm cấu hình SSL nếu bạn sử dụng chuỗi kết nối Supabase trực tiếp
// Supabase yêu cầu kết nối SSL. Khi dùng Pooler, thư viện 'pg' thường tự xử lý
// nhưng nếu có lỗi kết nối SSL trên môi trường cloud, hãy thử bật cấu hình này.
// if (connectionString && connectionString.includes('supabase.co')) {
//     poolConfig.ssl = {
//         rejectUnauthorized: false // Cho phép kết nối qua SSL mặc dù chứng chỉ không được xác thực chính thức (đôi khi cần thiết trên cloud)
//     };
// }
// Tùy chọn: Để an toàn hơn, chỉ nên sử dụng Pooler của Supabase và thường không cần cấu hình SSL thủ công.

const pool = new Pool(poolConfig);

// Thêm listeners cho các vấn đề kết nối
pool.on('error', (err, client) => {
  console.error('Unexpected error on idle client', err);
    console.error('Lỗi không mong muốn trên client nhàn rỗi:', err);
});

pool.on('connect', () => {
  console.log('Database connected successfully');
    console.log('Kết nối Supabase Database thành công');
});

// Hàm khởi tạo Database
const initDB = async () => {
    let client;
    try {
        client = await pool.connect();
        console.log("✅ Đã kết nối tới Supabase. Đang kiểm tra Schema...");
        
        // Kiểm tra bảng users trong schema public
        const checkRes = await client.query(`SELECT to_regclass('asset.users')`);
        
        if (!checkRes.rows[0].to_regclass) {
            console.log("🚀 Đang khởi tạo Database và dữ liệu mẫu...");
            await client.query(schemaSql);
            await client.query(seedDataSql);
            console.log("✨ Khởi tạo thành công!");
        } else {
            console.log("ℹ️ Database đã tồn tại, bỏ qua bước khởi tạo.");
        }
    } catch (err) {
        console.error("❌ Lỗi khởi tạo Database:", err.stack);
    } finally {
        if (client) client.release();
    }
};

// SQL Tạo bảng (Khớp với Frontend Types)
const schemaSql = `
-- 1. Bảng Danh mục
CREATE TABLE IF NOT EXISTS "branches" (
    "id" TEXT PRIMARY KEY,
    "name" TEXT,
    "code" TEXT,
    "address" TEXT,
    "manager" TEXT,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "departments" (
    "id" TEXT PRIMARY KEY,
    "name" TEXT,
    "code" TEXT,
    "branchId" TEXT,
    "manager" TEXT,
    "location" TEXT,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "suppliers" (
    "id" TEXT PRIMARY KEY,
    "name" TEXT,
    "contact" TEXT,
    "phone" TEXT,
    "address" TEXT,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "asset_types" (
    "id" TEXT PRIMARY KEY,
    "name" TEXT,
    "code" TEXT,
    "description" TEXT,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "asset_categories" (
    "id" TEXT PRIMARY KEY,
    "name" TEXT,
    "description" TEXT,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Users & Roles
CREATE TABLE IF NOT EXISTS "roles" (
    "id" TEXT PRIMARY KEY,
    "name" TEXT,
    "code" TEXT,
    "description" TEXT,
    "permissions" TEXT[], -- Array các quyền
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "users" (
    "id" TEXT PRIMARY KEY,
    "username" TEXT UNIQUE,
    "name" TEXT,
    "role" TEXT,
    "avatar" TEXT,
    "password" TEXT,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Assets (Tài sản)
CREATE TABLE IF NOT EXISTS "assets" (
    "id" TEXT PRIMARY KEY,
    "code" TEXT,
    "name" TEXT,
    "type" TEXT,
    "category" TEXT,
    "branch" TEXT,
    "location" TEXT,
    "supplier" TEXT,
    "purchaseDate" TEXT,
    "price" BIGINT,
    "currentValue" BIGINT,
    "serialNumber" TEXT,
    "depreciationPeriodMonths" INTEGER,
    "depreciationMethod" TEXT,
    "status" TEXT,
    "image" TEXT,
    "assignedTo" TEXT,
    "history" JSONB DEFAULT '[]'::jsonb,
    "documents" JSONB DEFAULT '[]'::jsonb,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Quy trình & Yêu cầu
CREATE TABLE IF NOT EXISTS "approval_workflows" (
    "id" TEXT PRIMARY KEY,
    "name" TEXT,
    "description" TEXT,
    "type" TEXT,
    "minAmount" BIGINT,
    "maxAmount" BIGINT,
    "isActive" BOOLEAN DEFAULT TRUE,
    "steps" JSONB DEFAULT '[]'::jsonb,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "requests" (
    "id" TEXT PRIMARY KEY,
    "type" TEXT,
    "title" TEXT,
    "description" TEXT,
    "requester" TEXT,
    "date" TEXT,
    "status" TEXT,
    "priority" TEXT,
    "costEstimate" BIGINT,
    "workflowId" TEXT,
    "currentStepIndex" INTEGER DEFAULT 0,
    "approvalLogs" JSONB DEFAULT '[]'::jsonb,
    "assetId" TEXT,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Bảo trì
CREATE TABLE IF NOT EXISTS "maintenance_records" (
    "id" TEXT PRIMARY KEY,
    "assetId" TEXT,
    "assetName" TEXT,
    "type" TEXT,
    "priority" TEXT,
    "requestDate" TEXT,
    "requester" TEXT,
    "technician" TEXT,
    "description" TEXT,
    "cause" TEXT,
    "solution" TEXT,
    "estimatedCost" BIGINT,
    "cost" BIGINT,
    "status" TEXT,
    "approvalStatus" TEXT,
    "tasks" JSONB DEFAULT '[]'::jsonb,
    "parts" JSONB DEFAULT '[]'::jsonb,
    "images" JSONB DEFAULT '[]'::jsonb,
    "completionDate" TEXT,
    "conclusion" TEXT,
    "nextScheduledDate" TEXT,
    "estimatedDuration" TEXT,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Kiểm kê
CREATE TABLE IF NOT EXISTS "inventory_sessions" (
    "id" TEXT PRIMARY KEY,
    "code" TEXT,
    "name" TEXT,
    "startDate" TEXT,
    "endDate" TEXT,
    "location" TEXT,
    "manager" TEXT,
    "status" TEXT,
    "note" TEXT,
    "stats" JSONB DEFAULT '{}'::jsonb,
    "assignments" JSONB DEFAULT '[]'::jsonb,
    "records" JSONB DEFAULT '[]'::jsonb,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
`;

// SQL Insert Data Mẫu
const seedDataSql = `
-- 1. Branches
INSERT INTO "branches" ("id", "name", "code", "address", "manager") VALUES
('b1', 'Trụ sở chính Hà Nội', 'HQ-HN', 'Tòa nhà Keangnam, Hà Nội', 'Nguyễn Văn Giám Đốc'),
('b2', 'Chi nhánh TP.HCM', 'BR-HCM', 'Quận 1, TP.HCM', 'Lê Thị Quản Lý'),
('b3', 'Chi nhánh Đà Nẵng', 'BR-DN', 'Hải Châu, Đà Nẵng', 'Trần Văn Trưởng'),
('b4', 'Nhà máy Bắc Ninh', 'FAC-BN', 'KCN VSIP, Bắc Ninh', 'Phạm Kỹ Thuật');

-- 2. Asset Types
INSERT INTO "asset_types" ("id", "name", "code", "description") VALUES
('1', 'Laptop', 'LT', 'Máy tính xách tay cho nhân viên'),
('2', 'Máy in', 'PR', 'Máy in, photocopy văn phòng'),
('3', 'Bàn ghế', 'FU', 'Bàn ghế làm việc, tủ hồ sơ'),
('4', 'Xe nâng', 'FL', 'Xe nâng hàng trong kho'),
('5', 'Máy chủ', 'SV', 'Hệ thống server, tủ rack'),
('6', 'Máy chiếu', 'PJ', 'Máy chiếu phòng họp'),
('7', 'Điều hòa', 'AC', 'Máy lạnh treo tường/âm trần');

-- 3. Asset Categories
INSERT INTO "asset_categories" ("id", "name", "description") VALUES
('c1', 'Thiết bị CNTT', 'Các thiết bị điện tử, máy tính, mạng'),
('c2', 'Nội thất', 'Bàn ghế, tủ kệ, đồ trang trí'),
('c3', 'Máy móc & Thiết bị', 'Máy công nghiệp, xe nâng, máy phát điện'),
('c4', 'Văn phòng phẩm', 'Vật tư tiêu hao, dụng cụ văn phòng'),
('c5', 'Phương tiện vận tải', 'Ô tô, xe máy công ty');

-- 4. Departments
INSERT INTO "departments" ("id", "name", "code", "branchId", "manager", "location") VALUES
('d1', 'Phòng Kỹ thuật', 'TECH', 'b1', 'Nguyễn Văn A', 'Tầng 3'),
('d2', 'Phòng HCNS', 'HR', 'b1', 'Lê Thị B', 'Tầng 2'),
('d3', 'Ban Giám đốc', 'BOD', 'b1', 'Hoàng Văn E', 'Tầng 4'),
('d9', 'Phòng Kế toán', 'ACC', 'b1', 'Trần Văn Tiền', 'Tầng 2'),
('d4', 'Phòng Kinh doanh HCM', 'SALE-HCM', 'b2', 'Phạm Văn Sale', 'Tầng 1'),
('d5', 'Kho HCM', 'WH-HCM', 'b2', 'Trần Văn Kho', 'Khu A'),
('d10', 'Phòng CSKH', 'CS-HCM', 'b2', 'Lê Thị Vui', 'Tầng 1'),
('d6', 'Phòng Marketing ĐN', 'MKT-DN', 'b3', 'Trần C', 'Tầng 2'),
('d11', 'Văn phòng đại diện', 'REP-DN', 'b3', 'Phạm D', 'Tầng 3'),
('d7', 'Xưởng sản xuất', 'PROD', 'b4', 'Kỹ sư Hùng', 'Khu xưởng'),
('d8', 'Kho nguyên liệu', 'WH-MAT', 'b4', 'Thủ kho Tâm', 'Khu B'),
('d12', 'Phòng QA/QC', 'QA', 'b4', 'Nguyễn Kiểm Tra', 'Khu Lab');

-- 5. Suppliers
INSERT INTO "suppliers" ("id", "name", "contact", "phone", "address") VALUES
('s1', 'FPT Shop', 'Mr. Tuấn', '0901234567', 'Hà Nội'),
('s2', 'Hòa Phát Furniture', 'Ms. Lan', '0987654321', 'Hưng Yên'),
('s3', 'Toyota Forklift VN', 'Mr. Hùng', '0912345678', 'Bình Dương'),
('s4', 'Lê Bảo Minh (Canon)', 'CSKH', '19001234', 'TP.HCM'),
('s5', 'Dell Vietnam', 'Sales Team', '1800545455', 'TP.HCM'),
('s6', 'Thiên Long', 'Ms. Hoa', '0998877665', 'TP.HCM'),
('s7', 'Daikin Vietnam', 'Mr. Lạnh', '18006777', 'Hà Nội');

-- 6. Roles
INSERT INTO "roles" ("id", "name", "code", "description", "permissions") VALUES
('r1', 'Admin', 'ADMIN', 'Quản trị viên hệ thống, toàn quyền truy cập.', ARRAY['ASSET_VIEW', 'ASSET_CREATE', 'ASSET_EDIT', 'ASSET_DELETE', 'ASSET_ASSIGN', 'REQ_VIEW', 'REQ_CREATE', 'REQ_APPROVE', 'MAINT_VIEW', 'MAINT_CREATE', 'MAINT_EXECUTE', 'AUDIT_VIEW', 'AUDIT_MANAGE', 'SYS_SETTINGS', 'SYS_USERS']),
('r2', 'Manager', 'MANAGER', 'Trưởng bộ phận.', ARRAY['ASSET_VIEW', 'REQ_VIEW', 'REQ_CREATE', 'REQ_APPROVE', 'MAINT_VIEW', 'MAINT_CREATE', 'AUDIT_VIEW']),
('r3', 'Accountant', 'ACC', 'Kế toán.', ARRAY['ASSET_VIEW', 'ASSET_EDIT', 'REQ_VIEW', 'REQ_APPROVE', 'SYS_SETTINGS']),
('r4', 'IT_Admin', 'IT', 'Quản trị thiết bị CNTT.', ARRAY['ASSET_VIEW', 'ASSET_CREATE', 'ASSET_EDIT', 'ASSET_ASSIGN', 'REQ_VIEW', 'MAINT_VIEW', 'MAINT_EXECUTE']),
('r5', 'Warehouse', 'WH', 'Thủ kho.', ARRAY['ASSET_VIEW', 'ASSET_CREATE', 'ASSET_ASSIGN', 'AUDIT_MANAGE']),
('r6', 'Director', 'DIR', 'Ban Giám đốc.', ARRAY['ASSET_VIEW', 'REQ_VIEW', 'REQ_APPROVE']),
('r7', 'User', 'USER', 'Nhân viên.', ARRAY['ASSET_VIEW', 'REQ_CREATE', 'MAINT_CREATE']);

-- 7. Users
INSERT INTO "users" ("id", "username", "name", "role", "avatar", "password") VALUES
('u1', 'admin', 'Administrator', 'Admin', 'https://ui-avatars.com/api/?name=Admin&background=0D8ABC&color=fff', '123456'),
('u2', 'manager', 'Nguyễn Văn A', 'Manager', 'https://ui-avatars.com/api/?name=Nguyen+Van+A&background=random', '123456'),
('u3', 'accountant', 'Trần Văn Tiền', 'Accountant', 'https://ui-avatars.com/api/?name=Tran+Van+Tien&background=random', '123456'),
('u4', 'director', 'Hoàng Văn E', 'Director', 'https://ui-avatars.com/api/?name=Hoang+Van+E&background=random', '123456');

-- 8. Approval Workflows
INSERT INTO "approval_workflows" ("id", "name", "description", "type", "minAmount", "maxAmount", "isActive", "steps") VALUES
('wf1', 'Quy trình Mua sắm cơ bản', 'Áp dụng cho đơn hàng dưới 20 triệu', 'Mua sắm', NULL, 20000000, TRUE, 
    '[{"id": "s1", "type": "ROLE", "value": "Manager", "label": "Trưởng bộ phận", "order": 1, "notifyViaEmail": true}, {"id": "s2", "type": "ROLE", "value": "Accountant", "label": "Kế toán trưởng", "order": 2, "notifyViaEmail": true}]'::jsonb),
('wf2', 'Quy trình Mua sắm Giá trị cao', 'Áp dụng cho đơn hàng trên 20 triệu', 'Mua sắm', 20000001, NULL, TRUE, 
    '[{"id": "s1", "type": "ROLE", "value": "Manager", "label": "Trưởng bộ phận", "order": 1, "notifyViaEmail": true}, {"id": "s2", "type": "ROLE", "value": "Accountant", "label": "Kế toán trưởng", "order": 2}, {"id": "s3", "type": "ROLE", "value": "Director", "label": "Ban Giám đốc", "order": 3, "notifyViaEmail": true}]'::jsonb),
('wf3', 'Quy trình Thanh lý', 'Phê duyệt thanh lý tài sản', 'Thanh lý', NULL, NULL, TRUE, 
    '[{"id": "s1", "type": "ROLE", "value": "Manager", "label": "Trưởng bộ phận", "order": 1}, {"id": "s2", "type": "ROLE", "value": "IT_Admin", "label": "IT Manager", "order": 2, "notifyViaEmail": true}, {"id": "s3", "type": "ROLE", "value": "Director", "label": "Ban Giám đốc", "order": 3}]'::jsonb);

-- 9. Assets
INSERT INTO "assets" ("id", "code", "name", "type", "category", "branch", "location", "supplier", "purchaseDate", "price", "currentValue", "serialNumber", "depreciationPeriodMonths", "depreciationMethod", "status", "image", "assignedTo", "history", "documents") VALUES
('1', 'AST-001', 'MacBook Pro M2 14"', 'Laptop', 'Thiết bị CNTT', 'Trụ sở chính Hà Nội', 'Phòng Kỹ thuật', 'FPT Shop', '2023-01-15', 45000000, 35000000, 'C02XYZ123', 36, 'Đường thẳng', 'Đang sử dụng', 'https://picsum.photos/seed/mac/200/200', 'Nguyễn Văn A', 
    '[{"id": "h1", "date": "2023-01-15", "action": "Nhập kho", "details": "Mua mới từ FPT", "actor": "Admin"}, {"id": "h2", "date": "2023-01-20", "action": "Gán", "details": "Gán cho Nguyễn Văn A", "actor": "Trưởng phòng"}]'::jsonb, 
    '[{"id": "d1", "name": "Hóa đơn GTGT", "type": "Invoice", "url": "#", "uploadDate": "2023-01-15"}, {"id": "d2", "name": "Biên bản bàn giao", "type": "Contract", "url": "#", "uploadDate": "2023-01-20"}]'::jsonb),

('2', 'AST-002', 'Ghế công thái học Herman Miller', 'Bàn ghế', 'Nội thất', 'Trụ sở chính Hà Nội', 'Ban Giám đốc', 'Hòa Phát Furniture', '2022-06-10', 25000000, 18000000, 'HM-999888', 60, 'Đường thẳng', 'Đang sử dụng', 'https://picsum.photos/seed/chair/200/200', 'Lê Thị B', 
    '[]'::jsonb, 
    '[{"id": "d-chair-1", "name": "Biên bản bàn giao - Lê Thị B", "type": "Contract", "url": "#", "uploadDate": "2022-06-10"}]'::jsonb),

('3', 'AST-003', 'Máy in Canon LBP2900', 'Máy in', 'Thiết bị CNTT', 'Chi nhánh TP.HCM', 'Kho HCM', 'Lê Bảo Minh (Canon)', '2021-03-01', 4000000, 1500000, 'CN-112233', 48, 'Theo năm', 'Sẵn sàng', 'https://picsum.photos/seed/printer/200/200', NULL, 
    '[{"id": "h3", "date": "2024-01-10", "action": "Thu hồi", "details": "Thu hồi từ Phòng HCNS", "actor": "Admin"}]'::jsonb, 
    '[{"id": "d3", "name": "Hướng dẫn sử dụng", "type": "Manual", "url": "#", "uploadDate": "2021-03-01"}]'::jsonb),

('4', 'AST-004', 'Xe nâng Toyota 2.5T', 'Xe nâng', 'Máy móc & Thiết bị', 'Nhà máy Bắc Ninh', 'Kho nguyên liệu', 'Toyota Forklift VN', '2020-11-20', 500000000, 200000000, 'TYT-445566', 120, 'Theo giờ hoạt động', 'Đang bảo trì', 'https://picsum.photos/seed/truck/200/200', NULL, 
    '[]'::jsonb, 
    '[{"id": "d4", "name": "Hợp đồng bảo trì", "type": "Contract", "url": "#", "uploadDate": "2020-11-20"}]'::jsonb),

('5', 'AST-005', 'Dell XPS 15', 'Laptop', 'Thiết bị CNTT', 'Chi nhánh Đà Nẵng', 'Phòng Marketing ĐN', 'Dell Vietnam', '2023-05-20', 55000000, 48000000, 'DLL-778899', 36, 'Đường thẳng', 'Đang sử dụng', 'https://picsum.photos/seed/dell/200/200', 'Trần C', 
    '[]'::jsonb, 
    '[{"id": "d-dell-1", "name": "Biên bản bàn giao - Trần C", "type": "Contract", "url": "#", "uploadDate": "2023-05-20"}]'::jsonb);

-- 10. Requests
INSERT INTO "requests" ("id", "type", "title", "description", "requester", "date", "status", "priority", "costEstimate", "workflowId", "currentStepIndex", "approvalLogs", "assetId") VALUES
('R001', 'Mua sắm', 'Mua thêm 5 màn hình Dell U2422', 'Phục vụ cho team Dev mới onboard tháng sau.', 'Phạm Văn D', '2024-05-20', 'Đang xử lý', 'Cao', 35000000, 'wf2', 1, 
    '[{"stepId": "s1", "stepName": "Trưởng bộ phận", "approverName": "Nguyễn Văn A", "action": "APPROVE", "date": "2024-05-21 09:00", "comment": "Đồng ý duyệt"}]'::jsonb, NULL),
('R002', 'Sửa chữa', 'Sửa chữa xe nâng', 'Xe nâng AST-004 bị chảy dầu thủy lực.', 'Nguyễn Văn E', '2024-05-22', 'Đã duyệt', 'Cao', 5000000, 'wf1', 2, 
    '[{"stepId": "s1", "stepName": "Trưởng bộ phận", "approverName": "Nguyễn Văn A", "action": "APPROVE", "date": "2024-05-22 10:00"}, {"stepId": "s2", "stepName": "Kế toán trưởng", "approverName": "Trần Văn Tiền", "action": "APPROVE", "date": "2024-05-22 14:00"}]'::jsonb, '4'),
('R003', 'Thanh lý', 'Thanh lý bàn ghế cũ kho B', 'Các bàn ghế đã hỏng chân, không thể sửa chữa.', 'Lê Thị F', '2024-05-15', 'Hoàn thành', 'Thấp', 0, 'wf3', 3, '[]'::jsonb, NULL);

-- 11. Maintenance Records
INSERT INTO "maintenance_records" ("id", "assetId", "assetName", "type", "priority", "requestDate", "requester", "technician", "description", "cause", "solution", "estimatedCost", "cost", "status", "approvalStatus", "tasks", "parts", "images", "completionDate", "conclusion", "nextScheduledDate", "estimatedDuration") VALUES
('m1', '4', 'Xe nâng Toyota 2.5T', 'Sửa chữa', 'Cao', '2024-05-22', 'Nguyễn Văn A', 'Toyota Service Team', 'Xe bị chảy dầu và phanh không ăn', 'Gioăng cao su lão hóa, má phanh mòn', 'Thay gioăng, thay má phanh', 5000000, 5000000, 'Đã nghiệm thu', 'Approved', 
    '[{"id": "t1", "description": "Kiểm tra rò rỉ dầu", "isDone": true}, {"id": "t2", "description": "Thay thế gioăng", "isDone": true}, {"id": "t3", "description": "Kiểm tra phanh", "isDone": true}]'::jsonb, 
    '[{"id": "p1", "name": "Gioăng thủy lực D50", "quantity": 2, "unitPrice": 500000}, {"id": "p2", "name": "Má phanh ceramic", "quantity": 1, "unitPrice": 2000000}]'::jsonb, 
    '[]'::jsonb,
    '2024-05-25', 'Xe hoạt động tốt sau khi sửa.', '2024-11-22', '3 ngày'),
('m2', '1', 'MacBook Pro M2 14"', 'Bảo trì định kỳ', 'Thấp', '2024-01-15', 'Hệ thống', 'IT Support', 'Vệ sinh, tra keo tản nhiệt', NULL, NULL, NULL, 500000, 'Đã nghiệm thu', 'Not Required', 
    '[{"id": "t1", "description": "Thổi bụi quạt", "isDone": true}, {"id": "t2", "description": "Tra keo MX-4", "isDone": true}]'::jsonb, '[]'::jsonb, '[]'::jsonb, '2024-01-15', NULL, '2025-01-15', '1 ngày'),
('m3', '3', 'Máy in Canon LBP2900', 'Sửa chữa', 'Trung bình', '2024-06-01', 'Lê Thị B', 'Lê Bảo Minh', 'Kẹt giấy liên tục, bản in bị mờ', NULL, NULL, NULL, 1200000, 'Đang xử lý', 'Pending', 
    '[{"id": "t1", "description": "Kiểm tra cụm sấy", "isDone": false}]'::jsonb, '[]'::jsonb, '[]'::jsonb, NULL, NULL, NULL, '2 ngày');

-- 12. Inventory Sessions
INSERT INTO "inventory_sessions" ("id", "code", "name", "startDate", "endDate", "location", "manager", "status", "note", "stats", "assignments", "records") VALUES
('1', 'INV-2024-001', 'Kiểm kê tài sản Q4/2023', '2023-12-25', '2023-12-31', 'Chi nhánh: Trụ sở chính Hà Nội - PB: Toàn bộ', 'Nguyễn Văn A', 'Đã khóa sổ', 'Đã hoàn tất và chốt sổ.', 
    '{"total": 150, "counted": 148, "mismatch": 2}'::jsonb, 
    '[{"id": "a1", "assignee": "Trần Văn B", "area": "Phòng Kỹ thuật", "status": "Đã xong"}, {"id": "a2", "assignee": "Lê Thị C", "area": "Kho Tổng", "status": "Đã xong"}]'::jsonb,
    '[{"id": "r1", "assetId": "1", "assetCode": "AST-001", "assetName": "MacBook Pro M2 14\"", "systemLocation": "Phòng Kỹ thuật", "scannedLocation": "Phòng Kỹ thuật", "status": "MATCH", "scannedBy": "Trần Văn B", "scannedAt": "2023-12-26 09:30"}, {"id": "r2", "assetId": "2", "assetCode": "AST-002", "assetName": "Ghế Herman Miller", "systemLocation": "Ban Giám đốc", "scannedLocation": "Ban Giám đốc", "status": "MATCH", "scannedBy": "Trần Văn B", "scannedAt": "2023-12-26 10:15"}, {"id": "r3", "assetId": "4", "assetCode": "AST-004", "assetName": "Xe nâng Toyota", "systemLocation": "Kho Tổng", "scannedLocation": "Sân sau", "status": "MISMATCH", "scannedBy": "Lê Thị C", "scannedAt": "2023-12-27 14:00", "note": "Xe đang để ngoài sân"}]'::jsonb),
('2', 'INV-2024-002', 'Kiểm kê định kỳ tháng 6', '2024-06-15', '2024-06-20', 'Chi nhánh: Chi nhánh TP.HCM - PB: Khối Văn phòng', 'Phạm Văn D', 'Đang kiểm kê', 'Tập trung kiểm kê thiết bị CNTT.', 
    '{"total": 85, "counted": 42, "mismatch": 0}'::jsonb, 
    '[{"id": "a3", "assignee": "Hoàng E", "area": "Phòng Marketing", "status": "Đã xong"}, {"id": "a4", "assignee": "Ngô F", "area": "Phòng HCNS", "status": "Chưa xong"}]'::jsonb,
    '[{"id": "r4", "assetId": "5", "assetCode": "AST-005", "assetName": "Dell XPS 15", "systemLocation": "Phòng Marketing", "scannedLocation": "Phòng Marketing", "status": "MATCH", "scannedBy": "Hoàng E", "scannedAt": "2024-06-16 08:45"}]'::jsonb),
('3', 'INV-2024-003', 'Kiểm kê kho đột xuất', '2024-07-01', '2024-07-02', 'Chi nhánh: Nhà máy Bắc Ninh - PB: Kho Tổng', 'Lê Thị B', 'Lên kế hoạch', '', 
    '{"total": 200, "counted": 0, "mismatch": 0}'::jsonb, 
    '[{"id": "a5", "assignee": "Trần G", "area": "Khu A", "status": "Chưa xong"}, {"id": "a6", "assignee": "Lê H", "area": "Khu B", "status": "Chưa xong"}]'::jsonb, '[]'::jsonb);
`;

initDB();

export { pool };
