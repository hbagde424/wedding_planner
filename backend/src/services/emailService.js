const getTransporter = require('../config/email');
const logger = require('../config/logger');
const path = require('path');
const fs = require('fs');

const FROM_EMAIL = process.env.EMAIL_FROM || 'WedPerfect <noreply@wedperfect.com>';

/**
 * Core send email function
 */
const sendEmail = async ({ to, subject, html, text, attachments = [] }) => {
  const transporter = getTransporter();

  const mailOptions = {
    from: FROM_EMAIL,
    to,
    subject,
    html,
    text: text || html.replace(/<[^>]*>/g, ''),
    attachments,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    logger.info(`Email sent to ${to}: ${info.messageId}`);
    return info;
  } catch (error) {
    logger.error(`Email send failed to ${to}: ${error.message}`);
    throw error;
  }
};

/**
 * Send welcome email with verification link
 */
const sendWelcomeEmail = async (user, verificationUrl) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: 'Arial', sans-serif; background: #f8f9fa; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 40px auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #FF6B6B, #FF8E53); padding: 40px; text-align: center; color: white; }
        .header h1 { margin: 0; font-size: 32px; }
        .content { padding: 40px; }
        .btn { display: inline-block; background: linear-gradient(135deg, #FF6B6B, #FF8E53); color: white !important; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: bold; margin: 20px 0; }
        .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>💍 WedPerfect</h1>
          <p>Your perfect wedding begins here</p>
        </div>
        <div class="content">
          <h2>Welcome, ${user.name}! 🎉</h2>
          <p>We're thrilled to have you join WedPerfect. Your dream wedding journey starts now!</p>
          <p>Please verify your email address to activate your account:</p>
          <a href="${verificationUrl}" class="btn">Verify Email Address</a>
          <p style="color: #666; font-size: 14px;">This link will expire in 24 hours.</p>
          <p>If you didn't create this account, please ignore this email.</p>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} WedPerfect. All rights reserved.</p>
          <p>Having trouble? Contact us at support@wedperfect.com</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: user.email,
    subject: '🎉 Welcome to WedPerfect - Verify Your Email',
    html,
  });
};

/**
 * Send password reset email
 */
const sendPasswordResetEmail = async (user, resetUrl) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; background: #f8f9fa; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 40px auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #667eea, #764ba2); padding: 40px; text-align: center; color: white; }
        .content { padding: 40px; }
        .btn { display: inline-block; background: linear-gradient(135deg, #667eea, #764ba2); color: white !important; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: bold; margin: 20px 0; }
        .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 12px; }
        .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 12px; margin: 20px 0; border-radius: 4px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>💍 WedPerfect</h1>
          <p>Password Reset Request</p>
        </div>
        <div class="content">
          <h2>Hi ${user.name},</h2>
          <p>We received a request to reset your password. Click the button below to create a new password:</p>
          <a href="${resetUrl}" class="btn">Reset Password</a>
          <div class="warning">
            ⚠️ This link will expire in <strong>1 hour</strong>. If you didn't request this, please ignore this email and your password will remain unchanged.
          </div>
          <p style="color: #666; font-size: 14px;">For security reasons, do not share this link with anyone.</p>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} WedPerfect. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: user.email,
    subject: '🔐 WedPerfect - Password Reset Request',
    html,
  });
};

/**
 * Send booking confirmation email to client
 */
