import type { WardrobeItem, OutfitSuggestion, Occasion, Slot, Category, Profile } from '@/types';
import { SLOTS } from '@/types';

const GEMINI_KEY = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
const VTON_KEY = import.meta.env.VITE_VTON_API_KEY as string | undefined;

export function getAiMode(): 'live' | 'demo' {
  return GEMINI_KEY ? 'live' : 'demo';
}

export function getTryOnMode(): 'live' | 'demo' {
  return VTON_KEY ? 'live' : 'demo';
}

// ---------- Category / slot mapping ----------
const CATEGORY_TO_SLOT: Record<Category, Slot> = {
  Tops: 'Top',
  Bottoms: 'Bottom',
  Outerwear: 'Outerwear',
  Dresses: 'Dress',
  Footwear: 'Footwear',
  Accessories: 'Accessory',
};

function itemsByCategory(items: WardrobeItem[], cat: Category): WardrobeItem[] {
  return items.filter((i) => i.category === cat);
}

function pick<T>(arr: T[], n = 1): T[] {
  if (arr.length <= n) return [...arr];
  const copy = [...arr];
  const out: T[] = [];
  for (let i = 0; i < n && copy.length; i++) {
    const idx = Math.floor(Math.random() * copy.length);
    out.push(copy.splice(idx, 1)[0]);
  }
  return out;
}

// ---------- Color harmony ----------
const NEUTRAL_COLORS = ['white', 'black', 'ivory', 'grey', 'gray', 'charcoal', 'beige', 'camel', 'oatmeal', 'nude', 'cream', 'tan'];
const EARTH_TONES = ['brown', 'olive', 'camel', 'terracotta', 'rust', 'sage', 'mustard'];

function colorFamily(color: string): 'neutral' | 'earth' | 'cool' | 'warm' | 'bold' {
  const c = color.toLowerCase();
  if (NEUTRAL_COLORS.some((n) => c.includes(n))) return 'neutral';
  if (EARTH_TONES.some((n) => c.includes(n))) return 'earth';
  if (['blue', 'indigo', 'navy', 'teal', 'slate'].some((n) => c.includes(n))) return 'cool';
  if (['red', 'orange', 'pink', 'coral', 'yellow'].some((n) => c.includes(n))) return 'warm';
  if (['green', 'purple', 'violet', 'emerald'].some((n) => c.includes(n))) return 'bold';
  return 'neutral';
}

function harmonyScore(items: (WardrobeItem | null)[]): number {
  const families = new Set(
    items.filter(Boolean).map((i) => colorFamily((i as WardrobeItem).primary_color)),
  );
  if (families.size <= 1) return 5;
  if (families.size === 2 && (families.has('neutral') || families.has('earth'))) return 4;
  if (families.size === 2) return 3;
  if (families.size === 3 && families.has('neutral')) return 3;
  return 2;
}

function occasionMatch(item: WardrobeItem, occasion: Occasion): boolean {
  if (item.occasion === occasion) return true;
  // flexible fallbacks
  if (occasion === 'Casual') return true;
  if (occasion === 'Work') return item.occasion === 'Casual' || item.occasion === 'Work';
  if (occasion === 'Party') return item.occasion === 'Party' || item.occasion === 'Festive';
  if (occasion === 'Festive') return item.occasion === 'Festive' || item.occasion === 'Party';
  return false;
}

// ---------- Demo outfit generation ----------
export interface StylistRequest {
  occasion: Occasion;
  weather?: string;
  vibe?: string;
  anchorItemId?: string | null;
  items: WardrobeItem[];
  profile?: Profile | null;
}

