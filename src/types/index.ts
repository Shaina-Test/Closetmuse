export type Category = 'Tops' | 'Bottoms' | 'Outerwear' | 'Dresses' | 'Footwear' | 'Accessories';
export type Season = 'Spring' | 'Summer' | 'Autumn' | 'Winter' | 'All Seasons';
export type Occasion = 'Casual' | 'Work' | 'Party' | 'Festive';
export type Slot = 'Top' | 'Bottom' | 'Outerwear' | 'Footwear' | 'Accessory' | 'Dress';

export const CATEGORIES: Category[] = ['Tops', 'Bottoms', 'Outerwear', 'Dresses', 'Footwear', 'Accessories'];
export const SEASONS: Season[] = ['Spring', 'Summer', 'Autumn', 'Winter', 'All Seasons'];
export const OCCASIONS: Occasion[] = ['Casual', 'Work', 'Party', 'Festive'];
export const SLOTS: Slot[] = ['Top', 'Bottom', 'Outerwear', 'Footwear', 'Accessory'];

export const STYLE_OPTIONS = [
  'Minimalist',
  'Streetwear',
  'Formal',
  'Ethnic/Fusion',
  'Bohemian',
  'Sporty',
  'Classic',
  'Avant-garde',
] as const;
export type StylePreference = (typeof STYLE_OPTIONS)[number];

export const GENDER_OPTIONS = ['neutral', 'feminine', 'masculine'] as const;
export const BODY_OPTIONS = ['slim', 'average', 'athletic', 'curvy', 'plus'] as const;
export const SKIN_TONE_OPTIONS = ['light', 'fair', 'medium', 'tan', 'deep'] as const;

export interface Profile {
  id: string;
  display_name: string;
  style_preferences: string[];
  gender_presentation: string;
  body_type: string;
  skin_tone: string;
  created_at?: string;
  updated_at?: string;
}

export interface WardrobeItem {
  id: string;
  user_id: string;
  name: string;
  category: Category;
  primary_color: string;
  season: Season;
  occasion: Occasion;
  image_url: string | null;
  storage_path: string | null;
  created_at: string;
}

export interface OutfitSlot {
  slot: Slot;
  item_id: string | null;
}

export interface OutfitSuggestion {
  id: string;
  name: string;
  occasion: Occasion;
  vibe: string;
  explanation: string;
  slots: { slot: Slot; item: WardrobeItem | null }[];
}

export interface LookbookOutfit {
  id: string;
  user_id: string;
  name: string;
  occasion: string;
  vibe: string;
  notes: string;
  created_at: string;
  items?: LookbookOutfitItem[];
}

export interface LookbookOutfitItem {
  id: string;
  outfit_id: string;
  slot: string;
  item_id: string | null;
}
