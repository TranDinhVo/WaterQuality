/*
================================================================================
    COMPLETE DATABASE WITH FULL TEST DATA - PART 1: SCHEMA & ACCOUNTS
    HỆ THỐNG QUẢN LÝ NƯỚC SẠCH VÀ CẢNH BÁO Ô NHIỄM
================================================================================
*/

USE master;
GO

IF EXISTS (SELECT name FROM sys.databases WHERE name = 'WaterQualityDB')
BEGIN
    ALTER DATABASE WaterQualityDB SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE WaterQualityDB;
END
GO

CREATE DATABASE WaterQualityDB COLLATE Vietnamese_CI_AS;
GO

USE WaterQualityDB;
GO

-- ============================================================================
-- CREATE TABLES
-- ============================================================================

CREATE TABLE roles (
    id VARCHAR(36) PRIMARY KEY DEFAULT NEWID(),
    name VARCHAR(50) NOT NULL UNIQUE,
    display_name NVARCHAR(100) NOT NULL,
    description NVARCHAR(500),
    color VARCHAR(20),
    created_at DATETIME NOT NULL DEFAULT GETDATE()
);

CREATE TABLE permissions (
    id VARCHAR(36) PRIMARY KEY DEFAULT NEWID(),
    module VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    display_name NVARCHAR(100) NOT NULL,
    description NVARCHAR(500),
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT UQ_permissions_module_name UNIQUE (module, name)
);

CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY DEFAULT NEWID(),
    role_id VARCHAR(36) NOT NULL,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    full_name NVARCHAR(255),
    phone VARCHAR(20),
    avatar_url VARCHAR(500),
    agency_name NVARCHAR(255),
    managed_area VARCHAR(100),
    email_verified BIT NOT NULL DEFAULT 0,
    email_verified_at DATETIME,
    verification_token VARCHAR(255),
    password_reset_token VARCHAR(255),
    password_reset_expires DATETIME,
    failed_login_attempts INT NOT NULL DEFAULT 0,
    locked_until DATETIME,
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    updated_at DATETIME NOT NULL DEFAULT GETDATE(),
    last_login DATETIME,
    CONSTRAINT FK_users_roles FOREIGN KEY (role_id) REFERENCES roles(id),
    CONSTRAINT CHK_users_status CHECK (status IN ('active', 'locked', 'pending'))
);

CREATE TABLE role_permissions (
    role_id VARCHAR(36) NOT NULL,
    permission_id VARCHAR(36) NOT NULL,
    PRIMARY KEY (role_id, permission_id),
    CONSTRAINT FK_role_perms_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    CONSTRAINT FK_role_perms_perm FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
);

CREATE TABLE user_special_permissions (
    id VARCHAR(36) PRIMARY KEY DEFAULT NEWID(),
    user_id VARCHAR(36) NOT NULL,
    permission_id VARCHAR(36) NOT NULL,
    granted BIT NOT NULL,
    reason NVARCHAR(500),
    granted_by VARCHAR(36) NOT NULL,
    granted_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_user_special_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT FK_user_special_perm FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE,
    CONSTRAINT FK_user_special_granter FOREIGN KEY (granted_by) REFERENCES users(id)
);

CREATE TABLE water_sources (
    id VARCHAR(36) PRIMARY KEY DEFAULT NEWID(),
    name NVARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL,
    province VARCHAR(100) NOT NULL,
    district VARCHAR(100) NOT NULL,
    ward VARCHAR(100),
    address NVARCHAR(500),
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    description NVARCHAR(MAX),
    capacity DECIMAL(18, 2),
    latest_quality_rating VARCHAR(20),
    latest_measured_at DATETIME,
    created_by VARCHAR(36),
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    updated_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_sources_creator FOREIGN KEY (created_by) REFERENCES users(id),
    CONSTRAINT CHK_sources_type CHECK (type IN ('river', 'lake', 'well', 'stream', 'canal')),
    CONSTRAINT CHK_sources_rating CHECK (latest_quality_rating IN ('safe', 'warning', 'danger') OR latest_quality_rating IS NULL)
);

CREATE TABLE water_quality (
    id VARCHAR(36) PRIMARY KEY DEFAULT NEWID(),
    water_source_id VARCHAR(36) NOT NULL,
    measured_at DATETIME NOT NULL,
    measured_by VARCHAR(36) NOT NULL,
    ph DECIMAL(4, 2),
    turbidity DECIMAL(8, 2),
    cod DECIMAL(8, 2),
    bod DECIMAL(8, 2),
    coliform INT,
    asen DECIMAL(8, 4),
    lead DECIMAL(8, 4),
    dissolved_oxygen DECIMAL(8, 2),
    temperature DECIMAL(5, 2),
    overall_rating VARCHAR(20) NOT NULL,
    exceeded_parameters VARCHAR(500),
    notes NVARCHAR(MAX),
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_quality_source FOREIGN KEY (water_source_id) REFERENCES water_sources(id) ON DELETE CASCADE,
    CONSTRAINT FK_quality_measurer FOREIGN KEY (measured_by) REFERENCES users(id),
    CONSTRAINT CHK_quality_rating CHECK (overall_rating IN ('safe', 'warning', 'danger'))
);