function buildOutfit(
  items: WardrobeItem[],
  occasion: Occasion,
  vibe: string,
  anchor?: WardrobeItem,
  weather?: string,
  profile?: Profile | null,
): OutfitSuggestion | null {
  const occasionItems = items.filter((i) => occasionMatch(i, occasion));
  const pool = occasionItems.length >= 3 ? occasionItems : items;
  if (pool.length < 2) return null;

  const tops = itemsByCategory(pool, 'Tops');
  const bottoms = itemsByCategory(pool, 'Bottoms');
  const outer = itemsByCategory(pool, 'Outerwear');
  const shoes = itemsByCategory(pool, 'Footwear');
  const acc = itemsByCategory(pool, 'Accessories');
  const dresses = itemsByCategory(pool, 'Dresses');

  let chosenTop: WardrobeItem | undefined;
  let chosenBottom: WardrobeItem | undefined;
  let chosenDress: WardrobeItem | undefined;
  let chosenOuter: WardrobeItem | undefined;
  let chosenShoe: WardrobeItem | undefined;
  let chosenAcc: WardrobeItem | undefined;

  if (anchor) {
    const slot = CATEGORY_TO_SLOT[anchor.category];
    if (slot === 'Top') chosenTop = anchor;
    else if (slot === 'Bottom') chosenBottom = anchor;
    else if (slot === 'Outerwear') chosenOuter = anchor;
    else if (slot === 'Footwear') chosenShoe = anchor;
    else if (slot === 'Accessory') chosenAcc = anchor;
    else if (slot === 'Dress') chosenDress = anchor;
  }

  if (!chosenDress) {
    if (!chosenTop && tops.length) chosenTop = pick(tops, 1)[0];
    if (!chosenBottom && bottoms.length) chosenBottom = pick(bottoms, 1)[0];
  } else {
    // dress outfit: skip top/bottom
  }

  const outerChance =
    weather === 'Cold' || weather === 'Rainy' ? 0.95 : weather === 'Sunny' ? 0.15 : 0.6;
  if (!chosenOuter && outer.length && Math.random() < outerChance) chosenOuter = pick(outer, 1)[0];
  if (!chosenShoe && shoes.length) chosenShoe = pick(shoes, 1)[0];
  if (!chosenAcc && acc.length && Math.random() > 0.4) chosenAcc = pick(acc, 1)[0];

  const slots: OutfitSuggestion['slots'] = [];
  if (chosenDress) {
    slots.push({ slot: 'Dress', item: chosenDress });
  } else {
    slots.push({ slot: 'Top', item: chosenTop ?? null });
    slots.push({ slot: 'Bottom', item: chosenBottom ?? null });
  }
  slots.push({ slot: 'Outerwear', item: chosenOuter ?? null });
  slots.push({ slot: 'Footwear', item: chosenShoe ?? null });
  slots.push({ slot: 'Accessory', item: chosenAcc ?? null });

  const score = harmonyScore(slots.map((s) => s.item));
  const filled = slots.filter((s) => s.item).length;
  if (filled < 2) return null;

  const families = Array.from(
    new Set(slots.filter((s) => s.item).map((s) => colorFamily((s.item as WardrobeItem).primary_color))),
  );

  const colorNote =
    families.length <= 1
      ? 'A monochromatic palette for a pulled-together, confident silhouette.'
      : families.includes('neutral')
        ? 'A balanced mix anchored by neutrals so the accent piece feels intentional.'
        : 'A complementary palette that keeps the eye moving without clashing.';

  const layerNote = chosenOuter
    ? chosenDress
      ? 'The outerwear defines the waistline — keep it unbuttoned to let the dress breathe.'
      : weather === 'Cold' || weather === 'Rainy'
        ? `Structured outerwear keeps you ready for ${weather.toLowerCase()} weather while adding depth.`
        : 'Layering the outerwear over the base adds depth; play with sleeve cuffs for polish.'
    : weather === 'Sunny'
      ? 'Skipping outerwear keeps the silhouette breathable for sunny weather.'
      : 'No outer layer keeps the look light and breathable — great for indoor or warm settings.';

  const occasionNote: Record<Occasion, string> = {
    Casual: 'Relaxed proportions keep this effortlessly daytime-ready.',
    Work: 'Clean lines and restrained color signal quiet professionalism.',
    Party: 'A statement accessory elevates the look for evening energy.',
    Festive: 'Rich tones and considered detailing mark a celebratory mood.',
  };

  const styleHint =
    profile?.style_preferences?.length && !vibe
      ? ` Tuned to your ${profile.style_preferences[0].toLowerCase()} aesthetic.`
      : '';

  const explanation = `${colorNote} ${layerNote} ${occasionNote[occasion]}${styleHint}`.trim();

  const names = [
    `${vibe || occasion} Edit`,
    `${anchor?.name ?? 'Signature'} Moment`,
    'The Curated Pairing',
    'Studio Composition',
  ];

  return {
    id: `outfit-${Math.random().toString(36).slice(2, 9)}`,
    name: pick(names, 1)[0],
    occasion,
    vibe,
    explanation,
    slots,
  };
}

