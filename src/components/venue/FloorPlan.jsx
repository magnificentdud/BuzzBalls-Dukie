import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, DollarSign, X, Crown, Zap, Coffee, Music } from 'lucide-react';
import { cn } from '@/lib/utils';

const sectionConfig = {
  vip: { label: 'VIP Section', color: 'from-violet-600/30 to-purple-800/30', border: 'border-violet-500/40', icon: Crown, accent: '#a855f7' },
  main_floor: { label: 'Main Floor', color: 'from-slate-800/40 to-slate-900/40', border: 'border-white/10', icon: Music, accent: '#6366f1' },
  bar: { label: 'Bar Area', color: 'from-blue-900/30 to-indigo-900/30', border: 'border-blue-500/20', icon: Coffee, accent: '#3b82f6' },
  dj_booth_area: { label: 'DJ Booth Area', color: 'from-pink-900/30 to-rose-900/30', border: 'border-pink-500/20', icon: Zap, accent: '#ec4899' },
  outdoor: { label: 'Outdoor', color: 'from-emerald-900/30 to-teal-900/30', border: 'border-emerald-500/20', icon: Users, accent: '#10b981' },
  mezzanine: { label: 'Mezzanine', color: 'from-amber-900/30 to-yellow-900/30', border: 'border-amber-500/20', icon: Crown, accent: '#f59e0b' },
};

const statusConfig = {
  available: { label: 'Available', bg: 'bg-emerald-500/20', border: 'border-emerald-500/60', text: 'text-emerald-400', dot: 'bg-emerald-400' },
  reserved: { label: 'Reserved', bg: 'bg-[#a855f7]/20', border: 'border-[#a855f7]/60', text: 'text-[#a855f7]', dot: 'bg-[#a855f7]' },
  occupied: { label: 'Occupied', bg: 'bg-red-500/20', border: 'border-red-500/60', text: 'text-red-400', dot: 'bg-red-400' },
};

const typeIcons = { vip_table: Crown, booth: Users, standard: Users, bar_seat: Coffee, standing: Users };

function TableNode({ table, onClick, isSelected }) {
  const status = statusConfig[table.status] || statusConfig.available;
  const Icon = typeIcons[table.type] || Users;
  const isVip = table.section === 'vip';

  return (
    <button
      onClick={() => onClick(table)}
      style={{ left: `${table.x_pos}%`, top: `${table.y_pos}%` }}
      className={cn(
        'absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-200',
        'rounded-xl border-2 flex flex-col items-center justify-center gap-0.5',
        'hover:scale-110 hover:z-20 z-10',
        isVip ? 'w-16 h-16 md:w-18 md:h-18' : 'w-12 h-12 md:w-14 md:h-14',
        status.bg, status.border,
        isSelected && 'scale-110 ring-2 ring-white/30 z-20'
      )}
    >
      <Icon className={cn('w-3.5 h-3.5', status.text, isVip && 'w-4 h-4')} />
      <span className={cn('text-[9px] font-bold leading-none', status.text)}>
        {table.table_number}
      </span>
      <span className="text-[8px] text-white/40 leading-none">{table.capacity}p</span>
      {isVip && (
        <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 bg-[#a855f7] rounded-full flex items-center justify-center">
          <Crown className="w-2 h-2 text-white" />
        </span>
      )}
    </button>
  );
}

function TableDetail({ table, onClose }) {
  if (!table) return null;
  const status = statusConfig[table.status] || statusConfig.available;
  const sec = sectionConfig[table.section] || sectionConfig.main_floor;
  const SecIcon = sec.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.95 }}
      className="glass-card rounded-2xl p-5 border border-white/10"
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <SecIcon className="w-4 h-4" style={{ color: sec.accent }} />
            <span className="text-white/40 text-xs uppercase tracking-wider">{sec.label}</span>
          </div>
          <h3 className="text-white font-bold text-xl">Table {table.table_number}</h3>
        </div>
        <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-all">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center gap-2 mb-4">
        <span className={cn('flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold', status.bg, status.border, status.text)}>
          <span className={cn('w-1.5 h-1.5 rounded-full', status.dot)} />
          {status.label}
        </span>
        <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/60 text-xs capitalize">
          {table.type?.replace(/_/g, ' ')}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-white/5 rounded-xl p-3">
          <div className="flex items-center gap-1.5 mb-1">
            <Users className="w-3.5 h-3.5 text-white/40" />
            <span className="text-white/40 text-xs">Capacity</span>
          </div>
          <p className="text-white font-bold text-lg">{table.capacity || '—'}</p>
          <p className="text-white/30 text-xs">guests</p>
        </div>
        {table.min_spend != null && (
          <div className="bg-white/5 rounded-xl p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <DollarSign className="w-3.5 h-3.5 text-white/40" />
              <span className="text-white/40 text-xs">Min. Spend</span>
            </div>
            <p className="text-white font-bold text-lg">${table.min_spend}</p>
            <p className="text-white/30 text-xs">required</p>
          </div>
        )}
        {table.price != null && (
          <div className="bg-white/5 rounded-xl p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <DollarSign className="w-3.5 h-3.5 text-[#a855f7]" />
              <span className="text-white/40 text-xs">Reservation</span>
            </div>
            <p className="text-[#a855f7] font-bold text-lg">${table.price}</p>
            <p className="text-white/30 text-xs">per night</p>
          </div>
        )}
      </div>

      {table.status === 'available' && (
        <button className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#a855f7] to-[#7c3aed] text-white text-sm font-semibold hover:opacity-90 transition-all">
          Request Reservation
        </button>
      )}
      {table.status !== 'available' && (
        <div className={cn('w-full py-2.5 rounded-xl text-center text-sm font-semibold', status.bg, status.text)}>
          {table.status === 'reserved' ? 'Already Reserved' : 'Currently Occupied'}
        </div>
      )}
    </motion.div>
  );
}

