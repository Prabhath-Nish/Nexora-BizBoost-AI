import React, { useState } from 'react';
import { Bell, CheckCheck, ArrowRight, Save } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { FormField, inputClass } from '../components/ui/FormField';

export function NotificationsPage({ notifications, onMarkAllRead, onToggleRead, onNavigate }) {
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-4 max-w-3xl">
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
          <Bell className="w-4 h-4 text-[#172554]" />
          <span>{unreadCount} unread</span>
        </div>
        <Button variant="outline" size="sm" onClick={onMarkAllRead} disabled={unreadCount === 0}>
          <CheckCheck className="w-4 h-4" />
          Mark All Read
        </Button>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-xs divide-y divide-[#E2E8F0]">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              n.read ? 'bg-white' : 'bg-blue-50/35'
            }`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {!n.read && <span className="w-2 h-2 rounded-full bg-[#2563EB]" />}
                <StatusBadge label={n.severity} />
                <span className="text-xs text-[#94A3B8]">{n.timestamp}</span>
              </div>
              <p className="text-sm font-semibold text-[#0F172A] mt-1">{n.title}</p>
              <p className="text-xs text-[#64748B] mt-0.5">{n.message}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button variant="ghost" size="sm" onClick={() => onToggleRead(n.id)}>
                {n.read ? 'Unread' : 'Read'}
              </Button>
              <Button variant="outline" size="sm" onClick={() => onNavigate(n.targetPage)}>
                Open <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SettingsPage({ business, onSaveBusiness }) {
  const [form, setForm] = useState(business);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveBusiness(form);
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-5">
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-xs space-y-4">
        <h2 className="text-base font-semibold text-[#0F172A]">Your Business</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField id="set-name" label="Business Name" required>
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

        <FormField id="set-loc" label="Location">
          <input
            id="set-loc"
            type="text"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className={inputClass}
          />
        </FormField>

        <div className="grid grid-cols-2 gap-4">
          <FormField id="set-lang" label="Language">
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
              <option value="LKR">LKR</option>
              <option value="USD">USD</option>
            </select>
          </FormField>
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" variant="primary">
          <Save className="w-4 h-4" />
          Save Changes
        </Button>
      </div>
    </form>
  );
}
