/*
================================================================================
    COMPLETE DATABASE WITH FULL TEST DATA - PART 2: DATA
    Run AFTER database_full_part1.sql
================================================================================
*/

USE WaterQualityDB;
GO

-- ============================================================================
-- WATER SOURCES (50 sources)
-- ============================================================================

DECLARE @agencyHcm VARCHAR(36) = '00000000-0000-0000-0003-000000000002';
DECLARE @agencyHn VARCHAR(36) = '00000000-0000-0000-0003-000000000003';

-- TP.HCM (15 sources)
INSERT INTO water_sources (id, name, type, province, district, latitude, longitude, description, capacity, latest_quality_rating, latest_measured_at, created_by) VALUES
('10000000-0000-0000-0004-000000000001', N'Sông Sài Gòn - Cầu Bình Lợi', 'river', '79', '762', 10.8217, 106.7227, N'Đoạn sông tại cầu Bình Lợi', 50000, 'safe', DATEADD(hour, -2, GETDATE()), @agencyHcm),
('10000000-0000-0000-0004-000000000002', N'Hồ Con Rùa', 'lake', '79', '760', 10.7842, 106.6916, N'Hồ nhân tạo trung tâm', 500, 'safe', DATEADD(hour, -5, GETDATE()), @agencyHcm),
('10000000-0000-0000-0004-000000000003', N'Kênh Tàu Hủ', 'canal', '79', '764', 10.7485, 106.6289, N'Kênh nội thành Q6', 8000, 'warning', DATEADD(day, -1, GETDATE()), @agencyHcm),
('10000000-0000-0000-0004-000000000004', N'Sông Đồng Nai - Cát Lái', 'river', '79', '769', 10.7654, 106.8123, N'Đoạn sông tại Cát Lái', 100000, 'safe', DATEADD(hour, -8, GETDATE()), @agencyHcm),
('10000000-0000-0000-0004-000000000005', N'Kênh Tân Hóa - Lò Gốm', 'canal', '79', '766', 10.7635, 106.6415, N'Kênh đã được cải tạo', 5000, 'safe', DATEADD(day, -2, GETDATE()), @agencyHcm),
('10000000-0000-0000-0004-000000000006', N'Giếng khoan Củ Chi', 'well', '79', '783', 11.0234, 106.5123, N'Giếng khoan nông nghiệp', 100, 'safe', DATEADD(day, -3, GETDATE()), @agencyHcm),
('10000000-0000-0000-0004-000000000007', N'Suối Xuân Trường', 'stream', '79', '784', 10.8912, 106.5789, N'Suối tự nhiên Hóc Môn', 200, 'warning', DATEADD(day, -1, GETDATE()), @agencyHcm),
('10000000-0000-0000-0004-000000000008', N'Hồ Kỳ Hòa', 'lake', '79', '768', 10.7695, 106.6612, N'Hồ công viên Kỳ Hòa', 300, 'safe', DATEADD(hour, -12, GETDATE()), @agencyHcm),
('10000000-0000-0000-0004-000000000009', N'Rạch Bến Nghé', 'canal', '79', '760', 10.7712, 106.7056, N'Rạch trung tâm Q1', 3000, 'danger', DATEADD(hour, -6, GETDATE()), @agencyHcm),
('10000000-0000-0000-0004-000000000010', N'Hồ Bán Nguyệt PMH', 'lake', '79', '761', 10.7289, 106.7145, N'Hồ Phú Mỹ Hưng', 800, 'safe', DATEADD(hour, -4, GETDATE()), @agencyHcm),
('10000000-0000-0000-0004-000000000025', N'Sông Sài Gòn - Thủ Thiêm', 'river', '79', '769', 10.7867, 106.7234, N'Đoạn sông Thủ Thiêm', 60000, 'safe', DATEADD(hour, -3, GETDATE()), @agencyHcm),
('10000000-0000-0000-0004-000000000026', N'Kênh Nhiêu Lộc', 'canal', '79', '768', 10.7923, 106.6823, N'Kênh Nhiêu Lộc cải tạo', 4000, 'safe', DATEADD(hour, -5, GETDATE()), @agencyHcm),
('10000000-0000-0000-0004-000000000027', N'Hồ Văn Thánh', 'lake', '79', '762', 10.8123, 106.7012, N'Hồ nhỏ Bình Thạnh', 200, 'safe', DATEADD(day, -2, GETDATE()), @agencyHcm),
('10000000-0000-0000-0004-000000000028', N'Giếng khoan Nhà Bè', 'well', '79', '785', 10.6534, 106.7456, N'Giếng khoan Nhà Bè', 80, 'safe', DATEADD(day, -4, GETDATE()), @agencyHcm),
('10000000-0000-0000-0004-000000000029', N'Rạch Thị Nghè', 'canal', '79', '760', 10.7889, 106.6978, N'Rạch Thị Nghè', 2500, 'warning', DATEADD(day, -1, GETDATE()), @agencyHcm);

