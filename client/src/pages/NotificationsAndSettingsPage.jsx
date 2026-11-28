import React, { useState, useEffect } from 'react';
import { Bell, CheckCheck, ArrowRight, Save, Shield, Sliders, User, LogOut } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { FormField, inputClass } from '../components/ui/FormField';

// ─── NOTIFICATIONS PAGE ───────────────────────────────────────
const NOTIF_CATEGORIES = ['All', 'Out of Stock', 'Low Stock', 'Marketing', 'Finance', 'Weekly Summary'];

export function NotificationsPage({ notifications, onMarkAllRead, onToggleRead, onNavigate }) {
  const [categoryFilter, setCategoryFilter] = useState('All');
  const unreadCount = notifications.filter((n) => !n.read).length;

  const filtered =
    categoryFilter === 'All'
      ? notifications
      : notifications.filter((n) => n.category === categoryFilter);

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Notifications</h1>
        <p className="text-sm text-[#64748B] mt-1">
          Stay informed about important business activities, stock alerts, and reminders.
        </p>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
          <Bell className="w-4 h-4 text-[#172554]" />
          <span>{unreadCount} unread notification{unreadCount === 1 ? '' : 's'}</span>
        </div>
        <Button variant="outline" size="sm" onClick={onMarkAllRead} disabled={unreadCount === 0}>
          <CheckCheck className="w-4 h-4" />
          Mark All as Read
        </Button>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {NOTIF_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              categoryFilter === cat
                ? 'bg-[#0F172A] text-white'
                : 'bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-xs divide-y divide-[#E2E8F0]">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#64748B]">
            No notifications in this category.
          </div>
        ) : (
          filtered.map((n) => (
            <div
              key={n.id}
              className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                n.read ? 'bg-white' : 'bg-blue-50/35'
              }`}
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {!n.read && <span className="w-2 h-2 rounded-full bg-[#2563EB]" />}
                  <StatusBadge label={n.severity} />
                  <span className="text-[11px] font-medium text-[#64748B] bg-[#F8FAFC] border border-[#E2E8F0] px-2 py-0.5 rounded-full">
                    {n.category}
                  </span>
                  <span className="text-xs text-[#94A3B8]">{n.timestamp}</span>
                </div>
                <p className="text-sm font-semibold text-[#0F172A] mt-1.5">{n.title}</p>
                <p className="text-xs text-[#64748B] mt-0.5">{n.message}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Button variant="ghost" size="sm" onClick={() => onToggleRead(n.id)}>
                  {n.read ? 'Mark Unread' : 'Mark Read'}
                </Button>
                <Button variant="outline" size="sm" onClick={() => onNavigate(n.targetPage)}>
                  View <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ─── SETTINGS PAGE ────────────────────────────────────────────
export function SettingsPage({ business, onSaveBusiness }) {
  const [form, setForm] = useState({
    ...business,
    dateFormat: business.dateFormat || 'YYYY-MM-DD',
  });

  const [notifPrefs, setNotifPrefs] = useState({
    lowStockAlerts: true,
    marketingReminders: true,
    financialReminders: true,
    weeklySummaries: true,
  });

  const [account, setAccount] = useState({
    ownerName: 'Kavinda Perera',
    email: 'kavinda@freshmart.lk',
    currentPassword: '',
    newPassword: '',
  });

  const [errors, setErrors] = useState({});
  const [passwordMsg, setPasswordMsg] = useState('');

  useEffect(() => {
    setForm({
      ...business,
      dateFormat: business.dateFormat || 'YYYY-MM-DD',
    });
  }, [business]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.name?.trim()) nextErrors.name = 'Business name is required';
    if (!form.location?.trim()) nextErrors.location = 'Location is required';
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    onSaveBusiness(form);
  };

  const handlePasswordDemo = () => {
    if (!account.newPassword || account.newPassword.length < 6) {
      setPasswordMsg('Enter a new password of at least 6 characters (demo only).');
      return;
    }
    setPasswordMsg('Password preference updated for this demo session.');
    setAccount((prev) => ({ ...prev, currentPassword: '', newPassword: '' }));
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Settings</h1>
        <p className="text-sm text-[#64748B] mt-1">
          Manage your business profile, preferences, notification settings, and account details.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Business Profile */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-xs space-y-4">
          <h2 className="text-base font-semibold text-[#0F172A]">Business Profile</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField id="set-name" label="Business Name" required error={errors.name}>
              <input
                id="set-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClass}
              />
            </FormField>
            <FormField id="set-type" label="Business Type">
              <input
                id="set-type"
                type="text"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className={inputClass}
              />
            </FormField>
          </div>

          <FormField id="set-loc" label="Business Location" required error={errors.location}>
            <input
              id="set-loc"
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className={inputClass}
            />
          </FormField>

          <FormField id="set-desc" label="Business Description">
            <textarea
              id="set-desc"
              rows={3}
              value={form.description || ''}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Briefly describe your business..."
              className={inputClass}
            />
          </FormField>
        </div>

        {/* Preferences */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#1D7AFC]" />
            <h2 className="text-base font-semibold text-[#0F172A]">Preferences</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField id="set-lang" label="Preferred Language">
              <select
                id="set-lang"
                value={form.language}
                onChange={(e) => setForm({ ...form, language: e.target.value })}
                className={inputClass}
              >
                <option value="English">English</option>
                <option value="Sinhala">Sinhala</option>
                <option value="Tamil">Tamil</option>
              </select>
            </FormField>
            <FormField id="set-curr" label="Currency">
              <select
                id="set-curr"
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
                className={inputClass}
              >
                <option value="LKR">LKR (Sri Lankan Rupee)</option>
                <option value="USD">USD</option>
              </select>
            </FormField>
            <FormField id="set-datefmt" label="Date Format">
              <select
                id="set-datefmt"
                value={form.dateFormat}
                onChange={(e) => setForm({ ...form, dateFormat: e.target.value })}
                className={inputClass}
              >
                <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                <option value="MM/DD/YYYY">MM/DD/YYYY</option>
              </select>
            </FormField>
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <Bell className="w-4 h-4 text-[#1D7AFC]" />
            <h2 className="text-base font-semibold text-[#0F172A]">Notification Preferences</h2>
          </div>

          {[
            { key: 'lowStockAlerts', label: 'Low-stock & out-of-stock alerts', desc: 'Get notified when products drop below minimum stock levels.' },
            { key: 'marketingReminders', label: 'Marketing reminders', desc: 'Daily reminders for scheduled weekly marketing tasks.' },
            { key: 'financialReminders', label: 'Financial reminders', desc: 'Alerts for unpaid invoices and outstanding payments.' },
            { key: 'weeklySummaries', label: 'Weekly business summaries', desc: 'Receive a weekly digest of recorded income, expenses, and tasks.' },
          ].map((item) => (
            <label
              key={item.key}
              className="flex items-start justify-between gap-4 py-2.5 border-b border-[#E2E8F0] last:border-b-0 cursor-pointer"
            >
              <div>
                <p className="text-sm font-medium text-[#0F172A]">{item.label}</p>
                <p className="text-xs text-[#64748B]">{item.desc}</p>
              </div>
              <input
                type="checkbox"
                checked={notifPrefs[item.key]}
                onChange={(e) =>
                  setNotifPrefs((prev) => ({ ...prev, [item.key]: e.target.checked }))
                }
                className="mt-1 h-4 w-4 rounded border-[#CBD5E1] text-[#1D7AFC]"
              />
            </label>
          ))}
        </div>

        <div className="flex justify-end">
          <Button type="submit" variant="primary">
            <Save className="w-4 h-4" />
            Save Changes
          </Button>
        </div>
      </form>

      {/* Account Section */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <User className="w-4 h-4 text-[#1D7AFC]" />
          <h2 className="text-base font-semibold text-[#0F172A]">Account</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField id="acc-name" label="Owner Name">
            <input
              id="acc-name"
              type="text"
              value={account.ownerName}
              onChange={(e) => setAccount({ ...account, ownerName: e.target.value })}
              className={inputClass}
            />
          </FormField>
          <FormField id="acc-email" label="Email Address">
            <input
              id="acc-email"
              type="email"
              value={account.email}
              onChange={(e) => setAccount({ ...account, email: e.target.value })}
              className={inputClass}
            />
          </FormField>
        </div>

        <div className="pt-2 border-t border-[#E2E8F0] space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
            <Shield className="w-3.5 h-3.5 text-[#64748B]" />
            <span>Password Management (Demo)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField id="acc-cur-pw" label="Current Password">
              <input
                id="acc-cur-pw"
                type="password"
                placeholder="••••••••"
                value={account.currentPassword}
                onChange={(e) => setAccount({ ...account, currentPassword: e.target.value })}
                className={inputClass}
              />
            </FormField>
            <FormField id="acc-new-pw" label="New Password">
              <input
                id="acc-new-pw"
                type="password"
                placeholder="Min. 6 characters"
                value={account.newPassword}
                onChange={(e) => setAccount({ ...account, newPassword: e.target.value })}
                className={inputClass}
              />
            </FormField>
          </div>
          {passwordMsg && <p className="text-xs text-[#1D7AFC] font-medium">{passwordMsg}</p>}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <Button variant="outline" size="sm" type="button" onClick={handlePasswordDemo}>
              Update Password
            </Button>
            <Button
              variant="ghost"
              size="sm"
              type="button"
              onClick={() => window.location.reload()}
              className="text-[#DC2626] hover:text-[#DC2626]"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out (Return to Landing)
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
