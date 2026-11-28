import {
  INITIAL_BUSINESSES,
  INITIAL_PRODUCTS,
  INITIAL_STOCK_MOVEMENTS,
  INITIAL_TRANSACTIONS,
  WEEKLY_MARKETING_PLANS,
  INITIAL_PROMOTIONS,
  INITIAL_REVIEWS,
  INITIAL_AI_RECOMMENDATIONS,
  INITIAL_NOTIFICATIONS,
} from './mockData';

export const DEMO_ACCOUNTS = [
  {
    id: 'demo-freshmart',
    role: 'OWNER',
    isPrimaryCustomer: true,
    userName: 'Kavinda Perera',
    email: 'owner@freshmart.lk',
    businessName: 'FreshMart Grocery',
    businessType: 'Grocery Store',
    location: 'Deraniyagala, Sri Lanka',
    badge: 'Primary Demo Customer',
    description: 'Neighbourhood grocery store with daily staples, low-stock alerts, and LKR cashflow.',
  },
  {
    id: 'demo-bakery',
    role: 'OWNER',
    isPrimaryCustomer: false,
    userName: 'Nethmi Silva',
    email: 'nethmi@ceylonroast.lk',
    businessName: 'Ceylon Roast & Crumb',
    businessType: 'Restaurant / Bakery',
    location: 'Colombo 03, Sri Lanka',
    badge: 'Demo Customer',
    description: 'Artisan cafe and bakery tracking coffee beans, pastries, and weekend promos.',
  },
  {
    id: 'demo-clothing',
    role: 'OWNER',
    isPrimaryCustomer: false,
    userName: 'Tharini Jayawardena',
    email: 'tharini@serendibstyle.lk',
    businessName: 'Serendib Style Boutique',
    businessType: 'Clothing Store',
    location: 'Kandy, Sri Lanka',
    badge: 'Demo Customer',
    description: 'Handloom and batik apparel shop managing seasonal collections and stock.',
  },
  {
    id: 'demo-admin',
    role: 'ADMIN',
    isPrimaryCustomer: false,
    userName: 'System Administrator',
    email: 'admin@bizboost.lk',
    businessName: 'BizBoost AI Platform Console',
    businessType: 'Platform Operations',
    location: 'Colombo, Sri Lanka',
    badge: 'Admin Monitor',
    description: 'Monitor all businesses, user accounts, LKR volume, inventory health, and audit feed.',
  },
];

const BAKERY_BUSINESSES = [
  {
    id: 'biz-bakery',
    name: 'Ceylon Roast & Crumb — Galle Rd',
    shortName: 'Ceylon Roast',
    type: 'Restaurant / Bakery',
    location: '184 Galle Road, Colombo 03, Sri Lanka',
    language: 'English',
    currency: 'LKR',
    goal: 'Increase morning coffee combo orders & keep pastry ingredients stocked',
    description:
      'Boutique bakery and espresso bar in Colombo 03 serving freshly baked sourdough, short eats, and Ceylon single-origin coffee.',
  },
];

const BAKERY_PRODUCTS = [
  {
    id: 'bak-prod-1',
    name: 'Arabica Espresso Beans 1kg',
    category: 'Beverages',
    sku: 'CRC-BEV-001',
    unit: 'bag',
    currentStock: 5,
    minStock: 8,
    targetStock: 20,
    purchasePrice: 3600,
    sellingPrice: 5200,
    aiReorderNote: 'Below minimum stock. Reorder 15 bags before Friday morning rush.',
  },
  {
    id: 'bak-prod-2',
    name: 'Butter Croissant Pack (6 pcs)',
    category: 'Bakery',
    sku: 'CRC-BAK-002',
    unit: 'box',
    currentStock: 18,
    minStock: 10,
    targetStock: 30,
    purchasePrice: 1200,
    sellingPrice: 1950,
    aiReorderNote: 'Healthy stock level. High weekend morning margin.',
  },
  {
    id: 'bak-prod-3',
    name: 'Unsalted Cultured Butter 500g',
    category: 'Dairy',
    sku: 'CRC-DAI-003',
    unit: 'block',
    currentStock: 0,
    minStock: 12,
    targetStock: 28,
    purchasePrice: 1450,
    sellingPrice: 1850,
    aiReorderNote: 'Out of stock. Crucial ingredient for pastry production.',
  },
  {
    id: 'bak-prod-4',
    name: 'Cinnamon Roll Glaze 1L',
    category: 'Bakery',
    sku: 'CRC-BAK-004',
    unit: 'bottle',
    currentStock: 14,
    minStock: 6,
    targetStock: 18,
    purchasePrice: 920,
    sellingPrice: 1400,
    aiReorderNote: 'Stock is stable for 10 days at current sell-through.',
  },
];

