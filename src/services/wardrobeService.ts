import type { WardrobeItem, Category, Season, Occasion, LookbookOutfit } from '@/types';

// ---------------------------------------------------------------------------
// localStorage wardrobe service
// Same function signatures as the Supabase version — swap the implementation
// back when connecting a real backend.
// ---------------------------------------------------------------------------

export interface WardrobeInput {
  name: string;
  category: Category;
  primary_color: string;
  season: Season;
  occasion: Occasion;
  image_url?: string | null;
  storage_path?: string | null;
}

// --- Internal helpers -------------------------------------------------------

const SESSION_KEY = 'closetmuse_session';

function getCurrentUserId(): string {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    return session?.user?.id ?? '';
  } catch {
    return '';
  }
}

function wardrobeKey(userId?: string): string {
  return `closetmuse_wardrobe_${userId || getCurrentUserId()}`;
}

function lookbookKey(userId?: string): string {
  return `closetmuse_lookbook_${userId || getCurrentUserId()}`;
}

function lookbookItemsKey(userId?: string): string {
  return `closetmuse_lookbook_items_${userId || getCurrentUserId()}`;
}

function generateId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function getItems(userId?: string): WardrobeItem[] {
  try {
    return JSON.parse(localStorage.getItem(wardrobeKey(userId)) || '[]');
  } catch {
    return [];
  }
}

function saveItems(items: WardrobeItem[], userId?: string): void {
  localStorage.setItem(wardrobeKey(userId), JSON.stringify(items));
}

// --- CRUD -------------------------------------------------------------------

export async function fetchWardrobe(): Promise<WardrobeItem[]> {
  return getItems().sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
}

export async function createWardrobeItem(input: WardrobeInput): Promise<WardrobeItem> {
  const userId = getCurrentUserId();
  const item: WardrobeItem = {
    id: generateId(),
    user_id: userId,
    name: input.name,
    category: input.category,
    primary_color: input.primary_color,
    season: input.season,
    occasion: input.occasion,
    image_url: input.image_url ?? null,
    storage_path: input.storage_path ?? null,
    created_at: new Date().toISOString(),
  };
  const items = getItems();
  items.push(item);
  saveItems(items);
  return item;
}

export async function updateWardrobeItem(
  id: string,
  patch: Partial<WardrobeInput>,
): Promise<WardrobeItem> {
  const items = getItems();
  const idx = items.findIndex((i) => i.id === id);
  if (idx < 0) throw new Error('Item not found');
  items[idx] = { ...items[idx], ...patch };
  saveItems(items);
  return items[idx];
}

export async function deleteWardrobeItem(item: WardrobeItem): Promise<void> {
  const items = getItems().filter((i) => i.id !== item.id);
  saveItems(items);
}

export async function uploadWardrobeImage(
  file: File,
  _userId: string,
): Promise<{ url: string; path: string }> {
  // For localStorage mode create an object URL as a local preview.
  // In production this uploads to Supabase Storage.
  const url = URL.createObjectURL(file);
  return { url, path: `local/${file.name}` };
}

// --- Demo wardrobe ----------------------------------------------------------

