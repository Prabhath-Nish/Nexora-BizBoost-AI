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
  ArrowUpDown,
} from 'lucide-react';
import { SummaryCard } from '../components/ui/SummaryCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { DataTable } from '../components/ui/DataTable';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { FormField, inputClass } from '../components/ui/FormField';
import { EmptyState } from '../components/ui/StateViews';
import { formatLKRCompact, getStockStatus } from '../utils/format';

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
  const [sortBy, setSortBy] = useState('name');
  const [page, setPage] = useState(1);
  const pageSize = 5;

  const [moveModal, setMoveModal] = useState(null);
  const [moveQty, setMoveQty] = useState('1');
  const [moveReason, setMoveReason] = useState('');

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

  const filtered = products
    .filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku.toLowerCase().includes(search.toLowerCase());
      const matchesCat = categoryFilter === 'All' || p.category === categoryFilter;
      const matchesStatus = statusFilter === 'All' || getStockStatus(p) === statusFilter;
      return matchesSearch && matchesCat && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'stock') return a.currentStock - b.currentStock;
      if (sortBy === 'price') return b.sellingPrice - a.sellingPrice;
      return a.name.localeCompare(b.name);
    });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleConfirmMove = (e) => {
    e.preventDefault();
    const qty = Number(moveQty);
    if (!qty || qty <= 0) return;
    onStockMove(
      moveModal.product.id,
      moveModal.type,
      qty,
      moveReason || (moveModal.type === 'IN' ? 'Restock' : 'Sold / Used')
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
          <p className="text-xs text-[#64748B]">
            {p.sku} • {p.category}
          </p>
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
      key: 'purchasePrice',
      header: 'Cost',
      align: 'right',
      render: (p) => formatLKRCompact(p.purchasePrice),
    },
    {
      key: 'sellingPrice',
      header: 'Price',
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
          >
            <ArrowDownToLine className="w-3.5 h-3.5 text-[#16A34A]" />
            In
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setMoveModal({ product: p, type: 'OUT' })}
          >
            <ArrowUpFromLine className="w-3.5 h-3.5 text-[#DC2626]" />
            Out
          </Button>
          <button
            type="button"
            onClick={() => onEditProduct(p)}
            aria-label={`Edit ${p.name}`}
            className="p-2 rounded-lg text-[#64748B] hover:text-[#1D7AFC]"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDeleteProduct(p.id)}
            aria-label={`Delete ${p.name}`}
            className="p-2 rounded-lg text-[#64748B] hover:text-[#DC2626]"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-4">
        <SummaryCard title="Total Products" value={totalProducts} icon={Package} tone="blue" />
        <SummaryCard title="In Stock" value={inStockCount} icon={CheckCircle2} tone="green" />
        <SummaryCard title="Low Stock" value={lowStockCount} icon={AlertTriangle} tone="orange" />
        <SummaryCard title="Out of Stock" value={outOfStockCount} icon={XCircle} tone="red" />
        <SummaryCard title="Stock Value" value={formatLKRCompact(totalValue)} icon={Wallet} tone="blue" />
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-3" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name or SKU..."
              aria-label="Search products"
              className="w-full h-10 pl-9 pr-3 text-sm bg-[#F6F8FC] border border-[#E2E8F0] rounded-lg"
            />
          </div>
          <select
            aria-label="Category"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="h-10 px-3 text-sm bg-[#F6F8FC] border border-[#E2E8F0] rounded-lg"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            aria-label="Stock status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="h-10 px-3 text-sm bg-[#F6F8FC] border border-[#E2E8F0] rounded-lg"
          >
            <option value="All">All Statuses</option>
            <option value="In Stock">In Stock</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>
          <div className="flex items-center gap-1.5">
            <ArrowUpDown className="w-4 h-4 text-[#64748B]" />
            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-10 px-3 text-sm bg-[#F6F8FC] border border-[#E2E8F0] rounded-lg"
            >
              <option value="name">Sort: Name</option>
              <option value="stock">Sort: Lowest Stock</option>
              <option value="price">Sort: Highest Price</option>
            </select>
          </div>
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
            description="No products found. Add your first product to start tracking your inventory."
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
                  {p.sku} • {p.currentStock} {p.unit} left
                </p>
              </div>
              <StatusBadge label={getStockStatus(p)} />
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="flex-1" onClick={() => setMoveModal({ product: p, type: 'IN' })}>
                + In
              </Button>
              <Button variant="outline" size="sm" className="flex-1" onClick={() => setMoveModal({ product: p, type: 'OUT' })}>
                - Out
              </Button>
              <Button variant="ghost" size="sm" onClick={() => onEditProduct(p)}>
                Edit
              </Button>
            </div>
          </div>
        )}
      />

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-[#64748B]">
          <span>
            Page {safePage} of {totalPages} ({filtered.length} products)
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      <Modal
        open={Boolean(moveModal)}
        onClose={() => setMoveModal(null)}
        title={moveModal ? `${moveModal.type === 'IN' ? 'Stock IN' : 'Stock OUT'}: ${moveModal.product.name}` : ''}
      >
        <form onSubmit={handleConfirmMove} className="space-y-4">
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
          <FormField id="move-reason" label="Reason">
            <input
              id="move-reason"
              type="text"
              placeholder={moveModal?.type === 'IN' ? 'e.g., Supplier delivery' : 'e.g., Retail sales'}
              value={moveReason}
              onChange={(e) => setMoveReason(e.target.value)}
              className={inputClass}
            />
          </FormField>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setMoveModal(null)}>
              Cancel
            </Button>
            <Button variant={moveModal?.type === 'IN' ? 'success' : 'primary'} type="submit">
              Save
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function ProductFormPage({ initialProduct, existingSkus = [], onSave, onCancel }) {
  const [form, setForm] = useState(
    initialProduct || {
      name: '',
      category: 'Grains & Staples',
      sku: '',
      unit: 'pack',
      purchasePrice: '',
      sellingPrice: '',
      currentStock: '',
      minStock: '10',
      targetStock: '30',
      description: '',
    }
  );
  const [errors, setErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Product name is required.';
    if (!form.sku.trim()) nextErrors.sku = 'SKU is required.';
    else if (
      existingSkus.includes(form.sku.trim().toUpperCase()) &&
      form.sku.trim().toUpperCase() !== initialProduct?.sku?.toUpperCase()
    ) {
      nextErrors.sku = 'This SKU already exists.';
    }
    if (form.purchasePrice === '' || Number(form.purchasePrice) < 0)
      nextErrors.purchasePrice = 'Enter valid purchase price.';
    if (form.sellingPrice === '' || Number(form.sellingPrice) < 0)
      nextErrors.sellingPrice = 'Enter valid selling price.';
    if (form.currentStock === '' || Number(form.currentStock) < 0)
      nextErrors.currentStock = 'Enter valid quantity.';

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
    <div className="max-w-2xl bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-xs">
      <h2 className="text-lg font-semibold text-[#0F172A]">
        {initialProduct ? `Edit Product: ${initialProduct.name}` : 'Add New Product'}
      </h2>
      <p className="text-xs text-[#64748B] mt-0.5 mb-5">
        Add product information to maintain accurate inventory records.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField id="pf-name" label="Product Name" required error={errors.name}>
            <input
              id="pf-name"
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
            />
          </FormField>
          <FormField id="pf-sku" label="SKU" required error={errors.sku}>
            <input
              id="pf-sku"
              type="text"
              placeholder="e.g., PRD008"
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              className={inputClass}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField id="pf-category" label="Category">
            <select
              id="pf-category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className={inputClass}
            >
              <option>Grains &amp; Staples</option>
              <option>Dairy &amp; Beverages</option>
              <option>Cooking Essentials</option>
              <option>Snacks &amp; Biscuits</option>
              <option>Household</option>
            </select>
          </FormField>
          <FormField id="pf-unit" label="Unit">
            <select
              id="pf-unit"
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              className={inputClass}
            >
              <option value="pack">pack</option>
              <option value="bag">bag</option>
              <option value="bottle">bottle</option>
              <option value="pcs">pcs</option>
              <option value="kg">kg</option>
            </select>
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField id="pf-purchase" label="Purchase Price (LKR)" required error={errors.purchasePrice}>
            <input
              id="pf-purchase"
              type="number"
              min="0"
              value={form.purchasePrice}
              onChange={(e) => setForm({ ...form, purchasePrice: e.target.value })}
              className={inputClass}
            />
          </FormField>
          <FormField id="pf-selling" label="Selling Price (LKR)" required error={errors.sellingPrice}>
            <input
              id="pf-selling"
              type="number"
              min="0"
              value={form.sellingPrice}
              onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })}
              className={inputClass}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField id="pf-current" label="Current Quantity" required error={errors.currentStock}>
            <input
              id="pf-current"
              type="number"
              min="0"
              disabled={Boolean(initialProduct)}
              value={form.currentStock}
              onChange={(e) => setForm({ ...form, currentStock: e.target.value })}
              className={inputClass}
            />
          </FormField>
          <FormField id="pf-min" label="Minimum Stock">
            <input
              id="pf-min"
              type="number"
              min="0"
              value={form.minStock}
              onChange={(e) => setForm({ ...form, minStock: e.target.value })}
              className={inputClass}
            />
          </FormField>
          <FormField id="pf-target" label="Target Stock">
            <input
              id="pf-target"
              type="number"
              min="0"
              value={form.targetStock}
              onChange={(e) => setForm({ ...form, targetStock: e.target.value })}
              className={inputClass}
            />
          </FormField>
        </div>

        <FormField id="pf-desc" label="Product Description">
          <textarea
            id="pf-desc"
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className={inputClass}
          />
        </FormField>

        <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E8F0]">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            Save Product
          </Button>
        </div>
      </form>
    </div>
  );
}