const BAKERY_MOVEMENTS = [
  {
    id: 'bak-mov-1',
    productId: 'bak-prod-1',
    productName: 'Arabica Espresso Beans 1kg',
    type: 'OUT',
    quantity: 4,
    previousStock: 9,
    updatedStock: 5,
    reason: 'Barista weekly hopper refill',
    recordedBy: 'Nethmi Silva',
    timestamp: '2026-11-27 08:30',
  },
  {
    id: 'bak-mov-2',
    productId: 'bak-prod-2',
    productName: 'Butter Croissant Pack (6 pcs)',
    type: 'IN',
    quantity: 12,
    previousStock: 6,
    updatedStock: 18,
    reason: 'Morning oven batch restock',
    recordedBy: 'Nethmi Silva',
    timestamp: '2026-11-26 06:45',
  },
];

const BAKERY_TRANSACTIONS = [
  {
    id: 'bak-tx-1',
    type: 'INCOME',
    category: 'Cafe Counter Sales',
    amount: 68500,
    status: 'Paid',
    method: 'Card',
    date: '2026-11-27',
    description: 'Morning coffee & pastry counter sales',
    notes: 'Strong commuter rush',
  },
  {
    id: 'bak-tx-2',
    type: 'INCOME',
    category: 'Corporate Catering',
    amount: 42000,
    status: 'Unpaid',
    method: 'Bank Transfer',
    date: '2026-11-26',
    description: 'Office tea-time platter invoice #C-118',
    notes: 'Due in 5 days',
  },
  {
    id: 'bak-tx-3',
    type: 'EXPENSE',
    category: 'Dairy & Roastery Supply',
    amount: 29400,
    status: 'Paid',
    method: 'Bank Transfer',
    date: '2026-11-25',
    description: 'Roastery invoice for beans & dairy delivery',
    notes: '',
  },
];

const BAKERY_PROMOTIONS = [
  {
    id: 'bak-promo-1',
    name: 'Morning Brew & Croissant Combo',
    product: 'Butter Croissant Pack (6 pcs)',
    originalPrice: 1950,
    discountPercent: 15,
    promoPrice: 1658,
    startDate: '2026-11-24',
    endDate: '2026-12-05',
    status: 'ACTIVE',
    source: 'AI_SUGGESTED',
    targetCustomers: 'Colombo office commuters',
    description: 'Bundle breakfast pastries with Americano between 7:30 AM and 10:00 AM.',
  },
];

const BAKERY_REVIEWS = [
  {
    id: 'bak-rev-1',
    customerName: 'Dilshan Fernando',
    rating: 5,
    date: '2026-11-26',
    text: 'Best iced latte and warm croissants along Galle Road!',
    status: 'PENDING',
    suggestedReply:
      'Thank you Dilshan! We bake our croissants fresh every morning and appreciate your kind words.',
  },
];

const BAKERY_RECOMMENDATIONS = [
  {
    id: 'bak-ai-1',
    category: 'INVENTORY',
    priority: 'HIGH',
    title: 'Urgent restock for Unsalted Butter & Espresso Beans',
    explanation: 'Butter is at 0 blocks and espresso beans are below the 8-bag threshold.',
    supportingData: '2 critical bakery items at or below minimum threshold',
    suggestedAction: 'Review Stock Alerts',
    targetPage: 'stock-alerts',
  },
  {
    id: 'bak-ai-2',
    category: 'FINANCE',
    priority: 'MEDIUM',
    title: 'Follow up on LKR 42,000 corporate catering invoice',
    explanation: 'Invoice #C-118 remains unpaid and improves working capital once settled.',
    supportingData: '1 unpaid catering invoice totaling LKR 42,000',
    suggestedAction: 'Open Finance Income',
    targetPage: 'finance-income',
  },
];

const BAKERY_NOTIFICATIONS = [
  {
    id: 'bak-not-1',
    category: 'STOCK',
    severity: 'CRITICAL',
    title: 'Unsalted Cultured Butter 500g is out of stock',
    message: 'Current stock is 0 block(s). Recommended reorder: 28 blocks.',
    timestamp: '2026-11-27 08:15',
    read: false,
    targetPage: 'stock-alerts',
  },
  {
    id: 'bak-not-2',
    category: 'FINANCE',
    severity: 'WARNING',
    title: 'Unpaid catering invoice (LKR 42,000)',
    message: 'Corporate Catering invoice #C-118 awaits settlement.',
    timestamp: '2026-11-26 16:00',
    read: false,
    targetPage: 'finance-income',
  },
];