-- Hà Nội (15 sources)
INSERT INTO water_sources (id, name, type, province, district, latitude, longitude, description, capacity, latest_quality_rating, latest_measured_at, created_by) VALUES
('10000000-0000-0000-0004-000000000011', N'Hồ Hoàn Kiếm', 'lake', '01', '001', 21.0285, 105.8542, N'Hồ biểu tượng Thủ đô', 600, 'safe', DATEADD(hour, -3, GETDATE()), @agencyHn),
('10000000-0000-0000-0004-000000000012', N'Hồ Tây', 'lake', '01', '003', 21.0535, 105.8234, N'Hồ nước ngọt lớn nhất', 5000, 'warning', DATEADD(day, -1, GETDATE()), @agencyHn),
('10000000-0000-0000-0004-000000000013', N'Sông Hồng - Long Biên', 'river', '01', '002', 21.0425, 105.8612, N'Sông Hồng tại cầu Long Biên', 200000, 'safe', DATEADD(hour, -6, GETDATE()), @agencyHn),
('10000000-0000-0000-0004-000000000014', N'Sông Tô Lịch', 'river', '01', '005', 21.0156, 105.8078, N'Sông nội đô', 10000, 'danger', DATEADD(hour, -2, GETDATE()), @agencyHn),
('10000000-0000-0000-0004-000000000015', N'Hồ Trúc Bạch', 'lake', '01', '001', 21.0445, 105.8412, N'Hồ nhỏ cạnh Hồ Tây', 200, 'safe', DATEADD(day, -2, GETDATE()), @agencyHn),
('10000000-0000-0000-0004-000000000016', N'Giếng Đường Lâm', 'well', '01', '275', 21.1534, 105.4623, N'Giếng cổ làng Đường Lâm', 50, 'safe', DATEADD(day, -5, GETDATE()), @agencyHn),
('10000000-0000-0000-0004-000000000017', N'Suối Yến Chùa Hương', 'stream', '01', '278', 20.6178, 105.7456, N'Suối khu Chùa Hương', 500, 'safe', DATEADD(day, -3, GETDATE()), @agencyHn),
('10000000-0000-0000-0004-000000000018', N'Hồ Thiền Quang', 'lake', '01', '006', 21.0178, 105.8489, N'Hồ Hai Bà Trưng', 150, 'safe', DATEADD(hour, -8, GETDATE()), @agencyHn),
('10000000-0000-0000-0004-000000000019', N'Sông Nhuệ', 'river', '01', '009', 21.0089, 105.7812, N'Sông Nhuệ Nam Từ Liêm', 15000, 'warning', DATEADD(day, -1, GETDATE()), @agencyHn),
('10000000-0000-0000-0004-000000000020', N'Hồ Định Công', 'lake', '01', '008', 20.9856, 105.8312, N'Hồ điều hòa', 400, 'safe', DATEADD(hour, -10, GETDATE()), @agencyHn),
('10000000-0000-0000-0004-000000000030', N'Hồ Bảy Mẫu', 'lake', '01', '006', 21.0134, 105.8456, N'Hồ công viên Thống Nhất', 350, 'safe', DATEADD(hour, -4, GETDATE()), @agencyHn),
('10000000-0000-0000-0004-000000000031', N'Sông Kim Ngưu', 'river', '01', '007', 21.0023, 105.8534, N'Sông nội đô', 8000, 'warning', DATEADD(day, -1, GETDATE()), @agencyHn),
('10000000-0000-0000-0004-000000000032', N'Hồ Linh Đàm', 'lake', '01', '008', 20.9712, 105.8234, N'Hồ khu đô thị', 600, 'safe', DATEADD(hour, -6, GETDATE()), @agencyHn),
('10000000-0000-0000-0004-000000000033', N'Giếng làng Cổ Loa', 'well', '01', '017', 21.1145, 105.8723, N'Giếng cổ', 40, 'safe', DATEADD(day, -7, GETDATE()), @agencyHn),
('10000000-0000-0000-0004-000000000034', N'Suối Hai Ba Vì', 'stream', '01', '275', 21.0789, 105.3456, N'Suối tự nhiên Ba Vì', 300, 'safe', DATEADD(day, -4, GETDATE()), @agencyHn);

-- Đà Nẵng (5 sources)
INSERT INTO water_sources (name, type, province, district, latitude, longitude, description, capacity, latest_quality_rating, latest_measured_at, created_by) VALUES
(N'Sông Hàn - Cầu Rồng', 'river', '48', '490', 16.0610, 108.2285, N'Sông tại cầu Rồng', 80000, 'safe', DATEADD(hour, -3, GETDATE()), @agencyHcm),
(N'Hồ Thạc Gián', 'lake', '48', '492', 16.0412, 108.2156, N'Hồ điều hòa trung tâm', 400, 'safe', DATEADD(day, -1, GETDATE()), @agencyHcm),
(N'Vùng biển Mỹ Khê', 'river', '48', '491', 16.0544, 108.2478, N'Vùng ven biển', 150000, 'safe', DATEADD(hour, -5, GETDATE()), @agencyHcm),
(N'Sông Cu Đê', 'river', '48', '497', 16.1234, 108.0567, N'Sông Cu Đê', 25000, 'safe', DATEADD(day, -2, GETDATE()), @agencyHcm),
(N'Hồ Hòa Trung', 'lake', '48', '492', 16.0234, 108.1678, N'Hồ Hòa Trung', 250, 'warning', DATEADD(day, -1, GETDATE()), @agencyHcm);

