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
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { FormField, inputClass } from '../components/ui/FormField';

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

  return (
    <div className="space-y-5">
      {/* Simple Top Bar */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-[#0F172A]">Weekly Plan</h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            {completedCount} of {tasks.length} tasks done • Mon–Fri
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-2.5 h-10">
            <Globe className="w-4 h-4 text-[#2563EB]" />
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
            New Plan
          </Button>
        </div>
      </div>

      {/* Minimal Task Cards */}
      <div className="space-y-4">
        {tasks.map((task) => {
          const isEditing = editingId === task.id;
          return (
            <div
              key={task.id}
              className={`bg-white border rounded-xl p-5 shadow-xs ${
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
                      <span className="font-semibold text-[#172554]">{task.day}</span>
                      <span>•</span>
                      <span>{task.platform}</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {task.estimatedMinutes}m
                      </span>
                    </div>
                    <h3 className="mt-1 text-base font-semibold text-[#0F172A]">{task.title}</h3>
                  </div>
                </div>
                <StatusBadge label={task.completed ? 'Completed' : 'Pending'} />
              </div>

              <div className="mt-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3.5">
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
                  {task.completed ? 'Done' : 'Mark Done'}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ContentGeneratorPage({ mode = 'generator', onCopy }) {
  const [contentType, setContentType] = useState(
    mode === 'promotions'
      ? 'Promotion Offer'
      : mode === 'reviews'
      ? 'Review Reply'
      : 'Social Post'
  );
  const [platform, setPlatform] = useState(mode === 'reviews' ? 'Google Business' : 'Instagram');
  const [productInfo, setProductInfo] = useState(
    mode === 'reviews'
      ? 'Loved the Iced Oat Latte and warm croissants!'
      : 'Iced Oat Latte & Butter Croissant'
  );
  const [language, setLanguage] = useState('English');

  const [generated, setGenerated] = useState({
    caption:
      'Fresh in Nugegoda: Iced Oat Latte + warm Butter Croissant. Drop by 142 High Level Rd today! [INSERT PRICE IN LKR]',
    hashtags: '#NugegodaCafe #ColomboCoffee #CeylonRoastAndCrumb',
    cta: 'Message us on WhatsApp to reserve.',
    promoMessage:
      'Hi! Treat yourself to our Iced Oat Latte & Croissant today at Ceylon Roast & Crumb. Reply YES for menu.',
  });

  const handleGenerate = (e) => {
    e.preventDefault();
    if (language === 'Sinhala') {
      setGenerated({
        caption: `${productInfo} — නුගේගොඩ Ceylon Roast & Crumb වෙතින් දැන් ලබා ගත හැක!`,
        hashtags: '#Nugegoda #ColomboCafe #SriLanka',
        cta: 'WhatsApp මගින් ඇණවුම් කරන්න!',
        promoMessage: `ආයුබෝවන්! ${productInfo} සඳහා අදම පැමිණෙන්න.`,
      });
    } else if (language === 'Tamil') {
      setGenerated({
        caption: `${productInfo} — நுகேகொடை Ceylon Roast & Crumb-இல் இப்போது தயார்!`,
        hashtags: '#Nugegoda #ColomboCafe #SriLanka',
        cta: 'WhatsApp மூலம் முன்பதிவு செய்யுங்கள்!',
        promoMessage: `வணக்கம்! ${productInfo} சுவைக்க இன்றே வாருங்கள்.`,
      });
    } else {
      setGenerated({
        caption:
          mode === 'reviews'
            ? `Thank you for visiting Ceylon Roast & Crumb! We're so glad you enjoyed it and hope to see you again soon.`
            : `${productInfo} — freshly made in Nugegoda. Visit us today! [INSERT PRICE IN LKR]`,
        hashtags: '#CeylonRoastAndCrumb #Nugegoda #ColomboCoffee',
        cta: mode === 'reviews' ? 'See you again soon!' : 'Message us on WhatsApp to order!',
        promoMessage: `Hi! Stop by Ceylon Roast & Crumb for ${productInfo} today.`,
      });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <form
        onSubmit={handleGenerate}
        className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs space-y-4 h-fit"
      >
        <h2 className="text-base font-semibold text-[#0F172A]">Create Content</h2>

        <div className="grid grid-cols-2 gap-3">
          <FormField id="cg-type" label="Type">
            <select
              id="cg-type"
              value={contentType}
              onChange={(e) => setContentType(e.target.value)}
              className={inputClass}
            >
              <option>Social Post</option>
              <option>WhatsApp</option>
              <option>Promotion Offer</option>
              <option>Review Reply</option>
            </select>
          </FormField>

          <FormField id="cg-platform" label="Platform">
            <select
              id="cg-platform"
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className={inputClass}
            >
              <option>Instagram</option>
              <option>WhatsApp</option>
              <option>Facebook</option>
              <option>Google Business</option>
            </select>
          </FormField>
        </div>

        <FormField id="cg-product" label="What are you promoting or replying to?">
          <textarea
            id="cg-product"
            rows={3}
            value={productInfo}
            onChange={(e) => setProductInfo(e.target.value)}
            className={inputClass}
          />
        </FormField>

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
          Generate
        </Button>
      </form>

      <div className="lg:col-span-7 space-y-4">
        {[
          { key: 'caption', label: 'Post / Reply', rows: 3 },
          { key: 'hashtags', label: 'Hashtags', rows: 1 },
          { key: 'cta', label: 'Call to Action', rows: 1 },
          { key: 'promoMessage', label: 'WhatsApp Message', rows: 2 },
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
                onClick={() => onCopy(generated[block.key], 'Copied!')}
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
      </div>
    </div>
  );
}
