import React, { useState } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { Toast } from './components/ui/Toast';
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
  INITIAL_PROMOTIONS,
  INITIAL_REVIEWS,
} from './data/mockData';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { MarketingWeeklyPlanPage, ContentGeneratorPage, PromotionsPage, ReviewRepliesPage } from './pages/MarketingPage';
import {
  InventoryProductsPage,
  ProductFormPage,
  StockAlertsPage,
  StockHistoryPage,
} from './pages/InventoryPage';
import { FinanceOverviewPage, TransactionsLedgerPage } from './pages/FinancePage';
import { AdvisorPage } from './pages/AdvisorPage';
import { NotificationsPage, SettingsPage } from './pages/NotificationsAndSettingsPage';

export default function App() {
  const [viewMode, setViewMode] = useState('app');
  const [activePage, setActivePage] = useState('dashboard');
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
  const [promotions, setPromotions] = useState(INITIAL_PROMOTIONS);
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);
  const [recommendations, setRecommendations] = useState(INITIAL_AI_RECOMMENDATIONS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [promotions, setPromotions] = useState(INITIAL_PROMOTIONS);
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  const handleCopy = async (text, msg) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback — text shown in toast
    }
    showToast(msg || 'Copied to clipboard!');
  };

  const handleStockMove = (productId, type, qty, reason) => {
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
          recordedBy: 'Kavinda (Owner)',
          timestamp: new Date().toLocaleString('en-LK', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
          }),
        };
        setMovements((m) => [mov, ...m]);
        return { ...p, currentStock: nextStock };
      })
    );
    showToast(`Stock ${type} recorded (${qty} units)`);
  };

  const handleSaveProduct = (data) => {
    if (editingProduct) {
      setProducts((prev) =>
        prev.map((p) => (p.id === editingProduct.id ? { ...p, ...data } : p))
      );
      showToast(`"${data.name}" updated successfully`);
    } else {
      const newProd = {
        ...data,
        id: `prod-${Date.now()}`,
        aiReorderNote: 'Newly added product. Monitor stock for the first 7 days.',
      };
      setProducts((prev) => [newProd, ...prev]);
      showToast(`"${data.name}" added to inventory`);
    }
    setEditingProduct(null);
    setActivePage('inventory-products');
  };

  const handleToggleMarketingTask = (taskId) => {
    setPlansByLang((prev) => ({
      ...prev,
      [language]: prev[language].map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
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

  // Promotion handlers
  const handleSavePromotion = (data) => {
    if (data.id && promotions.find((p) => p.id === data.id)) {
      setPromotions((prev) => prev.map((p) => (p.id === data.id ? data : p)));
      showToast('Promotion updated successfully');
    } else {
      setPromotions((prev) => [{ ...data, id: `promo-${Date.now()}` }, ...prev]);
      showToast('Promotion created successfully');
    }
  };

  const handleDeletePromotion = (id) => {
    setPromotions((prev) => prev.filter((p) => p.id !== id));
    showToast('Promotion removed');
  };

  // Review handlers
  const handleMarkReviewReplied = (reviewId, replyText) => {
    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId ? { ...r, status: 'Replied', actualReply: replyText } : r
      )
    );
    showToast('Review marked as replied');
  };

  const lowStockCount = products.filter((p) => p.currentStock <= p.minStock).length;
  const unreadNotifications = notifications.filter((n) => !n.read).length;

  if (viewMode === 'landing') {
    return (
      <LandingPage
        onEnterApp={() => {
          setViewMode('app');
          setActivePage('dashboard');
        }}
      />
    );
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return (
          <DashboardPage
            business={activeBusiness}
            products={products}
            transactions={transactions}
            monthlySeries={MONTHLY_FINANCE_SERIES}
            marketingTasks={plansByLang[language]}
            onToggleTask={handleToggleMarketingTask}
            recommendations={recommendations}
            onNavigate={setActivePage}
          />
        );
      case 'marketing-plans':
        return (
          <MarketingWeeklyPlanPage
            language={language}
            onChangeLanguage={setLanguage}
            tasks={plansByLang[language]}
            onToggleTask={handleToggleMarketingTask}
            onUpdateTaskContent={handleUpdateTaskContent}
            onRegenerateTask={() => showToast('Task content refreshed with a new draft')}
            onRegeneratePlan={() => showToast(`New ${language} weekly plan generated`)}
            onCopy={handleCopy}
          />
        );
      case 'marketing-generator':
        return <ContentGeneratorPage mode="generator" onCopy={handleCopy} business={activeBusiness} />;
      case 'marketing-promotions':
        return (
          <PromotionsPage
            promotions={promotions}
            onSave={handleSavePromotion}
            onDelete={handleDeletePromotion}
            onCopy={handleCopy}
          />
        );
      case 'marketing-reviews':
        return (
          <ReviewRepliesPage
            reviews={reviews}
            onMarkReplied={handleMarkReviewReplied}
            onCopy={handleCopy}
          />
        );
      case 'inventory-products':
        return (
          <InventoryProductsPage
            products={products}
            onNavigateAdd={() => {
              setEditingProduct(null);
              setActivePage('inventory-add');
            }}
            onEditProduct={(p) => {
              setEditingProduct(p);
              setActivePage('inventory-add');
            }}
            onDeleteProduct={(id) => {
              setProducts((prev) => prev.filter((p) => p.id !== id));
              showToast('Product removed from inventory');
            }}
            onStockMove={handleStockMove}
          />
        );
      case 'inventory-add':
        return (
          <ProductFormPage
            initialProduct={editingProduct}
            existingSkus={products.map((p) => p.sku.toUpperCase())}
            onSave={handleSaveProduct}
            onCancel={() => {
              setEditingProduct(null);
              setActivePage('inventory-products');
            }}
          />
        );
      case 'stock-alerts':
        return (
          <StockAlertsPage
            products={products}
            resolvedCount={resolvedAlertsCount}
            onViewProduct={(p) => {
              setEditingProduct(p);
              setActivePage('inventory-add');
            }}
            onResolveRestock={(id, qty) => {
              handleStockMove(id, 'IN', qty, 'Restocked via Stock Alerts');
              showToast('Alert resolved — stock updated');
            }}
          />
        );
      case 'stock-history':
        return <StockHistoryPage movements={movements} />;
      case 'finance-overview':
        return (
          <FinanceOverviewPage
            transactions={transactions}
            monthlySeries={MONTHLY_FINANCE_SERIES}
            onNavigate={setActivePage}
          />
        );
      case 'finance-income':
        return (
          <TransactionsLedgerPage
            mode="INCOME"
            transactions={transactions}
            onAddTransaction={(tx) => {
              setTransactions((prev) => [{ ...tx, id: `tx-${Date.now()}` }, ...prev]);
              showToast('Income recorded successfully');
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
        );
      case 'finance-expenses':
        return (
          <TransactionsLedgerPage
            mode="EXPENSE"
            transactions={transactions}
            onAddTransaction={(tx) => {
              setTransactions((prev) => [{ ...tx, id: `tx-${Date.now()}` }, ...prev]);
              showToast('Expense recorded successfully');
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
        );
      case 'finance-transactions':
        return (
          <TransactionsLedgerPage
            mode="ALL"
            transactions={transactions}
            onAddTransaction={(tx) => {
              setTransactions((prev) => [{ ...tx, id: `tx-${Date.now()}` }, ...prev]);
              showToast('Transaction saved successfully');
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
        );
      case 'finance-reports':
        return (
          <TransactionsLedgerPage
            mode="REPORTS"
            transactions={transactions}
            onAddTransaction={(tx) => {
              setTransactions((prev) => [{ ...tx, id: `tx-${Date.now()}` }, ...prev]);
              showToast('Entry saved');
            }}
            onExportToast={() => showToast('CSV report exported successfully')}
          />
        );
      case 'ai-advisor':
        return (
          <AdvisorPage
            recommendations={recommendations}
            transactions={transactions}
            products={products}
            marketingTasks={plansByLang[language]}
            onRefresh={() => {
              setRecommendations((prev) => [...prev]);
              showToast('AI Business Advisor refreshed with latest data');
            }}
            onNavigate={setActivePage}
          />
        );
      case 'notifications':
        return (
          <NotificationsPage
            notifications={notifications}
            onMarkAllRead={() => {
              setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
              showToast('All notifications marked as read');
            }}
            onToggleRead={(id) =>
              setNotifications((prev) =>
                prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n))
              )
            }
            onNavigate={setActivePage}
          />
        );
      case 'settings':
        return (
          <SettingsPage
            business={activeBusiness}
            onSaveBusiness={(updated) => {
              setBusinesses((prev) =>
                prev.map((b) => (b.id === updated.id ? updated : b))
              );
              showToast('Settings saved successfully');
            }}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8FC] text-[#0F172A]">
      <Sidebar
        activePage={activePage}
        onNavigate={(page) => {
          if (page === 'inventory-add') setEditingProduct(null);
          setActivePage(page);
        }}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenLanding={() => setViewMode('landing')}
        badges={{ lowStockCount, unreadNotifications }}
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
          onOpenNotifications={() => setActivePage('notifications')}
          businesses={businesses}
          activeBusinessId={activeBusinessId}
          onChangeBusiness={(id) => {
            setActiveBusinessId(id);
            showToast('Business switched successfully');
          }}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {renderPage()}
        </main>
      </div>

      <Toast message={toast} onDismiss={() => setToast('')} />
    </div>
  );
}
