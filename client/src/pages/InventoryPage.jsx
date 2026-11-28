import React, { useState } from 'react';
import {
  Package,
  AlertTriangle,
  XCircle,
  Wallet,
  Plus,
  Search,
  Edit2,
  Trash2,
  ArrowDownToLine,
  ArrowUpFromLine,
  CheckCircle2,
  Sparkles,
  Info,
} from 'lucide-react';
import { SummaryCard } from '../components/ui/SummaryCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { DataTable } from '../components/ui/DataTable';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { FormField, inputClass } from '../components/ui/FormField';
import { EmptyState } from '../components/ui/StateViews';
import { formatLKRCompact, getStockStatus } from '../utils/format';

// ─── INVENTORY PRODUCTS PAGE ──────────────────────────────────
export function InventoryProductsPage({
  products,
  onNavigateAdd,
  onEditProduct,
  onDeleteProduct,
  onStockMove,
}) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [moveModal, setMoveModal] = useState(null);
  const [moveQty, setMoveQty] = useState('1');
  const [moveReason, setMoveReason] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const categories = ['All', ...Array.from(new Set(products.map((p) => p.category)))];

  const totalProducts = products.length;
  const inStockCount = products.filter((p) => p.currentStock > p.minStock).length;
  const lowStockCount = products.filter(
    (p) => p.currentStock > 0 && p.currentStock <= p.minStock
  ).length;
  const outOfStockCount = products.filter((p) => p.currentStock <= 0).length;
  const totalValue = products.reduce(
    (sum, p) => sum + Math.max(0, p.currentStock) * p.purchasePrice,
    0
  );

  const filtered = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase());
    const matchesCat = categoryFilter === 'All' || p.category === categoryFilter;
    const matchesStatus =
      statusFilter === 'All' ||
      (statusFilter === 'In Stock' && p.currentStock > p.minStock) ||
      (statusFilter === 'Low Stock' && p.currentStock > 0 && p.currentStock <= p.minStock) ||
      (statusFilter === 'Out of Stock' && p.currentStock <= 0);
    return matchesSearch && matchesCat && matchesStatus;
  });

  const handleConfirmMove = (e) => {
    e.preventDefault();
    const qty = Number(moveQty);
    if (!qty || qty <= 0) return;
    onStockMove(
      moveModal.product.id,
      moveModal.type,
      qty,
      moveReason || (moveModal.type === 'IN' ? 'Stock received' : 'Sold / Used')
    );
    setMoveModal(null);
    setMoveQty('1');
    setMoveReason('');
  };

  const columns = [
    {
      key: 'name',
      header: 'Product',
      render: (p) => (
        <div>
          <p className="font-medium text-[#0F172A]">{p.name}</p>
          <p className="text-xs text-[#64748B]">{p.sku} · {p.category}</p>
        </div>
      ),
    },
    {
      key: 'currentStock',
      header: 'Stock / Min',
      align: 'right',
      render: (p) => (
        <span>
          <span className="font-semibold text-[#0F172A]">{p.currentStock}</span>{' '}
          <span className="text-xs text-[#64748B]">
            / {p.minStock} {p.unit}
          </span>
        </span>
      ),
    },
    {
      key: 'minStock',
      header: 'Min Stock',
      align: 'right',
      render: (p) => (
        <span className="text-[#64748B]">{p.minStock} {p.unit}</span>
      ),
    },
    {
      key: 'purchasePrice',
      header: 'Buy Price',
      align: 'right',
      render: (p) => formatLKRCompact(p.purchasePrice),
    },
    {
      key: 'sellingPrice',
      header: 'Sell Price',
      align: 'right',
      render: (p) => (p.sellingPrice > 0 ? formatLKRCompact(p.sellingPrice) : '—'),
    },
    {
      key: 'status',
      header: 'Status',
      render: (p) => <StatusBadge label={getStockStatus(p)} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (p) => (
        <div className="inline-flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setMoveModal({ product: p, type: 'IN' })}
            title="Add stock"
          >
            <ArrowDownToLine className="w-3.5 h-3.5 text-[#16A34A]" />
            In
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setMoveModal({ product: p, type: 'OUT' })}
            title="Remove stock"
          >
            <ArrowUpFromLine className="w-3.5 h-3.5 text-[#DC2626]" />
            Out
          </Button>
          <button
            type="button"
            onClick={() => onEditProduct(p)}
            aria-label={`Edit ${p.name}`}
            className="p-2 rounded-lg text-[#64748B] hover:text-[#2563EB] transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteConfirm(p)}
            aria-label={`Remove ${p.name}`}
            className="p-2 rounded-lg text-[#64748B] hover:text-[#DC2626] transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Inventory Management</h1>
        <p className="text-sm text-[#64748B] mt-1">
          Manage products, monitor stock levels, and keep your inventory organised.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-5 gap-4">
        <SummaryCard title="Total Products" value={totalProducts} icon={Package} tone="blue" />
        <SummaryCard title="In Stock" value={inStockCount} icon={CheckCircle2} tone="green" />
        <SummaryCard title="Low Stock" value={lowStockCount} icon={AlertTriangle} tone="orange" />
        <SummaryCard title="Out of Stock" value={outOfStockCount} icon={XCircle} tone="red" />
        <SummaryCard title="Stock Value" value={formatLKRCompact(totalValue)} icon={Wallet} tone="blue" />
      </div>

      {/* Search + Filter + Add */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-3" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, SKU, category..."
              aria-label="Search products"
              className="w-full h-10 pl-9 pr-3 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D7AFC]/30"
            />
          </div>
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="h-10 px-3 text-sm bg-[#F6F8FC] border border-[#E2E8F0] rounded-lg"
          >
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select
            aria-label="Filter by stock status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 px-3 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg"
          >
            <option value="All">All Statuses</option>
            <option value="In Stock">In Stock</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>
        </div>
        <Button variant="primary" onClick={onNavigateAdd}>
          <Plus className="w-4 h-4" />
          Add Product
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={paginated}
        emptyState={
          <EmptyState
            title="No products found"
            description={
              search || categoryFilter !== 'All' || statusFilter !== 'All'
                ? 'Try a different search or filter.'
                : 'Add your first product to start tracking your inventory.'
            }
            actionLabel="Add Product"
            onAction={onNavigateAdd}
          />
        }
        mobileRender={(p) => (
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-sm text-[#0F172A]">{p.name}</p>
                <p className="text-xs text-[#64748B]">
                  {p.sku} · {p.currentStock} {p.unit} left · Min: {p.minStock}
                </p>
              </div>
              <StatusBadge label={getStockStatus(p)} />
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="flex-1" onClick={() => setMoveModal({ product: p, type: 'IN' })}>
                + Stock In
              </Button>
              <Button variant="outline" size="sm" className="flex-1" onClick={() => setMoveModal({ product: p, type: 'OUT' })}>
                - Stock Out
              </Button>
              <Button variant="ghost" size="sm" onClick={() => onEditProduct(p)}>
                Edit
              </Button>
            </div>
          </div>
        )}
      />

      {/* Stock Move Modal */}
      <Modal
        open={Boolean(moveModal)}
        onClose={() => { setMoveModal(null); setMoveQty('1'); setMoveReason(''); }}
        title={moveModal ? `${moveModal.type === 'IN' ? 'Add Stock In' : 'Record Stock Out'}: ${moveModal.product.name}` : ''}
      >
        <form onSubmit={handleConfirmMove} className="space-y-4">
          {moveModal && (
            <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-sm">
              <p className="text-[#64748B]">Current stock: <strong className="text-[#0F172A]">{moveModal.product.currentStock} {moveModal.product.unit}</strong></p>
              <p className="text-[#64748B]">Minimum stock: <strong className="text-[#0F172A]">{moveModal.product.minStock} {moveModal.product.unit}</strong></p>
            </div>
          )}
          <FormField id="move-qty" label="Quantity" required>
            <input
              id="move-qty"
              type="number"
              min="1"
              value={moveQty}
              onChange={(e) => setMoveQty(e.target.value)}
              className={inputClass}
              required
            />
          </FormField>
          <FormField id="move-reason" label="Reason / Note (optional)">
            <input
              id="move-reason"
              type="text"
              placeholder={moveModal?.type === 'IN' ? 'e.g., Supplier delivery — Perera Trading' : 'e.g., Daily counter sales'}
              value={moveReason}
              onChange={(e) => setMoveReason(e.target.value)}
              className={inputClass}
            />
          </FormField>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => { setMoveModal(null); setMoveQty('1'); setMoveReason(''); }}>
              Cancel
            </Button>
            <Button variant={moveModal?.type === 'IN' ? 'success' : 'primary'} type="submit">
              {moveModal?.type === 'IN' ? 'Add Stock' : 'Remove Stock'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal
        open={Boolean(deleteConfirm)}
        onClose={() => setDeleteConfirm(null)}
        title="Remove Product?"
      >
        <p className="text-sm text-[#64748B] mb-1">
          Are you sure you want to remove <strong className="text-[#0F172A]">{deleteConfirm?.name}</strong> from your inventory?
        </p>
        <p className="text-xs text-[#94A3B8] mb-4">This action cannot be undone.</p>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              onDeleteProduct(deleteConfirm.id);
              setDeleteConfirm(null);
            }}
          >
            Remove Product
          </Button>
        </div>
      </Modal>
    </div>
  );
}

