import React, { useState } from 'react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, addMonths, subMonths, isSameMonth, isSameDay, parseISO } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { cn } from '@/lib/utils';

export default function EventCalendar({ events = [] }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(null);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calStart = startOfWeek(monthStart);
  const calEnd = endOfWeek(monthEnd);

  // Build calendar grid
  const days = [];
  let day = calStart;
  while (day <= calEnd) {
    days.push(day);
    day = addDays(day, 1);
  }

  const eventsByDate = events.reduce((acc, event) => {
    if (!event.date) return acc;
    const key = event.date.slice(0, 10);
    if (!acc[key]) acc[key] = [];
    acc[key].push(event);
    return acc;
  }, {});

  const selectedDateKey = selectedDay ? format(selectedDay, 'yyyy-MM-dd') : null;
  const selectedEvents = selectedDateKey ? (eventsByDate[selectedDateKey] || []) : [];

  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
        <h3 className="text-white font-bold text-lg">{format(currentMonth, 'MMMM yyyy')}</h3>
        <div className="flex gap-2">
          <button
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            className="p-2 rounded-xl text-white/40 hover:text-white hover:bg-white/5 transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            className="p-2 rounded-xl text-white/40 hover:text-white hover:bg-white/5 transition-all"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-4">
        {/* Day labels */}
        <div className="grid grid-cols-7 mb-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
            <div key={d} className="text-center text-xs text-white/30 font-medium py-1">{d}</div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1">
          {days.map((d, i) => {
            const key = format(d, 'yyyy-MM-dd');
            const dayEvents = eventsByDate[key] || [];
            const isCurrentMonth = isSameMonth(d, currentMonth);
            const isSelected = selectedDay && isSameDay(d, selectedDay);
            const isToday = isSameDay(d, new Date());

            return (
              <button
                key={i}
                onClick={() => setSelectedDay(isSameDay(d, selectedDay) ? null : d)}
                className={cn(
                  'relative flex flex-col items-center py-1.5 rounded-xl transition-all text-sm min-h-[44px]',
                  isCurrentMonth ? 'text-white/70' : 'text-white/20',
                  isSelected ? 'bg-[#a855f7] text-white' : 'hover:bg-white/5',
                  isToday && !isSelected ? 'ring-1 ring-[#a855f7]/50' : ''
                )}
              >
                <span className="font-medium text-xs">{format(d, 'd')}</span>
                {dayEvents.length > 0 && (
                  <div className="flex gap-0.5 mt-0.5">
                    {dayEvents.slice(0, 3).map((_, idx) => (
                      <div
                        key={idx}
                        className={cn('w-1 h-1 rounded-full', isSelected ? 'bg-white/70' : 'bg-[#a855f7]')}
                      />
                    ))}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Selected day events */}
        {selectedDay && (
          <div className="mt-4 pt-4 border-t border-white/5">
            <p className="text-white/40 text-xs mb-3">{format(selectedDay, 'EEEE, MMMM d')}</p>
            {selectedEvents.length === 0 ? (
              <p className="text-white/20 text-sm text-center py-3">No events this day</p>
            ) : (
              <div className="space-y-2">
                {selectedEvents.map(event => (
                  <Link
                    key={event.id}
                    to={createPageUrl(`EventDetail?id=${event.id}`)}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all group"
                  >
                    {event.image_url && (
                      <img src={event.image_url} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate group-hover:text-[#a855f7] transition-colors">
                        {event.title}
                      </p>
                      <p className="text-white/40 text-xs truncate">{event.venue_name} · {event.city}</p>
                    </div>
                    {event.time_start && (
                      <span className="text-[#a855f7] text-xs flex-shrink-0">{event.time_start}</span>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}