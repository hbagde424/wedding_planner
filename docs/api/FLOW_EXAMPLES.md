# WedPerfect API Data Flow Examples

## Example 1: Client Books a Vendor

```text
FRONTEND (React)                    BACKEND (Express)                    DATABASE (MongoDB)              EXTERNAL API
     │                                      │                                      │                         │
     │   POST /api/bookings                 │                                      │                         │
     ├─────────────────────────────────────►│                                      │                         │
     │                                      │  1. Verify JWT token                 │                         │
     │                                      │                                      │                         │
     │                                      │  2. Check vendor availability        │                         │
     │                                      ├─────────────────────────────────────►│                         │
     │                                      │◄─────────────────────────────────────┤                         │
     │                                      │                                      │                         │
     │                                      │  3. Create booking record            │                         │
     │                                      ├─────────────────────────────────────►│                         │
     │                                      │  {status: "pending"}                 │                         │
     │                                      │◄─────────────────────────────────────┤                         │
     │                                      │                                      │                         │
     │                                      │  4. Calculate total & advance        │                         │
     │                                      │                                      │                         │
     │                                      │  5. Create Razorpay order            │                         │
     │                                      ├─────────────────────────────────────────────────────────────────►│
     │                                      │◄─────────────────────────────────────────────────────────────────┤
     │                                      │  {orderId, amount}                   │                         │
     │                                      │                                      │                         │
     │   Response:                          │                                      │                         │
     │   {bookingId, razorpayOrderId}       │                                      │                         │
     │◄─────────────────────────────────────┤                                      │                         │
```

---

## Example 2: Fetch Vendors with Filters

```text
FRONTEND                                    BACKEND                                 DATABASE (MongoDB)
     │                                          │                                           │
     │   GET /api/vendors?category=photography  │                                           │
     │        &city=Mumbai&rating=4             │                                           │
     ├─────────────────────────────────────────►│                                           │
     │                                          │                                           │
     │                                          │  1. Build query object                   │
     │                                          │  2. Execute with pagination              │
     │                                          ├─────────────────────────────────────────►│
     │                                          │  db.vendors.find(query).limit(10)        │
     │                                          │◄─────────────────────────────────────────┤
     │                                          │  [vendor1, vendor2, ...]                 │
     │                                          │                                           │
     │   Response:                              │                                           │
     │   {vendors: [...], pagination: {...}}    │                                           │
     │◄─────────────────────────────────────────┤                                           │
```
