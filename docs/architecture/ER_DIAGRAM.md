# WedPerfect Entity Relationship Diagram (ERD)

## 1. ER Diagram (Text Representation)

```text
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                              WEDDING PLANNER ER DIAGRAM                                       │
└─────────────────────────────────────────────────────────────────────────────────────────────┘

                                    ┌─────────────┐
                                    │    USER     │
                                    ├─────────────┤
                                    │ _id (PK)    │
                                    │ name        │
                                    │ email       │
                                    │ password    │
                                    │ role        │────┐
                                    │ phone       │    │
                                    │ isVerified  │    │
                                    └──────┬──────┘    │
                                           │           │
                    ┌──────────────────────┼───────────┼──────────────────────┐
                    │                      │           │                      │
                    ▼                      ▼           ▼                      ▼
          ┌─────────────────┐    ┌─────────────────┐  ┌─────────────────────────┐
          │    WEDDING      │    │ VENDOR_PROFILE  │  │     NOTIFICATION        │
          ├─────────────────┤    ├─────────────────┤  ├─────────────────────────┤
          │ _id (PK)        │    │ _id (PK)        │  │ _id (PK)                │
          │ title           │    │ userId (FK)─────┼──│ userId (FK)─────────────┘
          │ coupleName      │    │ businessName    │  │ title                   │
          │ weddingDate     │    │ category        │  │ message                 │
          │ budget          │    │ description     │  │ isRead                  │
          │ guestCount      │    │ priceRange      │  │ type                    │
          │ location        │    │ rating          │  │ createdAt               │
          │ status          │    │ isApproved      │  └─────────────────────────┘
          │ userId (FK)─────┼──┐  │ totalReviews    │
          └────────┬────────┘  │  └────────┬────────┘
                   │           │           │
                   │           │           │
    ┌──────────────┼───────────┼───────────┼──────────────────┐
    │              │           │           │                  │
    ▼              ▼           ▼           ▼                  ▼
┌──────────┐  ┌──────────┐  ┌─────────────────┐  ┌─────────────────┐
│   TASK   │  │  GUEST   │  │    EXPENSE      │  │  WEDDING_VENDOR │
├──────────┤  ├──────────┤  ├─────────────────┤  │  (Junction)     │
│ _id (PK) │  │ _id (PK) │  │ _id (PK)        │  ├─────────────────┤
│ title    │  │ name     │  │ description     │  │ _id (PK)        │
│ dueDate  │  │ email    │  │ amount          │  │ weddingId (FK)──┼──┐
│ completed│  │ rsvpStatus│ │ paid            │  │ vendorId (FK)───┼──┼─┐
│ priority │  │ tableNo  │  │ category        │  │ status          │  │ │
│ weddingId│  │ weddingId│  │ receiptUrl      │  │ cost            │  │ │
│ (FK)─────┼──┼─┐        │  │ weddingId (FK)──┼──┼─┐              │  │ │
└──────────┘  │ └──────────┘  │ vendorId (FK)──┼──┼─┼──────────────┘  │ │
              │               └─────────────────┘  │ │                 │ │
              │                                     │ │                   │
              └─────────────────────────────────────┼─┼─────────────────┘ │
                                                    │ │                   │
                                                    │ │    ┌─────────────────────┐
                                                    │ │    │      BOOKING        │
                                                    │ │    ├─────────────────────┤
                                                    │ │    │ _id (PK)            │
                                                    │ └────│ weddingId (FK)       │
                                                    │      │ vendorId (FK)────────┼─┐
                                                    │      │ clientId (FK)────────┼─┼─┐
                                                    │      │ date                │ │ │
                                                    │      │ amount              │ │ │
                                                    │      │ advancePaid         │ │ │
                                                    │      │ status              │ │ │
                                                    │      │ paymentStatus       │ │ │
                                                    │      └──────────┬──────────┘ │ │
                                                    │                 │            │ │
                                                    │                 ▼            │ │
                                                    │      ┌─────────────────────┐ │ │
                                                    │      │      PAYMENT        │ │ │
                                                    │      ├─────────────────────┤ │ │
                                                    │      │ _id (PK)            │ │ │
                                                    │      │ bookingId (FK)───────┼─┘ │
                                                    │      │ amount              │   │
                                                    │      │ razorpayOrderId     │   │
                                                    │      │ status              │   │
                                                    │      │ refundStatus        │   │
                                                    │      └─────────────────────┘   │
                                                    │                                 │
                                                    │      ┌─────────────────────┐   │
                                                    │      │      REVIEW         │   │
                                                    │      ├─────────────────────┤   │
                                                    │      │ _id (PK)            │   │
                                                    │      │ vendorId (FK)────────┼───┘
                                                    │      │ weddingId (FK)───────┼──┐
                                                    │      │ clientId (FK)────────┼──┼─┐
                                                    │      │ rating              │  │ │
                                                    │      │ comment             │  │ │
                                                    │      │ reply               │  │ │
                                                    │      └─────────────────────┘  │ │
                                                    │                                │ │
                                                    │      ┌─────────────────────┐   │ │
                                                    │      │       MESSAGE       │   │ │
                                                    │      ├─────────────────────┤   │ │
                                                    │      │ _id (PK)            │   │ │
                                                    │      │ senderId (FK)───────┼───┘ │
                                                    │      │ receiverId (FK)──────┼─────┘
                                                    │      │ content             │
                                                    │      │ isRead              │
                                                    │      │ chatRoomId          │
                                                    │      └─────────────────────┘
                                                    │
                                                    │      ┌─────────────────────┐
                                                    │      │        BLOG         │
                                                    │      ├─────────────────────┤
                                                    │      │ _id (PK)            │
                                                    │      │ title               │
                                                    │      │ slug                │
                                                    │      │ content             │
                                                    │      │ authorId (FK)────────┘
                                                    │      │ category            │
                                                    │      │ views               │
                                                    │      └─────────────────────┘
                                                    │
                                                    └──────┬─────────────────────┐
                                                           │     WISHLIST        │
                                                           ├─────────────────────┤
                                                           │ _id (PK)            │
                                                           │ clientId (FK)────────┘
                                                           │ vendorId (FK)────────┐
                                                           │ weddingId (FK)───────┼─┐
                                                           │ notes                │ │
                                                           └───────────────────────┘ │
                                                                                       │
                                                    ┌─────────────────────┐           │
                                                    │   SUPPORT_TICKET    │           │
                                                    ├─────────────────────┤           │
                                                    │ _id (PK)            │           │
                                                    │ userId (FK)─────────┼───────────┘
                                                    │ subject             │
                                                    │ status              │
                                                    │ priority            │
                                                    └─────────────────────┘
```

