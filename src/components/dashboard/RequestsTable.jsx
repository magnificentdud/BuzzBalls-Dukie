import React from 'react';
import { format } from 'date-fns';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Check, X, Clock, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import StatusBadge from '@/components/ui/StatusBadge';
import TierBadge from '@/components/ui/TierBadge';

export default function RequestsTable({ requests, filter }) {
  const queryClient = useQueryClient();

  const notificationMessages = {
    approved: (req) => ({ title: `You're on the list! 🎉`, message: `Your guest list request for "${req.event_title}" has been approved.`, type: 'guest_list_approved' }),
    rejected: (req) => ({ title: `Guest list update`, message: `Your guest list request for "${req.event_title}" was not approved this time.`, type: 'guest_list_rejected' }),
    waitlisted: (req) => ({ title: `You've been waitlisted`, message: `Your request for "${req.event_title}" is on the waitlist.`, type: 'guest_list_waitlisted' }),
  };

  const updateMutation = useMutation({
    mutationFn: async ({ id, status, req }) => {
      await base44.entities.GuestListRequest.update(id, { status });
      const msgFn = notificationMessages[status];
      if (msgFn && req?.user_email) {
        const msg = msgFn(req);
        await base44.entities.Notification.create({
          user_email: req.user_email,
          title: msg.title,
          message: msg.message,
          type: msg.type,
          is_read: false,
          related_event_id: req.event_id,
          related_event_title: req.event_title,
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organizer-requests'] });
    },
  });

  const filtered = filter === 'all'
    ? requests
    : requests.filter(r => r.status === filter);

  if (filtered.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-10 text-center">
        <Clock className="w-10 h-10 text-white/20 mx-auto mb-3" />
        <p className="text-white/40">No {filter !== 'all' ? filter : ''} requests</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {filtered.map((req) => (
        <div key={req.id} className="glass-card rounded-xl p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-white font-medium text-sm truncate">{req.user_name || req.user_email}</h3>
                <TierBadge tier={req.membership_tier || 'none'} />
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-white/40">
                <span>{req.event_title}</span>
                {req.event_date && (
                  <span>{format(new Date(req.event_date), 'MMM d')}</span>
                )}
                <span className="flex items-center gap-1">
                  <Users className="w-3 h-3" /> Party of {req.party_size}
                </span>
              </div>
              {req.note && (
                <p className="text-white/30 text-xs mt-1 italic">"{req.note}"</p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <StatusBadge status={req.status} />
              {req.status === 'pending' && (
                <div className="flex gap-1.5">
                  <Button
                    size="sm"
                    onClick={() => updateMutation.mutate({ id: req.id, status: 'approved', req: req })}
                    className="bg-green-500/20 text-green-400 hover:bg-green-500/30 border border-green-500/20 h-8 px-3"
                  >
                    <Check className="w-3 h-3 mr-1" /> Approve
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => updateMutation.mutate({ id: req.id, status: 'rejected', req: req })}
                    className="bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/20 h-8 px-3"
                  >
                    <X className="w-3 h-3 mr-1" /> Reject
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}