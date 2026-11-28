import { connectDB, disconnectDB } from '../config/db.js';
import { getFirebaseAuth, isFirebaseConfigured } from '../config/firebase.js';
import { User } from '../models/User.js';
import { Business } from '../models/Business.js';
import { Product } from '../models/Product.js';
import { StockTransaction } from '../models/StockTransaction.js';
import { FinancialTransaction } from '../models/FinancialTransaction.js';
import { Payment } from '../models/Payment.js';
import { MarketingPlan } from '../models/MarketingPlan.js';
import { Promotion } from '../models/Promotion.js';
import { CustomerReview } from '../models/CustomerReview.js';
import { AIRecommendation } from '../models/AIRecommendation.js';
import { Notification } from '../models/Notification.js';

const DEMO_ACCOUNTS = [
  {
    password: process.env.DEMO_ADMIN_PASSWORD || 'Admin@12345',
    user: {
      firebaseUid: 'demo-uid-admin',
      name: 'Platform Admin',
      email: 'admin@bizboost.lk',
      emailVerified: true,
      authProvider: 'password',
      role: 'ADMIN',
      isActive: true,
    },
    business: null,
  },
  {
    password: process.env.DEMO_CUSTOMER_PASSWORD || 'Demo@12345',
    user: {
      firebaseUid: 'demo-uid-freshmart',
      name: 'Kavinda Perera',
      email: 'owner@freshmart.lk',
      emailVerified: true,
      authProvider: 'password',
      role: 'OWNER',
      isActive: true,
    },
    business: {
      businessName: 'FreshMart Grocery',
      businessType: 'Grocery Store',
      location: 'Deraniyagala, Sri Lanka',
      description: 'Neighbourhood grocery store offering fresh staples and daily essentials.',
      preferredLanguage: 'English',
      currency: 'LKR',
      weeklyGoal: 'Increase weekend family shopping & reduce stockouts on staples',
    },
    products: [
      { name: 'Rice 5kg', category: 'Grains & Staples', SKU: 'PRD001', unit: 'bag', purchasePriceMinor: 115000, sellingPriceMinor: 135000, quantity: 45, minimumStock: 20, targetStock: 60 },
      { name: 'Sugar 1kg', category: 'Grains & Staples', SKU: 'PRD002', unit: 'pack', purchasePriceMinor: 24000, sellingPriceMinor: 29000, quantity: 8, minimumStock: 15, targetStock: 40 },
      { name: 'Milk Powder 400g', category: 'Dairy & Beverages', SKU: 'PRD003', unit: 'pack', purchasePriceMinor: 98000, sellingPriceMinor: 112000, quantity: 0, minimumStock: 10, targetStock: 25 },
      { name: 'Coconut Oil 1L', category: 'Cooking Essentials', SKU: 'PRD004', unit: 'bottle', purchasePriceMinor: 72000, sellingPriceMinor: 89000, quantity: 25, minimumStock: 10, targetStock: 35 },
    ],
    transactions: [
      { type: 'INCOME', category: 'Product Sales', amountMinor: 46000000, amountPaidMinor: 46000000, amountDueMinor: 0, paymentStatus: 'PAID', paymentMethod: 'Cash', description: 'Weekly counter grocery sales' },
      { type: 'INCOME', category: 'Other Income', amountMinor: 2500000, amountPaidMinor: 0, amountDueMinor: 2500000, paymentStatus: 'UNPAID', paymentMethod: 'Bank Transfer', description: 'Canteen credit grocery order' },
      { type: 'EXPENSE', category: 'Stock Purchases', amountMinor: 28650000, amountPaidMinor: 28650000, amountDueMinor: 0, paymentStatus: 'PAID', paymentMethod: 'Bank Transfer', description: 'Wholesale rice, sugar & oil restock' },
    ],
  },
  {
    password: process.env.DEMO_CUSTOMER_PASSWORD || 'Demo@12345',
    user: {
      firebaseUid: 'demo-uid-ceylonroast',
      name: 'Nethmi Jayawardena',
      email: 'nethmi@ceylonroast.lk',
      emailVerified: true,
      authProvider: 'google.com',
      role: 'OWNER',
      isActive: true,
    },
    business: {
      businessName: 'Ceylon Roast & Crumb',
      businessType: 'Café & Bakery',
      location: 'Nugegoda, Sri Lanka',
      description: 'Independent specialty coffee bar & artisan bakery.',
      preferredLanguage: 'English',
      currency: 'LKR',
      weeklyGoal: 'Boost weekday afternoon café traffic',
    },
    products: [
      { name: 'Oat Milk (1L Barista)', category: 'Dairy & Alternatives', SKU: 'CRC001', unit: 'pack', purchasePriceMinor: 115000, sellingPriceMinor: 180000, quantity: 4, minimumStock: 8, targetStock: 24 },
      { name: 'Arabica Espresso Beans 1kg', category: 'Coffee & Tea', SKU: 'CRC002', unit: 'bag', purchasePriceMinor: 480000, sellingPriceMinor: 750000, quantity: 14, minimumStock: 6, targetStock: 18 },
    ],
    transactions: [
      { type: 'INCOME', category: 'Product Sales', amountMinor: 15660000, amountPaidMinor: 15660000, amountDueMinor: 0, paymentStatus: 'PAID', paymentMethod: 'Card', description: 'Café counter & pastries' },
      { type: 'EXPENSE', category: 'Stock Purchases', amountMinor: 8470000, amountPaidMinor: 8470000, amountDueMinor: 0, paymentStatus: 'PAID', paymentMethod: 'Bank Transfer', description: 'Coffee beans & dairy restock' },
    ],
  },
  {
    password: process.env.DEMO_CUSTOMER_PASSWORD || 'Demo@12345',
    user: {
      firebaseUid: 'demo-uid-serendibstyle',
      name: 'Tharini Fernando',
      email: 'tharini@serendibstyle.lk',
      emailVerified: true,
      authProvider: 'password',
      role: 'OWNER',
      isActive: true,
    },
    business: {
      businessName: 'Serendib Style Boutique',
      businessType: 'Clothing Store',
      location: 'Kandy, Sri Lanka',
      description: 'Curated linen wear and handloom accessories.',
      preferredLanguage: 'Sinhala',
      currency: 'LKR',
      weeklyGoal: 'Clear seasonal linen dresses with weekend Instagram offers',
    },
    products: [
      { name: 'Handloom Linen Shirt', category: 'Apparel', SKU: 'SSB001', unit: 'pcs', purchasePriceMinor: 220000, sellingPriceMinor: 390000, quantity: 18, minimumStock: 5, targetStock: 25 },
      { name: 'Batik Summer Dress', category: 'Apparel', SKU: 'SSB002', unit: 'pcs', purchasePriceMinor: 280000, sellingPriceMinor: 480000, quantity: 3, minimumStock: 5, targetStock: 15 },
    ],
    transactions: [
      { type: 'INCOME', category: 'Product Sales', amountMinor: 19200000, amountPaidMinor: 17200000, amountDueMinor: 2000000, paymentStatus: 'PARTIAL', paymentMethod: 'Card', description: 'Weekend boutique sales + layaway' },
      { type: 'EXPENSE', category: 'Rent', amountMinor: 6500000, amountPaidMinor: 6500000, amountDueMinor: 0, paymentStatus: 'PAID', paymentMethod: 'Bank Transfer', description: 'Kandy store monthly rent' },
    ],
  },
];

