import { Gem } from 'lucide-react';

export default function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left visual panel */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-sage-100 via-canvas to-terracotta-50 relative overflow-hidden">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-ink flex items-center justify-center">
            <Gem size={20} className="text-canvas" />
          </div>
          <span className="font-display text-2xl font-semibold">ClosetMuse</span>
        </div>
        <div className="relative">
          <h1 className="font-display text-5xl font-semibold leading-tight text-ink max-w-md">
            Your wardrobe, intelligently styled.
          </h1>
          <p className="mt-5 text-ink/70 max-w-md text-lg leading-relaxed">
            Upload your clothes, get AI-curated outfits for any occasion, and preview looks on a
            virtual model — all in one editorial studio.
          </p>
          <div className="mt-10 flex gap-6">
            {['AI Stylist', 'Virtual Try-On', 'Smart Lookbook'].map((f) => (
              <div key={f} className="flex flex-col">
                <span className="font-display text-2xl text-terracotta-500">01</span>
                <span className="text-sm text-ink/70 mt-1">{f}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="text-xs text-ink/40">© 2026 ClosetMuse. Crafted for style.</p>
      </div>

      {/* Right form panel */}
      <div className="flex items-center justify-center p-6 sm:p-12 bg-canvas">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-9 h-9 rounded-xl bg-ink flex items-center justify-center">
              <Gem size={18} className="text-canvas" />
            </div>
            <span className="font-display text-2xl font-semibold">ClosetMuse</span>
          </div>
          <h2 className="font-display text-3xl font-semibold tracking-tight">{title}</h2>
          <p className="text-neutral mt-2 mb-8">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