export function StockAlertsPage({ products, resolvedCount = 0, onResolveRestock, onViewProduct }) {
  const alertProducts = products.filter((p) => p.currentStock <= p.minStock);
  const outCount = alertProducts.filter((p) => p.currentStock <= 0).length;
  const lowCount = alertProducts.filter((p) => p.currentStock > 0).length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <SummaryCard title="Critical Alerts" value={outCount} icon={XCircle} tone="red" />
        <SummaryCard title="Low Stock" value={lowCount} icon={AlertTriangle} tone="orange" />
        <SummaryCard title="Out of Stock" value={outCount} icon={Package} tone="red" />
        <SummaryCard title="Resolved Alerts" value={resolvedCount} icon={CheckCircle2} tone="green" />
      </div>

      {alertProducts.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="All stock looks good"
          description="No products are below their minimum stock level."
        />
      ) : (
        <div className="space-y-4">
          {alertProducts.map((p) => {
            const status = getStockStatus(p);
            const suggestedQty = Math.max(0, p.targetStock - p.currentStock);

            return (
              <div
                key={p.id}
                className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge label={status} />
                    <span className="text-xs text-[#64748B]">
                      Current: <strong className="text-[#0F172A]">{p.currentStock}</strong> • Min:{' '}
                      {p.minStock} • Target: {p.targetStock} • Suggested Reorder:{' '}
                      <strong className="text-[#1D7AFC]">{suggestedQty}</strong>
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-[#0F172A]">{p.name}</h3>
                  <p className="text-xs text-[#64748B] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#1D7AFC] shrink-0" />
                    {p.aiReorderNote}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Button variant="outline" size="sm" onClick={() => onViewProduct(p)}>
                    View Product
                  </Button>
                  <Button
                    variant="success"
                    size="sm"
                    onClick={() => onResolveRestock(p.id, suggestedQty)}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Record Stock In (+{suggestedQty})
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function StockHistoryPage({ movements }) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');

  const filtered = movements.filter((m) => {
    const matchesSearch = m.productName.toLowerCase().includes(search.toLowerCase());
    const matchesType = typeFilter === 'All' || m.type === typeFilter;
    const matchesDate = !dateFilter || m.timestamp.startsWith(dateFilter);
    return matchesSearch && matchesType && matchesDate;
  });

  const columns = [
    { key: 'productName', header: 'Product' },
    {
      key: 'type',
      header: 'Movement',
      render: (m) => <StatusBadge label={m.type} />,
    },
    { key: 'quantity', header: 'Qty', align: 'right' },
    { key: 'previousStock', header: 'Prev', align: 'right' },
    { key: 'updatedStock', header: 'Updated', align: 'right' },
    { key: 'reason', header: 'Reason' },
    { key: 'recordedBy', header: 'By' },
    { key: 'timestamp', header: 'Date' },
  ];

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 shadow-xs flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[180px] max-w-xs">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-3" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by product..."
            aria-label="Filter by product"
            className="w-full h-10 pl-9 pr-3 text-sm bg-[#F6F8FC] border border-[#E2E8F0] rounded-lg"
          />
        </div>
        <select
          aria-label="Filter movement"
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
          aria-label="Filter date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="h-10 px-3 text-sm bg-[#F6F8FC] border border-[#E2E8F0] rounded-lg"
        />
      </div>

      <DataTable columns={columns} data={filtered} />
    </div>
  );
}
