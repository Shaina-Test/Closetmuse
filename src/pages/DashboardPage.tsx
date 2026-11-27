import { Link } from 'react-router-dom';
import {
  Shirt,
  Sparkles,
  Gem,
  Bookmark,
  ArrowRight,
  Wand2,
  FlaskConical,
} from 'lucide-react';
import { useAuth } from '@/services/authContext';
import { useWardrobe } from '@/services/useWardrobe';
import { fetchLookbook } from '@/services/wardrobeService';
import { useEffect, useState } from 'react';
import type { LookbookOutfit } from '@/types';
import AiModeBadge from '@/components/AiModeBadge';
import EmptyState from '@/components/EmptyState';

export default function DashboardPage() {
  const { profile } = useAuth();
  const { items, loading } = useWardrobe();
  const [looks, setLooks] = useState<LookbookOutfit[]>([]);

  useEffect(() => {
    fetchLookbook().then(setLooks).catch(() => setLooks([]));
  }, []);

  const firstName = profile?.display_name?.split(' ')[0] || 'there';
  const stats = [
    { label: 'Wardrobe Items', value: items.length, icon: Shirt, to: '/wardrobe' },
    { label: 'Saved Looks', value: looks.length, icon: Bookmark, to: '/lookbook' },
    { label: 'Styles Set', value: profile?.style_preferences?.length ?? 0, icon: Sparkles, to: '/profile' },
  ];

  const quickActions = [
    {
      title: 'Style an Outfit',
      desc: 'Tell the AI an occasion and get 3 curated looks.',
      icon: Wand2,
      to: '/stylist',
      testid: 'qa-stylist',
    },
    {
      title: 'Try-On Studio',
      desc: 'Preview outfits on a virtual model in real time.',
      icon: Gem,
      to: '/studio',
      testid: 'qa-studio',
    },
    {
      title: 'Add to Wardrobe',
      desc: 'Upload a clothing photo and tag it.',
      icon: Shirt,
      to: '/wardrobe',
      testid: 'qa-wardrobe',
    },
    {
      title: 'Explore Labs',
      desc: 'Peek at upcoming features on the roadmap.',
      icon: FlaskConical,
      to: '/labs',
      testid: 'qa-labs',
    },
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-sage-100 via-canvas to-terracotta-50 border border-neutral-200/60 px-6 sm:px-10 py-10 sm:py-14">
        <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full bg-sage-200/40 blur-3xl" />
        <div className="absolute right-20 bottom-0 w-32 h-32 rounded-full bg-terracotta-100/50 blur-2xl" />
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <AiModeBadge />
            <span className="text-xs text-ink/50">Today's studio is ready</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold leading-tight max-w-xl">
            Welcome back, {firstName}.
          </h1>
          <p className="text-ink/70 mt-3 max-w-lg">
            Curate outfits, preview them on a virtual model, and save the looks you love — all from
            your own wardrobe.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/stylist" className="btn-primary" data-testid="hero-cta-stylist">
              <Sparkles size={16} /> Generate outfits
            </Link>
            <Link to="/wardrobe" className="btn-secondary" data-testid="hero-cta-wardrobe">
              <Shirt size={16} /> Manage wardrobe
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-3 gap-3 sm:gap-5">
        {stats.map((s) => (
          <Link
            key={s.label}
            to={s.to}
            className="card p-4 sm:p-6 hover:shadow-card transition group"
            data-testid={`stat-${s.label.replace(/\s+/g, '-').toLowerCase()}`}
          >
            <div className="flex items-center justify-between">
              <s.icon size={20} className="text-sage-500" />
              <ArrowRight size={16} className="text-neutral/40 group-hover:text-ink transition" />
            </div>
            <p className="font-display text-3xl sm:text-4xl font-semibold mt-3">{s.value}</p>
            <p className="text-xs sm:text-sm text-neutral mt-1">{s.label}</p>
          </Link>
        ))}
      </section>

      {/* Quick actions */}
      <section>
        <h2 className="font-display text-2xl font-semibold mb-4">Quick actions</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {quickActions.map((a) => (
            <Link
              key={a.title}
              to={a.to}
              data-testid={a.testid}
              className="card p-6 flex items-start gap-4 hover:shadow-card hover:border-sage-200 transition group"
            >
              <div className="w-11 h-11 rounded-xl bg-sage-50 border border-sage-100 flex items-center justify-center shrink-0">
                <a.icon size={20} className="text-sage-600" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium text-lg">{a.title}</h3>
                  <ArrowRight size={16} className="text-neutral/40 group-hover:text-ink group-hover:translate-x-0.5 transition" />
                </div>
                <p className="text-sm text-neutral mt-1">{a.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent wardrobe preview */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-2xl font-semibold">Recent wardrobe</h2>
          <Link to="/wardrobe" className="text-sm text-ink/70 hover:text-ink flex items-center gap-1" data-testid="view-all-wardrobe">
            View all <ArrowRight size={14} />
          </Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="card aspect-[4/5] animate-pulse bg-neutral-100/60" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="card">
            <EmptyState
              icon={Shirt}
              title="Your wardrobe is empty"
              description="Upload your first clothing item or load a demo wardrobe to start exploring."
              action={
                <div className="flex gap-3">
                  <Link to="/wardrobe" className="btn-primary" data-testid="empty-add-item">
                    Add an item
                  </Link>
                </div>
              }
            />
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {items.slice(0, 4).map((item) => (
              <div key={item.id} className="card overflow-hidden group">
                <div className="aspect-[4/5] bg-canvas overflow-hidden">
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Shirt size={32} className="text-neutral/30" />
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <p className="text-sm font-medium truncate">{item.name}</p>
                  <p className="text-xs text-neutral">{item.category}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
