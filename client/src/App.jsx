import React, { useState, useEffect, useCallback } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { Toast } from './components/ui/Toast';
import { LoadingState, ErrorState } from './components/ui/StateViews';
import { ProtectedRoute } from './components/ProtectedRoute';
import { useAuth } from './hooks/useAuth';
import { api } from './api/client';
import {
  INITIAL_BUSINESSES,
  INITIAL_PRODUCTS,
  INITIAL_STOCK_MOVEMENTS,
  INITIAL_TRANSACTIONS,
  MONTHLY_FINANCE_SERIES,
  WEEKLY_MARKETING_PLANS,
  INITIAL_PROMOTIONS,
  INITIAL_REVIEWS,
  INITIAL_AI_RECOMMENDATIONS,
  INITIAL_NOTIFICATIONS,
} from './data/mockData';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { BusinessOnboardingPage } from './pages/AuthPage';
import {
  PrivacyPolicyPage,
  TermsPage,
  NotFoundPage,
} from './pages/LegalAndNotFoundPages';
import { DashboardPage } from './pages/DashboardPage';
import {
  MarketingWeeklyPlanPage,
  ContentGeneratorPage,
  PromotionsPage,
  ReviewRepliesPage,
} from './pages/MarketingPage';
import {
  InventoryProductsPage,
  ProductFormPage,
  StockAlertsPage,
  StockHistoryPage,
} from './pages/InventoryPage';
import { FinanceOverviewPage, TransactionsLedgerPage } from './pages/FinancePage';
import { AdvisorPage } from './pages/AdvisorPage';
import { NotificationsPage, SettingsPage } from './pages/NotificationsAndSettingsPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { DEMO_ACCOUNTS, getDemoDataset, getDemoAccountMeta } from './data/demoAccounts';

const PAGE_TO_PATH = {
  admin: '/admin',
  'admin-users': '/admin?tab=users',
  'admin-businesses': '/admin?tab=businesses',
  'admin-audit': '/admin?tab=audit',
  dashboard: '/dashboard',
  'marketing-plans': '/marketing',
  'marketing-generator': '/marketing/content',
  'marketing-promotions': '/marketing/promotions',
  'marketing-reviews': '/marketing/reviews',
  'inventory-products': '/inventory',
  'inventory-add': '/inventory/add',
  'stock-alerts': '/inventory/alerts',
  'stock-history': '/inventory/history',
  'finance-overview': '/finance',
  'finance-income': '/finance/income',
  'finance-expenses': '/finance/expenses',
  'finance-transactions': '/finance/transactions',
  'finance-reports': '/finance/reports',
  'ai-advisor': '/advisor',
  notifications: '/notifications',
  settings: '/settings',
};