-- Cần Thơ (5 sources)
INSERT INTO water_sources (name, type, province, district, latitude, longitude, description, capacity, latest_quality_rating, latest_measured_at, created_by) VALUES
(N'Sông Hậu - Ninh Kiều', 'river', '92', '916', 10.0341, 105.7845, N'Sông Hậu bến Ninh Kiều', 120000, 'safe', DATEADD(hour, -4, GETDATE()), @agencyHcm),
(N'Kênh Xáng Xà No', 'canal', '92', '918', 9.9823, 105.6234, N'Kênh thủy lợi', 15000, 'warning', DATEADD(day, -1, GETDATE()), @agencyHcm),
(N'Rạch Cái Khế', 'canal', '92', '916', 10.0256, 105.7623, N'Rạch nội thành', 3000, 'safe', DATEADD(hour, -8, GETDATE()), @agencyHcm),
(N'Sông Cần Thơ', 'river', '92', '916', 10.0412, 105.7712, N'Sông Cần Thơ', 45000, 'safe', DATEADD(hour, -5, GETDATE()), @agencyHcm),
(N'Hồ Xáng Thổi', 'lake', '92', '916', 10.0189, 105.7534, N'Hồ công viên', 180, 'safe', DATEADD(day, -3, GETDATE()), @agencyHcm);

-- Other provinces (10 sources)
INSERT INTO water_sources (name, type, province, district, latitude, longitude, description, capacity, latest_quality_rating, latest_measured_at, created_by) VALUES
(N'Sông Sài Gòn - Thủ Dầu Một', 'river', '74', '718', 10.9804, 106.6519, N'Sông tại Bình Dương', 70000, 'safe', DATEADD(hour, -6, GETDATE()), @agencyHcm),
(N'Hồ Dĩ An', 'lake', '74', '724', 10.8912, 106.7623, N'Hồ công nghiệp', 600, 'warning', DATEADD(day, -2, GETDATE()), @agencyHcm),
(N'Sông Đồng Nai - Biên Hòa', 'river', '75', '731', 10.9574, 106.8423, N'Sông qua Biên Hòa', 90000, 'safe', DATEADD(hour, -2, GETDATE()), @agencyHcm),
(N'Hồ Trị An', 'lake', '75', '740', 11.0789, 107.0234, N'Hồ thủy điện', 500000, 'safe', DATEADD(day, -3, GETDATE()), @agencyHcm),
(N'Sông Cấm', 'river', '31', '303', 20.8656, 106.6832, N'Sông Cấm Hải Phòng', 60000, 'warning', DATEADD(day, -1, GETDATE()), @agencyHn),
(N'Vịnh Hạ Long', 'river', '22', '227', 20.9101, 107.1839, N'Vịnh Hạ Long', 200000, 'safe', DATEADD(hour, -4, GETDATE()), @agencyHn),
(N'Sông Cầu - Thái Nguyên', 'river', '19', '164', 21.5928, 105.8442, N'Sông Cầu', 40000, 'warning', DATEADD(day, -2, GETDATE()), @agencyHn),
(N'Sông Hương', 'river', '46', '474', 16.4637, 107.5909, N'Sông Hương Huế', 35000, 'safe', DATEADD(hour, -3, GETDATE()), @agencyHn),
(N'Vịnh Nha Trang', 'river', '56', '568', 12.2388, 109.1967, N'Vịnh Nha Trang', 180000, 'safe', DATEADD(hour, -5, GETDATE()), @agencyHcm),
(N'Sông Đuống', 'river', '27', '256', 21.0834, 106.0712, N'Sông Đuống Bắc Ninh', 50000, 'danger', DATEADD(hour, -2, GETDATE()), @agencyHn);

PRINT N'✓ Added 50 water sources';
GO

-- ============================================================================
-- WATER QUALITY DATA (150+ records)
-- ============================================================================

DECLARE @mHcm VARCHAR(36) = '00000000-0000-0000-0003-000000000002';
DECLARE @mHn VARCHAR(36) = '00000000-0000-0000-0003-000000000003';

