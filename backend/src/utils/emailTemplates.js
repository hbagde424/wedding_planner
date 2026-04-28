/**
 * WedPerfect Email Templates
 * Returns complete HTML email strings for each scenario
 */

const BASE_STYLE = `
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Georgia', serif; background: #f8f4f0; color: #333; }
    .wrapper { max-width: 620px; margin: 0 auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08); }
    .header { background: linear-gradient(135deg, #e11d48 0%, #7c3aed 100%); padding: 36px 40px; text-align: center; }
    .header h1 { color: #fff; font-size: 28px; font-weight: 700; letter-spacing: 1px; }
    .header p { color: rgba(255,255,255,0.85); margin-top: 6px; font-size: 14px; }
    .logo { font-size: 32px; margin-bottom: 8px; }
    .body { padding: 36px 40px; }
    .body p { line-height: 1.7; color: #555; font-size: 15px; margin-bottom: 14px; }
    .highlight { background: #fdf2f5; border-left: 4px solid #e11d48; padding: 16px 20px; border-radius: 0 8px 8px 0; margin: 20px 0; }
    .highlight strong { color: #e11d48; }
    .btn { display: inline-block; background: linear-gradient(135deg, #e11d48, #7c3aed); color: #fff !important; text-decoration: none; padding: 14px 36px; border-radius: 50px; font-size: 16px; font-weight: bold; margin: 20px 0; }
    .info-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    .info-table td { padding: 10px 14px; border-bottom: 1px solid #f0e8ec; font-size: 14px; }
    .info-table td:first-child { color: #888; font-weight: 600; width: 40%; }
    .info-table td:last-child { color: #333; }
    .footer { background: #f8f4f0; text-align: center; padding: 24px 40px; }
    .footer p { color: #999; font-size: 12px; line-height: 1.6; }
    .footer a { color: #e11d48; text-decoration: none; }
    .divider { height: 1px; background: #f0e8ec; margin: 20px 0; }
    .badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; }
    .badge-success { background: #d1fae5; color: #065f46; }
    .badge-warning { background: #fef3c7; color: #92400e; }
    .badge-danger { background: #fee2e2; color: #991b1b; }
  </style>
`;

const footer = () => `
  <div class="footer">
    <p>💍 WedPerfect — Your complete wedding planning partner</p>
    <p style="margin-top:8px">
      <a href="${process.env.FRONTEND_URL}">Visit WedPerfect</a> · 
      <a href="${process.env.FRONTEND_URL}/unsubscribe">Unsubscribe</a>
    </p>
    <p style="margin-top:8px">© ${new Date().getFullYear()} WedPerfect. All rights reserved.</p>
  </div>
`;

// ─────────────────────────────────────────────────────────────────────────────
// 1. WELCOME EMAIL
// ─────────────────────────────────────────────────────────────────────────────
const welcomeEmail = ({ name, verificationUrl, role = 'client' }) => `
<!DOCTYPE html><html><head>${BASE_STYLE}</head><body>
<div class="wrapper">
  <div class="header">
    <div class="logo">💍</div>
    <h1>Welcome to WedPerfect!</h1>
    <p>Your journey to a perfect wedding begins here</p>
  </div>
  <div class="body">
    <p>Dear <strong>${name}</strong>,</p>
    <p>Congratulations on joining WedPerfect! We are thrilled to have you on board. 
    ${role === 'vendor' ? 'Your vendor profile is now set up and awaiting approval by our team.' : 'Start planning your dream wedding today with our comprehensive planning tools.'}</p>
    <div class="highlight">
      <strong>✨ What you can do with WedPerfect:</strong><br>
      ${role === 'client' ? '• Track your budget and expenses<br>• Manage guests and RSVP<br>• Book verified vendors<br>• Create your wedding website' : '• Manage your bookings and availability<br>• Grow your client base<br>• Receive payments securely<br>• Build your portfolio'}
    </div>
    ${verificationUrl ? `
    <p>Please verify your email address to get started:</p>
    <div style="text-align:center">
      <a href="${verificationUrl}" class="btn">Verify Email Address</a>
    </div>
    <p style="font-size:13px; color:#999;">This link expires in 24 hours. If you didn't create an account, please ignore this email.</p>
    ` : ''}
  </div>
  ${footer()}
</div>
</body></html>
`;

