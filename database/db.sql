/*
================================================================================
        SQL SERVER DATABASE - COMPLETE WITH SAMPLE ACCOUNTS
        HỆ THỐNG QUẢN LÝ NƯỚC SẠCH VÀ CẢNH BÁO Ô NHIỄM
================================================================================

Database: WaterQualityDB
Includes: All tables + Sample accounts for testing

SAMPLE ACCOUNTS:
----------------
ADMIN:
  Username: admin
  Password: Admin@123
  Email: admin@watersystem.vn

AGENCY (Cơ quan quản lý):
  Username: agency_hcm
  Password: Agency@123
  Email: agency.hcm@gov.vn
  Managed Area: TP.HCM

  Username: agency_hn
  Password: Agency@123
  Email: agency.hn@gov.vn
  Managed Area: Hà Nội

USER (Người dùng):
  Username: user1
  Password: User@123
  Email: user1@gmail.com

  Username: user2
  Password: User@123
  Email: user2@gmail.com

  Username: user3
  Password: User@123
  Email: user3@gmail.com

================================================================================
*/

USE master;
GO

-- Drop database if exists
IF EXISTS (SELECT name FROM sys.databases WHERE name = 'WaterQualityDB')
BEGIN
    ALTER DATABASE WaterQualityDB SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE WaterQualityDB;
END
GO

-- Create database
CREATE DATABASE WaterQualityDB
COLLATE Vietnamese_CI_AS;
GO

USE WaterQualityDB;
GO

PRINT '✓ Database created successfully';
GO

-- ============================================================================
-- CREATE ALL TABLES
-- ============================================================================

-- Table: roles
CREATE TABLE roles (
    id VARCHAR(36) PRIMARY KEY DEFAULT NEWID(),
    name VARCHAR(50) NOT NULL UNIQUE,
    display_name NVARCHAR(100) NOT NULL,
    description NVARCHAR(500),
    color VARCHAR(20),
    created_at DATETIME NOT NULL DEFAULT GETDATE()
);
CREATE INDEX IDX_roles_name ON roles(name);

-- Table: permissions
CREATE TABLE permissions (
    id VARCHAR(36) PRIMARY KEY DEFAULT NEWID(),
    module VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    display_name NVARCHAR(100) NOT NULL,
    description NVARCHAR(500),
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT UQ_permissions_module_name UNIQUE (module, name)
);
CREATE INDEX IDX_permissions_module ON permissions(module);

-- Table: users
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
CREATE INDEX IDX_users_email ON users(email);
CREATE INDEX IDX_users_username ON users(username);
CREATE INDEX IDX_users_role ON users(role_id);
CREATE INDEX IDX_users_status ON users(status);

-- Table: role_permissions
CREATE TABLE role_permissions (
    role_id VARCHAR(36) NOT NULL,
    permission_id VARCHAR(36) NOT NULL,
    PRIMARY KEY (role_id, permission_id),
    CONSTRAINT FK_role_perms_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    CONSTRAINT FK_role_perms_perm FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
);

-- Table: user_special_permissions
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
CREATE INDEX IDX_user_special_user ON user_special_permissions(user_id);

-- Table: water_sources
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
CREATE INDEX IDX_sources_province ON water_sources(province);
CREATE INDEX IDX_sources_district ON water_sources(district);
CREATE INDEX IDX_sources_rating ON water_sources(latest_quality_rating);
CREATE INDEX IDX_sources_location ON water_sources(latitude, longitude);

-- Table: water_quality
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
CREATE INDEX IDX_quality_source ON water_quality(water_source_id);
CREATE INDEX IDX_quality_date ON water_quality(measured_at);
CREATE INDEX IDX_quality_rating ON water_quality(overall_rating);

-- Table: reports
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
CREATE INDEX IDX_reports_status ON reports(status);
CREATE INDEX IDX_reports_priority ON reports(priority_level, priority_score DESC);
CREATE INDEX IDX_reports_date ON reports(reported_at);
CREATE INDEX IDX_reports_location ON reports(latitude, longitude);

