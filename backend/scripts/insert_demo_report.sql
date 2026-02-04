-- ============================================================================
-- Insert Demo Report with AI Analysis for Geofencing Demo
-- ============================================================================

USE WaterQualityDB;
GO

-- Insert demo report with full AI analysis
INSERT INTO reports (
    id,
    code,
    reported_by,
    latitude,
    longitude,
    province,
    district,
    description,
    priority_level,
    priority_score,
    keyword_score,
    nearby_reports_score,
    history_score,
    status,
    reported_at,
    created_at,
    updated_at
) VALUES (
    NEWID(),
    'BC000020',
    '00000000-0000-0000-0003-000000000004', -- user1
    21.0294,
    105.8544,
    '01', -- Hà Nội
    '001', -- Ba Đình
    N'Nước sông đen ngòm, mùi hôi thối rất nồng. Phát hiện nhiều cá chết nổi trên mặt nước.',
    'urgent',
    75,
    25,
    40,
    15,
    'new',
    GETDATE(),
    GETDATE(),
    GETDATE()
);

PRINT '✓ Demo report BC000020 created successfully!';
PRINT 'Navigate to: http://localhost:5173/reports';
PRINT 'Click on BC000020 to see the Geofencing feature!';
GO
