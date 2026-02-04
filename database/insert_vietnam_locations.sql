-- =============================================
-- Insert 63 Provinces/Cities of Vietnam
-- Based on official data from General Statistics Office
-- =============================================

USE WaterQualityDB;
GO

-- Clear existing administrative divisions
DELETE FROM administrative_divisions;
GO

-- Insert 63 Provinces/Cities
INSERT INTO administrative_divisions (id, code, name, level, parent_id, created_at) VALUES
-- Northern Region
(NEWID(), '01', N'Hà Nội', 'province', NULL, GETDATE()),
(NEWID(), '02', N'Hà Giang', 'province', NULL, GETDATE()),
(NEWID(), '04', N'Cao Bằng', 'province', NULL, GETDATE()),
(NEWID(), '06', N'Bắc Kạn', 'province', NULL, GETDATE()),
(NEWID(), '08', N'Tuyên Quang', 'province', NULL, GETDATE()),
(NEWID(), '10', N'Lào Cai', 'province', NULL, GETDATE()),
(NEWID(), '11', N'Điện Biên', 'province', NULL, GETDATE()),
(NEWID(), '12', N'Lai Châu', 'province', NULL, GETDATE()),
(NEWID(), '14', N'Sơn La', 'province', NULL, GETDATE()),
(NEWID(), '15', N'Yên Bái', 'province', NULL, GETDATE()),
(NEWID(), '17', N'Hoà Bình', 'province', NULL, GETDATE()),
(NEWID(), '19', N'Thái Nguyên', 'province', NULL, GETDATE()),
(NEWID(), '20', N'Lạng Sơn', 'province', NULL, GETDATE()),
(NEWID(), '22', N'Quảng Ninh', 'province', NULL, GETDATE()),
(NEWID(), '24', N'Bắc Giang', 'province', NULL, GETDATE()),
(NEWID(), '25', N'Phú Thọ', 'province', NULL, GETDATE()),
(NEWID(), '26', N'Vĩnh Phúc', 'province', NULL, GETDATE()),
(NEWID(), '27', N'Bắc Ninh', 'province', NULL, GETDATE()),
(NEWID(), '30', N'Hải Dương', 'province', NULL, GETDATE()),
(NEWID(), '31', N'Hải Phòng', 'province', NULL, GETDATE()),
(NEWID(), '33', N'Hưng Yên', 'province', NULL, GETDATE()),
(NEWID(), '34', N'Thái Bình', 'province', NULL, GETDATE()),
(NEWID(), '35', N'Hà Nam', 'province', NULL, GETDATE()),
(NEWID(), '36', N'Nam Định', 'province', NULL, GETDATE()),
(NEWID(), '37', N'Ninh Bình', 'province', NULL, GETDATE()),

-- Central Region
(NEWID(), '38', N'Thanh Hóa', 'province', NULL, GETDATE()),
(NEWID(), '40', N'Nghệ An', 'province', NULL, GETDATE()),
(NEWID(), '42', N'Hà Tĩnh', 'province', NULL, GETDATE()),
(NEWID(), '44', N'Quảng Bình', 'province', NULL, GETDATE()),
(NEWID(), '45', N'Quảng Trị', 'province', NULL, GETDATE()),
(NEWID(), '46', N'Thừa Thiên Huế', 'province', NULL, GETDATE()),
(NEWID(), '48', N'Đà Nẵng', 'province', NULL, GETDATE()),
(NEWID(), '49', N'Quảng Nam', 'province', NULL, GETDATE()),
(NEWID(), '51', N'Quảng Ngãi', 'province', NULL, GETDATE()),
(NEWID(), '52', N'Bình Định', 'province', NULL, GETDATE()),
(NEWID(), '54', N'Phú Yên', 'province', NULL, GETDATE()),
(NEWID(), '56', N'Khánh Hòa', 'province', NULL, GETDATE()),
(NEWID(), '58', N'Ninh Thuận', 'province', NULL, GETDATE()),
(NEWID(), '60', N'Bình Thuận', 'province', NULL, GETDATE()),

