import React, { useState, useEffect } from 'react';
import { FileText, Save, Plus, Trash2 } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const emptyBlog = {
  title: '',
  slug: '',
  category: 'Mental Wellness',
  featuredImage: '',
  excerpt: '',
  content: '',
  authorName: 'Neuravia Editorial Team',
  reviewerName: '',
  references: '',
  seoTitle: '',
  seoDescription: '',
  primaryKeyword: '',
  status: 'draft',
};

export default function BlogManagement() {
  const [blogs, setBlogs] = useState([]);
  const [form, setForm] = useState(emptyBlog);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const loadBlogs = async () => {
    try {
      const res = await fetch(`${API_BASE}/blogs/admin/all`);
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) setBlogs(json.data);
    } catch (e) {}
  };

  useEffect(() => {
    loadBlogs();
  }, []);

  const handleTitleChange = (val) => {
    const autoSlug = val
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-');
    setForm((prev) => ({
      ...prev,
      title: val,
      slug: editingId ? prev.slug : autoSlug,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const payload = {
        ...form,
        references: form.references
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      const url = editingId ? `${API_BASE}/blogs/${editingId}` : `${API_BASE}/blogs`;
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (json.success) {
        setMessage(editingId ? 'Article updated!' : 'Article created!');
        setForm(emptyBlog);
        setEditingId(null);
        loadBlogs();
      } else {
        setMessage(json.message || 'Error saving article.');
      }
    } catch (e) {
      setMessage('Error saving article.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (b) => {
    setEditingId(b._id);
    setForm({
      ...b,
      references: Array.isArray(b.references) ? b.references.join('\n') : '',
    });
  };

  const handleDelete = async (id) => {
    try {
      await fetch(`${API_BASE}/blogs/${id}`, { method: 'DELETE' });
      loadBlogs();
    } catch (e) {}
  };

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FileText className="text-teal-600" size={24} />
            <span>Blog Management</span>
          </h1>
          <p className="text-sm text-slate-500">Create, review, and publish SEO-ready mental health articles.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setForm(emptyBlog);
          }}
          className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold inline-flex items-center gap-1.5"
        >
          <Plus size={16} />
          <span>New Article</span>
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
              <label className="block text-xs font-semibold text-slate-700 mb-1">Blog Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Slug *</label>
              <input
                type="text"
                required
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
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
                <option value="draft">Draft</option>
                <option value="review">In Review</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Featured Image URL</label>
            <input
              type="text"
              value={form.featuredImage}
              onChange={(e) => setForm({ ...form, featuredImage: e.target.value })}
              placeholder="https://..."
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-slate-700">Article Content *</label>
              <div className="flex gap-1">
                {['<h2>Heading</h2>', '<h3>Subheading</h3>', '<b>Bold</b>', '<i>Italic</i>', '<ul>\n  <li>Item</li>\n</ul>'].map((snippet) => (
                  <button
                    key={snippet}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, content: `${prev.content ? prev.content + '\n' : ''}${snippet}` }))}
                    className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-mono text-slate-700"
                  >
                    {snippet.split('>')[0].replace('<', '')}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              rows={6}
              required
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-mono"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Author Name</label>
              <input
                type="text"
                value={form.authorName}
                onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Qualified Reviewer</label>
              <input
                type="text"
                value={form.reviewerName}
                onChange={(e) => setForm({ ...form, reviewerName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold inline-flex items-center gap-2"
          >
            <Save size={16} />
            <span>{saving ? 'Saving...' : editingId ? 'Update Article' : 'Publish / Save Article'}</span>
          </button>
        </form>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
          <h2 className="text-sm font-bold text-slate-800">All Articles ({blogs.length})</h2>
          <div className="space-y-2 max-h-[540px] overflow-y-auto">
            {blogs.map((b) => (
              <div key={b._id} className="p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800 truncate">{b.title}</p>
                  <p className="text-[11px] text-slate-500 truncate">/{b.slug} • {b.status}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEdit(b)}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(b._id)}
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