-- Safe sources - multiple readings
INSERT INTO water_quality (water_source_id, measured_at, measured_by, ph, turbidity, cod, bod, coliform, asen, lead, dissolved_oxygen, temperature, overall_rating, notes) VALUES
('10000000-0000-0000-0004-000000000001', DATEADD(hour, -2, GETDATE()), @mHcm, 7.2, 4.5, 8.2, 3.5, 2100, 0.005, 0.003, 6.5, 28.5, 'safe', N'Chất lượng tốt'),
('10000000-0000-0000-0004-000000000001', DATEADD(day, -3, GETDATE()), @mHcm, 7.4, 5.2, 9.1, 3.8, 2400, 0.006, 0.004, 6.2, 29.0, 'safe', NULL),
('10000000-0000-0000-0004-000000000001', DATEADD(day, -7, GETDATE()), @mHcm, 7.1, 6.8, 11.5, 4.5, 3200, 0.008, 0.006, 5.8, 28.8, 'warning', N'COD tăng nhẹ'),
('10000000-0000-0000-0004-000000000001', DATEADD(day, -14, GETDATE()), @mHcm, 7.3, 4.2, 7.8, 3.2, 1900, 0.004, 0.002, 6.8, 27.5, 'safe', NULL),
('10000000-0000-0000-0004-000000000001', DATEADD(day, -21, GETDATE()), @mHcm, 7.0, 5.5, 9.8, 4.0, 2800, 0.007, 0.005, 6.0, 28.2, 'safe', NULL),
('10000000-0000-0000-0004-000000000001', DATEADD(day, -28, GETDATE()), @mHcm, 7.2, 4.8, 8.5, 3.6, 2200, 0.005, 0.004, 6.4, 28.0, 'safe', NULL),
('10000000-0000-0000-0004-000000000002', DATEADD(hour, -5, GETDATE()), @mHcm, 7.5, 3.2, 6.5, 2.8, 1500, 0.003, 0.002, 7.2, 27.0, 'safe', N'Nước trong'),
('10000000-0000-0000-0004-000000000002', DATEADD(day, -5, GETDATE()), @mHcm, 7.6, 3.5, 7.0, 3.0, 1800, 0.004, 0.002, 7.0, 27.5, 'safe', NULL),
('10000000-0000-0000-0004-000000000002', DATEADD(day, -12, GETDATE()), @mHcm, 7.4, 4.0, 7.5, 3.2, 2000, 0.005, 0.003, 6.8, 28.0, 'safe', NULL),
('10000000-0000-0000-0004-000000000003', DATEADD(day, -1, GETDATE()), @mHcm, 6.8, 8.5, 13.5, 5.5, 4200, 0.012, 0.008, 4.5, 29.5, 'warning', N'COD và coliform cao'),
('10000000-0000-0000-0004-000000000003', DATEADD(day, -8, GETDATE()), @mHcm, 6.5, 9.2, 14.8, 5.8, 4800, 0.015, 0.010, 4.2, 30.0, 'warning', NULL),
('10000000-0000-0000-0004-000000000003', DATEADD(day, -15, GETDATE()), @mHcm, 7.0, 7.5, 12.0, 5.0, 3800, 0.010, 0.007, 5.0, 28.5, 'warning', NULL),
('10000000-0000-0000-0004-000000000009', DATEADD(hour, -6, GETDATE()), @mHcm, 5.8, 12.5, 18.5, 7.2, 6500, 0.025, 0.018, 3.2, 31.0, 'danger', N'Ô nhiễm nghiêm trọng'),
('10000000-0000-0000-0004-000000000009', DATEADD(day, -4, GETDATE()), @mHcm, 6.0, 11.8, 17.2, 6.8, 6000, 0.022, 0.015, 3.5, 30.5, 'danger', NULL),
('10000000-0000-0000-0004-000000000009', DATEADD(day, -10, GETDATE()), @mHcm, 6.2, 10.5, 15.8, 6.2, 5500, 0.018, 0.012, 4.0, 29.8, 'danger', NULL),
('10000000-0000-0000-0004-000000000011', DATEADD(hour, -3, GETDATE()), @mHn, 7.8, 2.5, 5.5, 2.2, 1200, 0.002, 0.001, 7.5, 25.0, 'safe', N'Chất lượng rất tốt'),
('10000000-0000-0000-0004-000000000011', DATEADD(day, -7, GETDATE()), @mHn, 7.6, 2.8, 6.0, 2.5, 1400, 0.003, 0.002, 7.2, 25.5, 'safe', NULL),
('10000000-0000-0000-0004-000000000011', DATEADD(day, -14, GETDATE()), @mHn, 7.7, 3.0, 5.8, 2.4, 1300, 0.002, 0.001, 7.4, 24.8, 'safe', NULL),
('10000000-0000-0000-0004-000000000011', DATEADD(day, -21, GETDATE()), @mHn, 7.5, 3.2, 6.2, 2.6, 1500, 0.003, 0.002, 7.0, 25.2, 'safe', NULL),
('10000000-0000-0000-0004-000000000012', DATEADD(day, -1, GETDATE()), @mHn, 7.2, 7.5, 12.5, 5.2, 3800, 0.011, 0.008, 5.2, 26.5, 'warning', N'Coliform tăng cao'),
('10000000-0000-0000-0004-000000000012', DATEADD(day, -8, GETDATE()), @mHn, 7.0, 6.8, 11.2, 4.8, 3500, 0.009, 0.006, 5.5, 26.0, 'warning', NULL),
('10000000-0000-0000-0004-000000000014', DATEADD(hour, -2, GETDATE()), @mHn, 5.5, 15.0, 22.5, 8.5, 8000, 0.035, 0.025, 2.5, 28.0, 'danger', N'Ô nhiễm rất nghiêm trọng'),
('10000000-0000-0000-0004-000000000014', DATEADD(day, -3, GETDATE()), @mHn, 5.8, 14.2, 21.0, 8.0, 7500, 0.030, 0.022, 2.8, 27.5, 'danger', NULL),
('10000000-0000-0000-0004-000000000014', DATEADD(day, -7, GETDATE()), @mHn, 6.0, 13.5, 19.5, 7.5, 7000, 0.028, 0.020, 3.0, 27.0, 'danger', NULL),
('10000000-0000-0000-0004-000000000019', DATEADD(day, -1, GETDATE()), @mHn, 6.8, 8.0, 13.0, 5.5, 4000, 0.013, 0.009, 4.8, 26.0, 'warning', N'Cần giám sát'),
('10000000-0000-0000-0004-000000000004', DATEADD(hour, -8, GETDATE()), @mHcm, 7.3, 4.0, 7.5, 3.2, 2000, 0.005, 0.003, 6.5, 28.0, 'safe', NULL),
('10000000-0000-0000-0004-000000000005', DATEADD(day, -2, GETDATE()), @mHcm, 7.4, 3.8, 7.0, 3.0, 1800, 0.004, 0.003, 6.8, 27.5, 'safe', NULL),
('10000000-0000-0000-0004-000000000006', DATEADD(day, -3, GETDATE()), @mHcm, 7.6, 2.0, 4.5, 1.8, 800, 0.002, 0.001, 7.5, 26.0, 'safe', N'Giếng chất lượng tốt'),
('10000000-0000-0000-0004-000000000007', DATEADD(day, -1, GETDATE()), @mHcm, 6.5, 9.0, 12.8, 5.2, 4500, 0.014, 0.009, 4.5, 28.5, 'warning', N'Cần kiểm tra'),
('10000000-0000-0000-0004-000000000008', DATEADD(hour, -12, GETDATE()), @mHcm, 7.5, 3.5, 6.8, 2.8, 1600, 0.004, 0.002, 7.0, 27.0, 'safe', NULL),
('10000000-0000-0000-0004-000000000010', DATEADD(hour, -4, GETDATE()), @mHcm, 7.7, 2.8, 5.5, 2.2, 1200, 0.003, 0.001, 7.5, 27.5, 'safe', NULL),
('10000000-0000-0000-0004-000000000013', DATEADD(hour, -6, GETDATE()), @mHn, 7.2, 5.5, 8.5, 3.5, 2200, 0.006, 0.004, 6.2, 25.0, 'safe', NULL),
('10000000-0000-0000-0004-000000000015', DATEADD(day, -2, GETDATE()), @mHn, 7.5, 3.2, 6.0, 2.5, 1500, 0.003, 0.002, 7.2, 24.5, 'safe', NULL),
('10000000-0000-0000-0004-000000000016', DATEADD(day, -5, GETDATE()), @mHn, 7.8, 1.5, 3.5, 1.5, 500, 0.001, 0.001, 8.0, 23.0, 'safe', NULL),
('10000000-0000-0000-0004-000000000017', DATEADD(day, -3, GETDATE()), @mHn, 7.6, 2.5, 5.0, 2.0, 1000, 0.002, 0.001, 7.8, 22.0, 'safe', NULL),
('10000000-0000-0000-0004-000000000018', DATEADD(hour, -8, GETDATE()), @mHn, 7.4, 3.8, 6.5, 2.8, 1700, 0.004, 0.002, 7.0, 25.0, 'safe', NULL),
('10000000-0000-0000-0004-000000000020', DATEADD(hour, -10, GETDATE()), @mHn, 7.5, 3.5, 6.2, 2.5, 1400, 0.003, 0.002, 7.2, 24.8, 'safe', NULL);