**LEGEND:**
- `────►` One-to-Many relationship
- `PK` = Primary Key
- `FK` = Foreign Key

## 2. Relationship Explanation

| From | To | Relationship Type | Description |
| :--- | :--- | :--- | :--- |
| User | Wedding | One-to-Many | One user can have multiple weddings |
| User | VendorProfile | One-to-One | One user can have one vendor profile |
| User | Notification | One-to-Many | One user can have many notifications |
| User | Message (sender) | One-to-Many | One user can send many messages |
| User | Message (receiver) | One-to-Many | One user can receive many messages |
| User | Review (client) | One-to-Many | One user can write many reviews |
| User | SupportTicket | One-to-Many | One user can create many tickets |
| Wedding | Task | One-to-Many | One wedding can have many tasks |
| Wedding | Guest | One-to-Many | One wedding can have many guests |
| Wedding | Expense | One-to-Many | One wedding can have many expenses |
| Wedding | WeddingVendor | One-to-Many | One wedding can book many vendors |
| Wedding | Booking | One-to-Many | One wedding can have many bookings |
| Wedding | Review | One-to-Many | One wedding can have many reviews |
| VendorProfile | WeddingVendor | One-to-Many | One vendor can be booked for many weddings |
| VendorProfile | Booking | One-to-Many | One vendor can have many bookings |
| VendorProfile | Review | One-to-Many | One vendor can receive many reviews |
| VendorProfile | Wishlist | One-to-Many | One vendor can be in many wishlists |
| Booking | Payment | One-to-One | One booking has one payment |
| User | Wishlist | One-to-Many | One user can have many wishlist items |
