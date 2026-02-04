const express = require("express");
const router = express.Router();

router.use("/auth", require("./auth.routes"));
router.use("/water-sources", require("./waterSource.routes"));
router.use("/water-quality", require("./waterQuality.routes"));
router.use("/reports", require("./report.routes"));
router.use("/notifications", require("./notification.routes"));
router.use("/alerts", require("./alert.routes"));
router.use("/subscriptions", require("./subscription.routes"));
router.use("/admin", require("./admin.routes"));
router.use("/users", require("./user.routes"));
router.use("/analytics", require("./analytics.routes"));
router.use("/locations", require("./location.routes"));
router.use("/dashboard", require("./dashboard.routes"));  // ✅ ADD THIS
router.use("/thresholds", require("./threshold.routes"));  // ✅ ADD THIS

router.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Water Quality Management API",
    version: "1.0.0",
    endpoints: {
      auth: "/api/v1/auth",
      waterSources: "/api/v1/water-sources",
      waterQuality: "/api/v1/water-quality",
      reports: "/api/v1/reports",
      notifications: "/api/v1/notifications",
      alerts: "/api/v1/alerts",
      subscriptions: "/api/v1/subscriptions",
      admin: "/api/v1/admin",
      users: "/api/v1/users",
      analytics: "/api/v1/analytics",
      locations: "/api/v1/locations",
      dashboard: "/api/v1/dashboard",
      thresholds: "/api/v1/thresholds",
      docs: "/api/v1/docs"
    }
  });
});

module.exports = router;