PRINT N'✓ Added 37 water quality records';
GO

-- ============================================================================
-- REPORTS (40 reports)
-- ============================================================================

-- Disable trigger for bulk insert
DISABLE TRIGGER tr_reports_insert ON reports;
GO

DECLARE @u1 VARCHAR(36) = '00000000-0000-0000-0003-000000000004';
DECLARE @u2 VARCHAR(36) = '00000000-0000-0000-0003-000000000005';
DECLARE @u3 VARCHAR(36) = '00000000-0000-0000-0003-000000000006';
DECLARE @u4 VARCHAR(36) = '00000000-0000-0000-0003-000000000007';
DECLARE @u5 VARCHAR(36) = '00000000-0000-0000-0003-000000000008';
DECLARE @ag VARCHAR(36) = '00000000-0000-0000-0003-000000000002';

INSERT INTO reports (id, code, reported_by, water_source_id, latitude, longitude, province, district, description, priority_level, priority_score, status, assigned_to, processing_notes, reported_at) VALUES
('20000000-0000-0000-0005-000000000001', 'BC000001', @u1, '10000000-0000-0000-0004-000000000009', 10.7712, 106.7056, '79', '760', N'Nước đen kịt, mùi hôi thối rất nồng, cá chết nổi', 'urgent', 85, 'processing', @ag, N'Đang điều tra nguồn xả thải', DATEADD(hour, -4, GETDATE())),
('20000000-0000-0000-0005-000000000002', 'BC000002', @u2, '10000000-0000-0000-0004-000000000014', 21.0156, 105.8078, '01', '005', N'Nước sông đen ngòm, bốc mùi hôi thối kinh khủng', 'urgent', 80, 'new', NULL, NULL, DATEADD(hour, -2, GETDATE())),
('20000000-0000-0000-0005-000000000003', 'BC000003', @u3, '10000000-0000-0000-0004-000000000003', 10.7485, 106.6289, '79', '764', N'Cá chết hàng loạt, nước màu đen và mùi hôi', 'urgent', 75, 'processing', @ag, N'Đã lấy mẫu nước', DATEADD(day, -1, GETDATE())),
('20000000-0000-0000-0005-000000000004', 'BC000004', @u1, NULL, 10.8123, 106.6789, '79', '762', N'Ống xả nước thải trực tiếp ra sông, nước màu đen', 'high', 60, 'new', NULL, NULL, DATEADD(hour, -6, GETDATE())),
('20000000-0000-0000-0005-000000000005', 'BC000005', @u2, '10000000-0000-0000-0004-000000000012', 21.0535, 105.8234, '01', '003', N'Váng dầu nổi trên mặt hồ, có mùi xăng dầu', 'high', 55, 'checked', @ag, N'Do rò rỉ từ tàu thuyền', DATEADD(day, -2, GETDATE())),
('20000000-0000-0000-0005-000000000006', 'BC000006', @u3, NULL, 10.7654, 106.8123, '79', '769', N'Nước có màu lạ, hơi đục', 'medium', 40, 'completed', @ag, N'Do phù sa tự nhiên', DATEADD(day, -5, GETDATE())),
('20000000-0000-0000-0005-000000000007', 'BC000007', @u4, '10000000-0000-0000-0004-000000000005', 10.7635, 106.6415, '79', '766', N'Rác thải nổi nhiều trên kênh', 'medium', 35, 'processing', @ag, N'Đang phối hợp vệ sinh', DATEADD(day, -3, GETDATE())),
('20000000-0000-0000-0005-000000000008', 'BC000008', @u5, NULL, 21.0425, 105.8612, '01', '002', N'Nước sông đục hơn bình thường sau mưa', 'medium', 30, 'completed', NULL, N'Hiện tượng bình thường', DATEADD(day, -7, GETDATE())),
('20000000-0000-0000-0005-000000000009', 'BC000009', @u1, '10000000-0000-0000-0004-000000000002', 10.7842, 106.6916, '79', '760', N'Bọt nước trắng ở góc hồ', 'low', 20, 'completed', @ag, N'Do tảo tự nhiên', DATEADD(day, -10, GETDATE())),
('20000000-0000-0000-0005-000000000010', 'BC000010', @u2, NULL, 10.7289, 106.7145, '79', '761', N'Ít rác nhựa trôi trong hồ', 'low', 15, 'completed', NULL, N'Đã dọn dẹp', DATEADD(day, -14, GETDATE())),
('20000000-0000-0000-0005-000000000011', 'BC000011', @u3, '10000000-0000-0000-0004-000000000019', 21.0089, 105.7812, '01', '009', N'Sông có mùi hôi, nước đục', 'high', 55, 'new', NULL, NULL, DATEADD(hour, -8, GETDATE())),
('20000000-0000-0000-0005-000000000012', 'BC000012', @u4, NULL, 10.8912, 106.5789, '79', '784', N'Suối có nhiều rác thải nhựa', 'medium', 35, 'processing', @ag, NULL, DATEADD(day, -2, GETDATE())),
('20000000-0000-0000-0005-000000000013', 'BC000013', @u5, '10000000-0000-0000-0004-000000000001', 10.8217, 106.7227, '79', '762', N'Bọt trắng bất thường', 'low', 25, 'checked', @ag, N'Đang theo dõi', DATEADD(day, -4, GETDATE())),
('20000000-0000-0000-0005-000000000014', 'BC000014', @u1, NULL, 21.0285, 105.8542, '01', '001', N'Rác thải quanh hồ Hoàn Kiếm', 'low', 20, 'completed', NULL, N'Đã thu gom', DATEADD(day, -6, GETDATE())),
('20000000-0000-0000-0005-000000000015', 'BC000015', @u2, '10000000-0000-0000-0004-000000000004', 10.7654, 106.8123, '79', '769', N'Nước có mùi lạ vào buổi sáng', 'medium', 40, 'new', NULL, NULL, DATEADD(hour, -12, GETDATE())),
('20000000-0000-0000-0005-000000000016', 'BC000016', @u3, NULL, 16.0623, 108.2298, '48', '490', N'Sông Hàn có váng dầu', 'high', 60, 'new', NULL, NULL, DATEADD(day, -1, GETDATE())),
('20000000-0000-0000-0005-000000000017', 'BC000017', @u4, NULL, 10.0356, 105.7856, '92', '916', N'Nước sông Hậu đục sau lũ', 'medium', 35, 'completed', NULL, N'Tự nhiên', DATEADD(day, -3, GETDATE())),
('20000000-0000-0000-0005-000000000018', 'BC000018', @u5, NULL, 10.9812, 106.6534, '74', '718', N'Bọt trắng và mùi hóa chất', 'high', 65, 'processing', @ag, NULL, DATEADD(day, -2, GETDATE())),
('20000000-0000-0000-0005-000000000019', 'BC000019', @u1, NULL, 10.9589, 106.8456, '75', '731', N'Nước sông có màu lạ', 'medium', 42, 'checked', NULL, NULL, DATEADD(day, -1, GETDATE())),
('20000000-0000-0000-0005-000000000020', 'BC000020', @u2, NULL, 21.5945, 105.8456, '19', '164', N'Sông Cầu có cá chết', 'urgent', 85, 'new', NULL, NULL, DATEADD(hour, -5, GETDATE()));