// ─────────────────────────────────────────────────────────────────────────────
// 2. OTP EMAIL
// ─────────────────────────────────────────────────────────────────────────────
const otpEmail = ({ name, otp, purpose = 'Email Verification' }) => `
<!DOCTYPE html><html><head>${BASE_STYLE}</head><body>
<div class="wrapper">
  <div class="header">
    <div class="logo">🔐</div>
    <h1>Your OTP Code</h1>
    <p>${purpose}</p>
  </div>
  <div class="body">
    <p>Dear <strong>${name}</strong>,</p>
    <p>Use the following OTP to complete your <strong>${purpose}</strong>:</p>
    <div style="text-align:center; margin: 30px 0;">
      <div style="display:inline-block; background: linear-gradient(135deg,#e11d48,#7c3aed); color:#fff; font-size:40px; font-weight:900; letter-spacing:12px; padding:20px 40px; border-radius:12px;">${otp}</div>
    </div>
    <div class="highlight">
      ⏱️ This OTP is valid for <strong>10 minutes</strong>. Do not share it with anyone.
    </div>
    <p>If you did not request this OTP, please ignore this email and your account will remain secure.</p>
  </div>
  ${footer()}
</div>
</body></html>
`;

// ─────────────────────────────────────────────────────────────────────────────
// 3. PASSWORD RESET EMAIL
// ─────────────────────────────────────────────────────────────────────────────
const passwordResetEmail = ({ name, resetUrl }) => `
<!DOCTYPE html><html><head>${BASE_STYLE}</head><body>
<div class="wrapper">
  <div class="header">
    <div class="logo">🔑</div>
    <h1>Reset Your Password</h1>
    <p>We received a request to reset your password</p>
  </div>
  <div class="body">
    <p>Dear <strong>${name}</strong>,</p>
    <p>Someone requested a password reset for your WedPerfect account. Click the button below to create a new password:</p>
    <div style="text-align:center">
      <a href="${resetUrl}" class="btn">Reset My Password</a>
    </div>
    <div class="highlight">
      ⚠️ This link expires in <strong>1 hour</strong>. If you didn't request a password reset, please ignore this email — your password will remain unchanged.
    </div>
  </div>
  ${footer()}
</div>
</body></html>
`;

// ─────────────────────────────────────────────────────────────────────────────
// 4. BOOKING CONFIRMATION (Client)
// ─────────────────────────────────────────────────────────────────────────────
const bookingConfirmationEmail = ({ clientName, vendorName, serviceType, eventDate, amount, bookingId, advanceAmount }) => `
<!DOCTYPE html><html><head>${BASE_STYLE}</head><body>
<div class="wrapper">
  <div class="header">
    <div class="logo">📋</div>
    <h1>Booking Request Sent!</h1>
    <p>Waiting for vendor confirmation</p>
  </div>
  <div class="body">
    <p>Dear <strong>${clientName}</strong>,</p>
    <p>Your booking request has been sent to <strong>${vendorName}</strong>. You will receive a notification once they confirm.</p>
    <table class="info-table">
      <tr><td>Booking ID</td><td><strong>${String(bookingId).slice(-8).toUpperCase()}</strong></td></tr>
      <tr><td>Service</td><td>${serviceType}</td></tr>
      <tr><td>Vendor</td><td>${vendorName}</td></tr>
      <tr><td>Event Date</td><td>${new Date(eventDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</td></tr>
      <tr><td>Total Amount</td><td>₹${Number(amount).toLocaleString('en-IN')}</td></tr>
      ${advanceAmount ? `<tr><td>Advance Required</td><td>₹${Number(advanceAmount).toLocaleString('en-IN')}</td></tr>` : ''}
      <tr><td>Status</td><td><span class="badge badge-warning">Pending Confirmation</span></td></tr>
    </table>
    <p>You can track your booking status in your dashboard.</p>
    <div style="text-align:center">
      <a href="${process.env.FRONTEND_URL}/client/bookings" class="btn">View My Bookings</a>
    </div>
  </div>
  ${footer()}
</div>
</body></html>
`;

