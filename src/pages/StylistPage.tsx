import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Wand2,
  Bookmark,
  Gem,
  AlertCircle,
  Loader2,
  Shirt,
} from 'lucide-react';
import { useWardrobe } from '@/services/useWardrobe';
import { useAuth } from '@/services/authContext';
import { generateOutfitSuggestions } from '@/services/aiService';
import { saveOutfitToLookbook } from '@/services/wardrobeService';
import type { OutfitSuggestion, Occasion } from '@/types';
import { OCCASIONS } from '@/types';
import AiModeBadge from '@/components/AiModeBadge';
import EmptyState from '@/components/EmptyState';

const VIBES = ['Minimalist', 'Streetwear', 'Formal', 'Bohemian', 'Classic', 'Sporty', 'Edgy', 'Romantic'];
const WEATHERS = ['Sunny', 'Mild', 'Cool', 'Cold', 'Rainy'];

export default function StylistPage() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { items, loading } = useWardrobe();
  const [occasion, setOccasion] = useState<Occasion>('Casual');
  const [weather, setWeather] = useState('Mild');
  const [vibe, setVibe] = useState('Minimalist');
  const [anchorId, setAnchorId] = useState<string>('');
  const [generating, setGenerating] = useState(false);
  const [outfits, setOutfits] = useState<OutfitSuggestion[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [generatingFor, setGeneratingFor] = useState(false);

  const generate = async () => {
    if (items.length < 2) return;
    setGenerating(true);
    setError(null);
    try {
      const results = await generateOutfitSuggestions({
        occasion,
        weather,
        vibe,
        anchorItemId: anchorId || null,
        items,
        profile,
      });
      setOutfits(results);
      if (results.length === 0) {
        setError('Not enough variety in your wardrobe for this occasion. Try adding more items or changing the occasion.');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to generate outfits');
    } finally {
      setGenerating(false);
    }
  };

  const saveLook = async (outfit: OutfitSuggestion) => {
    setGeneratingFor(true);
    try {
      await saveOutfitToLookbook({
        name: outfit.name,
        occasion: outfit.occasion,
        vibe: outfit.vibe,
        notes: outfit.explanation,
        slots: outfit.slots.map((s) => ({ slot: s.slot, item_id: s.item?.id ?? null })),
      });
      setSavedId(outfit.id);
      setTimeout(() => setSavedId(null), 2000);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save look');
    } finally {
      setGeneratingFor(false);
    }
  };

  const tryOn = (outfit: OutfitSuggestion) => {
    navigate('/studio', { state: { outfit } });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="animate-spin text-neutral" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">AI Outfit Stylist</h1>
          <p className="text-neutral mt-1">Get curated looks built from your own wardrobe.</p>
        </div>
        <AiModeBadge />
      </div>

      {items.length < 2 ? (
        <div className="card">
          <EmptyState
            icon={Shirt}
            title="Not enough wardrobe items"
            description="You need at least 2 items in your wardrobe for the stylist to work. Add a few pieces or load the demo wardrobe."
            action={
              <button onClick={() => navigate('/wardrobe')} className="btn-primary" data-testid="stylist-goto-wardrobe">
                Go to wardrobe
              </button>
            }
          />
        </div>
      ) : (
        <>
          {/* Controls */}
          <div className="card p-6 space-y-5">
            <div>
              <label className="label">Occasion</label>
              <div className="flex flex-wrap gap-2">
                {OCCASIONS.map((o) => (
                  <button
                    key={o}
                    onClick={() => setOccasion(o)}
                    className={occasion === o ? 'chip-active' : 'chip-idle'}
                    data-testid={`occasion-${o.toLowerCase()}`}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className="label">Weather</label>
                <div className="flex flex-wrap gap-2">
                  {WEATHERS.map((w) => (
                    <button
                      key={w}
                      onClick={() => setWeather(w)}
                      className={weather === w ? 'chip-active' : 'chip-idle'}
                      data-testid={`weather-${w.toLowerCase()}`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="label">Style Vibe</label>
                <div className="flex flex-wrap gap-2">
                  {VIBES.map((v) => (
                    <button
                      key={v}
                      onClick={() => setVibe(v)}
                      className={vibe === v ? 'chip-active' : 'chip-idle'}
                      data-testid={`vibe-${v.toLowerCase()}`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="label">Anchor item (optional)</label>
              <select
                value={anchorId}
                onChange={(e) => setAnchorId(e.target.value)}
                className="input"
                data-testid="anchor-select"
              >
                <option value="">No anchor — surprise me</option>
                {items.map((i) => (
                  <option key={i.id} value={i.id}>{i.name} ({i.category})</option>
                ))}
              </select>
            </div>

            <button
              onClick={generate}
              disabled={generating}
              className="btn-primary w-full sm:w-auto"
              data-testid="generate-outfits"
            >
              {generating ? (
                <><Loader2 size={16} className="animate-spin" /> Curating looks…</>
              ) : (
                <><Wand2 size={16} /> Generate 3 outfits</>
              )}
            </button>
          </div>

          {error && (
            <div className="flex items-start gap-2 text-sm text-terracotta-600 bg-terracotta-50 border border-terracotta-200 rounded-xl px-4 py-3" data-testid="stylist-error">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Results */}
          {outfits.length > 0 && (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-semibold flex items-center gap-2">
                <Sparkles size={20} className="text-sage-500" /> Suggested looks
              </h2>
              <div className="grid lg:grid-cols-3 gap-5">
                {outfits.map((outfit, idx) => (
                  <div key={outfit.id} className="card overflow-hidden animate-fadeIn flex flex-col" data-testid={`outfit-card-${idx}`}>
                    <div className="p-5 border-b border-neutral-100">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-sage-600 uppercase tracking-wide">Look {idx + 1}</span>
                        <span className="chip-idle !text-[10px]">{outfit.occasion}</span>
                      </div>
                      <h3 className="font-display text-xl font-semibold mt-1">{outfit.name}</h3>
                    </div>

                    {/* Item thumbnails */}
                    <div className="p-5 space-y-3 flex-1">
                      <div className="grid grid-cols-3 gap-2">
                        {outfit.slots.filter((s) => s.item).slice(0, 6).map((s) => (
                          <div key={s.slot} className="aspect-square rounded-lg overflow-hidden bg-canvas border border-neutral-100">
                            {s.item?.image_url ? (
                              <img src={s.item.image_url} alt={s.item.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Shirt size={16} className="text-neutral/30" />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                      <div className="space-y-1.5">
                        {outfit.slots.map((s) => (
                          <div key={s.slot} className="flex items-center justify-between text-xs">
                            <span className="text-neutral">{s.slot}</span>
                            <span className="text-ink/80 font-medium truncate ml-2">{s.item?.name ?? '—'}</span>
                          </div>
                        ))}
                      </div>
                      <p className="text-sm text-ink/70 leading-relaxed pt-2 border-t border-neutral-100">
                        {outfit.explanation}
                      </p>
                    </div>

                    <div className="p-5 pt-0 flex gap-2">
                      <button
                        onClick={() => saveLook(outfit)}
                        disabled={generatingFor || savedId === outfit.id}
                        className="btn-secondary flex-1 text-sm"
                        data-testid={`save-look-${idx}`}
                      >
                        {savedId === outfit.id ? (
                          <><Bookmark size={14} className="fill-current" /> Saved</>
                        ) : (
                          <><Bookmark size={14} /> Save</>
                        )}
                      </button>
                      <button
                        onClick={() => tryOn(outfit)}
                        className="btn-primary flex-1 text-sm"
                        data-testid={`tryon-look-${idx}`}
                      >
                        <Gem size={14} /> Try on
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