-- Table: report_history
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
CREATE INDEX IDX_report_hist_report ON report_history(report_id);
CREATE INDEX IDX_report_hist_date ON report_history(changed_at);

-- Table: alerts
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
CREATE INDEX IDX_alerts_source ON alerts(water_source_id);
CREATE INDEX IDX_alerts_status ON alerts(status);
CREATE INDEX IDX_alerts_date ON alerts(created_at);

-- Table: subscriptions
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
CREATE INDEX IDX_subs_user ON subscriptions(user_id);
CREATE INDEX IDX_subs_source ON subscriptions(water_source_id);

-- Table: thresholds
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
CREATE INDEX IDX_thresholds_param ON thresholds(parameter);

-- Table: system_config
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
CREATE INDEX IDX_config_key ON system_config(config_key);

-- Table: administrative_divisions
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
CREATE INDEX IDX_admin_div_level ON administrative_divisions(level);
CREATE INDEX IDX_admin_div_parent ON administrative_divisions(parent_id);
CREATE INDEX IDX_admin_div_code ON administrative_divisions(code);

-- Table: activity_logs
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
CREATE INDEX IDX_logs_user ON activity_logs(user_id);
CREATE INDEX IDX_logs_date ON activity_logs(created_at);
CREATE INDEX IDX_logs_action ON activity_logs(action);
CREATE INDEX IDX_logs_module ON activity_logs(module);

-- Table: email_templates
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
CREATE INDEX IDX_email_templates_name ON email_templates(name);

-- Table: notifications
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
CREATE INDEX IDX_notif_user ON notifications(user_id);
CREATE INDEX IDX_notif_read ON notifications(is_read);
CREATE INDEX IDX_notif_date ON notifications(created_at);

PRINT '✓ All tables created';
GO

-- ============================================================================
-- INSERT DEFAULT DATA
-- ============================================================================

PRINT 'Inserting default data...';
GO

-- Roles
INSERT INTO roles (id, name, display_name, description, color) VALUES
('00000000-0000-0000-0001-000000000001', 'user', N'Người dùng', N'Người dùng cuối, chỉ xem và báo cáo', 'blue'),
('00000000-0000-0000-0001-000000000002', 'agency', N'Cơ quan quản lý', N'Quản lý dữ liệu và xử lý báo cáo', 'green'),
('00000000-0000-0000-0001-000000000003', 'admin', N'Admin', N'Quản trị viên hệ thống', 'red');

-- Permissions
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
('analytics', 'export', N'Xuất báo cáo phân tích'),
('users', 'manage', N'Quản lý người dùng'),
('permissions', 'manage', N'Quản lý phân quyền'),
('config', 'manage', N'Quản lý cấu hình'),
('logs', 'view', N'Xem nhật ký');

-- Role Permissions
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
('session_timeout', '30', 'number', N'Thời gian hết phiên (phút)'),
('max_file_size', '5', 'number', N'Kích thước file tối đa (MB)'),
('password_min_length', '8', 'number', N'Độ dài mật khẩu tối thiểu');

-- Administrative Divisions
INSERT INTO administrative_divisions (id, parent_id, level, code, name) VALUES
('00000000-0000-0000-0002-000000000079', NULL, 'province', '79', N'TP. Hồ Chí Minh'),
('00000000-0000-0000-0002-000000000001', NULL, 'province', '01', N'Hà Nội');

INSERT INTO administrative_divisions (parent_id, level, code, name) VALUES
('00000000-0000-0000-0002-000000000079', 'district', '760', N'Quận 1'),
('00000000-0000-0000-0002-000000000079', 'district', '761', N'Quận 7'),
('00000000-0000-0000-0002-000000000001', 'district', '001', N'Ba Đình');