// ─────────────────────────────────────────────────────────────────────────────
// 5. BOOKING ACCEPTED EMAIL
// ─────────────────────────────────────────────────────────────────────────────
const bookingAcceptedEmail = ({ clientName, vendorName, serviceType, eventDate, advanceAmount, bookingId }) => `
<!DOCTYPE html><html><head>${BASE_STYLE}</head><body>
<div class="wrapper">
  <div class="header">
    <div class="logo">🎉</div>
    <h1>Booking Confirmed!</h1>
    <p>${vendorName} has accepted your booking</p>
  </div>
  <div class="body">
    <p>Great news, <strong>${clientName}</strong>!</p>
    <p><strong>${vendorName}</strong> has confirmed your booking for <strong>${serviceType}</strong>.</p>
    <table class="info-table">
      <tr><td>Booking ID</td><td><strong>${String(bookingId).slice(-8).toUpperCase()}</strong></td></tr>
      <tr><td>Vendor</td><td>${vendorName}</td></tr>
      <tr><td>Service</td><td>${serviceType}</td></tr>
      <tr><td>Event Date</td><td>${new Date(eventDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</td></tr>
      ${advanceAmount ? `<tr><td>Advance to Pay</td><td>₹${Number(advanceAmount).toLocaleString('en-IN')}</td></tr>` : ''}
      <tr><td>Status</td><td><span class="badge badge-success">✅ Confirmed</span></td></tr>
    </table>
    <div class="highlight">💡 Please complete the advance payment to secure your booking.</div>
    <div style="text-align:center">
      <a href="${process.env.FRONTEND_URL}/client/bookings/${bookingId}" class="btn">Pay Advance Now</a>
    </div>
  </div>
  ${footer()}
</div>
</body></html>
`;

// ─────────────────────────────────────────────────────────────────────────────
// 6. PAYMENT RECEIPT EMAIL
// ─────────────────────────────────────────────────────────────────────────────
const paymentReceiptEmail = ({ clientName, vendorName, amount, transactionId, paymentDate, serviceType, bookingId }) => `
<!DOCTYPE html><html><head>${BASE_STYLE}</head><body>
<div class="wrapper">
  <div class="header">
    <div class="logo">💳</div>
    <h1>Payment Successful!</h1>
    <p>Your payment has been processed securely</p>
  </div>
  <div class="body">
    <p>Dear <strong>${clientName}</strong>,</p>
    <p>Your payment of <strong>₹${Number(amount).toLocaleString('en-IN')}</strong> to <strong>${vendorName}</strong> was successful.</p>
    <table class="info-table">
      <tr><td>Transaction ID</td><td><code style="font-family:monospace; font-size:12px">${transactionId}</code></td></tr>
      <tr><td>Amount Paid</td><td><strong style="color:#065f46">₹${Number(amount).toLocaleString('en-IN')}</strong></td></tr>
      <tr><td>Vendor</td><td>${vendorName}</td></tr>
      <tr><td>Service</td><td>${serviceType}</td></tr>
      <tr><td>Payment Date</td><td>${new Date(paymentDate || Date.now()).toLocaleString('en-IN')}</td></tr>
      <tr><td>Status</td><td><span class="badge badge-success">✅ Success</span></td></tr>
    </table>
    <div style="text-align:center">
      <a href="${process.env.FRONTEND_URL}/client/bookings/${bookingId}" class="btn">View Receipt</a>
    </div>
  </div>
  ${footer()}
</div>
</body></html>
`;

