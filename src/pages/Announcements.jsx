import React, { useState, useEffect } from 'react';
import api from '../api/client';
import toast from 'react-hot-toast';
import { 
  MdCampaign, 
  MdSend, 
  MdNotificationsActive, 
  MdPerson, 
  MdPsychology, 
  MdGroups,
  MdCheckCircle
} from 'react-icons/md';

export default function Announcements() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [type, setType] = useState('offer');
  const [sending, setSending] = useState(false);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  // Recipient Target: 'all' | 'single_customer' | 'single_therapist'
  const [recipientTarget, setRecipientTarget] = useState('all');
  const [customers, setCustomers] = useState([]);
  const [therapists, setTherapists] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [selectedTherapistId, setSelectedTherapistId] = useState('');

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      const res = await api.get('/customer/notifications');
      if (res.data?.success) {
        setHistory(res.data.data || []);
      }
    } catch (err) {
      toast.error('Failed to load announcements');
    } finally {
      setLoading(false);
    }
  };

  const fetchRecipients = async () => {
    try {
      const [custRes, therRes] = await Promise.all([
        api.get('/customer/admin/customers').catch(() => ({ data: { data: [] } })),
        api.get('/therapists').catch(() => ({ data: { data: [] } }))
      ]);
      if (custRes.data?.data) {
        setCustomers(custRes.data.data);
      }
      if (therRes.data?.data) {
        setTherapists(therRes.data.data);
      }
    } catch (e) {
      console.error('Recipients load error:', e);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
    fetchRecipients();
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      toast.error('Title and message are required');
      return;
    }

    if (recipientTarget === 'single_customer' && !selectedCustomerId) {
      toast.error('Please select a customer');
      return;
    }

    if (recipientTarget === 'single_therapist' && !selectedTherapistId) {
      toast.error('Please select a therapist');
      return;
    }

    try {
      setSending(true);
      const res = await api.post('/customer/notifications/broadcast', {
        title: title.trim(),
        body: body.trim(),
        type,
        recipientTarget,
        targetCustomerId: selectedCustomerId || undefined,
        targetTherapistId: selectedTherapistId || undefined
      });

      if (res.data?.success) {
        let successMsg = 'Broadcast sent to all users!';
        if (recipientTarget === 'single_customer') {
          const cust = customers.find(c => c._id === selectedCustomerId);
          successMsg = `Notification sent to Customer: ${cust?.name || 'Selected Customer'}`;
        } else if (recipientTarget === 'single_therapist') {
          const ther = therapists.find(t => t._id === selectedTherapistId);
          successMsg = `Notification sent to Therapist: ${ther?.name || 'Selected Therapist'}`;
        }

        toast.success(successMsg);
        setTitle('');
        setBody('');
        fetchAnnouncements();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send notification');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#083058] flex items-center gap-2">
          <MdCampaign className="text-teal-600 text-3xl" />
          Notifications &amp; Announcements Center
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Send instant targeted notifications or global broadcasts to all users, specific customers, or specific therapists.
        </p>
      </div>

      {/* Broadcast Form */}
      <form onSubmit={handleSend} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
        <h2 className="text-base font-bold text-slate-800">Compose New Notification</h2>

        {/* 1. Recipient Target Selector */}
        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Select Recipient Target *</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setRecipientTarget('all')}
              className={`flex items-center justify-center gap-2.5 p-3.5 rounded-xl border text-sm font-semibold transition-all ${
                recipientTarget === 'all'
                  ? 'border-[#00839a] bg-teal-50 text-[#00839a] shadow-sm'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <MdGroups size={20} />
              <span>Everyone (All App Users)</span>
            </button>

            <button
              type="button"
              onClick={() => setRecipientTarget('single_customer')}
              className={`flex items-center justify-center gap-2.5 p-3.5 rounded-xl border text-sm font-semibold transition-all ${
                recipientTarget === 'single_customer'
                  ? 'border-[#083058] bg-slate-100 text-[#083058] shadow-sm'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <MdPerson size={20} />
              <span>Specific Customer</span>
            </button>

            <button
              type="button"
              onClick={() => setRecipientTarget('single_therapist')}
              className={`flex items-center justify-center gap-2.5 p-3.5 rounded-xl border text-sm font-semibold transition-all ${
                recipientTarget === 'single_therapist'
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-sm'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <MdPsychology size={20} />
              <span>Specific Therapist</span>
            </button>
          </div>
        </div>

        {/* Dynamic Dropdown when Single Customer Selected */}
        {recipientTarget === 'single_customer' && (
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
            <label className="block text-xs font-bold text-slate-700 uppercase">
              Select Customer ({customers.length} available) *
            </label>
            <select
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-[#083058] bg-white font-medium"
            >
              <option value="">-- Choose Customer --</option>
              {customers.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name || 'Unnamed Client'} • {c.phone || c.email || 'No phone'}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Dynamic Dropdown when Single Therapist Selected */}
        {recipientTarget === 'single_therapist' && (
          <div className="p-4 bg-indigo-50/50 border border-indigo-200 rounded-xl space-y-2">
            <label className="block text-xs font-bold text-indigo-900 uppercase">
              Select Therapist ({therapists.length} available) *
            </label>
            <select
              value={selectedTherapistId}
              onChange={(e) => setSelectedTherapistId(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 text-sm border border-indigo-300 rounded-xl focus:outline-none focus:border-indigo-600 bg-white font-medium"
            >
              <option value="">-- Choose Therapist --</option>
              {therapists.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name} ({t.title || t.specialization}) • {t.email || 'care@neuravia.in'}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Title and Category */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Notification Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="e.g. Special Session Offer, Schedule Update, Welcome!"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#00839a]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Category / Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#00839a] bg-white font-medium"
            >
              <option value="offer">Offer / Promotional</option>
              <option value="plan">Plan / Package Update</option>
              <option value="therapist">Therapist / Clinical Notice</option>
              <option value="wallet">Wallet &amp; Payment</option>
              <option value="history">Session / Booking Alert</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Message Body *</label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            required
            rows={3}
            placeholder="Type your notification message here..."
            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#00839a]"
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={sending}
            className="flex items-center gap-2 px-6 py-2.5 bg-[#083058] text-white rounded-xl text-sm font-bold hover:bg-[#0c4a6e] disabled:opacity-50 transition-all shadow-sm"
          >
            <MdSend size={16} />
            {sending ? 'Sending...' : (
              recipientTarget === 'all'
                ? 'Broadcast to Everyone'
                : recipientTarget === 'single_therapist'
                ? 'Send to Selected Therapist'
                : 'Send to Selected Customer'
            )}
          </button>
        </div>
      </form>

      {/* Sent Notifications History */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 font-bold text-slate-800 text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MdNotificationsActive className="text-teal-600 text-lg" />
            Sent Notifications History ({history.length})
          </div>
          <button
            onClick={fetchAnnouncements}
            className="text-xs text-teal-600 font-bold hover:underline"
          >
            Refresh
          </button>
        </div>
        {loading ? (
          <div className="p-8 text-center text-slate-400 text-sm">Loading notifications...</div>
        ) : history.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm">No announcements sent yet.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {history.map((item) => (
              <div key={item._id} className="p-4 flex items-start justify-between gap-4 hover:bg-slate-50 transition-all">
                <div className="space-y-1">
                  <div className="font-semibold text-slate-800 text-sm flex items-center gap-2">
                    {item.title}
                    {item.recipientRole === 'therapist' && (
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-50 text-indigo-700 rounded-md">
                        Therapist Only
                      </span>
                    )}
                    {item.recipientRole === 'customer' && (
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-slate-100 text-slate-700 rounded-md">
                        Customer Only
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-600">{item.body}</div>
                  <div className="text-[11px] text-slate-400">
                    {new Date(item.createdAt).toLocaleString()}
                  </div>
                </div>
                <span className="px-2.5 py-0.5 text-[11px] font-bold bg-teal-50 text-teal-700 rounded-full uppercase shrink-0">
                  {item.type}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