const CLOTHING_BUSINESSES = [
  {
    id: 'biz-clothing',
    name: 'Serendib Style Boutique — Kandy',
    shortName: 'Serendib Style',
    type: 'Clothing Store',
    location: '62 Peradeniya Rd, Kandy, Sri Lanka',
    language: 'English',
    currency: 'LKR',
    goal: 'Grow festive handloom orders across Kandy and online deliveries',
    description:
      'Contemporary Sri Lankan handloom shirts, batik dresses, and woven accessories crafted by local artisans.',
  },
];

const CLOTHING_PRODUCTS = [
  {
    id: 'clo-prod-1',
    name: 'Handloom Linen Shirt (Blue)',
    category: 'Menswear',
    sku: 'SSB-MEN-001',
    unit: 'piece',
    currentStock: 6,
    minStock: 10,
    targetStock: 25,
    purchasePrice: 2800,
    sellingPrice: 4650,
    aiReorderNote: 'Low stock in M/L sizes. Request 19 pieces from weaver.',
  },
  {
    id: 'clo-prod-2',
    name: 'Batik Midi Dress (Emerald)',
    category: 'Womenswear',
    sku: 'SSB-WOM-002',
    unit: 'piece',
    currentStock: 22,
    minStock: 8,
    targetStock: 24,
    purchasePrice: 4100,
    sellingPrice: 6900,
    aiReorderNote: 'Healthy stock level. Ideal candidate for seasonal feature.',
  },
  {
    id: 'clo-prod-3',
    name: 'Woven Cotton Shawl',
    category: 'Accessories',
    sku: 'SSB-ACC-003',
    unit: 'piece',
    currentStock: 19,
    minStock: 10,
    targetStock: 30,
    purchasePrice: 1100,
    sellingPrice: 1950,
    aiReorderNote: 'Adequate stock for gift bundles.',
  },
];

const CLOTHING_MOVEMENTS = [
  {
    id: 'clo-mov-1',
    productId: 'clo-prod-1',
    productName: 'Handloom Linen Shirt (Blue)',
    type: 'OUT',
    quantity: 5,
    previousStock: 11,
    updatedStock: 6,
    reason: 'Weekend boutique sales & courier dispatch',
    recordedBy: 'Tharini Jayawardena',
    timestamp: '2026-11-27 11:20',
  },
];

const CLOTHING_TRANSACTIONS = [
  {
    id: 'clo-tx-1',
    type: 'INCOME',
    category: 'Boutique Sales',
    amount: 94500,
    status: 'Paid',
    method: 'Card',
    date: '2026-11-27',
    description: 'Handloom shirts & batik dresses weekend total',
    notes: 'Festival shoppers',
  },
  {
    id: 'clo-tx-2',
    type: 'EXPENSE',
    category: 'Artisan Supplier Payment',
    amount: 38000,
    status: 'Paid',
    method: 'Bank Transfer',
    date: '2026-11-24',
    description: 'Handloom weaver batch payment',
    notes: '',
  },
];

const CLOTHING_PROMOTIONS = [
  {
    id: 'clo-promo-1',
    name: 'Festive Handloom Bundle 10% Off',
    product: 'Batik Midi Dress (Emerald)',
    originalPrice: 6900,
    discountPercent: 10,
    promoPrice: 6210,
    startDate: '2026-11-25',
    endDate: '2026-12-10',
    status: 'ACTIVE',
    source: 'MANUAL',
    targetCustomers: 'Festival gift shoppers',
    description: '10% discount on selected batik dresses and woven shawls.',
  },
];

const CLOTHING_REVIEWS = [
  {
    id: 'clo-rev-1',
    customerName: 'Amaya Wickramasinghe',
    rating: 5,
    date: '2026-11-25',
    text: 'Beautiful handloom stitching and fast delivery to Colombo.',
    status: 'PENDING',
    suggestedReply:
      'Thank you Amaya! We are delighted you love the handloom finish and look forward to serving you again.',
  },
];

const CLOTHING_RECOMMENDATIONS = [
  {
    id: 'clo-ai-1',
    category: 'MARKETING',
    priority: 'MEDIUM',
    title: 'Feature Batik Midi Dress before weekend traffic',
    explanation: '22 pieces are ready to ship with strong 40% gross margin.',
    supportingData: 'Highest available ready-stock apparel item in Kandy branch',
    suggestedAction: 'Open Promotions',
    targetPage: 'marketing-promotions',
  },
];