CREATE TABLE reports (
    id VARCHAR(36) PRIMARY KEY DEFAULT NEWID(),
    code VARCHAR(20) NOT NULL UNIQUE,
    reported_by VARCHAR(36) NOT NULL,
    water_source_id VARCHAR(36),
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    province VARCHAR(100),
    district VARCHAR(100),
    description NVARCHAR(MAX) NOT NULL,
    image_url VARCHAR(500),
    priority_level VARCHAR(20) NOT NULL,
    priority_score INT NOT NULL,
    keyword_score INT NOT NULL DEFAULT 0,
    nearby_reports_score INT NOT NULL DEFAULT 0,
    history_score INT NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'new',
    assigned_to VARCHAR(36),
    processing_notes NVARCHAR(MAX),
    reported_at DATETIME NOT NULL DEFAULT GETDATE(),
    processed_at DATETIME,
    completed_at DATETIME,
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    updated_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_reports_reporter FOREIGN KEY (reported_by) REFERENCES users(id),
    CONSTRAINT FK_reports_source FOREIGN KEY (water_source_id) REFERENCES water_sources(id),
    CONSTRAINT FK_reports_assignee FOREIGN KEY (assigned_to) REFERENCES users(id),
    CONSTRAINT CHK_reports_priority CHECK (priority_level IN ('urgent', 'high', 'medium', 'low')),
    CONSTRAINT CHK_reports_status CHECK (status IN ('new', 'processing', 'checked', 'completed'))
);

CREATE TABLE report_history (
    id VARCHAR(36) PRIMARY KEY DEFAULT NEWID(),
    report_id VARCHAR(36) NOT NULL,
    old_status VARCHAR(20),
    new_status VARCHAR(20) NOT NULL,
    changed_by VARCHAR(36) NOT NULL,
    notes NVARCHAR(MAX),
    changed_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_report_hist_report FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE,
    CONSTRAINT FK_report_hist_changer FOREIGN KEY (changed_by) REFERENCES users(id)
);

CREATE TABLE alerts (
    id VARCHAR(36) PRIMARY KEY DEFAULT NEWID(),
    water_source_id VARCHAR(36) NOT NULL,
    water_quality_id VARCHAR(36),
    alert_type VARCHAR(50) NOT NULL,
    severity VARCHAR(20) NOT NULL,
    parameters_exceeded VARCHAR(500),
    message NVARCHAR(MAX) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    resolved_at DATETIME,
    notified_users_count INT NOT NULL DEFAULT 0,
    CONSTRAINT FK_alerts_source FOREIGN KEY (water_source_id) REFERENCES water_sources(id) ON DELETE CASCADE,
    CONSTRAINT FK_alerts_quality FOREIGN KEY (water_quality_id) REFERENCES water_quality(id),
    CONSTRAINT CHK_alerts_severity CHECK (severity IN ('warning', 'danger')),
    CONSTRAINT CHK_alerts_status CHECK (status IN ('active', 'acknowledged', 'resolved'))
);

CREATE TABLE subscriptions (
    id VARCHAR(36) PRIMARY KEY DEFAULT NEWID(),
    user_id VARCHAR(36) NOT NULL,
    water_source_id VARCHAR(36) NOT NULL,
    notify_alert BIT NOT NULL DEFAULT 1,
    notify_quality_change BIT NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_subs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT FK_subs_source FOREIGN KEY (water_source_id) REFERENCES water_sources(id) ON DELETE CASCADE,
    CONSTRAINT UQ_subs_user_source UNIQUE (user_id, water_source_id)
);

CREATE TABLE thresholds (
    id VARCHAR(36) PRIMARY KEY DEFAULT NEWID(),
    parameter VARCHAR(50) NOT NULL UNIQUE,
    unit VARCHAR(20),
    safe_min DECIMAL(10, 4),
    safe_max DECIMAL(10, 4),
    warning_min DECIMAL(10, 4),
    warning_max DECIMAL(10, 4),
    danger_threshold_low DECIMAL(10, 4),
    danger_threshold_high DECIMAL(10, 4),
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    updated_at DATETIME NOT NULL DEFAULT GETDATE()
);

