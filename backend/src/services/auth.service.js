const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { UserModel } = require("../models");
const config = require("../config/config");

class AuthService {
  static async register(userData) {
    // Check if username exists
    const existingUser = await UserModel.findByUsername(userData.username);
    if (existingUser) {
      throw new Error("Username already exists");
    }

    // Check if email exists
    const existingEmail = await UserModel.findByEmail(userData.email);
    if (existingEmail) {
      throw new Error("Email already exists");
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, 10);

    // Create user
    const user = await UserModel.create({
      ...userData,
      password: hashedPassword,
    });

    // Remove password from response
    delete user.password;

    return user;
  }

  static async login(username, password) {
    // Find user
    const user = await UserModel.findByUsername(username);
    if (!user) {
      throw new Error("Invalid credentials");
    }

    // Check if user is active
    if (user.status !== "active") {
      throw new Error("Account is not active");
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error("Invalid credentials");
    }

    // Update last login
    await UserModel.updateLastLogin(user.id);

    // Generate tokens
    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken(user);

    // Remove password from response
    delete user.password;

    return {
      user,
      accessToken,
      refreshToken,
    };
  }

  static async refreshToken(refreshToken) {
    try {
      // Verify refresh token
      const decoded = jwt.verify(refreshToken, config.jwt.refreshSecret);

      // Find user
      const user = await UserModel.findById(decoded.userId);
      if (!user || user.status !== "active") {
        throw new Error("Invalid token");
      }

      // Generate new access token
      const newAccessToken = this.generateAccessToken(user);

      // Remove password
      delete user.password;

      return {
        user,
        accessToken: newAccessToken,
      };
    } catch (error) {
      throw new Error("Invalid refresh token");
    }
  }

  static generateAccessToken(user) {
    return jwt.sign({ userId: user.id, role: user.role }, config.jwt.secret, {
      expiresIn: config.jwt.expiresIn,
    });
  }

  static generateRefreshToken(user) {
    return jwt.sign({ userId: user.id }, config.jwt.refreshSecret, {
      expiresIn: config.jwt.refreshExpiresIn,
    });
  }

  static async changePassword(userId, oldPassword, newPassword) {
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    // Verify old password
    const isPasswordValid = await bcrypt.compare(oldPassword, user.password);
    if (!isPasswordValid) {
      throw new Error("Invalid old password");
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await UserModel.update(userId, { password: hashedPassword });

    return { message: "Password changed successfully" };
  }
}

module.exports = AuthService;
