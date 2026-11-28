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
  const [moveModal, setMoveModal] = useState(null);
  const [moveQty, setMoveQty] = useState('1');
  const [moveReason, setMoveReason] = useState('');

  const categories = ['All', ...Array.from(new Set(products.map((p) => p.category)))];

  const totalProducts = products.length;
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
      p.sku.toLowerCase().includes(search.toLowerCase());
    const matchesCat = categoryFilter === 'All' || p.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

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
          <p className="text-xs text-[#64748B]">{p.category}</p>
        </div>
      ),
    },
    {
      key: 'currentStock',
      header: 'In Stock',
      align: 'right',
      render: (p) => (
        <span className="font-semibold text-[#0F172A]">
          {p.currentStock} {p.unit}
        </span>
      ),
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
      header: 'Quick Update',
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
            className="p-2 rounded-lg text-[#64748B] hover:text-[#2563EB]"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDeleteProduct(p.id)}
            aria-label={`Remove ${p.name}`}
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
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <SummaryCard title="Products" value={totalProducts} icon={Package} tone="blue" />
        <SummaryCard title="Low Stock" value={lowStockCount} icon={AlertTriangle} tone="orange" />
        <SummaryCard title="Out of Stock" value={outOfStockCount} icon={XCircle} tone="red" />
        <SummaryCard title="Stock Value" value={formatLKRCompact(totalValue)} icon={Wallet} tone="navy" />
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-3" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              aria-label="Search products"
              className="w-full h-10 pl-9 pr-3 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg"
            />
          </div>
          <select
            aria-label="Category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-10 px-3 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <Button variant="primary" onClick={onNavigateAdd}>
          <Plus className="w-4 h-4" />
          Add Product
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        emptyState={
          <EmptyState
            title="No products found"
            description="Try another search or add a new product."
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
                  {p.currentStock} {p.unit} left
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

      <Modal
        open={Boolean(moveModal)}
        onClose={() => setMoveModal(null)}
        title={moveModal ? `${moveModal.type === 'IN' ? 'Add Stock' : 'Remove Stock'}: ${moveModal.product.name}` : ''}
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
          <FormField id="move-reason" label="Note (optional)">
            <input
              id="move-reason"
              type="text"
              placeholder={moveModal?.type === 'IN' ? 'e.g., Supplier delivery' : 'e.g., Daily sales'}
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

export function ProductFormPage({ initialProduct, onSave, onCancel }) {
  const [form, setForm] = useState(
    initialProduct || {
      name: '',
      category: 'Coffee & Tea',
      sku: '',
      unit: 'pcs',
      purchasePrice: '',
      sellingPrice: '',
      currentStock: '',
      minStock: '5',
      targetStock: '20',
    }
  );
  const [errors, setErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Required';
    if (form.purchasePrice === '' || Number(form.purchasePrice) < 0)
      nextErrors.purchasePrice = 'Enter valid cost';
    if (form.currentStock === '' || Number(form.currentStock) < 0)
      nextErrors.currentStock = 'Enter valid quantity';
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSave({
      ...form,
      purchasePrice: Number(form.purchasePrice),
      sellingPrice: Number(form.sellingPrice) || 0,
      currentStock: Number(form.currentStock),
      minStock: Number(form.minStock) || 0,
      targetStock: Number(form.targetStock) || 0,
    });
  };

  return (
    <div className="max-w-2xl bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-xs">
      <h2 className="text-lg font-semibold text-[#0F172A] mb-5">
        {initialProduct ? `Edit: ${initialProduct.name}` : 'Add Product'}
      </h2>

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
          <FormField id="pf-category" label="Category">
            <select
              id="pf-category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className={inputClass}
            >
              <option>Coffee & Tea</option>
              <option>Dairy & Alternatives</option>
              <option>Bakery</option>
              <option>Syrups & Flavors</option>
              <option>Packaging</option>
            </select>
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField id="pf-sku" label="Code / SKU (optional)">
            <input
              id="pf-sku"
              type="text"
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              className={inputClass}
            />
          </FormField>
          <FormField id="pf-unit" label="Unit">
            <select
              id="pf-unit"
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              className={inputClass}
            >
              <option value="pcs">pcs</option>
              <option value="pack">pack</option>
              <option value="bag">bag</option>
              <option value="bottle">bottle</option>
              <option value="sleeve">sleeve</option>
              <option value="kg">kg</option>
            </select>
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField id="pf-purchase" label="Buying Cost (LKR)" required error={errors.purchasePrice}>
            <input
              id="pf-purchase"
              type="number"
              min="0"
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
              value={form.sellingPrice}
              onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })}
              className={inputClass}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField id="pf-current" label="Current Stock" required error={errors.currentStock}>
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
          <FormField id="pf-min" label="Alert Below">
            <input
              id="pf-min"
              type="number"
              min="0"
              value={form.minStock}
              onChange={(e) => setForm({ ...form, minStock: e.target.value })}
              className={inputClass}
            />
          </FormField>
          <FormField id="pf-target" label="Full Stock Goal">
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

export function StockAlertsPage({ products, onResolveRestock }) {
  const alertProducts = products.filter((p) => p.currentStock <= p.minStock);

  if (alertProducts.length === 0) {
    return (
      <EmptyState
        icon={CheckCircle2}
        title="All stock looks good"
        description="Nothing is running low right now."
      />
    );
  }

  return (
    <div className="space-y-4">
      {alertProducts.map((p) => {
        const status = getStockStatus(p);
        const suggestedQty = Math.max(0, p.targetStock - p.currentStock);

        return (
          <div
            key={p.id}
            className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <StatusBadge label={status} />
                <span className="text-xs text-[#64748B]">
                  {p.currentStock} left • Reorder +{suggestedQty} {p.unit}
                </span>
              </div>
              <h3 className="text-base font-semibold text-[#0F172A]">{p.name}</h3>
              <p className="text-xs text-[#64748B] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                {p.aiReorderNote}
              </p>
            </div>

            <Button
              variant="success"
              size="md"
              className="shrink-0"
              onClick={() => onResolveRestock(p.id, suggestedQty)}
            >
              <CheckCircle2 className="w-4 h-4" />
              Restock +{suggestedQty}
            </Button>
          </div>
        );
      })}
    </div>
  );
}

export function StockHistoryPage({ movements }) {
  const [typeFilter, setTypeFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');

  const filtered = movements.filter((m) => {
    const matchesType = typeFilter === 'All' || m.type === typeFilter;
    const matchesDate = !dateFilter || m.timestamp.startsWith(dateFilter);
    return matchesType && matchesDate;
  });

  const columns = [
    { key: 'productName', header: 'Product' },
    {
      key: 'type',
      header: 'Type',
      render: (m) => <StatusBadge label={m.type} />,
    },
    { key: 'quantity', header: 'Qty', align: 'right' },
    { key: 'updatedStock', header: 'New Stock', align: 'right' },
    { key: 'reason', header: 'Note' },
    { key: 'timestamp', header: 'Time' },
  ];

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-xs flex flex-wrap items-center gap-3">
        <select
          aria-label="Filter movement"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="h-10 px-3 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg"
        >
          <option value="All">All</option>
          <option value="IN">Stock IN</option>
          <option value="OUT">Stock OUT</option>
          <option value="ADJUSTMENT">Adjustment</option>
        </select>
        <input
          type="date"
          aria-label="Filter date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="h-10 px-3 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg"
        />
      </div>

      <DataTable columns={columns} data={filtered} />
    </div>
  );
}