const CLOTHING_NOTIFICATIONS = [
  {
    id: 'clo-not-1',
    category: 'STOCK',
    severity: 'WARNING',
    title: 'Low stock: Handloom Linen Shirt (Blue)',
    message: 'Only 6 pieces remaining vs minimum level of 10 pieces.',
    timestamp: '2026-11-27 11:30',
    read: false,
    targetPage: 'stock-alerts',
  },
];

const DATASETS = {
  'demo-freshmart': {
    businesses: INITIAL_BUSINESSES,
    products: INITIAL_PRODUCTS,
    movements: INITIAL_STOCK_MOVEMENTS,
    transactions: INITIAL_TRANSACTIONS,
    plansByLang: WEEKLY_MARKETING_PLANS,
    promotions: INITIAL_PROMOTIONS,
    reviews: INITIAL_REVIEWS,
    recommendations: INITIAL_AI_RECOMMENDATIONS,
    notifications: INITIAL_NOTIFICATIONS,
  },
  'demo-bakery': {
    businesses: BAKERY_BUSINESSES,
    products: BAKERY_PRODUCTS,
    movements: BAKERY_MOVEMENTS,
    transactions: BAKERY_TRANSACTIONS,
    plansByLang: WEEKLY_MARKETING_PLANS,
    promotions: BAKERY_PROMOTIONS,
    reviews: BAKERY_REVIEWS,
    recommendations: BAKERY_RECOMMENDATIONS,
    notifications: BAKERY_NOTIFICATIONS,
  },
  'demo-clothing': {
    businesses: CLOTHING_BUSINESSES,
    products: CLOTHING_PRODUCTS,
    movements: CLOTHING_MOVEMENTS,
    transactions: CLOTHING_TRANSACTIONS,
    plansByLang: WEEKLY_MARKETING_PLANS,
    promotions: CLOTHING_PROMOTIONS,
    reviews: CLOTHING_REVIEWS,
    recommendations: CLOTHING_RECOMMENDATIONS,
    notifications: CLOTHING_NOTIFICATIONS,
  },
  'demo-admin': {
    businesses: [
      {
        id: 'biz-platform-admin',
        name: 'BizBoost AI Platform Console',
        shortName: 'Admin Console',
        type: 'Platform Operations',
        location: 'Colombo, Sri Lanka',
        language: 'English',
        currency: 'LKR',
        goal: 'Monitor tenant businesses, users, LKR volume, stock health, and audit trails',
        description: 'Central administration workspace for BizBoost AI.',
      },
    ],
    products: [],
    movements: [],
    transactions: [],
    plansByLang: WEEKLY_MARKETING_PLANS,
    promotions: [],
    reviews: [],
    recommendations: [],
    notifications: [
      ...BAKERY_NOTIFICATIONS,
      ...CLOTHING_NOTIFICATIONS,
    ],
  },
};

export function getDemoAccountMeta(accountId) {
  return DEMO_ACCOUNTS.find((a) => a.id === accountId) || DEMO_ACCOUNTS[0];
}

export function getDemoDataset(accountId = 'demo-freshmart') {
  return DATASETS[accountId] || DATASETS['demo-freshmart'];
}

