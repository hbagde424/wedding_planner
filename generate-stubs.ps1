$stubTemplate = @'
import React from "react";
import { Helmet } from "react-helmet-async";

const PAGE_NAME = () => (
  <div style={{ padding: "20px" }}>
    <Helmet><title>PAGE_TITLE | WedPerfect</title></Helmet>
    <h1>PAGE_TITLE</h1>
    <p style={{ color: "var(--text-muted)", marginTop: "8px" }}>This page is under development.</p>
  </div>
);

export default PAGE_NAME;
'@

$pages = @(
  @{ path = "frontend/src/pages/public/Home.jsx"; name = "Home"; title = "WedPerfect - Plan Your Perfect Wedding" },
  @{ path = "frontend/src/pages/public/ForgotPassword.jsx"; name = "ForgotPassword"; title = "Forgot Password" },
  @{ path = "frontend/src/pages/public/VendorDirectory.jsx"; name = "VendorDirectory"; title = "Find Vendors" },
  @{ path = "frontend/src/pages/public/VendorProfile.jsx"; name = "VendorProfile"; title = "Vendor Profile" },
  @{ path = "frontend/src/pages/public/BlogList.jsx"; name = "BlogList"; title = "Wedding Blog" },
  @{ path = "frontend/src/pages/public/BlogDetail.jsx"; name = "BlogDetail"; title = "Blog Post" },
  @{ path = "frontend/src/pages/public/About.jsx"; name = "About"; title = "About WedPerfect" },
  @{ path = "frontend/src/pages/public/Contact.jsx"; name = "Contact"; title = "Contact Us" },
  @{ path = "frontend/src/pages/client/MyWeddings.jsx"; name = "MyWeddings"; title = "My Weddings" },
  @{ path = "frontend/src/pages/client/CreateWedding.jsx"; name = "CreateWedding"; title = "Create Wedding" },
  @{ path = "frontend/src/pages/client/WeddingDetail.jsx"; name = "WeddingDetail"; title = "Wedding Details" },
  @{ path = "frontend/src/pages/client/BudgetTracker.jsx"; name = "BudgetTracker"; title = "Budget Tracker" },
  @{ path = "frontend/src/pages/client/GuestManager.jsx"; name = "GuestManager"; title = "Guest Manager" },
  @{ path = "frontend/src/pages/client/TaskManager.jsx"; name = "TaskManager"; title = "Task Manager" },
  @{ path = "frontend/src/pages/client/VendorBooking.jsx"; name = "VendorBooking"; title = "Vendor Booking" },
  @{ path = "frontend/src/pages/client/SeatingChart.jsx"; name = "SeatingChart"; title = "Seating Chart" },
  @{ path = "frontend/src/pages/client/Chat.jsx"; name = "Chat"; title = "Messages" },
  @{ path = "frontend/src/pages/client/Settings.jsx"; name = "Settings"; title = "Settings" },
  @{ path = "frontend/src/pages/client/Reports.jsx"; name = "Reports"; title = "Reports" },
  @{ path = "frontend/src/pages/client/Wishlist.jsx"; name = "Wishlist"; title = "Wishlist" },
  @{ path = "frontend/src/pages/client/WeddingWebsiteBuilder.jsx"; name = "WeddingWebsiteBuilder"; title = "Website Builder" },
  @{ path = "frontend/src/pages/vendor/DashboardHome.jsx"; name = "VendorDashboard"; title = "Vendor Dashboard" },
  @{ path = "frontend/src/pages/vendor/Profile.jsx"; name = "VendorProfile"; title = "My Vendor Profile" },
  @{ path = "frontend/src/pages/vendor/Bookings.jsx"; name = "VendorBookings"; title = "Vendor Bookings" },
  @{ path = "frontend/src/pages/vendor/Availability.jsx"; name = "Availability"; title = "Manage Availability" },
  @{ path = "frontend/src/pages/vendor/Reviews.jsx"; name = "VendorReviews"; title = "Reviews" },
  @{ path = "frontend/src/pages/vendor/Earnings.jsx"; name = "Earnings"; title = "Earnings" },
  @{ path = "frontend/src/pages/vendor/Analytics.jsx"; name = "Analytics"; title = "Analytics" },
  @{ path = "frontend/src/pages/vendor/Chat.jsx"; name = "VendorChat"; title = "Messages" },
  @{ path = "frontend/src/pages/vendor/Settings.jsx"; name = "VendorSettings"; title = "Settings" },
  @{ path = "frontend/src/pages/admin/DashboardHome.jsx"; name = "AdminDashboard"; title = "Admin Dashboard" },
  @{ path = "frontend/src/pages/admin/Users.jsx"; name = "AdminUsers"; title = "Manage Users" },
  @{ path = "frontend/src/pages/admin/Vendors.jsx"; name = "AdminVendors"; title = "All Vendors" },
  @{ path = "frontend/src/pages/admin/VendorApproval.jsx"; name = "AdminVendorApproval"; title = "Vendor Approvals" },
  @{ path = "frontend/src/pages/admin/Bookings.jsx"; name = "AdminBookings"; title = "All Bookings" },
  @{ path = "frontend/src/pages/admin/Payments.jsx"; name = "AdminPayments"; title = "Payments" },
  @{ path = "frontend/src/pages/admin/Analytics.jsx"; name = "AdminAnalytics"; title = "Platform Analytics" },
  @{ path = "frontend/src/pages/admin/Blog.jsx"; name = "AdminBlogs"; title = "Blog Management" },
  @{ path = "frontend/src/pages/admin/Settings.jsx"; name = "AdminSettings"; title = "Platform Settings" },
  @{ path = "frontend/src/pages/admin/SupportTickets.jsx"; name = "AdminSupport"; title = "Support Tickets" }
)

$base = "C:\Users\HP\OneDrive\Desktop\NewWeddingPlanner"

foreach ($page in $pages) {
  $dir = Split-Path (Join-Path $base $page.path)
  if (!(Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
  $fullPath = Join-Path $base $page.path
  if (!(Test-Path $fullPath)) {
    $content = $stubTemplate -replace "PAGE_NAME", $page.name -replace "PAGE_TITLE", $page.title
    Set-Content -Path $fullPath -Value $content -Encoding UTF8
    Write-Host "Created: $($page.path)"
  } else {
    Write-Host "Exists (skipped): $($page.path)"
  }
}

Write-Host "`n✅ All page stubs created!"
