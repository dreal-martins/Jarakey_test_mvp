import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description?: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#1a2740] border border-[#243450]">
        <Inbox className="h-6 w-6 text-[#566880]" />
      </div>
      <p className="text-sm font-medium text-[#c8d8f0]">{title}</p>
      {description && <p className="mt-1 text-sm text-[#566880]">{description}</p>}
    </div>
  );
}
