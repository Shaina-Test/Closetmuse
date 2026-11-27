import { Sparkles } from 'lucide-react';
import { getAiMode, getTryOnMode } from '@/services/aiService';

export default function AiModeBadge({ type = 'stylist' }: { type?: 'stylist' | 'tryon' }) {
  const mode = type === 'tryon' ? getTryOnMode() : getAiMode();
  const isLive = mode === 'live';
  return (
    <span
      data-testid="ai-mode-badge"
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide uppercase ${
        isLive
          ? 'bg-sage-100 text-sage-700 border border-sage-200'
          : 'bg-terracotta-50 text-terracotta-600 border border-terracotta-200'
      }`}
    >
      <Sparkles size={11} />
      {isLive ? 'Live AI Mode' : 'Demo AI Mode'}
    </span>
  );
}