// ─────────────────────────────────────────────────────────────────────────────
// 7. TASK REMINDER EMAIL
// ─────────────────────────────────────────────────────────────────────────────
const taskReminderEmail = ({ clientName, tasks, weddingTitle, daysUntilWedding }) => `
<!DOCTYPE html><html><head>${BASE_STYLE}</head><body>
<div class="wrapper">
  <div class="header">
    <div class="logo">📝</div>
    <h1>Wedding Task Reminder</h1>
    <p>${weddingTitle} — ${daysUntilWedding} days to go!</p>
  </div>
  <div class="body">
    <p>Dear <strong>${clientName}</strong>,</p>
    <p>Here are your pending tasks that need attention:</p>
    ${tasks.map((t) => `
    <div class="highlight" style="margin-bottom:10px; background: ${t.priority === 'high' ? '#fff0f3' : '#f8f4f0'}">
      <strong>${t.priority === 'high' ? '🔴' : t.priority === 'medium' ? '🟡' : '🟢'} ${t.title}</strong><br>
      <span style="font-size:13px; color:#888">Due: ${new Date(t.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
    </div>
    `).join('')}
    <div style="text-align:center; margin-top:24px">
      <a href="${process.env.FRONTEND_URL}/client/tasks" class="btn">View All Tasks</a>
    </div>
  </div>
  ${footer()}
</div>
</body></html>
`;

// ─────────────────────────────────────────────────────────────────────────────
// 8. VENDOR APPROVED EMAIL
// ─────────────────────────────────────────────────────────────────────────────
const vendorApprovedEmail = ({ vendorName, businessName }) => `
<!DOCTYPE html><html><head>${BASE_STYLE}</head><body>
<div class="wrapper">
  <div class="header">
    <div class="logo">🎊</div>
    <h1>Profile Approved!</h1>
    <p>Welcome to the WedPerfect Vendor Network</p>
  </div>
  <div class="body">
    <p>Congratulations <strong>${vendorName}</strong>!</p>
    <p>Your vendor profile <strong>"${businessName}"</strong> has been reviewed and approved by our team.</p>
    <div class="highlight">
      🚀 <strong>You can now:</strong><br>
      • Receive booking requests from couples<br>
      • Manage your availability calendar<br>
      • Get paid securely through the platform<br>
      • Build reviews and ratings
    </div>
    <div style="text-align:center">
      <a href="${process.env.FRONTEND_URL}/vendor/dashboard" class="btn">Go to Vendor Dashboard</a>
    </div>
  </div>
  ${footer()}
</div>
</body></html>
`;

// ─────────────────────────────────────────────────────────────────────────────
// 9. SUPPORT TICKET REPLY
// ─────────────────────────────────────────────────────────────────────────────
const supportReplyEmail = ({ userName, ticketNumber, subject, replyContent, ticketUrl }) => `
<!DOCTYPE html><html><head>${BASE_STYLE}</head><body>
<div class="wrapper">
  <div class="header">
    <div class="logo">🆘</div>
    <h1>Support Reply</h1>
    <p>Ticket #${ticketNumber}</p>
  </div>
  <div class="body">
    <p>Dear <strong>${userName}</strong>,</p>
    <p>Our support team has replied to your ticket: <em>"${subject}"</em></p>
    <div class="highlight">
      ${replyContent}
    </div>
    <div style="text-align:center">
      <a href="${ticketUrl}" class="btn">View Full Thread</a>
    </div>
    <p style="font-size:13px;color:#999;">If you have more questions, you can reply directly from your support dashboard.</p>
  </div>
  ${footer()}
</div>
</body></html>
`;

// ─────────────────────────────────────────────────────────────────────────────
// 10. WEDDING COUNTDOWN EMAIL
// ─────────────────────────────────────────────────────────────────────────────
const weddingCountdownEmail = ({ clientName, weddingTitle, daysLeft, completionPct, pendingTasks }) => `
<!DOCTYPE html><html><head>${BASE_STYLE}</head><body>
<div class="wrapper">
  <div class="header">
    <div class="logo">💍</div>
    <h1>${daysLeft} Days to Go!</h1>
    <p>${weddingTitle}</p>
  </div>
  <div class="body">
    <p>Dear <strong>${clientName}</strong>,</p>
    <p>Your big day is just <strong>${daysLeft} days</strong> away. Here's your planning progress:</p>
    <div style="background:#f0e8ff; border-radius:12px; padding:20px; text-align:center; margin:20px 0;">
      <div style="font-size:48px; font-weight:900; color:#7c3aed">${completionPct}%</div>
      <div style="color:#888; font-size:14px">Planning Complete</div>
    </div>
    ${pendingTasks && pendingTasks.length > 0 ? `
    <p><strong>⚠️ ${pendingTasks.length} tasks still pending:</strong></p>
    ${pendingTasks.slice(0, 5).map((t) => `<div style="padding:8px 0; border-bottom:1px solid #f0e8ec; color:#555">• ${t.title}</div>`).join('')}
    ` : '<div class="highlight">🎉 All tasks are on track! You are doing great!</div>'}
    <div style="text-align:center; margin-top:24px">
      <a href="${process.env.FRONTEND_URL}/client/dashboard" class="btn">View Dashboard</a>
    </div>
  </div>
  ${footer()}
</div>
</body></html>
`;

module.exports = {
  welcomeEmail,
  otpEmail,
  passwordResetEmail,
  bookingConfirmationEmail,
  bookingAcceptedEmail,
  paymentReceiptEmail,
  taskReminderEmail,
  vendorApprovedEmail,
  supportReplyEmail,
  weddingCountdownEmail,
};
