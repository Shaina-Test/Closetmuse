import { useState } from 'react';
import { Bell, Check, CloudSun, FlaskConical, Luggage, Users } from 'lucide-react';

interface LabModule {
  id: string;
  title: string;
  status: 'Beta Preview' | 'In Development' | 'Research';
  description: string;
  highlights: string[];
  icon: typeof CloudSun;
  accent: string;
}

const LAB_MODULES: LabModule[] = [
  {
    id: 'weather-daily-picks',
    title: 'Weather-Based Daily Picks',
    status: 'Beta Preview',
    description:
      'Wake up to a tailored morning outfit recommendation synced with your local temperature, humidity, and rain forecast.',
    highlights: ['Live forecast sync', 'Layering alerts', 'One-tap calendar match'],
    icon: CloudSun,
    accent: 'bg-sage-50 text-sage-700 border-sage-200',
  },
  {
    id: 'trip-packing-planner',
    title: 'Trip Packing Planner',
    status: 'In Development',
    description:
      'Enter your destination, trip length, and itinerary to auto-generate a mix-and-match capsule packing list from your closet.',
    highlights: ['Capsule outfit matrix', 'Carry-on optimization', 'Day-by-day looks'],
    icon: Luggage,
    accent: 'bg-terracotta-50 text-terracotta-700 border-terracotta-200',
  },
  {
    id: 'community-style-feed',
    title: 'Community Style Feed',
    status: 'Research',
    description:
      'Discover editorial lookbooks shared by stylists and ClosetMuse members, and remix silhouettes using pieces you already own.',
    highlights: ['Curated lookbooks', 'Closet-match remixing', 'Creator capsules'],
    icon: Users,
    accent: 'bg-neutral-100 text-ink/80 border-neutral-200',
  },
];

const VOTES_KEY = 'closetmuse_labs_votes';

function loadVotes(): string[] {
  try {
    return JSON.parse(localStorage.getItem(VOTES_KEY) || '[]');
  } catch {
    return [];
  }
}

export default function LabsPage() {
  const [votes, setVotes] = useState<string[]>(loadVotes);

  const toggleVote = (id: string) => {
    setVotes((prev) => {
      const next = prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id];
      localStorage.setItem(VOTES_KEY, JSON.stringify(next));
      return next;
    });
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sage-700 bg-sage-50 border border-sage-200 rounded-full px-3 py-1 mb-3">
            <FlaskConical size={12} /> ClosetMuse Labs
          </div>
          <h1 className="font-display text-3xl font-semibold">Upcoming Modules</h1>
          <p className="text-neutral mt-1 max-w-xl">
            Preview what we are building next for your digital wardrobe. Express interest to help
            prioritize upcoming releases.
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-5" data-testid="labs-grid">
        {LAB_MODULES.map((mod) => {
          const interested = votes.includes(mod.id);
          return (
            <article
              key={mod.id}
              className="card p-6 flex flex-col justify-between gap-5 hover:shadow-card transition"
              data-testid={`lab-card-${mod.id}`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-11 h-11 rounded-xl bg-canvas border border-neutral-200 flex items-center justify-center">
                    <mod.icon size={20} className="text-ink" />
                  </div>
                  <span className={`chip !text-[11px] ${mod.accent}`}>{mod.status}</span>
                </div>

                <div>
                  <h2 className="font-display text-xl font-semibold">{mod.title}</h2>
                  <p className="text-sm text-neutral mt-2 leading-relaxed">{mod.description}</p>
                </div>

                <ul className="space-y-1.5 pt-2 border-t border-neutral-100">
                  {mod.highlights.map((h) => (
                    <li key={h} className="text-xs text-ink/75 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-sage-400" />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => toggleVote(mod.id)}
                className={interested ? 'btn-primary w-full text-sm' : 'btn-secondary w-full text-sm'}
                data-testid={`lab-notify-${mod.id}`}
              >
                {interested ? (
                  <>
                    <Check size={15} /> Early access requested
                  </>
                ) : (
                  <>
                    <Bell size={15} /> Notify me when ready
                  </>
                )}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
