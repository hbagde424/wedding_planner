require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const path = require('path');

// Load models
const User = require('../src/models/User');
const Vendor = require('../src/models/Vendor');
const Wedding = require('../src/models/Wedding');
const Task = require('../src/models/Task');
const Guest = require('../src/models/Guest');
const Expense = require('../src/models/Expense');
const Blog = require('../src/models/Blog');
const Moodboard = require('../src/models/Moodboard');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/wedperfect';

async function seed() {
  console.log('🌱 Starting database seed...\n');

  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    // Clear collections
    await Promise.all([
      User.deleteMany({ email: /wedperfect\.test/ }),
      Vendor.deleteMany({ businessName: /Demo|Test/ }),
      Blog.deleteMany({ slug: /demo-blog/ }),
      Moodboard.deleteMany({}),
    ]);
    console.log('🗑️  Cleared test data\n');

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // 1. Create Users
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    const password = await bcrypt.hash('Password@123', 12);

    const adminUser = await User.create({
      name: 'WedPerfect Admin',
      email: 'admin@wedperfect.test',
      password,
      role: 'admin',
      isVerified: true,
      profileImage: '',
    });

    const clientUser = await User.create({
      name: 'Priya Sharma',
      email: 'priya@wedperfect.test',
      password,
      role: 'client',
      isVerified: true,
      phone: '+919876543210',
    });

    const vendorUser1 = await User.create({
      name: 'Rahul Photography',
      email: 'rahul@wedperfect.test',
      password,
      role: 'vendor',
      isVerified: true,
    });

    const vendorUser2 = await User.create({
      name: 'Sneha Catering Co.',
      email: 'sneha@wedperfect.test',
      password,
      role: 'vendor',
      isVerified: true,
    });

    const vendorUser3 = await User.create({
      name: 'Grand Palace Venue',
      email: 'palace@wedperfect.test',
      password,
      role: 'vendor',
      isVerified: true,
    });

    console.log('✅ Created 5 test users\n');

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // 2. Create Vendor Profiles
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    const vendor1 = await Vendor.create({
      userId: vendorUser1._id,
      businessName: 'Rahul Photography Studio',
      category: 'Photography',
      description: 'Award-winning wedding photographer with 10+ years of experience. Capturing precious moments with artistic finesse and a touch of magic.',
      location: { city: 'Mumbai', state: 'Maharashtra', country: 'India' },
      contact: { phone: '+919876543211', email: 'studio@rahulphotography.test', website: 'https://rahulphoto.test' },
      priceRange: { min: 50000, max: 200000, currency: 'INR' },
      isVerified: true,
      isApproved: true,
      rating: 4.8,
      ratingCount: 127,
      gallery: [
        { url: 'https://images.unsplash.com/photo-1591604021695-0c69b7c05981?w=800', tags: ['wedding', 'outdoor'] },
        { url: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=800', tags: ['portrait'] },
        { url: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800', tags: ['ceremony'] },
      ],
      packages: [
        { name: 'Basic Package', price: 50000, description: 'Essential wedding photography coverage', includes: ['8 hour coverage', '500 edited photos', 'Online gallery', '1 photographer'], isPopular: false },
        { name: 'Premium Package', price: 100000, description: 'Complete wedding coverage with album', includes: ['12 hour coverage', '1000+ edited photos', 'Luxury album', '2 photographers', 'Pre-wedding shoot', 'Same-day preview'], isPopular: true },
        { name: 'Luxury Package', price: 200000, description: 'Ultimate photography experience', includes: ['Full day coverage', 'Unlimited photos', '2 luxury albums', '3 photographers', 'Drone shots', 'Cinematic video', 'Pre-wedding shoot'], isPopular: false },
      ],
      yearEstablished: 2014,
      teamSize: 8,
      languagesSpoken: ['Hindi', 'English', 'Marathi'],
      isFeatured: true,
    });

    const vendor2 = await Vendor.create({
      userId: vendorUser2._id,
      businessName: 'Sneha Catering Co.',
      category: 'Catering',
      description: 'Traditional and fusion cuisines for weddings across Maharashtra. Serving 5000+ guests with impeccable quality since 2010.',
      location: { city: 'Pune', state: 'Maharashtra', country: 'India' },
      contact: { phone: '+919876543212', email: 'info@snehacatering.test' },
      priceRange: { min: 800, max: 3000, currency: 'INR' },
      isVerified: true,
      isApproved: true,
      rating: 4.6,
      ratingCount: 89,
      packages: [
        { name: 'Veg Menu', price: 800, description: 'Per plate veg menu', includes: ['4 starters', '6 main course', '4 desserts', 'Live counters'], isPopular: false },
        { name: 'Non-Veg Menu', price: 1200, description: 'Per plate non-veg menu', includes: ['6 starters', '8 main course', '5 desserts', 'Live counters', 'Biryani station'], isPopular: true },
      ],
      yearEstablished: 2010,
      languagesSpoken: ['Marathi', 'Hindi'],
    });

    const vendor3 = await Vendor.create({
      userId: vendorUser3._id,
      businessName: 'Grand Palace Banquet',
      category: 'Venue',
      description: 'Luxurious wedding venue with stunning architecture and world-class amenities. Your dream wedding deserves nothing less.',
      location: { city: 'Mumbai', state: 'Maharashtra', country: 'India' },
      contact: { phone: '+919876543213', email: 'events@grandpalace.test', website: 'https://grandpalace.test' },
      priceRange: { min: 300000, max: 1500000, currency: 'INR' },
      isVerified: true,
      isApproved: true,
      rating: 4.9,
      ratingCount: 203,
      isFeatured: true,
      packages: [
        { name: 'Day Event', price: 300000, description: 'Full day venue for 500 guests', includes: ['10 hour booking', 'Parking for 200 cars', 'Bridal suite', 'Basic decoration'] },
        { name: 'Premium 2-Day Event', price: 700000, description: 'Multi-day event for up to 1000 guests', includes: ['2 day booking', 'Premium decoration', 'Luxury bridal suite', 'VIP entrance', 'Coordination team'] },
      ],
    });

    console.log('✅ Created 3 vendor profiles\n');

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // 3. Create a Wedding
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    const wedding = await Wedding.create({
      userId: clientUser._id,
      title: "Priya & Arjun's Royal Wedding",
      groomName: 'Arjun Verma',
      brideName: 'Priya Sharma',
      weddingDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      budget: 2500000,
      expectedGuestCount: 500,
      weddingStyle: 'North Indian',
      status: 'planning',
    });

    await Task.insertMany([
      { weddingId: wedding._id, title: 'Book Photography Studio', status: 'done', priority: 'high', dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000) },
      { weddingId: wedding._id, title: 'Finalize Catering Menu', status: 'in_progress', priority: 'high', dueDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000) },
      { weddingId: wedding._id, title: 'Send Wedding Invitations', status: 'todo', priority: 'high', dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
      { weddingId: wedding._id, title: 'Book Mehendi Artist', status: 'todo', priority: 'medium', dueDate: new Date(Date.now() + 40 * 24 * 60 * 60 * 1000) },
      { weddingId: wedding._id, title: 'Arrange Transportation', status: 'todo', priority: 'medium', category: 'other', dueDate: new Date(Date.now() + 50 * 24 * 60 * 60 * 1000) },
      { weddingId: wedding._id, title: 'Book DJ / Band', status: 'todo', priority: 'low', dueDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000) },
    ]);

    // 5. Create Guests
    await Guest.insertMany([
      { weddingId: wedding._id, clientId: clientUser._id, name: 'Rajesh Verma', relation: 'Father of Groom', side: 'groom', rsvpStatus: 'confirmed', mealPreference: 'Veg', phone: '+919876500001' },
      { weddingId: wedding._id, clientId: clientUser._id, name: 'Sunita Verma', relation: 'Mother of Groom', side: 'groom', rsvpStatus: 'confirmed', mealPreference: 'Veg' },
      { weddingId: wedding._id, clientId: clientUser._id, name: 'Ravi Sharma', relation: 'Father of Bride', side: 'bride', rsvpStatus: 'confirmed', mealPreference: 'Non-Veg' },
      { weddingId: wedding._id, clientId: clientUser._id, name: 'Meena Sharma', relation: 'Mother of Bride', side: 'bride', rsvpStatus: 'confirmed', mealPreference: 'Veg' },
      { weddingId: wedding._id, clientId: clientUser._id, name: 'Kunal Verma', relation: 'Brother of Groom', side: 'groom', rsvpStatus: 'confirmed', email: 'kunal@test.com' },
      { weddingId: wedding._id, clientId: clientUser._id, name: 'Kavita Gupta', relation: 'Friend of Bride', side: 'bride', rsvpStatus: 'maybe', mealPreference: 'Vegan' },
      { weddingId: wedding._id, clientId: clientUser._id, name: 'Amit Singh', relation: 'College Friend', side: 'groom', rsvpStatus: 'pending' },
      { weddingId: wedding._id, clientId: clientUser._id, name: 'Pooja Jain', relation: 'Colleague', side: 'bride', rsvpStatus: 'declined' },
    ]);

    // 6. Create Expenses
    await Expense.insertMany([
      { weddingId: wedding._id, description: 'Venue booking advance', amount: 150000, category: 'venue_decor', isPaid: true },
      { weddingId: wedding._id, description: 'Photography package', amount: 100000, category: 'photography', isPaid: false, isPartialPayment: true },
      { weddingId: wedding._id, description: 'Wedding card design & print', amount: 25000, category: 'invitations', isPaid: true },
      { weddingId: wedding._id, description: 'Bridal lehenga', amount: 180000, category: 'attire_bride', isPaid: true },
      { weddingId: wedding._id, description: 'Catering advance (500 guests)', amount: 200000, category: 'catering', isPaid: false },
      { weddingId: wedding._id, description: 'Floral decoration advance', amount: 80000, category: 'venue_decor', isPaid: false, isPartialPayment: true },
    ]);

    console.log('✅ Created wedding with tasks, guests, and expenses\n');

    // 7. Create Blog Posts
    await Blog.insertMany([
      {
        title: '10 Budget-Saving Tips for Your Dream Wedding',
        slug: 'demo-blog-budget-tips',
        content: 'Planning a wedding on a budget? Here are proven strategies to make your big day magical without breaking the bank. Start by setting a clear budget, prioritizing what matters most, and comparing vendor quotes.',
        excerpt: 'Proven strategies to make your big day magical without breaking the bank.',
        authorId: adminUser._id,
        category: 'planning_tips',
        tags: ['budget', 'tips', 'planning'],
        isPublished: true,
        isFeatured: true,
        views: 1240,
        publishedAt: new Date(),
      },
      {
        title: 'How to Choose the Perfect Wedding Photographer',
        slug: 'demo-blog-photography-guide',
        content: "Your wedding photos will last a lifetime. Here's everything you need to know to find your perfect photographer. Look at their portfolio, read reviews, and always meet in person before booking.",
        excerpt: 'Everything you need to know to find your perfect wedding photographer.',
        authorId: adminUser._id,
        category: 'vendor_stories',
        tags: ['photography', 'vendors', 'guide'],
        isPublished: true,
        views: 980,
        publishedAt: new Date(),
      },
      {
        title: 'Complete Wedding Planning Timeline: 12 Months Checklist',
        slug: 'demo-blog-timeline',
        content: 'Starting from the moment you say yes, here is a complete month-by-month wedding planning checklist to keep you on track and stress-free.',
        excerpt: 'Month-by-month wedding planning checklist to keep you on track.',
        authorId: adminUser._id,
        category: 'planning_tips',
        tags: ['checklist', 'timeline', 'planning'],
        isPublished: true,
        isFeatured: true,
        views: 2150,
        publishedAt: new Date(),
      },
    ]);

    console.log('✅ Created 3 blog posts\n');

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // Summary
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // 8. Create Moodboard
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    await Moodboard.create({
      weddingId: wedding._id,
      clientId: clientUser._id,
      title: 'Our Dream Floral Wedding',
      items: [
        {
          url: 'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?w=800',
          note: 'Stunning floral arch for the ceremony',
          tags: ['decor', 'flowers'],
        },
        {
          url: 'https://images.unsplash.com/photo-1519225495810-75123321954b?w=800',
          note: 'Soft pastel table settings',
          tags: ['reception', 'tables'],
        },
      ],
      colors: [
        { hex: '#fdf2f8', name: 'Soft Pink' },
        { hex: '#7c3aed', name: 'Royal Purple' },
        { hex: '#ffffff', name: 'Pure White' },
      ],
    });
    console.log('✅ Created sample moodboard\n');

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🎉 Database seeded successfully!\n');
    console.log('📧 Test Accounts (Password: Password@123)');
    console.log('─────────────────────────────────────────');
    console.log('👑 Admin:  admin@wedperfect.test');
    console.log('👰 Client: priya@wedperfect.test');
    console.log('📸 Vendor: rahul@wedperfect.test (Photography)');
    console.log('🍽️  Vendor: sneha@wedperfect.test (Catering)');
    console.log('🏛️  Vendor: palace@wedperfect.test (Venue)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    process.exit(1);
  }
}

seed();
