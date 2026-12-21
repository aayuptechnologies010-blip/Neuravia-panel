import React, { useState, useEffect } from 'react';
import { FileText, Plus, Download, Upload, Trash2, Printer, List, LayoutGrid, X, Edit2, Search } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const STORAGE_KEY = 'neuravia_admin_invoices';

const emptyInvoice = {
  firstName: '',
  lastName: '',
  mobile: '',
  email: '',
  category: 'Anxiety & Stress',
  sessionType: '1-on-1 Online Session',
  amount: '799',
  gender: 'Female',
  age: '',
  paymentStatus: 'Paid',
  paymentMode: 'UPI',
  time: '10:00 AM',
  date: new Date().toISOString().split('T')[0],
};

export default function InvoiceGenerator() {
  const [invoices, setInvoices] = useState([]);
  const [displayMode, setDisplayMode] = useState('table'); // 'table' | 'card'
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyInvoice);
  const [error, setError] = useState('');
  const [previewInv, setPreviewInv] = useState(null);
  const [clients, setClients] = useState([]);
  const [clientQuery, setClientQuery] = useState('');

  useEffect(() => {
    if (isModalOpen && clients.length === 0) {
      fetch(`${API_BASE}/enrollments`)
        .then((r) => r.json())
        .then((json) => {
          if (json.success && Array.isArray(json.data)) setClients(json.data);
        })
        .catch(() => {});
    }
  }, [isModalOpen]);

  const handleSelectClient = (c) => {
    const parts = String(c.clientName || '').trim().split(/\s+/);
    const firstName = parts[0] || '';
    const lastName = parts.slice(1).join(' ') || '-';
    const lastPay = (c.payments && c.payments[c.payments.length - 1]) || {};
    setForm({
      ...form,
      firstName,
      lastName,
      mobile: c.mobile || '',
      email: c.email || '',
      category: c.category || 'Counselling',
      sessionType: c.planName || '1st Session',
      amount: String(c.paidAmount || c.totalAmount || '699'),
      gender: c.gender || 'Female',
      age: c.age ? String(c.age) : '',
      paymentStatus: c.paymentStatus || 'Paid',
      paymentMode: lastPay.mode || 'UPI',
      date: new Date().toISOString().split('T')[0],
    });
    setClientQuery('');
  };

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (Array.isArray(saved)) setInvoices(saved);
    } catch (e) {}
  }, []);

  const saveList = (list) => {
    setInvoices(list);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {}
  };

  const handleSave = (e) => {
    e.preventDefault();
    const cleanedPhone = form.mobile.replace(/[\s\-\+\(\)]/g, '').replace(/^91(?=\d{10}$)/, '');
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError('First Name and Last Name are required.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!form.amount || Number(form.amount) <= 0) {
      setError('Please enter a valid amount.');
      return;
    }
    setError('');

    if (editingId) {
      const updated = invoices.map((inv) => (inv.id === editingId ? { ...inv, ...form } : inv));
      saveList(updated);
    } else {
      const newInv = {
        ...form,
        id: 'INV-' + Math.floor(100000 + Math.random() * 900000),
        createdAt: new Date().toISOString(),
      };
      saveList([newInv, ...invoices]);
    }
    setIsModalOpen(false);
    setEditingId(null);
    setForm(emptyInvoice);
  };

  const handleEdit = (inv) => {
    setEditingId(inv.id);
    setForm(inv);
    setError('');
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    saveList(invoices.filter((i) => i.id !== id));
  };

  const handleDownload = (inv) => {
    setPreviewInv(inv);
    const prevTitle = document.title;
    const safeName = `${inv.firstName || 'Client'}_${inv.lastName || ''}_${inv.id}`.replace(/\s+/g, '_');
    document.title = safeName;
    setTimeout(() => {
      window.print();
      setTimeout(() => {
        document.title = prevTitle;
      }, 500);
    }, 250);
  };

  const handleCsvImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = String(ev.target?.result || '');
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      if (lines.length < 2) return;
      const imported = lines.slice(1).map((line) => {
        const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
        return {
          id: 'INV-' + Math.floor(100000 + Math.random() * 900000),
          firstName: cols[0] || '',
          lastName: cols[1] || '',
          mobile: cols[2] || '',
          email: cols[3] || '',
          category: cols[4] || 'General Counselling',
          sessionType: cols[5] || '1-on-1 Online Session',
          amount: cols[6] || '799',
          gender: cols[7] || '-',
          age: cols[8] || '-',
          paymentStatus: cols[9] || 'Paid',
          paymentMode: cols[10] || 'UPI',
          time: cols[11] || '10:00 AM',
          date: cols[12] || new Date().toISOString().split('T')[0],
          createdAt: new Date().toISOString(),
        };
      });
      saveList([...imported, ...invoices]);
    };
    reader.readAsText(file);
  };

  const paidCount = invoices.filter((i) => i.paymentStatus === 'Paid').length;
  const pendingCount = invoices.filter((i) => i.paymentStatus === 'Pending').length;
  const partialCount = invoices.filter((i) => i.paymentStatus === 'Partial').length;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto print:p-0 print:m-0 print:space-y-0">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FileText className="text-teal-600" size={24} />
            <span>Invoices</span>
          </h1>
          <p className="text-sm text-slate-500">Manage, import, and download Neuravia invoices.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button type="button" onClick={() => setDisplayMode('table')} className={`p-2 rounded-lg ${displayMode === 'table' ? 'bg-slate-900 text-white' : 'text-slate-600'}`} title="Table View"><List size={15} /></button>
            <button type="button" onClick={() => setDisplayMode('card')} className={`p-2 rounded-lg ${displayMode === 'card' ? 'bg-slate-900 text-white' : 'text-slate-600'}`} title="Card View"><LayoutGrid size={15} /></button>
          </div>
          <label className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer">
            <Upload size={15} />
            <span>Import Data</span>
            <input type="file" accept=".csv" onChange={handleCsvImport} className="hidden" />
          </label>
          <button
            type="button"
            onClick={() => { setEditingId(null); setForm(emptyInvoice); setError(''); setIsModalOpen(true); }}
            className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold inline-flex items-center gap-1.5"
          >
            <Plus size={16} />
            <span>Add Invoice</span>
          </button>
        </div>
      </div>

      {/* Status-wise Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 print:hidden">
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500 font-semibold">Total Invoices</p>
          <p className="text-xl font-bold text-slate-900 mt-1">{invoices.length}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500 font-semibold">Paid</p>
          <p className="text-xl font-bold text-emerald-600 mt-1">{paidCount}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500 font-semibold">Pending</p>
          <p className="text-xl font-bold text-amber-600 mt-1">{pendingCount}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500 font-semibold">Partial</p>
          <p className="text-xl font-bold text-blue-600 mt-1">{partialCount}</p>
        </div>
      </div>

      {/* Table or Card View */}
      {displayMode === 'card' ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 print:hidden">
          {invoices.map((inv) => (
            <div key={inv.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-teal-700">{inv.id}</span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${inv.paymentStatus === 'Paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{inv.paymentStatus}</span>
              </div>
              <div>
                <h3 className="font-bold text-slate-900">{inv.firstName} {inv.lastName}</h3>
                <p className="text-xs text-slate-500">{inv.mobile} • {inv.category}</p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <span className="font-bold text-slate-900">₹{Number(inv.amount).toLocaleString()}</span>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => handleDownload(inv)} className="p-1.5 rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100" title="Download"><Download size={14} /></button>
                  <button type="button" onClick={() => handleEdit(inv)} className="p-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200" title="Edit"><Edit2 size={14} /></button>
                  <button type="button" onClick={() => handleDelete(inv.id)} className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50" title="Delete"><Trash2 size={14} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm print:hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3.5">Invoice ID</th>
                  <th className="px-4 py-3.5">Client</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Amount</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500">No invoices yet. Click "Add Invoice" or "Import Data".</td></tr>
                ) : (
                  invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3.5 font-bold text-teal-700 text-xs">{inv.id}</td>
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-slate-800">{inv.firstName} {inv.lastName}</p>
                        <p className="text-xs text-slate-500">{inv.mobile}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">{inv.category}</td>
                      <td className="px-4 py-3.5 font-bold text-slate-900">₹{Number(inv.amount).toLocaleString()}</td>
                      <td className="px-4 py-3.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${inv.paymentStatus === 'Paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{inv.paymentStatus}</span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">{inv.date}</td>
                      <td className="px-4 py-3.5 text-right space-x-1.5">
                        <button type="button" onClick={() => handleDownload(inv)} className="p-1.5 rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100 inline-flex" title="Download"><Download size={14} /></button>
                        <button type="button" onClick={() => handleEdit(inv)} className="p-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 inline-flex" title="Edit"><Edit2 size={14} /></button>
                        <button type="button" onClick={() => handleDelete(inv.id)} className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 inline-flex" title="Delete"><Trash2 size={14} /></button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 print:hidden">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button type="button" onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-700"><X size={20} /></button>
            <h2 className="text-lg font-bold text-slate-900 mb-4">{editingId ? 'Edit Invoice' : 'Add New Invoice'}</h2>
            {!editingId && (
              <div className="mb-4 relative">
                <div className="relative">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={clientQuery}
                    onChange={(e) => setClientQuery(e.target.value)}
                    placeholder="Search client by Name, Mobile, Email or ID to auto-fill..."
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-teal-200 bg-teal-50/40 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                {clientQuery.trim() && (
                  <div className="absolute z-20 mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-lg max-h-48 overflow-y-auto divide-y divide-slate-100">
                    {clients
                      .filter((c) => {
                        const q = clientQuery.toLowerCase();
                        return (
                          (c.clientName || '').toLowerCase().includes(q) ||
                          (c.mobile || '').toLowerCase().includes(q) ||
                          (c.email || '').toLowerCase().includes(q) ||
                          (c._id || '').toLowerCase().includes(q)
                        );
                      })
                      .slice(0, 8)
                      .map((c) => (
                        <button
                          key={c._id}
                          type="button"
                          onClick={() => handleSelectClient(c)}
                          className="w-full text-left px-3 py-2 hover:bg-teal-50 text-xs flex items-center justify-between"
                        >
                          <div>
                            <span className="font-semibold text-slate-900">{c.clientName}</span>
                            <span className="text-slate-500 ml-2">{c.mobile}</span>
                          </div>
                          <span className="text-teal-700 font-medium">{c.planName} · ₹{c.paidAmount}</span>
                        </button>
                      ))}
                  </div>
                )}
              </div>
            )}
            {error && <div className="mb-3 p-2.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-medium">{error}</div>}
            <form onSubmit={handleSave} className="grid grid-cols-2 gap-3">
              <input type="text" required placeholder="First Name *" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-200 text-sm" />
              <input type="text" required placeholder="Last Name *" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-200 text-sm" />
              <input type="tel" required placeholder="Mobile *" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-200 text-sm" />
              <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-200 text-sm" />
              <input type="text" required placeholder="Category *" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-200 text-sm" />
              <input type="text" required placeholder="Session Type *" value={form.sessionType} onChange={(e) => setForm({ ...form, sessionType: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-200 text-sm" />
              <input type="number" required placeholder="Amount (₹) *" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-200 text-sm" />
              <input type="number" placeholder="Age" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-200 text-sm" />
              <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-200 text-sm">
                <option value="Female">Female</option><option value="Male">Male</option><option value="Other">Other</option>
              </select>
              <select value={form.paymentStatus} onChange={(e) => setForm({ ...form, paymentStatus: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-200 text-sm">
                <option value="Paid">Paid</option><option value="Pending">Pending</option><option value="Partial">Partial</option>
              </select>
              <select value={form.paymentMode} onChange={(e) => setForm({ ...form, paymentMode: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-200 text-sm">
                <option value="UPI">UPI</option><option value="Card">Card</option><option value="NetBanking">NetBanking</option><option value="Cash">Cash</option>
              </select>
              <input type="text" required placeholder="Time *" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-200 text-sm" />
              <input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="col-span-2 px-3 py-2 rounded-lg border border-slate-200 text-sm" />
              <button type="submit" className="col-span-2 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold">Save Invoice</button>
            </form>
          </div>
        </div>
      )}

      {/* Printable A4 Invoice Area */}
      {previewInv && (
        <div
          className="hidden print:block relative w-[794px] h-[290mm] mx-auto bg-white overflow-hidden text-[#092b49]"
          style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}
        >
          {/* Top Wave Design */}
          <svg viewBox="0 0 794 130" className="absolute top-0 left-0 w-full h-[130px]" preserveAspectRatio="none">
            <defs>
              <linearGradient id="topGradient">
                <stop offset="0%" stopColor="#003d65" />
                <stop offset="55%" stopColor="#00a6a6" />
                <stop offset="100%" stopColor="#80d500" />
              </linearGradient>
            </defs>
            <path d="M0 0 H450 C300 125 180 -15 0 125 Z" fill="url(#topGradient)" />
            <path d="M0 0 H360 C220 75 120 10 0 90 Z" fill="#00bcd4" opacity="0.65" />
            <path d="M0 0 H280 C150 50 60 20 0 65 Z" fill="#003d65" />
          </svg>

          {/* Center Circular Logo Watermark */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
            <img src="/circle-logo.jpg" alt="" className="w-[380px] h-[380px] rounded-full object-contain opacity-[0.07]" />
          </div>

          {/* Main Invoice Content */}
          <div className="relative z-10 px-10 pt-20 pb-28 h-[290mm] flex flex-col">
            <header className="flex items-center justify-between gap-5">
              <div className="flex items-center gap-3">
                <img src="/logo.png" alt="Neuravia Logo" className="w-[105px] h-[105px] object-contain" />
                <div className="border-l border-teal-600 pl-4">
                  <h1 className="text-[38px] font-extrabold tracking-tight leading-none">Neuravia</h1>
                  <p className="text-[12px] font-medium mt-2">Mental Health Organisation</p>
                  <p className="text-[12px] italic tracking-wider mt-1">Where Minds Find Peace.</p>
                </div>
              </div>
              <div className="text-right">
                <h2 className="text-[24px] font-bold leading-none">OFFICIAL</h2>
                <h2 className="text-[39px] font-extrabold italic leading-tight text-transparent bg-clip-text bg-gradient-to-r from-[#008c91] to-[#65bd00]">INVOICE</h2>
                <div className="h-[3px] w-32 ml-auto bg-gradient-to-r from-cyan-500 to-green-500" />
              </div>
            </header>

            <div className="flex justify-end items-center gap-6 mt-9 pb-6 border-b border-slate-200">
              <div>
                <p className="text-xs uppercase tracking-widest text-teal-700 font-semibold">Invoice Number</p>
                <p className="text-lg font-bold mt-1">{previewInv.id}</p>
              </div>
              <div className="h-12 w-px bg-slate-300" />
              <div>
                <p className="text-xs uppercase tracking-widest text-teal-700 font-semibold">Invoice Date</p>
                <p className="text-sm font-semibold mt-1">{previewInv.date}</p>
                <p className="text-xs text-slate-500">{previewInv.time}</p>
              </div>
            </div>

            <section className="grid grid-cols-2 gap-8 mt-9">
              <div>
                <h3 className="border-l-4 border-green-500 pl-3 text-lg font-bold mb-4">Billed To</h3>
                <h2 className="text-[25px] font-bold mb-3">{previewInv.firstName} {previewInv.lastName}</h2>
                <div className="space-y-2 text-[13px] text-slate-700">
                  <p><span className="font-semibold text-[#092b49]">Mobile:</span> {previewInv.mobile}</p>
                  {previewInv.email && <p className="break-all"><span className="font-semibold text-[#092b49]">Email:</span> {previewInv.email}</p>}
                  <p><span className="font-semibold text-[#092b49]">Gender:</span> {previewInv.gender} <span className="mx-3 text-slate-300">|</span> <span className="font-semibold text-[#092b49]">Age:</span> {previewInv.age || '-'}</p>
                </div>
              </div>
              <div className="border-l border-teal-200 pl-8">
                <h3 className="border-l-4 border-green-500 pl-3 text-lg font-bold mb-5">Payment Summary</h3>
                <div className="space-y-3 text-sm">
                  <div className="grid grid-cols-[100px_12px_1fr]">
                    <span className="text-slate-600">Status</span><span>:</span>
                    <span className={`font-bold ${previewInv.paymentStatus === 'Paid' ? 'text-green-600' : 'text-orange-600'}`}>{previewInv.paymentStatus}</span>
                  </div>
                  <div className="grid grid-cols-[100px_12px_1fr]">
                    <span className="text-slate-600">Mode</span><span>:</span>
                    <span className="font-semibold">{previewInv.paymentMode}</span>
                  </div>
                  <div className="grid grid-cols-[100px_12px_1fr]">
                    <span className="text-slate-600">Payment Date</span><span>:</span>
                    <span className="font-semibold">{previewInv.date}</span>
                  </div>
                </div>
              </div>
            </section>

            <section className="mt-10">
              <table className="w-full border-collapse text-sm">
                <thead className="bg-gradient-to-r from-[#005b83] via-[#008c91] to-[#54b900] text-white">
                  <tr>
                    <th className="py-4 px-4 text-center font-semibold w-12">#</th>
                    <th className="py-4 px-4 text-left font-semibold">Service / Category</th>
                    <th className="py-4 px-4 text-center font-semibold">Session Type</th>
                    <th className="py-4 px-4 text-right font-semibold">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-teal-200">
                    <td className="py-5 px-4 text-center">1</td>
                    <td className="py-5 px-4 font-semibold">{previewInv.category}</td>
                    <td className="py-5 px-4 text-center">{previewInv.sessionType}</td>
                    <td className="py-5 px-4 text-right font-bold text-base">₹{Number(previewInv.amount || 0).toLocaleString('en-IN')}</td>
                  </tr>
                </tbody>
              </table>
            </section>

            <section className="flex justify-end mt-10">
              <div className="text-right">
                <p className="text-sm uppercase tracking-widest font-semibold text-slate-600 mb-2">Total Amount</p>
                <div className="border-t-2 border-teal-600 pt-3 min-w-[190px]">
                  <h2 className="text-[42px] font-extrabold leading-none text-[#007e78]">₹{Number(previewInv.amount || 0).toLocaleString('en-IN')}</h2>
                </div>
                <p className="text-xs text-slate-500 mt-2">Amount in INR</p>
              </div>
            </section>

            <section className="mt-auto pt-6">
              <div className="border-l-4 border-green-500 pl-4">
                <h3 className="text-[21px] font-bold">Thank you for choosing Neuravia.</h3>
                <p className="text-sm italic text-slate-600 mt-1">Where Minds Find Peace.</p>
              </div>
              <footer className="mt-8 pt-5 border-t border-teal-300">
                <div className="flex justify-between items-start gap-5">
                  <div className="space-y-2 text-xs text-slate-700">
                    <p><span className="font-semibold text-teal-700">Website:</span> www.theneuravia.com</p>
                    <p><span className="font-semibold text-teal-700">Email:</span> neuravia.support@gmail.com</p>
                    <p><span className="font-semibold text-teal-700">Phone:</span> +91 89573 82813</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">Neuravia</p>
                    <p className="text-xs text-slate-600 mt-1">Mental Health Organisation</p>
                  </div>
                </div>
                <p className="text-center text-[10px] text-slate-400 mt-6">This is a computer-generated invoice.</p>
              </footer>
            </section>
          </div>

          {/* Bottom Wave Design */}
          <svg viewBox="0 0 794 130" preserveAspectRatio="none" className="absolute bottom-0 left-0 w-full h-[130px]">
            <defs>
              <linearGradient id="bottomGradient">
                <stop offset="0%" stopColor="#005b91" />
                <stop offset="50%" stopColor="#00a99d" />
                <stop offset="100%" stopColor="#78d500" />
              </linearGradient>
            </defs>
            <path d="M0 30 C240 130 500 130 794 0 V130 H0 Z" fill="#b8f0ec" opacity="0.6" />
            <path d="M0 50 C240 160 540 100 794 35 V130 H0 Z" fill="url(#bottomGradient)" />
            <path d="M0 90 C240 40 500 180 794 80 V130 H0 Z" fill="#00466e" opacity="0.8" />
            <path d="M250 130 C450 80 650 120 794 65 V130 Z" fill="#55c900" opacity="0.85" />
          </svg>
        </div>
      )}
    </div>
  );
}