export async function generateOutfitSuggestions(req: StylistRequest): Promise<OutfitSuggestion[]> {
  const mode = getAiMode();
  if (mode === 'live') {
    try {
      return await generateOutfitsLive(req);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn('Live AI failed, falling back to demo:', err);
    }
  }
  return generateOutfitsDemo(req);
}

function generateOutfitsDemo(req: StylistRequest): OutfitSuggestion[] {
  const { occasion, vibe, items, anchorItemId, weather, profile } = req;
  if (items.length < 2) return [];

  const anchor = anchorItemId ? items.find((i) => i.id === anchorItemId) : undefined;
  const results: OutfitSuggestion[] = [];
  const seen = new Set<string>();

  for (let attempt = 0; attempt < 12 && results.length < 3; attempt++) {
    const outfit = buildOutfit(items, occasion, vibe || '', anchor, weather, profile);
    if (!outfit) continue;
    const sig = outfit.slots.map((s) => s.item?.id ?? '-').join('|');
    if (seen.has(sig)) continue;
    seen.add(sig);
    // tag demo
    (outfit as OutfitSuggestion & { demo?: boolean }).demo = true;
    results.push(outfit);
  }

  // sort by harmony score desc
  return results.sort(
    (a, b) => harmonyScore(b.slots.map((s) => s.item)) - harmonyScore(a.slots.map((s) => s.item)),
  );
}

async function generateOutfitsLive(req: StylistRequest): Promise<OutfitSuggestion[]> {
  const itemsSummary = req.items
    .map(
      (i) =>
        `- id:${i.id} | ${i.name} | ${i.category} | color:${i.primary_color} | occasion:${i.occasion} | season:${i.season}`,
    )
    .join('\n');

  const prompt = `You are a world-class fashion stylist. Build 3 complete outfits for the occasion "${req.occasion}", weather "${req.weather ?? 'mild'}", and style vibe "${req.vibe || 'any'}".${req.anchorItemId ? ` Anchor around item id ${req.anchorItemId}.` : ''} Use ONLY the following wardrobe items:\n${itemsSummary}\n\nReturn JSON array of 3 objects: { "name": string, "explanation": string (color harmony + layering + occasion fit), "slots": [ { "slot": "Top|Bottom|Outerwear|Footwear|Accessory|Dress", "item_id": string|null } ] }. Respond with JSON only.`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.9 },
      }),
    },
  );
  if (!res.ok) throw new Error(`Gemini error ${res.status}`);
  const json = await res.json();
  const text: string = json?.candidates?.[0]?.content?.parts?.[0]?.text ?? '[]';
  const parsed = JSON.parse(text) as Array<{
    name: string;
    explanation: string;
    slots: { slot: string; item_id: string | null }[];
  }>;

  const byId = new Map(req.items.map((i) => [i.id, i]));
  return parsed.slice(0, 3).map((o, idx) => ({
    id: `live-${idx}`,
    name: o.name,
    occasion: req.occasion,
    vibe: req.vibe || '',
    explanation: o.explanation,
    slots: (o.slots ?? []).map((s) => ({
      slot: s.slot as Slot,
      item: s.item_id ? (byId.get(s.item_id) ?? null) : null,
    })),
  }));
}

// ---------- Try-on image (demo = rendered canvas, live = external API) ----------

export interface TryOnRequest {
  profile: Profile | null;
  slots: { slot: Slot; item: WardrobeItem | null }[];
}

export async function generateTryOnImage(req: TryOnRequest): Promise<string> {
  const mode = getTryOnMode();
  if (mode === 'live') {
    try {
      return await generateTryOnLive(req);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn('Live try-on failed, using demo render:', err);
    }
  }
  return generateTryOnDemo(req);
}