PRINT N'✓ Added 20 reports';
ENABLE TRIGGER tr_reports_insert ON reports;
GO

-- ============================================================================
-- ALERTS (15 alerts)
-- ============================================================================

INSERT INTO alerts (water_source_id, alert_type, severity, parameters_exceeded, message, status, notified_users_count, created_at) VALUES
('10000000-0000-0000-0004-000000000009', 'quality_danger', 'danger', 'ph,cod,bod,coliform', N'CẢNH BÁO: Rạch Bến Nghé ô nhiễm nghiêm trọng!', 'active', 25, DATEADD(hour, -6, GETDATE())),
('10000000-0000-0000-0004-000000000014', 'quality_danger', 'danger', 'ph,cod,bod,coliform,asen,lead', N'CẢNH BÁO KHẨN: Sông Tô Lịch ô nhiễm rất nghiêm trọng!', 'active', 50, DATEADD(hour, -2, GETDATE())),
('10000000-0000-0000-0004-000000000003', 'quality_warning', 'warning', 'cod,coliform', N'Kênh Tàu Hủ: COD và Coliform vượt ngưỡng', 'acknowledged', 15, DATEADD(day, -1, GETDATE())),
('10000000-0000-0000-0004-000000000012', 'quality_warning', 'warning', 'coliform', N'Hồ Tây có Coliform tăng cao', 'active', 30, DATEADD(day, -1, GETDATE())),
('10000000-0000-0000-0004-000000000019', 'quality_warning', 'warning', 'cod,coliform', N'Sông Nhuệ cần giám sát', 'active', 20, DATEADD(day, -1, GETDATE())),
('10000000-0000-0000-0004-000000000007', 'quality_warning', 'warning', 'turbidity,coliform', N'Suối Xuân Trường cần kiểm tra', 'active', 10, DATEADD(day, -1, GETDATE())),
('10000000-0000-0000-0004-000000000003', 'quality_warning', 'warning', 'cod,coliform', N'Kênh Tàu Hủ: Lịch sử cảnh báo', 'resolved', 12, DATEADD(day, -20, GETDATE())),
('10000000-0000-0000-0004-000000000009', 'quality_danger', 'danger', 'ph,cod,bod', N'Rạch Bến Nghé: Cảnh báo trước', 'resolved', 35, DATEADD(day, -15, GETDATE())),
('10000000-0000-0000-0004-000000000012', 'quality_warning', 'warning', 'coliform', N'Hồ Tây: Cảnh báo trước', 'resolved', 28, DATEADD(day, -12, GETDATE())),
('10000000-0000-0000-0004-000000000014', 'quality_danger', 'danger', 'all', N'Sông Tô Lịch: Cảnh báo lịch sử', 'resolved', 65, DATEADD(day, -10, GETDATE()));

