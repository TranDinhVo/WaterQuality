const multer = require("multer");
const path = require("path");
const fs = require("fs");
const config = require("../config/config");
const logger = require("../utils/logger");

// Ensure upload directory exists
const uploadDir = path.join(__dirname, "../../", config.upload.uploadDir);
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

// File filter
const fileFilter = (req, file, cb) => {
  if (config.upload.allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Invalid file type. Only images are allowed."), false);
  }
};

// Create multer instance
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: config.upload.maxFileSize,
  },
});

/**
 * Upload Service
 */
class UploadService {
  /**
   * Get multer upload middleware for single file
   * @param {string} fieldName Form field name
   */
  static single(fieldName = "image") {
    return upload.single(fieldName);
  }

  /**
   * Get multer upload middleware for multiple files
   * @param {string} fieldName Form field name
   * @param {number} maxCount Maximum number of files
   */
  static multiple(fieldName = "images", maxCount = 5) {
    return upload.array(fieldName, maxCount);
  }

  /**
   * Delete uploaded file
   * @param {string} filename Filename to delete
   */
  static async deleteFile(filename) {
    try {
      const filePath = path.join(uploadDir, filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        return true;
      }
      return false;
    } catch (error) {
      logger.error("UploadService.deleteFile error:", error);
      throw error;
    }
  }

  /**
   * Get file URL from filename
   * @param {string} filename Filename
   */
  static getFileUrl(filename) {
    return `/uploads/${filename}`;
  }
}

module.exports = UploadService;
