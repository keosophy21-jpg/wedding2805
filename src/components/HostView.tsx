/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Wedding, Guest } from '../types';
import { HeartHandshake, LogOut, Search, Download, Users, UserCheck, DollarSign, MessageSquare, Info } from 'lucide-react';

interface HostViewProps {
  weddings: Wedding[];
  guests: Guest[];
}

export default function HostView({ weddings, guests }: HostViewProps) {
  // Login states
  const [isHostLoggedIn, setIsHostLoggedIn] = useState(false);
  const [hostUser, setHostUser] = useState('');
  const [hostPass, setHostPass] = useState('');
  const [currentHostWedding, setCurrentHostWedding] = useState<Wedding | null>(null);

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');

  // Host Login validation
  const handleHostLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hostUser || !hostPass) return;

    // Search matches inside active weddings
    const matched = weddings.find(
      (w) => w.host_username === hostUser && w.host_password === hostPass
    );

    if (matched) {
      setCurrentHostWedding(matched);
      setIsHostLoggedIn(true);
    } else {
      alert("គណនីម្ចាស់ការ ឬលេខសម្ងាត់របស់លោកអ្នកមិនត្រឹមត្រូវឡើយ!");
    }
  };

  const handleHostLogout = () => {
    setCurrentHostWedding(null);
    setIsHostLoggedIn(false);
    setHostUser('');
    setHostPass('');
  };

  // Filter lists for current host wedding ONLY
  const hostWeddingGuests = currentHostWedding 
    ? guests.filter((g) => g.wedding_id === currentHostWedding.id)
    : [];

  const filteredGuests = hostWeddingGuests.filter((g) => {
    const q = searchQuery.toLowerCase().trim();
    return g.name.toLowerCase().includes(q) || g.phone.includes(q);
  });

  // Calculate stats based on APPROVED guests for attendees, and total registrations
  const totalRegistered = hostWeddingGuests.length;
  const approvedGuests = hostWeddingGuests.filter(g => g.status === 'approved');
  
  // Actual Attendees = Approved Guests + their companion count
  const actualAttendees = approvedGuests.reduce((acc, curr) => {
    return acc + 1 + (Number(curr.companions) || 0);
  }, 0);

  // Total Gift money amount (numeric summation)
  const totalGifts = hostWeddingGuests.reduce((sum, curr) => {
    return sum + (Number(curr.amount) || 0);
  }, 0);

  // SheetJS runtime CDN downloader
  const handleExportExcel = () => {
    if (!currentHostWedding) return;

    // Direct script injection to guarantee SheetJS library is loaded in client browser
    const runExport = () => {
      try {
        const XLSX = (window as any).XLSX;
        if (!XLSX) {
          alert("បណ្ណាល័យបង្កើត Excel កំពុងដំណើរការទាញយកពី CDN... សូមចុចម្តងទៀតក្នុងរយៈពេលប្រាំបួនវិនាទី!");
          return;
        }

        // Map Khmer key names for the spreadsheet export
        const excelData = hostWeddingGuests.map((g, index) => ({
          'ល.រ (No.)': index + 1,
          'ឈ្មោះភ្ញៀវ (Name)': g.name,
          'លេខទូរស័ព្ទ (Phone)': g.phone,
          'មកជាមួយ (Companions)': g.companions,
          'ទំនាក់ទំនង (Relation)': g.relation_type,
          'ប្រាក់ចងដៃ (Gift Amount USD)': g.amount,
          'សារជូនពរ / កំណត់សម្គាល់ (Notes)': g.note || '',
          'ស្ថានភាព (Status)': g.status === 'approved' ? 'Approved (បានអនុម័ត)' : 'Pending (រង់ចាំការត្រួតពិនិត្យ)'
        }));

        const worksheet = XLSX.utils.json_to_sheet(excelData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "បញ្ជីភ្ញៀវមង្គលការ");
        
        // Save
        const filename = `បញ្ជីភ្ញៀវ_${currentHostWedding.title.replace(/\s+/g, '_')}.xlsx`;
        XLSX.writeFile(workbook, filename);
      } catch (err) {
        console.error("SheetJS export failure:", err);
        // Fallback to simple CSV download if CDN is not accessible
        fallbackCsvDownload();
      }
    };

    if (!(window as any).XLSX) {
      const script = document.createElement('script');
      script.src = "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";
      script.onload = runExport;
      document.head.appendChild(script);
    } else {
      runExport();
    }
  };

  const fallbackCsvDownload = () => {
    if (!currentHostWedding) return;
    let csvContent = "data:text/csv;charset=utf-8,\uFEFF"; // Include BOM for proper Khmer Unicode loading in Excel
    csvContent += "ឈ្មោះភ្ញៀវ,លេខទូរស័ព្ទ,មកជាមួយ,ទំនាក់ទំនង,ប្រាក់ចងដៃ,កំណត់សម្គាល់,ស្ថានភាព\n";

    hostWeddingGuests.forEach((g) => {
      const row = [
        `"${g.name}"`,
        `"${g.phone}"`,
        g.companions,
        `"${g.relation_type}"`,
        g.amount,
        `"${(g.note || '').replace(/"/g, '""')}"`,
        `"${g.status}"`
      ].join(",");
      csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `បញ្ជីភ្ញៀវ_${currentHostWedding.title}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Login view
  if (!isHostLoggedIn) {
    return (
      <div className="max-w-md mx-auto bg-white rounded-2xl border border-rose-100 shadow-sm p-6 md:p-8">
        <div className="text-center mb-6">
          <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-3 border border-rose-100">
            <HeartHandshake className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold khmer-serif text-slate-800">ផ្ទាំងចូលកាន់ម្ចាស់ដើមការ</h2>
          <p className="text-xs text-slate-400 mt-1">សំរាប់កូនកំលោះ-កូនក្រមុំ និងក្រុមគ្រួសារ (Wedding Owners Only)</p>
        </div>

        <form onSubmit={handleHostLoginSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">គណនីម្ចាស់ដើមការ (Host Username)</label>
            <input
              type="text"
              required
              value={hostUser}
              onChange={(e) => setHostUser(e.target.value)}
              placeholder="sokha_chenda"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-200 focus:bg-white transition-all text-sm font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">លេខសម្ងាត់ (Password)</label>
            <input
              type="password"
              required
              value={hostPass}
              onChange={(e) => setHostPass(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-200 focus:bg-white transition-all text-sm font-semibold"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-rose-500 hover:bg-rose-600 text-white font-bold py-3 px-4 rounded-xl transition-all shadow-md transform active:scale-95 text-xs cursor-pointer mt-2"
          >
            ផ្ទៀងផ្ទាត់ និងមើលផ្ទាំងស្ថិតិ
          </button>
        </form>

        <div className="mt-5 border-t border-slate-100 pt-4 text-center">
          <p className="text-[11px] text-slate-400 leading-relaxed text-center">
            គណនីសាកល្បង៖ <code className="bg-rose-50 text-rose-700 font-bold px-1.5 py-0.5 rounded font-sans">sokha_chenda</code> / លេខសម្ងាត់៖ <code class="bg-rose-50 text-rose-700 font-bold px-1.5 py-0.5 rounded font-sans">weddingpassword123</code>
          </p>
        </div>
      </div>
    );
  }

  // Dashboard / Report view
  return (
    <div className="space-y-6">
      
      {/* Header Info Banner */}
      <div className="bg-white rounded-2xl border border-rose-100 shadow-md p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-rose-50 border border-rose-150 text-rose-600 rounded-full flex items-center justify-center">
            <HeartHandshake className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase">របាយការណ៍សរុបសំរាប់ម្ចាស់ការ</span>
            <h2 className="text-base md:text-lg font-bold text-slate-800 khmer-serif mt-0.5">
              {currentHostWedding?.title}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            onClick={handleExportExcel}
            className="flex-1 md:flex-none bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-xl transition-all text-xs flex justify-center items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            ទាញយកបញ្ជី Excel (SheetJS)
          </button>

          <button
            onClick={handleHostLogout}
            className="bg-slate-100 hover:bg-slate-200 text-slate-500 font-semibold py-2 px-3.5 rounded-xl text-xs flex items-center justify-center gap-1 transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            ចាកចេញ
          </button>
        </div>

      </div>

      {/* 3 Styled Wedding Statistics Cards (Role 3 Requirement with Natural Tones bottom borders) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Card 1: Total Registered Guests */}
        <div className="bg-white rounded-2xl border border-rose-50 border-b-4 border-b-rose-400 p-5 shadow-sm flex items-center gap-4 relative overflow-hidden group">
          <div className="absolute right-0 bottom-0 text-slate-50/50 group-hover:scale-110 transition-transform">
            <Users className="w-24 h-24 stroke-1 text-slate-100" />
          </div>
          <div className="p-3 bg-rose-50 text-rose-500 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
          <div className="z-10">
            <span className="text-xs text-slate-400 font-medium">ភ្ញៀវចុះឈ្មោះ (ចុះបញ្ជីសរុប)</span>
            <h3 className="text-2xl font-bold text-slate-900 mt-1 font-sans">{totalRegistered} នាក់</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">គិតទាំង Pending និង Approved</p>
          </div>
        </div>

        {/* Card 2: Actual Attendees (Approved Guests + Companions) */}
        <div className="bg-white rounded-2xl border border-emerald-50 border-b-4 border-b-emerald-400 p-5 shadow-sm flex items-center gap-4 relative overflow-hidden group">
          <div className="absolute right-0 bottom-0 text-slate-50/50 group-hover:scale-110 transition-transform">
            <UserCheck className="w-24 h-24 stroke-1 text-emerald-50" />
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <UserCheck className="w-6 h-6" />
          </div>
          <div className="z-10">
            <span className="text-xs text-slate-400 font-medium">ចំនួនអ្នកមកពិតប្រាកដ</span>
            <h3 className="text-2xl font-bold text-slate-900 mt-1 font-sans">{actualAttendees} នាក់</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">(ភ្ញៀវយល់ព្រម + ជនរួមដំណើរ)</p>
          </div>
        </div>

        {/* Card 3: Total Gift Money USD */}
        <div className="bg-white rounded-2xl border border-rose-50 border-b-4 border-b-rose-400 p-5 shadow-sm flex items-center gap-4 relative overflow-hidden group">
          <div className="absolute right-0 bottom-0 text-slate-50/50 group-hover:scale-110 transition-transform">
            <DollarSign className="w-24 h-24 stroke-1 text-rose-50" />
          </div>
          <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
            <DollarSign className="w-6 h-6" />
          </div>
          <div className="z-10">
            <span className="text-xs text-slate-400 font-medium">សរុបប្រាក់ចងដៃ</span>
            <h3 className="text-2xl font-bold text-rose-600 mt-1 font-sans">
              $ {totalGifts.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5">លុយចងដៃសរុបកត់ត្រា (គិតជា USD)</p>
          </div>
        </div>

      </div>

      {/* Guest Explorer Directory section */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-md overflow-hidden">
        
        <div className="p-4 bg-slate-50 border-b border-rose-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="relative w-full md:max-w-md">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="ស្វែងរកភ្ញៀវ..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-200"
            />
          </div>

          <span className="text-xs text-slate-500 font-bold bg-pink-50/40 border border-pink-100/50 px-3 py-1.5 rounded-xl">
            មានភ្ញៀវកត់ត្រាទិន្នន័យសរុប៖ <span className="text-wedding-700 font-sans">{filteredGuests.length}</span> នាក់
          </span>
        </div>

        {/* View Grid/Table for owner */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-rose-50 text-[10px] text-slate-400 font-bold bg-rose-50/20 uppercase tracking-wider">
                <th className="p-3">ឈ្មោះភ្ញៀវ</th>
                <th className="p-3">លេខទូរស័ព្ទ</th>
                <th className="p-3 text-center">ជនរួមដំណើរ (នាក់)</th>
                <th className="p-3">ប្រភេទទំនាក់ទំនង</th>
                <th className="p-3 text-right">ទឹកប្រាក់ចងដៃ ($)</th>
                <th className="p-3">សារជូនពរ / កំណត់សម្គាល់</th>
                <th className="p-3 text-center">ស្ថានភាព</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rose-50 text-slate-700 text-xs">
              {filteredGuests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    មិនមានទិន្នន័យភ្ញៀវចូលរួមឡើយ។
                  </td>
                </tr>
              ) : (
                filteredGuests.map((g) => (
                  <tr key={g.id} className="hover:bg-rose-50/10 transition-colors">
                    <td className="p-3 font-semibold text-slate-800">{g.name}</td>
                    <td className="p-3 font-mono text-slate-500">{g.phone}</td>
                    <td className="p-3 text-center">{g.companions}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 font-medium">
                        {g.relation_type}
                      </span>
                    </td>
                    <td className="p-3 text-right font-bold text-slate-900">$ {Number(g.amount).toFixed(2)}</td>
                    <td className="p-3 text-slate-500 font-sans italic max-w-xs truncate flex items-center gap-1">
                      {g.note ? (
                        <>
                          <MessageSquare className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                          <span>{g.note}</span>
                        </>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="p-3 text-center">
                      {g.status === 'pending' ? (
                        <span className="px-1.5 py-0.5 rounded text-[10px] text-amber-700 bg-amber-50">
                          Pending
                        </span>
                      ) : (
                        <span className="px-1.5 py-0.5 rounded text-[10px] text-emerald-700 bg-emerald-50">
                          Approved
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}
