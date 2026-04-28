# 💍 WedPerfect Backend API

> Complete REST API for the WedPerfect Wedding Planning Platform — Built with Node.js, Express, MongoDB, Socket.io

---

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18.0.0
- MongoDB (local or Atlas)
- Redis (optional, degrades gracefully)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env with your credentials
```

### 3. Seed Database (optional)
```bash
npm run seed
```

### 4. Start Server
```bash
npm run dev      # Development (nodemon hot-reload)
npm start        # Production
```

The API will be available at: **http://localhost:5000**

---

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/          # DB, Cloudinary, Redis, Email, Socket configs
│   ├── constants/       # Roles, status enums, error messages
│   ├── controllers/     # Business logic (20+ controllers)
│   ├── middleware/       # Auth, RBAC, upload, validation, rate limiting
│   ├── models/          # Mongoose schemas (16 models)
│   ├── routes/          # Express router definitions
│   ├── services/        # External service layers (payment, email, SMS, maps)
│   ├── sockets/         # Socket.io event handlers
│   ├── templates/       # HTML email & PDF templates
│   ├── utils/           # Helpers, generators, exporters
│   └── server.js        # App entry point
├── scripts/
│   ├── seed.js          # Database seeder with test data
│   ├── migrate.js       # Database migrations
│   └── backup.js        # Automated backup
├── .env.example         # Environment variables template
├── Dockerfile           # Docker configuration
├── docker-compose.yml   # Docker Compose (MongoDB + Redis + API)
└── ecosystem.config.js  # PM2 process manager config
```

---

## 🔑 API Endpoints

| Module | Base URL | Description |
|--------|----------|-------------|
| Auth | `/api/auth` | Register, login, OAuth, OTP |
| Users | `/api/users` | Profile, avatar, notifications |
| Weddings | `/api/weddings` | Wedding CRUD |
| Vendors | `/api/vendors` | Vendor profiles, search |
| Guests | `/api/guests` | Guest list, RSVP, bulk import |
| Tasks | `/api/tasks` | Task checklist |
| Expenses | `/api/expenses` | Budget tracking |
| Bookings | `/api/bookings` | Vendor booking management |
| Payments | `/api/payments` | Razorpay + Stripe |
| Chat | `/api/chat` | Real-time messaging |
| Reviews | `/api/reviews` | Vendor reviews |
| Notifications | `/api/notifications` | Push notifications |
| Blogs | `/api/blogs` | Content management |
| Dashboard | `/api/dashboard` | Role-based dashboards |
| Reports | `/api/reports` | Analytics & exports |
| Admin | `/api/admin` | Platform administration |
| Wishlist | `/api/wishlist` | Saved vendors |
| Support | `/api/support` | Help desk tickets |
| Seating | `/api/seating` | Seating chart |
| Website | `/api/website` | Wedding website builder |
| Coupons | `/api/coupons` | Discount coupons |
| Itinerary | `/api/itinerary` | Event timeline |

---

## 🔐 Authentication

All protected routes require:
```
Authorization: Bearer <access_token>
```

### User Roles
| Role | Access Level |
|------|-------------|
| `client` | Wedding planning features |
| `vendor` | Business management features |
| `admin` | Full platform access |

---

## 🛠️ Available Scripts

```bash
npm run dev          # Start with nodemon (hot reload)
npm start            # Production start
npm run seed         # Seed database with test data
npm run migrate      # Run database migrations
npm run backup       # Run manual backup
npm test             # Run test suite
```

---

## 🐳 Docker Deployment

```bash
# Development (with Mongo Express UI)
docker-compose --profile dev up -d

# Production
docker-compose up -d

# View logs
docker-compose logs -f api
```

---

## 🚀 PM2 Production

```bash
npm install -g pm2

# Start in cluster mode
pm2 start ecosystem.config.js --env production

# Monitor
pm2 monit

# Save & auto-start on reboot
pm2 save
pm2 startup
```

---

## 📧 Test Accounts (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@wedperfect.test | Password@123 |
| Client | priya@wedperfect.test | Password@123 |
| Vendor (Photo) | rahul@wedperfect.test | Password@123 |
| Vendor (Catering) | sneha@wedperfect.test | Password@123 |
| Vendor (Venue) | palace@wedperfect.test | Password@123 |

---

## 🔧 Key Dependencies

| Package | Purpose |
|---------|---------|
| `express` | HTTP framework |
| `mongoose` | MongoDB ODM |
| `jsonwebtoken` | JWT auth |
| `bcryptjs` | Password hashing |
| `cloudinary` | Media storage |
| `razorpay` | Indian payments |
| `stripe` | International payments |
| `nodemailer` | Email sending |
| `twilio` | SMS notifications |
| `socket.io` | Real-time events |
| `multer` | File uploads |
| `pdfkit` | PDF generation |
| `exceljs` | Excel export |
| `web-push` | Push notifications |
| `winston` | Logging |
| `helmet` | Security headers |
| `express-rate-limit` | Rate limiting |

---

## 📝 Environment Variables

See [`.env.example`](.env.example) for all required variables.

**Minimum required to start:**
- `MONGODB_URI`
- `JWT_SECRET`
- `JWT_REFRESH_SECRET`

All other services (Cloudinary, Stripe, Twilio, Redis) degrade gracefully with console warnings if not configured.

---

## 📞 Support

Built with ❤️ using the MERN stack.

---

## 📖 Technical Documentation

For detailed architecture and data flows, please refer to:
- [ER Diagram & Relationships](docs/architecture/ER_DIAGRAM.md)
- [Data Flow Diagrams (DFD)](docs/architecture/DATA_FLOW.md)
- [Indexing & Caching Strategy](docs/architecture/STRATEGY.md)
- [API Flow Examples](docs/api/FLOW_EXAMPLES.md)