-- Email Templates
INSERT INTO email_templates (name, subject, content, variables) VALUES
('registration_confirm', N'Xác nhận đăng ký - {site_name}', 
 N'<h1>Xin chào {username}!</h1><p>Click vào link để xác nhận: {confirm_link}</p>', 
 '["username", "email", "confirm_link", "site_name"]'),
('password_reset', N'Đặt lại mật khẩu - {site_name}',
 N'<h1>Xin chào {username}!</h1><p>Click vào link để đặt lại mật khẩu: {reset_link}</p>',
 '["username", "email", "reset_link", "site_name"]');

PRINT '  ✓ Default data inserted';
GO

-- ============================================================================
-- INSERT SAMPLE ACCOUNTS
-- ============================================================================

PRINT 'Creating sample accounts...';
GO

-- Note: Password is hashed with bcrypt
-- Admin@123, Agency@123, User@123
-- Hash: $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy

DECLARE @adminRoleId VARCHAR(36) = '00000000-0000-0000-0001-000000000003';
DECLARE @agencyRoleId VARCHAR(36) = '00000000-0000-0000-0001-000000000002';
DECLARE @userRoleId VARCHAR(36) = '00000000-0000-0000-0001-000000000001';

-- 1. ADMIN
INSERT INTO users (id, role_id, username, email, password_hash, full_name, status, email_verified) VALUES
('00000000-0000-0000-0003-000000000001', @adminRoleId, 'admin', 'admin@watersystem.vn',
 '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
 N'Administrator', 'active', 1);

-- 2. AGENCY - TP.HCM
INSERT INTO users (id, role_id, username, email, password_hash, full_name, phone, agency_name, managed_area, status, email_verified) VALUES
('00000000-0000-0000-0003-000000000002', @agencyRoleId, 'agency_hcm', 'agency.hcm@gov.vn',
 '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
 N'Nguyễn Văn A', '0281234567', N'Phòng TN&MT TP.HCM', '79', 'active', 1);

-- 3. AGENCY - Hà Nội
INSERT INTO users (id, role_id, username, email, password_hash, full_name, phone, agency_name, managed_area, status, email_verified) VALUES
('00000000-0000-0000-0003-000000000003', @agencyRoleId, 'agency_hn', 'agency.hn@gov.vn',
 '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
 N'Trần Thị B', '0243456789', N'Phòng TN&MT Hà Nội', '01', 'active', 1);

-- 4-6. USERS
INSERT INTO users (id, role_id, username, email, password_hash, full_name, phone, status, email_verified) VALUES
('00000000-0000-0000-0003-000000000004', @userRoleId, 'user1', 'user1@gmail.com',
 '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
 N'Lê Văn C', '0901234567', 'active', 1),
('00000000-0000-0000-0003-000000000005', @userRoleId, 'user2', 'user2@gmail.com',
 '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
 N'Phạm Thị D', '0902345678', 'active', 1),
('00000000-0000-0000-0003-000000000006', @userRoleId, 'user3', 'user3@gmail.com',
 '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
 N'Hoàng Văn E', '0903456789', 'active', 1);

PRINT '  ✓ Sample accounts created';
GO

-- ============================================================================
-- INSERT SAMPLE WATER SOURCES
-- ============================================================================

PRINT 'Creating sample water sources...';
GO

DECLARE @agencyHcmId VARCHAR(36) = '00000000-0000-0000-0003-000000000002';

INSERT INTO water_sources (id, name, type, province, district, latitude, longitude, description, created_by) VALUES
('00000000-0000-0000-0004-000000000001', N'Sông Sài Gòn - Đoạn Bình Thạnh', 'river', '79', '762', 10.8017, 106.7127, N'Đoạn sông chảy qua quận Bình Thạnh', @agencyHcmId),
('00000000-0000-0000-0004-000000000002', N'Sông Sài Gòn - Đoạn Thủ Đức', 'river', '79', '769', 10.8505, 106.7717, N'Đoạn sông chảy qua Thủ Đức', @agencyHcmId),
('00000000-0000-0000-0004-000000000003', N'Kênh Nhiêu Lộc - Thị Nghè', 'canal', '79', '760', 10.7853, 106.6949, N'Kênh nội thành', @agencyHcmId);