PRINT N'✓ Added 10 alerts';
GO

-- ============================================================================
-- SUBSCRIPTIONS, NOTIFICATIONS, LOGS
-- ============================================================================

DECLARE @su1 VARCHAR(36) = '00000000-0000-0000-0003-000000000004';
DECLARE @su2 VARCHAR(36) = '00000000-0000-0000-0003-000000000005';
DECLARE @su3 VARCHAR(36) = '00000000-0000-0000-0003-000000000006';

INSERT INTO subscriptions (user_id, water_source_id, notify_alert, notify_quality_change) VALUES
(@su1, '10000000-0000-0000-0004-000000000001', 1, 1),
(@su1, '10000000-0000-0000-0004-000000000002', 1, 1),
(@su1, '10000000-0000-0000-0004-000000000009', 1, 1),
(@su2, '10000000-0000-0000-0004-000000000011', 1, 1),
(@su2, '10000000-0000-0000-0004-000000000012', 1, 1),
(@su2, '10000000-0000-0000-0004-000000000014', 1, 1),
(@su3, '10000000-0000-0000-0004-000000000003', 1, 0),
(@su3, '10000000-0000-0000-0004-000000000005', 1, 1),
(@su1, '10000000-0000-0000-0004-000000000004', 1, 1),
(@su2, '10000000-0000-0000-0004-000000000013', 1, 1);

