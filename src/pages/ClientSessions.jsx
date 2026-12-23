import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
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
  Printer,
  ExternalLink,
  Edit2,
  ChevronDown,
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const GOOGLE_SHEETS = [
  { label: 'Main Google Sheet', url: 'https://docs.google.com/spreadsheets/d/1pZs4e3pT2zd594yFkCH15i2sqrXutdco572y9r6o0sw/edit?usp=sharing' },
  { label: '1st Session Form', url: 'https://docs.google.com/forms/d/e/1FAIpQLSfWq4Dunoe75bsGcNQGCU-WSCN6HryxtITLsKC-EAwfEaqiOA/viewform?usp=dialog' },
  { label: '5th Session Form', url: 'https://docs.google.com/forms/d/e/1FAIpQLSfBhvrX83JC5qbTd8vMxnbcke4XcEotsEa7b3KPRqbpBAFaPA/viewform?usp=dialog' },
  { label: '10th Session Form', url: 'https://docs.google.com/forms/d/e/1FAIpQLSfDm5Q0Zm12Tug4NVNp0LW2bE1Y021_ZGUPpJfziB7v-Wzauw/viewform' },
  { label: '16th Session Form', url: 'https://docs.google.com/forms/d/e/1FAIpQLScKIFal0naJcw1Ff_EY5YbST16Wzsci9zmi-hh1UuadvIZSTA/viewform?usp=dialog' },
  { label: '24th Session Form', url: 'https://docs.google.com/forms/d/e/1FAIpQLSeCwwXHa6x5rsQgsqI2GdYW1U3TnX_sbEevHkaOxlZaaqglkQ/viewform' },
];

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

