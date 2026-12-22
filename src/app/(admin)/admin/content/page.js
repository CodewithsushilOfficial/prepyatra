'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  Plus,
  Search,
  FolderTree,
  Pencil,
  Trash2,
  Copy,
  CheckCircle2,
  EyeOff,
  RotateCcw,
  ChevronRight,
  X,
} from 'lucide-react';
import { Card, Badge, EmptyState } from '@/components/shared/ui';
import { useToast } from '@/components/shared/feedback/ToastProvider';
import DynamicFieldRenderer from '@/components/admin/cms/DynamicFieldRenderer';

export default function AdminUniversalContentPage() {
  const [items, setItems] = useState([]);
  const [contentTypes, setContentTypes] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    published: 0,
    draft: 0,
    unpublished: 0,
    archived: 0,
    deleted: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [parentTrail, setParentTrail] = useState([]); // [{ id, title }]
  const [selectedIds, setSelectedIds] = useState([]);

  // Create / Edit modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    contentTypeId: '',
    shortDescription: '',
    body: '',
    status: 'DRAFT',
    sortOrder: 0,
    fieldValues: {},
  });

  const { addToast } = useToast();
  const currentParentId = parentTrail.length > 0 ? parentTrail[parentTrail.length - 1].id : 'root';

  const loadContentTypes = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/content-types');
      const json = await res.json();
      setContentTypes(json.items || []);
    } catch {
      // Ignore
    }
  }, []);

  const loadContent = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        includeDeleted: String(includeDeleted),
      });
      if (!includeDeleted && !search.trim()) {
        params.set('parentId', currentParentId);
      }
      if (search.trim()) params.set('search', search.trim());
      if (statusFilter) params.set('status', statusFilter);
      if (typeFilter) params.set('contentTypeId', typeFilter);

      const res = await fetch(`/api/admin/content?${params.toString()}`);
      const json = await res.json();
      setItems(json.items || []);
      if (json.summary) setSummary(json.summary);
      setSelectedIds([]);
    } catch {
      addToast('Failed to load CMS content', 'error');
    } finally {
      setLoading(false);
    }
  }, [includeDeleted, currentParentId, search, statusFilter, typeFilter, addToast]);

  useEffect(() => {
    loadContentTypes();
  }, [loadContentTypes]);

  useEffect(() => {
    const t = setTimeout(loadContent, 200);
    return () => clearTimeout(t);
  }, [loadContent]);

  function openCreate() {
    setEditingItem(null);
    setForm({
      title: '',
      contentTypeId: contentTypes[0]?.id || '',
      shortDescription: '',
      body: '',
      status: 'DRAFT',
      sortOrder: items.length + 1,
      fieldValues: {},
    });
    setModalOpen(true);
  }

  async function openEdit(item) {
    setEditingItem(item);
    try {
      const res = await fetch(`/api/admin/content/${item.id}`);
      const json = await res.json();
      const full = json.item || item;
      const fvMap = {};
      for (const fv of full.fieldValues || []) {
        fvMap[fv.fieldId] = fv.value;
      }
      setForm({
        title: full.title || '',
        contentTypeId: full.contentTypeId || '',
        shortDescription: full.shortDescription || '',
        body: full.body || '',
        status: full.status || 'DRAFT',
        sortOrder: full.sortOrder ?? 0,
        fieldValues: fvMap,
      });
      setModalOpen(true);
    } catch {
      addToast('Failed to load content details', 'error');
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingItem) {
        const res = await fetch(`/api/admin/content/${editingItem.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });
        if (!res.ok) throw new Error('Failed to update content');
        addToast('Content updated', 'success');
      } else {
        const res = await fetch('/api/admin/content', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...form,
            parentId: currentParentId === 'root' ? null : currentParentId,
          }),
        });
        if (!res.ok) throw new Error('Failed to create content');
        addToast('Content created', 'success');
      }
      setModalOpen(false);
      loadContent();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleAction(id, action) {
    try {
      const method = action === 'delete' ? 'DELETE' : 'POST';
      const url =
        action === 'delete'
          ? `/api/admin/content/${id}`
          : `/api/admin/content/${id}/${action}`;
      const res = await fetch(url, { method });
      if (!res.ok) throw new Error(`Failed to ${action}`);
      addToast(`Content ${action}ed`, 'success');
      loadContent();
    } catch (err) {
      addToast(err.message, 'error');
    }
  }

  async function handleBulk(action) {
    if (selectedIds.length === 0) return;
    try {
      const res = await fetch('/api/admin/content/bulk-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ids: selectedIds }),
      });
      if (!res.ok) throw new Error('Bulk action failed');
      addToast(`Bulk ${action} completed`, 'success');
      loadContent();
    } catch (err) {
      addToast(err.message, 'error');
    }
  }

  const selectedType = contentTypes.find((ct) => ct.id === form.contentTypeId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-(--ink) flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[var(--brand-light)] text-[var(--brand)] flex items-center justify-center shrink-0">
              <FolderTree className="w-4 h-4" />
            </span>
            Universal Content CMS
          </h1>
          <p className="text-sm text-(--mute) mt-1">
            Manage hierarchical courses, subjects, topics, subtopics, questions, notes, and videos.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-dark)] px-4 py-2.5 text-xs font-semibold text-white transition-colors w-fit"
        >
          <Plus className="w-4 h-4" />
          Add New
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Total', val: summary.total },
          { label: 'Published', val: summary.published },
          { label: 'Draft', val: summary.draft },
          { label: 'Unpublished', val: summary.unpublished },
          { label: 'Archived', val: summary.archived },
          { label: 'Recycle Bin', val: summary.deleted },
        ].map((s) => (
          <Card key={s.label} className="p-3.5">
            <div className="text-[11px] font-medium text-(--mute)">{s.label}</div>
            <div className="text-xl font-bold text-(--ink) mt-1">{s.val}</div>
          </Card>
        ))}
      </div>

      {/* Breadcrumb Trail */}
      {!includeDeleted && (
        <div className="flex items-center gap-1.5 text-xs text-(--mute) flex-wrap">
          <button
            type="button"
            onClick={() => setParentTrail([])}
            className="font-semibold text-[var(--brand)] hover:underline"
          >
            All Root Content
          </button>
          {parentTrail.map((node, idx) => (
            <span key={node.id} className="flex items-center gap-1.5">
              <ChevronRight className="w-3.5 h-3.5" />
              <button
                type="button"
                onClick={() => setParentTrail(parentTrail.slice(0, idx + 1))}
                className="font-semibold text-(--ink) hover:underline"
              >
                {node.title}
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Filters & Bulk Actions */}
      <Card className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-(--mute) absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search content..."
              className="h-9 w-56 rounded-xl border border-(--line) bg-(--bg) pl-9 pr-3 text-xs text-(--ink)"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="h-9 rounded-xl border border-(--line) bg-(--bg) px-3 text-xs text-(--ink)"
          >
            <option value="">All Types</option>
            {contentTypes.map((ct) => (
              <option key={ct.id} value={ct.id}>
                {ct.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-xl border border-(--line) bg-(--bg) px-3 text-xs text-(--ink)"
          >
            <option value="">All Statuses</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="UNPUBLISHED">Unpublished</option>
            <option value="ARCHIVED">Archived</option>
          </select>

          <button
            type="button"
            onClick={() => setIncludeDeleted((v) => !v)}
            className={`h-9 px-3 rounded-xl text-xs font-semibold border transition-colors ${
              includeDeleted
                ? 'bg-red-500/10 border-red-500/40 text-red-500'
                : 'border-(--line) bg-(--bg) text-(--mute)'
            }`}
          >
            {includeDeleted ? 'Viewing Recycle Bin' : 'Recycle Bin'}
          </button>
        </div>

        {selectedIds.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-(--mute)">
              {selectedIds.length} selected:
            </span>
            {!includeDeleted ? (
              <>
                <button
                  type="button"
                  onClick={() => handleBulk('publish')}
                  className="px-2.5 py-1.5 rounded-lg bg-[var(--brand)] text-white text-xs font-semibold"
                >
                  Publish
                </button>
                <button
                  type="button"
                  onClick={() => handleBulk('unpublish')}
                  className="px-2.5 py-1.5 rounded-lg border border-(--line) text-xs font-semibold"
                >
                  Unpublish
                </button>
                <button
                  type="button"
                  onClick={() => handleBulk('delete')}
                  className="px-2.5 py-1.5 rounded-lg bg-red-500/10 text-red-500 text-xs font-semibold"
                >
                  Delete
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => handleBulk('restore')}
                className="px-2.5 py-1.5 rounded-lg bg-[var(--brand)] text-white text-xs font-semibold"
              >
                Restore
              </button>
            )}
          </div>
        )}
      </Card>

      {/* Content Table */}
      {loading ? (
        <Card className="p-6 space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-12 rounded-xl bg-(--bg) animate-pulse" />
          ))}
        </Card>
      ) : items.length === 0 ? (
        <EmptyState
          title="No content found"
          description="Click 'Add New' to create your first hierarchical content item."
        />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-(--line) text-[11px] font-semibold uppercase tracking-wider text-(--mute)">
                <th className="py-3 pl-4 pr-2 w-10">
                  <input
                    type="checkbox"
                    checked={selectedIds.length === items.length && items.length > 0}
                    onChange={(e) =>
                      setSelectedIds(e.target.checked ? items.map((i) => i.id) : [])
                    }
                  />
                </th>
                <th className="py-3 px-3">Title</th>
                <th className="py-3 px-3">Type</th>
                <th className="py-3 px-3">Children</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 pl-3 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-(--line)">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-(--bg)/60 transition-colors">
                  <td className="py-3 pl-4 pr-2">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(item.id)}
                      onChange={(e) =>
                        setSelectedIds((prev) =>
                          e.target.checked
                            ? [...prev, item.id]
                            : prev.filter((id) => id !== item.id)
                        )
                      }
                    />
                  </td>
                  <td className="py-3 px-3">
                    <button
                      type="button"
                      onClick={() =>
                        setParentTrail((prev) => [...prev, { id: item.id, title: item.title }])
                      }
                      className="font-semibold text-(--ink) hover:text-[var(--brand)] text-left"
                    >
                      {item.title}
                    </button>
                    {item.shortDescription && (
                      <div className="text-xs text-(--mute) line-clamp-1">
                        {item.shortDescription}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-3 text-xs text-(--mute)">
                    {item.contentType?.name || '—'}
                  </td>
                  <td className="py-3 px-3 text-xs text-(--mute)">
                    {item._count?.children || 0}
                  </td>
                  <td className="py-3 px-3">
                    <Badge
                      variant={
                        item.status === 'PUBLISHED'
                          ? 'success'
                          : item.status === 'UNPUBLISHED'
                          ? 'warning'
                          : 'default'
                      }
                    >
                      {item.status}
                    </Badge>
                  </td>
                  <td className="py-3 pl-3 pr-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      {!includeDeleted ? (
                        <>
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            title="Edit"
                            className="p-1.5 rounded-lg text-(--mute) hover:text-(--ink)"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAction(item.id, 'duplicate')}
                            title="Duplicate"
                            className="p-1.5 rounded-lg text-(--mute) hover:text-(--ink)"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          {item.status !== 'PUBLISHED' ? (
                            <button
                              type="button"
                              onClick={() => handleAction(item.id, 'publish')}
                              title="Publish"
                              className="p-1.5 rounded-lg text-(--mute) hover:text-[var(--brand)]"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleAction(item.id, 'unpublish')}
                              title="Unpublish"
                              className="p-1.5 rounded-lg text-(--mute) hover:text-amber-500"
                            >
                              <EyeOff className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleAction(item.id, 'delete')}
                            title="Move to Recycle Bin"
                            className="p-1.5 rounded-lg text-(--mute) hover:text-red-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleAction(item.id, 'restore')}
                          title="Restore"
                          className="p-1.5 rounded-lg text-[var(--brand)] hover:bg-[var(--brand-light)]"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {/* Universal Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-(--line) bg-(--panel) p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-(--ink)">
                {editingItem ? 'Edit Content' : 'Create New Content'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-(--mute) hover:text-(--ink)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {!editingItem && (
                <div>
                  <label className="block text-xs font-medium text-(--mute) mb-1">
                    Content Type
                  </label>
                  <select
                    required
                    value={form.contentTypeId}
                    onChange={(e) =>
                      setForm({ ...form, contentTypeId: e.target.value, fieldValues: {} })
                    }
                    className="w-full h-9 rounded-xl border border-(--line) bg-(--bg) px-3 text-sm text-(--ink)"
                  >
                    <option value="">Select Content Type...</option>
                    {contentTypes.map((ct) => (
                      <option key={ct.id} value={ct.id}>
                        {ct.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-(--mute) mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full h-9 rounded-xl border border-(--line) bg-(--bg) px-3 text-sm text-(--ink)"
                  placeholder="Enter title..."
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-(--mute) mb-1">
                  Short Description
                </label>
                <input
                  type="text"
                  value={form.shortDescription}
                  onChange={(e) =>
                    setForm({ ...form, shortDescription: e.target.value })
                  }
                  className="w-full h-9 rounded-xl border border-(--line) bg-(--bg) px-3 text-sm text-(--ink)"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-(--mute) mb-1">
                  Body / Rich Content
                </label>
                <textarea
                  rows={4}
                  value={form.body}
                  onChange={(e) => setForm({ ...form, body: e.target.value })}
                  className="w-full rounded-xl border border-(--line) bg-(--bg) p-3 text-sm text-(--ink)"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-(--mute) mb-1">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full h-9 rounded-xl border border-(--line) bg-(--bg) px-3 text-sm text-(--ink)"
                  >
                    <option value="DRAFT">DRAFT</option>
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="UNPUBLISHED">UNPUBLISHED</option>
                    <option value="ARCHIVED">ARCHIVED</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-(--mute) mb-1">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) =>
                      setForm({ ...form, sortOrder: Number(e.target.value) })
                    }
                    className="w-full h-9 rounded-xl border border-(--line) bg-(--bg) px-3 text-sm text-(--ink)"
                  />
                </div>
              </div>

              <DynamicFieldRenderer
                fields={selectedType?.fields || []}
                values={form.fieldValues}
                onChange={(fv) => setForm({ ...form, fieldValues: fv })}
              />

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-(--line) text-xs font-semibold text-(--ink)"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-dark)] text-xs font-semibold text-white disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingItem ? 'Save Changes' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