CREATE TABLE system_config (
    id VARCHAR(36) PRIMARY KEY DEFAULT NEWID(),
    config_key VARCHAR(100) NOT NULL UNIQUE,
    config_value NVARCHAR(MAX) NOT NULL,
    config_type VARCHAR(20) NOT NULL,
    description NVARCHAR(500),
    updated_by VARCHAR(36),
    updated_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_config_updater FOREIGN KEY (updated_by) REFERENCES users(id),
    CONSTRAINT CHK_config_type CHECK (config_type IN ('string', 'number', 'boolean', 'json'))
);

CREATE TABLE administrative_divisions (
    id VARCHAR(36) PRIMARY KEY DEFAULT NEWID(),
    parent_id VARCHAR(36),
    level VARCHAR(20) NOT NULL,
    code VARCHAR(20) NOT NULL UNIQUE,
    name NVARCHAR(255) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_admin_div_parent FOREIGN KEY (parent_id) REFERENCES administrative_divisions(id),
    CONSTRAINT CHK_admin_div_level CHECK (level IN ('province', 'district', 'ward'))
);

CREATE TABLE activity_logs (
    id VARCHAR(36) PRIMARY KEY DEFAULT NEWID(),
    user_id VARCHAR(36),
    action VARCHAR(50) NOT NULL,
    module VARCHAR(50) NOT NULL,
    description NVARCHAR(500),
    ip_address VARCHAR(45),
    user_agent VARCHAR(500),
    request_method VARCHAR(10),
    request_url VARCHAR(500),
    old_value NVARCHAR(MAX),
    new_value NVARCHAR(MAX),
    status VARCHAR(20) NOT NULL,
    error_message NVARCHAR(MAX),
    duration_ms INT,
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_logs_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT CHK_logs_status CHECK (status IN ('success', 'failed'))
);

CREATE TABLE email_templates (
    id VARCHAR(36) PRIMARY KEY DEFAULT NEWID(),
    name VARCHAR(100) NOT NULL UNIQUE,
    subject NVARCHAR(500) NOT NULL,
    content NVARCHAR(MAX) NOT NULL,
    variables NVARCHAR(MAX),
    last_modified_by VARCHAR(36),
    last_modified_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_email_template_modifier FOREIGN KEY (last_modified_by) REFERENCES users(id)
);

