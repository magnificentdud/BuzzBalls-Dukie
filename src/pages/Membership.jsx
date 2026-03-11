import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Crown, Shield, Star, Check, Zap, Clock, Users, Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import TierBadge from '@/components/ui/TierBadge';

const tiers = [
  {
    id: 'bronze',
    name: 'Bronze',
    price: 29,
    icon: Star,
    color: 'from-orange-700 to-amber-600',
    borderColor: 'border-orange-600/30',
    glowColor: 'hover:shadow-orange-500/10',
    features: [
      'Access to standard events',
      'Guest list requests (48h response)',
      'Basic venue access',
      'Monthly nightlife newsletter',
    ],
  },
  {
    id: 'silver',
    name: 'Silver',
    price: 79,
    icon: Shield,
    color: 'from-slate-400 to-gray-300',
    borderColor: 'border-slate-400/30',
    glowColor: 'hover:shadow-slate-400/10',
    popular: true,
    features: [
      'Everything in Bronze',
      'Priority guest list approval (24h)',
      'Access to exclusive events',
      'Skip-the-line at partner venues',
      '+1 guest on all requests',
      'VIP area access at select venues',
    ],
  },
  {
    id: 'gold',
    name: 'Gold',
    price: 199,
    icon: Crown,
    color: 'from-yellow-500 to-amber-400',
    borderColor: 'border-yellow-500/30',
    glowColor: 'hover:shadow-yellow-500/10',
    features: [
      'Everything in Silver',
      'Instant guest list approval',
      'Access to ALL events including private',
      'Complimentary bottle service (monthly)',
      'Personal concierge for reservations',
      '+3 guests on all requests',
      'Exclusive Gold-only events',
      'Airport lounge access in nightlife cities',
    ],
  },
];

export default function Membership() {
  const [user, setUser] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: membership } = useQuery({
    queryKey: ['my-membership', user?.email],
    queryFn: () => base44.entities.Membership.filter({ user_email: user.email, status: 'active' }),
    enabled: !!user?.email,
  });

  const currentTier = membership?.[0]?.tier || user?.membership_tier || 'none';

  const subscribeMutation = useMutation({
    mutationFn: async (tier) => {
      if (membership?.[0]) {
        await base44.entities.Membership.update(membership[0].id, { tier, status: 'active' });
      } else {
        await base44.entities.Membership.create({
          user_email: user.email,
          tier,
          status: 'active',
          start_date: new Date().toISOString().split('T')[0],
        });
      }
      await base44.auth.updateMe({ membership_tier: tier });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-membership'] });
    },
  });

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="relative py-16 md:py-24">
        <div className="absolute inset-0 bg-gradient-to-b from-[#d4a843]/5 to-transparent" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#a855f7]/10 border border-[#a855f7]/20 text-[#a855f7] text-xs font-medium mb-6">
              <Sparkles className="w-3 h-3" />
              Unlock Exclusive Access
            </div>
            <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">
              Choose Your <span className="text-gold-gradient">Experience</span>
            </h1>
            <p className="text-white/50 text-lg max-w-md mx-auto">
              Elevate your nightlife with premium membership perks and priority access.
            </p>
            {currentTier !== 'none' && (
              <div className="mt-6">
                <span className="text-white/40 text-sm">Current membership: </span>
                <TierBadge tier={currentTier} size="md" />
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {tiers.map((tier, i) => {
            const Icon = tier.icon;
            const isCurrentTier = currentTier === tier.id;
            return (
              <motion.div
                key={tier.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.15 }}
                className={`relative rounded-2xl glass-card p-8 transition-all duration-500 hover:shadow-2xl ${tier.glowColor} ${
                  tier.popular ? 'border-gradient ring-1 ring-[#a855f7]/20' : `border ${tier.borderColor}`
                }`}
              >
                {tier.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="px-4 py-1 rounded-full bg-gradient-to-r from-[#a855f7] to-[#c084fc] text-black text-xs font-bold">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="text-center mb-8">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${tier.color} flex items-center justify-center mx-auto mb-4 opacity-80`}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">{tier.name}</h3>
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-4xl font-bold text-gold-gradient">${tier.price}</span>
                    <span className="text-white/40 text-sm">/month</span>
                  </div>
                </div>

                <ul className="space-y-3 mb-8">
                  {tier.features.map((feature, fi) => (
                    <li key={fi} className="flex items-start gap-3 text-sm text-white/60">
                      <Check className="w-4 h-4 text-[#a855f7] mt-0.5 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Button
                  onClick={() => {
                    if (!user) {
                      base44.auth.redirectToLogin(window.location.href);
                      return;
                    }
                    subscribeMutation.mutate(tier.id);
                  }}
                  disabled={isCurrentTier || subscribeMutation.isPending}
                  className={`w-full py-6 rounded-xl font-bold text-base transition-all ${
                    isCurrentTier
                      ? 'bg-white/10 text-white/40 cursor-default'
                      : tier.popular
                        ? 'bg-gradient-to-r from-[#a855f7] to-[#c084fc] text-white hover:shadow-lg hover:shadow-[#a855f7]/20'
                        : 'bg-white/10 text-white hover:bg-white/15'
                  }`}
                >
                  {subscribeMutation.isPending ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : isCurrentTier ? (
                    'Current Plan'
                  ) : (
                    'Get Started'
                  )}
                </Button>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}