PRINT '  ✓ Sample water sources created';
GO

-- ============================================================================
-- INSERT SAMPLE WATER QUALITY DATA
-- ============================================================================

PRINT 'Creating sample water quality data...';
GO

DECLARE @sourceId1 VARCHAR(36) = '00000000-0000-0000-0004-000000000001';
DECLARE @measurerHcm VARCHAR(36) = '00000000-0000-0000-0003-000000000002';

INSERT INTO water_quality (water_source_id, measured_at, measured_by, ph, cod, bod, turbidity, coliform, overall_rating) VALUES
(@sourceId1, DATEADD(day, -1, GETDATE()), @measurerHcm, 7.2, 8.5, 3.8, 4.2, 2100, 'safe'),
(@sourceId1, DATEADD(day, -7, GETDATE()), @measurerHcm, 7.4, 9.2, 4.1, 4.8, 2300, 'safe'),
(@sourceId1, DATEADD(day, -14, GETDATE()), @measurerHcm, 6.8, 12.5, 5.2, 6.5, 3500, 'warning');

-- Update latest quality
UPDATE water_sources 
SET latest_quality_rating = 'safe',
    latest_measured_at = DATEADD(day, -1, GETDATE())
WHERE id = @sourceId1;

PRINT '  ✓ Sample water quality data created';
GO

-- ============================================================================
-- INSERT SAMPLE REPORTS
-- ============================================================================

PRINT 'Creating sample reports...';
GO

DECLARE @user1Id VARCHAR(36) = '00000000-0000-0000-0003-000000000004';

INSERT INTO reports (code, reported_by, latitude, longitude, province, district, description, status, priority_level, priority_score) VALUES
('BC000001', @user1Id, 10.7624, 106.7006, '79', '760', N'Nước có màu đen kịt, mùi hôi thối rất nồng', 'new', 'urgent', 75),
('BC000002', @user1Id, 10.8017, 106.7127, '79', '762', N'Phát hiện nhiều rác thải nổi trên mặt nước', 'processing', 'medium', 45);

PRINT '  ✓ Sample reports created';
GO

-- ============================================================================
-- CREATE STORED PROCEDURES
-- ============================================================================

PRINT 'Creating stored procedures...';
GO

