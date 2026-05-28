/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Heart, Settings, ShieldCheck, Award, User, RefreshCw, Database } from 'lucide-react';
import { Wedding, Guest, DatabaseConfig } from './types';
import { DEFAULT_WEDDINGS, DEFAULT_GUESTS } from './mockData';
import { getSavedConfig, saveConfig, getSupabaseClient } from './supabaseClient';
import GuestView from './components/GuestView';
import AdminView from './components/AdminView';
import HostView from './components/HostView';

export default function App() {
  const [activeView, setActiveView] = useState<'guest' | 'admin' | 'host'>('guest');
  const [weddings, setWeddings] = useState<Wedding[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [config, setConfig] = useState<DatabaseConfig>({
    supabaseUrl: '',
    supabaseAnonKey: '',
    useSupabase: false,
  });

  const [showConfigModal, setShowConfigModal] = useState(false);
  const [loading, setLoading] = useState(false);

  // Load configuration and data on component mount
  useEffect(() => {
    // 1. Load active config
    const activeConfig = getSavedConfig();
    setConfig(activeConfig);

    // 2. Setup pre-seeded local data if empty
    if (!localStorage.getItem('wedding_demo_weddings')) {
      localStorage.setItem('wedding_demo_weddings', JSON.stringify(DEFAULT_WEDDINGS));
      localStorage.setItem('wedding_demo_guests', JSON.stringify(DEFAULT_GUESTS));
    }

    refreshData(activeConfig);
  }, []);

  // Fetch lists from database or mock local storage
  const refreshData = async (activeConfig: DatabaseConfig) => {
    setLoading(true);
    try {
      if (activeConfig.useSupabase && activeConfig.supabaseUrl && activeConfig.supabaseAnonKey) {
        const supabase = getSupabaseClient();
        if (supabase) {
          // Fetch weddings
          const { data: wData, error: wErr } = await supabase
            .from('weddings')
            .select('*')
            .order('created_at', { ascending: false });

          if (wErr) throw wErr;

          // Fetch guests
          const { data: gData, error: gErr } = await supabase
            .from('guests')
            .select('*')
            .order('created_at', { ascending: false });

          if (gErr) throw gErr;

          setWeddings(wData || []);
          setGuests(gData || []);
          setLoading(false);
          return;
        }
      }

      // Fallback: load from local storage mock database
      const cachedWeddings = localStorage.getItem('wedding_demo_weddings');
      const cachedGuests = localStorage.getItem('wedding_demo_guests');

      setWeddings(cachedWeddings ? JSON.parse(cachedWeddings) : []);
      setGuests(cachedGuests ? JSON.parse(cachedGuests) : []);
    } catch (err) {
      console.error("Error refreshing dashboard stats:", err);
      // Fallback on error
      const cachedWeddings = localStorage.getItem('wedding_demo_weddings');
      const cachedGuests = localStorage.getItem('wedding_demo_guests');
      setWeddings(cachedWeddings ? JSON.parse(cachedWeddings) : []);
      setGuests(cachedGuests ? JSON.parse(cachedGuests) : []);
    } finally {
      setLoading(false);
    }
  };

  // 1. ADD / REGISTER GUEST CONTROLLER
  const handleAddGuest = async (guestData: Omit<Guest, 'id' | 'created_at'>) => {
    if (config.useSupabase) {
      const supabase = getSupabaseClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('guests')
          .insert([guestData])
          .select();

        if (error) {
          console.error("Supabase insert guest failure:", error);
          throw error;
        }
        await refreshData(config);
        return data ? data[0] : null;
      }
    }

    // LocalStorage fallback
    const newGuest: Guest = {
      id: 'g-' + Math.random().toString(36).substring(2, 11),
      ...guestData,
      created_at: new Date().toISOString()
    };

    const currentGuests = [...guests, newGuest];
    localStorage.setItem('wedding_demo_guests', JSON.stringify(currentGuests));
    setGuests(currentGuests);
    return newGuest;
  };

  // 2. APPROVE GUEST STATUS CONTROLLER
  const handleApproveGuest = async (guestId: string) => {
    if (config.useSupabase) {
      const supabase = getSupabaseClient();
      if (supabase) {
        const { error } = await supabase
          .from('guests')
          .update({ status: 'approved' })
          .eq('id', guestId);

        if (error) {
          console.error("Supabase approve guest status failed:", error);
          alert("ការអនុម័តបរាជ័យ!");
          return;
        }
        await refreshData(config);
        return;
      }
    }

    // Local storage fallback
    const updated = guests.map(g => g.id === guestId ? { ...g, status: 'approved' as const } : g);
    localStorage.setItem('wedding_demo_guests', JSON.stringify(updated));
    setGuests(updated);
  };

  // 3. DELETE GUEST RECORD CONTROLLER
  const handleDeleteGuest = async (guestId: string) => {
    if (config.useSupabase) {
      const supabase = getSupabaseClient();
      if (supabase) {
        const { error } = await supabase
          .from('guests')
          .delete()
          .eq('id', guestId);

        if (error) {
          console.error("Supabase delete failure:", error);
          alert("ការលុបភ្ញៀវបរាជ័យ!");
          return;
        }
        await refreshData(config);
        return;
      }
    }

    // Local storage fallback
    const updated = guests.filter(g => g.id !== guestId);
    localStorage.setItem('wedding_demo_guests', JSON.stringify(updated));
    setGuests(updated);
  };

  // 4. CREATE WEDDING EVENT CONTROLLER
  const handleCreateWedding = async (weddingData: Omit<Wedding, 'id' | 'created_at'>) => {
    if (config.useSupabase) {
      const supabase = getSupabaseClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('weddings')
          .insert([weddingData])
          .select();

        if (error) {
          console.error("Supabase insert wedding event failure:", error);
          throw error;
        }
        await refreshData(config);
        return data ? data[0] : null;
      }
    }

    // Local storage fallback
    const newWedding: Wedding = {
      id: 'w-' + Math.random().toString(36).substring(2, 11),
      ...weddingData,
      created_at: new Date().toISOString()
    };

    const currentWeddings = [...weddings, newWedding];
    localStorage.setItem('wedding_demo_weddings', JSON.stringify(currentWeddings));
    setWeddings(currentWeddings);
    return newWedding;
  };

  // Save Config and re-fetch everything
  const handleSaveConfigSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveConfig(config);
    setShowConfigModal(false);
    refreshData(config);
    alert(config.useSupabase 
      ? 'បានបើកដំណើរការភ្ជាប់ Supabase database រួចរាល់!' 
      : 'បានប្តូរទៅកាន់គំរូសាកល្បងមូលដ្ឋាន (Offline Demo!)'
    );
  };

  return (
    <div className="min-h-screen text-slate-800 flex flex-col bg-[#FDFBF7] selection:bg-rose-200">
      
      {/* Dynamic database banner */}
      <div className="bg-gradient-to-r from-rose-500 to-pink-500 py-2 px-4 shadow-sm text-center flex flex-col md:flex-row justify-center items-center gap-2 relative">
        <span className="text-white text-xs font-semibold tracking-wide flex items-center justify-center gap-1.5 leading-relaxed">
          <Database className="w-4 h-4 text-rose-100" />
          {config.useSupabase 
            ? '🔗 ពិធីមង្គលការ កំពុងភ្ជាប់ប្រព័ន្ធ Supabase Database ផ្ទាល់លីវ!' 
            : '💡 ដំណើរការបញ្ជូនទិន្នន័យក្នុងប្រព័ន្ធសាកល្បង Local Demo (Offline)'
          }
        </span>
        <div className="flex gap-2">
          <button
            onClick={() => setShowConfigModal(true)}
            className="text-[10px] font-bold bg-white text-rose-700 px-2.5 py-1 rounded-md border border-rose-100 hover:bg-rose-50 transition-all cursor-pointer"
          >
            កែសម្រួលដំឡើង Supabase
          </button>
          <button
            onClick={() => refreshData(config)}
            title="Refresh statistics"
            className="text-white hover:text-rose-100 focus:outline-none flex items-center justify-center"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Navigation bar */}
      <header className="bg-white border-b border-rose-100 sticky top-0 z-40 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          
          {/* Logo in elegant Natural Tones aesthetic */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-rose-500 rounded-full flex items-center justify-center text-white shadow-lg shrink-0">
              <Heart className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="font-bold text-xl text-slate-900 khmer-serif tracking-tight block">សិរីមង្គលកត់ត្រា</span>
              <span className="text-[10px] block font-bold text-rose-400 tracking-widest leading-none mt-1 uppercase">RSVP & GUEST CONTROL</span>
            </div>
          </div>

          {/* Core App Module switch navigation matching Natural Tones tab bar style */}
          <nav className="flex bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setActiveView('guest')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeView === 'guest'
                  ? 'bg-white shadow-sm text-rose-600 font-bold'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <User className="w-4 h-4" />
              ភ្ញៀវចូលរួម (RSVP)
            </button>
            <button
              onClick={() => setActiveView('admin')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeView === 'admin'
                  ? 'bg-white shadow-sm text-rose-600 font-bold'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Settings className="w-4 h-4" />
              អ្នកសម្របសម្រួល (Admin)
            </button>
            <button
              onClick={() => setActiveView('host')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeView === 'host'
                  ? 'bg-white shadow-sm text-rose-600 font-bold'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Award className="w-4 h-4" />
              ម្ចាស់ដើមការ (Host)
            </button>
          </nav>

        </div>
      </header>

      {/* Primary app payload workspace */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:py-8">
        {activeView === 'guest' && (
          <GuestView 
            weddings={weddings} 
            onAddGuest={handleAddGuest} 
          />
        )}
        {activeView === 'admin' && (
          <AdminView 
            weddings={weddings}
            guests={guests}
            onApproveGuest={handleApproveGuest}
            onDeleteGuest={handleDeleteGuest}
            onAddGuest={handleAddGuest}
            onCreateWedding={handleCreateWedding}
            isDemoMode={!config.useSupabase}
            onRefreshData={() => refreshData(config)}
          />
        )}
        {activeView === 'host' && (
          <HostView 
            weddings={weddings} 
            guests={guests} 
          />
        )}
      </main>

      {/* Styled system footer */}
      <footer className="bg-white border-t border-rose-100 py-6 text-center text-xs text-slate-400">
        <p className="khmer-serif leading-relaxed">រក្សាសិទ្ធិគ្រប់យ៉ាងប្រព័ន្ធគ្រប់គ្រងបញ្ជីសិរីមង្គលការ © 2026</p>
      </footer>

      {/* Dynamic Supabase Key Configuration modal panel */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full border border-rose-100 shadow-2xl relative">
            
            <div className="flex items-center gap-2 mb-4">
              <Database className="w-5 h-5 text-wedding-600" />
              <h3 className="text-lg font-bold text-slate-800 khmer-serif">ដំឡើងការតភ្ជាប់ទៅកាន់ Supabase</h3>
            </div>

            <form onSubmit={handleSaveConfigSubmit} className="space-y-4">
              
              <div className="bg-rose-50/50 p-3 rounded-xl border border-rose-100 flex items-center gap-3">
                <input
                  type="checkbox"
                  id="toggle-supabase"
                  checked={config.useSupabase}
                  onChange={(e) => setConfig({ ...config, useSupabase: e.target.checked })}
                  className="w-4.5 h-4.5 text-wedding-600 rounded border-slate-300 focus:ring-wedding-400 cursor-pointer"
                />
                <label htmlFor="toggle-supabase" className="text-xs font-bold text-wedding-900 cursor-pointer">
                  បើកដំណើរការតភ្ជាប់ Supabase database ពិតប្រាកដ
                </label>
              </div>

              {config.useSupabase && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Supabase Project URL</label>
                    <input
                      type="url"
                      required
                      placeholder="https://your-project-id.supabase.co"
                      value={config.supabaseUrl}
                      onChange={(e) => setConfig({ ...config, supabaseUrl: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-wedding-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Supabase Anon Key API</label>
                    <input
                      type="text"
                      required
                      placeholder="eyJhbGciOiJIUzI1NiIsIn..."
                      value={config.supabaseAnonKey}
                      onChange={(e) => setConfig({ ...config, supabaseAnonKey: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-wedding-400 font-mono"
                    />
                  </div>
                </>
              )}

              {!config.useSupabase && (
                <p className="text-[11px] text-slate-500 leading-relaxed bg-slate-50 p-3 rounded-xl">
                  ⚠️ នៅពេលបិទ Supabase នោះប្រព័ន្ធនឹងប្តូរមកប្រើប្រាស់ទិន្នន័យ Mock ដំបូងក្នុង Local storage ជំនួសវិញ។ លោកអ្នកអាចកែសម្រួលនិងបន្ថែមទិន្នន័យដើម្បីសាកល្បងមុខងារផ្សេងៗបានទាំងអស់។
                </p>
              )}

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowConfigModal(false)}
                  className="w-1/2 bg-slate-100 text-slate-550 py-2.5 rounded-xl text-xs font-semibold hover:bg-slate-250 cursor-pointer transition-colors"
                >
                  បោះបង់
                </button>
                <button
                  type="submit"
                  className="w-1/2 bg-wedding-600 text-white py-2.5 rounded-xl text-xs font-bold hover:bg-wedding-700 cursor-pointer shadow-md transition-colors"
                >
                  រក្សាទុកការដំឡើង
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