const sendBookingConfirmationEmail = async (booking, client, vendor, wedding) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; background: #f8f9fa; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 40px auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #11998e, #38ef7d); padding: 40px; text-align: center; color: white; }
        .content { padding: 40px; }
        .details-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        .details-table td { padding: 10px; border-bottom: 1px solid #eee; }
        .details-table td:first-child { font-weight: bold; color: #666; width: 40%; }
        .amount { font-size: 24px; font-weight: bold; color: #11998e; }
        .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ Booking Confirmed!</h1>
          <p>Your booking request has been sent to the vendor</p>
        </div>
        <div class="content">
          <h2>Hi ${client.name},</h2>
          <p>Your booking request has been submitted successfully. The vendor will confirm within 24 hours.</p>
          <table class="details-table">
            <tr><td>Vendor</td><td>${vendor.businessName}</td></tr>
            <tr><td>Service</td><td>${booking.serviceType}</td></tr>
            <tr><td>Event Date</td><td>${new Date(booking.eventDate).toLocaleDateString('en-IN')}</td></tr>
            <tr><td>Wedding</td><td>${wedding.title}</td></tr>
            <tr><td>Booking ID</td><td>#${booking._id.toString().slice(-8).toUpperCase()}</td></tr>
            <tr><td>Amount</td><td class="amount">₹${booking.totalAmount.toLocaleString()}</td></tr>
          </table>
          <p style="color: #666;">Special Requests: ${booking.specialRequests || 'None'}</p>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} WedPerfect. All rights reserved.</p>
          <p>Questions? Contact support@wedperfect.com</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: client.email,
    subject: `✅ Booking Confirmed - ${vendor.businessName} | WedPerfect`,
    html,
  });
};

/**
 * Send task reminder email
 */
const sendTaskReminderEmail = async (user, task, wedding) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; background: #f8f9fa; margin: 0; }
        .container { max-width: 600px; margin: 40px auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #f7971e, #ffd200); padding: 30px; text-align: center; color: white; }
        .content { padding: 30px; }
        .task-box { background: #fff8e1; border-left: 4px solid #ffd200; padding: 16px; margin: 16px 0; border-radius: 4px; }
        .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>⏰ Task Reminder</h1>
        </div>
        <div class="content">
          <h2>Hi ${user.name},</h2>
          <p>You have a task due soon for <strong>${wedding.title}</strong>:</p>
          <div class="task-box">
            <h3>${task.title}</h3>
            <p>${task.description || ''}</p>
            <p><strong>Due:</strong> ${new Date(task.dueDate).toLocaleDateString('en-IN')}</p>
            <p><strong>Priority:</strong> ${task.priority.toUpperCase()}</p>
          </div>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} WedPerfect</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: user.email,
    subject: `⏰ Task Reminder: ${task.title} | WedPerfect`,
    html,
  });
};

/**
 * Send payment receipt email
 */
const sendPaymentReceiptEmail = async (user, payment, booking, vendor) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; background: #f8f9fa; margin: 0; }
        .container { max-width: 600px; margin: 40px auto; background: #fff; border-radius: 12px; overflow: hidden; }
        .header { background: linear-gradient(135deg, #6C63FF, #3F3D56); padding: 30px; text-align: center; color: white; }
        .content { padding: 30px; }
        .receipt-box { border: 2px solid #6C63FF; border-radius: 8px; padding: 20px; }
        .amount { font-size: 28px; font-weight: bold; color: #6C63FF; text-align: center; margin: 10px 0; }
        .row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee; }
        .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>💳 Payment Receipt</h1>
        </div>
        <div class="content">
          <h2>Hi ${user.name},</h2>
          <p>Your payment has been processed successfully!</p>
          <div class="receipt-box">
            <p class="amount">₹${payment.amount.toLocaleString()}</p>
            <div class="row"><span>Invoice #</span><span>${payment.invoiceNumber || payment._id.toString().slice(-8).toUpperCase()}</span></div>
            <div class="row"><span>Vendor</span><span>${vendor.businessName}</span></div>
            <div class="row"><span>Service</span><span>${booking.serviceType}</span></div>
            <div class="row"><span>Payment Method</span><span>${payment.paymentMethod || 'Online'}</span></div>
            <div class="row"><span>Date</span><span>${new Date().toLocaleDateString('en-IN')}</span></div>
            <div class="row"><span>Status</span><span style="color: green; font-weight: bold;">✅ Success</span></div>
          </div>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} WedPerfect</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: user.email,
    subject: `💳 Payment Receipt ₹${payment.amount.toLocaleString()} | WedPerfect`,
    html,
  });
};

module.exports = {
  sendEmail,
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendBookingConfirmationEmail,
  sendTaskReminderEmail,
  sendPaymentReceiptEmail,
};
