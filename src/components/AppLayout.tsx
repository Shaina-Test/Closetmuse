import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Shirt,
  Sparkles,
  UserRound,
  Bookmark,
  FlaskConical,
  LogOut,
  Gem,
} from 'lucide-react';
import { useAuth } from '@/services/authContext';
import AiModeBadge from './AiModeBadge';

const NAV = [
  { to: '/dashboard', label: 'Home', icon: LayoutDashboard, testid: 'nav-dashboard' },
  { to: '/wardrobe', label: 'Wardrobe', icon: Shirt, testid: 'nav-wardrobe' },
  { to: '/stylist', label: 'AI Stylist', icon: Sparkles, testid: 'nav-stylist' },
  { to: '/studio', label: 'Try-On Studio', icon: Gem, testid: 'nav-studio' },
  { to: '/lookbook', label: 'Lookbook', icon: Bookmark, testid: 'nav-lookbook' },
  { to: '/labs', label: 'Labs', icon: FlaskConical, testid: 'nav-labs' },
  { to: '/profile', label: 'Profile', icon: UserRound, testid: 'nav-profile' },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, signOut, profile } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-canvas">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 flex-col border-r border-neutral-200/70 bg-white/70 backdrop-blur-sm z-30">
        <div className="px-6 pt-7 pb-6">
          <NavLink to="/dashboard" className="flex items-center gap-2" data-testid="logo">
            <div className="w-9 h-9 rounded-xl bg-ink flex items-center justify-center">
              <Gem size={18} className="text-canvas" />
            </div>
            <span className="font-display text-2xl font-semibold tracking-tight">ClosetMuse</span>
          </NavLink>
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              data-testid={item.testid}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-ink text-canvas'
                    : 'text-ink/70 hover:bg-ink/5 hover:text-ink'
                }`
              }
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="px-4 py-4 border-t border-neutral-100 space-y-3">
          <AiModeBadge />
          <div className="flex items-center gap-2 text-xs text-neutral">
            <div className="w-8 h-8 rounded-full bg-sage-100 flex items-center justify-center text-sage-700 font-semibold">
              {(profile?.display_name || user?.email || '?').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-ink/80 font-medium text-sm">
                {profile?.display_name || 'Stylist'}
              </p>
              <p className="truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            data-testid="nav-signout"
            className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm text-ink/60 hover:bg-terracotta-50 hover:text-terracotta-600 transition"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-canvas/90 backdrop-blur-sm border-b border-neutral-200/60">
        <div className="flex items-center justify-between px-4 h-14">
          <NavLink to="/dashboard" className="flex items-center gap-2" data-testid="logo-mobile">
            <div className="w-7 h-7 rounded-lg bg-ink flex items-center justify-center">
              <Gem size={14} className="text-canvas" />
            </div>
            <span className="font-display text-xl font-semibold">ClosetMuse</span>
          </NavLink>
          <AiModeBadge />
        </div>
      </header>

      {/* Main content */}
      <main className="lg:pl-64 pb-24 lg:pb-0 min-h-screen">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-10">{children}</div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-neutral-200/70">
        <div className="flex items-stretch justify-between px-2">
          {NAV.slice(0, 5).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              data-testid={`${item.testid}-mobile`}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 py-2.5 px-1 flex-1 text-[10px] font-medium transition ${
                  isActive ? 'text-ink' : 'text-neutral'
                }`
              }
            >
              <item.icon size={20} />
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
