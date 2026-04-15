'use client';

import { useState, useEffect } from 'react';
import { Check, X, CircleDashed } from 'lucide-react';

export default function TrackerWidget() {
  const [logs, setLogs] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  // Generate 28 days for current month/streak simulation
  const today = new Date();
  const days = Array.from({ length: 28 }).map((_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (27 - i));
    return d.toISOString().split('T')[0];
  });

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await fetch('/api/logs');
        if (res.ok) {
          const data = await res.json();
          const logMap: Record<string, string> = {};
          data.logs.forEach((l: any) => {
            logMap[l.dateKey] = l.type;
          });
          setLogs(logMap);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  const handleUpdate = async (dateKey: string, newType: string) => {
    // Optimistic UI update
    setLogs(prev => ({ ...prev, [dateKey]: newType }));

    await fetch('/api/logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dateKey, type: newType })
    });
  };

  const getNextStatus = (current: string | undefined) => {
    if (!current) return 'Gym';
    if (current === 'Gym') return 'Rest';
    if (current === 'Rest') return 'Skipped';
    return 'Gym'; // Cycle back
  };

  const statusColors: any = {
    'Gym': 'bg-green-100 border-green-300 text-green-600',
    'Rest': 'bg-blue-100 border-blue-300 text-blue-600',
    'Skipped': 'bg-red-100 border-red-300 text-red-600'
  };

  return (
    <div className="glass-card">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-xl font-semibold text-slate-900">Activity Tracker</h3>
          <p className="text-sm text-slate-500">Click blocks to log your days</p>
        </div>
        <div className="flex gap-3 text-xs font-medium text-slate-600">
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-green-400"></span> Gym</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-blue-400"></span> Rest</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-red-400"></span> Skip</span>
        </div>
      </div>

      {loading ? (
        <div className="flex gap-1 animate-pulse">
          {days.map(d => <div key={d} className="w-8 h-8 rounded-lg bg-slate-300"></div>)}
        </div>
      ) : (
        <div className="flex gap-2 flex-wrap max-w-full">
          {days.map((dateKey) => {
            const status = logs[dateKey];
            const colorClass = statusColors[status] || 'bg-white border-slate-300 text-slate-400 hover:bg-slate-50 shadow-sm';
            
            return (
              <button
                key={dateKey}
                title={dateKey}
                onClick={() => handleUpdate(dateKey, getNextStatus(status))}
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl border-[1.5px] flex items-center justify-center transition-all ${colorClass}`}
              >
                {!status && <CircleDashed className="w-4 h-4 opacity-40" />}
                {status === 'Gym' && <Check className="w-5 h-5 stroke-[2.5]" />}
                {status === 'Skipped' && <X className="w-5 h-5 stroke-[2.5]" />}
                {status === 'Rest' && <span className="text-[11px] font-black">R</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
