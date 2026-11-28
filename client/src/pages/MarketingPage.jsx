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
  Tag,
  Plus,
  Edit2,
  Trash2,
  Star,
  MessageSquareReply,
  CheckCheck,
  Info,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Modal } from '../components/ui/Modal';
import { FormField, inputClass } from '../components/ui/FormField';
import { formatLKRCompact } from '../utils/format';

// ─── PAGE HEADER COMPONENT (reused across pages) ─────────────
function PageHeader({ title, description, actions }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">{title}</h1>
        {description && <p className="text-sm text-[#64748B] mt-1 max-w-xl">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

// ─── WEEKLY MARKETING PLAN PAGE ───────────────────────────────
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
  const progressPct = Math.round((completedCount / tasks.length) * 100);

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
      {/* Header */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-[#0F172A]">Weekly Marketing Plans</h1>
            <p className="text-sm text-[#64748B] mt-0.5">
              Create practical marketing activities to attract more customers and grow your business.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-2.5 h-10">
              <Globe className="w-4 h-4 text-[#2563EB]" />
              <label htmlFor="mkt-lang" className="sr-only">Language</label>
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
              New Plan
            </Button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-medium text-[#64748B]">
              {completedCount} of {tasks.length} tasks completed this week
            </span>
            <span className="text-xs font-semibold text-[#1D7AFC]">{progressPct}%</span>
          </div>
          <div className="h-2 bg-[#F1F5F9] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#1D7AFC] rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Task Cards */}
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
                      <span>{task.date}</span>
                      <span>•</span>
                      <span>{task.platform}</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {task.estimatedMinutes} min
                      </span>
                    </div>
                    <h3 className="mt-1 text-base font-semibold text-[#0F172A]">{task.title}</h3>
                    {task.objective && (
                      <p className="text-xs text-[#64748B] mt-0.5">
                        <span className="font-medium">Goal:</span> {task.objective}
                      </p>
                    )}
                  </div>
                </div>
                <StatusBadge label={task.completed ? 'Completed' : 'Pending'} />
              </div>

              <div className="mt-3 bg-[#F6F8FC] border border-[#E2E8F0] rounded-xl p-3.5">
                {isEditing ? (
                  <textarea
                    rows={4}
                    value={task.content}
                    onChange={(e) => onUpdateTaskContent(task.id, e.target.value)}
                    className={inputClass}
                  />
                ) : (
                  <p className="text-sm text-[#0F172A] leading-relaxed">{task.content}</p>
                )}
              </div>

              {task.cta && !isEditing && (
                <p className="mt-2 text-xs text-[#1D7AFC] font-medium">
                  CTA: {task.cta}
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onCopy(task.content, 'Post content copied!')}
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
                  {task.completed ? 'Mark Undone' : 'Mark Done'}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── CONTENT GENERATOR PAGE ───────────────────────────────────
export function ContentGeneratorPage({
  mode = 'generator',
  onCopy,
  business,
  onGenerateContent,
}) {
  const [contentType, setContentType] = useState(
    mode === 'promotions'
      ? 'Special Offer'
      : mode === 'reviews'
      ? 'Customer Appreciation'
      : 'Promotional Post'
  );
  const [platform, setPlatform] = useState(mode === 'reviews' ? 'Google Business' : 'Facebook');
  const [productInfo, setProductInfo] = useState(
    mode === 'reviews'
      ? 'Fresh groceries and friendly service'
      : 'Rice (Samba) 5kg and Coconut Oil 1L'
  );
  const [objective, setObjective] = useState('Increase Sales');
  const [tone, setTone] = useState('Friendly & Warm');
  const [language, setLanguage] = useState('English');

  const businessName = business?.name || 'FreshMart Grocery';
  const businessLocation = business?.location || 'Deraniyagala, Sri Lanka';

  const [generated, setGenerated] = useState({
    headline: 'Fresh Weekly Staples at FreshMart Grocery!',
    caption:
      'Fresh groceries every day at FreshMart, Deraniyagala! Today we have freshly stocked Rice (Samba) 5kg and Coconut Oil 1L at great prices. Visit us at 12 Main Street or call to order. Open 7 AM - 8 PM daily. [INSERT PRICE IN LKR]',
    hashtags: '#FreshMart #Deraniyagala #GroceryStore #SriLanka #FreshFood',
    cta: 'Visit us today or call to place your order!',
    whatsappMessage:
      'Hi! Fresh groceries available at FreshMart Deraniyagala. Rice (Samba) 5kg and Coconut Oil in stock today. Reply YES for our price list.',
  });

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (onGenerateContent) {
      const live = await onGenerateContent({
        contentType,
        platform,
        product: productInfo,
        description: productInfo,
        objective,
        language,
        tone,
      });
      if (live) {
        setGenerated({
          headline: live.headline || `${productInfo} — ${businessName}`,
          caption: live.caption,
          hashtags: live.hashtags || '',
          cta: live.CTA || '',
          whatsappMessage: live.caption,
        });
        return;
      }
    }
    if (language === 'Sinhala') {
      setGenerated({
        caption: `FreshMart Deraniyagala වෙතින් ${productInfo} දිනපතා ලබා ගන්න! 12 ප්‍රධාන වීදිය, Deraniyagala. උදෑසන 7 සිට රාත්‍රී 8 දක්වා. [INSERT PRICE IN LKR]`,
        hashtags: '#FreshMart #Deraniyagala #SriLanka #GroceryStore',
        cta: 'ඇණවුම් සඳහා 077-XXX-XXXX ඇමතීම!',
        whatsappMessage: `ආයුබෝවන්! FreshMart Deraniyagala වෙතින් ${productInfo} ලබා ගන්න. මිල ලැයිස්තු YES ලෙස reply කරන්න.`,
      });
    } else if (language === 'Tamil') {
      setGenerated({
        caption: `FreshMart Deraniyagala-இல் ${productInfo} தினமும் கிடைக்கும்! 12 Main Street. காலை 7 முதல் இரவு 8 வரை. [INSERT PRICE IN LKR]`,
        hashtags: '#FreshMart #Deraniyagala #SriLanka #GroceryStore',
        cta: '077-XXX-XXXX என்ற எண்ணில் அழைத்து ஆர்டர் செய்யுங்கள்!',
        whatsappMessage: `வணக்கம்! FreshMart Deraniyagala-இல் ${productInfo} கிடைக்கும். விலை பட்டியலுக்கு YES என்று பதிலளிக்கவும்.`,
      });
    } else {
      setGenerated({
        caption:
          mode === 'reviews'
            ? `Thank you for visiting ${businessName}! We truly appreciate your support and kind words. Our goal is to provide fresh, quality groceries at fair prices every single day. Hope to see you again soon at ${businessLocation}! 🙏`
            : `Fresh ${productInfo} now available at ${businessName}! Quality you can trust, prices that are fair. Visit us at ${businessLocation} or call to order. Open 7 AM - 8 PM daily. [INSERT PRICE IN LKR]`,
        hashtags: '#FreshMart #Deraniyagala #GroceryStore #SriLanka #FreshFood #LocalBusiness',
        cta:
          mode === 'reviews'
            ? 'We look forward to serving you again!'
            : 'Stop by today or call to reserve your order!',
        whatsappMessage: `Hi! ${productInfo} is available fresh at ${businessName}, ${businessLocation}. Great quality and fair prices. Reply for our current price list!`,
      });
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="AI Content Generator"
        description="Create engaging marketing content for your business in seconds. Fill in the details and generate ready-to-post content for Facebook, WhatsApp, Instagram, and more."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleGenerate}
          className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs space-y-4 h-fit"
        >
          <h2 className="text-base font-semibold text-[#0F172A]">Create Content</h2>

          <div className="p-3 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE]">
            <p className="text-xs text-[#1D7AFC] font-medium">
              <Info className="w-3.5 h-3.5 inline mr-1" />
              Demo Mode — Content is generated from your business details as sample drafts for you to edit and use.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <FormField id="cg-type" label="Content Type">
              <select
                id="cg-type"
                value={contentType}
                onChange={(e) => setContentType(e.target.value)}
                className={inputClass}
              >
                <option>Promotional Post</option>
                <option>Product Announcement</option>
                <option>Special Offer</option>
                <option>Customer Appreciation</option>
                <option>Educational Post</option>
                <option>New Arrival</option>
              </select>
            </FormField>

            <FormField id="cg-platform" label="Platform">
              <select
                id="cg-platform"
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className={inputClass}
              >
                <option>Facebook</option>
                <option>Instagram</option>
                <option>WhatsApp</option>
                <option>Google Business</option>
              </select>
            </FormField>
          </div>

          <FormField id="cg-product" label="Product / Service / Topic">
            <textarea
              id="cg-product"
              rows={2}
              value={productInfo}
              onChange={(e) => setProductInfo(e.target.value)}
              placeholder="e.g., Rice 5kg, Coconut Oil, fresh eggs"
              className={inputClass}
            />
          </FormField>

          <div className="grid grid-cols-2 gap-3">
            <FormField id="cg-objective" label="Marketing Objective">
              <select
                id="cg-objective"
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                className={inputClass}
              >
                <option>Increase Sales</option>
                <option>Increase Awareness</option>
                <option>Attract New Customers</option>
                <option>Promote a Product</option>
                <option>Improve Engagement</option>
              </select>
            </FormField>

            <FormField id="cg-tone" label="Tone of Voice">
              <select
                id="cg-tone"
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className={inputClass}
              >
                <option>Friendly & Warm</option>
                <option>Professional</option>
                <option>Exciting & Bold</option>
                <option>Simple & Clear</option>
              </select>
            </FormField>
          </div>

          <FormField id="cg-language" label="Language">
            <select
              id="cg-language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className={inputClass}
            >
              <option value="English">English</option>
              <option value="Sinhala">Sinhala</option>
              <option value="Tamil">Tamil</option>
            </select>
          </FormField>

          <Button type="submit" variant="primary" className="w-full">
            <Send className="w-4 h-4" />
            Generate Content
          </Button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          {[
            { key: 'caption', label: 'Post Caption / Reply', rows: 4 },
            { key: 'hashtags', label: 'Hashtags', rows: 1 },
            { key: 'cta', label: 'Call to Action', rows: 1 },
            { key: 'whatsappMessage', label: 'WhatsApp Message', rows: 2 },
          ].map((block) => (
            <div
              key={block.key}
              className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-xs space-y-2"
            >
              <div className="flex items-center justify-between">
                <label htmlFor={`out-${block.key}`} className="text-sm font-semibold text-[#0F172A]">
                  {block.label}
                </label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onCopy(generated[block.key], `${block.label} copied!`)}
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

          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4">
            <div className="flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-[#1D7AFC] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-[#0F172A]">Suggested Image Description</p>
                <p className="text-xs text-[#64748B] mt-1">
                  A bright, well-lit photo of {productInfo} displayed neatly on a shop shelf or counter with the FreshMart store in the background. Clear price tag visible.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── PROMOTIONS PAGE ──────────────────────────────────────────
const PROMO_STATUS_TABS = ['All', 'Active', 'Scheduled', 'Completed'];

const EMPTY_PROMO = {
  name: '',
  product: '',
  originalPrice: '',
  discountPercent: '',
  promotionalPrice: '',
  startDate: '',
  endDate: '',
  description: '',
  targetCustomers: 'All customers',
  status: 'Scheduled',
  source: 'owner',
};

export function PromotionsPage({ promotions, onSave, onDelete, onCopy }) {
  const [statusTab, setStatusTab] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState(null);
  const [form, setForm] = useState(EMPTY_PROMO);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const filtered =
    statusTab === 'All' ? promotions : promotions.filter((p) => p.status === statusTab);

  const handleOpenCreate = () => {
    setEditingPromo(null);
    setForm(EMPTY_PROMO);
    setModalOpen(true);
  };

  const handleOpenEdit = (promo) => {
    setEditingPromo(promo);
    setForm({ ...promo });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.product.trim()) return;
    onSave({ ...form });
    setModalOpen(false);
    setEditingPromo(null);
    setForm(EMPTY_PROMO);
  };

  // Auto-calculate promotional price
  const handleDiscountChange = (val) => {
    const pct = Number(val);
    const orig = Number(form.originalPrice);
    setForm((prev) => ({
      ...prev,
      discountPercent: val,
      promotionalPrice: orig > 0 && pct > 0 ? Math.round(orig * (1 - pct / 100)) : prev.promotionalPrice,
    }));
  };

  const statusColor = {
    Active: 'text-[#16A34A]',
    Scheduled: 'text-[#2563EB]',
    Completed: 'text-[#64748B]',
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Promotions"
        description="Create attractive offers and promotional campaigns to increase customer interest and boost sales."
        actions={
          <Button variant="primary" onClick={handleOpenCreate}>
            <Plus className="w-4 h-4" />
            Create Promotion
          </Button>
        }
      />

      {/* AI Suggestion Banner */}
      <div className="bg-gradient-to-r from-[#EFF6FF] to-[#F0FDF4] border border-[#BFDBFE] rounded-xl p-4 flex items-start gap-3">
        <Sparkles className="w-4 h-4 text-[#1D7AFC] shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-[#0F172A]">AI Suggestion (Demo)</p>
          <p className="text-xs text-[#64748B] mt-0.5">
            Based on your beverage sales trend this week, a "Tea & Biscuits Bundle Deal" could increase
            average basket value by 12–15%. Review the AI-suggested promotion below.
          </p>
        </div>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B] bg-white border border-[#E2E8F0] px-2 py-0.5 rounded-full shrink-0">
          Example
        </span>
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap gap-2">
        {PROMO_STATUS_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusTab(tab)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              statusTab === tab
                ? 'bg-[#0F172A] text-white'
                : 'bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            {tab}
            <span className="ml-1.5 text-xs opacity-70">
              ({tab === 'All' ? promotions.length : promotions.filter((p) => p.status === tab).length})
            </span>
          </button>
        ))}
      </div>

      {/* Promotions Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-10 text-center">
          <Tag className="w-10 h-10 text-[#94A3B8] mx-auto mb-3" />
          <p className="text-sm font-semibold text-[#0F172A]">No promotions found</p>
          <p className="text-xs text-[#64748B] mt-1 mb-4">
            Create your first promotion to attract more customers.
          </p>
          <Button variant="primary" onClick={handleOpenCreate}>
            <Plus className="w-4 h-4" />
            Create Promotion
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((promo) => (
            <div
              key={promo.id}
              className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-xs font-semibold ${statusColor[promo.status] || 'text-[#64748B]'}`}>
                        {promo.status}
                      </span>
                      {promo.source === 'ai' && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#1D7AFC] bg-[#EFF6FF] px-2 py-0.5 rounded-full">
                          <Sparkles className="w-2.5 h-2.5" />
                          AI Suggested
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-semibold text-[#0F172A] mt-0.5">{promo.name}</h3>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xl font-bold text-[#DC2626]">{promo.discountPercent}% OFF</p>
                    {promo.originalPrice > 0 && (
                      <p className="text-xs text-[#64748B]">
                        {formatLKRCompact(promo.promotionalPrice)}
                        <span className="line-through ml-1">{formatLKRCompact(promo.originalPrice)}</span>
                      </p>
                    )}
                  </div>
                </div>

                <p className="text-sm text-[#64748B]">
                  <span className="font-medium text-[#0F172A]">{promo.product}</span>
                </p>
                {promo.description && (
                  <p className="text-xs text-[#64748B]">{promo.description}</p>
                )}
                <p className="text-xs text-[#64748B]">
                  {promo.startDate} — {promo.endDate} • {promo.targetCustomers}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-[#E2E8F0]">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    onCopy(
                      `${promo.name}: ${promo.discountPercent}% OFF on ${promo.product}. Valid ${promo.startDate} to ${promo.endDate}. Visit FreshMart Grocery, Deraniyagala!`,
                      'Promotion text copied!'
                    )
                  }
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy
                </Button>
                <Button variant="ghost" size="sm" onClick={() => handleOpenEdit(promo)}>
                  <Edit2 className="w-3.5 h-3.5" />
                  Edit
                </Button>
                <button
                  type="button"
                  onClick={() => setDeleteConfirm(promo.id)}
                  className="ml-auto p-2 rounded-lg text-[#64748B] hover:text-[#DC2626] transition-colors"
                  aria-label={`Delete ${promo.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditingPromo(null); setForm(EMPTY_PROMO); }}
        title={editingPromo ? 'Edit Promotion' : 'Create New Promotion'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField id="prom-name" label="Promotion Name" required>
            <input
              id="prom-name"
              type="text"
              required
              placeholder="e.g., Weekend Grocery Special"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
            />
          </FormField>

          <FormField id="prom-product" label="Product / Service" required>
            <input
              id="prom-product"
              type="text"
              required
              placeholder="e.g., Rice (Samba) 5kg"
              value={form.product}
              onChange={(e) => setForm({ ...form, product: e.target.value })}
              className={inputClass}
            />
          </FormField>

          <div className="grid grid-cols-3 gap-3">
            <FormField id="prom-orig" label="Original Price (LKR)">
              <input
                id="prom-orig"
                type="number"
                min="0"
                placeholder="0"
                value={form.originalPrice}
                onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                className={inputClass}
              />
            </FormField>
            <FormField id="prom-pct" label="Discount %">
              <input
                id="prom-pct"
                type="number"
                min="1"
                max="100"
                placeholder="e.g., 10"
                value={form.discountPercent}
                onChange={(e) => handleDiscountChange(e.target.value)}
                className={inputClass}
              />
            </FormField>
            <FormField id="prom-promo" label="Promo Price (LKR)">
              <input
                id="prom-promo"
                type="number"
                min="0"
                placeholder="Auto-calculated"
                value={form.promotionalPrice}
                onChange={(e) => setForm({ ...form, promotionalPrice: e.target.value })}
                className={inputClass}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <FormField id="prom-start" label="Start Date">
              <input
                id="prom-start"
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className={inputClass}
              />
            </FormField>
            <FormField id="prom-end" label="End Date">
              <input
                id="prom-end"
                type="date"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className={inputClass}
              />
            </FormField>
          </div>

          <FormField id="prom-target" label="Target Customers">
            <input
              id="prom-target"
              type="text"
              placeholder="e.g., All customers, Regular customers, Bulk buyers"
              value={form.targetCustomers}
              onChange={(e) => setForm({ ...form, targetCustomers: e.target.value })}
              className={inputClass}
            />
          </FormField>

          <FormField id="prom-desc" label="Description">
            <textarea
              id="prom-desc"
              rows={2}
              placeholder="Brief description of this promotion..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputClass}
            />
          </FormField>

          <FormField id="prom-status" label="Status">
            <select
              id="prom-status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className={inputClass}
            >
              <option>Active</option>
              <option>Scheduled</option>
              <option>Completed</option>
            </select>
          </FormField>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => { setModalOpen(false); setForm(EMPTY_PROMO); }}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              {editingPromo ? 'Update Promotion' : 'Create Promotion'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal
        open={Boolean(deleteConfirm)}
        onClose={() => setDeleteConfirm(null)}
        title="Remove Promotion?"
      >
        <p className="text-sm text-[#64748B] mb-4">
          Are you sure you want to remove this promotion? This action cannot be undone.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              onDelete(deleteConfirm);
              setDeleteConfirm(null);
            }}
          >
            Remove
          </Button>
        </div>
      </Modal>
    </div>
  );
}

// ─── REVIEW REPLIES PAGE ──────────────────────────────────────
const STAR_COLORS = {
  5: 'text-amber-400',
  4: 'text-amber-400',
  3: 'text-[#94A3B8]',
  2: 'text-[#94A3B8]',
  1: 'text-[#DC2626]',
};

export function ReviewRepliesPage({ reviews, onMarkReplied, onGenerateReply, onCopy }) {
  const [filter, setFilter] = useState('All');
  const [replyDrafts, setReplyDrafts] = useState(() => {
    const map = {};
    reviews.forEach((r) => {
      map[r.id] = r.actualReply || r.suggestedReply;
    });
    return map;
  });
  const [expandedId, setExpandedId] = useState(null);

  const filtered =
    filter === 'All'
      ? reviews
      : filter === 'Pending'
      ? reviews.filter((r) => r.status === 'Pending')
      : reviews.filter((r) => r.status === 'Replied');

  const pendingCount = reviews.filter((r) => r.status === 'Pending').length;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Customer Review Replies"
        description="Respond to customer feedback with professional and friendly replies. Suggested responses are provided as editable drafts — always review before posting on external platforms."
      />

      {/* Disclaimer Banner */}
      <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-4 flex items-start gap-3">
        <Info className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
        <p className="text-xs text-[#92400E]">
          <span className="font-semibold">Important:</span> Replies generated here are draft suggestions only.
          They are NOT automatically posted to any review platform. You must copy and paste them manually
          into Google, Facebook, or other platforms.
        </p>
      </div>

      {/* Summary + Filter */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-4 text-sm">
          <span className="font-semibold text-[#0F172A]">{reviews.length} Reviews</span>
          <span className="text-[#DC2626] font-medium">{pendingCount} Pending</span>
          <span className="text-[#16A34A] font-medium">{reviews.length - pendingCount} Replied</span>
        </div>
        <div className="flex gap-2">
          {['All', 'Pending', 'Replied'].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                filter === f
                  ? 'bg-[#0F172A] text-white'
                  : 'bg-[#F8FAFC] border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {filtered.map((review) => {
          const isExpanded = expandedId === review.id;
          const draft = replyDrafts[review.id] || '';
          return (
            <div
              key={review.id}
              className={`bg-white border rounded-xl p-5 shadow-xs ${
                review.status === 'Pending' ? 'border-amber-200' : 'border-[#E2E8F0]'
              }`}
            >
              {/* Review Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#EFF6FF] text-[#1D7AFC] flex items-center justify-center font-bold text-sm shrink-0">
                    {review.customerName[0]}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-[#0F172A]">{review.customerName}</p>
                      <span className="text-[10px] text-[#94A3B8] bg-[#F8FAFC] border border-[#E2E8F0] px-2 py-0.5 rounded-full">
                        {review.platform}
                      </span>
                      <span className="text-xs text-[#94A3B8]">{review.reviewDate}</span>
                    </div>
                    <div className="flex items-center gap-0.5 mt-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < review.rating ? STAR_COLORS[review.rating] : 'text-[#E2E8F0]'
                          }`}
                          fill={i < review.rating ? 'currentColor' : 'none'}
                        />
                      ))}
                      <span className="ml-1 text-xs text-[#64748B]">({review.rating}/5)</span>
                    </div>
                  </div>
                </div>
                <StatusBadge label={review.status} />
              </div>

              {/* Review Text */}
              <div className="mt-3 p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg">
                <p className="text-sm text-[#0F172A] leading-relaxed italic">
                  "{review.reviewText}"
                </p>
              </div>

              {/* Reply Section */}
              <div className="mt-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <MessageSquareReply className="w-4 h-4 text-[#1D7AFC]" />
                    <span className="text-sm font-medium text-[#0F172A]">
                      {review.status === 'Replied' ? 'Reply Sent' : 'Suggested Reply'}
                    </span>
                    {review.status === 'Pending' && (
                      <span className="text-[10px] text-[#1D7AFC] font-medium bg-[#EFF6FF] px-2 py-0.5 rounded-full">
                        AI Draft
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : review.id)}
                    className="text-xs text-[#1D7AFC] font-medium hover:underline"
                  >
                    {isExpanded ? 'Collapse' : 'Expand & Edit'}
                  </button>
                </div>

                {isExpanded ? (
                  <textarea
                    rows={4}
                    value={draft}
                    onChange={(e) =>
                      setReplyDrafts((prev) => ({ ...prev, [review.id]: e.target.value }))
                    }
                    className={inputClass}
                    placeholder="Edit the reply draft..."
                  />
                ) : (
                  <p className="text-sm text-[#64748B] leading-relaxed line-clamp-2">
                    {draft}
                  </p>
                )}
              </div>

              {/* Actions */}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {onGenerateReply && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      const reply = await onGenerateReply(review);
                      if (reply) {
                        setReplyDrafts((prev) => ({ ...prev, [review.id]: reply }));
                      }
                    }}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#1D7AFC]" />
                    AI Draft Reply
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onCopy(draft, 'Reply copied to clipboard!')}
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy Reply
                </Button>
                {review.status === 'Pending' && (
                  <Button
                    variant="success"
                    size="sm"
                    onClick={() => {
                      onMarkReplied(review.id, draft);
                      setExpandedId(null);
                    }}
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    Mark as Replied
                  </Button>
                )}
                {review.status === 'Replied' && (
                  <span className="inline-flex items-center gap-1 text-xs text-[#16A34A] font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Reply recorded
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
