import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Users, Clock, CheckCircle } from 'lucide-react';

export default function DashboardStats({ events, requests }) {
  const totalEvents = events.length;
  const totalRequests = requests.length;
  const pendingRequests = requests.filter(r => r.status === 'pending').length;
  const approvedRequests = requests.filter(r => r.status === 'approved').length;

  const stats = [
    { label: 'Total Events', value: totalEvents, icon: Calendar, color: 'text-[#a855f7]', bg: 'bg-[#a855f7]/10' },
    { label: 'Total Requests', value: totalRequests, icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { label: 'Pending', value: pendingRequests, icon: Clock, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
    { label: 'Approved', value: approvedRequests, icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-500/10' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        return (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card rounded-2xl p-5"
          >
            <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center mb-3`}>
              <Icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
            <p className="text-white/40 text-xs mt-1">{stat.label}</p>
          </motion.div>
        );
      })}
    </div>
  );
}