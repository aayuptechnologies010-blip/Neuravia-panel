import React, { useState, useEffect } from 'react';
import { Send, RefreshCw, CheckCircle2, XCircle, Globe } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function IndexNowManagement() {
  const [logs, setLogs] = useState([]);
  const [config, setConfig] = useState(null);
  const [manualUrls, setManualUrls] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const loadLogs = async () => {
    try {
      const res = await fetch(`${API_BASE}/indexnow/logs`);
      const json = await res.json();
      if (json.success) {
        setLogs(json.data || []);
        setConfig(json.config || null);
      }
    } catch (e) {}
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    const urls = manualUrls.split('\n').map((u) => u.trim()).filter(Boolean);
    if (urls.length === 0) return;
    setSubmitting(true);
    setMessage('');
    try {
      const res = await fetch(`${API_BASE}/indexnow/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ urls, trigger: 'manual' }),
      });
      const json = await res.json();
      if (json.success) {
        setMessage(`Submitted ${urls.length} URL(s) — Status: ${json.data?.statusCode || json.data?.status}`);
        setManualUrls('');
        loadLogs();
      }
    } catch (e) {
      setMessage('Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitSitemap = async () => {
    setSubmitting(true);
    setMessage('');
    try {
      const res = await fetch(`${API_BASE}/indexnow/submit-sitemap`, { method: 'POST' });
      const json = await res.json();
      if (json.success) {
        setMessage(`Submitted ${json.count} sitemap URLs — Status: ${json.data?.statusCode || json.data?.status}`);
        loadLogs();
      }
    } catch (e) {
      setMessage('Sitemap submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetry = async (id) => {
    try {
      await fetch(`${API_BASE}/indexnow/retry/${id}`, { method: 'POST' });
      loadLogs();
    } catch (e) {}
  };

  const totalUrls = logs.reduce((acc, l) => acc + (l.urls?.length || 0), 0);
  const successCount = logs.filter((l) => l.status === 'success').length;
  const failedCount = logs.filter((l) => l.status === 'failed').length;

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Globe className="text-teal-600" size={24} />
            <span>IndexNow Management</span>
          </h1>
          <p className="text-sm text-slate-500">
            Instant search engine URL submission &amp; automatic triggers for blogs, SEO, and pricing.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSubmitSitemap}
          disabled={submitting}
          className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold inline-flex items-center gap-2"
        >
          <Send size={15} />
          <span>Submit All Sitemap URLs</span>
        </button>
      </div>

      {message && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium">
          {message}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500 font-semibold">Integration</p>
          <p className="text-lg font-bold text-slate-900 mt-1">{config?.enabled ? 'Active' : 'Disabled'}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500 font-semibold">Total URLs Submitted</p>
          <p className="text-lg font-bold text-slate-900 mt-1">{totalUrls}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500 font-semibold">Successful Batches</p>
          <p className="text-lg font-bold text-emerald-600 mt-1">{successCount}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500 font-semibold">Failed Batches</p>
          <p className="text-lg font-bold text-rose-600 mt-1">{failedCount}</p>
        </div>
      </div>

      <form onSubmit={handleManualSubmit} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
        <label className="block text-sm font-bold text-slate-800">Manual URL Submission (one per line)</label>
        <textarea
          rows={3}
          value={manualUrls}
          onChange={(e) => setManualUrls(e.target.value)}
          placeholder="https://www.theneuravia.com/pricing"
          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono"
        />
        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold inline-flex items-center gap-2"
        >
          <Send size={14} />
          <span>Submit URLs</span>
        </button>
      </form>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
        <h2 className="text-sm font-bold text-slate-800">Submission History</h2>
        <div className="space-y-2 max-h-[400px] overflow-y-auto">
          {logs.map((log) => (
            <div key={log._id} className="p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  {log.status === 'success' ? (
                    <CheckCircle2 size={14} className="text-emerald-600" />
                  ) : (
                    <XCircle size={14} className="text-rose-600" />
                  )}
                  <span>{log.trigger} • HTTP {log.statusCode || '-'} • {log.urls?.length || 0} URL(s)</span>
                </p>
                <p className="text-[11px] text-slate-500 truncate">{(log.urls || []).join(', ')}</p>
              </div>
              {log.status === 'failed' && (
                <button
                  type="button"
                  onClick={() => handleRetry(log._id)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700 inline-flex items-center gap-1 shrink-0"
                >
                  <RefreshCw size={12} />
                  <span>Retry</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
