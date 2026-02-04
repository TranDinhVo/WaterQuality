require("dotenv").config();
const { connectDB, closeDB } = require("../src/config/database");
const { ReportModel } = require("../src/models");
const PriorityService = require("../src/services/priority.service");

async function createDemoReport() {
  try {
    await connectDB();
    console.log("✓ Connected to database");

    // Tạo mã báo cáo unique
    const existingReports = await ReportModel.getAll();
    const reportCount = existingReports.data.length + 1;
    const reportCode = `BC${String(reportCount).padStart(6, '0')}`;

    // Tạo báo cáo mẫu có từ khóa nguy hiểm để demo Geofencing
    const reportData = {
      code: reportCode,
      reportedBy: "00000000-0000-0000-0003-000000000004", // user1
      latitude: 10.7624,
      longitude: 106.7006,
      province: "79", // TP.HCM
      district: "760", // Quận 1
      description: "Nước sông đen ngòm, mùi hôi thối rất nồng. Phát hiện nhiều cá chết nổi trên mặt nước.",
      priorityLevel: "urgent",
      priorityScore: 50,
      keywordScore: 30,
      nearbyReportsScore: 0,
      historyScore: 0,
    };

    console.log("\nCreating demo report with keywords...");
    const report = await ReportModel.create(reportData);
    console.log(`✓ Created report: ${report.code}`);

    // Tính toán AI
    console.log("\nCalculating AI analysis...");
    const priorityData = await PriorityService.calculatePriority(
      report.id,
      reportData.description,
      reportData.latitude,
      reportData.longitude,
      null
    );

    console.log(`\n📊 AI Analysis Results:`);
    console.log(`  Keyword Score: ${priorityData.keywordScore}/30`);
    console.log(`  Nearby Score: ${priorityData.nearbyReportsScore}/40 ← GEOFENCING`);
    console.log(`  History Score: ${priorityData.historyScore}/30`);
    console.log(`  ─────────────────`);
    console.log(`  Total Score: ${priorityData.priorityScore}/100`);
    console.log(`  Priority Level: ${priorityData.priorityLevel.toUpperCase()}`);

    console.log(`\n✅ Demo report created successfully!`);
    console.log(`📍 Report Code: ${report.code}`);
    console.log(`🔗 View at: http://localhost:5173/reports/${report.id}`);

    await closeDB();
    process.exit(0);
  } catch (error) {
    console.error("Error:", error);
    await closeDB();
    process.exit(1);
  }
}

createDemoReport();
