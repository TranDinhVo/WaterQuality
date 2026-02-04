const multer = require("multer");
const path = require("path");
const fs = require("fs");
const config = require("../config/config");
const { generateCode, sanitizeFilename } = require("../utils/helpers");

// Ensure upload directories exist
const ensureDirectories = () => {
  const dirs = [
    path.join(__dirname, "../../uploads"),
    path.join(__dirname, "../../uploads/reports"),
    path.join(__dirname, "../../uploads/temp"),
  ];

  dirs.forEach((dir) => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
};

ensureDirectories();

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let dest = "uploads/temp";

    // Set destination based on field name
    if (file.fieldname === "report_image") {
      dest = "uploads/reports";
    }

    cb(null, dest);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const basename = path.basename(file.originalname, ext);
    const sanitized = sanitizeFilename(basename);
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    const filename = `${sanitized}-${timestamp}-${random}${ext}`;
    cb(null, filename);
  },
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedTypes = config.upload.allowedTypes;
  const allowedExtensions = config.upload.allowedExtensions;

  const mimetype = allowedTypes.includes(file.mimetype);
  const extname = allowedExtensions.includes(
    path.extname(file.originalname).toLowerCase()
  );

  if (mimetype && extname) {
    return cb(null, true);
  }

  cb(new Error(`Invalid file type. Allowed: ${allowedExtensions.join(", ")}`));
};

// Multer upload instance
const upload = multer({
  storage,
  limits: {
    fileSize: config.upload.maxSize,
  },
  fileFilter,
});

// Single file upload
const uploadSingle = (fieldName) => {
  return (req, res, next) => {
    upload.single(fieldName)(req, res, (err) => {
      if (err) {
        if (err instanceof multer.MulterError) {
          if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({
              success: false,
              message: `File too large. Maximum size: ${
                config.upload.maxSize / 1024 / 1024
              }MB`,
            });
          }
        }
        return res.status(400).json({
          success: false,
          message: err.message || "File upload failed",
        });
      }
      next();
    });
  };
};

// Multiple files upload
const uploadMultiple = (fieldName, maxCount = 5) => {
  return (req, res, next) => {
    upload.array(fieldName, maxCount)(req, res, (err) => {
      if (err) {
        if (err instanceof multer.MulterError) {
          if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({
              success: false,
              message: `File too large. Maximum size: ${
                config.upload.maxSize / 1024 / 1024
              }MB`,
            });
          }
          if (err.code === "LIMIT_UNEXPECTED_FILE") {
            return res.status(400).json({
              success: false,
              message: `Too many files. Maximum: ${maxCount}`,
            });
          }
        }
        return res.status(400).json({
          success: false,
          message: err.message || "File upload failed",
        });
      }
      next();
    });
  };
};

// Delete file helper
const deleteFile = (filepath) => {
  try {
    if (fs.existsSync(filepath)) {
      fs.unlinkSync(filepath);
      return true;
    }
  } catch (error) {
    console.error("Error deleting file:", error);
  }
  return false;
};

module.exports = {
  uploadSingle,
  uploadMultiple,
  deleteFile,
};
