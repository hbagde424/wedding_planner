let twilioClient = null;
try {
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    const twilio = require('twilio');
    twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  }
} catch (e) { /* twilio not configured */ }

const FROM_NUMBER = process.env.TWILIO_PHONE_NUMBER || '';

/**
 * Send a raw SMS message
 */
const sendSMS = async (to, body) => {
  if (!twilioClient) {
    console.warn('⚠️  Twilio not configured — SMS not sent:', body.substring(0, 40));
    return { mock: true, to, body };
  }

  // Ensure +91 prefix for Indian numbers
  const formattedTo = to.startsWith('+') ? to : `+91${to.replace(/^0/, '')}`;

  return twilioClient.messages.create({ body, from: FROM_NUMBER, to: formattedTo });
};

/**
 * Send OTP via SMS
 */
const sendOTPSMS = async (phone, otp) => {
  const body = `[WedPerfect] Your OTP is: ${otp}. Valid for 10 minutes. Do not share with anyone.`;
  return sendSMS(phone, body);
};

/**
 * Send booking confirmation SMS
 */
const sendBookingConfirmationSMS = async (phone, vendorName, date, bookingId) => {
  const formattedDate = new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  const body = `[WedPerfect] ✅ Booking Confirmed! Your booking with ${vendorName} for ${formattedDate} is confirmed. Booking ID: ${String(bookingId).slice(-8).toUpperCase()}`;
  return sendSMS(phone, body);
};

/**
 * Send payment receipt SMS
 */
const sendPaymentSMS = async (phone, amount, vendorName, transactionId) => {
  const body = `[WedPerfect] 💳 Payment of ₹${amount.toLocaleString('en-IN')} to ${vendorName} successful. Txn ID: ${transactionId}. Thank you!`;
  return sendSMS(phone, body);
};

/**
 * Send task reminder SMS
 */
const sendTaskReminderSMS = async (phone, taskTitle, dueDate) => {
  const formattedDate = new Date(dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  const body = `[WedPerfect] ⏰ Reminder: "${taskTitle}" is due on ${formattedDate}. Log in to mark it done.`;
  return sendSMS(phone, body);
};

/**
 * Send RSVP confirmation SMS to guest
 */
const sendRSVPConfirmationSMS = async (phone, guestName, weddingTitle, rsvpStatus) => {
  const emoji = rsvpStatus === 'confirmed' ? '🎉' : '📝';
  const body = `[WedPerfect] ${emoji} Hi ${guestName}! Your RSVP for "${weddingTitle}" has been recorded as: ${rsvpStatus.toUpperCase()}. See you there!`;
  return sendSMS(phone, body);
};

/**
 * Send vendor approval notification SMS
 */
const sendVendorApprovalSMS = async (phone, businessName) => {
  const body = `[WedPerfect] 🎊 Congratulations! Your vendor profile "${businessName}" has been approved. You can now start receiving bookings on WedPerfect!`;
  return sendSMS(phone, body);
};

module.exports = {
  sendSMS,
  sendOTPSMS,
  sendBookingConfirmationSMS,
  sendPaymentSMS,
  sendTaskReminderSMS,
  sendRSVPConfirmationSMS,
  sendVendorApprovalSMS,
};
