import { useMemo, useState } from 'react';
import {
  Shirt,
  Plus,
  Search,
  Pencil,
  Trash2,
  Sparkles,
  Filter,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '@/services/authContext';
import { useWardrobe } from '@/services/useWardrobe';
import {
  createWardrobeItem,
  updateWardrobeItem,
  deleteWardrobeItem,
  uploadWardrobeImage,
  loadDemoWardrobe,
} from '@/services/wardrobeService';
import type { WardrobeItem, Category, Season, Occasion } from '@/types';
import { CATEGORIES, SEASONS, OCCASIONS } from '@/types';
import Modal from '@/components/Modal';
import ImageUpload from '@/components/ImageUpload';
import EmptyState from '@/components/EmptyState';

const EMPTY_FORM = {
  name: '',
  category: 'Tops' as Category,
  primary_color: '',
  season: 'All Seasons' as Season,
  occasion: 'Casual' as Occasion,
};

export default function WardrobePage() {
  const { user } = useAuth();
  const { items, loading, refresh } = useWardrobe();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<WardrobeItem | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [demoLoading, setDemoLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<WardrobeItem | null>(null);

  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState<Category | 'All'>('All');
  const [filterOccasion, setFilterOccasion] = useState<Occasion | 'All'>('All');

  const filtered = useMemo(() => {
    return items.filter((i) => {
      if (filterCat !== 'All' && i.category !== filterCat) return false;
      if (filterOccasion !== 'All' && i.occasion !== filterOccasion) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          i.name.toLowerCase().includes(q) ||
          i.primary_color.toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, search, filterCat, filterOccasion]);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFile(null);
    setPreview(null);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (item: WardrobeItem) => {
    setEditing(item);
    setForm({
      name: item.name,
      category: item.category,
      primary_color: item.primary_color,
      season: item.season,
      occasion: item.occasion,
    });
    setFile(null);
    setPreview(item.image_url ?? null);
    setError(null);
    setModalOpen(true);
  };

  const onFile = (f: File) => {
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setError(null);
    try {
      let imageUrl = editing?.image_url ?? null;
      let storagePath = editing?.storage_path ?? null;
      if (file) {
        const uploaded = await uploadWardrobeImage(file, user.id);
        imageUrl = uploaded.url;
        storagePath = uploaded.path;
      }
      const payload = {
        name: form.name || 'Untitled',
        category: form.category,
        primary_color: form.primary_color || 'Unknown',
        season: form.season,
        occasion: form.occasion,
        image_url: imageUrl,
        storage_path: storagePath,
      };
      if (editing) {
        await updateWardrobeItem(editing.id, payload);
      } else {
        await createWardrobeItem(payload);
      }
      await refresh();
      setModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save item');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      await deleteWardrobeItem(confirmDelete);
      await refresh();
      setConfirmDelete(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete');
    }
  };

  const handleDemo = async () => {
    if (!user) return;
    setDemoLoading(true);
    try {
      await loadDemoWardrobe(user.id);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load demo');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold">Your Wardrobe</h1>
          <p className="text-neutral mt-1">{items.length} item{items.length !== 1 ? 's' : ''} in your closet</p>
        </div>
        <div className="flex gap-2">
          {items.length === 0 && (
            <button onClick={handleDemo} disabled={demoLoading} className="btn-secondary" data-testid="load-demo-wardrobe">
              <Sparkles size={16} /> {demoLoading ? 'Loading…' : 'Load Demo Wardrobe'}
            </button>
          )}
          <button onClick={openAdd} className="btn-primary" data-testid="add-item-btn">
            <Plus size={16} /> Add item
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 text-sm text-terracotta-600 bg-terracotta-50 border border-terracotta-200 rounded-xl px-4 py-3" data-testid="wardrobe-error">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral/60" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, color, category…"
            className="input pl-11"
            data-testid="wardrobe-search"
          />
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral/60 pointer-events-none" />
            <select
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value as Category | 'All')}
              className="input pl-9 pr-8 appearance-none"
              data-testid="filter-category"
            >
              <option value="All">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <select
            value={filterOccasion}
            onChange={(e) => setFilterOccasion(e.target.value as Occasion | 'All')}
            className="input pr-8 appearance-none"
            data-testid="filter-occasion"
          >
            <option value="All">All occasions</option>
            {OCCASIONS.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="card aspect-[4/5] animate-pulse bg-neutral-100/60" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Shirt}
            title={items.length === 0 ? 'Your wardrobe is empty' : 'No matches found'}
            description={
              items.length === 0
                ? 'Add your first clothing item or load a demo wardrobe to explore ClosetMuse.'
                : 'Try adjusting your search or filters.'
            }
            action={
              items.length === 0 ? (
                <div className="flex gap-3">
                  <button onClick={handleDemo} disabled={demoLoading} className="btn-secondary" data-testid="empty-load-demo">
                    <Sparkles size={16} /> Load demo wardrobe
                  </button>
                  <button onClick={openAdd} className="btn-primary" data-testid="empty-add-item">
                    <Plus size={16} /> Add item
                  </button>
                </div>
              ) : (
                <button onClick={() => { setSearch(''); setFilterCat('All'); setFilterOccasion('All'); }} className="btn-secondary">
                  Clear filters
                </button>
              )
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((item) => (
            <div key={item.id} className="card overflow-hidden group animate-fadeIn">
              <div className="aspect-[4/5] bg-canvas overflow-hidden relative">
                {item.image_url ? (
                  <img src={item.image_url} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Shirt size={32} className="text-neutral/30" />
                  </div>
                )}
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition">
                  <button
                    onClick={() => openEdit(item)}
                    className="w-8 h-8 rounded-lg bg-white/90 backdrop-blur flex items-center justify-center hover:bg-white shadow-soft"
                    data-testid={`edit-item-${item.id}`}
                    aria-label="Edit"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => setConfirmDelete(item)}
                    className="w-8 h-8 rounded-lg bg-white/90 backdrop-blur flex items-center justify-center hover:bg-terracotta-50 hover:text-terracotta-600 shadow-soft"
                    data-testid={`delete-item-${item.id}`}
                    aria-label="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="p-3">
                <p className="text-sm font-medium truncate">{item.name}</p>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs text-neutral">{item.category}</span>
                  <span className="text-xs text-ink/60">{item.primary_color}</span>
                </div>
                <div className="flex gap-1 mt-2">
                  <span className="chip-idle !text-[10px] !px-2 !py-0.5">{item.occasion}</span>
                  <span className="chip-idle !text-[10px] !px-2 !py-0.5">{item.season}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit item' : 'Add clothing item'} size="lg">
        <form onSubmit={submit} className="grid sm:grid-cols-2 gap-5" data-testid="item-form">
          <ImageUpload onFile={onFile} preview={preview} label="Clothing photo" />
          <div className="space-y-4">
            <div>
              <label className="label" htmlFor="name">Name</label>
              <input
                id="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input"
                placeholder="e.g. Linen Shirt"
                data-testid="form-name"
              />
            </div>
            <div>
              <label className="label" htmlFor="category">Category</label>
              <select
                id="category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as Category })}
                className="input"
                data-testid="form-category"
              >
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="color">Primary color</label>
              <input
                id="color"
                value={form.primary_color}
                onChange={(e) => setForm({ ...form, primary_color: e.target.value })}
                className="input"
                placeholder="e.g. Sage Green"
                data-testid="form-color"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label" htmlFor="season">Season</label>
                <select
                  id="season"
                  value={form.season}
                  onChange={(e) => setForm({ ...form, season: e.target.value as Season })}
                  className="input"
                  data-testid="form-season"
                >
                  {SEASONS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="occasion">Occasion</label>
                <select
                  id="occasion"
                  value={form.occasion}
                  onChange={(e) => setForm({ ...form, occasion: e.target.value as Occasion })}
                  className="input"
                  data-testid="form-occasion"
                >
                  {OCCASIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            </div>
          </div>
          <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-ghost" data-testid="form-cancel">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary" data-testid="form-submit">
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Add item'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete confirm */}
      <Modal open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Delete item?" size="sm">
        <p className="text-sm text-neutral mb-5">
          Are you sure you want to delete <span className="text-ink font-medium">{confirmDelete?.name}</span>? This cannot be undone.
        </p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setConfirmDelete(null)} className="btn-ghost" data-testid="delete-cancel">Cancel</button>
          <button onClick={handleDelete} className="btn-accent" data-testid="delete-confirm">Delete</button>
        </div>
      </Modal>
    </div>
  );
}
