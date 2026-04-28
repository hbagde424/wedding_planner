# WedPerfect Performance & Validation Strategy

## 1. Database Indexing Strategy

To ensure high performance at scale, the following MongoDB indexes are implemented:

| Collection | Fields | Type | Description |
| :--- | :--- | :--- | :--- |
| **Users** | `email` | Unique | Fast login & lookups |
| | `role`, `createdAt` | Regular | Admin filtering |
| **Vendors** | `category`, `location.city` | Regular | Search filters |
| | `rating`, `isApproved` | Regular | Ranking & approval filter |
| | `businessName`, `description` | Text | Global search functionality |
| **Bookings**| `vendorId`, `date` | Compound | Availability checks |
| | `clientId`, `status` | Regular | Dashboard lookups |
| **Payments**| `bookingId`, `razorpayOrderId`| Regular | Webhook processing |
| **Guests** | `weddingId`, `rsvpStatus` | Compound | RSVP reports |
| **Tasks** | `weddingId`, `dueDate` | Compound | Reminder service |
| **Messages**| `chatRoomId`, `createdAt` | Compound | Chat history fetching |

---

## 2. Data Caching Strategy (Redis)

Redis is used to reduce database load for high-frequency read operations.

| Cache Key Pattern | Description | TTL | Invalidate On |
| :--- | :--- | :--- | :--- |
| `vendors:page:{p}:city:{c}` | Vendor listing | 5 min | New vendor / Update |
| `vendor:{vendorId}` | Single vendor profile | 15 min | Profile update |
| `wedding:{id}:dashboard` | Dashboard stats | 5 min | Task/Expense change |
| `user:{id}:notifications` | Unread count | 1 min | New notification |
| `admin:dashboard:stats` | Admin stats | 10 min | New booking/user |
| `reports:revenue:{start}:{end}`| Revenue report | 1 hour | New payment |

---

## 3. Data Validation Rules (Schema Level)

### User Validation
- **Name**: String, 2-50 chars, alphabetic.
- **Email**: Unique, standard email format.
- **Password**: Min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special.
- **Phone**: Indian mobile or E.164 format.

### Vendor Validation
- **GST Number**: `^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$`
- **PAN Card**: `^[A-Z]{5}[0-9]{4}[A-Z]{1}$`
- **Pricing**: Max must be greater than min.

### Wedding Validation
- **Date**: Must be in the future.
- **Budget**: Min ₹10,000.
- **Guest Count**: Min 1, Max 5000.