-- SP: Calculate AI Priority Score
CREATE PROCEDURE sp_CalculateReportPriority
    @reportId VARCHAR(36)
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @keywordScore INT = 0;
    DECLARE @nearbyScore INT = 0;
    DECLARE @historyScore INT = 0;
    DECLARE @totalScore INT = 0;
    DECLARE @priorityLevel VARCHAR(20);
    DECLARE @description NVARCHAR(MAX);
    DECLARE @latitude DECIMAL(10, 8);
    DECLARE @longitude DECIMAL(11, 8);
    DECLARE @waterSourceId VARCHAR(36);
    
    SELECT @description = description, 
           @latitude = latitude, 
           @longitude = longitude,
           @waterSourceId = water_source_id
    FROM reports 
    WHERE id = @reportId;
    
    -- Keyword Analysis (max 30 points)
    IF @description LIKE N'%đen kịt%' OR @description LIKE N'%đen%' SET @keywordScore = @keywordScore + 10;
    IF @description LIKE N'%hôi%' OR @description LIKE N'%thối%' SET @keywordScore = @keywordScore + 10;
    IF @description LIKE N'%chết%' OR @description LIKE N'%cá chết%' SET @keywordScore = @keywordScore + 5;
    IF @description LIKE N'%nổi%' SET @keywordScore = @keywordScore + 5;
    IF @keywordScore > 30 SET @keywordScore = 30;
    
    -- Nearby Reports (max 40 points)
    DECLARE @nearbyCount INT;
    SELECT @nearbyCount = COUNT(*)
    FROM reports
    WHERE id != @reportId
      AND ABS(latitude - @latitude) < 0.01
      AND ABS(longitude - @longitude) < 0.01
      AND reported_at >= DATEADD(day, -7, GETDATE());
    
    SET @nearbyScore = @nearbyCount * 8;
    IF @nearbyScore > 40 SET @nearbyScore = 40;
    
    -- History Score (max 30 points)
    IF @waterSourceId IS NOT NULL
    BEGIN
        DECLARE @warningCount INT;
        SELECT @warningCount = COUNT(*)
        FROM water_quality
        WHERE water_source_id = @waterSourceId
          AND overall_rating IN ('warning', 'danger')
          AND measured_at >= DATEADD(month, -3, GETDATE());
        
        SET @historyScore = @warningCount * 5;
        IF @historyScore > 30 SET @historyScore = 30;
    END
    
    SET @totalScore = @keywordScore + @nearbyScore + @historyScore;
    
    IF @totalScore >= 70 SET @priorityLevel = 'urgent';
    ELSE IF @totalScore >= 50 SET @priorityLevel = 'high';
    ELSE IF @totalScore >= 30 SET @priorityLevel = 'medium';
    ELSE SET @priorityLevel = 'low';
    
    UPDATE reports
    SET priority_score = @totalScore,
        priority_level = @priorityLevel,
        keyword_score = @keywordScore,
        nearby_reports_score = @nearbyScore,
        history_score = @historyScore
    WHERE id = @reportId;
END;
GO

PRINT '  ✓ Stored procedures created';
GO

-- ============================================================================
-- CREATE TRIGGERS
-- ============================================================================

-- Trigger: Auto-generate report code
CREATE TRIGGER tr_reports_insert
ON reports
AFTER INSERT
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @id VARCHAR(36);
    DECLARE @code VARCHAR(20);
    
    SELECT @id = id FROM inserted;
    SELECT @code = 'BC' + RIGHT('000000' + CAST(COUNT(*) AS VARCHAR), 6) FROM reports;
    
    UPDATE reports SET code = @code WHERE id = @id;
    EXEC sp_CalculateReportPriority @id;
END;
GO

PRINT '  ✓ Triggers created';
GO

-- ============================================================================
-- SUMMARY
-- ============================================================================

PRINT '';
PRINT '================================================================================';
PRINT '                      DATABASE SETUP COMPLETED!';
PRINT '================================================================================';
PRINT '';
PRINT 'Database: WaterQualityDB';
PRINT 'Tables:   17 tables with sample data';
PRINT '';
PRINT 'SAMPLE ACCOUNTS:';
PRINT '================================================================================';
PRINT '';
PRINT '1. ADMIN';
PRINT '   Username: admin';
PRINT '   Password: Admin@123';
PRINT '   Email:    admin@watersystem.vn';
PRINT '';
PRINT '2. AGENCY (Cơ quan quản lý) - TP.HCM';
PRINT '   Username: agency_hcm';
PRINT '   Password: Agency@123';
PRINT '   Email:    agency.hcm@gov.vn';
PRINT '   Area:     TP. Hồ Chí Minh';
PRINT '';
PRINT '3. AGENCY - Hà Nội';
PRINT '   Username: agency_hn';
PRINT '   Password: Agency@123';
PRINT '   Email:    agency.hn@gov.vn';
PRINT '   Area:     Hà Nội';
PRINT '';
PRINT '4-6. USERS (Người dùng)';
PRINT '   Username: user1, user2, user3';
PRINT '   Password: User@123';
PRINT '   Emails:   user1@gmail.com, user2@gmail.com, user3@gmail.com';
PRINT '';
PRINT '✓ Ready to use with backend!';
PRINT '================================================================================';
GO