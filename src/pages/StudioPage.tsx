import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Gem,
  Wand2,
  Shuffle,
  Bookmark,
  Loader2,
  Shirt,
  Check,
  X,
  UserRound,
} from 'lucide-react';
import { useWardrobe } from '@/services/useWardrobe';
import { useAuth } from '@/services/authContext';
import { generateTryOnImage, remixOutfit } from '@/services/aiService';
import { saveOutfitToLookbook } from '@/services/wardrobeService';
import type { Slot, WardrobeItem, OutfitSuggestion } from '@/types';
import { SLOTS, GENDER_OPTIONS, BODY_OPTIONS, SKIN_TONE_OPTIONS } from '@/types';
import AiModeBadge from '@/components/AiModeBadge';
import Modal from '@/components/Modal';
import EmptyState from '@/components/EmptyState';

type SlotState = { slot: Slot; item: WardrobeItem | null };

const SLOT_LABELS: Record<Slot, string> = {
  Top: 'Top',
  Bottom: 'Bottom',
  Outerwear: 'Outerwear',
  Footwear: 'Footwear',
  Accessory: 'Accessory',
  Dress: 'Dress',
};

export default function StudioPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, refreshProfile, updateProfile } = useAuth();
  const { items, loading } = useWardrobe();

  const incomingOutfit = (location.state as { outfit?: OutfitSuggestion } | null)?.outfit ?? null;

  const [slots, setSlots] = useState<SlotState[]>(
    SLOTS.map((slot) => ({ slot, item: null })),
  );
  const [tryOnImage, setTryOnImage] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [pickerSlot, setPickerSlot] = useState<Slot | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [presetOpen, setPresetOpen] = useState(false);
  const [preset, setPreset] = useState({
    gender: profile?.gender_presentation ?? 'neutral',
    body: profile?.body_type ?? 'average',
    skin: profile?.skin_tone ?? 'medium',
  });

  // Hydrate from incoming stylist outfit
  useEffect(() => {
    if (incomingOutfit && items.length) {
      const byId = new Map(items.map((i) => [i.id, i]));
      const next: SlotState[] = SLOTS.map((slot) => {
        const found = incomingOutfit.slots.find((s) => s.slot === slot);
        return { slot, item: found?.item ? byId.get(found.item.id) ?? null : null };
      });
      setSlots(next);
      // clear incoming state so refresh doesn't re-apply
      navigate(location.pathname, { replace: true, state: null });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, incomingOutfit]);

  useEffect(() => {
    setPreset({
      gender: profile?.gender_presentation ?? 'neutral',
      body: profile?.body_type ?? 'average',
      skin: profile?.skin_tone ?? 'medium',
    });
  }, [profile]);

  const filledCount = slots.filter((s) => s.item).length;
  const canGenerate = filledCount >= 1;

  const generate = async () => {
    if (!canGenerate) return;
    setGenerating(true);
    try {
      const img = await generateTryOnImage({ profile, slots });
      setTryOnImage(img);
    } finally {
      setGenerating(false);
    }
  };

  const handleRemix = () => {
    if (items.length < 2) return;
    setSlots((prev) => remixOutfit(items, prev));
    setTryOnImage(null);
  };

  const swapItem = (slot: Slot, item: WardrobeItem | null) => {
    setSlots((prev) => prev.map((s) => (s.slot === slot ? { ...s, item } : s)));
    setTryOnImage(null);
    setPickerSlot(null);
  };

  const saveLook = async () => {
    setSaving(true);
    try {
      await saveOutfitToLookbook({
        name: `Studio Look · ${new Date().toLocaleDateString()}`,
        occasion: 'Casual',
        vibe: '',
        notes: '',
        slots: slots.map((s) => ({ slot: s.slot, item_id: s.item?.id ?? null })),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  const savePreset = async () => {
    await updateProfile({
      gender_presentation: preset.gender,
      body_type: preset.body,
      skin_tone: preset.skin,
    });
    await refreshProfile();
    setPresetOpen(false);
    setTryOnImage(null);
  };

  const pickerItems = useMemo(() => {
    if (!pickerSlot) return [];
    const catMap: Partial<Record<Slot, WardrobeItem['category']>> = {
      Top: 'Tops', Bottom: 'Bottoms', Outerwear: 'Outerwear',
      Footwear: 'Footwear', Accessory: 'Accessories', Dress: 'Dresses',
    };
    const cat = catMap[pickerSlot];
    return items.filter((i) => i.category === cat);
  }, [pickerSlot, items]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="animate-spin text-neutral" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="space-y-6 animate-fadeIn">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="font-display text-3xl font-semibold">Try-On Studio</h1>
            <p className="text-neutral mt-1">Preview outfits on a virtual model.</p>
          </div>
          <AiModeBadge type="tryon" />
        </div>
        <div className="card">
          <EmptyState
            icon={Shirt}
            title="Your wardrobe is empty"
            description="Add clothing items or load the demo wardrobe to start using the Try-On Studio."
            action={
              <button onClick={() => navigate('/wardrobe')} className="btn-primary" data-testid="studio-goto-wardrobe">
                Go to wardrobe
              </button>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">Try-On Studio</h1>
          <p className="text-neutral mt-1">Customize and preview your outfit on an AI model.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setPresetOpen(true)} className="btn-secondary" data-testid="model-preset">
            <UserRound size={16} /> Model preset
          </button>
          <AiModeBadge type="tryon" />
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left: Model canvas */}
        <div className="card overflow-hidden lg:sticky lg:top-6 self-start">
          <div className="aspect-[4/5] sm:aspect-square bg-gradient-to-br from-sage-50 to-canvas relative flex items-center justify-center">
            {generating ? (
              <div className="flex flex-col items-center gap-3 text-neutral">
                <Loader2 size={28} className="animate-spin" />
                <p className="text-sm">Rendering your model…</p>
              </div>
            ) : tryOnImage ? (
              <img src={tryOnImage} alt="AI try-on preview" className="w-full h-full object-contain animate-scaleIn" data-testid="tryon-image" />
            ) : (
              <div className="flex flex-col items-center gap-3 text-neutral/60">
                <div className="w-20 h-20 rounded-full bg-white border border-neutral-200 flex items-center justify-center">
                  <Gem size={32} className="text-sage-400" />
                </div>
                <p className="text-sm">Your virtual model will appear here</p>
                <p className="text-xs text-neutral/50">Fill slots and hit Generate</p>
              </div>
            )}
          </div>
          <div className="p-5 flex gap-3">
            <button
              onClick={generate}
              disabled={!canGenerate || generating}
              className="btn-primary flex-1"
              data-testid="generate-tryon"
            >
              {generating ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
              Generate AI Try-On
            </button>
            <button onClick={handleRemix} disabled={items.length < 2} className="btn-secondary" data-testid="remix-outfit">
              <Shuffle size={16} /> Remix
            </button>
          </div>
        </div>

        {/* Right: Outfit customizer */}
        <div className="space-y-4">
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl font-semibold">Outfit Customizer</h2>
              <span className="text-xs text-neutral">{filledCount}/{slots.length} slots filled</span>
            </div>
            <div className="space-y-3">
              {slots.map((s) => (
                <button
                  key={s.slot}
                  onClick={() => setPickerSlot(s.slot)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl border border-neutral-200 hover:border-sage-300 hover:bg-sage-50/40 transition text-left group"
                  data-testid={`slot-${s.slot.toLowerCase()}`}
                >
                  <div className="w-14 h-14 rounded-lg overflow-hidden bg-canvas border border-neutral-100 shrink-0">
                    {s.item?.image_url ? (
                      <img src={s.item.image_url} alt={s.item.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Shirt size={18} className="text-neutral/30" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-neutral uppercase tracking-wide">{SLOT_LABELS[s.slot]}</p>
                    <p className="text-sm font-medium truncate">{s.item?.name ?? 'Empty — tap to choose'}</p>
                    {s.item && <p className="text-xs text-neutral">{s.item.primary_color}</p>}
                  </div>
                  {s.item && (
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => { e.stopPropagation(); swapItem(s.slot, null); }}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); swapItem(s.slot, null); } }}
                      className="p-1.5 rounded-lg text-neutral/40 hover:text-terracotta-600 hover:bg-terracotta-50 transition"
                      data-testid={`clear-slot-${s.slot.toLowerCase()}`}
                    >
                      <X size={15} />
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={saveLook}
            disabled={filledCount === 0 || saving}
            className="btn-accent w-full"
            data-testid="save-to-lookbook"
          >
            {saved ? <><Check size={16} /> Saved to Lookbook</> : <><Bookmark size={16} /> {saving ? 'Saving…' : 'Save to Lookbook'}</>}
          </button>
        </div>
      </div>

      {/* Slot picker modal */}
      <Modal
        open={!!pickerSlot}
        onClose={() => setPickerSlot(null)}
        title={`Choose ${pickerSlot ? SLOT_LABELS[pickerSlot] : ''}`}
        size="lg"
      >
        {pickerItems.length === 0 ? (
          <EmptyState
            icon={Shirt}
            title="No items for this slot"
            description="Add clothing in this category to your wardrobe to fill this slot."
            action={
              <button onClick={() => navigate('/wardrobe')} className="btn-primary" data-testid="picker-goto-wardrobe">
                Add items
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[60vh] overflow-y-auto">
            {pickerItems.map((item) => (
              <button
                key={item.id}
                onClick={() => pickerSlot && swapItem(pickerSlot, item)}
                className="rounded-xl border border-neutral-200 hover:border-ink hover:shadow-soft transition overflow-hidden text-left"
                data-testid={`pick-item-${item.id}`}
              >
                <div className="aspect-square bg-canvas">
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Shirt size={20} className="text-neutral/30" />
                    </div>
                  )}
                </div>
                <div className="p-2.5">
                  <p className="text-sm font-medium truncate">{item.name}</p>
                  <p className="text-xs text-neutral">{item.primary_color}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </Modal>

      {/* Model preset modal */}
      <Modal open={presetOpen} onClose={() => setPresetOpen(false)} title="AI Model Preset" size="md">
        <div className="space-y-5" data-testid="preset-form">
          <div>
            <label className="label">Gender presentation</label>
            <div className="flex gap-2">
              {GENDER_OPTIONS.map((g) => (
                <button
                  key={g}
                  onClick={() => setPreset((p) => ({ ...p, gender: g }))}
                  className={preset.gender === g ? 'chip-active' : 'chip-idle'}
                  data-testid={`preset-gender-${g}`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label">Body type</label>
            <div className="flex flex-wrap gap-2">
              {BODY_OPTIONS.map((b) => (
                <button
                  key={b}
                  onClick={() => setPreset((p) => ({ ...p, body: b }))}
                  className={preset.body === b ? 'chip-active' : 'chip-idle'}
                  data-testid={`preset-body-${b}`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label">Skin tone</label>
            <div className="flex flex-wrap gap-2 items-center">
              {SKIN_TONE_OPTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => setPreset((p) => ({ ...p, skin: s }))}
                  className={`flex items-center gap-2 ${preset.skin === s ? 'chip-active' : 'chip-idle'}`}
                  data-testid={`preset-skin-${s}`}
                >
                  <span
                    className="w-4 h-4 rounded-full border border-black/10"
                    style={{ background: { light: '#F3D9C0', fair: '#EBC4A0', medium: '#D9A47A', tan: '#C08560', deep: '#8B5A3C' }[s] }}
                  />
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setPresetOpen(false)} className="btn-ghost" data-testid="preset-cancel">Cancel</button>
            <button onClick={savePreset} className="btn-primary" data-testid="preset-save">Save preset</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