const PATH_TO_PAGE = Object.fromEntries(
  Object.entries(PAGE_TO_PATH).map(([k, v]) => [v, k])
);

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    isAuthenticated,
    isDemoMode,
    demoAccountId,
    isAdmin,
    mongoUser,
    mongoBusiness,
    loading: authLoading,
    logout,
    enterDemoMode,
    switchDemoAccount,
    refreshProfile,
  } = useAuth();

  const [onboardingLoading, setOnboardingLoading] = useState(false);
  const [onboardingError, setOnboardingError] = useState('');
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState('');

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState('');

  const [businesses, setBusinesses] = useState(INITIAL_BUSINESSES);
  const [activeBusinessId, setActiveBusinessId] = useState(INITIAL_BUSINESSES[0].id);
  const activeBusiness =
    businesses.find((b) => b.id === activeBusinessId) || businesses[0];

  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [editingProduct, setEditingProduct] = useState(null);
  const [movements, setMovements] = useState(INITIAL_STOCK_MOVEMENTS);
  const [resolvedAlertsCount, setResolvedAlertsCount] = useState(1);
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [language, setLanguage] = useState('English');
  const [plansByLang, setPlansByLang] = useState(WEEKLY_MARKETING_PLANS);
  const [activePlanId, setActivePlanId] = useState(null);
  const [promotions, setPromotions] = useState(INITIAL_PROMOTIONS);
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);
  const [recommendations, setRecommendations] = useState(INITIAL_AI_RECOMMENDATIONS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const adminTab = new URLSearchParams(location.search).get('tab') || 'overview';
  const activePage =
    location.pathname === '/admin'
      ? adminTab === 'users' || adminTab === 'businesses' || adminTab === 'audit'
        ? `admin-${adminTab}`
        : 'admin'
      : PATH_TO_PAGE[location.pathname] || 'dashboard';
  const navigateToPage = (pageId) => {
    const path = PAGE_TO_PATH[pageId] || '/dashboard';
    navigate(path);
  };

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  }, []);

  const loadLiveBusinessData = useCallback(async () => {
    if (!isAuthenticated || !mongoBusiness || isDemoMode) return;
    setDataLoading(true);
    setDataError('');
    try {
      const biz = mongoBusiness;
      setBusinesses([
        {
          id: biz._id,
          name: biz.businessName,
          shortName: biz.businessName,
          type: biz.businessType,
          location: biz.location,
          description: biz.description || '',
          language: biz.preferredLanguage || 'English',
          currency: biz.currency || 'LKR',
          goal: biz.weeklyGoal || '',
        },
      ]);
      setActiveBusinessId(biz._id);
      setLanguage(biz.preferredLanguage || 'English');

      const [prodRes, histRes, txRes, planRes, promoRes, revRes, advRes, notifRes] =
        await Promise.all([
          api.products.list(),
          api.products.history(),
          api.transactions.list(),
          api.marketing.listPlans(),
          api.marketing.listPromotions(),
          api.marketing.listReviews(),
          api.advisor.list(),
          api.notifications.list(),
        ]);

      setProducts(
        prodRes.items.map((p) => ({
          id: p._id,
          name: p.name,
          category: p.category,
          sku: p.SKU,
          unit: p.unit,
          currentStock: p.quantity,
          minStock: p.minimumStock,
          targetStock: p.targetStock,
          purchasePrice: Math.round(p.purchasePriceMinor / 100),
          sellingPrice: Math.round(p.sellingPriceMinor / 100),
          description: p.description || '',
          aiReorderNote:
            p.quantity <= p.minimumStock
              ? `Suggested reorder: ${Math.max(0, p.targetStock - p.quantity)} ${p.unit}`
              : 'Stock level is healthy.',
        }))
      );

      setMovements(
        histRes.items.map((m) => ({
          id: m._id,
          productId: m.productId?._id || m.productId,
          productName: m.productId?.name || 'Product',
          type: m.type,
          quantity: m.quantity,
          previousStock: m.previousStock,
          updatedStock: m.updatedStock,
          reason: m.reason,
          recordedBy: m.createdBy?.name || 'Owner',
          timestamp: new Date(m.createdAt).toISOString().slice(0, 16).replace('T', ' '),
        }))
      );

      setTransactions(
        txRes.items.map((t) => ({
          id: t._id,
          type: t.type,
          category: t.category,
          amount: Math.round(t.amountMinor / 100),
          status:
            t.paymentStatus === 'PAID'
              ? 'Paid'
              : t.paymentStatus === 'UNPAID'
              ? 'Unpaid'
              : 'Partial',
          method: t.paymentMethod,
          date: new Date(t.transactionDate).toISOString().slice(0, 10),
          description: t.description,
          notes: t.notes || '',
        }))
      );

      if (planRes.items.length > 0) {
        const latest = planRes.items[0];
        setActivePlanId(latest._id);
        setPlansByLang((prev) => ({
          ...prev,
          [latest.language || 'English']: latest.tasks.map((t) => ({
            id: t.taskId,
            day: t.day,
            date: new Date(latest.weekStarting).toISOString().slice(5, 10),
            title: t.title,
            platform: t.platform,
            estimatedMinutes: t.durationMinutes,
            completed: t.status === 'COMPLETED',
            objective: t.description,
            content: t.content,
            cta: t.CTA,
          })),
        }));
      }

      setPromotions(
        promoRes.items.map((p) => ({
          id: p._id,
          name: p.name,
          product: p.productName,
          originalPrice: Math.round(p.originalPriceMinor / 100),
          discountPercent: p.discountPercent,
          promoPrice: Math.round(p.promoPriceMinor / 100),
          startDate: new Date(p.startDate).toISOString().slice(0, 10),
          endDate: new Date(p.endDate).toISOString().slice(0, 10),
          status: p.status,
          source: p.source,
          targetCustomers: p.targetCustomers || '',
          description: p.description || '',
        }))
      );

      setReviews(
        revRes.items.map((r) => ({
          id: r._id,
          customerName: r.customerName,
          rating: r.rating,
          date: new Date(r.reviewDate).toISOString().slice(0, 10),
          text: r.text,
          status: r.status,
          suggestedReply: r.suggestedReply || '',
        }))
      );

      if (advRes.items.length > 0) {
        setRecommendations(
          advRes.items.map((r) => ({
            id: r._id,
            category: r.category,
            priority: r.priority,
            title: r.title,
            explanation: r.explanation,
            supportingData: r.supportingData,
            suggestedAction: r.suggestedAction,
            targetPage: r.targetPage || 'dashboard',
          }))
        );
      }

      setNotifications(
        notifRes.items.map((n) => ({
          id: n._id,
          category: n.type,
          severity: n.severity,
          title: n.title,
          message: n.message,
          timestamp: new Date(n.createdAt).toLocaleString(),
          read: n.isRead,
          targetPage: n.type === 'FINANCE' ? 'finance-income' : 'stock-alerts',
        }))
      );
    } catch (err) {
      setDataError(err.message);
    } finally {
      setDataLoading(false);
    }
  }, [isAuthenticated, mongoBusiness, isDemoMode]);

  useEffect(() => {
    if (isAuthenticated && mongoBusiness && !isDemoMode) {
      loadLiveBusinessData();
    }
  }, [isAuthenticated, mongoBusiness, isDemoMode, loadLiveBusinessData]);

  useEffect(() => {
    if (isDemoMode && !isAuthenticated) {
      const ds = getDemoDataset(demoAccountId);
      setBusinesses(ds.businesses);
      setActiveBusinessId(ds.businesses[0]?.id || 'biz-freshmart');
      setProducts(ds.products);
      setMovements(ds.movements);
      setTransactions(ds.transactions);
      setPlansByLang(ds.plansByLang);
      setPromotions(ds.promotions);
      setReviews(ds.reviews);
      setRecommendations(ds.recommendations);
      setNotifications(ds.notifications);
      setDataError('');
      setDataLoading(false);
    }
  }, [isDemoMode, isAuthenticated, demoAccountId]);

  const handleCreateBusiness = async (form) => {
    setOnboardingLoading(true);
    setOnboardingError('');
    try {
      await api.business.create(form);
      await refreshProfile();
      navigate('/dashboard');
    } catch (err) {
      setOnboardingError(err.message);
    } finally {
      setOnboardingLoading(false);
    }
  };

  const handleCopy = async (text, msg) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback
    }
    showToast(msg || 'Copied!');
  };

  const handleStockMove = async (productId, type, qty, reason) => {
    if (!isDemoMode && isAuthenticated) {
      try {
        await api.products.moveStock(productId, { type, quantity: qty, reason });
        await loadLiveBusinessData();
        showToast(`Recorded stock ${type} (${qty})`);
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const delta = type === 'IN' ? qty : -qty;
        const nextStock = Math.max(0, p.currentStock + delta);
        const mov = {
          id: `mov-${Date.now()}`,
          productId: p.id,
          productName: p.name,
          type,
          quantity: qty,
          previousStock: p.currentStock,
          updatedStock: nextStock,
          reason,
          recordedBy: 'Owner',
          timestamp: '2026-11-28 11:05',
        };
        setMovements((m) => [mov, ...m]);
        return { ...p, currentStock: nextStock };
      })
    );
    showToast(`Recorded stock ${type} (${qty})`);
  };

  const handleSaveProduct = async (data) => {
    if (!isDemoMode && isAuthenticated) {
      try {
        const payload = {
          name: data.name,
          category: data.category,
          SKU: data.sku,
          unit: data.unit,
          purchasePriceMinor: Math.round(data.purchasePrice * 100),
          sellingPriceMinor: Math.round(data.sellingPrice * 100),
          minimumStock: data.minStock,
          targetStock: data.targetStock,
          description: data.description || '',
        };
        if (editingProduct) {
          await api.products.update(editingProduct.id, payload);
        } else {
          await api.products.create({ ...payload, quantity: data.currentStock });
        }
        await loadLiveBusinessData();
        showToast('Your changes have been saved successfully.');
        setEditingProduct(null);
        navigate('/inventory');
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (editingProduct) {
      setProducts((prev) =>
        prev.map((p) => (p.id === editingProduct.id ? { ...p, ...data } : p))
      );
      showToast('Your changes have been saved successfully.');
    } else {
      const newProd = {
        ...data,
        id: `prod-${Date.now()}`,
        aiReorderNote: 'Newly added product.',
      };
      setProducts((prev) => [newProd, ...prev]);
      showToast(`Added ${data.name}`);
    }
    setEditingProduct(null);
    navigate('/inventory');
  };

  const handleToggleMarketingTask = async (taskId) => {
    const current = plansByLang[language]?.find((t) => t.id === taskId);
    const nextCompleted = current ? !current.completed : true;

    if (!isDemoMode && isAuthenticated && activePlanId) {
      try {
        await api.marketing.updateTask(activePlanId, taskId, {
          status: nextCompleted ? 'COMPLETED' : 'PENDING',
        });
      } catch (err) {
        showToast(err.message);
        return;
      }
    }

    setPlansByLang((prev) => ({
      ...prev,
      [language]: prev[language].map((t) =>
        t.id === taskId ? { ...t, completed: nextCompleted } : t
      ),
    }));
  };

  const handleUpdateTaskContent = (taskId, newContent) => {
    setPlansByLang((prev) => ({
      ...prev,
      [language]: prev[language].map((t) =>
        t.id === taskId ? { ...t, content: newContent } : t
      ),
    }));
  };

  const lowStockCount = products.filter((p) => p.currentStock <= p.minStock).length;
  const unreadNotifications = notifications.filter((n) => !n.read).length;

  const renderProtectedApp = (content) => (
    <ProtectedRoute>
      {!authLoading &&
      isAuthenticated &&
      mongoUser &&
      !mongoBusiness &&
      !isDemoMode &&
      mongoUser.role !== 'ADMIN' ? (
        <BusinessOnboardingPage
          onCreateBusiness={handleCreateBusiness}
          onSignOut={async () => {
            await logout();
            navigate('/login');
          }}
          loading={onboardingLoading}
          error={onboardingError}
        />
      ) : (
        <div className="min-h-screen bg-[#F6F8FC] text-[#0F172A]">
          <Sidebar
            activePage={activePage}
            onNavigate={(page) => {
              if (page === 'inventory-add') setEditingProduct(null);
              navigateToPage(page);
            }}
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
            onOpenLanding={() => navigate('/')}
            onLogout={async () => {
              await logout();
              navigate('/login');
              showToast('Signed out');
            }}
            badges={{ lowStockCount, unreadNotifications }}
            isAdmin={isAdmin}
          />

          <div
            className={`min-h-screen flex flex-col transition-all duration-200 ${
              sidebarCollapsed ? 'lg:pl-[72px]' : 'lg:pl-64'
            }`}
          >
            <TopBar
              activePage={activePage}
              onOpenMobileMenu={() => setMobileMenuOpen(true)}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              unreadNotifications={unreadNotifications}
              onOpenNotifications={() => navigate('/notifications')}
              businesses={businesses}
              activeBusinessId={activeBusinessId}
              onChangeBusiness={(id) => {
                setActiveBusinessId(id);
                showToast('Switched business');
              }}
              isAdmin={isAdmin}
              userName={
                isDemoMode
                  ? getDemoAccountMeta(demoAccountId).userName
                  : mongoUser?.name || ''
              }
            />

            <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
              {dataLoading ? (
                <LoadingState />
              ) : dataError ? (
                <ErrorState message={dataError} onRetry={loadLiveBusinessData} />
              ) : (
                content
              )}
            </main>
          </div>

          <Toast message={toast} onDismiss={() => setToast('')} />
        </div>
      )}
    </ProtectedRoute>
  );

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route
        path="/login"
        element={
          isAuthenticated && (mongoBusiness || mongoUser?.role === 'ADMIN') ? (
            <Navigate to={mongoUser?.role === 'ADMIN' ? '/admin' : '/dashboard'} replace />
          ) : (
            <LoginPage
              onGoRegister={() => navigate('/register')}
              onGoForgot={() => navigate('/forgot-password')}
              onSuccess={() => navigate('/dashboard')}
              onDemoMode={(accountId = 'demo-freshmart') => {
                enterDemoMode(accountId);
                const meta = getDemoAccountMeta(accountId);
                navigate(accountId === 'demo-admin' ? '/admin' : '/dashboard');
                showToast(`Demo Mode: ${meta.businessName}`);
              }}
            />
          )
        }
      />
      <Route
        path="/register"
        element={
          isAuthenticated && (mongoBusiness || mongoUser?.role === 'ADMIN') ? (
            <Navigate to={mongoUser?.role === 'ADMIN' ? '/admin' : '/dashboard'} replace />
          ) : (
            <RegisterPage
              onGoLogin={() => navigate('/login')}
              onSuccess={() => navigate('/dashboard')}
              onDemoMode={(accountId = 'demo-freshmart') => {
                enterDemoMode(accountId);
                const meta = getDemoAccountMeta(accountId);
                navigate(accountId === 'demo-admin' ? '/admin' : '/dashboard');
                showToast(`Demo Mode: ${meta.businessName}`);
              }}
            />
          )
        }
      />
      <Route
        path="/forgot-password"
        element={<ForgotPasswordPage onGoLogin={() => navigate('/login')} />}
      />
      <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
      <Route path="/terms" element={<TermsPage />} />

      {/* Protected Application Routes */}
      <Route
        path="/admin"
        element={renderProtectedApp(
          isAdmin ? (
            <AdminDashboardPage
              isDemoMode={isDemoMode}
              isAuthenticated={isAuthenticated}
              currentUserId={mongoUser?._id || null}
              initialTab={adminTab}
              onTabChange={(nextTab) =>
                navigate(nextTab === 'overview' ? '/admin' : `/admin?tab=${nextTab}`)
              }
              onShowToast={showToast}
            />
          ) : (
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-8 text-center space-y-3 max-w-lg mx-auto my-10">
              <h2 className="text-lg font-bold text-[#0F172A]">Admin Access Required</h2>
              <p className="text-sm text-[#64748B]">
                This monitor is restricted to platform administrators.
              </p>
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="px-4 py-2 rounded-full bg-[#1D7AFC] text-white text-sm font-medium"
              >
                Back to Dashboard
              </button>
            </div>
          )
        )}
      />
      <Route
        path="/dashboard"
        element={
          !isDemoMode && isAuthenticated && mongoUser?.role === 'ADMIN' && !mongoBusiness ? (
            <Navigate to="/admin" replace />
          ) : (
            renderProtectedApp(
              <DashboardPage
                business={activeBusiness}
                userName={
                  isDemoMode
                    ? getDemoAccountMeta(demoAccountId).userName
                    : mongoUser?.name || ''
                }
                isDemoMode={isDemoMode}
                products={products}
                transactions={transactions}
                monthlySeries={MONTHLY_FINANCE_SERIES}
                marketingTasks={plansByLang[language] || []}
                onToggleTask={handleToggleMarketingTask}
                recommendations={recommendations}
                onNavigate={navigateToPage}
              />
            )
          )
        }
      />
      <Route
        path="/marketing"
        element={renderProtectedApp(
          <MarketingWeeklyPlanPage
            language={language}
            onChangeLanguage={setLanguage}
            tasks={plansByLang[language] || []}
            onToggleTask={handleToggleMarketingTask}
            onUpdateTaskContent={handleUpdateTaskContent}
            onRegenerateTask={async (taskId) => {
              if (!isDemoMode && isAuthenticated && activePlanId) {
                try {
                  await api.marketing.regenerateTask(activePlanId, taskId);
                  await loadLiveBusinessData();
                  showToast('Task regenerated with Gemini AI');
                  return;
                } catch (err) {
                  showToast(err.message);
                  return;
                }
              }
              showToast('Regenerated task draft');
            }}
            onRegeneratePlan={async () => {
              if (!isDemoMode && isAuthenticated) {
                try {
                  const res = await api.marketing.generatePlan({ language });
                  await loadLiveBusinessData();
                  showToast(
                    res.source === 'gemini'
                      ? `Generated ${language} plan with Gemini AI`
                      : `Generated ${language} plan`
                  );
                  return;
                } catch (err) {
                  showToast(err.message);
                  return;
                }
              }
              showToast(`Generated weekly ${language} plan`);
            }}
            onCopy={handleCopy}
          />
        )}
      />
      <Route
        path="/marketing/content"
        element={renderProtectedApp(
          <ContentGeneratorPage
            business={activeBusiness}
            onCopy={handleCopy}
            onGenerateContent={async (payload) => {
              if (!isDemoMode && isAuthenticated) {
                try {
                  const res = await api.marketing.generateDraft(payload);
                  showToast(
                    res.source === 'gemini'
                      ? 'Generated content with Gemini AI'
                      : 'Generated content draft'
                  );
                  return res.generated;
                } catch (err) {
                  showToast(err.message);
                }
              }
              return null;
            }}
          />
        )}
      />
      <Route
        path="/marketing/promotions"
        element={renderProtectedApp(
          <PromotionsPage
            promotions={promotions}
            onSave={(promo) => {
              if (promo.id) {
                setPromotions((prev) => prev.map((p) => (p.id === promo.id ? promo : p)));
              } else {
                setPromotions((prev) => [{ ...promo, id: `promo-${Date.now()}` }, ...prev]);
              }
              showToast('Promotion saved');
            }}
            onDelete={(id) => {
              setPromotions((prev) => prev.filter((p) => p.id !== id));
              showToast('Promotion removed');
            }}
            onCopy={handleCopy}
          />
        )}
      />
      <Route
        path="/marketing/reviews"
        element={renderProtectedApp(
          <ReviewRepliesPage
            reviews={reviews}
            onGenerateReply={async (review) => {
              if (!isDemoMode && isAuthenticated) {
                try {
                  const res = await api.marketing.generateReviewReply(review.id, { language });
                  await loadLiveBusinessData();
                  showToast(
                    res.source === 'gemini'
                      ? 'Generated reply with Gemini AI'
                      : 'Generated reply draft'
                  );
                  return res.suggestedReply;
                } catch (err) {
                  showToast(err.message);
                }
              }
              return null;
            }}
            onMarkReplied={async (id, replyText) => {
              if (!isDemoMode && isAuthenticated) {
                await api.marketing.updateReview(id, {
                  status: 'Replied',
                  suggestedReply: replyText,
                });
                await loadLiveBusinessData();
              } else {
                setReviews((prev) =>
                  prev.map((r) =>
                    r.id === id ? { ...r, status: 'Replied', suggestedReply: replyText } : r
                  )
                );
              }
              showToast('Marked as replied');
            }}
            onCopy={handleCopy}
          />
        )}
      />
      <Route
        path="/inventory"
        element={renderProtectedApp(
          <InventoryProductsPage
            products={products}
            onNavigateAdd={() => {
              setEditingProduct(null);
              navigate('/inventory/add');
            }}
            onEditProduct={(p) => {
              setEditingProduct(p);
              navigate('/inventory/add');
            }}
            onDeleteProduct={async (id) => {
              if (!isDemoMode && isAuthenticated) {
                await api.products.archive(id);
                await loadLiveBusinessData();
              } else {
                setProducts((prev) => prev.filter((p) => p.id !== id));
              }
              showToast('Product archived');
            }}
            onStockMove={handleStockMove}
          />
        )}
      />
      <Route
        path="/inventory/add"
        element={renderProtectedApp(
          <ProductFormPage
            initialProduct={editingProduct}
            existingSkus={products.map((p) => p.sku.toUpperCase())}
            onSave={handleSaveProduct}
            onCancel={() => {
              setEditingProduct(null);
              navigate('/inventory');
            }}
          />
        )}
      />
      <Route
        path="/inventory/alerts"
        element={renderProtectedApp(
          <StockAlertsPage
            products={products}
            resolvedCount={resolvedAlertsCount}
            onViewProduct={(p) => {
              setEditingProduct(p);
              navigate('/inventory/add');
            }}
            onResolveRestock={(id, qty) => {
              handleStockMove(id, 'IN', qty, 'Restocked from Stock Alerts');
              setResolvedAlertsCount((c) => c + 1);
            }}
          />
        )}
      />
      <Route
        path="/inventory/history"
        element={renderProtectedApp(<StockHistoryPage movements={movements} />)}
      />
      <Route
        path="/finance"
        element={renderProtectedApp(
          <FinanceOverviewPage
            transactions={transactions}
            monthlySeries={MONTHLY_FINANCE_SERIES}
            onNavigate={navigateToPage}
          />
        )}
      />
      <Route
        path="/finance/income"
        element={renderProtectedApp(
          <TransactionsLedgerPage
            mode="INCOME"
            transactions={transactions}
            onAddTransaction={async (tx) => {
              if (!isDemoMode && isAuthenticated) {
                await api.transactions.create({
                  type: tx.type,
                  category: tx.category,
                  amountMinor: Math.round(tx.amount * 100),
                  amountPaidMinor: tx.status === 'Paid' ? Math.round(tx.amount * 100) : 0,
                  paymentMethod: tx.method,
                  transactionDate: tx.date,
                  description: tx.description,
                });
                await loadLiveBusinessData();
              } else {
                setTransactions((prev) => [{ ...tx, id: `tx-${Date.now()}` }, ...prev]);
              }
              showToast('Income saved');
            }}
            onUpdateTransaction={(tx) => {
              setTransactions((prev) => prev.map((t) => (t.id === tx.id ? tx : t)));
              showToast('Transaction updated');
            }}
            onDeleteTransaction={async (id) => {
              if (!isDemoMode && isAuthenticated) {
                await api.transactions.remove(id);
                await loadLiveBusinessData();
              } else {
                setTransactions((prev) => prev.filter((t) => t.id !== id));
              }
              showToast('Transaction deleted');
            }}
          />
        )}
      />
      <Route
        path="/finance/expenses"
        element={renderProtectedApp(
          <TransactionsLedgerPage
            mode="EXPENSE"
            transactions={transactions}
            onAddTransaction={async (tx) => {
              if (!isDemoMode && isAuthenticated) {
                await api.transactions.create({
                  type: tx.type,
                  category: tx.category,
                  amountMinor: Math.round(tx.amount * 100),
                  amountPaidMinor: Math.round(tx.amount * 100),
                  paymentMethod: tx.method,
                  transactionDate: tx.date,
                  description: tx.description,
                });
                await loadLiveBusinessData();
              } else {
                setTransactions((prev) => [{ ...tx, id: `tx-${Date.now()}` }, ...prev]);
              }
              showToast('Expense saved');
            }}
            onUpdateTransaction={(tx) => {
              setTransactions((prev) => prev.map((t) => (t.id === tx.id ? tx : t)));
              showToast('Transaction updated');
            }}
            onDeleteTransaction={async (id) => {
              if (!isDemoMode && isAuthenticated) {
                await api.transactions.remove(id);
                await loadLiveBusinessData();
              } else {
                setTransactions((prev) => prev.filter((t) => t.id !== id));
              }
              showToast('Transaction deleted');
            }}
          />
        )}
      />
      <Route
        path="/finance/transactions"
        element={renderProtectedApp(
          <TransactionsLedgerPage
            mode="ALL"
            transactions={transactions}
            onAddTransaction={(tx) => {
              setTransactions((prev) => [{ ...tx, id: `tx-${Date.now()}` }, ...prev]);
              showToast('Transaction saved');
            }}
            onUpdateTransaction={(tx) => {
              setTransactions((prev) => prev.map((t) => (t.id === tx.id ? tx : t)));
              showToast('Transaction updated');
            }}
            onDeleteTransaction={(id) => {
              setTransactions((prev) => prev.filter((t) => t.id !== id));
              showToast('Transaction deleted');
            }}
          />
        )}
      />
      <Route
        path="/finance/reports"
        element={renderProtectedApp(
          <TransactionsLedgerPage
            mode="REPORTS"
            transactions={transactions}
            onAddTransaction={(tx) => {
              setTransactions((prev) => [{ ...tx, id: `tx-${Date.now()}` }, ...prev]);
              showToast('Transaction saved');
            }}
            onExportToast={() => showToast('Exported CSV report')}
          />
        )}
      />
      <Route
        path="/advisor"
        element={renderProtectedApp(
          <AdvisorPage
            recommendations={recommendations}
            onRefresh={async () => {
              if (!isDemoMode && isAuthenticated) {
                await api.advisor.generate();
                await loadLiveBusinessData();
              }
              showToast('AI Business Advisor refreshed');
            }}
            onNavigate={navigateToPage}
          />
        )}
      />
      <Route
        path="/notifications"
        element={renderProtectedApp(
          <NotificationsPage
            notifications={notifications}
            onMarkAllRead={async () => {
              if (!isDemoMode && isAuthenticated) {
                await api.notifications.markAllRead();
              }
              setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
              showToast('All marked as read');
            }}
            onToggleRead={async (id) => {
              const target = notifications.find((n) => n.id === id);
              if (!isDemoMode && isAuthenticated && target) {
                await api.notifications.markRead(id, !target.read);
              }
              setNotifications((prev) =>
                prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n))
              );
            }}
            onNavigate={navigateToPage}
          />
        )}
      />
      <Route
        path="/settings"
        element={renderProtectedApp(
          <SettingsPage
            business={activeBusiness}
            onSaveBusiness={async (updated) => {
              if (!isDemoMode && isAuthenticated) {
                await api.business.update({
                  businessName: updated.name,
                  businessType: updated.type,
                  location: updated.location,
                  preferredLanguage: updated.language,
                  currency: updated.currency,
                });
                await refreshProfile();
              } else {
                setBusinesses((prev) =>
                  prev.map((b) => (b.id === updated.id ? updated : b))
                );
              }
              showToast('Your changes have been saved successfully.');
            }}
          />
        )}
      />

      {/* 404 Fallback */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
