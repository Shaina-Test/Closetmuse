/*
# ClosetMuse — Core Schema

1. Overview
   ClosetMuse is an AI Wardrobe & Virtual Styling app. Users sign up, build a digital wardrobe
   of their clothing items, get AI-generated outfit recommendations, preview outfits on an
   AI model, and save favourite looks to a Lookbook.

2. New Tables
   - `profiles`: one row per authenticated user storing style preferences and AI model preset.
     - `id` (uuid, PK, references auth.users, ON DELETE CASCADE)
     - `display_name` (text)
     - `style_preferences` (text[] default empty) — e.g. ["Minimalist","Streetwear"]
     - `gender_presentation` (text default "neutral")
     - `body_type` (text default "average")
     - `skin_tone` (text default "medium")
     - `created_at` / `updated_at` (timestamptz)
   - `wardrobe_items`: clothing pieces owned by a user.
     - `id` (uuid PK)
     - `user_id` (uuid NOT NULL DEFAULT auth.uid(), references auth.users, ON DELETE CASCADE)
     - `name` (text)
     - `category` (text) — Tops | Bottoms | Outerwear | Dresses | Footwear | Accessories
     - `primary_color` (text)
     - `season` (text) — Spring | Summer | Autumn | Winter | All Seasons
     - `occasion` (text) — Casual | Work | Party | Festive
     - `image_url` (text) — public URL in Supabase Storage
     - `storage_path` (text) — path within the wardrobe storage bucket for deletion
     - `created_at` (timestamptz)
   - `lookbook_outfits`: saved outfit combinations.
     - `id` (uuid PK)
     - `user_id` (uuid NOT NULL DEFAULT auth.uid(), references auth.users, ON DELETE CASCADE)
     - `name` (text)
     - `occasion` (text)
     - `vibe` (text)
     - `notes` (text)
     - `created_at` (timestamptz)
   - `lookbook_outfit_items`: join table linking an outfit to wardrobe items per slot.
     - `id` (uuid PK)
     - `outfit_id` (uuid NOT NULL, references lookbook_outfits, ON DELETE CASCADE)
     - `slot` (text) — Top | Bottom | Outerwear | Footwear | Accessory | Dress
     - `item_id` (uuid, references wardrobe_items, ON DELETE SET NULL)
   - `saved_outfits`: quick-save of stylist suggestions (mirrors lookbook but lightweight).
     (We use lookbook_outfits as the canonical saved look store; this table is omitted to
     avoid duplication.)

3. Indexes
   - `wardrobe_items_user_id_idx` on wardrobe_items(user_id)
   - `lookbook_outfits_user_id_idx` on lookbook_outfits(user_id)
   - `lookbook_outfit_items_outfit_id_idx` on lookbook_outfit_items(outfit_id)

4. Security
   - RLS enabled on profiles, wardrobe_items, lookbook_outfits, lookbook_outfit_items.
   - profiles: owner-scoped SELECT/INSERT/UPDATE (id = auth.uid()). No DELETE (profile lives with auth).
   - wardrobe_items, lookbook_outfits: owner-scoped CRUD via user_id = auth.uid().
   - lookbook_outfit_items: scoped through parent outfit ownership.
   - Grants limited to `authenticated` only (app requires sign-in).
   - Storage bucket `wardrobe` created with public-read + owner-scoped write policies.

5. Notes
   - Owner columns default to auth.uid() so client inserts that omit user_id succeed.
   - No anon access: the app requires authentication.
*/

-- ---------- profiles ----------
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text DEFAULT '',
  style_preferences text[] DEFAULT '{}'::text[],
  gender_presentation text DEFAULT 'neutral',
  body_type text DEFAULT 'average',
  skin_tone text DEFAULT 'medium',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON profiles TO authenticated;