CREATE TABLE notifications (
    id VARCHAR(36) PRIMARY KEY DEFAULT NEWID(),
    user_id VARCHAR(36) NOT NULL,
    type VARCHAR(50) NOT NULL,
    title NVARCHAR(255) NOT NULL,
    message NVARCHAR(MAX) NOT NULL,
    related_id VARCHAR(36),
    related_type VARCHAR(50),
    is_read BIT NOT NULL DEFAULT 0,
    read_at DATETIME,
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

PRINT N'✓ All tables created';
GO

-- ============================================================================
-- INSERT ROLES, PERMISSIONS, ACCOUNTS
-- ============================================================================

INSERT INTO roles (id, name, display_name, description, color) VALUES
('00000000-0000-0000-0001-000000000001', 'user', N'Người dùng', N'Người dùng cuối', 'blue'),
('00000000-0000-0000-0001-000000000002', 'agency', N'Cơ quan quản lý', N'Quản lý dữ liệu', 'green'),
('00000000-0000-0000-0001-000000000003', 'admin', N'Admin', N'Quản trị viên', 'red');

INSERT INTO permissions (module, name, display_name) VALUES
('map', 'view', N'Xem bản đồ'),
('sources', 'view', N'Xem nguồn nước'),
('sources', 'create', N'Thêm nguồn nước'),
('sources', 'update', N'Sửa nguồn nước'),
('sources', 'delete', N'Xóa nguồn nước'),
('quality', 'view', N'Xem chất lượng'),
('quality', 'input', N'Nhập dữ liệu CL'),
('quality', 'export', N'Xuất báo cáo CL'),
('reports', 'create', N'Tạo báo cáo'),
('reports', 'view_own', N'Xem báo cáo của tôi'),
('reports', 'view_all', N'Xem tất cả báo cáo'),
('reports', 'process', N'Xử lý báo cáo'),
('reports', 'assign', N'Gán người xử lý'),
('dashboard', 'view', N'Xem dashboard'),
('analytics', 'view', N'Xem phân tích'),
('analytics', 'export', N'Xuất báo cáo'),
('users', 'manage', N'Quản lý người dùng'),
('permissions', 'manage', N'Quản lý phân quyền'),
('config', 'manage', N'Quản lý cấu hình'),
('logs', 'view', N'Xem nhật ký');

INSERT INTO role_permissions (role_id, permission_id)
SELECT '00000000-0000-0000-0001-000000000001', id FROM permissions 
WHERE (name = 'view' AND module IN ('map', 'sources', 'quality'))
   OR (name = 'create' AND module = 'reports')
   OR (name = 'view_own' AND module = 'reports');

INSERT INTO role_permissions (role_id, permission_id)
SELECT '00000000-0000-0000-0001-000000000002', id FROM permissions 
WHERE module IN ('map', 'sources', 'quality', 'reports', 'dashboard', 'analytics');

INSERT INTO role_permissions (role_id, permission_id)
SELECT '00000000-0000-0000-0001-000000000003', id FROM permissions;

-- Thresholds
INSERT INTO thresholds (parameter, unit, safe_min, safe_max, warning_min, warning_max, danger_threshold_low, danger_threshold_high) VALUES
('ph', '-', 6.5, 8.5, 5.5, 9.0, 5.5, 9.0),
('cod', 'mg/L', 0, 10, 10, 15, NULL, 15),
('bod', 'mg/L', 0, 4, 4, 6, NULL, 6),
('turbidity', 'NTU', 0, 5, 5, 10, NULL, 10),
('coliform', 'MPN', 0, 2500, 2500, 5000, NULL, 5000),
('asen', 'mg/L', 0, 0.01, 0.01, 0.02, NULL, 0.02),
('lead', 'mg/L', 0, 0.01, 0.01, 0.02, NULL, 0.02);

-- System Config
INSERT INTO system_config (config_key, config_value, config_type, description) VALUES
('site_name', N'Hệ thống Quản lý Nước Sạch', 'string', N'Tên hệ thống'),
('pagination_size', '20', 'number', N'Số bản ghi mỗi trang'),
('session_timeout', '30', 'number', N'Thời gian hết phiên'),
('max_file_size', '5', 'number', N'Kích thước file tối đa'),
('password_min_length', '8', 'number', N'Độ dài mật khẩu tối thiểu');

-- Administrative Divisions
INSERT INTO administrative_divisions (id, parent_id, level, code, name) VALUES
('00000000-0000-0000-0002-000000000079', NULL, 'province', '79', N'TP. Hồ Chí Minh'),
('00000000-0000-0000-0002-000000000001', NULL, 'province', '01', N'Hà Nội'),
('00000000-0000-0000-0002-000000000048', NULL, 'province', '48', N'Đà Nẵng'),
('00000000-0000-0000-0002-000000000092', NULL, 'province', '92', N'Cần Thơ');

-- USERS (Password: Admin@123 / Agency@123 / User@123)
INSERT INTO users (id, role_id, username, email, password_hash, full_name, phone, agency_name, managed_area, status, email_verified) VALUES
('00000000-0000-0000-0003-000000000001', '00000000-0000-0000-0001-000000000003', 'admin', 'admin@watersystem.vn', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', N'Administrator', NULL, NULL, NULL, 'active', 1),
('00000000-0000-0000-0003-000000000002', '00000000-0000-0000-0001-000000000002', 'agency_hcm', 'agency.hcm@gov.vn', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', N'Nguyễn Văn A', '0281234567', N'Phòng TN&MT TP.HCM', '79', 'active', 1),
('00000000-0000-0000-0003-000000000003', '00000000-0000-0000-0001-000000000002', 'agency_hn', 'agency.hn@gov.vn', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', N'Trần Thị B', '0243456789', N'Phòng TN&MT Hà Nội', '01', 'active', 1),
('00000000-0000-0000-0003-000000000004', '00000000-0000-0000-0001-000000000001', 'user1', 'user1@gmail.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', N'Lê Văn C', '0901234567', NULL, NULL, 'active', 1),
('00000000-0000-0000-0003-000000000005', '00000000-0000-0000-0001-000000000001', 'user2', 'user2@gmail.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', N'Phạm Thị D', '0902345678', NULL, NULL, 'active', 1),
('00000000-0000-0000-0003-000000000006', '00000000-0000-0000-0001-000000000001', 'user3', 'user3@gmail.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', N'Hoàng Văn E', '0903456789', NULL, NULL, 'active', 1),
('00000000-0000-0000-0003-000000000007', '00000000-0000-0000-0001-000000000001', 'user4', 'user4@gmail.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', N'Đặng Văn F', '0904567890', NULL, NULL, 'active', 1),
('00000000-0000-0000-0003-000000000008', '00000000-0000-0000-0001-000000000001', 'user5', 'user5@gmail.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', N'Võ Thị G', '0905678901', NULL, NULL, 'active', 1);

PRINT N'✓ Schema and accounts created - Run database_full_part2.sql next';
GO
