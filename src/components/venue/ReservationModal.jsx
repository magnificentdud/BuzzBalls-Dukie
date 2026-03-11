import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X, Calendar, Users, MessageSquare, CheckCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { motion, AnimatePresence } from 'framer-motion';

export default function ReservationModal({ table, venue, user, onClose }) {
  const [date, setDate] = useState('');
  const [partySize, setPartySize] = useState(2);
  const [specialRequests, setSpecialRequests] = useState('');
  const [success, setSuccess] = useState(false);
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (data) => base44.entities.Reservation.create(data),
    onSuccess: () => {
      setSuccess(true);
      queryClient.invalidateQueries({ queryKey: ['venue-tables'] });
      queryClient.invalidateQueries({ queryKey: ['my-reservations'] });
    },
  });

  const handleSubmit = () => {
    const code = `RES-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    mutation.mutate({
      venue_id: venue.id,
      venue_name: venue.name,
      table_id: table.id,
      table_number: table.table_number,
      section: table.section,
      user_email: user.email,
      user_name: user.full_name,
      date,
      party_size: partySize,
      special_requests: specialRequests,
      min_spend: table.min_spend,
      status: 'confirmed',
    });
  };

  const sectionColors = {
    vip: 'text-yellow-400',
    main_floor: 'text-blue-400',
    bar: 'text-green-400',
    dj_booth_area: 'text-pink-400',
    outdoor: 'text-teal-400',
    mezzanine: 'text-purple-400',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-md glass-card rounded-3xl p-6 border border-white/10 z-10"
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors">
          <X className="w-5 h-5" />
        </button>

        {success ? (
          <div className="text-center py-6">
            <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Reservation Confirmed!</h3>
            <p className="text-white/50 text-sm mb-1">
              {table.table_number} · <span className={sectionColors[table.section] || 'text-white/60'}>{table.section?.replace(/_/g, ' ')}</span>
            </p>
            <p className="text-white/40 text-xs mb-6">A confirmation has been saved to your profile.</p>
            <Button onClick={onClose} className="bg-gradient-to-r from-[#a855f7] to-[#c084fc] text-white font-bold px-8 py-3 rounded-xl">
              Done
            </Button>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <h3 className="text-xl font-bold text-white mb-1">Reserve a Table</h3>
              <p className="text-white/40 text-sm">
                {table.table_number} · <span className={sectionColors[table.section] || 'text-white/60'}>{table.section?.replace(/_/g, ' ')}</span>
                {table.capacity && ` · Up to ${table.capacity} guests`}
              </p>
              {table.min_spend && (
                <p className="text-[#a855f7] text-sm mt-1">Min. spend: ${table.min_spend}</p>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-white/60 text-sm mb-1.5 block flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" /> Date
                </label>
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="bg-white/5 border-white/10 text-white"
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div>
                <label className="text-white/60 text-sm mb-1.5 block flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" /> Party Size
                </label>
                <Input
                  type="number"
                  min={1}
                  max={table.capacity || 20}
                  value={partySize}
                  onChange={(e) => setPartySize(parseInt(e.target.value) || 1)}
                  className="bg-white/5 border-white/10 text-white"
                />
              </div>

              <div>
                <label className="text-white/60 text-sm mb-1.5 block flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5" /> Special Requests (optional)
                </label>
                <Textarea
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="Birthday, bottle service preferences..."
                  className="bg-white/5 border-white/10 text-white placeholder-white/20 h-20"
                />
              </div>

              <Button
                onClick={handleSubmit}
                disabled={!date || mutation.isPending}
                className="w-full bg-gradient-to-r from-[#a855f7] to-[#c084fc] text-white font-bold py-6 rounded-xl disabled:opacity-40"
              >
                {mutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirm Reservation'}
              </Button>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}