import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark, Gem, Loader2, Shirt, Sparkles, Trash2 } from 'lucide-react';
import { fetchLookbook, deleteLookbookOutfit } from '@/services/wardrobeService';
import { useWardrobe } from '@/services/useWardrobe';
import type { LookbookOutfit, Occasion, OutfitSuggestion, Slot, WardrobeItem } from '@/types';
import EmptyState from '@/components/EmptyState';

export default function LookbookPage() {
  const navigate = useNavigate();
  const { items: wardrobeItems, loading: wardrobeLoading } = useWardrobe();
  const [looks, setLooks] = useState<LookbookOutfit[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadLooks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchLookbook();
      setLooks(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLooks();
  }, [loadLooks]);

  const itemsById = useMemo(
    () => new Map<string, WardrobeItem>(wardrobeItems.map((i) => [i.id, i])),
    [wardrobeItems],
  );

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteLookbookOutfit(id);
      setLooks((prev) => prev.filter((l) => l.id !== id));
    } finally {
      setDeletingId(null);
    }
  };

  const openInStudio = (look: LookbookOutfit) => {
    const outfit: OutfitSuggestion = {
      id: look.id,
      name: look.name,
      occasion: (look.occasion as Occasion) || 'Casual',
      vibe: look.vibe || '',
      explanation: look.notes || '',
      slots: (look.items ?? []).map((entry) => ({
        slot: entry.slot as Slot,
        item: entry.item_id ? itemsById.get(entry.item_id) ?? null : null,
      })),
    };
    navigate('/studio', { state: { outfit } });
  };

  if (loading || wardrobeLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="animate-spin text-neutral" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold">Saved Lookbook</h1>
          <p className="text-neutral mt-1">
            {looks.length} saved look{looks.length !== 1 ? 's' : ''} in your collection
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => navigate('/stylist')}
            className="btn-secondary"
            data-testid="lookbook-goto-stylist"
          >
            <Sparkles size={16} /> AI Stylist
          </button>
          <button
            onClick={() => navigate('/studio')}
            className="btn-primary"
            data-testid="lookbook-goto-studio"
          >
            <Gem size={16} /> Try-On Studio
          </button>
        </div>
      </div>

      {looks.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Bookmark}
            title="Your lookbook is empty"
            description="Save outfits from the AI Stylist or customize a look in the Try-On Studio to build your personal lookbook."
            action={
              <div className="flex gap-3">
                <button
                  onClick={() => navigate('/stylist')}
                  className="btn-primary"
                  data-testid="empty-lookbook-stylist"
                >
                  <Sparkles size={16} /> Go to AI Stylist
                </button>
                <button
                  onClick={() => navigate('/studio')}
                  className="btn-secondary"
                  data-testid="empty-lookbook-studio"
                >
                  <Gem size={16} /> Open Studio
                </button>
              </div>
            }
          />
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5" data-testid="lookbook-grid">
          {looks.map((look) => {
            const resolvedSlots = (look.items ?? []).map((entry) => ({
              slot: entry.slot,
              item: entry.item_id ? itemsById.get(entry.item_id) ?? null : null,
            }));
            const filledItems = resolvedSlots.filter((s) => s.item);

            return (
              <article
                key={look.id}
                className="card overflow-hidden flex flex-col animate-fadeIn"
                data-testid={`lookbook-card-${look.id}`}
              >
                <div className="p-5 border-b border-neutral-100">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-neutral">
                      {new Date(look.created_at).toLocaleDateString()}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {look.occasion && (
                        <span className="chip-idle !text-[10px] !px-2 !py-0.5">
                          {look.occasion}
                        </span>
                      )}
                      {look.vibe && (
                        <span className="chip-idle !text-[10px] !px-2 !py-0.5">
                          {look.vibe}
                        </span>
                      )}
                    </div>
                  </div>
                  <h2 className="font-display text-xl font-semibold mt-1.5 truncate">
                    {look.name}
                  </h2>
                </div>

                <div className="p-5 space-y-3 flex-1">
                  {filledItems.length > 0 ? (
                    <div className="grid grid-cols-3 gap-2">
                      {filledItems.slice(0, 6).map((s) => (
                        <div
                          key={`${look.id}-${s.slot}`}
                          className="aspect-square rounded-lg overflow-hidden bg-canvas border border-neutral-100"
                        >
                          {s.item?.image_url ? (
                            <img
                              src={s.item.image_url}
                              alt={s.item.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Shirt size={16} className="text-neutral/30" />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-xl bg-canvas border border-neutral-100 py-6 flex items-center justify-center text-xs text-neutral">
                      No linked wardrobe pieces
                    </div>
                  )}

                  <div className="space-y-1.5">
                    {resolvedSlots.map((s) => (
                      <div
                        key={`${look.id}-row-${s.slot}`}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="text-neutral">{s.slot}</span>
                        <span className="text-ink/80 font-medium truncate ml-2">
                          {s.item?.name ?? '—'}
                        </span>
                      </div>
                    ))}
                  </div>

                  {look.notes && (
                    <p className="text-xs text-ink/70 leading-relaxed pt-2 border-t border-neutral-100">
                      {look.notes}
                    </p>
                  )}
                </div>

                <div className="p-5 pt-0 flex gap-2">
                  <button
                    onClick={() => openInStudio(look)}
                    className="btn-primary flex-1 text-sm"
                    data-testid={`lookbook-tryon-${look.id}`}
                  >
                    <Gem size={14} /> Open in Studio
                  </button>
                  <button
                    onClick={() => handleDelete(look.id)}
                    disabled={deletingId === look.id}
                    className="btn-ghost text-terracotta-600 hover:bg-terracotta-50 px-3"
                    data-testid={`lookbook-delete-${look.id}`}
                    aria-label={`Delete ${look.name}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