DROP POLICY IF EXISTS "profiles_select_own" ON profiles;
CREATE POLICY "profiles_select_own"
ON profiles FOR SELECT TO authenticated
USING (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_insert_own" ON profiles;
CREATE POLICY "profiles_insert_own"
ON profiles FOR INSERT TO authenticated
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
CREATE POLICY "profiles_update_own"
ON profiles FOR UPDATE TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- ---------- wardrobe_items ----------
CREATE TABLE IF NOT EXISTS wardrobe_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT 'Untitled',
  category text NOT NULL DEFAULT 'Tops',
  primary_color text NOT NULL DEFAULT 'Black',
  season text NOT NULL DEFAULT 'All Seasons',
  occasion text NOT NULL DEFAULT 'Casual',
  image_url text,
  storage_path text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE wardrobe_items ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON wardrobe_items TO authenticated;

DROP POLICY IF EXISTS "wardrobe_select_own" ON wardrobe_items;
CREATE POLICY "wardrobe_select_own"
ON wardrobe_items FOR SELECT TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "wardrobe_insert_own" ON wardrobe_items;
CREATE POLICY "wardrobe_insert_own"
ON wardrobe_items FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "wardrobe_update_own" ON wardrobe_items;
CREATE POLICY "wardrobe_update_own"
ON wardrobe_items FOR UPDATE TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "wardrobe_delete_own" ON wardrobe_items;
CREATE POLICY "wardrobe_delete_own"
ON wardrobe_items FOR DELETE TO authenticated
USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS wardrobe_items_user_id_idx ON wardrobe_items(user_id);

-- ---------- lookbook_outfits ----------
CREATE TABLE IF NOT EXISTS lookbook_outfits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT 'Untitled Look',
  occasion text DEFAULT 'Casual',
  vibe text DEFAULT '',
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE lookbook_outfits ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON lookbook_outfits TO authenticated;

DROP POLICY IF EXISTS "lookbook_select_own" ON lookbook_outfits;
CREATE POLICY "lookbook_select_own"
ON lookbook_outfits FOR SELECT TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "lookbook_insert_own" ON lookbook_outfits;
CREATE POLICY "lookbook_insert_own"
ON lookbook_outfits FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "lookbook_update_own" ON lookbook_outfits;
CREATE POLICY "lookbook_update_own"
ON lookbook_outfits FOR UPDATE TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "lookbook_delete_own" ON lookbook_outfits;
CREATE POLICY "lookbook_delete_own"
ON lookbook_outfits FOR DELETE TO authenticated
USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS lookbook_outfits_user_id_idx ON lookbook_outfits(user_id);

-- ---------- lookbook_outfit_items ----------
CREATE TABLE IF NOT EXISTS lookbook_outfit_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  outfit_id uuid NOT NULL REFERENCES lookbook_outfits(id) ON DELETE CASCADE,
  slot text NOT NULL,
  item_id uuid REFERENCES wardrobe_items(id) ON DELETE SET NULL
);

ALTER TABLE lookbook_outfit_items ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON lookbook_outfit_items TO authenticated;

DROP POLICY IF EXISTS "outfit_items_select_own" ON lookbook_outfit_items;
CREATE POLICY "outfit_items_select_own"
ON lookbook_outfit_items FOR SELECT TO authenticated
USING (
  EXISTS (SELECT 1 FROM lookbook_outfits WHERE lookbook_outfits.id = lookbook_outfit_items.outfit_id AND lookbook_outfits.user_id = auth.uid())
);

DROP POLICY IF EXISTS "outfit_items_insert_own" ON lookbook_outfit_items;
CREATE POLICY "outfit_items_insert_own"
ON lookbook_outfit_items FOR INSERT TO authenticated
WITH CHECK (
  EXISTS (SELECT 1 FROM lookbook_outfits WHERE lookbook_outfits.id = lookbook_outfit_items.outfit_id AND lookbook_outfits.user_id = auth.uid())
);

DROP POLICY IF EXISTS "outfit_items_update_own" ON lookbook_outfit_items;
CREATE POLICY "outfit_items_update_own"
ON lookbook_outfit_items FOR UPDATE TO authenticated
USING (
  EXISTS (SELECT 1 FROM lookbook_outfits WHERE lookbook_outfits.id = lookbook_outfit_items.outfit_id AND lookbook_outfits.user_id = auth.uid())
)
WITH CHECK (
  EXISTS (SELECT 1 FROM lookbook_outfits WHERE lookbook_outfits.id = lookbook_outfit_items.outfit_id AND lookbook_outfits.user_id = auth.uid())
);

DROP POLICY IF EXISTS "outfit_items_delete_own" ON lookbook_outfit_items;
CREATE POLICY "outfit_items_delete_own"
ON lookbook_outfit_items FOR DELETE TO authenticated
USING (
  EXISTS (SELECT 1 FROM lookbook_outfits WHERE lookbook_outfits.id = lookbook_outfit_items.outfit_id AND lookbook_outfits.user_id = auth.uid())
);

CREATE INDEX IF NOT EXISTS lookbook_outfit_items_outfit_id_idx ON lookbook_outfit_items(outfit_id);

-- ---------- Storage bucket ----------
INSERT INTO storage.buckets (id, name, public)
VALUES ('wardrobe', 'wardrobe', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "wardrobe_storage_read" ON storage.objects;
CREATE POLICY "wardrobe_storage_read"
ON storage.objects FOR SELECT TO anon, authenticated
USING (bucket_id = 'wardrobe');

DROP POLICY IF EXISTS "wardrobe_storage_insert_own" ON storage.objects;
CREATE POLICY "wardrobe_storage_insert_own"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'wardrobe' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "wardrobe_storage_update_own" ON storage.objects;
CREATE POLICY "wardrobe_storage_update_own"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'wardrobe' AND (storage.foldername(name))[1] = auth.uid()::text)
WITH CHECK (bucket_id = 'wardrobe' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "wardrobe_storage_delete_own" ON storage.objects;
CREATE POLICY "wardrobe_storage_delete_own"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'wardrobe' AND (storage.foldername(name))[1] = auth.uid()::text);
