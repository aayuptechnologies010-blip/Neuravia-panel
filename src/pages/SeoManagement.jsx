import React, { useState, useEffect } from 'react';
import { Globe, Save, Plus, Trash2, Eye } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const emptyForm = {
  path: '/',
  seoTitle: '',
  seoDescription: '',
  primaryKeyword: '',
  secondaryKeywords: '',
  h1: '',
  visibleContent: '',
  ogTitle: '',
  ogDescription: '',
  canonical: '',
  noIndex: false,
  status: 'published',
};

export default function SeoManagement() {
  const [configs, setConfigs] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const loadConfigs = async () => {
    try {
      const res = await fetch(`${API_BASE}/seo`);
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) setConfigs(json.data);
    } catch (e) {}
  };

  useEffect(() => {
    loadConfigs();
  }, []);

  const handleEdit = (item) => {
    setForm({
      ...item,
      secondaryKeywords: Array.isArray(item.secondaryKeywords) ? item.secondaryKeywords.join(', ') : '',
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const payload = {
        ...form,
        secondaryKeywords: form.secondaryKeywords
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      const res = await fetch(`${API_BASE}/seo`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (json.success) {
        setMessage('SEO configuration saved!');
        loadConfigs();
      }
    } catch (e) {
      setMessage('Error saving SEO configuration.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await fetch(`${API_BASE}/seo/${id}`, { method: 'DELETE' });
      loadConfigs();
    } catch (e) {}
  };

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Globe className="text-teal-600" size={24} />
            <span>SEO Management</span>
          </h1>
          <p className="text-sm text-slate-500">Manage page-wise metadata, keywords, H1, canonicals, and indexing.</p>
        </div>
        <button
          type="button"
          onClick={() => setForm(emptyForm)}
          className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold inline-flex items-center gap-1.5"
        >
          <Plus size={16} />
          <span>New Page SEO</span>
        </button>
      </div>

      {message && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium">
          {message}
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6">
        <form onSubmit={handleSave} className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Page Path *</label>
              <input
                type="text"
                required
                value={form.path}
                onChange={(e) => setForm({ ...form, path: e.target.value })}
                placeholder="/pricing"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
              <span>Meta Title *</span>
              <span className="text-slate-400">{form.seoTitle.length}/60</span>
            </div>
            <input
              type="text"
              required
              value={form.seoTitle}
              onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
              <span>Meta Description *</span>
              <span className="text-slate-400">{form.seoDescription.length}/160</span>
            </div>
            <textarea
              rows={3}
              required
              value={form.seoDescription}
              onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Primary Keyword</label>
              <input
                type="text"
                value={form.primaryKeyword}
                onChange={(e) => setForm({ ...form, primaryKeyword: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Secondary Keywords (comma-separated)</label>
              <input
                type="text"
                value={form.secondaryKeywords}
                onChange={(e) => setForm({ ...form, secondaryKeywords: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">H1 Heading</label>
              <input
                type="text"
                value={form.h1}
                onChange={(e) => setForm({ ...form, h1: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Canonical URL</label>
              <input
                type="text"
                value={form.canonical}
                onChange={(e) => setForm({ ...form, canonical: e.target.value })}
                placeholder="https://www.theneuravia.com/pricing"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={form.noIndex}
              onChange={(e) => setForm({ ...form, noIndex: e.target.checked })}
            />
            <span>NoIndex (hide from search engines)</span>
          </label>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-slate-700">Visible SEO Content Editor</label>
              <div className="flex gap-1">
                {['<h2></h2>', '<h3></h3>', '<b></b>', '<ul><li></li></ul>'].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, visibleContent: `${prev.visibleContent || ''}\n${tag}` }))}
                    className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-mono text-slate-700"
                  >
                    {tag.replace(/<\/.*>/, '')}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              rows={4}
              value={form.visibleContent || ''}
              onChange={(e) => setForm({ ...form, visibleContent: e.target.value })}
              placeholder="Visible SEO content for the page..."
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-mono"
            />
          </div>

          {/* Google Search Preview */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1">
              <Eye size={13} />
              <span>Google Search Preview</span>
            </div>
            <p className="text-xs text-emerald-700 truncate">
              https://www.theneuravia.com{form.path}
            </p>
            <p className="text-base font-medium text-blue-700 truncate">
              {form.seoTitle || 'Page Title Preview'}
            </p>
            <p className="text-xs text-slate-600 line-clamp-2">
              {form.seoDescription || 'Meta description preview will appear here.'}
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold inline-flex items-center gap-2"
          >
            <Save size={16} />
            <span>{saving ? 'Saving...' : 'Save SEO Config'}</span>
          </button>
        </form>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
          <h2 className="text-sm font-bold text-slate-800">Configured Pages ({configs.length})</h2>
          <div className="space-y-2 max-h-[540px] overflow-y-auto">
            {configs.map((c) => (
              <div key={c._id} className="p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800 truncate">{c.path}</p>
                  <p className="text-xs text-slate-500 truncate">{c.seoTitle}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEdit(c)}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(c._id)}
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
