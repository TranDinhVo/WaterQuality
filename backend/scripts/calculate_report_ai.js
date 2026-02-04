require("dotenv").config();
const { connectDB, closeDB } = require("../src/config/database");
const { ReportModel } = require("../src/models");
const PriorityService = require("../src/services/priority.service");

async function calculateReportAI() {
  try {
    await connectDB();
    console.log("✓ Connected to database");

    // Get all reports
    const reports = await ReportModel.getAll();
    console.log(`Found ${reports.data.length} reports`);

    for (const report of reports.data) {
      console.log(`\nCalculating AI for report: ${report.code}`);
      
      try {
        const priorityData = await PriorityService.calculatePriority(
          report.id,
          report.description,
          report.latitude,
          report.longitude,
          report.water_source_id
        );

        console.log(`  ✓ Keyword Score: ${priorityData.keywordScore}`);
        console.log(`  ✓ Nearby Score: ${priorityData.nearbyReportsScore}`);
        console.log(`  ✓ History Score: ${priorityData.historyScore}`);
        console.log(`  ✓ Total Score: ${priorityData.priorityScore}`);
        console.log(`  ✓ Priority Level: ${priorityData.priorityLevel}`);
      } catch (error) {
        console.error(`  ✗ Failed to calculate for ${report.code}:`, error.message);
      }
    }

    console.log("\n✓ AI calculation complete!");
    await closeDB();
    process.exit(0);
  } catch (error) {
    console.error("Error:", error);
    await closeDB();
    process.exit(1);
  }
}

calculateReportAI();
