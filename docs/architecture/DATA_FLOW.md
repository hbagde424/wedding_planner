# WedPerfect Data Flow Diagrams (DFD)

## 1. Level 0 DFD (Context Diagram)

```text
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                              WEDDING PLANNER SYSTEM (LEVEL 0 DFD)                        │
└─────────────────────────────────────────────────────────────────────────────────────────┘

                                    ┌─────────────────┐
                                    │   ADMIN USER    │
                                    └────────┬────────┘
                                             │
                                    ┌────────▼────────┐
                                    │                 │
                    ┌───────────────►                 ◄───────────────┐
                    │               │   WEDDING        │               │
                    │               │   PLANNER        │               │
                    │               │   SYSTEM         │               │
                    │               │                 │               │
                    │               └────────┬────────┘               │
                    │                        │                        │
                    │                        │                        │
            ┌───────▼───────┐        ┌───────▼───────┐        ┌───────▼───────┐
            │   CLIENT      │        │   VENDOR      │        │   PAYMENT     │
            │   USER        │        │   USER        │        │   GATEWAY     │
            └───────────────┘        └───────────────┘        └───────────────┘
```

### External Entities:
1. **CLIENT USER**: Couple planning wedding (registers, creates wedding, books vendors, pays)
2. **VENDOR USER**: Service provider (registers, manages profile, accepts bookings, withdraws earnings)
3. **ADMIN USER**: Platform owner (approves vendors, manages users, views reports, sets commission)
4. **PAYMENT GATEWAY**: Razorpay/Stripe (processes payments, handles refunds)

---

## 2. Level 1 DFD (Major Processes)

```text
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                              WEDDING PLANNER SYSTEM (LEVEL 1 DFD)                            │
└─────────────────────────────────────────────────────────────────────────────────────────────┘

                                    ┌─────────────────────────────────────┐
                                    │              DATABASE               │
                                    │            (MongoDB)                │
                                    └───────────────┬─────────────────────┘
                                                    │
                        ┌───────────────────────────┼───────────────────────────┐
                        │                           │                           │
                        ▼                           ▼                           ▼
              ┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
              │  PROCESS 1      │         │  PROCESS 2      │         │  PROCESS 3      │
              │  AUTH & USER    │         │  WEDDING        │         │  VENDOR         │
              │  MANAGEMENT     │         │  MANAGEMENT     │         │  MANAGEMENT     │
              └────────┬────────┘         └────────┬────────┘         └────────┬────────┘
                       │                           │                           │
                       │                           │                           │
              ┌────────▼────────┐         ┌────────▼────────┐         ┌────────▼────────┐
              │  PROCESS 4      │         │  PROCESS 5      │         │  PROCESS 6      │
              │  BOOKING &      │         │  PAYMENT &      │         │  GUEST &        │
              │  VENDOR MGMT    │         │  ESCROW MGMT    │         │  TASK MGMT      │
              └────────┬────────┘         └────────┬────────┘         └────────┬────────┘
                       │                           │                           │
                       │                           │                           │
              ┌────────▼────────┐         ┌────────▼────────┐         ┌────────▼────────┐
              │  PROCESS 7      │         │  PROCESS 8      │         │  PROCESS 9      │
              │  CHAT &         │         │  REVIEW &       │         │  REPORT &       │
              │  NOTIFICATION   │         │  RATING MGMT    │         │  ANALYTICS      │
              └─────────────────┘         └─────────────────┘         └─────────────────┘
```

---

## 3. Process Details

### PROCESS 1: AUTHENTICATION & USER MANAGEMENT
- **INPUTS**: Register, Login, Google OAuth, Forgot/Reset Password
- **PROCESSING**: Bcrypt hashing, JWT generation (Access/Refresh), Email verification
- **DATA STORE**: User Collection

### PROCESS 2: WEDDING MANAGEMENT
- **INPUTS**: Create/Update/Delete/Duplicate Wedding
- **PROCESSING**: Date validation, Budget calculation, Default task generation, Website subdomain creation
- **DATA STORE**: Wedding, Task, Expense Collections

### PROCESS 3: VENDOR MANAGEMENT
- **INPUTS**: Profile creation, Portfolio uploads, Availability, Pricing
- **PROCESSING**: Approval workflow, Image optimization (Cloudinary), Rating calculation, Geocoding (Google Maps)
- **DATA STORE**: VendorProfile Collection

### PROCESS 4: BOOKING & VENDOR BOOKING SYSTEM
- **INPUTS**: Booking request, Accept/Reject, Cancel, Reschedule
- **PROCESSING**: Availability check, Total/Advance calculation, Vendor notifications
- **DATA STORE**: Booking, WeddingVendor Collections

### PROCESS 5: PAYMENT & ESCROW MANAGEMENT
- **INPUTS**: Order creation, Verification, Refund request, Escrow release
- **PROCESSING**: Razorpay integration, Signature verification, Platform fee deduction, Invoice generation
- **DATA STORE**: Payment Collection

### PROCESS 6: GUEST & TASK MANAGEMENT
- **PROCESSING**: CSV/Excel bulk import, Digital invitations, RSVP tracking, QR code generation, Progress tracking, Reminders
- **DATA STORE**: Guest, Task Collections

### PROCESS 7: CHAT & NOTIFICATION SYSTEM (REAL-TIME)
- **CHANNELS**: Socket.io for Chat, Email (Nodemailer), SMS (Twilio), Push (Web Push API)
- **DATA STORE**: Message, Notification Collections

### PROCESS 8: REVIEW & RATING SYSTEM
- **PROCESSING**: Verified purchase check, Multi-criteria rating, Average calculation, Vendor notification
- **DATA STORE**: Review, VendorProfile Collections

### PROCESS 9: REPORT & ANALYTICS GENERATION
- **PROCESSING**: Guest export, Budget report, Revenue aggregation (Admin), User growth charts
- **CACHE**: Redis for high-frequency admin reports
