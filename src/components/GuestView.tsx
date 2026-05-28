/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Wedding, Guest } from '../types';
import { Sparkles, Heart, Users, Phone, DollarSign, MessageSquare, QrCode } from 'lucide-react';

interface GuestViewProps {
  weddings: Wedding[];
  onAddGuest: (guestData: Omit<Guest, 'id' | 'created_at'>) => Promise<any>;
}

export default function GuestView({ weddings, onAddGuest }: GuestViewProps) {
  const [selectedWeddingId, setSelectedWeddingId] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [companions, setCompanions] = useState(0);
  const [relation, setRelation] = useState('ខាងកូនកំលោះ');
  const [amount, setAmount] = useState(0);
  const [note, setNote] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  // Set initial selected wedding
  useEffect(() => {
    if (weddings.length > 0 && !selectedWeddingId) {
      setSelectedWeddingId(weddings[0].id);
    }
  }, [weddings, selectedWeddingId]);

  const selectedWeddingObj = weddings.find(w => w.id === selectedWeddingId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWeddingId) {
      alert("សូមជ្រើសរើសពិធីមង្គលការជាមុនសិន!");
      return;
    }

    setLoading(true);
    try {
      await onAddGuest({
        wedding_id: selectedWeddingId,
        name,
        phone,
        companions: Number(companions) || 0,
        relation_type: relation,
        amount: Number(amount) || 0,
        note,
        status: 'pending' // default pending by requirement
      });

      // Clear fields
      setName('');
      setPhone('');
      setCompanions(0);
      setAmount(0);
      setNote('');
      setShowSuccess(true);
    } catch (err) {
      console.error(err);
      alert("ការចុះឈ្មោះមានបញ្ហា សូមព្យាយាមម្តងទៀត!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white rounded-3xl border border-rose-100 shadow-sm overflow-hidden">
      
      {/* Visual Header */}
      <div className="bg-gradient-to-r from-rose-600 via-rose-500 to-rose-400 text-center py-8 px-6 text-white relative">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/10 to-transparent"></div>
        <p className="text-xs uppercase tracking-widest font-semibold text-rose-100 mb-1">សូមស្វាគមន៍ជាទីគោរព</p>
        <h2 className="text-xl md:text-2xl font-bold khmer-serif mb-2">ចុះឈ្មោះចូលរួម & ចងដៃសិរីមង្គល</h2>
        <p className="text-xs text-rose-50/95 max-w-sm mx-auto leading-relaxed">
          សូមបំពេញព័ត៌មានខាងក្រោមដើម្បីឱ្យម្ចាស់ដើមការងាយស្រួលរៀបចំទទួលស្វាគមន៍ និងកត់ត្រញ្ជីភ្ញៀវឱ្យបានត្រឹមត្រូវ។
        </p>
      </div>

      <div className="p-6 md:p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Select Wedding */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <Heart className="w-4 h-4 text-rose-500" />
              សូមជ្រើសរើសកម្មវិធីអាពាហ៍ពិពាហ៍ <span className="text-rose-500">*</span>
            </label>
            <select
              value={selectedWeddingId}
              onChange={(e) => setSelectedWeddingId(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-200 focus:bg-white text-slate-850 transition-all cursor-pointer text-sm font-medium"
            >
              {weddings.length === 0 ? (
                <option value="">សុំទោស មិនទាន់មានកម្មវិធីមង្គលការឡើយ</option>
              ) : (
                weddings.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.title}
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Double Column inputs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-slate-400" />
                នាមនិងគោត្តនាម / ឈ្មោះ <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ឧ. លោក សុខ សំបូរ"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-200 focus:bg-white transition-all text-sm text-slate-800"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Phone className="w-4 h-4 text-slate-400" />
                លេខទូរស័ព្ទ <span className="text-rose-500">*</span>
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="ឧ. 012 345 678"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-200 focus:bg-white transition-all text-sm font-sans text-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                ចំនួនអ្នកមកជាមួយ (នាក់) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                required
                min="0"
                value={companions}
                onChange={(e) => setCompanions(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-200 focus:bg-white transition-all text-sm font-bold text-slate-800"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                ប្រភេទទំនាក់ទំនង <span className="text-rose-500">*</span>
              </label>
              <select
                value={relation}
                onChange={(e) => setRelation(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-200 focus:bg-white transition-all text-sm text-slate-800"
              >
                <option value="ខាងកូនកំលោះ">ខាងកូនកំលោះ (Groom Side)</option>
                <option value="ខាងកូនក្រមុំ">ខាងកូនក្រមុំ (Bride Side)</option>
                <option value="មិត្តភក្តិ">មិត្តភក្តិ (Friend)</option>
                <option value="ផ្សេងៗ">ផ្សេងៗ (Other relation)</option>
              </select>
            </div>
          </div>

          {/* Gift Amount in USD */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <DollarSign className="w-4 h-4 text-rose-500" />
              ចំនួនប្រាក់ចងដៃ (ប្រាក់ដុល្លារ USD)
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold font-sans">$</span>
              <input
                type="number"
                min="0"
                value={amount || ''}
                onChange={(e) => setAmount(Math.max(0, parseFloat(e.target.value) || 0))}
                placeholder="0.00"
                className="w-full pl-9 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-200 focus:bg-white transition-all text-sm font-semibold text-slate-800"
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              សូមវាយបញ្ចូលទឹកប្រាក់ ប្រសិនបើលោកអ្នកចង់វេរលុយចងដៃតាមប្រព័ន្ធ KHQR កូដខាងក្រោមនេះ។
            </p>
          </div>

          {/* Dynamic KHQR display */}
          {selectedWeddingObj && selectedWeddingObj.khqr_img_url && (
            <div className="bg-rose-50/50 border border-rose-100 rounded-2xl p-4 flex flex-col items-center justify-center text-center space-y-2">
              <span className="text-xs font-bold text-rose-800 tracking-wider uppercase flex items-center gap-1">
                <QrCode className="w-3.5 h-3.5" /> បាកុង KHQR សំរាប់វេរលុយចងដៃ
              </span>
              <div className="bg-white p-3 rounded-xl border border-rose-100 shadow-sm">
                <img
                  src={selectedWeddingObj.khqr_img_url}
                  alt="Wedding KHQR QR Code"
                  className="w-40 h-40 object-contain rounded-lg"
                  referrerPolicy="no-referrer"
                />
              </div>
              <p className="text-[11px] text-slate-500 max-w-xs leading-tight">
                ស្កែន QR កូដខាងលើជាមួយកម្មវិធីធនាគាររបស់លោកអ្នក ដើម្បីវេរប្រាក់ចងដៃជូនគូស្វាមីភរិយាថ្មី។
              </p>
            </div>
          )}

          {/* Personal Wish Note */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-slate-400" />
              សារជូនពរ / កំណត់សម្គាល់ (Notes)
            </label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="សូមជូនពរឱ្យអ្នកទាំងពីរស្រឡាញ់គ្នាដល់ចាស់កោងខ្នង..."
              className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-200 focus:bg-white transition-all text-sm text-slate-800"
            />
          </div>

          {/* Submit btn */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-rose-500 text-white font-bold py-4 px-6 rounded-xl hover:bg-rose-600 transition-all shadow-md transform active:scale-95 flex justify-center items-center gap-2 mt-2 text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="animate-spin text-sm">...</span>
            ) : (
              <>
                <Heart className="w-4 h-4 text-rose-100 animate-pulse" />
                ចុះឈ្មោះចូលរួមឥឡូវនេះ
              </>
            )}
          </button>
        </form>

        {/* Custom Success Dialog Modal */}
        {showSuccess && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
            <div className="bg-white rounded-3xl p-6 md:p-8 max-w-sm w-full text-center border border-rose-100 shadow-2xl relative animate-in zoom-in-95 duration-200">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 khmer-serif mb-2">ចុះឈ្មោះជោគជ័យ!</h3>
              <p className="text-xs text-slate-500 leading-relaxed mb-6">
                សូមអរគុណសម្រាប់ការចុះឈ្មោះចូលរួមពិធី។ ព័ត៌មានរបស់អ្នកត្រូវបានកំណត់ជាប្រភេទ{' '}
                <strong className="text-wedding-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-100">រង់ចាំការអនុម័ត (Pending)</strong>។ សូមរង់ចាំគណៈកម្មការរៀបចំមង្គលការត្រួតពិនិត្យ និងយល់ព្រម។
              </p>
              <button
                onClick={() => setShowSuccess(false)}
                className="w-full bg-slate-800 text-white font-semibold py-2.5 rounded-xl hover:bg-slate-900 transition-all cursor-pointer text-sm"
              >
                យល់ព្រម (OK)
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