// ─── PRODUCT FORM PAGE ────────────────────────────────────────
const CATEGORIES = ['Staples', 'Dairy', 'Beverages', 'Cooking Oils', 'Household', 'Bakery', 'Snacks', 'Fresh Produce', 'Other'];
const UNITS = ['pack', 'bag', 'bottle', 'tin', 'tray', 'loaf', 'kg', 'g', 'L', 'ml', 'pcs', 'box'];

export function ProductFormPage({ initialProduct, onSave, onCancel }) {
  const [form, setForm] = useState(
    initialProduct || {
      name: '',
      category: 'Staples',
      sku: '',
      unit: 'pack',
      purchasePrice: '',
      sellingPrice: '',
      currentStock: '',
      minStock: '5',
      targetStock: '20',
      description: '',
    }
  );
  const [errors, setErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Product name is required';
    if (form.purchasePrice === '' || Number(form.purchasePrice) < 0)
      nextErrors.purchasePrice = 'Enter a valid purchase price';
    if (!initialProduct && (form.currentStock === '' || Number(form.currentStock) < 0))
      nextErrors.currentStock = 'Enter a valid quantity';
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSave({
      ...form,
      sku: form.sku.trim().toUpperCase(),
      purchasePrice: Number(form.purchasePrice),
      sellingPrice: Number(form.sellingPrice),
      currentStock: Number(form.currentStock),
      minStock: Number(form.minStock) || 0,
      targetStock: Number(form.targetStock) || 0,
    });
  };

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
          {initialProduct ? `Edit Product` : 'Add New Product'}
        </h1>
        <p className="text-sm text-[#64748B] mt-1">
          {initialProduct
            ? `Update the details for ${initialProduct.name}.`
            : 'Add product information to maintain accurate inventory records.'}
        </p>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-xs">
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Product & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField id="pf-name" label="Product Name" required error={errors.name}>
              <input
                id="pf-name"
                type="text"
                placeholder="e.g., Rice (Samba) 5kg"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClass}
              />
            </FormField>
            <FormField id="pf-category" label="Category">
              <select
                id="pf-category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={inputClass}
              >
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </FormField>
          </div>

          {/* SKU & Unit */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField id="pf-sku" label="SKU / Product Code (optional)">
              <input
                id="pf-sku"
                type="text"
                placeholder="e.g., FMG-STA-001"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                className={inputClass}
              />
            </FormField>
            <FormField id="pf-unit" label="Unit of Measurement">
              <select
                id="pf-unit"
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                className={inputClass}
              >
                {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
            </FormField>
          </div>

          {/* Prices */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField id="pf-purchase" label="Purchase / Cost Price (LKR)" required error={errors.purchasePrice}>
              <input
                id="pf-purchase"
                type="number"
                min="0"
                placeholder="0"
                value={form.purchasePrice}
                onChange={(e) => setForm({ ...form, purchasePrice: e.target.value })}
                className={inputClass}
              />
            </FormField>
            <FormField id="pf-selling" label="Selling Price (LKR)">
              <input
                id="pf-selling"
                type="number"
                min="0"
                placeholder="0"
                value={form.sellingPrice}
                onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })}
                className={inputClass}
              />
            </FormField>
          </div>

          {/* Stock Levels */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField id="pf-current" label="Current Quantity" required error={errors.currentStock}>
              <input
                id="pf-current"
                type="number"
                min="0"
                placeholder="0"
                disabled={Boolean(initialProduct)}
                value={form.currentStock}
                onChange={(e) => setForm({ ...form, currentStock: e.target.value })}
                className={inputClass}
              />
              {initialProduct && (
                <p className="text-xs text-[#64748B] mt-1">
                  Use Stock IN / OUT to update quantity
                </p>
              )}
            </FormField>
            <FormField id="pf-min" label="Minimum Stock (Alert Level)">
              <input
                id="pf-min"
                type="number"
                min="0"
                placeholder="5"
                value={form.minStock}
                onChange={(e) => setForm({ ...form, minStock: e.target.value })}
                className={inputClass}
              />
            </FormField>
            <FormField id="pf-target" label="Target Stock (Full Level)">
              <input
                id="pf-target"
                type="number"
                min="0"
                placeholder="20"
                value={form.targetStock}
                onChange={(e) => setForm({ ...form, targetStock: e.target.value })}
                className={inputClass}
              />
            </FormField>
          </div>

          {/* Description */}
          <FormField id="pf-desc" label="Product Description (optional)">
            <textarea
              id="pf-desc"
              rows={2}
              placeholder="Brief description of this product..."
              value={form.description || ''}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputClass}
            />
          </FormField>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E8F0]">
            <Button variant="outline" type="button" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {initialProduct ? 'Update Product' : 'Save Product'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── STOCK ALERTS PAGE ────────────────────────────────────────
export function StockAlertsPage({ products, onResolveRestock }) {
  const alertProducts = products.filter((p) => p.currentStock <= p.minStock);
  const criticalProducts = alertProducts.filter((p) => p.currentStock <= 0);
  const lowProducts = alertProducts.filter((p) => p.currentStock > 0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Stock Alerts</h1>
        <p className="text-sm text-[#64748B] mt-1">
          Identify products that need attention before they run out. Act on these alerts to avoid lost sales.
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <p className="text-xs text-[#64748B] font-medium">Critical Alerts</p>
          <p className="text-2xl font-bold text-[#DC2626] mt-1">{criticalProducts.length}</p>
          <p className="text-xs text-[#94A3B8] mt-0.5">Out of stock</p>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <p className="text-xs text-[#64748B] font-medium">Low Stock</p>
          <p className="text-2xl font-bold text-[#D97706] mt-1">{lowProducts.length}</p>
          <p className="text-xs text-[#94A3B8] mt-0.5">Below minimum</p>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <p className="text-xs text-[#64748B] font-medium">Total Alerts</p>
          <p className="text-2xl font-bold text-[#0F172A] mt-1">{alertProducts.length}</p>
          <p className="text-xs text-[#94A3B8] mt-0.5">Need attention</p>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <p className="text-xs text-[#64748B] font-medium">Healthy Products</p>
          <p className="text-2xl font-bold text-[#16A34A] mt-1">{products.length - alertProducts.length}</p>
          <p className="text-xs text-[#94A3B8] mt-0.5">Stock OK</p>
        </div>
      </div>

      {alertProducts.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="All stock looks good!"
          description="No products are running low right now. Keep monitoring your inventory regularly."
        />
      ) : (
        <div className="space-y-4">
          {/* Critical / Out of Stock */}
          {criticalProducts.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-[#DC2626] uppercase tracking-wider">
                Out of Stock ({criticalProducts.length})
              </h2>
              {criticalProducts.map((p) => <AlertCard key={p.id} product={p} onResolveRestock={onResolveRestock} />)}
            </div>
          )}

          {/* Low Stock */}
          {lowProducts.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-[#D97706] uppercase tracking-wider">
                Low Stock ({lowProducts.length})
              </h2>
              {lowProducts.map((p) => <AlertCard key={p.id} product={p} onResolveRestock={onResolveRestock} />)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function AlertCard({ product: p, onResolveRestock }) {
  const status = getStockStatus(p);
  const suggestedQty = Math.max(0, p.targetStock - p.currentStock);

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-2 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <StatusBadge label={status} />
          <span className="text-xs text-[#64748B]">
            {p.currentStock} {p.unit} remaining · Min: {p.minStock} · Target: {p.targetStock}
          </span>
        </div>
        <h3 className="text-base font-semibold text-[#0F172A]">{p.name}</h3>
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-[#D97706] bg-amber-50 px-2 py-0.5 rounded-full">
            Reorder +{suggestedQty} {p.unit}
          </span>
        </div>
        <p className="text-xs text-[#64748B] flex items-start gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#2563EB] shrink-0 mt-0.5" />
          {p.aiReorderNote}
        </p>
      </div>

      <Button
        variant="success"
        size="md"
        className="shrink-0"
        onClick={() => onResolveRestock(p.id, suggestedQty)}
        disabled={suggestedQty <= 0}
      >
        <CheckCircle2 className="w-4 h-4" />
        Restock +{suggestedQty}
      </Button>
    </div>
  );
}

// ─── STOCK HISTORY PAGE ───────────────────────────────────────
export function StockHistoryPage({ movements }) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [search, setSearch] = useState('');

  const filtered = movements.filter((m) => {
    const matchesSearch = m.productName.toLowerCase().includes(search.toLowerCase());
    const matchesType = typeFilter === 'All' || m.type === typeFilter;
    const matchesDate = !dateFilter || m.timestamp.startsWith(dateFilter);
    const matchesSearch =
      !search ||
      m.productName.toLowerCase().includes(search.toLowerCase()) ||
      (m.reason && m.reason.toLowerCase().includes(search.toLowerCase()));
    return matchesType && matchesDate && matchesSearch;
  });

  const columns = [
    {
      key: 'productName',
      header: 'Product',
      render: (m) => (
        <div>
          <p className="font-medium text-[#0F172A]">{m.productName}</p>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Movement',
      render: (m) => <StatusBadge label={m.type} />,
    },
    { key: 'quantity', header: 'Qty', align: 'right' },
    {
      key: 'previousStock',
      header: 'Before',
      align: 'right',
      render: (m) => <span className="text-[#64748B]">{m.previousStock}</span>,
    },
    {
      key: 'updatedStock',
      header: 'After',
      align: 'right',
      render: (m) => <span className="font-semibold text-[#0F172A]">{m.updatedStock}</span>,
    },
    { key: 'reason', header: 'Reason / Note' },
    {
      key: 'recordedBy',
      header: 'Recorded By',
      render: (m) => <span className="text-[#64748B]">{m.recordedBy || '—'}</span>,
    },
    { key: 'timestamp', header: 'Date & Time' },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Stock Movement History</h1>
        <p className="text-sm text-[#64748B] mt-1">
          Track every inventory change to maintain accurate stock records.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-xs flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[180px] max-w-xs">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-3" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search product or reason..."
            className="w-full h-10 pl-9 pr-3 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg"
          />
        </div>
        <select
          aria-label="Filter by movement type"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="h-10 px-3 text-sm bg-[#F6F8FC] border border-[#E2E8F0] rounded-lg"
        >
          <option value="All">All Movements</option>
          <option value="IN">Stock IN</option>
          <option value="OUT">Stock OUT</option>
          <option value="ADJUSTMENT">Adjustment</option>
        </select>
        <input
          type="date"
          aria-label="Filter by date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="h-10 px-3 text-sm bg-[#F6F8FC] border border-[#E2E8F0] rounded-lg"
        />
        {(typeFilter !== 'All' || dateFilter || search) && (
          <button
            type="button"
            onClick={() => { setTypeFilter('All'); setDateFilter(''); setSearch(''); }}
            className="text-xs text-[#64748B] hover:text-[#0F172A] underline"
          >
            Clear filters
          </button>
        )}
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        emptyState={
          <EmptyState
            title="No stock movements found"
            description="No movements match your current filters. Try clearing the filters or record a stock movement."
          />
        }
      />
    </div>
  );
}
