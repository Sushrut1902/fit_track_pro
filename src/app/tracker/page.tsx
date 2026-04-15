'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Activity, Droplets, Moon, Brain, Save, List } from 'lucide-react';
import TrackerWidget from '@/components/TrackerWidget';

export default function TrackerPage() {
  const [water, setWater] = useState(4);
  const [sleep, setSleep] = useState(7);
  const [stress, setStress] = useState(5);
  const [note, setNote] = useState('');
  const [savedNotes, setSavedNotes] = useState<{ date: string, text: string }[]>([]);

  useEffect(() => {
    const past = localStorage.getItem('fittrack_notes');
    if (past) {
      setSavedNotes(JSON.parse(past));
    }
  }, []);

  const handleSaveMetrics = () => {
    if (note.trim()) {
      const newEntry = { date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}), text: note };
      const updated = [newEntry, ...savedNotes].slice(0, 5); // Keep last 5
      setSavedNotes(updated);
      localStorage.setItem('fittrack_notes', JSON.stringify(updated));
      setNote('');
    }
    alert('Metrics Saved Successfully!');
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        <header className="flex items-center justify-between bg-white border border-slate-200 p-4 rounded-2xl shadow-sm">
          <Link href="/dashboard" className="text-slate-500 hover:text-slate-800 font-medium flex items-center gap-2 transition-colors">
            <ArrowLeft className="w-5 h-5" /> Back to Dashboard
          </Link>
          <div className="text-blue-600 font-bold bg-blue-50 px-4 py-2 rounded-xl border border-blue-100 flex items-center gap-2">
            <Activity className="w-4 h-4" /> Daily Tracker
          </div>
        </header>

        <TrackerWidget />

        <div className="space-y-6 pt-4">
          <h2 className="text-2xl font-bold text-slate-800 mb-6 border-b border-slate-200 pb-4">Today's Advanced Metrics</h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Water */}
            <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex flex-col gap-4">
              <div className="flex justify-between items-center text-blue-500">
                <span className="font-bold flex items-center gap-2"><Droplets className="w-5 h-5" /> Hydration</span>
                <span className="text-xl font-bold">{water} Liters</span>
              </div>
              <input type="range" min="1" max="8" step="0.5" value={water} onChange={(e) => setWater(parseFloat(e.target.value))} className="w-full accent-blue-500" />
            </div>

            {/* Sleep */}
            <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex flex-col gap-4">
              <div className="flex justify-between items-center text-indigo-500">
                <span className="font-bold flex items-center gap-2"><Moon className="w-5 h-5" /> Sleep Duration</span>
                <span className="text-xl font-bold">{sleep} Hours</span>
              </div>
              <input type="range" min="3" max="12" step="0.5" value={sleep} onChange={(e) => setSleep(parseFloat(e.target.value))} className="w-full accent-indigo-500" />
            </div>

            {/* Stress */}
            <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex flex-col gap-4 sm:col-span-2">
              <div className="flex justify-between items-center text-rose-500">
                <span className="font-bold flex items-center gap-2"><Brain className="w-5 h-5" /> Neural Stress Index</span>
                <span className="text-xl font-bold text-slate-700">{stress}/10</span>
              </div>
              <input type="range" min="1" max="10" step="1" value={stress} onChange={(e) => setStress(parseInt(e.target.value))} className="w-full accent-rose-500" />
              <div className="flex justify-between text-xs text-slate-400 font-medium">
                <span>Zen</span>
                <span>Burnout</span>
              </div>
            </div>

            {/* Notes & Journal */}
            <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm sm:col-span-2">
              <label className="font-bold text-slate-700 block mb-3">Daily Performance Journal</label>
              <textarea 
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="How did your workout feel? Any injuries or breakthrough sets?"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px]"
              />
              <div className="mt-4 flex justify-end">
                <button onClick={handleSaveMetrics} className="bg-slate-900 text-white px-6 py-2 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-slate-800 transition-colors">
                  <Save className="w-4 h-4" /> Save Metrics
                </button>
              </div>

              {/* Previous Journal Entries */}
              {savedNotes.length > 0 && (
                <div className="mt-8 border-t border-slate-200 pt-6">
                  <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2"><List className="w-5 h-5"/> Recent Entries</h3>
                  <div className="space-y-3">
                    {savedNotes.map((n, idx) => (
                      <div key={idx} className="p-4 bg-slate-50 border border-slate-100 rounded-xl">
                        <span className="text-xs font-bold text-blue-500 mb-1 block">{n.date}</span>
                        <p className="text-slate-700 text-sm">{n.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
