import React from 'react';
import { Crown, Shield, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

const tierConfig = {
  gold: {
    label: 'Gold',
    icon: Crown,
    bg: 'bg-gradient-to-r from-violet-600/20 to-purple-500/20',
    border: 'border-violet-500/40',
    text: 'text-violet-300',
    glow: 'shadow-[0_0_12px_rgba(167,139,250,0.2)]'
  },
  silver: {
    label: 'Silver',
    icon: Shield,
    bg: 'bg-gradient-to-r from-purple-500/20 to-fuchsia-500/20',
    border: 'border-purple-400/40',
    text: 'text-purple-300',
    glow: 'shadow-[0_0_12px_rgba(192,132,252,0.15)]'
  },
  bronze: {
    label: 'Bronze',
    icon: Star,
    bg: 'bg-gradient-to-r from-fuchsia-700/20 to-pink-700/20',
    border: 'border-fuchsia-600/40',
    text: 'text-fuchsia-400',
    glow: 'shadow-[0_0_12px_rgba(232,121,249,0.15)]'
  },
  none: {
    label: 'Standard',
    icon: Star,
    bg: 'bg-white/5',
    border: 'border-white/10',
    text: 'text-white/60',
    glow: ''
  }
};

export default function TierBadge({ tier = 'none', size = 'sm' }) {
  const config = tierConfig[tier] || tierConfig.none;
  const Icon = config.icon;

  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 rounded-full border font-medium',
      config.bg, config.border, config.text, config.glow,
      size === 'sm' && 'px-2.5 py-0.5 text-xs',
      size === 'md' && 'px-3 py-1 text-sm',
      size === 'lg' && 'px-4 py-1.5 text-base'
    )}>
      <Icon className={cn(
        size === 'sm' && 'w-3 h-3',
        size === 'md' && 'w-4 h-4',
        size === 'lg' && 'w-5 h-5'
      )} />
      {config.label}
    </span>
  );
}