-- Central Highlands
(NEWID(), '62', N'Kon Tum', 'province', NULL, GETDATE()),
(NEWID(), '64', N'Gia Lai', 'province', NULL, GETDATE()),
(NEWID(), '66', N'Đắk Lắk', 'province', NULL, GETDATE()),
(NEWID(), '67', N'Đắk Nông', 'province', NULL, GETDATE()),
(NEWID(), '68', N'Lâm Đồng', 'province', NULL, GETDATE()),

-- Southern Region
(NEWID(), '70', N'Bình Phước', 'province', NULL, GETDATE()),
(NEWID(), '72', N'Tây Ninh', 'province', NULL, GETDATE()),
(NEWID(), '74', N'Bình Dương', 'province', NULL, GETDATE()),
(NEWID(), '75', N'Đồng Nai', 'province', NULL, GETDATE()),
(NEWID(), '77', N'Bà Rịa - Vũng Tàu', 'province', NULL, GETDATE()),
(NEWID(), '79', N'TP. Hồ Chí Minh', 'province', NULL, GETDATE()),
(NEWID(), '80', N'Long An', 'province', NULL, GETDATE()),
(NEWID(), '82', N'Tiền Giang', 'province', NULL, GETDATE()),
(NEWID(), '83', N'Bến Tre', 'province', NULL, GETDATE()),
(NEWID(), '84', N'Trà Vinh', 'province', NULL, GETDATE()),
(NEWID(), '86', N'Vĩnh Long', 'province', NULL, GETDATE()),
(NEWID(), '87', N'Đồng Tháp', 'province', NULL, GETDATE()),
(NEWID(), '89', N'An Giang', 'province', NULL, GETDATE()),
(NEWID(), '91', N'Kiên Giang', 'province', NULL, GETDATE()),
(NEWID(), '92', N'Cần Thơ', 'province', NULL, GETDATE()),
(NEWID(), '93', N'Hậu Giang', 'province', NULL, GETDATE()),
(NEWID(), '94', N'Sóc Trăng', 'province', NULL, GETDATE()),
(NEWID(), '95', N'Bạc Liêu', 'province', NULL, GETDATE()),
(NEWID(), '96', N'Cà Mau', 'province', NULL, GETDATE());

PRINT 'Inserted 63 provinces successfully';
GO

-- Insert sample districts for major cities
DECLARE @HanoiId UNIQUEIDENTIFIER = (SELECT id FROM administrative_divisions WHERE code = '01');
DECLARE @HCMId UNIQUEIDENTIFIER = (SELECT id FROM administrative_divisions WHERE code = '79');
DECLARE @DaNangId UNIQUEIDENTIFIER = (SELECT id FROM administrative_divisions WHERE code = '48');
DECLARE @CanThoId UNIQUEIDENTIFIER = (SELECT id FROM administrative_divisions WHERE code = '92');

-- Hanoi Districts
INSERT INTO administrative_divisions (id, code, name, level, parent_id, created_at) VALUES
(NEWID(), '001', N'Ba Đình', 'district', @HanoiId, GETDATE()),
(NEWID(), '002', N'Hoàn Kiếm', 'district', @HanoiId, GETDATE()),
(NEWID(), '003', N'Tây Hồ', 'district', @HanoiId, GETDATE()),
(NEWID(), '004', N'Long Biên', 'district', @HanoiId, GETDATE()),
(NEWID(), '005', N'Cầu Giấy', 'district', @HanoiId, GETDATE()),
(NEWID(), '006', N'Đống Đa', 'district', @HanoiId, GETDATE()),
(NEWID(), '007', N'Hai Bà Trưng', 'district', @HanoiId, GETDATE()),
(NEWID(), '008', N'Hoàng Mai', 'district', @HanoiId, GETDATE()),
(NEWID(), '009', N'Thanh Xuân', 'district', @HanoiId, GETDATE()),
(NEWID(), '016', N'Sóc Sơn', 'district', @HanoiId, GETDATE()),
(NEWID(), '017', N'Đông Anh', 'district', @HanoiId, GETDATE()),
(NEWID(), '018', N'Gia Lâm', 'district', @HanoiId, GETDATE()),
(NEWID(), '019', N'Nam Từ Liêm', 'district', @HanoiId, GETDATE()),
(NEWID(), '020', N'Thanh Trì', 'district', @HanoiId, GETDATE()),
(NEWID(), '021', N'Bắc Từ Liêm', 'district', @HanoiId, GETDATE()),
(NEWID(), '250', N'Mê Linh', 'district', @HanoiId, GETDATE()),
(NEWID(), '268', N'Hà Đông', 'district', @HanoiId, GETDATE()),
(NEWID(), '269', N'Sơn Tây', 'district', @HanoiId, GETDATE()),
(NEWID(), '271', N'Ba Vì', 'district', @HanoiId, GETDATE()),
(NEWID(), '272', N'Phúc Thọ', 'district', @HanoiId, GETDATE()),
(NEWID(), '273', N'Đan Phượng', 'district', @HanoiId, GETDATE()),
(NEWID(), '274', N'Hoài Đức', 'district', @HanoiId, GETDATE()),
(NEWID(), '275', N'Quốc Oai', 'district', @HanoiId, GETDATE()),
(NEWID(), '276', N'Thạch Thất', 'district', @HanoiId, GETDATE()),
(NEWID(), '277', N'Chương Mỹ', 'district', @HanoiId, GETDATE()),
(NEWID(), '278', N'Thanh Oai', 'district', @HanoiId, GETDATE()),
(NEWID(), '279', N'Thường Tín', 'district', @HanoiId, GETDATE()),
(NEWID(), '280', N'Phú Xuyên', 'district', @HanoiId, GETDATE()),
(NEWID(), '281', N'Ứng Hòa', 'district', @HanoiId, GETDATE()),
(NEWID(), '282', N'Mỹ Đức', 'district', @HanoiId, GETDATE());