export default function FloorPlan({ tables, onTableSelect }) {
  const [selectedTable, setSelectedTable] = useState(null);

  const handleTableClick = (table) => {
    setSelectedTable(table);
    if (onTableSelect) onTableSelect(table);
  };

  const sections = [...new Set(tables.map(t => t.section))];

  // Stats
  const available = tables.filter(t => t.status === 'available').length;
  const reserved = tables.filter(t => t.status === 'reserved').length;
  const occupied = tables.filter(t => t.status === 'occupied').length;

  return (
    <div className="space-y-6">
      {/* Legend + Stats */}
      <div className="flex flex-wrap items-center gap-3">
        {[
          { label: 'Available', ...statusConfig.available },
          { label: 'Reserved', ...statusConfig.reserved },
          { label: 'Occupied', ...statusConfig.occupied },
        ].map((s) => (
          <div key={s.label} className="flex items-center gap-2">
            <span className={cn('w-2.5 h-2.5 rounded-full', s.dot)} />
            <span className="text-white/50 text-xs">{s.label}</span>
          </div>
        ))}
        <div className="ml-auto flex gap-3 text-xs">
          <span className="text-emerald-400 font-semibold">{available} free</span>
          <span className="text-[#a855f7] font-semibold">{reserved} reserved</span>
          <span className="text-red-400 font-semibold">{occupied} occupied</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Floor Map */}
        <div className="lg:col-span-2">
          <div className="relative w-full" style={{ paddingBottom: '75%' }}>
            <div className="absolute inset-0 rounded-2xl overflow-hidden border border-white/10 bg-[#0a0820]">
              {/* DJ Booth visual at top */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-8 rounded-b-2xl bg-gradient-to-b from-pink-500/30 to-transparent border-x border-b border-pink-500/30 flex items-center justify-center">
                <span className="text-pink-400 text-[9px] font-bold uppercase tracking-widest">DJ</span>
              </div>

              {/* Dance floor */}
              <div className="absolute inset-x-[20%] top-[12%] h-[35%] rounded-2xl bg-gradient-to-b from-[#a855f7]/5 to-transparent border border-[#a855f7]/10 flex items-center justify-center">
                <span className="text-[#a855f7]/20 text-xs font-bold uppercase tracking-widest">Dance Floor</span>
              </div>

              {/* VIP section highlight */}
              {sections.includes('vip') && (
                <div className="absolute left-2 top-[10%] w-[22%] h-[50%] rounded-2xl bg-gradient-to-b from-violet-600/10 to-purple-800/5 border border-violet-500/20 flex items-end justify-center pb-2">
                  <span className="text-violet-400/40 text-[9px] font-bold uppercase tracking-widest">VIP</span>
                </div>
              )}

              {/* Bar area */}
              {sections.includes('bar') && (
                <div className="absolute bottom-4 left-[5%] right-[5%] h-10 rounded-xl bg-blue-900/20 border border-blue-500/15 flex items-center justify-center">
                  <span className="text-blue-400/40 text-[9px] font-bold uppercase tracking-widest">Bar</span>
                </div>
              )}

              {/* Tables */}
              {tables.map((table) => (
                <TableNode
                  key={table.id}
                  table={table}
                  onClick={handleTableClick}
                  isSelected={selectedTable?.id === table.id}
                />
              ))}
            </div>
          </div>

          {/* Section list below map */}
          <div className="mt-4 flex flex-wrap gap-2">
            {sections.map((sec) => {
              const cfg = sectionConfig[sec] || sectionConfig.main_floor;
              const Icon = cfg.icon;
              const count = tables.filter(t => t.section === sec && t.status === 'available').length;
              return (
                <div key={sec} className={cn('flex items-center gap-2 px-3 py-1.5 rounded-xl border bg-gradient-to-r text-xs', cfg.color, cfg.border)}>
                  <Icon className="w-3 h-3" style={{ color: cfg.accent }} />
                  <span className="text-white/70">{cfg.label}</span>
                  <span className="text-white/40">·</span>
                  <span className="text-emerald-400 font-medium">{count} free</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Detail Panel */}
        <div className="space-y-4">
          <AnimatePresence mode="wait">
            {selectedTable ? (
              <TableDetail key={selectedTable.id} table={selectedTable} onClose={() => setSelectedTable(null)} />
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="glass-card rounded-2xl p-6 flex flex-col items-center justify-center text-center min-h-[200px] border border-white/5"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#a855f7]/10 flex items-center justify-center mb-3">
                  <Users className="w-6 h-6 text-[#a855f7]" />
                </div>
                <p className="text-white/60 text-sm font-medium">Select a table</p>
                <p className="text-white/30 text-xs mt-1">Click any table on the map to see availability and pricing</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Quick stats */}
          <div className="glass-card rounded-2xl p-4 border border-white/5">
            <p className="text-white/40 text-xs uppercase tracking-wider mb-3">Floor Overview</p>
            <div className="space-y-2">
              {sections.map((sec) => {
                const cfg = sectionConfig[sec] || sectionConfig.main_floor;
                const total = tables.filter(t => t.section === sec).length;
                const avail = tables.filter(t => t.section === sec && t.status === 'available').length;
                const pct = total > 0 ? Math.round((avail / total) * 100) : 0;
                return (
                  <div key={sec}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-white/50 capitalize">{sec.replace(/_/g, ' ')}</span>
                      <span className="text-white/40">{avail}/{total} free</span>
                    </div>
                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, backgroundColor: cfg.accent }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}