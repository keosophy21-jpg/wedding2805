/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Wedding, Guest, Admin } from '../types';
import { 
  ShieldCheck, LogOut, PlusCircle, UserCheck, Trash, 
  Search, Check, Users, UserPlus, Heart, Image, Key, Info, HelpCircle
} from 'lucide-react';
import SupabaseCodeGenerator from './SupabaseCodeGenerator';

interface AdminViewProps {
  weddings: Wedding[];
  guests: Guest[];
  onApproveGuest: (guestId: string) => Promise<void>;
  onDeleteGuest: (guestId: string) => Promise<void>;
  onAddGuest: (guestData: Omit<Guest, 'id' | 'created_at'>) => Promise<any>;
  onCreateWedding: (weddingData: Omit<Wedding, 'id' | 'created_at'>) => Promise<Wedding>;
  isDemoMode: boolean;
  onRefreshData: () => Promise<void>;
}

export default function AdminView({ 
  weddings, 
  guests, 
  onApproveGuest, 
  onDeleteGuest, 
  onAddGuest, 
  onCreateWedding, 
  isDemoMode,
  onRefreshData 
}: AdminViewProps) {
  
  // Login states
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  // Create wedding states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newHostUser, setNewHostUser] = useState('');
  const [newHostPass, setNewHostPass] = useState('');
  const [newKhqrUrl, setNewKhqrUrl] = useState('https://i.ibb.co/ZxbT4vV/bakong-khqr-sample.png');

  // Quick guest check-in (at the door)
  const [quickName, setQuickName] = useState('');
  const [quickPhone, setQuickPhone] = useState('');
  const [quickCompanions, setQuickCompanions] = useState(0);
  const [quickRelation, setQuickRelation] = useState('ខាងកូនកំលោះ');
  const [quickAmount, setQuickAmount] = useState(0);

  // Selector / Filter states
  const [selectedWeddingId, setSelectedWeddingId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'guests' | 'code'>('guests');

  // Hardcoded fallback logic in case of demo mode
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'admin123' && password === 'password123') {
      setIsAdminLoggedIn(true);
      if (weddings.length > 0 && !selectedWeddingId) {
        setSelectedWeddingId(weddings[0].id);
      }
    } else {
      alert("គណនី ឬលេខសម្ងាត់រៀបចំការងារមិនត្រឹមត្រូវឡើយ!");
    }
  };

  const handleCreateWeddingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newHostUser || !newHostPass) {
      alert("សូមបំពេញព័ត៌មានដែលចាំបាច់ឱ្យបានគ្រប់គ្រាន់!");
      return;
    }

    try {
      const created = await onCreateWedding({
        title: newTitle,
        host_username: newHostUser,
        host_password: newHostPass,
        khqr_img_url: newKhqrUrl
      });
      alert("បង្កើតកម្មវិធីមង្គលការថ្មីទទួលបានជោគជ័យ!");
      setSelectedWeddingId(created.id);
      setShowCreateModal(false);
      // Reset fields
      setNewTitle('');
      setNewHostUser('');
      setNewHostPass('');
      setNewKhqrUrl('https://i.ibb.co/ZxbT4vV/bakong-khqr-sample.png');
    } catch (err: any) {
      console.error(err);
      alert("មិនអាចបង្កើតមង្គលការថ្មីបានទេ! ឈ្មោះអ្នកប្រើប្រាស់ (Host Username) អាចនឹងជាន់គ្នា។");
    }
  };

  const handleQuickAddGuestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const currentWeddingId = selectedWeddingId || (weddings.length > 0 ? weddings[0].id : '');
    if (!currentWeddingId) {
      alert("សូមជ្រើសរើស ឬបង្កើតកម្មវិធីមង្គលការជាមុនសិន!");
      return;
    }
    if (!quickName || !quickPhone) {
      alert("សូមបំពេញឈ្មោះ និងលេខទូរស័ព្ទភ្ញៀវ!");
      return;
    }

    try {
      await onAddGuest({
        wedding_id: currentWeddingId,
        name: quickName,
        phone: quickPhone,
        companions: Number(quickCompanions) || 0,
        relation_type: quickRelation,
        amount: Number(quickAmount) || 0,
        note: "ចុះឈ្មោះដោយផ្ទាល់ដោយគណៈកម្មការ",
        status: 'approved' // Automatically Approved because Coordinator is entering them manually
      });

      alert(`បានកត់ត្រាភ្ញៀវ ${quickName} ចូលរួមដោយជោគជ័យ!`);
      // Reset Quick form
      setQuickName('');
      setQuickPhone('');
      setQuickCompanions(0);
      setQuickAmount(0);
    } catch (err) {
      console.error(err);
      alert("កំហុសក្នុងការកត់ត្រាភ្ញៀវ!");
    }
  };

  // Filter lists
  const currentWeddingId = selectedWeddingId || (weddings.length > 0 ? weddings[0].id : '');
  const weddingGuests = guests.filter(g => g.wedding_id === currentWeddingId);
  const filteredGuests = weddingGuests.filter(g => {
    const q = searchQuery.toLowerCase().trim();
    return g.name.toLowerCase().includes(q) || g.phone.includes(q);
  });

  // Login View
  if (!isAdminLoggedIn) {
    return (
      <div className="max-w-md mx-auto bg-white rounded-2xl border border-rose-100 shadow-sm p-6 md:p-8">
        <div className="text-center mb-6">
          <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-3 border border-rose-100">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold khmer-serif text-slate-800">ផ្ទាំងចូលគណៈកម្មការរៀបចំ</h2>
          <p className="text-xs text-slate-400 mt-1">សំរាប់តែសម្របសម្រួលការងារមង្គលការ (Wedding Coordinator)</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">ឈ្មោះគណនី (Username)</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin123"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-200 focus:bg-white transition-all text-sm font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">លេខសម្ងាត់ (Password)</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-200 focus:bg-white transition-all text-sm font-semibold"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-rose-500 hover:bg-rose-600 text-white font-bold py-3 px-4 rounded-xl transition-all shadow-md transform active:scale-95 text-xs cursor-pointer mt-2"
          >
            ផ្ទៀងផ្ទាត់ និងចូលគ្រប់គ្រង
          </button>
        </form>

        <div className="mt-5 border-t border-slate-100 pt-4 text-center">
          <p className="text-[11px] text-slate-400 text-center leading-relaxed">
            គណនីសាកល្បងលឿន៖ <code className="bg-slate-100 text-rose-600 font-bold px-1.5 py-0.5 rounded font-sans">admin123</code> / លេខសម្ងាត់៖ <code className="bg-slate-100 text-rose-600 font-bold px-1.5 py-0.5 rounded font-sans">password123</code>
          </p>
        </div>
      </div>
    );
  }

  // Dashboard View
  return (
    <div className="space-y-6">
      
      {/* Top Wedding Selection & Tool Rail */}
      <div className="bg-white rounded-2xl border border-rose-100 shadow-md p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        
        <div className="flex flex-col">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">សកម្មភាពគណៈកម្មការ</span>
          <div className="flex items-center gap-2 mt-1">
            <span className={`w-2.5 h-2.5 rounded-full ${isDemoMode ? 'bg-amber-400 animate-pulse' : 'bg-emerald-500'}`} />
            <h2 className="text-base md:text-lg font-bold text-slate-800 khmer-serif">
              {isDemoMode ? 'របៀបសាកល្បង (Local Demo Mode)' : 'ទិន្នន័យផ្ទាល់ (Live Supabase database)'}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Active Wedding dropdown Switcher */}
          <div className="min-w-[200px] flex-1 md:flex-initial">
            <select
              value={currentWeddingId}
              onChange={(e) => setSelectedWeddingId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-rose-100 text-xs focus:outline-none focus:ring-2 focus:ring-rose-200 bg-[#FDFBF7] text-slate-800 font-semibold cursor-pointer"
            >
              {weddings.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.title}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-rose-500 text-white rounded-xl py-2 px-4 hover:bg-rose-600 transition-all font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer animate-pulse"
          >
            <PlusCircle className="w-4 h-4" />
            បង្កើតពិធីថ្មី
          </button>

          <button
            onClick={() => setIsAdminLoggedIn(false)}
            className="bg-slate-100 text-slate-500 rounded-xl py-2 px-3 hover:bg-slate-200 transition-all font-semibold text-xs flex items-center gap-1 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            ចាកចេញ
          </button>
        </div>

      </div>

      {/* Tabs configuration */}
      <div className="flex border-b border-rose-100 gap-6">
        <button
          onClick={() => setActiveTab('guests')}
          className={`pb-3 text-sm font-bold border-b-2 transition-all ${
            activeTab === 'guests'
              ? 'border-rose-500 text-rose-650'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          បញ្ជីឈ្មោះភ្ញៀវរួម {weddingGuests.length > 0 && `(${weddingGuests.length})`}
        </button>
        <button
          onClick={() => setActiveTab('code')}
          className={`pb-3 text-sm font-bold border-b-2 transition-all flex items-center gap-1.5 ${
            activeTab === 'code'
              ? 'border-rose-500 text-rose-650'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <HelpCircle className="w-4 h-4 text-rose-500" /> Supabase Schema & Code
        </button>
      </div>

      {activeTab === 'code' ? (
        <SupabaseCodeGenerator />
      ) : (
        <>
          {/* Quick manual additions (Main gate input) */}
          <div className="bg-white border border-rose-100 rounded-2xl p-5 shadow-sm space-y-4">
            <span className="font-bold text-slate-800 flex items-center gap-2 text-sm">
              <UserPlus className="w-4 h-4 text-rose-500" />
              បញ្ចូលឈ្មោះភ្ញៀវផ្ទាល់នៅមាត់ទ្វារ (Quick check-in & manual approve)
            </span>

            <form onSubmit={handleQuickAddGuestSubmit} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3">
              <div className="md:col-span-2">
                <input
                  type="text"
                  required
                  placeholder="ឈ្មោះភ្ញៀវសង្ឃឹមជួប..."
                  value={quickName}
                  onChange={(e) => setQuickName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-200 focus:bg-white text-xs"
                />
              </div>

              <div>
                <input
                  type="tel"
                  required
                  placeholder="លេខទូរស័ព្ទគំរូ..."
                  value={quickPhone}
                  onChange={(e) => setQuickPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-200 focus:bg-white text-xs font-sans"
                />
              </div>

              <div>
                <input
                  type="number"
                  min="0"
                  placeholder="មកជាមួយ (នាក់)"
                  value={quickCompanions || ''}
                  onChange={(e) => setQuickCompanions(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-200 focus:bg-white text-xs font-bold"
                />
              </div>

              <div>
                <select
                  value={quickRelation}
                  onChange={(e) => setQuickRelation(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-200 focus:bg-white text-xs cursor-pointer"
                >
                  <option value="ខាងកូនកំលោះ">ខាងកូនកំលោះ</option>
                  <option value="ខាងកូនក្រមុំ">ខាងកូនក្រមុំ</option>
                  <option value="មិត្តភក្តិ">មិត្តភក្តិ</option>
                  <option value="ផ្សេងៗ">ផ្សេងៗ</option>
                </select>
              </div>

              <div>
                <input
                  type="number"
                  min="0"
                  placeholder="ចំនួនចងដៃ $"
                  value={quickAmount || ''}
                  onChange={(e) => setQuickAmount(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-200 focus:bg-white text-xs font-bold text-slate-800"
                />
              </div>

              <button
                type="submit"
                className="col-span-1 sm:col-span-2 md:col-span-6 w-full bg-rose-500 hover:bg-rose-600 text-white rounded-xl py-2.5 font-bold text-xs flex items-center justify-center gap-1 shadow-sm transition-all cursor-pointer"
              >
                <Check className="w-4 h-4 text-emerald-400" /> បញ្ចូលទៅបញ្ជីដែលបានអនុម័តរួច
              </button>
            </form>
          </div>

          {/* Search bar & Guest Directory */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-md overflow-hidden">
            
            <div className="p-4 bg-slate-50 border-b border-rose-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="relative w-full md:max-w-md">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                  <Search className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  placeholder="ស្វែងរកតាមឈ្មោះ ឬលេខទូរស័ព្ទ..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-xs bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-wedding-400"
                />
              </div>

              <div className="flex items-center gap-2 text-xs font-bold text-slate-600 bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-200/40">
                រកឃើញ៖ <span className="text-wedding-700">{filteredGuests.length}</span> នាក់
              </div>
            </div>

            {/* Table data */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-rose-50 text-[10px] text-slate-400 font-bold bg-rose-50/20 uppercase tracking-wider">
                    <th className="p-3">ឈ្មោះភ្ញៀវ</th>
                    <th class="p-3">លេខទូរស័ព្ទ</th>
                    <th className="p-3 text-center">ចំនួនមកជាមួយ</th>
                    <th className="p-3">ទំនាក់ទំនង</th>
                    <th className="p-3 text-right">ចងដៃ ($)</th>
                    <th className="p-3 text-center">ស្ថានភាព</th>
                    <th className="p-3 text-center">គ្រប់គ្រង</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rose-50 text-slate-700 text-xs">
                  {filteredGuests.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-400">
                        គ្មានទិន្នន័យភ្ញៀវសម្រាប់ការស្វែងរកនេះឡើយ។
                      </td>
                    </tr>
                  ) : (
                    filteredGuests.map((g) => {
                      const isPending = g.status === 'pending';
                      return (
                        <tr key={g.id} className="hover:bg-rose-50/20 transition-colors">
                          <td className="p-3 font-semibold text-slate-800">{g.name}</td>
                          <td className="p-3 font-mono text-slate-500">{g.phone}</td>
                          <td className="p-3 text-center">{g.companions} នាក់</td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 font-medium text-slate-600">
                              {g.relation_type}
                            </span>
                          </td>
                          <td className="p-3 text-right font-bold text-slate-900">$ {Number(g.amount).toFixed(2)}</td>
                          <td className="p-3 text-center">
                            {isPending ? (
                              <span className="px-2 py-0.5 rounded-md text-[10px] text-amber-700 bg-amber-50 border border-amber-200">
                                Pending
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-md text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200">
                                Approved
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-center flex items-center justify-center gap-2">
                            {isPending && (
                              <button
                                onClick={() => onApproveGuest(g.id)}
                                className="bg-emerald-500 text-white p-1 rounded-lg hover:bg-emerald-600 transition-all cursor-pointer"
                                title="យល់ព្រម (Approve)"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              onClick={() => {
                                if (window.confirm("តើអ្នកប្រាកដជាចង់លុបឈ្មោះភ្ញៀវនេះមែនទេ?")) {
                                  onDeleteGuest(g.id);
                                }
                              }}
                              className="bg-rose-500 text-white p-1 rounded-lg hover:bg-rose-600 transition-all cursor-pointer"
                              title="លុបចោល (Delete)"
                            >
                              <Trash className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

          </div>
        </>
      )}

      {/* Modal Creator Dialog */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full border border-rose-100 shadow-2xl relative animate-in zoom-in-95 duration-150">
            
            <h3 className="text-lg font-bold text-slate-800 khmer-serif mb-4 flex items-center gap-1.5">
              <Heart className="w-5 h-5 text-wedding-600 animate-pulse" />
              រៀបចំបង្កើតព្រឹត្តិការណ៍មង្គលការថ្មី
            </h3>

            <form onSubmit={handleCreateWeddingSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5" /> ចំណងជើងកម្មវិធី (ពិធីមង្គលការ...)
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="ឧ. ពិធីមង្គលការ លី សុខា & ពេជ្រ ចិន្តា"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-wedding-400 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1">
                  <Key className="w-3.5 h-3.5" /> គណនីម្ចាស់ការដើម្បី Login (Host Username)
                </label>
                <input
                  type="text"
                  required
                  value={newHostUser}
                  onChange={(e) => setNewHostUser(e.target.value)}
                  placeholder="ឧ. sokha_chenda"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-wedding-400 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1">
                  <Key className="w-3.5 h-3.5" /> លេខសម្ងាត់ម្ចាស់ការដើម្បី Login (Host Password)
                </label>
                <input
                  type="password"
                  required
                  value={newHostPass}
                  onChange={(e) => setNewHostPass(e.target.value)}
                  placeholder="បញ្ចូលលេខសម្ងាត់កម្មវិធី..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-wedding-400 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1">
                  <Image className="w-3.5 h-3.5" /> តំណភ្ជាប់រូបភាព QR Code ចងដៃ (ImgBB/ផ្សេងៗ)
                </label>
                <input
                  type="url"
                  required
                  value={newKhqrUrl}
                  onChange={(e) => setNewKhqrUrl(e.target.value)}
                  placeholder="https://i.ibb.co/..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-wedding-400 text-xs font-sans text-slate-500"
                />
                <p className="text-[10px] text-slate-400 mt-1 flex items-start gap-1">
                  <Info className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                  សូមប្រើប្រាស់តំណភ្ជាប់រូបភាព QR code (ImgBB link) សំរាប់បញ្ចូលក្នុងប្រព័ន្ធស្កែនវេរប្រាក់របស់ភ្ញៀវ។
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="w-1/2 bg-slate-100 text-slate-600 font-semibold py-2.5 rounded-xl hover:bg-slate-200 transition-all text-xs cursor-pointer"
                >
                  បោះបង់ (Cancel)
                </button>
                <button
                  type="submit"
                  className="w-1/2 bg-rose-500 text-white font-bold py-2.5 rounded-xl hover:bg-rose-600 transition-all text-xs cursor-pointer"
                >
                  បង្កើតកម្មវិធី
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