export async function loadDemoWardrobe(userId: string): Promise<void> {
  const demo: {
    name: string;
    category: Category;
    primary_color: string;
    season: Season;
    occasion: Occasion;
    image_url: string;
  }[] = [
    { name: 'Cotton Crew Tee', category: 'Tops', primary_color: 'White', season: 'Summer', occasion: 'Casual', image_url: 'https://images.pexels.com/photos/1656684/pexels-photo-1656684.jpeg?auto=compress&cs=tinysrgb&w=600' },
    { name: 'Silk Blouse', category: 'Tops', primary_color: 'Ivory', season: 'Spring', occasion: 'Work', image_url: 'https://images.pexels.com/photos/7679720/pexels-photo-7679720.jpeg?auto=compress&cs=tinysrgb&w=600' },
    { name: 'Oversized Knit Sweater', category: 'Tops', primary_color: 'Oatmeal', season: 'Autumn', occasion: 'Casual', image_url: 'https://images.pexels.com/photos/7679663/pexels-photo-7679663.jpeg?auto=compress&cs=tinysrgb&w=600' },
    { name: 'Tailored Trousers', category: 'Bottoms', primary_color: 'Charcoal', season: 'All Seasons', occasion: 'Work', image_url: 'https://images.pexels.com/photos/1598508/pexels-photo-1598508.jpeg?auto=compress&cs=tinysrgb&w=600' },
    { name: 'Straight Denim Jeans', category: 'Bottoms', primary_color: 'Indigo', season: 'All Seasons', occasion: 'Casual', image_url: 'https://images.pexels.com/photos/1082529/pexels-photo-1082529.jpeg?auto=compress&cs=tinysrgb&w=600' },
    { name: 'Wool Overcoat', category: 'Outerwear', primary_color: 'Camel', season: 'Winter', occasion: 'Work', image_url: 'https://images.pexels.com/photos/6311392/pexels-photo-6311392.jpeg?auto=compress&cs=tinysrgb&w=600' },
    { name: 'Leather Moto Jacket', category: 'Outerwear', primary_color: 'Black', season: 'Autumn', occasion: 'Party', image_url: 'https://images.pexels.com/photos/2112640/pexels-photo-2112640.jpeg?auto=compress&cs=tinysrgb&w=600' },
    { name: 'Minimalist Sneakers', category: 'Footwear', primary_color: 'White', season: 'All Seasons', occasion: 'Casual', image_url: 'https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=600' },
  ];

  const existing = getItems(userId);
  const newItems: WardrobeItem[] = demo.map((d) => ({
    id: generateId(),
    user_id: userId,
    name: d.name,
    category: d.category,
    primary_color: d.primary_color,
    season: d.season,
    occasion: d.occasion,
    image_url: d.image_url,
    storage_path: null,
    created_at: new Date().toISOString(),
  }));

  saveItems([...existing, ...newItems], userId);
}

// --- Lookbook ---------------------------------------------------------------

export interface SaveOutfitInput {
  name: string;
  occasion: string;
  vibe: string;
  notes?: string;
  slots: { slot: string; item_id: string | null }[];
}

function getLookbook(userId?: string): LookbookOutfit[] {
  try {
    return JSON.parse(localStorage.getItem(lookbookKey(userId)) || '[]');
  } catch {
    return [];
  }
}

function getLookbookItems(
  userId?: string,
): { id: string; outfit_id: string; slot: string; item_id: string | null }[] {
  try {
    return JSON.parse(localStorage.getItem(lookbookItemsKey(userId)) || '[]');
  } catch {
    return [];
  }
}

export async function saveOutfitToLookbook(input: SaveOutfitInput): Promise<LookbookOutfit> {
  const userId = getCurrentUserId();
  const outfit: LookbookOutfit = {
    id: generateId(),
    user_id: userId,
    name: input.name,
    occasion: input.occasion,
    vibe: input.vibe,
    notes: input.notes ?? '',
    created_at: new Date().toISOString(),
  };

  const outfits = getLookbook();
  outfits.push(outfit);
  localStorage.setItem(lookbookKey(), JSON.stringify(outfits));

  const itemRows = input.slots.map((s) => ({
    id: generateId(),
    outfit_id: outfit.id,
    slot: s.slot,
    item_id: s.item_id,
  }));
  if (itemRows.length) {
    const existing = getLookbookItems();
    localStorage.setItem(lookbookItemsKey(), JSON.stringify([...existing, ...itemRows]));
  }

  return outfit;
}

export async function fetchLookbook(): Promise<LookbookOutfit[]> {
  const outfits = getLookbook().sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
  if (!outfits.length) return outfits;

  const allItems = getLookbookItems();
  return outfits.map((o) => ({
    ...o,
    items: allItems.filter((i) => i.outfit_id === o.id),
  }));
}

export async function deleteLookbookOutfit(id: string): Promise<void> {
  const outfits = getLookbook().filter((o) => o.id !== id);
  localStorage.setItem(lookbookKey(), JSON.stringify(outfits));

  const items = getLookbookItems().filter((i) => i.outfit_id !== id);
  localStorage.setItem(lookbookItemsKey(), JSON.stringify(items));
}