function generateTryOnDemo(req: TryOnRequest): string {
  // Render a stylized SVG model wearing the outfit composition.
  const skinTone = req.profile?.skin_tone ?? 'medium';
  const body = req.profile?.body_type ?? 'average';
  const gender = req.profile?.gender_presentation ?? 'neutral';

  const skinColors: Record<string, string> = {
    light: '#F3D9C0',
    fair: '#EBC4A0',
    medium: '#D9A47A',
    tan: '#C08560',
    deep: '#8B5A3C',
  };
  const skin = skinColors[skinTone] ?? skinColors.medium;

  const bodyWidth = body === 'slim' ? 90 : body === 'plus' ? 130 : body === 'athletic' ? 115 : 105;

  const get = (slot: Slot) => req.slots.find((s) => s.slot === slot)?.item ?? null;
  const top = get('Top');
  const bottom = get('Bottom');
  const outer = get('Outerwear');
  const shoe = get('Footwear');
  const acc = get('Accessory');
  const dress = get('Dress');

  const colorOf = (item: WardrobeItem | null) =>
    item ? mapColorToHex(item.primary_color) : '#E5E5E5';

  const topColor = dress ? colorOf(dress) : colorOf(top);
  const bottomColor = dress ? shade(topColor, -15) : colorOf(bottom);
  const outerColor = colorOf(outer);
  const shoeColor = colorOf(shoe);
  const accColor = colorOf(acc);

  const cx = 200;
  const headR = 34;
  const headCy = 70;
  const shoulderY = 120;
  const torsoBottom = 290;
  const legsBottom = 470;
  const feetY = 490;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="560" viewBox="0 0 400 560">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#F4F6F1"/>
      <stop offset="100%" stop-color="#E6EBDF"/>
    </linearGradient>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="3" />
    </filter>
  </defs>
  <rect width="400" height="560" fill="url(#bg)"/>
  <!-- shadow -->
  <ellipse cx="${cx}" cy="540" rx="${bodyWidth + 30}" ry="12" fill="#000" opacity="0.08" filter="url(#soft)"/>
  <!-- legs -->
  <rect x="${cx - bodyWidth / 2}" y="${torsoBottom}" width="${bodyWidth}" height="${legsBottom - torsoBottom}" rx="14" fill="${bottomColor}"/>
  ${dress ? '' : `<rect x="${cx - 8}" y="${torsoBottom}" width="16" height="${legsBottom - torsoBottom}" fill="#000" opacity="0.06"/>`}
  <!-- torso -->
  <rect x="${cx - bodyWidth / 2}" y="${shoulderY}" width="${bodyWidth}" height="${torsoBottom - shoulderY}" rx="20" fill="${topColor}"/>
  <!-- outerwear -->
  ${outer ? `<path d="M ${cx - bodyWidth / 2 - 8} ${shoulderY - 6} L ${cx - bodyWidth / 2 - 14} ${torsoBottom + 10} L ${cx - bodyWidth / 2 + 4} ${torsoBottom + 6} L ${cx - bodyWidth / 2 + 4} ${shoulderY + 4} Z" fill="${outerColor}" opacity="0.92"/>
  <path d="M ${cx + bodyWidth / 2 + 8} ${shoulderY - 6} L ${cx + bodyWidth / 2 + 14} ${torsoBottom + 10} L ${cx + bodyWidth / 2 - 4} ${torsoBottom + 6} L ${cx + bodyWidth / 2 - 4} ${shoulderY + 4} Z" fill="${outerColor}" opacity="0.92"/>
  <rect x="${cx - bodyWidth / 2 - 10}" y="${shoulderY - 8}" width="${bodyWidth + 20}" height="18" rx="9" fill="${outerColor}"/>` : ''}
  <!-- neckline -->
  ${gender === 'feminine' ? `<path d="M ${cx - 22} ${shoulderY} Q ${cx} ${shoulderY + 18} ${cx + 22} ${shoulderY}" fill="${skin}" opacity="0.9"/>` : `<rect x="${cx - 18}" y="${shoulderY}" width="36" height="10" fill="${shade(topColor, -20)}"/>`}
  <!-- arms -->
  <rect x="${cx - bodyWidth / 2 - 20}" y="${shoulderY + 6}" width="18" height="${torsoBottom - shoulderY - 20}" rx="9" fill="${skin}"/>
  <rect x="${cx + bodyWidth / 2 + 2}" y="${shoulderY + 6}" width="18" height="${torsoBottom - shoulderY - 20}" rx="9" fill="${skin}"/>
  <!-- neck -->
  <rect x="${cx - 12}" y="${headCy + headR - 8}" width="24" height="18" fill="${skin}"/>
  <!-- head -->
  <circle cx="${cx}" cy="${headCy}" r="${headR}" fill="${skin}"/>
  <!-- hair -->
  ${gender === 'feminine'
    ? `<path d="M ${cx - headR} ${headCy - 6} Q ${cx} ${headCy - headR - 16} ${cx + headR} ${headCy - 6} L ${cx + headR + 6} ${headCy + headR + 4} Q ${cx + headR - 4} ${headCy + 10} ${cx + headR - 14} ${headCy + 18} L ${cx - headR + 14} ${headCy + 18} Q ${cx - headR + 4} ${headCy + 10} ${cx - headR - 6} ${headCy + headR + 4} Z" fill="#3B2F2F"/>`
    : `<path d="M ${cx - headR + 2} ${headCy - 6} Q ${cx} ${headCy - headR - 8} ${cx + headR - 2} ${headCy - 6} L ${cx + headR - 6} ${headCy - 2} Q ${cx} ${headCy - headR + 2} ${cx - headR + 6} ${headCy - 2} Z" fill="#2E2622"/>`}
  <!-- face features -->
  <circle cx="${cx - 12}" cy="${headCy - 2}" r="2.4" fill="#2A2A2A"/>
  <circle cx="${cx + 12}" cy="${headCy - 2}" r="2.4" fill="#2A2A2A"/>
  <path d="M ${cx - 8} ${headCy + 12} Q ${cx} ${headCy + 16} ${cx + 8} ${headCy + 12}" stroke="#8B5A3C" stroke-width="2" fill="none" stroke-linecap="round"/>
  <!-- accessory -->
  ${acc ? `<circle cx="${cx}" cy="${torsoBottom - 30}" r="6" fill="${accColor}" stroke="#fff" stroke-width="1.5"/>` : ''}
  <!-- footwear -->
  <ellipse cx="${cx - 26}" cy="${feetY}" rx="22" ry="10" fill="${shoeColor}"/>
  <ellipse cx="${cx + 26}" cy="${feetY}" rx="22" ry="10" fill="${shoeColor}"/>
</svg>`;

  return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`;
}

