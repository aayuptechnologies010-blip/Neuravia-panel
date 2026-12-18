import React, { useState, useEffect } from 'react';
import { Globe, Save, Plus, Trash2, Eye, ArrowLeft, List, LayoutGrid, X } from 'lucide-react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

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
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'editor'
  const [displayMode, setDisplayMode] = useState('table'); // 'table' | 'card'
  const [page, setPage] = useState(1);
  const perPage = 6;
  const [form, setForm] = useState(emptyForm);
  const [previewSeo, setPreviewSeo] = useState(null);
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
    setViewMode('editor');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const payload = {
        ...form,
        secondaryKeywords: String(form.secondaryKeywords || '')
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
        setForm(emptyForm);
        setViewMode('list');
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

  const handleToggleActive = async (item) => {
    const nextStatus = item.status === 'published' ? 'draft' : 'published';
    try {
      await fetch(`${API_BASE}/seo`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...item, status: nextStatus }),
      });
      loadConfigs();
    } catch (e) {}
  };

  if (viewMode === 'editor') {
    return (
      <div className="p-6 space-y-6 max-w-5xl mx-auto">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => { setViewMode('list'); setForm(emptyForm); }}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft size={16} />
            <span>Back to All SEO Pages</span>
          </button>
          <h1 className="text-xl font-bold text-slate-900">Edit Page SEO</h1>
        </div>

        <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Page Path *</label>
              <input type="text" required value={form.path} onChange={(e) => setForm({ ...form, path: e.target.value })} placeholder="/pricing" className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm">
                <option value="published">Published (Active)</option>
                <option value="draft">Draft (Inactive)</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
              <span>Meta Title *</span>
              <span className="text-slate-400">{form.seoTitle.length}/60</span>
            </div>
            <input type="text" required value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm" />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
              <span>Meta Description *</span>
              <span className="text-slate-400">{form.seoDescription.length}/160</span>
            </div>
            <textarea rows={2} required value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Primary Keyword</label>
              <input type="text" value={form.primaryKeyword} onChange={(e) => setForm({ ...form, primaryKeyword: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Secondary Keywords (comma-separated)</label>
              <input type="text" value={form.secondaryKeywords} onChange={(e) => setForm({ ...form, secondaryKeywords: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm" />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">H1 Heading</label>
              <input type="text" value={form.h1} onChange={(e) => setForm({ ...form, h1: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Canonical URL</label>
              <input type="text" value={form.canonical} onChange={(e) => setForm({ ...form, canonical: e.target.value })} placeholder="https://www.theneuravia.com/pricing" className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm" />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
            <input type="checkbox" checked={form.noIndex} onChange={(e) => setForm({ ...form, noIndex: e.target.checked })} />
            <span>NoIndex (hide from search engines)</span>
          </label>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Visible SEO Content Editor</label>
            <div className="bg-white rounded-lg overflow-hidden border border-slate-200">
              <ReactQuill theme="snow" value={form.visibleContent || ''} onChange={(val) => setForm((prev) => ({ ...prev, visibleContent: val }))} className="[&_.ql-editor]:min-h-[240px]" />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1">
              <Eye size={13} />
              <span>Google Search Preview</span>
            </div>
            <p className="text-xs text-emerald-700 truncate">https://www.theneuravia.com{form.path}</p>
            <p className="text-base font-medium text-blue-700 truncate">{form.seoTitle || 'Page Title Preview'}</p>
            <p className="text-xs text-slate-600 line-clamp-2">{form.seoDescription || 'Meta description preview will appear here.'}</p>
          </div>

          <button type="submit" disabled={saving} className="px-6 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold inline-flex items-center gap-2">
            <Save size={16} />
            <span>{saving ? 'Saving...' : 'Save & Back to Table'}</span>
          </button>
        </form>
      </div>
    );
  }

  const activeCount = configs.filter((c) => c.status === 'published').length;
  const inactiveCount = configs.length - activeCount;
  const noIndexCount = configs.filter((c) => c.noIndex).length;
  const totalPages = Math.max(1, Math.ceil(configs.length / perPage));
  const paginated = configs.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Globe className="text-teal-600" size={24} />
            <span>SEO Management</span>
          </h1>
          <p className="text-sm text-slate-500">Page-wise metadata, keywords, H1, canonicals, and indexing.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button type="button" onClick={() => setDisplayMode('table')} className={`p-2 rounded-lg ${displayMode === 'table' ? 'bg-slate-900 text-white' : 'text-slate-600'}`} title="Table View"><List size={15} /></button>
            <button type="button" onClick={() => setDisplayMode('card')} className={`p-2 rounded-lg ${displayMode === 'card' ? 'bg-slate-900 text-white' : 'text-slate-600'}`} title="Card View"><LayoutGrid size={15} /></button>
          </div>
          <button
            type="button"
            onClick={() => { setForm(emptyForm); setViewMode('editor'); }}
            className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold inline-flex items-center gap-1.5"
          >
            <Plus size={16} />
            <span>Add Page SEO</span>
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4"><p className="text-xs text-slate-500 font-semibold">Total Pages</p><p className="text-xl font-bold text-slate-900 mt-1">{configs.length}</p></div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4"><p className="text-xs text-slate-500 font-semibold">Active (Published)</p><p className="text-xl font-bold text-emerald-600 mt-1">{activeCount}</p></div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4"><p className="text-xs text-slate-500 font-semibold">Inactive (Draft)</p><p className="text-xl font-bold text-amber-600 mt-1">{inactiveCount}</p></div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4"><p className="text-xs text-slate-500 font-semibold">NoIndex</p><p className="text-xl font-bold text-slate-900 mt-1">{noIndexCount}</p></div>
      </div>

      {message && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium">{message}</div>}

      {displayMode === 'card' ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginated.map((c) => (
            <div key={c._id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-teal-700">{c.path}</span>
                <button type="button" onClick={() => handleToggleActive(c)} className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${c.status === 'published' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                  {c.status === 'published' ? 'Active' : 'Inactive'}
                </button>
              </div>
              <h3 className="font-bold text-slate-900 text-sm line-clamp-2">{c.seoTitle}</h3>
              <p className="text-xs text-slate-500 line-clamp-2">{c.seoDescription}</p>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => setPreviewSeo(c)} className="px-3 py-1.5 rounded-lg bg-teal-50 text-xs font-semibold text-teal-700 inline-flex items-center gap-1"><Eye size={13} /> View</button>
                <button type="button" onClick={() => handleEdit(c)} className="px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700">Edit</button>
                <button type="button" onClick={() => handleDelete(c._id)} className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"><Trash2 size={15} /></button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Path</th>
                  <th className="px-4 py-3.5">Meta Title</th>
                  <th className="px-4 py-3.5">Primary Keyword</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginated.length === 0 ? (
                  <tr><td colSpan={5} className="px-5 py-8 text-center text-slate-500">No SEO configs yet. Click "Add Page SEO".</td></tr>
                ) : (
                  paginated.map((c) => (
                    <tr key={c._id} className="hover:bg-slate-50/60">
                      <td className="px-5 py-4 font-bold text-teal-700 text-xs">{c.path}</td>
                      <td className="px-4 py-4 font-medium text-slate-800 max-w-xs truncate">{c.seoTitle}</td>
                      <td className="px-4 py-4 text-xs text-slate-600">{c.primaryKeyword || '-'}</td>
                      <td className="px-4 py-4">
                        <button type="button" onClick={() => handleToggleActive(c)} className={`px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer ${c.status === 'published' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                          {c.status === 'published' ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td className="px-5 py-4 text-right space-x-2">
                        <button type="button" onClick={() => setPreviewSeo(c)} className="px-3 py-1.5 rounded-lg bg-teal-50 text-xs font-semibold text-teal-700 hover:bg-teal-100 inline-flex items-center gap-1"><Eye size={13} /> View</button>
                        <button type="button" onClick={() => handleEdit(c)} className="px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700 hover:bg-slate-200">Edit</button>
                        <button type="button" onClick={() => handleDelete(c._id)} className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 inline-flex"><Trash2 size={15} /></button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-slate-500">Page {page} of {totalPages}</p>
          <div className="flex gap-2">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold disabled:opacity-50">Previous</button>
            <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold disabled:opacity-50">Next</button>
          </div>
        </div>
      )}
      {/* SEO View Modal */}
      {previewSeo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto space-y-4">
            <button type="button" onClick={() => setPreviewSeo(null)} className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-700">
              <X size={20} />
            </button>
            <h2 className="text-lg font-bold text-slate-900">SEO Details — {previewSeo.path}</h2>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <p className="text-xs text-emerald-700">https://www.theneuravia.com{previewSeo.path}</p>
              <p className="text-base font-medium text-blue-700">{previewSeo.seoTitle}</p>
              <p className="text-xs text-slate-600">{previewSeo.seoDescription}</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2"><strong className="text-slate-700">Meta Title:</strong> {previewSeo.seoTitle || '-'}</div>
              <div className="sm:col-span-2"><strong className="text-slate-700">Meta Description:</strong> {previewSeo.seoDescription || '-'}</div>
              <div><strong className="text-slate-700">Primary Keyword:</strong> {previewSeo.primaryKeyword || '-'}</div>
              <div><strong className="text-slate-700">Secondary Keywords:</strong> {Array.isArray(previewSeo.secondaryKeywords) && previewSeo.secondaryKeywords.length > 0 ? previewSeo.secondaryKeywords.join(', ') : '-'}</div>
              <div><strong className="text-slate-700">H1 Heading:</strong> {previewSeo.h1 || '-'}</div>
              <div><strong className="text-slate-700">Canonical:</strong> {previewSeo.canonical || '-'}</div>
              <div><strong className="text-slate-700">Status:</strong> {previewSeo.status} {previewSeo.noIndex ? '(NoIndex)' : '(Indexable)'}</div>
              <div><strong className="text-slate-700">Last Updated:</strong> {previewSeo.updatedAt ? new Date(previewSeo.updatedAt).toLocaleString('en-IN') : '-'}</div>
            </div>
            {previewSeo.visibleContent && (
              <div
                className="border-t border-slate-100 pt-4 text-sm text-slate-700 leading-relaxed [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-[#083058] [&_h2]:mb-2 [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-[#083058] [&_h3]:mt-3 [&_h3]:mb-1 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1 [&_p]:mb-2"
                dangerouslySetInnerHTML={{ __html: previewSeo.visibleContent }}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