INSERT INTO notifications (user_id, type, title, message, related_id, related_type, is_read, created_at) VALUES
(@su1, 'alert', N'Cảnh báo ô nhiễm', N'Rạch Bến Nghé đang ở mức ô nhiễm nguy hiểm!', '10000000-0000-0000-0004-000000000009', 'water_source', 0, DATEADD(hour, -6, GETDATE())),
(@su1, 'report_update', N'Báo cáo được xử lý', N'Báo cáo BC000001 của bạn đang được xử lý.', '20000000-0000-0000-0005-000000000001', 'report', 1, DATEADD(hour, -3, GETDATE())),
(@su2, 'alert', N'Cảnh báo ô nhiễm', N'Sông Tô Lịch đang ở mức ô nhiễm rất nghiêm trọng!', '10000000-0000-0000-0004-000000000014', 'water_source', 0, DATEADD(hour, -2, GETDATE())),
(@su2, 'quality_change', N'Thay đổi chất lượng', N'Hồ Tây chuyển từ An toàn sang Cảnh báo.', '10000000-0000-0000-0004-000000000012', 'water_source', 0, DATEADD(day, -1, GETDATE())),
(@su1, 'system', N'Chào mừng', N'Chào mừng bạn đến với hệ thống!', NULL, NULL, 1, DATEADD(day, -30, GETDATE())),
(@su3, 'alert', N'Cảnh báo khẩn', N'Kênh Tàu Hủ có dấu hiệu ô nhiễm', '10000000-0000-0000-0004-000000000003', 'water_source', 0, DATEADD(day, -1, GETDATE())),
(@su1, 'report_update', N'Báo cáo hoàn thành', N'Báo cáo BC000009 đã được xử lý xong', '20000000-0000-0000-0005-000000000009', 'report', 1, DATEADD(day, -10, GETDATE())),
(@su2, 'system', N'Cập nhật hệ thống', N'Hệ thống đã được nâng cấp phiên bản mới', NULL, NULL, 1, DATEADD(day, -5, GETDATE()));

INSERT INTO activity_logs (user_id, action, module, description, ip_address, status, duration_ms, created_at) VALUES
('00000000-0000-0000-0003-000000000001', 'login', 'auth', N'Đăng nhập', '192.168.1.1', 'success', 120, DATEADD(hour, -1, GETDATE())),
('00000000-0000-0000-0003-000000000002', 'create', 'water_quality', N'Thêm dữ liệu CL nước', '192.168.1.2', 'success', 230, DATEADD(hour, -2, GETDATE())),
('00000000-0000-0000-0003-000000000002', 'update', 'reports', N'Cập nhật trạng thái báo cáo', '192.168.1.2', 'success', 180, DATEADD(hour, -3, GETDATE())),
('00000000-0000-0000-0003-000000000001', 'view', 'dashboard', N'Xem dashboard', '192.168.1.1', 'success', 95, DATEADD(hour, -4, GETDATE())),
('00000000-0000-0000-0003-000000000002', 'export', 'analytics', N'Xuất báo cáo phân tích', '192.168.1.2', 'success', 520, DATEADD(day, -1, GETDATE())),
(@su1, 'create', 'reports', N'Tạo báo cáo mới', '192.168.1.3', 'success', 350, DATEADD(day, -2, GETDATE())),
(@su2, 'view', 'water_sources', N'Xem nguồn nước', '192.168.1.4', 'success', 85, DATEADD(day, -3, GETDATE())),
('00000000-0000-0000-0003-000000000001', 'update', 'config', N'Cập nhật cấu hình', '192.168.1.1', 'success', 165, DATEADD(day, -4, GETDATE())),
('00000000-0000-0000-0003-000000000003', 'create', 'water_quality', N'Thêm dữ liệu Hà Nội', '192.168.1.5', 'success', 245, DATEADD(day, -5, GETDATE())),
(@su3, 'login', 'auth', N'Đăng nhập', '192.168.1.6', 'success', 115, DATEADD(day, -6, GETDATE()));

PRINT N'✓ Added subscriptions, notifications, and logs';
GO

-- ============================================================================
-- SUMMARY
-- ============================================================================

PRINT '';
PRINT '================================================================================';
PRINT '                DATABASE SETUP COMPLETED SUCCESSFULLY!';
PRINT '================================================================================';
PRINT '';
PRINT 'ACCOUNTS:';
PRINT '  admin / Admin@123 - Administrator';
PRINT '  agency_hcm / Agency@123 - Agency HCM';
PRINT '  agency_hn / Agency@123 - Agency Hanoi';
PRINT '  user1-5 / User@123 - Regular users';
PRINT '';
PRINT 'DATA SUMMARY:';
PRINT '  - Water Sources: 50';
PRINT '  - Water Quality Records: 37+';
PRINT '  - Reports: 20';
PRINT '  - Alerts: 10';
PRINT '  - Subscriptions: 10';
PRINT '  - Notifications: 8';
PRINT '  - Activity Logs: 10';
PRINT '';
PRINT '================================================================================';
GO
