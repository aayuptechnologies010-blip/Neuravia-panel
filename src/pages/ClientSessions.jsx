import React, { useEffect, useState } from 'react';
import {
  Search,
  Plus,
  IndianRupee,
  CheckCircle2,
  Clock,
  AlertCircle,
  Calendar,
  Trash2,
  Eye,
  X,
  CreditCard,
  Copy,
  Check,
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const formatINR = (num) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num || 0);

const STATUS_BADGE = {
  Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Partial: 'bg-amber-50 text-amber-700 border-amber-200',
  Pending: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function ClientSessions() {
  const [enrollments, setEnrollments] = useState([]);
  const [summary, setSummary] = useState({
    totalEnrollments: 0,
    totalRevenue: 0,
    totalPending: 0,
    totalExpected: 0,
    paidCount: 0,
    partialCount: 0,
    pendingCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [selected, setSelected] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showWebhookModal, setShowWebhookModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const [newForm, setNewForm] = useState({
    clientName: '',
    mobile: '',
    email: '',
    planName: '5 Sessions',
    totalSessions: 5,
    totalAmount: '',
    initialPaidAmount: '',
    paymentMode: 'UPI',
  });

  const [installmentForm, setInstallmentForm] = useState({
    amount: '',
    mode: 'UPI',
    note: '',
  });

  const fetchEnrollments = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());

      const res = await fetch(`${API_BASE}/enrollments?${params.toString()}`);
      const json = await res.json();
      if (json.success) {
        setEnrollments(json.data || []);
        if (json.summary) setSummary(json.summary);
      }
    } catch (err) {
      console.error('Failed to fetch enrollments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnrollments();
  }, [statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchEnrollments();
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/enrollments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newForm),
      });
      const json = await res.json();
      if (json.success) {
        setShowAddModal(false);
        setNewForm({
          clientName: '',
          mobile: '',
          email: '',
          planName: '5 Sessions',
          totalSessions: 5,
          totalAmount: '',
          initialPaidAmount: '',
          paymentMode: 'UPI',
        });
        fetchEnrollments();
      }
    } catch (err) {
      console.error('Create error:', err);
    }
  };

  const handleUpdateSessions = async (updatedSessions) => {
    if (!selected) return;
    try {
      const res = await fetch(`${API_BASE}/enrollments/${selected._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessions: updatedSessions }),
      });
      const json = await res.json();
      if (json.success) {
        setSelected(json.data);
        fetchEnrollments();
      }
    } catch (err) {
      console.error('Update session error:', err);
    }
  };

  const handleAddInstallment = async (e) => {
    e.preventDefault();
    if (!selected || !installmentForm.amount) return;
    try {
      const res = await fetch(`${API_BASE}/enrollments/${selected._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ addPayment: installmentForm }),
      });
      const json = await res.json();
      if (json.success) {
        setSelected(json.data);
        setInstallmentForm({ amount: '', mode: 'UPI', note: '' });
        fetchEnrollments();
      }
    } catch (err) {
      console.error('Add installment error:', err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this client enrollment?')) return;
    try {
      const res = await fetch(`${API_BASE}/enrollments/${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (json.success) {
        if (selected?._id === id) setSelected(null);
        fetchEnrollments();
      }
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const appsScriptCode = `function onFormSubmit(e) {
  var itemResponses = e.response.getItemResponses();
  var data = {};
  for (var i = 0; i < itemResponses.length; i++) {
    var title = itemResponses[i].getItem().getTitle().toLowerCase();
    var val = itemResponses[i].getResponse();
    if (title.includes('name')) data.clientName = val;
    else if (title.includes('mobile') || title.includes('phone')) data.mobile = val;
    else if (title.includes('email')) data.email = val;
    else if (title.includes('plan') || title.includes('session')) data.planName = val;
    else if (title.includes('total')) data.totalAmount = Number(val);
    else if (title.includes('paid') || title.includes('amount')) data.paidAmount = Number(val);
    else if (title.includes('mode') || title.includes('upi')) data.paymentMode = val;
  }
  UrlFetchApp.fetch('${API_BASE}/enrollments/webhook', {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(data)
  });
}`;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Client Sessions & Payments</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track multi-session plans (1, 5, 6, 10, 16, 25), installment payments & Google Form sync.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowWebhookModal(true)}
            className="px-4 py-2 text-sm font-medium text-teal-700 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 transition"
          >
            Google Form Sync Code
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-teal-600 rounded-lg hover:bg-teal-700 transition"
          >
            <Plus className="w-4 h-4" />
            Add Enrollment
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-sm">
            <span>Total Revenue Collected</span>
            <IndianRupee className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-emerald-700 mt-2">{formatINR(summary.totalRevenue)}</p>
          <p className="text-xs text-slate-400 mt-1">Expected: {formatINR(summary.totalExpected)}</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-sm">
            <span>Pending Balance</span>
            <AlertCircle className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-2xl font-bold text-rose-600 mt-2">{formatINR(summary.totalPending)}</p>
          <p className="text-xs text-slate-400 mt-1">
            {summary.partialCount} Partial · {summary.pendingCount} Pending
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-sm">
            <span>Total Enrollments</span>
            <Calendar className="w-4 h-4 text-teal-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{summary.totalEnrollments}</p>
          <p className="text-xs text-slate-400 mt-1">{summary.paidCount} Fully Paid</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-sm">
            <span>Filter by Status</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="flex flex-wrap gap-1.5 mt-3">
            {['All', 'Paid', 'Partial', 'Pending'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md border transition ${
                  statusFilter === st
                    ? 'bg-teal-600 text-white border-teal-600'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Search */}
      <form onSubmit={handleSearchSubmit} className="flex gap-2">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by client name, mobile, email or plan..."
            className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 text-sm font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800"
        >
          Search
        </button>
      </form>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">Client</th>
                <th className="py-3.5 px-4">Plan</th>
                <th className="py-3.5 px-4">Sessions</th>
                <th className="py-3.5 px-4">Paid / Total</th>
                <th className="py-3.5 px-4">Remaining</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Source</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-slate-400">
                    Loading enrollments...
                  </td>
                </tr>
              ) : enrollments.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-slate-400">
                    No enrollments found.
                  </td>
                </tr>
              ) : (
                enrollments.map((item) => {
                  const completed = (item.sessions || []).filter((s) => s.status === 'Completed').length;
                  return (
                    <tr key={item._id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900">{item.clientName}</div>
                        <div className="text-xs text-slate-500">{item.mobile}</div>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-700">{item.planName}</td>
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-teal-700">{completed}</span>
                        <span className="text-slate-400"> / {item.totalSessions}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-emerald-700">{formatINR(item.paidAmount)}</span>
                        <span className="text-slate-400"> / {formatINR(item.totalAmount)}</span>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-rose-600">
                        {formatINR(item.remainingAmount)}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex px-2.5 py-0.5 text-xs font-semibold rounded-full border ${
                            STATUS_BADGE[item.paymentStatus] || STATUS_BADGE.Pending
                          }`}
                        >
                          {item.paymentStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-500">{item.source}</td>
                      <td className="py-3.5 px-4 text-right space-x-2">
                        <button
                          onClick={() => setSelected(item)}
                          className="p-1.5 text-teal-600 hover:bg-teal-50 rounded-md"
                          title="View & Manage Sessions"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(item._id)}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-md"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal: Sessions & Installments */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {selected.clientName} — {selected.planName}
                </h2>
                <p className="text-sm text-slate-500">
                  {selected.mobile} {selected.email ? `· ${selected.email}` : ''}
                </p>
              </div>
              <button onClick={() => setSelected(null)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Payment Summary */}
            <div className="grid grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <p className="text-xs text-slate-500">Final Plan Amount</p>
                <p className="text-lg font-bold text-slate-900">{formatINR(selected.totalAmount)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Paid So Far</p>
                <p className="text-lg font-bold text-emerald-700">{formatINR(selected.paidAmount)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Remaining Balance</p>
                <p className="text-lg font-bold text-rose-600">{formatINR(selected.remainingAmount)}</p>
              </div>
            </div>

            {/* Add Installment */}
            <form onSubmit={handleAddInstallment} className="flex flex-wrap items-end gap-3 bg-teal-50/50 p-4 rounded-xl border border-teal-100">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Add Installment (₹)</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={installmentForm.amount}
                  onChange={(e) => setInstallmentForm({ ...installmentForm, amount: e.target.value })}
                  className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg w-36 bg-white"
                  placeholder="e.g. 1500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Mode</label>
                <select
                  value={installmentForm.mode}
                  onChange={(e) => setInstallmentForm({ ...installmentForm, mode: e.target.value })}
                  className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  <option value="UPI">UPI</option>
                  <option value="Card">Card</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cash">Cash</option>
                </select>
              </div>
              <div className="flex-1 min-w-[160px]">
                <label className="block text-xs font-medium text-slate-600 mb-1">Note</label>
                <input
                  type="text"
                  value={installmentForm.note}
                  onChange={(e) => setInstallmentForm({ ...installmentForm, note: e.target.value })}
                  className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg bg-white"
                  placeholder="2nd installment..."
                />
              </div>
              <button
                type="submit"
                className="flex items-center gap-1.5 px-4 py-1.5 text-sm font-medium bg-teal-600 text-white rounded-lg hover:bg-teal-700"
              >
                <CreditCard className="w-4 h-4" />
                Record Payment
              </button>
            </form>

            {/* Session-by-Session Schedule */}
            <div>
              <h3 className="text-sm font-bold text-slate-800 mb-3">
                Session Schedule ({selected.totalSessions} Sessions)
              </h3>
              <div className="space-y-2">
                {(selected.sessions || []).map((sess, idx) => (
                  <div
                    key={sess.sessionNumber || idx}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-3 bg-slate-50 rounded-lg border border-slate-200 text-sm"
                  >
                    <div className="sm:col-span-2 font-semibold text-slate-700">
                      Session #{sess.sessionNumber}
                    </div>
                    <input
                      type="date"
                      value={sess.date || ''}
                      onChange={(e) => {
                        const copy = [...selected.sessions];
                        copy[idx] = { ...copy[idx], date: e.target.value };
                        setSelected({ ...selected, sessions: copy });
                      }}
                      className="sm:col-span-3 px-2 py-1 border border-slate-200 rounded bg-white text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Time (e.g. 5:00 PM)"
                      value={sess.time || ''}
                      onChange={(e) => {
                        const copy = [...selected.sessions];
                        copy[idx] = { ...copy[idx], time: e.target.value };
                        setSelected({ ...selected, sessions: copy });
                      }}
                      className="sm:col-span-2 px-2 py-1 border border-slate-200 rounded bg-white text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Therapist Name"
                      value={sess.therapistName || ''}
                      onChange={(e) => {
                        const copy = [...selected.sessions];
                        copy[idx] = { ...copy[idx], therapistName: e.target.value };
                        setSelected({ ...selected, sessions: copy });
                      }}
                      className="sm:col-span-3 px-2 py-1 border border-slate-200 rounded bg-white text-xs"
                    />
                    <select
                      value={sess.status || 'Pending'}
                      onChange={(e) => {
                        const copy = [...selected.sessions];
                        copy[idx] = { ...copy[idx], status: e.target.value };
                        setSelected({ ...selected, sessions: copy });
                      }}
                      className="sm:col-span-2 px-2 py-1 border border-slate-200 rounded bg-white text-xs font-medium"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Scheduled">Scheduled</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex justify-end">
                <button
                  onClick={() => handleUpdateSessions(selected.sessions)}
                  className="flex items-center gap-2 px-5 py-2 text-sm font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Save Session Updates
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Enrollment Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-bold text-slate-900">Add Client Enrollment</h2>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Client Name *</label>
                  <input
                    required
                    value={newForm.clientName}
                    onChange={(e) => setNewForm({ ...newForm, clientName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Mobile *</label>
                  <input
                    required
                    value={newForm.mobile}
                    onChange={(e) => setNewForm({ ...newForm, mobile: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Email</label>
                <input
                  type="email"
                  value={newForm.email}
                  onChange={(e) => setNewForm({ ...newForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Plan Name *</label>
                  <select
                    value={newForm.planName}
                    onChange={(e) => {
                      const val = e.target.value;
                      const num = parseInt(val, 10) || 1;
                      setNewForm({ ...newForm, planName: val, totalSessions: num });
                    }}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  >
                    <option value="1 Session">1 Session</option>
                    <option value="5 Sessions">5 Sessions</option>
                    <option value="6 Sessions">6 Sessions</option>
                    <option value="10 Sessions">10 Sessions</option>
                    <option value="16 Sessions">16 Sessions</option>
                    <option value="25 Sessions">25 Sessions</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Total Plan Amount (₹) *</label>
                  <input
                    type="number"
                    required
                    value={newForm.totalAmount}
                    onChange={(e) => setNewForm({ ...newForm, totalAmount: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Initial Paid Amount (₹)</label>
                  <input
                    type="number"
                    value={newForm.initialPaidAmount}
                    onChange={(e) => setNewForm({ ...newForm, initialPaidAmount: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Payment Mode</label>
                  <select
                    value={newForm.paymentMode}
                    onChange={(e) => setNewForm({ ...newForm, paymentMode: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  >
                    <option value="UPI">UPI</option>
                    <option value="Card">Card</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Cash">Cash</option>
                  </select>
                </div>
              </div>
              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700">
                  Save Enrollment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Google Form Webhook Code Modal */}
      {showWebhookModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-bold text-slate-900">Google Form → Admin Panel Auto-Sync</h2>
              <button onClick={() => setShowWebhookModal(false)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-600">
              1. Apne Google Form ki linked <b>Google Sheet</b> kholo → <b>Extensions → Apps Script</b> me jao.
              <br />
              2. Niche diya code paste karo, Save karo, aur <b>Triggers (Clock icon) → Add Trigger → From spreadsheet → On form submit</b> set kar do.
            </p>
            <div className="relative">
              <pre className="bg-slate-900 text-slate-100 p-4 rounded-xl text-xs overflow-x-auto max-h-64">
                {appsScriptCode}
              </pre>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(appsScriptCode);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 bg-white/10 hover:bg-white/20 text-white text-xs rounded-md"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