async function ensureFirebaseUser(userSpec, password) {
  if (!isFirebaseConfigured()) {
    return userSpec.firebaseUid;
  }

  const fbAuth = getFirebaseAuth();
  try {
    const existing = await fbAuth.getUserByEmail(userSpec.email);
    await fbAuth.updateUser(existing.uid, {
      password,
      displayName: userSpec.name,
      emailVerified: true,
      disabled: !userSpec.isActive,
    });
    return existing.uid;
  } catch (err) {
    if (err?.code === 'auth/user-not-found') {
      const created = await fbAuth.createUser({
        email: userSpec.email,
        password,
        displayName: userSpec.name,
        emailVerified: true,
        disabled: !userSpec.isActive,
      });
      return created.uid;
    }
    throw err;
  }
}

async function seed() {
  await connectDB();
  console.log('Connected to MongoDB. Seeding demo accounts...');
  const fbEnabled = isFirebaseConfigured();
  console.log(
    fbEnabled
      ? 'Firebase Admin SDK configured: provisioning Firebase Auth accounts...'
      : 'Firebase Admin SDK not configured: seeding MongoDB only...'
  );

  for (const entry of DEMO_ACCOUNTS) {
    const resolvedUid = await ensureFirebaseUser(entry.user, entry.password);

    let user = await User.findOne({
      $or: [{ email: entry.user.email }, { firebaseUid: resolvedUid }],
    });
    if (!user) {
      user = await User.create({
        ...entry.user,
        firebaseUid: resolvedUid,
        authProvider: 'password',
      });
    } else if (user.firebaseUid !== resolvedUid || user.role !== entry.user.role) {
      user.firebaseUid = resolvedUid;
      user.role = entry.user.role;
      user.isActive = true;
      await user.save();
    }

    if (!entry.business) continue;

    let business = await Business.findOne({ ownerId: user._id });
    if (!business) {
      business = await Business.create({ ...entry.business, ownerId: user._id });
    }

    const existingProducts = await Product.countDocuments({ businessId: business._id });
    if (existingProducts === 0 && entry.products) {
      for (const p of entry.products) {
        const prod = await Product.create({ ...p, businessId: business._id });
        await StockTransaction.create({
          businessId: business._id,
          productId: prod._id,
          type: 'IN',
          quantity: prod.quantity > 0 ? prod.quantity : 1,
          previousStock: 0,
          updatedStock: prod.quantity,
          reason: 'Demo initial inventory',
          createdBy: user._id,
        });

        if (prod.quantity <= prod.minimumStock) {
          const isOut = prod.quantity <= 0;
          await Notification.findOneAndUpdate(
            { businessId: business._id, dedupeKey: `STOCK:${prod._id}`, isResolved: false },
            {
              businessId: business._id,
              type: isOut ? 'OUT_OF_STOCK' : 'LOW_STOCK',
              severity: isOut ? 'Critical' : 'Warning',
              title: isOut ? `${prod.name} is Out of Stock` : `${prod.name} is below minimum stock`,
              message: `${prod.quantity} ${prod.unit} remaining (min: ${prod.minimumStock}).`,
              productId: prod._id,
              dedupeKey: `STOCK:${prod._id}`,
              isRead: false,
              isResolved: false,
            },
            { upsert: true, new: true }
          );
        }
      }
    }

    const existingTx = await FinancialTransaction.countDocuments({ businessId: business._id });
    if (existingTx === 0 && entry.transactions) {
      for (const t of entry.transactions) {
        const tx = await FinancialTransaction.create({
          ...t,
          businessId: business._id,
          transactionDate: new Date(),
        });
        if (tx.amountPaidMinor > 0) {
          await Payment.create({
            businessId: business._id,
            transactionId: tx._id,
            amountMinor: tx.amountPaidMinor,
            paymentMethod: tx.paymentMethod,
            paymentDate: new Date(),
            createdBy: user._id,
          });
        }
      }
    }

    const existingPlans = await MarketingPlan.countDocuments({ businessId: business._id });
    if (existingPlans === 0) {
      await MarketingPlan.create({
        businessId: business._id,
        weekStarting: new Date(),
        weekTheme: `${business.businessName} Weekly Plan`,
        language: business.preferredLanguage,
        tasks: [
          {
            day: 'Monday',
            title: 'Post product highlight on Facebook',
            description: 'Showcase a popular item.',
            durationMinutes: 10,
            platform: 'Facebook',
            content: `Visit ${business.businessName} in ${business.location} today!`,
            CTA: 'Message us to order',
            status: 'COMPLETED',
            completedAt: new Date(),
          },
          {
            day: 'Tuesday',
            title: 'Send WhatsApp customer update',
            description: 'Engage regular shoppers.',
            durationMinutes: 10,
            platform: 'WhatsApp',
            content: `Fresh stock arrived at ${business.businessName}.`,
            CTA: 'Reply YES for details',
            status: 'PENDING',
          },
        ],
      });
    }

    const existingPromos = await Promotion.countDocuments({ businessId: business._id });
    if (existingPromos === 0 && entry.products?.[0]) {
      const p0 = entry.products[0];
      await Promotion.create({
        businessId: business._id,
        productName: p0.name,
        name: 'Weekend Special Offer',
        originalPriceMinor: p0.sellingPriceMinor,
        discountPercent: 10,
        promoPriceMinor: Math.round(p0.sellingPriceMinor * 0.9),
        startDate: new Date(),
        endDate: new Date(Date.now() + 5 * 86400000),
        status: 'Active',
        source: 'Owner Approved',
        approvedAt: new Date(),
      });
    }

    const existingReviews = await CustomerReview.countDocuments({ businessId: business._id });
    if (existingReviews === 0) {
      await CustomerReview.create({
        businessId: business._id,
        customerName: 'Nimal Perera',
        rating: 5,
        reviewDate: new Date(),
        text: 'Great service and friendly staff!',
        status: 'Pending',
        suggestedReply: `Thank you so much for visiting ${business.businessName}!`,
      });
    }

    const existingRecs = await AIRecommendation.countDocuments({ businessId: business._id });
    if (existingRecs === 0) {
      await AIRecommendation.create({
        businessId: business._id,
        category: 'Inventory',
        priority: 'High',
        title: `Review stock levels for ${business.businessName}`,
        explanation: 'Demo recommendation: Check items below minimum stock threshold.',
        supportingData: 'Seeded demo snapshot',
        suggestedAction: 'Open Stock Alerts',
        targetPage: 'stock-alerts',
        isDemoExample: true,
      });
    }
  }

  console.log('Demo seed completed successfully.');
  await disconnectDB();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
