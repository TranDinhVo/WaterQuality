require("dotenv").config();
const nodemailer = require("nodemailer");

async function testEmail() {
  console.log("Testing email configuration...");
  console.log(`User: ${process.env.EMAIL_USER}`);
  // Do not log password for security

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_APP_PASSWORD,
    },
  });

  try {
    const info = await transporter.sendMail({
      from: `"Water Quality System" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER, // Send to self to test
      subject: "Test Email from Water Quality System",
      text: "If you receive this, email configuration is working correctly.",
      html: "<b>If you receive this, email configuration is working correctly.</b>",
    });

    console.log("Message sent: %s", info.messageId);
    console.log("Email configuration is VALID.");
  } catch (error) {
    console.error("Error sending email:", error);
    console.log("\nPossible causes:");
    console.log("1. EMAIL_USER is incorrect.");
    console.log("2. EMAIL_APP_PASSWORD is incorrect (It should be a 16-character App Password, not your login password).");
    console.log("3. 2-Step Verification is not enabled on your Google Account (required for App Passwords).");
  }
}

testEmail();
