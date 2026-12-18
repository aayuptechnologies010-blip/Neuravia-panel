import React, { useState, useEffect } from 'react';
import { FileText, Save, Plus, Trash2, ArrowLeft, Eye, Heart, Share2, LayoutGrid, List, X } from 'lucide-react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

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
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'editor'
  const [displayMode, setDisplayMode] = useState('table'); // 'table' | 'card'
  const [page, setPage] = useState(1);
  const perPage = 6;
  const [form, setForm] = useState(emptyBlog);
  const [editingId, setEditingId] = useState(null);
  const [previewBlog, setPreviewBlog] = useState(null);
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
        setMessage(editingId ? 'Article updated!' : 'Article saved!');
        setForm(emptyBlog);
        setEditingId(null);
        setViewMode('list');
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
    setViewMode('editor');
  };

  const handleDelete = async (id) => {
    try {
      await fetch(`${API_BASE}/blogs/${id}`, { method: 'DELETE' });
      loadBlogs();
    } catch (e) {}
  };

  const handleToggleActive = async (b) => {
    const nextStatus = b.status === 'published' ? 'draft' : 'published';
    try {
      await fetch(`${API_BASE}/blogs/${b._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      loadBlogs();
    } catch (e) {}
  };

  if (viewMode === 'editor') {
    return (
      <div className="p-6 space-y-6 max-w-5xl mx-auto">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              setViewMode('list');
              setEditingId(null);
              setForm(emptyBlog);
            }}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft size={16} />
            <span>Back to All Blogs</span>
          </button>
          <h1 className="text-xl font-bold text-slate-900">
            {editingId ? 'Edit Blog Article' : 'Add New Blog Article'}
          </h1>
        </div>

        {message && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
            {message}
          </div>
        )}

        <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Blog Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Slug *</label>
              <input
                type="text"
                required
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm"
              >
                <option value="draft">Draft</option>
                <option value="review">In Review</option>
                <option value="published">Published</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Featured Image URL</label>
              <input
                type="text"
                value={form.featuredImage}
                onChange={(e) => setForm({ ...form, featuredImage: e.target.value })}
                placeholder="https://..."
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Short Description</label>
            <textarea
              rows={2}
              value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Article Content *</label>
            <div className="bg-white rounded-lg overflow-hidden border border-slate-200">
              <ReactQuill
                theme="snow"
                value={form.content}
                onChange={(val) => setForm((prev) => ({ ...prev, content: val }))}
                className="[&_.ql-editor]:min-h-[340px]"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Author Name</label>
              <input
                type="text"
                value={form.authorName}
                onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Qualified Reviewer</label>
              <input
                type="text"
                value={form.reviewerName}
                onChange={(e) => setForm({ ...form, reviewerName: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold inline-flex items-center gap-2"
          >
            <Save size={16} />
            <span>{saving ? 'Saving...' : editingId ? 'Update & Back to Table' : 'Save & Back to Table'}</span>
          </button>
        </form>
      </div>
    );
  }

  const activeCount = blogs.filter((b) => b.status === 'published').length;
  const inactiveCount = blogs.length - activeCount;
  const totalViews = blogs.reduce((sum, b) => sum + (b.views || 0), 0);
  const totalPages = Math.max(1, Math.ceil(blogs.length / perPage));
  const paginatedBlogs = blogs.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FileText className="text-teal-600" size={24} />
            <span>Blog Management</span>
          </h1>
          <p className="text-sm text-slate-500">All articles with images, active/inactive toggle, stats, and pagination.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setDisplayMode('table')}
              className={`p-2 rounded-lg text-xs font-semibold ${displayMode === 'table' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
              title="Table View"
            >
              <List size={15} />
            </button>
            <button
              type="button"
              onClick={() => setDisplayMode('card')}
              className={`p-2 rounded-lg text-xs font-semibold ${displayMode === 'card' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
              title="Card View"
            >
              <LayoutGrid size={15} />
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setForm(emptyBlog);
              setViewMode('editor');
            }}
            className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold inline-flex items-center gap-1.5"
          >
            <Plus size={16} />
            <span>Add Blog</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500 font-semibold">Total Blogs</p>
          <p className="text-xl font-bold text-slate-900 mt-1">{blogs.length}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500 font-semibold">Active (Published)</p>
          <p className="text-xl font-bold text-emerald-600 mt-1">{activeCount}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500 font-semibold">Inactive (Draft/Review)</p>
          <p className="text-xl font-bold text-amber-600 mt-1">{inactiveCount}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500 font-semibold">Total Views</p>
          <p className="text-xl font-bold text-slate-900 mt-1">{totalViews}</p>
        </div>
      </div>

      {message && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium">
          {message}
        </div>
      )}

      {displayMode === 'card' ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {paginatedBlogs.map((b) => (
            <div key={b._id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between">
              <div>
                {b.featuredImage ? (
                  <img src={b.featuredImage} alt={b.title} className="w-full h-40 object-cover" />
                ) : (
                  <div className="w-full h-40 bg-slate-100 flex items-center justify-center text-xs text-slate-400">No Image</div>
                )}
                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase text-teal-600">{b.category}</span>
                    <button
                      type="button"
                      onClick={() => handleToggleActive(b)}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        b.status === 'published' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {b.status === 'published' ? 'Active' : 'Inactive'}
                    </button>
                  </div>
                  <h3 className="font-bold text-slate-800 text-sm line-clamp-2">{b.title}</h3>
                  <div className="flex items-center gap-3 text-xs text-slate-500 pt-1">
                    <span className="inline-flex items-center gap-1"><Eye size={13} /> {b.views || 0}</span>
                    <span className="inline-flex items-center gap-1"><Heart size={13} /> {b.likes || 0}</span>
                    <span className="inline-flex items-center gap-1"><Share2 size={13} /> {b.shares || 0}</span>
                  </div>
                </div>
              </div>
              <div className="px-4 py-3 border-t border-slate-100 flex justify-end gap-2">
                <button type="button" onClick={() => setPreviewBlog(b)} className="px-3 py-1.5 rounded-lg bg-teal-50 text-xs font-semibold text-teal-700 inline-flex items-center gap-1"><Eye size={13} /> View</button>
                <button type="button" onClick={() => handleEdit(b)} className="px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700">Edit</button>
                <button type="button" onClick={() => handleDelete(b._id)} className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"><Trash2 size={15} /></button>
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
                <th className="px-5 py-3.5">Image</th>
                <th className="px-4 py-3.5">Title</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Stats</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedBlogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                    No blogs yet. Click "Add Blog" to create your first article.
                  </td>
                </tr>
              ) : (
                paginatedBlogs.map((b) => (
                  <tr key={b._id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3">
                      {b.featuredImage ? (
                        <img src={b.featuredImage} alt={b.title} className="w-14 h-10 rounded-lg object-cover border border-slate-200" />
                      ) : (
                        <div className="w-14 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-[10px] text-slate-400">No Img</div>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-bold text-slate-800">{b.title}</p>
                      <p className="text-xs text-slate-400">/{b.slug}</p>
                    </td>
                    <td className="px-4 py-4 text-xs font-medium text-slate-600">{b.category}</td>
                    <td className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(b)}
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                          b.status === 'published' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {b.status === 'published' ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-600">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1"><Eye size={13} /> {b.views || 0}</span>
                        <span className="inline-flex items-center gap-1"><Heart size={13} /> {b.likes || 0}</span>
                        <span className="inline-flex items-center gap-1"><Share2 size={13} /> {b.shares || 0}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => setPreviewBlog(b)}
                        className="px-3 py-1.5 rounded-lg bg-teal-50 text-xs font-semibold text-teal-700 hover:bg-teal-100 inline-flex items-center gap-1"
                      >
                        <Eye size={13} /> View
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEdit(b)}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(b._id)}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 inline-flex"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-slate-500">Page {page} of {totalPages}</p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold disabled:opacity-50"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
      {/* Blog View Modal */}
      {previewBlog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto space-y-4">
            <button type="button" onClick={() => setPreviewBlog(null)} className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-700">
              <X size={20} />
            </button>
            <span className="inline-block px-3 py-1 rounded-full bg-teal-50 text-teal-700 text-xs font-bold uppercase">{previewBlog.category}</span>
            <h2 className="text-2xl font-bold text-slate-900">{previewBlog.title}</h2>
            <p className="text-xs text-slate-500">By {previewBlog.authorName} {previewBlog.reviewerName ? `• Reviewed by ${previewBlog.reviewerName}` : ''} • /{previewBlog.slug}</p>
            {previewBlog.featuredImage && (
              <img src={previewBlog.featuredImage} alt={previewBlog.title} className="w-full max-h-64 object-cover rounded-xl border border-slate-200" />
            )}
            <div className="prose prose-slate max-w-none text-sm leading-relaxed border-t border-slate-100 pt-4" dangerouslySetInnerHTML={{ __html: previewBlog.content }} />
          </div>
        </div>
      )}
    </div>
  );
}