-- Ho Chi Minh City Districts
INSERT INTO administrative_divisions (id, code, name, level, parent_id, created_at) VALUES
(NEWID(), '760', N'Quận 1', 'district', @HCMId, GETDATE()),
(NEWID(), '761', N'Quận 12', 'district', @HCMId, GETDATE()),
(NEWID(), '764', N'Quận Gò Vấp', 'district', @HCMId, GETDATE()),
(NEWID(), '765', N'Quận Bình Thạnh', 'district', @HCMId, GETDATE()),
(NEWID(), '766', N'Quận Tân Bình', 'district', @HCMId, GETDATE()),
(NEWID(), '767', N'Quận Tân Phú', 'district', @HCMId, GETDATE()),
(NEWID(), '768', N'Quận Phú Nhuận', 'district', @HCMId, GETDATE()),
(NEWID(), '769', N'Thành phố Thủ Đức', 'district', @HCMId, GETDATE()),
(NEWID(), '770', N'Quận 3', 'district', @HCMId, GETDATE()),
(NEWID(), '771', N'Quận 10', 'district', @HCMId, GETDATE()),
(NEWID(), '772', N'Quận 11', 'district', @HCMId, GETDATE()),
(NEWID(), '773', N'Quận 4', 'district', @HCMId, GETDATE()),
(NEWID(), '774', N'Quận 5', 'district', @HCMId, GETDATE()),
(NEWID(), '775', N'Quận 6', 'district', @HCMId, GETDATE()),
(NEWID(), '776', N'Quận 8', 'district', @HCMId, GETDATE()),
(NEWID(), '777', N'Quận Bình Tân', 'district', @HCMId, GETDATE()),
(NEWID(), '778', N'Quận 7', 'district', @HCMId, GETDATE()),
(NEWID(), '783', N'Huyện Củ Chi', 'district', @HCMId, GETDATE()),
(NEWID(), '784', N'Huyện Hóc Môn', 'district', @HCMId, GETDATE()),
(NEWID(), '785', N'Huyện Bình Chánh', 'district', @HCMId, GETDATE()),
(NEWID(), '786', N'Huyện Nhà Bè', 'district', @HCMId, GETDATE()),
(NEWID(), '787', N'Huyện Cần Giờ', 'district', @HCMId, GETDATE());

