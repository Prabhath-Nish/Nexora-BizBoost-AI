import React, { useState } from 'react';
import {
  Sparkles,
  Copy,
  RefreshCw,
  CheckCircle2,
  Circle,
  Clock,
  Globe,
  Send,
  Plus,
  Edit2,
  Trash2,
  Star,
  Info,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Modal } from '../components/ui/Modal';
import { FormField, inputClass } from '../components/ui/FormField';
import { EmptyState } from '../components/ui/StateViews';
import { formatLKRCompact } from '../utils/format';

export function MarketingWeeklyPlanPage({
  language,
  onChangeLanguage,
  tasks,
  onToggleTask,
  onUpdateTaskContent,
  onRegenerateTask,
  onRegeneratePlan,
  onCopy,
}) {
  const [editingId, setEditingId] = useState(null);
  const completedCount = tasks.filter((t) => t.completed).length;

  if (!tasks || tasks.length === 0) {
    return (
      <EmptyState
        title="No marketing plan yet"
        description="You don't have a marketing plan yet. Generate your first weekly plan to get started."
        actionLabel="Generate Weekly Plan"
        onAction={onRegeneratePlan}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-[#0F172A]">Weekly Marketing Plans</h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Create practical marketing activities to attract more customers • {completedCount} of{' '}
            {tasks.length} done
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 bg-[#F6F8FC] border border-[#E2E8F0] rounded-full px-3 h-10">
            <Globe className="w-4 h-4 text-[#1D7AFC]" />
            <label htmlFor="mkt-lang" className="sr-only">
              Language
            </label>
            <select
              id="mkt-lang"
              value={language}
              onChange={(e) => onChangeLanguage(e.target.value)}
              className="text-sm font-medium bg-transparent text-[#0F172A] focus:outline-none"
            >
              <option value="English">English</option>
              <option value="Sinhala">Sinhala</option>
              <option value="Tamil">Tamil</option>
            </select>
          </div>
          <Button variant="primary" size="md" onClick={onRegeneratePlan}>
            <Sparkles className="w-4 h-4" />
            Generate Weekly Plan
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {tasks.map((task) => {
          const isEditing = editingId === task.id;
          return (
            <div
              key={task.id}
              className={`bg-white border rounded-2xl p-5 shadow-xs ${
                task.completed ? 'border-emerald-200 bg-emerald-50/15' : 'border-[#E2E8F0]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    aria-label={`Toggle ${task.day}`}
                    className="mt-0.5 shrink-0"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-[#16A34A]" />
                    ) : (
                      <Circle className="w-5 h-5 text-[#94A3B8]" />
                    )}
                  </button>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                      <span className="font-semibold text-[#1D7AFC]">{task.day}</span>
                      <span>•</span>
                      <span>{task.platform}</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {task.estimatedMinutes} min
                      </span>
                    </div>
                    <h3 className="mt-1 text-base font-semibold text-[#0F172A]">{task.title}</h3>
                    <p className="text-xs text-[#64748B] mt-0.5">{task.objective}</p>
                  </div>
                </div>
                <StatusBadge label={task.completed ? 'Completed' : 'Pending'} />
              </div>

              <div className="mt-3 bg-[#F6F8FC] border border-[#E2E8F0] rounded-xl p-3.5">
                {isEditing ? (
                  <textarea
                    rows={3}
                    value={task.content}
                    onChange={(e) => onUpdateTaskContent(task.id, e.target.value)}
                    className={inputClass}
                  />
                ) : (
                  <p className="text-sm text-[#0F172A] leading-relaxed">{task.content}</p>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onCopy(task.content, 'Copied!')}
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setEditingId(isEditing ? null : task.id)}
                  >
                    {isEditing ? 'Save' : 'Edit'}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => onRegenerateTask(task.id)}>
                    <RefreshCw className="w-3.5 h-3.5" />
                    Redo
                  </Button>
                </div>
                <Button
                  variant={task.completed ? 'outline' : 'success'}
                  size="sm"
                  onClick={() => onToggleTask(task.id)}
                >
                  {task.completed ? 'Completed' : 'Mark Complete'}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ContentGeneratorPage({ onCopy, onSaveContent }) {
  const [form, setForm] = useState({
    businessName: 'FreshMart Grocery',
    businessType: 'Grocery Store',
    product: 'Rice 5kg & Coconut Oil 1L',
    description: 'Fresh weekly kitchen staples at fair LKR prices in Deraniyagala.',
    audience: 'Local families in Deraniyagala',
    objective: 'Increase sales',
    platform: 'Facebook',
    contentType: 'Promotional post',
    language: 'English',
    tone: 'Friendly & Trustworthy',
  });

  const [generated, setGenerated] = useState({
    headline: 'Fresh Weekly Staples at FreshMart Grocery!',
    caption:
      'Restock your kitchen with quality Rice 5kg (LKR 1,350) and Pure Coconut Oil 1L (LKR 890) at FreshMart Grocery, Deraniyagala. Fresh stock arrived today!',
    hashtags: '#FreshMartGrocery #Deraniyagala #SriLankaGrocery #FreshEssentials',
    cta: 'Visit us today or message us on WhatsApp to reserve your items!',
    imageDescription:
      'Clean bright photo of 5kg rice bags and 1L coconut oil bottles arranged neatly on a wooden shelf.',
  });

  const handleGenerate = (e) => {
    e.preventDefault();
    if (form.language === 'Sinhala') {
      setGenerated({
        headline: `${form.businessName} වෙතින් විශේෂ දීමනාවක්!`,
        caption: `${form.product} — ${form.description} (${form.platform})`,
        hashtags: '#FreshMartGrocery #Deraniyagala #SriLanka',
        cta: 'අදම පැමිණෙන්න නැතිනම් WhatsApp මගින් ඇණවුම් කරන්න!',
        imageDescription: `Clean store display showing ${form.product}.`,
      });
    } else if (form.language === 'Tamil') {
      setGenerated({
        headline: `${form.businessName} சிறப்பு சலுகை!`,
        caption: `${form.product} — ${form.description} (${form.platform})`,
        hashtags: '#FreshMartGrocery #Deraniyagala #SriLanka',
        cta: 'இன்றே வாருங்கள் அல்லது WhatsApp மூலம் முன்பதிவு செய்யுங்கள்!',
        imageDescription: `Clean store display showing ${form.product}.`,
      });
    } else {
      setGenerated({
        headline: `${form.product} — Now Available at ${form.businessName}`,
        caption: `${form.description} Ideal for ${form.audience}. Stop by ${form.businessName} today to ${form.objective.toLowerCase()}.`,
        hashtags: '#FreshMartGrocery #Deraniyagala #LocalShopping #SriLanka',
        cta: 'Visit our store today or reply on WhatsApp!',
        imageDescription: `Bright, clean product photo of ${form.product} ready for ${form.platform}.`,
      });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <form
        onSubmit={handleGenerate}
        className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs space-y-3.5 h-fit"
      >
        <div>
          <h2 className="text-base font-semibold text-[#0F172A]">AI Content Generator</h2>
          <p className="text-xs text-[#64748B]">
            Create engaging marketing content for your business in seconds.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <FormField id="cg-bname" label="Business Name">
            <input
              id="cg-bname"
              type="text"
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              className={inputClass}
            />
          </FormField>
          <FormField id="cg-btype" label="Business Type">
            <input
              id="cg-btype"
              type="text"
              value={form.businessType}
              onChange={(e) => setForm({ ...form, businessType: e.target.value })}
              className={inputClass}
            />
          </FormField>
        </div>

        <FormField id="cg-prod" label="Product or Service">
          <input
            id="cg-prod"
            type="text"
            value={form.product}
            onChange={(e) => setForm({ ...form, product: e.target.value })}
            className={inputClass}
          />
        </FormField>

        <FormField id="cg-desc" label="Product Description">
          <textarea
            id="cg-desc"
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className={inputClass}
          />
        </FormField>

        <div className="grid grid-cols-2 gap-3">
          <FormField id="cg-type" label="Content Type">
            <select
              id="cg-type"
              value={form.contentType}
              onChange={(e) => setForm({ ...form, contentType: e.target.value })}
              className={inputClass}
            >
              <option>Promotional post</option>
              <option>Product announcement</option>
              <option>Special offer</option>
              <option>Customer appreciation</option>
              <option>Educational post</option>
              <option>New arrival announcement</option>
            </select>
          </FormField>
          <FormField id="cg-platform" label="Platform">
            <select
              id="cg-platform"
              value={form.platform}
              onChange={(e) => setForm({ ...form, platform: e.target.value })}
              className={inputClass}
            >
              <option>Facebook</option>
              <option>Instagram</option>
              <option>WhatsApp</option>
              <option>Google Business Profile</option>
            </select>
          </FormField>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <FormField id="cg-obj" label="Marketing Objective">
            <select
              id="cg-obj"
              value={form.objective}
              onChange={(e) => setForm({ ...form, objective: e.target.value })}
              className={inputClass}
            >
              <option>Increase awareness</option>
              <option>Increase sales</option>
              <option>Attract new customers</option>
              <option>Promote a product</option>
              <option>Improve customer engagement</option>
            </select>
          </FormField>
          <FormField id="cg-lang" label="Language">
            <select
              id="cg-lang"
              value={form.language}
              onChange={(e) => setForm({ ...form, language: e.target.value })}
              className={inputClass}
            >
              <option value="English">English</option>
              <option value="Sinhala">Sinhala</option>
              <option value="Tamil">Tamil</option>
            </select>
          </FormField>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <FormField id="cg-aud" label="Target Audience">
            <input
              id="cg-aud"
              type="text"
              value={form.audience}
              onChange={(e) => setForm({ ...form, audience: e.target.value })}
              className={inputClass}
            />
          </FormField>
          <FormField id="cg-tone" label="Tone of Voice">
            <input
              id="cg-tone"
              type="text"
              value={form.tone}
              onChange={(e) => setForm({ ...form, tone: e.target.value })}
              className={inputClass}
            />
          </FormField>
        </div>

        <Button type="submit" variant="primary" className="w-full">
          <Send className="w-4 h-4" />
          Generate Content
        </Button>
      </form>

      <div className="lg:col-span-7 space-y-4">
        {[
          { key: 'headline', label: 'Headline', rows: 1 },
          { key: 'caption', label: 'Post Caption', rows: 3 },
          { key: 'hashtags', label: 'Hashtags', rows: 1 },
          { key: 'cta', label: 'Call to Action', rows: 1 },
          { key: 'imageDescription', label: 'Suggested Image Description', rows: 2 },
        ].map((block) => (
          <div
            key={block.key}
            className="bg-white border border-[#E2E8F0] rounded-2xl p-4 shadow-xs space-y-2"
          >
            <div className="flex items-center justify-between">
              <label htmlFor={`out-${block.key}`} className="text-sm font-semibold text-[#0F172A]">
                {block.label}
              </label>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onCopy(generated[block.key], `${block.label} copied`)}
              >
                <Copy className="w-3.5 h-3.5" />
                Copy
              </Button>
            </div>
            <textarea
              id={`out-${block.key}`}
              rows={block.rows}
              value={generated[block.key]}
              onChange={(e) =>
                setGenerated((prev) => ({ ...prev, [block.key]: e.target.value }))
              }
              className={inputClass}
            />
          </div>
        ))}

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={handleGenerate}>
            <RefreshCw className="w-4 h-4" />
            Regenerate
          </Button>
          <Button variant="primary" onClick={onSaveContent}>
            Save Content
          </Button>
        </div>
      </div>
    </div>
  );
}

export function PromotionsPage({ promotions, onSavePromotion, onDeletePromotion, onApprovePromotion }) {
  const [statusTab, setStatusTab] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '',
    product: 'Rice 5kg',
    originalPrice: '',
    discountPercent: '10',
    startDate: '2026-11-28',
    endDate: '2026-12-05',
    targetCustomers: 'All walk-in shoppers',
    description: '',
  });

  const filtered = promotions.filter(
    (p) => statusTab === 'All' || p.status === statusTab
  );

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: '',
      product: 'Rice 5kg',
      originalPrice: '1350',
      discountPercent: '10',
      startDate: '2026-11-28',
      endDate: '2026-12-05',
      targetCustomers: 'Weekend shoppers',
      description: '',
    });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      name: p.name,
      product: p.product,
      originalPrice: String(p.originalPrice),
      discountPercent: String(p.discountPercent),
      startDate: p.startDate,
      endDate: p.endDate,
      targetCustomers: p.targetCustomers,
      description: p.description,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const orig = Number(form.originalPrice) || 0;
    const disc = Number(form.discountPercent) || 0;
    const promoPrice = Math.round(orig * (1 - disc / 100));
    onSavePromotion({
      ...(editing || {}),
      name: form.name,
      product: form.product,
      originalPrice: orig,
      discountPercent: disc,
      promoPrice,
      startDate: form.startDate,
      endDate: form.endDate,
      targetCustomers: form.targetCustomers,
      description: form.description,
      status: editing ? editing.status : 'Active',
      source: 'Owner Approved',
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-[#0F172A]">Promotions</h2>
          <p className="text-xs text-[#64748B]">
            Create attractive offers and promotional campaigns to increase customer interest.
          </p>
        </div>
        <Button variant="primary" onClick={openCreate}>
          <Plus className="w-4 h-4" />
          Create Promotion
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {['All', 'Active', 'Scheduled', 'Completed'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusTab(tab)}
            className={`px-4 py-2 rounded-full text-xs font-semibold border transition-colors ${
              statusTab === tab
                ? 'bg-[#1D7AFC] text-white border-transparent'
                : 'bg-white text-[#64748B] border-[#E2E8F0] hover:text-[#0F172A]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((p) => (
          <div
            key={p.id}
            className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StatusBadge label={p.source === 'AI Suggestion' ? 'AI' : 'Completed'} />
                <span className="text-xs font-medium text-[#64748B]">{p.status}</span>
              </div>
              <h3 className="text-base font-semibold text-[#0F172A]">{p.name}</h3>
              <p className="text-xs text-[#64748B]">
                {p.product} • <strong>{p.discountPercent}% OFF</strong> ({formatLKRCompact(p.promoPrice)}{' '}
                <span className="line-through">{formatLKRCompact(p.originalPrice)}</span>)
              </p>
              <p className="text-xs text-[#64748B]">
                Valid: {p.startDate} to {p.endDate} • {p.source}
              </p>
            </div>

            <div className="pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
              {p.source === 'AI Suggestion' ? (
                <Button variant="success" size="sm" onClick={() => onApprovePromotion(p.id)}>
                  Approve Offer
                </Button>
              ) : (
                <span className="text-xs text-[#16A34A] font-medium">Owner Approved</span>
              )}
              <div className="flex items-center gap-1.5">
                <Button variant="outline" size="sm" onClick={() => openEdit(p)}>
                  <Edit2 className="w-3.5 h-3.5" />
                  Edit
                </Button>
                <Button variant="ghost" size="sm" onClick={() => onDeletePromotion(p.id)}>
                  <Trash2 className="w-3.5 h-3.5 text-[#DC2626]" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Promotion' : 'Create Promotion'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField id="pr-name" label="Promotion Name" required>
            <input
              id="pr-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Weekend Grocery Special"
              className={inputClass}
            />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField id="pr-prod" label="Product" required>
              <input
                id="pr-prod"
                type="text"
                required
                value={form.product}
                onChange={(e) => setForm({ ...form, product: e.target.value })}
                className={inputClass}
              />
            </FormField>
            <FormField id="pr-disc" label="Discount (%)" required>
              <input
                id="pr-disc"
                type="number"
                min="1"
                max="90"
                required
                value={form.discountPercent}
                onChange={(e) => setForm({ ...form, discountPercent: e.target.value })}
                className={inputClass}
              />
            </FormField>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <FormField id="pr-orig" label="Original (LKR)" required>
              <input
                id="pr-orig"
                type="number"
                min="1"
                required
                value={form.originalPrice}
                onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                className={inputClass}
              />
            </FormField>
            <FormField id="pr-start" label="Start Date" required>
              <input
                id="pr-start"
                type="date"
                required
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className={inputClass}
              />
            </FormField>
            <FormField id="pr-end" label="End Date" required>
              <input
                id="pr-end"
                type="date"
                required
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className={inputClass}
              />
            </FormField>
          </div>
          <FormField id="pr-desc" label="Description">
            <input
              id="pr-desc"
              type="text"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputClass}
            />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Promotion
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function ReviewRepliesPage({ reviews, onUpdateReply, onMarkReplied, onCopy }) {
  return (
    <div className="space-y-5 max-w-4xl">
      <div className="bg-blue-50/70 border border-blue-200 rounded-2xl px-4 py-3 flex items-start gap-2.5 text-xs text-[#0F172A]">
        <Info className="w-4 h-4 text-[#1D7AFC] shrink-0 mt-0.5" />
        <span>
          Draft and copy replies below. Replies are <strong>not</strong> automatically posted to
          Google or Facebook—copy and paste them directly when ready.
        </span>
      </div>

      <div className="space-y-4">
        {reviews.map((r) => (
          <div
            key={r.id}
            className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-[#0F172A]">{r.customerName}</h3>
                  <span className="inline-flex items-center gap-0.5 text-xs font-medium text-[#F59E0B]">
                    <Star className="w-3.5 h-3.5 fill-[#F59E0B]" />
                    {r.rating}.0
                  </span>
                  <span className="text-xs text-[#94A3B8]">• {r.date}</span>
                </div>
                <p className="text-sm text-[#475569] mt-1">&ldquo;{r.text}&rdquo;</p>
              </div>
              <StatusBadge label={r.status === 'Replied' ? 'Completed' : 'Pending'} />
            </div>

            <div className="space-y-1.5">
              <label htmlFor={`rev-${r.id}`} className="text-xs font-semibold text-[#64748B]">
                Suggested Reply
              </label>
              <textarea
                id={`rev-${r.id}`}
                rows={2}
                value={r.suggestedReply}
                onChange={(e) => onUpdateReply(r.id, e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onCopy(r.suggestedReply, 'Reply copied!')}
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy Reply
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    onUpdateReply(
                      r.id,
                      `Thank you, ${r.customerName}! We truly appreciate your feedback and look forward to welcoming you back to FreshMart Grocery.`
                    )
                  }
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Generate Reply
                </Button>
              </div>
              <Button
                variant={r.status === 'Replied' ? 'outline' : 'success'}
                size="sm"
                onClick={() => onMarkReplied(r.id)}
              >
                {r.status === 'Replied' ? 'Replied' : 'Mark as Replied'}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