const PLAN_FILTERS = [
  { label: 'All Plans', value: 'All' },
  { label: '1st Session', value: '1' },
  { label: '5th Session', value: '5' },
  { label: '10th Session', value: '10' },
  { label: '16th Session', value: '16' },
  { label: '25th Session', value: '25' },
];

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
  const [therapists, setTherapists] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [planFilter, setPlanFilter] = useState('All');

  const [selected, setSelected] = useState(null);
  const [scheduleItem, setScheduleItem] = useState(null);
  const [editItem, setEditItem] = useState(null);
  const [showSheetsMenu, setShowSheetsMenu] = useState(false);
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
      if (planFilter !== 'All') params.set('sessions', planFilter);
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
  }, [statusFilter, planFilter]);

  useEffect(() => {
    fetch(`${API_BASE}/therapists`)
      .then((r) => r.json())
      .then((json) => {
        const list = Array.isArray(json)
          ? json
          : Array.isArray(json.data)
          ? json.data
          : Array.isArray(json.therapists)
          ? json.therapists
          : [];
        setTherapists(list);
      })
      .catch(() => {});
  }, []);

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

  const handleUpdateSessions = async (targetItem, updatedSessions) => {
    if (!targetItem) return;
    try {
      const res = await fetch(`${API_BASE}/enrollments/${targetItem._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessions: updatedSessions }),
      });
      const json = await res.json();
      if (json.success) {
        setScheduleItem(null);
        setSelected(null);
        toast.success('Session schedule saved & email sent!');
        fetchEnrollments();
      } else {
        toast.error(json.message || 'Failed to update sessions');
      }
    } catch (err) {
      toast.error('Error saving session updates');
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

  const handleDeduplicate = async () => {
    try {
      const res = await fetch(`${API_BASE}/enrollments/deduplicate`, { method: 'POST' });
      const json = await res.json();
      if (json.success) {
        fetchEnrollments();
      }
    } catch (err) {
      console.error('Deduplicate error:', err);
    }
  };

  const handlePrintInvoice = (item) => {
    const invNo = `INV-${String(item._id || '').slice(-6).toUpperCase()}`;
    const today = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
    const win = window.open('', '_blank', 'width=850,height=950');
    if (!win) return;
    win.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${item.clientName} - Invoice ${invNo}</title>
          <style>
            body { font-family: Arial, sans-serif; color: #092b49; padding: 40px; max-width: 760px; margin: auto; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #008c91; padding-bottom: 16px; }
            .brand h1 { margin: 0; font-size: 28px; color: #005b83; }
            .brand p { margin: 4px 0 0; font-size: 12px; color: #555; }
            .inv-title { text-align: right; }
            .inv-title h2 { margin: 0; font-size: 24px; color: #008c91; }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 28px; }
            .box h3 { margin: 0 0 10px; font-size: 14px; text-transform: uppercase; color: #008c91; border-left: 4px solid #54b900; padding-left: 8px; }
            .box p { margin: 5px 0; font-size: 13px; }
            table { width: 100%; border-collapse: collapse; margin-top: 28px; font-size: 13px; }
            th { background: #006d77; color: #fff; padding: 12px; text-align: left; }
            td { padding: 12px; border-bottom: 1px solid #d9ecec; }
            .totals { margin-top: 24px; text-align: right; font-size: 15px; }
            .totals .grand { font-size: 24px; font-weight: bold; color: #007e78; margin-top: 6px; }
            .footer { margin-top: 48px; padding-top: 16px; border-top: 1px solid #ccc; font-size: 12px; color: #666; display: flex; justify-content: space-between; }
            @media print { body { padding: 16px; } }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="brand">
              <h1>Neuravia</h1>
              <p>Mental Health Organisation · Where Minds Find Peace.</p>
            </div>
            <div class="inv-title">
              <h2>OFFICIAL INVOICE</h2>
              <p style="font-size:12px;margin:4px 0 0;">${invNo} · ${today}</p>
            </div>
          </div>
          <div class="grid">
            <div class="box">
              <h3>Billed To</h3>
              <p><strong>${item.clientName}</strong></p>
              <p>Mobile: ${item.mobile}</p>
              ${item.email ? `<p>Email: ${item.email}</p>` : ''}
              ${item.gender || item.age ? `<p>Gender: ${item.gender || '-'} | Age: ${item.age || '-'}</p>` : ''}
            </div>
            <div class="box">
              <h3>Payment Summary</h3>
              <p>Status: <strong>${item.paymentStatus}</strong></p>
              <p>Paid Amount: <strong>${formatINR(item.paidAmount)}</strong></p>
              <p>Remaining Balance: <strong>${formatINR(item.remainingAmount)}</strong></p>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Category</th>
                <th>Session Plan</th>
                <th style="text-align:right;">Total Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>1</td>
                <td>${item.category || 'Counselling'}${item.otherCategory ? ` (${item.otherCategory})` : ''}</td>
                <td>${item.planName} (${item.totalSessions} Session${item.totalSessions > 1 ? 's' : ''})</td>
                <td style="text-align:right;font-weight:bold;">${formatINR(item.totalAmount)}</td>
              </tr>
            </tbody>
          </table>
          <div class="totals">
            <div>Paid: ${formatINR(item.paidAmount)} · Remaining: ${formatINR(item.remainingAmount)}</div>
            <div class="grand">Total: ${formatINR(item.totalAmount)}</div>
          </div>
          <div class="footer">
            <div>Website: www.theneuravia.com · Email: neuravia.support@gmail.com</div>
            <div>Phone: +91 89573 82813</div>
          </div>
          <script>window.onload = function() { window.print(); }</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  const appsScriptCode = `function mapFields(title, val, data) {
  var t = String(title).toLowerCase();
  var v = String(val || '').trim();
  if (!v) return;

  if (t.includes('full name') || t === 'name') data.clientName = v;
  else if (t.includes('mobile') || t.includes('phone')) data.mobile = v;
  else if (t.includes('email')) data.email = v;
  else if (t === 'age') data.age = v;
  else if (t === 'gender') data.gender = v;
  else if (t.includes('category selection')) data.category = v;
  else if (t.includes('if other')) data.otherCategory = v;
  else if (t.includes('timestamp')) data.submittedAt = v;
  else if (t.includes('session selection') || t.includes('plan')) data.planName = v;
  else if (t.includes('scan and pay') || t.includes('fee')) {
    var num = Number(v.replace(/[^0-9.]/g, ''));
    if (num > 0) {
      data.paidAmount = num;
      data.totalAmount = num;
    } else if (/paid|done|yes|pay/i.test(v)) {
      data.paidAmount = 699;
      data.totalAmount = 699;
    }
  } else if (t.includes('screenshot')) {
    data.paymentScreenshot = v;
    data.note = 'Screenshot: ' + v;
  }
}

function onFormSubmit(e) {
  var data = { paymentMode: 'UPI' };
  if (e && e.namedValues) {
    var nv = e.namedValues;
    for (var key in nv) {
      var val = nv[key] && nv[key][0] ? nv[key][0] : '';
      mapFields(key, val, data);
    }
  } else if (e && e.response) {
    var itemResponses = e.response.getItemResponses();
    for (var i = 0; i < itemResponses.length; i++) {
      mapFields(itemResponses[i].getItem().getTitle(), itemResponses[i].getResponse(), data);
    }
  }
  if (data.clientName && data.mobile) {
    UrlFetchApp.fetch('${API_BASE}/enrollments/webhook', {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify(data)
    });
  }
}`;

  return (
    <div className="p-6 max-w-full mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Client Sessions & Payments</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track 1st, 5th, 10th, 16th & 25th session plans, Google Sheet data, therapists & invoices.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowSheetsMenu((prev) => !prev)}
              className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition"
            >
              <ExternalLink className="w-4 h-4" />
              Google Sheets
              <ChevronDown className="w-4 h-4" />
            </button>
            {showSheetsMenu && (
              <div className="absolute right-0 mt-1.5 w-52 bg-white border border-slate-200 rounded-xl shadow-lg z-30 py-1">
                {GOOGLE_SHEETS.map((s) => (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setShowSheetsMenu(false)}
                    className="flex items-center justify-between px-4 py-2 text-xs font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
                  >
                    <span>{s.label}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ))}
              </div>
            )}
          </div>
          <button
            onClick={handleDeduplicate}
            className="px-4 py-2 text-sm font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 transition"
          >
            Fix Duplicate Amounts
          </button>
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
            <span>Payment Status</span>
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

      {/* Plan Filters + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {PLAN_FILTERS.map((pf) => (
            <button
              key={pf.value}
              onClick={() => setPlanFilter(pf.value)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition ${
                planFilter === pf.value
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {pf.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, mobile, email..."
              className="w-full pl-9 pr-4 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-1.5 text-sm font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800"
          >
            Search
          </button>
        </form>
      </div>

      {/* Single-Line Horizontal Scroll Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200 text-xs uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Sr. No.</th>
                <th className="py-3.5 px-4">Timestamp</th>
                <th className="py-3.5 px-4">Full Name</th>
                <th className="py-3.5 px-4">Mobile</th>
                <th className="py-3.5 px-4">Email</th>
                <th className="py-3.5 px-4">Age</th>
                <th className="py-3.5 px-4">Gender</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Plan</th>
                <th className="py-3.5 px-4">Sessions</th>
                <th className="py-3.5 px-4">Therapist</th>
                <th className="py-3.5 px-4">Paid / Total</th>
                <th className="py-3.5 px-4">Remaining</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Screenshot</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="15" className="py-8 text-center text-slate-400">
                    Loading enrollments...
                  </td>
                </tr>
              ) : enrollments.length === 0 ? (
                <tr>
                  <td colSpan="15" className="py-8 text-center text-slate-400">
                    No enrollments found.
                  </td>
                </tr>
              ) : (
                enrollments.map((item, idx) => {
                  const completed = (item.sessions || []).filter((s) => s.status === 'Completed').length;
                  const therapistList = Array.from(
                    new Set((item.sessions || []).map((s) => s.therapistName).filter(Boolean))
                  ).join(', ');
                  return (
                    <tr key={item._id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-semibold text-slate-500">{idx + 1}</td>
                      <td className="py-3 px-4 text-xs text-slate-500">
                        {item.submittedAt || new Date(item.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-900">{item.clientName}</td>
                      <td className="py-3 px-4 text-slate-700">{item.mobile}</td>
                      <td className="py-3 px-4 text-xs text-slate-500">{item.email || '-'}</td>
                      <td className="py-3 px-4 text-slate-600">{item.age || '-'}</td>
                      <td className="py-3 px-4 text-slate-600">{item.gender || '-'}</td>
                      <td className="py-3 px-4 text-slate-700">
                        {item.category || '-'}
                        {item.otherCategory ? ` (${item.otherCategory})` : ''}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-800">{item.planName}</td>
                      <td className="py-3 px-4">
                        <span className="font-semibold text-teal-700">{completed}</span>
                        <span className="text-slate-400"> / {item.totalSessions}</span>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700">
                        {therapistList || <span className="text-slate-400">Unassigned</span>}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-semibold text-emerald-700">{formatINR(item.paidAmount)}</span>
                        <span className="text-slate-400"> / {formatINR(item.totalAmount)}</span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-rose-600">
                        {formatINR(item.remainingAmount)}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex px-2.5 py-0.5 text-xs font-semibold rounded-full border ${
                            STATUS_BADGE[item.paymentStatus] || STATUS_BADGE.Pending
                          }`}
                        >
                          {item.paymentStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs">
                        {item.paymentScreenshot ? (
                          <a
                            href={item.paymentScreenshot}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-teal-600 hover:underline font-medium"
                          >
                            View Proof
                          </a>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right space-x-1">
                        <button
                          onClick={() => setSelected(item)}
                          className="p-1.5 text-teal-600 hover:bg-teal-50 rounded-md"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setScheduleItem(item)}
                          className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-md"
                          title="Schedule Session"
                        >
                          <Calendar className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setEditItem({ ...item })}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md"
                          title="Edit Details & Prices"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handlePrintInvoice(item)}
                          className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-md"
                          title="Print Invoice"
                        >
                          <Printer className="w-4 h-4" />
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
                  {selected.category ? ` · ${selected.category}` : ''}
                </p>
              </div>
              <button onClick={() => setSelected(null)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Payment Summary */}
            <div className="grid grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <p className="text-xs text-slate-500">Final Plan Amount (₹)</p>
                <div className="flex items-center gap-2 mt-1">
                  <input
                    type="number"
                    value={selected.totalAmount ?? ''}
                    onChange={(e) =>
                      setSelected({
                        ...selected,
                        totalAmount: e.target.value === '' ? '' : Number(e.target.value),
                      })
                    }
                    className="w-28 px-2 py-1 text-sm font-bold text-slate-900 border border-slate-300 rounded bg-white"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await fetch(`${API_BASE}/enrollments/${selected._id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ totalAmount: Number(selected.totalAmount) || 0 }),
                      });
                      const json = await res.json();
                      if (json.success) {
                        setSelected(json.data);
                        fetchEnrollments();
                      }
                    }}
                    className="px-2.5 py-1 text-xs font-medium bg-slate-900 text-white rounded hover:bg-slate-800"
                  >
                    Save
                  </button>
                </div>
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
                Session Schedule ({selected.totalSessions} Session{selected.totalSessions > 1 ? 's' : ''})
              </h3>
              <div className="space-y-2">
                {(selected.sessions || []).slice(0, selected.totalSessions).map((sess, idx) => (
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
                      list="therapist-options"
                      placeholder="Select / Type Therapist"
                      value={sess.therapistName || ''}
                      onChange={(e) => {
                        const copy = [...selected.sessions];
                        copy[idx] = { ...copy[idx], therapistName: e.target.value };
                        setSelected({ ...selected, sessions: copy });
                      }}
                      className="sm:col-span-3 px-2 py-1 border border-slate-200 rounded bg-white text-xs"
                    />
                    <datalist id="therapist-options">
                      {therapists.map((t) => (
                        <option key={t._id} value={t.name} />
                      ))}
                    </datalist>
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
                    <input
                      type="url"
                      placeholder="Google Meet Link (https://meet.google.com/...)"
                      value={sess.meetLink || ''}
                      onChange={(e) => {
                        const copy = [...selected.sessions];
                        copy[idx] = { ...copy[idx], meetLink: e.target.value };
                        setSelected({ ...selected, sessions: copy });
                      }}
                      className="sm:col-span-12 px-2.5 py-1.5 border border-slate-200 rounded bg-white text-xs"
                    />
                  </div>
                ))}
              </div>
              <div className="mt-4 flex justify-end">
                <button
                  onClick={() => handleUpdateSessions(selected, selected.sessions)}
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

      {/* Schedule-Only Modal */}
      {scheduleItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Schedule Sessions — {scheduleItem.clientName}
                </h2>
                <p className="text-sm text-slate-500">
                  {scheduleItem.planName} ({scheduleItem.totalSessions} Session{scheduleItem.totalSessions > 1 ? 's' : ''})
                </p>
              </div>
              <button onClick={() => setScheduleItem(null)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              {(scheduleItem.sessions || []).slice(0, scheduleItem.totalSessions).map((sess, idx) => (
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
                      const copy = [...scheduleItem.sessions];
                      copy[idx] = { ...copy[idx], date: e.target.value };
                      setScheduleItem({ ...scheduleItem, sessions: copy });
                    }}
                    className="sm:col-span-3 px-2 py-1 border border-slate-200 rounded bg-white text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Time (e.g. 5:00 PM)"
                    value={sess.time || ''}
                    onChange={(e) => {
                      const copy = [...scheduleItem.sessions];
                      copy[idx] = { ...copy[idx], time: e.target.value };
                      setScheduleItem({ ...scheduleItem, sessions: copy });
                    }}
                    className="sm:col-span-2 px-2 py-1 border border-slate-200 rounded bg-white text-xs"
                  />
                  <select
                    value={sess.therapistName || ''}
                    onChange={(e) => {
                      const copy = [...scheduleItem.sessions];
                      copy[idx] = { ...copy[idx], therapistName: e.target.value };
                      setScheduleItem({ ...scheduleItem, sessions: copy });
                    }}
                    className="sm:col-span-3 px-2 py-1 border border-slate-200 rounded bg-white text-xs"
                  >
                    <option value="">Select Therapist</option>
                    {therapists.map((t) => (
                      <option key={t._id || t.name} value={t.name}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={sess.status || 'Pending'}
                    onChange={(e) => {
                      const copy = [...scheduleItem.sessions];
                      copy[idx] = { ...copy[idx], status: e.target.value };
                      setScheduleItem({ ...scheduleItem, sessions: copy });
                    }}
                    className="sm:col-span-2 px-2 py-1 border border-slate-200 rounded bg-white text-xs font-medium"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Scheduled">Scheduled</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                  <input
                    type="url"
                    placeholder="Google Meet Link (https://meet.google.com/...)"
                    value={sess.meetLink || ''}
                    onChange={(e) => {
                      const copy = [...scheduleItem.sessions];
                      copy[idx] = { ...copy[idx], meetLink: e.target.value };
                      setScheduleItem({ ...scheduleItem, sessions: copy });
                    }}
                    className="sm:col-span-12 px-2.5 py-1.5 border border-slate-200 rounded bg-white text-xs"
                  />
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setScheduleItem(null)}
                className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={() => handleUpdateSessions(scheduleItem, scheduleItem.sessions)}
                className="flex items-center gap-2 px-5 py-2 text-sm font-medium bg-teal-600 text-white rounded-lg hover:bg-teal-700"
              >
                <CheckCircle2 className="w-4 h-4" />
                Save Session Updates
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Enrollment & Prices Modal */}
      {editItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-bold text-slate-900">Edit Client & Prices</h2>
              <button onClick={() => setEditItem(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const res = await fetch(`${API_BASE}/enrollments/${editItem._id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      clientName: editItem.clientName,
                      mobile: editItem.mobile,
                      email: editItem.email,
                      planName: editItem.planName,
                      totalAmount: Number(editItem.totalAmount) || 0,
                      paidAmount: Number(editItem.paidAmount) || 0,
                    }),
                  });
                  const json = await res.json();
                  if (json.success) {
                    toast.success('Updated successfully!');
                    setEditItem(null);
                    fetchEnrollments();
                  } else {
                    toast.error(json.message || 'Failed to update');
                  }
                } catch {
                  toast.error('Error updating enrollment');
                }
              }}
              className="space-y-3 text-sm"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Client Name</label>
                  <input
                    required
                    value={editItem.clientName || ''}
                    onChange={(e) => setEditItem({ ...editItem, clientName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Mobile</label>
                  <input
                    required
                    value={editItem.mobile || ''}
                    onChange={(e) => setEditItem({ ...editItem, mobile: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Total Plan Amount (₹)</label>
                  <input
                    type="number"
                    required
                    value={editItem.totalAmount ?? ''}
                    onChange={(e) =>
                      setEditItem({ ...editItem, totalAmount: e.target.value === '' ? '' : Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Paid Amount (₹)</label>
                  <input
                    type="number"
                    required
                    value={editItem.paidAmount ?? ''}
                    onChange={(e) =>
                      setEditItem({ ...editItem, paidAmount: e.target.value === '' ? '' : Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg font-bold text-emerald-700"
                  />
                </div>
              </div>
              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditItem(null)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700">
                  Save Changes
                </button>
              </div>
            </form>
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
