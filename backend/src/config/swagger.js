const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Water Quality Management System API",
      version: "1.0.0",
      description:
        "API documentation for the Water Quality Management System - Hệ thống quản lý nước sạch và cảnh báo ô nhiễm",
      contact: {
        name: "Water Quality Team",
        email: "support@waterquality.vn",
      },
    },
    servers: [
      {
        url: "http://localhost:3000/api/v1",
        description: "Development server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Enter JWT token",
        },
      },
      schemas: {
        User: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            username: { type: "string" },
            email: { type: "string", format: "email" },
            full_name: { type: "string" },
            role: { type: "string", enum: ["user", "agency", "admin"] },
            status: { type: "string", enum: ["active", "locked", "pending"] },
          },
        },
        WaterSource: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            name: { type: "string" },
            type: { type: "string", enum: ["river", "lake", "well", "stream", "canal"] },
            province: { type: "string" },
            district: { type: "string" },
            latitude: { type: "number" },
            longitude: { type: "number" },
            latest_quality_rating: { type: "string", enum: ["safe", "warning", "danger"] },
          },
        },
        WaterQuality: {
          type: "object",
          description: "Water quality measurement record",
          properties: {
            id: { type: "string", format: "uuid" },
            water_source_id: { type: "string", format: "uuid" },
            water_source_name: { type: "string" },
            measured_at: { type: "string", format: "date-time" },
            measured_by: { type: "string", format: "uuid" },
            measured_by_name: { type: "string" },
            ph: { 
              type: "number", 
              format: "decimal",
              description: "pH level (0-14)",
              example: 7.5
            },
            turbidity: { 
              type: "number", 
              format: "decimal",
              description: "Turbidity in NTU",
              example: 5.0
            },
            cod: { 
              type: "number", 
              format: "decimal",
              description: "Chemical Oxygen Demand (mg/L)",
              example: 10.0
            },
            bod: { 
              type: "number", 
              format: "decimal",
              description: "Biological Oxygen Demand (mg/L)",
              example: 4.0
            },
            coliform: { 
              type: "integer",
              description: "Coliform bacteria count (MPN/100ml)",
              example: 5000
            },
            asen: { 
              type: "number", 
              format: "decimal",
              description: "Arsenic level (mg/L)",
              example: 0.01
            },
            lead: { 
              type: "number", 
              format: "decimal",
              description: "Lead level (mg/L)",
              example: 0.01
            },
            dissolved_oxygen: { 
              type: "number", 
              format: "decimal",
              description: "Dissolved Oxygen (mg/L)",
              example: 6.0
            },
            temperature: { 
              type: "number", 
              format: "decimal",
              description: "Water temperature (°C)",
              example: 25.0
            },
            overall_rating: { 
              type: "string", 
              enum: ["safe", "warning", "danger"],
              description: "Overall quality rating based on all parameters"
            },
            exceeded_parameters: { 
              type: "string",
              description: "Comma-separated list of parameters that exceeded thresholds",
              example: "coliform, turbidity"
            },
            notes: { type: "string" },
            created_at: { type: "string", format: "date-time" },
          },
        },
        WaterQualityInput: {
          type: "object",
          description: "Input data for recording water quality measurement",
          required: ["waterSourceId", "measuredAt"],
          properties: {
            waterSourceId: { 
              type: "string", 
              format: "uuid",
              description: "ID of the water source being measured"
            },
            measuredAt: { 
              type: "string", 
              format: "date-time",
              description: "Date and time when measurement was taken"
            },
            ph: { 
              type: "number",
              minimum: 0,
              maximum: 14,
              description: "pH level",
              example: 7.5
            },
            turbidity: { 
              type: "number",
              minimum: 0,
              description: "Turbidity in NTU",
              example: 5.0
            },
            cod: { 
              type: "number",
              minimum: 0,
              description: "Chemical Oxygen Demand (mg/L)",
              example: 10.0
            },
            bod: { 
              type: "number",
              minimum: 0,
              description: "Biological Oxygen Demand (mg/L)",
              example: 4.0
            },
            coliform: { 
              type: "integer",
              minimum: 0,
              description: "Coliform bacteria count (MPN/100ml)",
              example: 5000
            },
            asen: { 
              type: "number",
              minimum: 0,
              description: "Arsenic level (mg/L)",
              example: 0.01
            },
            lead: { 
              type: "number",
              minimum: 0,
              description: "Lead level (mg/L)",
              example: 0.01
            },
            dissolvedOxygen: { 
              type: "number",
              minimum: 0,
              description: "Dissolved Oxygen (mg/L)",
              example: 6.0
            },
            temperature: { 
              type: "number",
              description: "Water temperature (°C)",
              example: 25.0
            },
            notes: { 
              type: "string",
              description: "Additional notes about the measurement"
            }
          },
        },
        Report: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            code: { type: "string" },
            description: { type: "string" },
            latitude: { type: "number" },
            longitude: { type: "number" },
            priority_level: { type: "string", enum: ["urgent", "high", "medium", "low"] },
            status: { type: "string", enum: ["new", "processing", "checked", "completed"] },
          },
        },
        Alert: {
          type: "object",
          description: "Water quality alert",
          properties: {
            id: { type: "string", format: "uuid" },
            water_source_id: { type: "string", format: "uuid" },
            water_quality_id: { type: "string", format: "uuid" },
            alert_type: { 
              type: "string",
              enum: ["quality_threshold_exceeded", "pollution_reported", "manual"],
              description: "Type of alert"
            },
            severity: { 
              type: "string", 
              enum: ["warning", "danger"],
              description: "Alert severity level"
            },
            parameters_exceeded: { 
              type: "string",
              description: "Parameters that triggered the alert"
            },
            message: { type: "string" },
            status: { 
              type: "string", 
              enum: ["active", "acknowledged", "resolved"] 
            },
            created_at: { type: "string", format: "date-time" },
            resolved_at: { type: "string", format: "date-time" },
          },
        },
        Threshold: {
          type: "object",
          description: "Water quality parameter threshold configuration",
          properties: {
            id: { type: "string", format: "uuid" },
            parameter_name: { 
              type: "string",
              enum: ["ph", "turbidity", "cod", "bod", "coliform", "asen", "lead", "dissolved_oxygen", "temperature"]
            },
            safe_min: { type: "number", description: "Minimum value for safe range" },
            safe_max: { type: "number", description: "Maximum value for safe range" },
            warning_min: { type: "number", description: "Minimum value for warning range" },
            warning_max: { type: "number", description: "Maximum value for warning range" },
            danger_threshold_low: { type: "number", description: "Lower danger threshold" },
            danger_threshold_high: { type: "number", description: "Upper danger threshold" },
            unit: { type: "string", description: "Measurement unit" },
          },
        },
        Pagination: {
          type: "object",
          description: "Pagination information",
          properties: {
            page: { 
              type: "integer",
              description: "Current page number",
              example: 1
            },
            limit: { 
              type: "integer",
              description: "Items per page",
              example: 20
            },
            total: { 
              type: "integer",
              description: "Total number of items",
              example: 100
            },
            totalPages: { 
              type: "integer",
              description: "Total number of pages",
              example: 5
            },
            hasNextPage: { 
              type: "boolean",
              description: "Whether there is a next page"
            },
            hasPrevPage: { 
              type: "boolean",
              description: "Whether there is a previous page"
            },
            from: { 
              type: "integer",
              description: "Starting item index on current page",
              example: 1
            },
            to: { 
              type: "integer",
              description: "Ending item index on current page",
              example: 20
            },
          },
        },
        LoginRequest: {
          type: "object",
          required: ["username", "password"],
          properties: {
            username: { type: "string", example: "admin" },
            password: { type: "string", example: "Admin@123" },
          },
        },
        RegisterRequest: {
          type: "object",
          required: ["username", "email", "password"],
          properties: {
            username: { type: "string", example: "newuser" },
            email: { type: "string", format: "email", example: "user@example.com" },
            password: { type: "string", example: "Password@123" },
            fullName: { type: "string", example: "Nguyen Van A" },
          },
        },
        SuccessResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            message: { type: "string" },
            data: { type: "object" },
          },
        },
        ErrorResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string" },
            error: { type: "string" },
          },
        },
      },
    },
    tags: [
      { name: "Auth", description: "Authentication endpoints" },
      { name: "Users", description: "User management" },
      { name: "Water Sources", description: "Water source management" },
      { name: "Water Quality", description: "Water quality measurements and evaluation" },
      { name: "Reports", description: "Pollution reports" },
      { name: "Alerts", description: "Water quality alerts" },
      { name: "Notifications", description: "User notifications" },
      { name: "Subscriptions", description: "Water source subscriptions" },
      { name: "Locations", description: "Administrative divisions (provinces, districts, wards)" },
      { name: "Dashboard", description: "Dashboard statistics" },
      { name: "Analytics", description: "Analytics and data export" },
      { name: "Thresholds", description: "Water quality threshold configuration" },
      { name: "Admin", description: "Admin functions" },
    ],
  },
  apis: ["./src/routes/*.js"],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
