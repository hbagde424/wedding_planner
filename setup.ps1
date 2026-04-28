# WedPerfect - Create all backend directories and placeholder files
$base = "C:\Users\HP\OneDrive\Desktop\NewWeddingPlanner"

# Backend directories
$dirs = @(
  "backend\src\config",
  "backend\src\models",
  "backend\src\middleware",
  "backend\src\controllers",
  "backend\src\routes",
  "backend\src\utils",
  "backend\src\sockets",
  "backend\src\services",
  "backend\src\constants",
  "backend\src\templates\emails",
  "backend\src\templates\pdfs",
  "backend\src\logs",
  "backend\scripts"
)

foreach ($d in $dirs) {
  New-Item -ItemType Directory -Force -Path "$base\$d" | Out-Null
}

# Backend files map
$files = @{
  "backend\src\config" = @("db.js","cloudinary.js","razorpay.js","stripe.js","email.js","twilio.js","socket.js","multer.js","logger.js")
  "backend\src\models" = @("User.js","Wedding.js","Vendor.js","Task.js","Guest.js","Expense.js","Booking.js","Payment.js","Message.js","Review.js","Notification.js","Blog.js","SupportTicket.js","AuditLog.js","Wishlist.js","Coupon.js")
  "backend\src\middleware" = @("auth.js","roleCheck.js","validation.js","upload.js","rateLimiter.js","errorHandler.js","logger.js","cors.js","security.js","pagination.js")
  "backend\src\controllers" = @("authController.js","userController.js","weddingController.js","vendorController.js","taskController.js","guestController.js","expenseController.js","bookingController.js","paymentController.js","chatController.js","reviewController.js","notificationController.js","blogController.js","dashboardController.js","reportController.js","adminController.js","wishlistController.js","seatingController.js","websiteController.js","supportController.js")
  "backend\src\routes" = @("auth.js","users.js","weddings.js","vendors.js","tasks.js","guests.js","expenses.js","bookings.js","payments.js","chat.js","reviews.js","notifications.js","blogs.js","dashboard.js","reports.js","admin.js","wishlist.js","seating.js","website.js","support.js")
  "backend\src\utils" = @("generateToken.js","emailTemplates.js","invoiceGenerator.js","excelExporter.js","validators.js","helpers.js","cloudinaryUpload.js","smsSender.js","pushNotification.js","encryption.js","geocoding.js","seeding.js")
  "backend\src\sockets" = @("chatSocket.js","notificationSocket.js","bookingSocket.js")
  "backend\src\services" = @("emailService.js","smsService.js","paymentService.js","storageService.js","mapService.js")
  "backend\src\constants" = @("roles.js","categories.js","weddingStatus.js","taskPriorities.js","rsvpStatus.js","paymentStatus.js","bookingStatus.js","errorMessages.js")
  "backend\src\templates\emails" = @("welcome.html","bookingConfirmation.html","paymentReceipt.html","taskReminder.html","weddingInvite.html")
  "backend\src\templates\pdfs" = @("invoiceTemplate.html","seatingChartTemplate.html")
  "backend\scripts" = @("seed.js","migrate.js","backup.js")
}

foreach ($dir in $files.Keys) {
  foreach ($file in $files[$dir]) {
    $path = "$base\$dir\$file"
    if (-not (Test-Path $path)) {
      New-Item -ItemType File -Force -Path $path | Out-Null
    }
  }
}

# Root backend files
$rootFiles = @("backend\src\server.js","backend\.env","backend\.env.example","backend\.gitignore","backend\package.json","backend\Dockerfile","backend\docker-compose.yml","backend\ecosystem.config.js","backend\README.md")
foreach ($f in $rootFiles) {
  if (-not (Test-Path "$base\$f")) {
    New-Item -ItemType File -Force -Path "$base\$f" | Out-Null
  }
}

Write-Host "Backend structure created successfully!"