export function getDemoAdminSnapshot() {
  const customerAccounts = DEMO_ACCOUNTS.filter((a) => a.role !== 'ADMIN');

  const businesses = customerAccounts.map((acc) => {
    const ds = getDemoDataset(acc.id);
    const primaryBiz = ds.businesses[0];
    const incomeMinor =
      ds.transactions
        .filter((t) => t.type === 'INCOME')
        .reduce((sum, t) => sum + t.amount, 0) * 100;
    const expenseMinor =
      ds.transactions
        .filter((t) => t.type === 'EXPENSE')
        .reduce((sum, t) => sum + t.amount, 0) * 100;
    const lowStockCount = ds.products.filter((p) => p.currentStock <= p.minStock).length;

    return {
      _id: primaryBiz.id,
      businessName: acc.businessName,
      businessType: acc.businessType,
      location: acc.location,
      currency: primaryBiz.currency || 'LKR',
      preferredLanguage: primaryBiz.language || 'English',
      owner: {
        name: acc.userName,
        email: acc.email,
        isActive: true,
      },
      metrics: {
        productCount: ds.products.length,
        lowStockCount,
        incomeMinor,
        expenseMinor,
      },
    };
  });

  const users = DEMO_ACCOUNTS.map((acc) => ({
    _id: acc.id,
    name: acc.userName,
    email: acc.email,
    role: acc.role,
    isActive: true,
    createdAt: '2026-11-20T09:00:00.000Z',
    business:
      acc.role === 'ADMIN'
        ? null
        : {
            _id: getDemoDataset(acc.id).businesses[0].id,
            businessName: acc.businessName,
            businessType: acc.businessType,
          },
  }));

  const allProducts = customerAccounts.flatMap((acc) => getDemoDataset(acc.id).products);
  const allTransactions = customerAccounts.flatMap((acc) =>
    getDemoDataset(acc.id).transactions.map((t) => ({
      ...t,
      businessName: acc.businessName,
    }))
  );
  const allMovements = customerAccounts.flatMap((acc) =>
    getDemoDataset(acc.id).movements.map((m) => ({
      ...m,
      businessName: acc.businessName,
    }))
  );
  const allNotifications = customerAccounts.flatMap((acc) =>
    getDemoDataset(acc.id).notifications.map((n) => ({
      ...n,
      businessName: acc.businessName,
    }))
  );
  const allPromotions = customerAccounts.flatMap((acc) => getDemoDataset(acc.id).promotions);
  const allRecommendations = customerAccounts.flatMap((acc) =>
    getDemoDataset(acc.id).recommendations.map((r) => ({
      ...r,
      businessName: acc.businessName,
    }))
  );

  const totalIncomeMinor =
    allTransactions
      .filter((t) => t.type === 'INCOME')
      .reduce((sum, t) => sum + t.amount, 0) * 100;
  const totalExpenseMinor =
    allTransactions
      .filter((t) => t.type === 'EXPENSE')
      .reduce((sum, t) => sum + t.amount, 0) * 100;
  const unpaidMinor =
    allTransactions
      .filter((t) => t.type === 'INCOME' && t.status !== 'Paid')
      .reduce((sum, t) => sum + t.amount, 0) * 100;
  const lowStockCount = allProducts.filter((p) => p.currentStock <= p.minStock && p.currentStock > 0).length;
  const outOfStockCount = allProducts.filter((p) => p.currentStock === 0).length;

  return {
    overview: {
      system: {
        mode: 'DEMO',
        status: 'HEALTHY',
        uptimeSeconds: 18420,
        databaseConnected: true,
        timestamp: new Date().toISOString(),
      },
      users: {
        total: users.length,
        active: users.length,
        admins: users.filter((u) => u.role === 'ADMIN').length,
      },
      businesses: {
        total: businesses.length,
        active: businesses.length,
      },
      inventory: {
        totalProducts: allProducts.length,
        lowStockCount,
        outOfStockCount,
        stockMovements: allMovements.length,
      },
      financial: {
        totalTransactions: allTransactions.length,
        incomeMinor: totalIncomeMinor,
        expenseMinor: totalExpenseMinor,
        netProfitMinor: totalIncomeMinor - totalExpenseMinor,
        unpaidMinor,
      },
      marketingAndAi: {
        weeklyPlans: customerAccounts.length,
        promotions: allPromotions.length,
        recommendations: allRecommendations.length,
      },
      notifications: {
        total: allNotifications.length,
        unread: allNotifications.filter((n) => !n.read).length,
      },
    },
    users,
    businesses,
    audit: {
      stockMovements: allMovements.slice(0, 10).map((m) => ({
        _id: m.id,
        type: m.type,
        quantity: m.quantity,
        reason: m.reason,
        createdAt: m.timestamp,
        productId: { name: m.productName },
        businessId: { businessName: m.businessName },
      })),
      transactions: allTransactions.slice(0, 10).map((t) => ({
        _id: t.id,
        type: t.type,
        category: t.category,
        description: t.description,
        amountMinor: t.amount * 100,
        paymentStatus: t.status === 'Paid' ? 'PAID' : 'UNPAID',
        transactionDate: t.date,
        businessId: { businessName: t.businessName },
      })),
      notifications: allNotifications.slice(0, 10).map((n) => ({
        _id: n.id,
        type: n.category,
        severity: n.severity,
        title: n.title,
        isRead: n.read,
        createdAt: n.timestamp,
        businessId: { businessName: n.businessName },
      })),
      recommendations: allRecommendations.slice(0, 10).map((r) => ({
        _id: r.id,
        category: r.category,
        priority: r.priority,
        title: r.title,
        createdAt: '2026-11-27',
        businessId: { businessName: r.businessName },
      })),
    },
  };
}
