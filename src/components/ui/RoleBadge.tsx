import { ShieldCheck, User } from 'lucide-react';
import type { Role } from '../../types';

interface RoleBadgeProps {
  role: Role;
  size?: 'sm' | 'md';
}

const config: Record<Role, { label: string; className: string; Icon: typeof ShieldCheck }> = {
  Manager: {
    label: 'Manager',
    className: 'bg-[#3b8a39]/20 text-[#4da84b] border border-[#3b8a39]/40',
    Icon: ShieldCheck,
  },
  Tenant: {
    label: 'Tenant',
    className: 'bg-[#243450] text-[#8da0bc] border border-[#243450]',
    Icon: User,
  },
};

export function RoleBadge({ role, size = 'sm' }: RoleBadgeProps) {
  const { label, className, Icon } = config[role];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-medium ${size === 'md' ? 'text-sm' : 'text-xs'} ${className}`}>
      <Icon className={size === 'md' ? 'h-3.5 w-3.5' : 'h-3 w-3'} />
      {label}
    </span>
  );
}