function mapColorToHex(color: string): string {
  const c = color.toLowerCase();
  const map: Record<string, string> = {
    white: '#FFFFFF', black: '#1A1A1A', ivory: '#FFFFF0', cream: '#F5F1E6',
    beige: '#E8DCC8', camel: '#C19A6B', tan: '#D2B48C', nude: '#E3C9A8',
    oatmeal: '#E0D8C8', grey: '#9CA3AF', gray: '#9CA3AF', charcoal: '#2E2E2E',
    navy: '#1E2A44', blue: '#3B6FB0', indigo: '#3A4A7A', teal: '#2E8B8B',
    slate: '#64748B', red: '#C0392B', orange: '#E07B39', pink: '#E8A0B8',
    coral: '#E0785F', yellow: '#E6C547', green: '#4F8A5B', olive: '#6B7A3F',
    'sage green': '#9CAF88', sage: '#9CAF88', emerald: '#2E8B5B', purple: '#7B5BA6',
    violet: '#7B5BA6', brown: '#6B4F3A', terracotta: '#C06A40', rust: '#B5532E',
    mustard: '#D4A82E', maroon: '#6B2E2E', burgundy: '#6B2E3E', gold: '#D4AF37',
    silver: '#C0C0C0', floral: '#E8A0B8', multicolor: '#9CAF88', patterned: '#9CAF88',
  };
  for (const key of Object.keys(map)) {
    if (c.includes(key)) return map[key];
  }
  return '#A9A9A9';
}

function shade(hex: string, percent: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.max(0, Math.min(255, (num >> 16) + percent));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 0xff) + percent));
  const b = Math.max(0, Math.min(255, (num & 0xff) + percent));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

async function generateTryOnLive(req: TryOnRequest): Promise<string> {
  // Placeholder for real virtual try-on API integration.
  // Would send profile preset + garment image refs to a VTON service and return a URL.
  void req;
  throw new Error('Live try-on endpoint not yet wired');
}

// ---------- Remix helper ----------
export function remixOutfit(items: WardrobeItem[], current: { slot: Slot; item: WardrobeItem | null }[]): { slot: Slot; item: WardrobeItem | null }[] {
  const result = current.map((c) => ({ ...c }));
  for (const entry of result) {
    const cat: Category | undefined =
      entry.slot === 'Top' ? 'Tops' :
      entry.slot === 'Bottom' ? 'Bottoms' :
      entry.slot === 'Outerwear' ? 'Outerwear' :
      entry.slot === 'Footwear' ? 'Footwear' :
      entry.slot === 'Accessory' ? 'Accessories' :
      entry.slot === 'Dress' ? 'Dresses' : undefined;
    if (!cat) continue;
    const pool = itemsByCategory(items, cat).filter((i) => i.id !== entry.item?.id);
    if (pool.length) {
      entry.item = pick(pool, 1)[0];
    }
  }
  return result;
}

export { SLOTS };
