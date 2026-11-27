import { type LucideIcon } from 'lucide-react';

export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6 animate-fadeIn">
      <div className="w-16 h-16 rounded-2xl bg-sage-50 border border-sage-100 flex items-center justify-center mb-5">
        <Icon size={28} className="text-sage-500" />
      </div>
      <h3 className="text-xl font-medium text-ink mb-1.5">{title}</h3>
      <p className="text-sm text-neutral max-w-sm mb-5">{description}</p>
      {action}
    </div>
  );
}
