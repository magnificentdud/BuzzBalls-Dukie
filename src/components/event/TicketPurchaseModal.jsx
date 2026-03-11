import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X, Ticket, Minus, Plus, CheckCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { motion } from 'framer-motion';
import { format } from 'date-fns';

export default function TicketPurchaseModal({ event, user, onClose }) {
  const [quantity, setQuantity] = useState(1);
  const [success, setSuccess] = useState(false);
  const [ticketCode, setTicketCode] = useState('');
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (data) => base44.entities.Ticket.create(data),
    onSuccess: (ticket) => {
      setSuccess(true);
      setTicketCode(ticket.ticket_code);
      queryClient.invalidateQueries({ queryKey: ['my-tickets'] });
    },
  });

  const totalPrice = (event.ticket_price || 0) * quantity;

  const handlePurchase = () => {
    const code = `TKT-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
    mutation.mutate({
      event_id: event.id,
      event_title: event.title,
      event_date: event.date,
      venue_name: event.venue_name,
      city: event.city,
      user_email: user.email,
      user_name: user.full_name,
      quantity,
      price_per_ticket: event.ticket_price || 0,
      total_price: totalPrice,
      status: 'confirmed',
      ticket_code: code,
    });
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
            <h3 className="text-xl font-bold text-white mb-2">Tickets Booked!</h3>
            <div className="glass-card rounded-2xl p-4 mb-6 text-left space-y-2 border border-[#a855f7]/20">
              <p className="text-white font-medium text-sm">{event.title}</p>
              <p className="text-white/50 text-xs">{event.venue_name} · {event.date ? format(new Date(event.date), 'MMM d, yyyy') : ''}</p>
              <div className="flex items-center justify-between pt-2 border-t border-white/5">
                <span className="text-white/40 text-xs">{quantity} × ticket{quantity > 1 ? 's' : ''}</span>
                <span className="text-[#a855f7] font-bold">{totalPrice === 0 ? 'Free' : `$${totalPrice}`}</span>
              </div>
              <div className="flex items-center gap-2 mt-2 pt-2 border-t border-white/5">
                <Ticket className="w-4 h-4 text-[#a855f7]" />
                <span className="text-white/60 text-xs font-mono">{ticketCode}</span>
              </div>
            </div>
            <Button onClick={onClose} className="bg-gradient-to-r from-[#a855f7] to-[#c084fc] text-white font-bold px-8 py-3 rounded-xl">
              Done
            </Button>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <h3 className="text-xl font-bold text-white mb-1">Get Tickets</h3>
              <p className="text-white/40 text-sm">{event.title}</p>
              <p className="text-white/30 text-xs mt-0.5">
                {event.venue_name} · {event.date ? format(new Date(event.date), 'EEE, MMM d') : 'TBA'}
              </p>
            </div>

            {/* Ticket image preview */}
            {event.image_url && (
              <div className="relative rounded-2xl overflow-hidden h-28 mb-5">
                <img src={event.image_url} alt={event.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              </div>
            )}

            {/* Quantity selector */}
            <div className="glass-card rounded-2xl p-4 mb-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white font-medium text-sm">General Admission</p>
                  <p className="text-[#a855f7] font-bold text-lg mt-0.5">
                    {event.ticket_price === 0 ? 'Free' : `$${event.ticket_price}`}
                    <span className="text-white/30 text-xs font-normal ml-1">/ person</span>
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-white font-bold w-6 text-center">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(10, quantity + 1))}
                    className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>

            {/* Total */}
            <div className="flex items-center justify-between mb-5 px-1">
              <span className="text-white/40 text-sm">Total</span>
              <span className="text-2xl font-bold text-white">
                {totalPrice === 0 ? 'Free' : `$${totalPrice}`}
              </span>
            </div>

            <Button
              onClick={handlePurchase}
              disabled={mutation.isPending}
              className="w-full bg-gradient-to-r from-[#a855f7] to-[#c084fc] text-white font-bold py-6 rounded-xl hover:shadow-lg hover:shadow-[#a855f7]/20"
            >
              {mutation.isPending ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Ticket className="w-5 h-5 mr-2" />
                  {totalPrice === 0 ? 'Get Free Tickets' : `Purchase · $${totalPrice}`}
                </>
              )}
            </Button>
          </>
        )}
      </motion.div>
    </div>
  );
}