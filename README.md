# ClosetMuse — AI Wardrobe & Virtual Styling

ClosetMuse is a fashion-editorial AI Wardrobe & Virtual Styling web application built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**.

## Features

### Phase 1 — Core Studio, Auth & Digital Wardrobe
- **Editorial Design & Navigation**: Warm off-white (`#FAF9F6`) canvas, charcoal (`#18181B`) typography (`Cormorant Garamond` + `Inter`), sage and terracotta accents, responsive desktop sidebar, and mobile bottom navigation.
- **Authentication & Style Profile**: Local-storage-backed Sign Up, Sign In, Sign Out (`src/services/authContext.tsx`), and a Style Profile page (`/profile`) for style vibe preferences and AI model presets (gender presentation, body type, skin tone).
- **Digital Wardrobe (`/wardrobe`)**:
  - Upload apparel photos via file picker or drag-and-drop.
  - Tag items with Name, Category (`Tops`, `Bottoms`, `Outerwear`, `Dresses`, `Footwear`, `Accessories`), Primary Color, Season, and Occasion.
  - Search, filter by category or occasion, edit/delete items, or click **Load Demo Wardrobe** to populate 8 sample garments immediately.

### Phase 2 — AI Stylist, Try-On Studio, Lookbook & Labs
- **AI Outfit Stylist (`/stylist`)**: Choose an Occasion, Weather, Style Vibe, and optional Anchor Item to generate 3 complete outfit combinations strictly from your wardrobe, complete with styling explanations (color harmony, layering, occasion fit), **Save**, and **Try on** actions.
- **AI Model Try-On Studio (`/studio`)**: Split-screen studio with an AI Model Canvas (model preset switcher, **Generate AI Try-On**, **Remix**) and an interactive Outfit Customizer (`Top`, `Bottom`, `Outerwear`, `Footwear`, `Accessory`) with real-time slot swapping and **Save to Lookbook**.
- **Saved Lookbook (`/lookbook`)**: Browse saved outfits, reopen any look in the Try-On Studio, or delete saved looks.
- **Labs / Upcoming (`/labs`)**: Preview cards for upcoming modules (*Weather-Based Daily Picks*, *Trip Packing Planner*, *Community Style Feed*) with early-access interest toggles.
- **Demo AI Mode & Live AI Mode (`src/services/aiService.ts`)**: Runs out of the box in **Demo AI Mode** with rule-based color/weather/occasion matching and an interactive SVG model preview. Set `VITE_GEMINI_API_KEY` to enable **Live AI Mode**.

## Tech Stack

- **Frontend**: React 18, TypeScript, React Router v6, Tailwind CSS, Lucide Icons
- **Build Tool**: Vite 7
- **Persistence**: `localStorage` service layer (`authContext.tsx`, `wardrobeService.ts`) structured for drop-in Supabase integration

## Getting Started

```bash
# Install dependencies
npm install

# Start local development server (http://localhost:5173)
npm run dev

# Type-check and build for production
npm run typecheck
npm run build
```

## Project Structure

```text
src/
├── components/   # AppLayout, ProtectedRoute, Modal, ImageUpload, EmptyState, AiModeBadge
├── pages/        # DashboardPage, WardrobePage, StylistPage, StudioPage, LookbookPage, LabsPage, ProfilePage, auth/
├── services/     # authContext.tsx, wardrobeService.ts, useWardrobe.ts, aiService.ts, supabaseClient.ts
└── types/        # Shared TypeScript interfaces & constants
```
