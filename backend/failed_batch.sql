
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