-- Da Nang Districts
INSERT INTO administrative_divisions (id, code, name, level, parent_id, created_at) VALUES
(NEWID(), '490', N'Quận Liên Chiểu', 'district', @DaNangId, GETDATE()),
(NEWID(), '491', N'Quận Thanh Khê', 'district', @DaNangId, GETDATE()),
(NEWID(), '492', N'Quận Hải Châu', 'district', @DaNangId, GETDATE()),
(NEWID(), '493', N'Quận Sơn Trà', 'district', @DaNangId, GETDATE()),
(NEWID(), '494', N'Quận Ngũ Hành Sơn', 'district', @DaNangId, GETDATE()),
(NEWID(), '495', N'Quận Cẩm Lệ', 'district', @DaNangId, GETDATE()),
(NEWID(), '497', N'Huyện Hòa Vang', 'district', @DaNangId, GETDATE()),
(NEWID(), '498', N'Huyện Hoàng Sa', 'district', @DaNangId, GETDATE());

-- Can Tho Districts
INSERT INTO administrative_divisions (id, code, name, level, parent_id, created_at) VALUES
(NEWID(), '916', N'Quận Ninh Kiều', 'district', @CanThoId, GETDATE()),
(NEWID(), '917', N'Quận Ô Môn', 'district', @CanThoId, GETDATE()),
(NEWID(), '918', N'Quận Bình Thuỷ', 'district', @CanThoId, GETDATE()),
(NEWID(), '919', N'Quận Cái Răng', 'district', @CanThoId, GETDATE()),
(NEWID(), '923', N'Quận Thốt Nốt', 'district', @CanThoId, GETDATE()),
(NEWID(), '924', N'Huyện Vĩnh Thạnh', 'district', @CanThoId, GETDATE()),
(NEWID(), '925', N'Huyện Cờ Đỏ', 'district', @CanThoId, GETDATE()),
(NEWID(), '926', N'Huyện Phong Điền', 'district', @CanThoId, GETDATE()),
(NEWID(), '927', N'Huyện Thới Lai', 'district', @CanThoId, GETDATE());

-- Insert sample wards for Hoan Kiem District (Hanoi)
DECLARE @HoanKiemId UNIQUEIDENTIFIER = (SELECT id FROM administrative_divisions WHERE name = N'Hoàn Kiếm');

INSERT INTO administrative_divisions (id, code, name, level, parent_id, created_at) VALUES
(NEWID(), '00019', N'Phường Phúc Tân', 'ward', @HoanKiemId, GETDATE()),
(NEWID(), '00022', N'Phường Đồng Xuân', 'ward', @HoanKiemId, GETDATE()),
(NEWID(), '00025', N'Phường Hàng Mã', 'ward', @HoanKiemId, GETDATE()),
(NEWID(), '00028', N'Phường Hàng Buồm', 'ward', @HoanKiemId, GETDATE()),
(NEWID(), '00031', N'Phường Hàng Đào', 'ward', @HoanKiemId, GETDATE()),
(NEWID(), '00034', N'Phường Hàng Bồ', 'ward', @HoanKiemId, GETDATE()),
(NEWID(), '00037', N'Phường Cửa Đông', 'ward', @HoanKiemId, GETDATE()),
(NEWID(), '00040', N'Phường Lý Thái Tổ', 'ward', @HoanKiemId, GETDATE()),
(NEWID(), '00043', N'Phường Hàng Bạc', 'ward', @HoanKiemId, GETDATE()),
(NEWID(), '00046', N'Phường Hàng Gai', 'ward', @HoanKiemId, GETDATE()),
(NEWID(), '00049', N'Phường Chương Dương Độ', 'ward', @HoanKiemId, GETDATE()),
(NEWID(), '00052', N'Phường Hàng Trống', 'ward', @HoanKiemId, GETDATE()),
(NEWID(), '00055', N'Phường Cửa Nam', 'ward', @HoanKiemId, GETDATE()),
(NEWID(), '00058', N'Phường Hàng Bông', 'ward', @HoanKiemId, GETDATE()),
(NEWID(), '00061', N'Phường Tràng Tiền', 'ward', @HoanKiemId, GETDATE()),
(NEWID(), '00064', N'Phường Trần Hưng Đạo', 'ward', @HoanKiemId, GETDATE()),
(NEWID(), '00067', N'Phường Phan Chu Trinh', 'ward', @HoanKiemId, GETDATE()),
(NEWID(), '00070', N'Phường Hàng Bài', 'ward', @HoanKiemId, GETDATE());

PRINT 'Inserted sample districts and wards successfully';
GO

-- Verify count
SELECT 
    level,
    COUNT(*) as count
FROM administrative_divisions
GROUP BY level;
GO
