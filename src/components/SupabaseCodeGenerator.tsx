/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Clipboard, Check, Download, Database, FileCode } from 'lucide-react';

export default function SupabaseCodeGenerator() {
  const [copiedSql, setCopiedSql] = useState(false);
  const [copiedHtml, setCopiedHtml] = useState(false);
  const [activeTab, setActiveTab] = useState<'sql' | 'html'>('sql');

  const pgSqlScript = `-- ==========================================
-- 1. បង្កើតតារាង Admins (Table: admins)
-- ==========================================
CREATE TABLE IF NOT EXISTS public.admins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- បញ្ចូលគណនីគំរូដំបូង (Username: admin123 / Password: password123)
INSERT INTO public.admins (username, password)
VALUES ('admin123', 'password123')
ON CONFLICT (username) DO NOTHING;

-- ==========================================
-- 2. បង្កើតតារាង Weddings (Table: weddings)
-- ==========================================
CREATE TABLE IF NOT EXISTS public.weddings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    host_username VARCHAR(100) NOT NULL UNIQUE,
    host_password VARCHAR(255) NOT NULL,
    khqr_img_url TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- 3. បង្កើតតារាង Guests (Table: guests)
-- ==========================================
CREATE TABLE IF NOT EXISTS public.guests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wedding_id UUID NOT NULL REFERENCES public.weddings(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    companions INTEGER DEFAULT 0,
    relation_type VARCHAR(100) NOT NULL,
    amount NUMERIC DEFAULT 0,
    note TEXT,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- 4. បើកដំនើរការ Row Level Security (RLS)
-- ==========================================
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weddings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guests ENABLE ROW LEVEL SECURITY;

-- ==========================================
-- 5. បង្កើត Policies សំរាប់អនុញ្ញាតសិទ្ធិ (Public Client Operations)
-- ==========================================

-- Admins Table Policies
CREATE POLICY "Allow public read of admins table" ON public.admins FOR SELECT USING (true);
CREATE POLICY "Allow public insert of admins table" ON public.admins FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update of admins table" ON public.admins FOR UPDATE USING (true);

-- Weddings Table Policies
CREATE POLICY "Allow public read of weddings table" ON public.weddings FOR SELECT USING (true);
CREATE POLICY "Allow public insert of weddings table" ON public.weddings FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update of weddings table" ON public.weddings FOR UPDATE USING (true);

-- Guests Table Policies
CREATE POLICY "Allow public read of guests table" ON public.guests FOR SELECT USING (true);
CREATE POLICY "Allow public insert of guests table" ON public.guests FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update of guests table" ON public.guests FOR UPDATE USING (true);
CREATE POLICY "Allow public delete of guests table" ON public.guests FOR DELETE USING (true);
`;

  const singleHtmlCode = `<!DOCTYPE html>
<html lang="km">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ប្រព័ន្ធចុះឈ្មោះ និងគ្រប់គ្រងភ្ញៀវមង្គលការ</title>
    
    <!-- Google Fonts: Kantumruy Pro & Hanuman -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Hanuman:wght@400;700&family=Kantumruy+Pro:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    
    <!-- Tailwind CSS Play CDN -->
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['"Kantumruy Pro"', 'sans-serif'],
                        serif: ['"Hanuman"', 'serif']
                    },
                    colors: {
                        wedding: {
                            50: '#fff1f2',
                            100: '#ffe4e6',
                            200: '#fecdd3',
                            300: '#fda4af',
                            400: '#fb7185',
                            500: '#f43f5e',
                            600: '#e11d48',
                            700: '#be123c',
                            800: '#9f1239',
                            900: '#881337',
                        }
                    }
                }
            }
        }
    </script>
    
    <!-- Supabase JS Client CDN -->
    <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
    
    <!-- SheetJS Excel Library CDN -->
    <script src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"></script>
    
    <!-- Lucide Icons CDN -->
    <script src="https://unpkg.com/lucide@latest"></script>

    <style>
        body {
            font-family: 'Kantumruy Pro', sans-serif;
            background-color: #fcf8f8;
        }
        .khmer-serif {
            font-family: 'Hanuman', serif;
        }
    </style>
</head>
<body class="min-h-screen text-slate-800 flex flex-col selection:bg-rose-200">

    <!-- Supabase Connection Alert (if keys are blank) -->
    <div id="connection-warning" class="bg-amber-500 text-white text-center py-2 px-4 text-sm font-medium flex justify-center items-center gap-2">
        <i data-lucide="alert-triangle" class="w-4 h-4"></i>
        <span>សូមបើកកូដ HTML នេះ រួចបំពេញព័ត៌មាន SUPABASE_URL និង SUPABASE_ANON_KEY នៅផ្នែកខាងក្រោមនៃកូដ ដើម្បីភ្ជាប់ទៅកាន់ database ពិតប្រាកដ។ ពេលនេះកំពុងដំនើរការក្នុងគំរូ Demo (ករណីមិនទាន់មាន Key)។</span>
    </div>

    <!-- Navigation Bar -->
    <header class="bg-white border-b border-rose-100 shadow-sm sticky top-0 z-50">
        <div class="max-w-6xl mx-auto px-4 py-3 flex flex-wrap justify-between items-center gap-3">
            <div class="flex items-center gap-2">
                <div class="bg-gradient-to-tr from-wedding-500 to-rose-400 text-white p-2 rounded-full shadow-md">
                    <i data-lucide="heart" class="w-5 h-5 animate-pulse"></i>
                </div>
                <span class="font-bold text-lg md:text-xl text-wedding-800 khmer-serif tracking-wide">សិរីមង្គលកត់ត្រា</span>
            </div>
            
            <!-- Tab Navigation with simple roles -->
            <div class="flex bg-rose-50 border border-rose-100 p-1 rounded-xl">
                <button onclick="switchView('guest')" id="tab-guest" class="role-tab px-3 py-1.5 rounded-lg text-xs md:text-sm font-medium transition-all bg-wedding-600 text-white shadow-sm">
                    <span class="flex items-center gap-1"><i data-lucide="user" class="w-4 h-4"></i> ភ្ញៀវចូលរួម (RSVP)</span>
                </button>
                <button onclick="switchView('admin')" id="tab-admin" class="role-tab px-3 py-1.5 rounded-lg text-xs md:text-sm font-medium transition-all text-slate-600 hover:text-wedding-700">
                    <span class="flex items-center gap-1"><i data-lucide="settings" class="w-4 h-4"></i> អ្នករៀបការ (Admin)</span>
                </button>
                <button onclick="switchView('host')" id="tab-host" class="role-tab px-3 py-1.5 rounded-lg text-xs md:text-sm font-medium transition-all text-slate-600 hover:text-wedding-700">
                    <span class="flex items-center gap-1"><i data-lucide="award" class="w-4 h-4"></i> ម្ចាស់ដើមការ (Host)</span>
                </button>
            </div>
        </div>
    </header>

    <!-- Main Views Container -->
    <main class="flex-1 max-w-6xl w-full mx-auto p-4 md:py-8">

        <!-- =============================================
             1. GUEST VIEW (PUBLIC RSVP & REGISTRATION)
             ============================================= -->
        <section id="view-guest" class="view-section transition-all duration-300">
            <div class="max-w-xl mx-auto bg-white rounded-2xl md:rounded-3xl border border-rose-100 shadow-xl overflow-hidden">
                <!-- Banner Image Card -->
                <div class="bg-gradient-to-r from-wedding-600 via-rose-500 to-pink-500 text-center py-8 px-6 text-white relative">
                    <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/10 to-transparent"></div>
                    <p class="text-xs uppercase tracking-widest font-semibold text-rose-100 mb-1">សូមស្វាគមន៍ជាទីគោរព</p>
                    <h2 class="text-xl md:text-2xl font-bold khmer-serif mb-2">ចុះឈ្មោះចូលរួម & ចងដៃសិរីមង្គល</h2>
                    <p class="text-xs text-rose-50/95 max-w-md mx-auto leading-relaxed">សូមបំពេញព័ត៌មានខាងក្រោមដើម្បីឱ្យម្ចាស់ដើមការងាយស្រួលរៀបចំទទួលស្វាគមន៍ និងចងក្រងសៀវភៅកត់ត្រាជួបជុំគ្នា។</p>
                </div>

                <div class="p-5 md:p-8">
                    <!-- select wedding event inside forms -->
                    <div class="mb-5">
                        <label class="block text-sm font-semibold text-slate-700 mb-1.5">សូមជ្រើសរើសពិធីមង្គលការ <span class="text-rose-500">*</span></label>
                        <select id="guest-wedding-select" onchange="updateGuestWeddingKHQR()" class="w-full px-4 py-2.5 rounded-xl border border-rose-200 focus:outline-none focus:ring-2 focus:ring-wedding-400 bg-rose-50/30 text-slate-800 transition-colors">
                            <!-- Populated via JS -->
                        </select>
                    </div>

                    <form id="rsvp-form" onsubmit="submitRsvp(event)" class="space-y-4">
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label class="block text-sm font-semibold text-slate-700 mb-1.5">នាមនិងគោត្តនាម / ឈ្មោះ <span class="text-rose-500">*</span></label>
                                <input type="text" id="g-name" required placeholder="ឧ. លោក សុខ សំបូរ" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-wedding-400 transition-all">
                            </div>
                            <div>
                                <label class="block text-sm font-semibold text-slate-700 mb-1.5">លេខទូរស័ព្ទ <span class="text-rose-500">*</span></label>
                                <input type="tel" id="g-phone" required placeholder="ឧ. 012 345 678" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-wedding-400 transition-all">
                            </div>
                        </div>

                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label class="block text-sm font-semibold text-slate-700 mb-1.5">ចំនួនអ្នកមកជាមួយ (នាក់) <span class="text-rose-500">*</span></label>
                                <input type="number" id="g-companions" required min="0" value="0" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-wedding-400 transition-all">
                            </div>
                            <div>
                                <label class="block text-sm font-semibold text-slate-700 mb-1.5">ប្រភេទទំនាក់ទំនង <span class="text-rose-500">*</span></label>
                                <select id="g-relation" required class="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-wedding-400 transition-all bg-white">
                                    <option value="ខាងកូនកំលោះ">ខាងកូនកំលោះ (Groom)</option>
                                    <option value="ខាងកូនក្រមុំ">ខាងកូនក្រមុំ (Bride)</option>
                                    <option value="មិត្តភក្តិ">មិត្តភក្តិ (Friend)</option>
                                    <option value="ផ្សេងៗ">ផ្សេងៗ (Other)</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label class="block text-sm font-semibold text-slate-700 mb-1.5">ចំនួនប្រាក់ចងដៃ (ប្រាក់ដុល្លារ USD)</label>
                            <div class="relative">
                                <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                                <input type="number" id="g-amount" min="0" value="0" placeholder="0" class="w-full pl-8 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-wedding-400 transition-all font-semibold">
                            </div>
                            <p class="text-[11px] text-slate-400 mt-1">ប្រសិនបើលោកអ្នកមានបំណងចងដៃ ឬវេរលុយជូនពរតាម KHQR code ។</p>
                        </div>

                        <!-- Payment & KHQR Section (Loads dynamically according to the selected wedding event) -->
                        <div id="khqr-container" class="bg-rose-50/50 border border-rose-100 rounded-2xl p-4 flex flex-col items-center text-center space-y-2 mt-4">
                            <span class="text-xs font-semibold text-rose-800 tracking-wider uppercase flex items-center gap-1">
                                <i data-lucide="qr-code" class="w-3.5 h-3.5"></i> បាកុង KHQR សំរាប់វេរលុយចងដៃ
                            </span>
                            <div class="bg-white p-2.5 rounded-xl border border-rose-100 shadow-sm relative group">
                                <img id="khqr-img" src="https://i.ibb.co/ZxbT4vV/bakong-khqr-sample.png" alt="KHQR For Wedding" class="w-40 h-40 object-contain rounded-lg">
                            </div>
                            <p class="text-[11px] text-slate-500 max-w-xs leading-tight">ស្កែនរូបភាពកូដខាងលើ ឬរក្សាទុក រួចប្រើប្រាស់កម្មវិធីធនាគាររបស់លោកអ្នកដើម្បីវេរប្រាក់ចងដៃដោយស្វ័យប្រវត្ត។</p>
                        </div>

                        <div>
                            <label class="block text-sm font-semibold text-slate-700 mb-1.5">សារជូនពរ / កំណត់សម្គាល់ (Notes)</label>
                            <textarea id="g-note" rows="3" placeholder="សូមជូនពរឱ្យ..." class="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-wedding-400 transition-all text-sm"></textarea>
                        </div>

                        <button type="submit" class="w-full bg-gradient-to-r from-wedding-600 to-rose-500 text-white font-bold py-3.5 px-6 rounded-xl hover:from-wedding-700 hover:to-rose-600 transition-all shadow-md transform active:scale-[0.98] flex justify-center items-center gap-2 mt-6 cursor-pointer text-sm">
                            <i data-lucide="check-circle" class="w-5 h-5"></i> ចុះឈ្មោះចូលរួមឥឡូវនេះ
                        </button>
                    </form>

                    <!-- Success Popup Modal Inside (Hidden by default) -->
                    <div id="rsvp-success-modal" class="hidden fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
                        <div class="bg-white rounded-3xl p-6 md:p-8 max-w-sm w-full text-center border border-rose-100 shadow-2xl relative animate-in zoom-in-95 duration-200">
                            <div class="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                <i data-lucide="sparkles" class="w-9 h-9"></i>
                            </div>
                            <h3 class="text-xl font-bold text-slate-800 khmer-serif mb-2">ចុះឈ្មោះទទួលបានជោគជ័យ!</h3>
                            <p class="text-xs text-slate-500 leading-relaxed mb-6">សូមអរគុណសម្រាប់ការចុះឈ្មោះចូលរួមពិធី។ ព័ត៌មានរបស់អ្នកត្រូវបានបញ្ជូនដំបូងជាប្រភេទ <strong class="text-rose-600 text-[11px] bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100">រង់ចាំការអនុម័ត (Pending)</strong>។ សូមរង់ចាំគណៈកម្មការរៀបចំមង្គលការត្រួតពិនិត្យ និងយល់ព្រម។</p>
                            <button onclick="closeRsvpSuccess()" class="w-full bg-slate-800 text-white font-semibold py-2.5 rounded-xl hover:bg-slate-900 transition-all cursor-pointer text-sm">
                                យល់ព្រម (OK)
                            </button>
                        </div>
                    </div>

                </div>
            </div>
        </section>

        <!-- =============================================
             2. ADMIN VIEW (WEDDING COORDINATOR INTERFACE)
             ============================================= -->
        <section id="view-admin" class="view-section hidden transition-all duration-300 space-y-6">
            
            <!-- ADMIN LOGIN SECTION -->
            <div id="admin-login-box" class="max-w-md mx-auto bg-white rounded-2xl border border-rose-100 shadow-lg p-6 md:p-8">
                <div class="text-center mb-6">
                    <div class="w-14 h-14 bg-rose-50 text-wedding-600 rounded-full flex items-center justify-center mx-auto mb-3">
                        <i data-lucide="shield-check" class="w-7 h-7"></i>
                    </div>
                    <h2 class="text-xl font-bold khmer-serif text-slate-800">ផ្ទាំងចូលកាន់គណនីគណៈកម្មការ</h2>
                    <p class="text-xs text-slate-400 mt-1">សំរាប់តែអ្នករៀបចំពិធីមង្គលការ (Wedding Coordinator)</p>
                </div>
                
                <form onsubmit="handleAdminLogin(event)" class="space-y-4">
                    <div>
                        <label class="block text-xs font-semibold text-slate-600 mb-1.5">គណនីអ្នកប្រើប្រាស់ (Username)</label>
                        <input type="text" id="admin-user" required placeholder="ឧ. admin123" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-wedding-400 transition-all text-sm">
                    </div>
                    <div>
                        <label class="block text-xs font-semibold text-slate-600 mb-1.5">លេខសម្ងាត់ (Password)</label>
                        <input type="password" id="admin-pass" required placeholder="ឧ. password123" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-wedding-400 transition-all text-sm">
                    </div>
                    <button type="submit" class="w-full bg-slate-800 text-white font-semibold py-3 px-4 rounded-xl hover:bg-slate-900 transition-all shadow-md transform active:scale-95 text-sm cursor-pointer">
                        ផ្ទៀងផ្ទាត់ និងចូលរៀបចំការងារ
                    </button>
                </form>
                <div class="mt-4 text-center">
                    <p class="text-[11px] text-slate-400">គណនីសាកល្បង៖ <code class="bg-slate-100 px-1 py-0.5 rounded text-rose-500 font-bold">admin123</code> / លេខសម្ងាត់៖ <code class="bg-slate-100 px-1 py-0.5 rounded text-rose-500 font-bold">password123</code></p>
                </div>
            </div>

            <!-- ADMIN DASHBOARD (CONNECTED) -->
            <div id="admin-dashboard" class="hidden space-y-6">
                <!-- Top Toolbar & Switcher -->
                <div class="bg-white rounded-2xl border border-rose-100 shadow-md p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div class="flex flex-col">
                        <span class="text-xs text-slate-400 font-medium uppercase tracking-wider">សកម្មភាពគណៈកម្មការ</span>
                        <div class="flex items-center gap-2 mt-1">
                            <i data-lucide="database" class="w-5 h-5 text-emerald-500"></i>
                            <h2 class="text-lg font-bold text-slate-800 khmer-serif" id="active-database-label">ផ្ទាំងគ្រប់គ្រង (Offline Demo)</h2>
                        </div>
                    </div>
                    <div class="flex flex-wrap items-center gap-3 w-full md:w-auto">
                        <!-- select wedding drop down -->
                        <div class="min-w-[200px] flex-1 md:flex-initial">
                            <select id="admin-wedding-select" onchange="loadAdminWeddingData()" class="w-full px-3 py-2 rounded-xl border border-rose-100 text-sm focus:outline-none focus:ring-2 focus:ring-wedding-400 bg-rose-50/20 font-medium">
                                <!-- Populated dynamically -->
                            </select>
                        </div>
                        <button onclick="openCreateWeddingModal()" class="bg-wedding-600 text-white py-2 px-4 rounded-xl hover:bg-wedding-700 transition-all flex items-center gap-1.5 text-xs font-semibold shadow-sm cursor-pointer">
                            <i data-lucide="plus-circle" class="w-4 h-4"></i> បង្កើតពិធីថ្មី
                        </button>
                        <button onclick="handleAdminLogout()" class="bg-slate-100 text-slate-600 py-2 px-3 rounded-xl hover:bg-slate-200 transition-all text-xs font-semibold flex items-center gap-1 cursor-pointer">
                            <i data-lucide="log-out" class="w-3.5 h-3.5"></i> ចាកចេញ
                        </button>
                    </div>
                </div>

                <!-- Add Guest Modal Form (Inline drawer for easy phone logging) -->
                <div class="bg-rose-50/40 border border-rose-200/60 rounded-2xl p-5 shadow-sm space-y-4">
                    <div class="flex justify-between items-center bg-white p-3 rounded-xl border border-rose-200/50">
                        <span class="font-bold text-slate-800 flex items-center gap-2 text-sm"><i data-lucide="user-plus" class="w-4 h-4 text-wedding-600"></i> បញ្ចូលឈ្មោះភ្ញៀវដោយផ្ទាល់ (ផ្ទាំងរហ័សនៅមាត់ទ្វារ)</span>
                    </div>
                    <form onsubmit="handleQuickAddGuest(event)" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3.5 mt-2">
                        <div class="md:col-span-2">
                            <input type="text" id="add-g-name" required placeholder="ឈ្មោះភ្ញៀវ" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-wedding-400 text-sm">
                        </div>
                        <div>
                            <input type="tel" id="add-g-phone" required placeholder="លេខទូរស័ព្ទ" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-wedding-400 text-sm">
                        </div>
                        <div>
                            <input type="number" id="add-g-companions" required min="0" value="0" placeholder="ចំនួនកូនចៅ" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-wedding-400 text-sm font-semibold">
                        </div>
                        <div>
                            <select id="add-g-relation" required class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-wedding-400 text-sm">
                                <option value="ខាងកូនកំលោះ">ខាងកូនកំលោះ</option>
                                <option value="ខាងកូនក្រមុំ">ខាងកូនក្រមុំ</option>
                                <option value="មិត្តភក្តិ">មិត្តភក្តិ</option>
                                <option value="ផ្សេងៗ">ផ្សេងៗ</option>
                            </select>
                        </div>
                        <div>
                            <input type="number" id="add-g-amount" min="0" value="0" placeholder="ចងដៃ ($)" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-wedding-400 text-sm font-semibold">
                        </div>
                        <button type="submit" class="md:col-span-6 w-full bg-slate-800 text-white py-2 px-4 rounded-xl hover:bg-slate-900 transition-all flex items-center justify-center gap-1.5 text-xs font-bold cursor-pointer shadow-xs mt-1">
                            <i data-lucide="check" class="w-4 h-4"></i> បញ្ចូលទៅបញ្ជីដែលបានអនុម័តរួច
                        </button>
                    </form>
                </div>

                <!-- Guest Directory Table & Filter -->
                <div class="bg-white rounded-2xl border border-slate-100 shadow-md overflow-hidden">
                    <div class="p-4 bg-slate-50 border-b border-rose-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div class="relative w-full md:max-w-md">
                            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><i data-lucide="search" class="w-4 h-4"></i></span>
                            <input type="text" id="admin-search" oninput="searchAdminGuests()" placeholder="ស្វែងរកតាមឈ្មោះ ឬលេខទូរស័ព្ទ..." class="w-full pl-9 pr-4 py-2 rounded-xl text-xs border border-slate-200 focus:outline-none focus:ring-2 focus:ring-wedding-400 bg-white">
                        </div>
                        <div class="flex items-center gap-2 text-xs text-slate-500 font-medium">
                            <span id="filtered-admin-count" class="bg-rose-100 text-wedding-800 font-bold px-2 py-0.5 rounded-md">0</span> នាក់ត្រូវបានរកឃើញ
                        </div>
                    </div>

                    <!-- Responsive Responsive table design -->
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead>
                                <tr class="border-b border-rose-50 text-xs text-slate-400 font-semibold bg-rose-50/20 uppercase tracking-wider">
                                    <th class="p-3">ឈ្មោះភ្ញៀវ</th>
                                    <th class="p-3">លេខទូរស័ព្ទ</th>
                                    <th class="p-3">មកជាមួយ</th>
                                    <th class="p-3">ទំនាក់ទំនង</th>
                                    <th class="p-3 text-right">ចងដៃ ($)</th>
                                    <th class="p-3 text-center">ស្ថានភាព</th>
                                    <th class="p-3 text-center">ការគ្រប់គ្រង</th>
                                </tr>
                            </thead>
                            <tbody id="admin-guest-table-body" class="divide-y divide-rose-50 text-slate-700 text-xs">
                                <!-- Populated dynamically -->
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- Create Wedding Modal Dialog (Hidden by default) -->
                <div id="create-wedding-modal" class="hidden fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs animate-in fade-in-20 duration-150">
                    <div class="bg-white rounded-2xl md:rounded-3xl p-6 max-w-md w-full border border-rose-100 shadow-2xl relative">
                        <button onclick="closeCreateWeddingModal()" class="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer"><i data-lucide="x" class="w-5 h-5"></i></button>
                        <h3 class="text-lg font-bold text-slate-800 khmer-serif mb-4 flex items-center gap-1.5"><i data-lucide="palette" class="w-5 h-5 text-wedding-600"></i> បង្កើតព្រឹត្តិការណ៍មង្គលការថ្មី</h3>
                        <form onsubmit="handleCreateWedding(event)" class="space-y-4">
                            <div>
                                <label class="block text-xs font-semibold text-slate-600 mb-1.5">ចំណងជើងកម្មវិធី (ពិធីមង្គលការ...)</label>
                                <input type="text" id="w-title" required placeholder="ឧ. ពិធីមង្គលការ សុខ សំបូរ & យ៉ាង ចាន់នី" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-wedding-400 text-sm">
                            </div>
                            <div>
                                <label class="block text-xs font-semibold text-slate-600 mb-1.5">គណនីម្ចាស់ដើមការ (Host Username - សំរាប់ Login)</label>
                                <input type="text" id="w-host-username" required placeholder="ឧ. sambo_channy" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-wedding-400 text-sm">
                            </div>
                            <div>
                                <label class="block text-xs font-semibold text-slate-600 mb-1.5">លេខសម្ងាត់ (Host Password - សំរាប់ Login)</label>
                                <input type="password" id="w-host-password" required placeholder="គណនីម្ចាស់ការ" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-wedding-400 text-sm">
                            </div>
                            <div>
                                <label class="block text-xs font-semibold text-slate-600 mb-1.5">រូបភាព QR Code ចងដៃ (ImgBB, Cloud, or image link)</label>
                                <input type="url" id="w-img-url" required placeholder="https://i.ibb.co/..." value="https://i.ibb.co/ZxbT4vV/bakong-khqr-sample.png" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-wedding-400 text-sm">
                                <p class="text-[10px] text-slate-400 mt-1">សូមបញ្ចូលតំណភ្ជាប់រូបភាព QR Code (ImgBB/ផ្សេងៗ) សំរាប់ឱ្យភ្ញៀវវេរលុយទូទាត់។</p>
                            </div>
                            <div class="flex gap-3 mt-6">
                                <button type="button" onclick="closeCreateWeddingModal()" class="w-1/2 bg-slate-100 text-slate-600 font-semibold py-2.5 rounded-xl hover:bg-slate-200 transition-all text-xs cursor-pointer">
                                    បោះបង់
                                </button>
                                <button type="submit" class="w-1/2 bg-wedding-600 text-white font-semibold py-2.5 rounded-xl hover:bg-wedding-700 transition-all text-xs cursor-pointer">
                                    បង្កើតកម្មវិធី
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

            </div>
        </section>

        <!-- =============================================
             3. HOST VIEW (WEDDING OWNER / STATS DASHBOARD)
             ============================================= -->
        <section id="view-host" class="view-section hidden transition-all duration-300 space-y-6">
            
            <!-- HOST LOGIN SECTION -->
            <div id="host-login-box" class="max-w-md mx-auto bg-white rounded-2xl border border-rose-100 shadow-lg p-6 md:p-8">
                <div class="text-center mb-6">
                    <div class="w-14 h-14 bg-rose-50 text-wedding-600 rounded-full flex items-center justify-center mx-auto mb-3">
                        <i data-lucide="heart-handshake" class="w-7 h-7"></i>
                    </div>
                    <h2 class="text-xl font-bold khmer-serif text-slate-800">ផ្ទាំងចូលកាន់ម្ចាស់ដើមការ</h2>
                    <p class="text-xs text-slate-400 mt-1">សំរាប់កូនកំលោះ-កូនក្រមុំ និងមាតាបិតា (Wedding Owners)</p>
                </div>
                
                <form onsubmit="handleHostLogin(event)" class="space-y-4">
                    <div>
                        <label class="block text-xs font-semibold text-slate-600 mb-1.5">គណនីម្ចាស់ដើមការ (Host Username)</label>
                        <input type="text" id="host-user" required placeholder="ឧ. sokha_chenda" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-wedding-400 transition-all text-sm">
                    </div>
                    <div>
                        <label class="block text-xs font-semibold text-slate-600 mb-1.5">លេខសម្ងាត់ (Password)</label>
                        <input type="password" id="host-pass" required placeholder="បញ្ចូលលេខសម្ងាត់" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-wedding-400 transition-all text-sm">
                    </div>
                    <button type="submit" class="w-full bg-wedding-600 text-white font-semibold py-3 px-4 rounded-xl hover:bg-wedding-700 transition-all shadow-md transform active:scale-95 text-sm cursor-pointer">
                        ផ្ទៀងផ្ទាត់ និងមើលផ្ទាំងស្ថិតិ
                    </button>
                    <div class="pt-2 text-center">
                        <p class="text-[11px] text-slate-400">គំរូសាកល្បង៖ គណនី <code class="bg-rose-50 text-rose-700 px-1 py-0.5 rounded font-bold">sokha_chenda</code> / លេខសម្ងាត់៖ <code class="bg-rose-50 text-rose-700 px-1 py-0.5 rounded font-bold font-bold">weddingpassword123</code></p>
                    </div>
                </form>
            </div>

            <!-- HOST REPORTING DASHBOARD -->
            <div id="host-dashboard" class="hidden space-y-6">
                <!-- Host Header toolbar -->
                <div class="bg-white rounded-2xl border border-rose-100 shadow-md p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center">
                            <i data-lucide="trophy" class="w-5 h-5"></i>
                        </div>
                        <div>
                            <span class="text-xs text-slate-400 font-medium">របាយការណ៍សរុបម្ចាស់ដើមការ</span>
                            <h2 class="text-base md:text-lg font-bold text-slate-800 khmer-serif" id="host-wedding-title">ពិធីមង្គលការ លី សុខា & ពេជ្រ ចិន្តា</h2>
                        </div>
                    </div>
                    <div class="flex items-center gap-2">
                        <button onclick="exportToExcel()" class="bg-emerald-600 text-white py-2 px-4 rounded-xl hover:bg-emerald-700 transition-all flex items-center gap-1.5 text-xs font-bold shadow-sm cursor-pointer">
                            <i data-lucide="download" class="w-4 h-4"></i> ទាញយកបញ្ជី Excel (SheetJS)
                        </button>
                        <button onclick="handleHostLogout()" class="bg-slate-100 text-slate-500 py-2 px-3 rounded-xl hover:bg-slate-200 transition-all text-xs font-semibold cursor-pointer">
                            ចាកចេញ
                        </button>
                    </div>
                </div>

                <!-- 3 Wedding Statistical Cards (Approved representation) -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <!-- Cards: Total Register Guests -->
                    <div class="bg-white rounded-2xl border border-rose-100 p-5 shadow-sm flex items-center gap-4 relative overflow-hidden group">
                        <div class="absolute right-0 bottom-0 text-slate-50/50 group-hover:scale-110 transition-transform">
                            <i data-lucide="users" class="w-24 h-24 stroke-1"></i>
                        </div>
                        <div class="p-3 bg-blue-50 text-blue-600 rounded-xl">
                            <i data-lucide="users" class="w-6 h-6"></i>
                        </div>
                        <div>
                            <span class="text-xs text-slate-400 font-medium font-sans">ភ្ញៀវចុះឈ្មោះ (ចុះបញ្ជីសរុប)</span>
                            <h3 class="text-2xl font-bold text-slate-800 mt-1" id="host-card-registered">0</h3>
                            <p class="text-[10px] text-slate-500 mt-0.5">គិតទាំង Pending និង Approved</p>
                        </div>
                    </div>

                    <!-- Cards: Total Actual Attendees (Approved Guests + Companions) -->
                    <div class="bg-white rounded-2xl border border-rose-100 p-5 shadow-sm flex items-center gap-4 relative overflow-hidden group">
                        <div class="absolute right-0 bottom-0 text-slate-50/50 group-hover:scale-110 transition-transform">
                            <i data-lucide="user-check" class="w-24 h-24 stroke-1"></i>
                        </div>
                        <div class="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                            <i data-lucide="user-check" class="w-6 h-6"></i>
                        </div>
                        <div>
                            <span class="text-xs text-slate-400 font-medium">ចំនួនអ្នកមកពិតប្រាកដ</span>
                            <h3 class="text-2xl font-bold text-slate-800 mt-1" id="host-card-attendees">0</h3>
                            <p class="text-[10px] text-slate-500 mt-0.5">(ភ្ញៀវយល់ព្រម + អ្នកមកជាមួយ)</p>
                        </div>
                    </div>

                    <!-- Cards: Total Gift Money (Approved + Pending in USD) -->
                    <div class="bg-white rounded-2xl border border-rose-100 p-5 shadow-sm flex items-center gap-4 relative overflow-hidden group">
                        <div class="absolute right-0 bottom-0 text-slate-50/50 group-hover:scale-110 transition-transform">
                            <i data-lucide="dollar-sign" class="w-24 h-24 stroke-1"></i>
                        </div>
                        <div class="p-3 bg-rose-50 text-wedding-600 rounded-xl">
                            <i data-lucide="dollar-sign" class="w-6 h-6"></i>
                        </div>
                        <div>
                            <span class="text-xs text-slate-400 font-medium">សរុបប្រាក់ចងដៃ</span>
                            <h3 class="text-2xl font-bold text-slate-800 mt-1 text-wedding-600" id="host-card-gifts">$0.00</h3>
                            <p class="text-[10px] text-slate-500 mt-0.5">លុយចងដៃសរុប (គិតជា USD)</p>
                        </div>
                    </div>
                </div>

                <!-- Host Guest Explorer -->
                <div class="bg-white rounded-2xl border border-slate-100 shadow-md">
                    <div class="p-4 bg-slate-50 border-b border-rose-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div class="relative w-full md:max-w-md">
                            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><i data-lucide="search" class="w-4 h-4"></i></span>
                            <input type="text" id="host-search" oninput="searchHostGuests()" placeholder="ស្វែងរកភ្ញៀវ..." class="w-full pl-9 pr-4 py-2 rounded-xl text-xs border border-slate-200 focus:outline-none focus:ring-2 focus:ring-wedding-400 bg-white">
                        </div>
                        <span class="text-xs text-slate-500 font-semibold" id="host-guest-totals">មានភ្ញៀវសុរប 0 នាក់</span>
                    </div>

                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse" id="host-excel-table">
                            <thead>
                                <tr class="border-b border-rose-50 text-xs text-slate-400 font-semibold bg-rose-50/20 uppercase tracking-wider">
                                    <th class="p-3">ឈ្មោះភ្ញៀវ</th>
                                    <th class="p-3">លេខទូរស័ព្ទ</th>
                                    <th class="p-3">មកជាមួយ (នាក់)</th>
                                    <th class="p-3">ទំនាក់ទំនង</th>
                                    <th class="p-3 text-right">ទឹកប្រាក់ចងដៃ ($)</th>
                                    <th class="p-3">សារជូនពរ / កំណត់សម្គាល់</th>
                                    <th class="p-3 text-center">ស្ថានភាព</th>
                                </tr>
                            </thead>
                            <tbody id="host-guest-table-body" class="divide-y divide-rose-50 text-slate-700 text-xs">
                                <!-- Populated dynamically -->
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </section>

    </main>

    <!-- Footer -->
    <footer class="bg-white border-t border-rose-100 py-6 text-center text-xs text-slate-400">
        <p class="khmer-serif">រក្សាសិទ្ធិគ្រប់យ៉ាងប្រព័ន្ធគ្រប់គ្រងសិរីមង្គលការ © 2026</p>
    </footer>

    <!-- =============================================
         TECHNICAL SETUP & JAVASCRIPT STATE
         ============================================= -->
    <script>
        // =============================================
        // 1. SUPABASE DATABASE CONFIGURATION & INITIALIZATION
        // =============================================
        // បំពេញចន្លោះ Supabase URL និង Anon Key នៅទីនេះដើម្បីដំនើរការជាមួយ Database ពិតប្រាកដ
        const SUPABASE_URL = "";
        const SUPABASE_ANON_KEY = "";

        let supabase = null;
        let isDemoMode = true;

        // គណនី និងទិន្នន័យបណ្ដោះអាសន្ន Demo Mode (Local Storage)
        let localAdmins = [
            { id: 'admin-1', username: 'admin123', password: 'password123' }
        ];
        let localWeddings = [
            { id: 'w-1', title: 'ពិធីមង្គលការ លី សុខា & ពេជ្រ ចិន្តា', host_username: 'sokha_chenda', host_password: 'weddingpassword123', khqr_img_url: 'https://i.ibb.co/ZxbT4vV/bakong-khqr-sample.png' },
            { id: 'w-2', title: 'ពិធីមង្គលការ ចាន់ មុនី & គីម ណារី', host_username: 'mony_nary', host_password: 'weddingpassword123', khqr_img_url: 'https://i.ibb.co/ZxbT4vV/bakong-khqr-sample.png' }
        ];
        let localGuests = [
            { id: 'g-1', wedding_id: 'w-1', name: 'លោក ស៊ុន ហេង', phone: '012345678', companions: 1, relation_type: 'ខាងកូនកំលោះ', amount: 100, note: 'សូមជូនពរឱ្យស្រឡាញ់គ្នាដល់ចាស់កោងខ្នង!', status: 'approved', created_at: new Date().toISOString() },
            { id: 'g-2', wedding_id: 'w-1', name: 'អ្នកស្រី ជា ចាន់ថា', phone: '098765432', companions: 2, relation_type: 'ខាងកូនក្រមុំ', amount: 150, note: 'ជូនពរមានសុភមង្គល និងលុយកាក់ហូរហៀរ!', status: 'approved', created_at: new Date().toISOString() },
            { id: 'g-3', wedding_id: 'w-1', name: 'កញ្ញា លីដា សុភ័ក្រ', phone: '077123987', companions: 0, relation_type: 'មិត្តភក្តិ', amount: 50, note: 'រីករាយថ្ងៃមង្គលការមិត្តសម្លាញ់!', status: 'pending', created_at: new Date().toISOString() }
        ];

        // variables to filter
        let currentAdminWeddingId = '';
        let currentHostWeddingId = '';
        let loggedInAdmin = null;
        let loggedInHost = null;

        // ផ្ទៀងផ្ទាត់និងចាប់ផ្តើមភ្ជាប់ database
        function initDatabase() {
            // Check dynamic window environment variable or constants
            const url = window.env?.SUPABASE_URL || SUPABASE_URL || '';
            const key = window.env?.SUPABASE_ANON_KEY || SUPABASE_ANON_KEY || '';

            if (url && key) {
                try {
                    supabase = supabaseClient.createClient(url, key);
                    isDemoMode = false;
                    document.getElementById('connection-warning').classList.add('hidden');
                    console.log("Connected to Supabase production database!");
                } catch (e) {
                    console.error("Failed to connect with Supabase library, falling back to LocalStorage demo", e);
                }
            } else {
                console.log("Supabase info missing. App is running in LocalStorage Demo Mode.");
            }

            // Sync with local Storage
            if (isDemoMode) {
                if (!localStorage.getItem('wedding_demo_weddings')) {
                    localStorage.setItem('wedding_demo_weddings', JSON.stringify(localWeddings));
                    localStorage.setItem('wedding_demo_guests', JSON.stringify(localGuests));
                    localStorage.setItem('wedding_demo_admins', JSON.stringify(localAdmins));
                } else {
                    localWeddings = JSON.parse(localStorage.getItem('wedding_demo_weddings'));
                    localGuests = JSON.parse(localStorage.getItem('wedding_demo_guests'));
                    localAdmins = JSON.parse(localStorage.getItem('wedding_demo_admins'));
                }
            }
        }

        // =============================================
        // 2. CORE DATABASE INTERACTION HOOKS
        // =============================================
        async function fetchWeddings() {
            if (!isDemoMode) {
                const { data, error } = await supabase.from('weddings').select('*').order('created_at', { ascending: false });
                if (error) {
                    console.error("Error fetching weddings", error);
                    return localWeddings;
                }
                return data;
            }
            return localWeddings;
        }

        async function fetchGuests(weddingId) {
            if (!isDemoMode) {
                const { data, error } = await supabase.from('guests').select('*').eq('wedding_id', weddingId).order('created_at', { ascending: false });
                if (error) {
                    console.error("Error fetching guests", error);
                    return localGuests.filter(g => g.wedding_id === weddingId);
                }
                return data;
            }
            return localGuests.filter(g => g.wedding_id === weddingId);
        }

        async function addGuest(guestData) {
            if (!isDemoMode) {
                const { data, error } = await supabase.from('guests').insert([guestData]).select();
                if (error) {
                    console.error("Error inserting guest", error);
                    throw error;
                }
                return data[0];
            } else {
                const newGuest = {
                    id: 'g-' + Math.random().toString(36).substr(2, 9),
                    ...guestData,
                    created_at: new Date().toISOString()
                };
                localGuests.unshift(newGuest);
                localStorage.setItem('wedding_demo_guests', JSON.stringify(localGuests));
                return newGuest;
            }
        }

        async function updateGuestStatus(guestId, status) {
            if (!isDemoMode) {
                const { data, error } = await supabase.from('guests').update({ status }).eq('id', guestId).select();
                if (error) {
                    console.error("Error updating status", error);
                    return;
                }
            } else {
                localGuests = localGuests.map(g => g.id === guestId ? { ...g, status } : g);
                localStorage.setItem('wedding_demo_guests', JSON.stringify(localGuests));
            }
        }

        async function deleteGuest(guestId) {
            if (!isDemoMode) {
                const { error } = await supabase.from('guests').delete().eq('id', guestId);
                if (error) {
                    console.error("Error deleting guest", error);
                    return;
                }
            } else {
                localGuests = localGuests.filter(g => g.id !== guestId);
                localStorage.setItem('wedding_demo_guests', JSON.stringify(localGuests));
            }
        }

        async function addWedding(weddingData) {
            if (!isDemoMode) {
                const { data, error } = await supabase.from('weddings').insert([weddingData]).select();
                if (error) {
                    console.error("Error inserting wedding", error);
                    throw error;
                }
                return data[0];
            } else {
                const newWedding = {
                    id: 'w-' + Math.random().toString(36).substr(2, 9),
                    ...weddingData,
                    created_at: new Date().toISOString()
                };
                localWeddings.push(newWedding);
                localStorage.setItem('wedding_demo_weddings', JSON.stringify(localWeddings));
                return newWedding;
            }
        }

        // =============================================
        // 3. PAGE VIEW ROUTING
        // =============================================
        function switchView(viewName) {
            document.querySelectorAll('.view-section').forEach(node => {
                node.classList.add('hidden');
            });
            document.querySelectorAll('.role-tab').forEach(node => {
                node.classList.remove('bg-wedding-600', 'text-white', 'shadow-sm');
                node.classList.add('text-slate-600');
            });

            const activeTabButton = document.getElementById('tab-' + viewName);
            if (activeTabButton) {
                activeTabButton.classList.remove('text-slate-600');
                activeTabButton.classList.add('bg-wedding-600', 'text-white', 'shadow-sm');
            }

            const targetSection = document.getElementById('view-' + viewName);
            if (targetSection) {
                targetSection.classList.remove('hidden');
            }

            // Sync dynamic logic on load
            if (viewName === 'guest') {
                populateGuestWeddings();
            } else if (viewName === 'admin' && loggedInAdmin) {
                loadAdminDashboard();
            } else if (viewName === 'host' && loggedInHost) {
                loadHostDashboard();
            }
        }

        // =============================================
        // 4. GUEST VIEW LOGIC
        // =============================================
        async function populateGuestWeddings() {
            const weddingsList = await fetchWeddings();
            const selectNode = document.getElementById('guest-wedding-select');
            selectNode.innerHTML = "";
            weddingsList.forEach(w => {
                const opt = document.createElement('option');
                opt.value = w.id;
                opt.innerText = w.title;
                selectNode.appendChild(opt);
            });
            updateGuestWeddingKHQR();
        }

        async function updateGuestWeddingKHQR() {
            const selectNode = document.getElementById('guest-wedding-select');
            const selectedWeddingId = selectNode.value;
            const weddingsList = await fetchWeddings();
            const chosen = weddingsList.find(w => w.id === selectedWeddingId);
            
            if (chosen) {
                document.getElementById('khqr-img').src = chosen.khqr_img_url;
            }
        }

        async function submitRsvp(event) {
            event.preventDefault();
            const weddingId = document.getElementById('guest-wedding-select').value;
            const name = document.getElementById('g-name').value;
            const phone = document.getElementById('g-phone').value;
            const companions = parseInt(document.getElementById('g-companions').value) || 0;
            const relation_type = document.getElementById('g-relation').value;
            const amount = parseFloat(document.getElementById('g-amount').value) || 0;
            const note = document.getElementById('g-note').value;

            const guestData = {
                wedding_id: weddingId,
                name: name,
                phone: phone,
                companions: companions,
                relation_type: relation_type,
                amount: amount,
                note: note,
                status: 'pending' // default pending as required
            };

            try {
                await addGuest(guestData);
                document.getElementById('rsvp-success-modal').classList.remove('hidden');
                document.getElementById('rsvp-form').reset();
            } catch (e) {
                alert("មានបញ្ហាក្នុងការចុះឈ្មោះ លោកអ្នកអាចសាកល្បងម្តងទៀត!");
            }
        }

        function closeRsvpSuccess() {
            document.getElementById('rsvp-success-modal').classList.add('hidden');
        }

        // =============================================
        // 5. ADMIN VIEW LOGIC
        // =============================================
        async function handleAdminLogin(event) {
            event.preventDefault();
            const u = document.getElementById('admin-user').value;
            const p = document.getElementById('admin-pass').value;

            let success = false;
            if (!isDemoMode) {
                const { data, error } = await supabase.from('admins').select('*').eq('username', u).eq('password', p).maybeSingle();
                if (data) {
                    loggedInAdmin = data;
                    success = true;
                }
            } else {
                const matched = localAdmins.find(adm => adm.username === u && adm.password === p);
                if (matched) {
                    loggedInAdmin = matched;
                    success = true;
                }
            }

            if (success) {
                document.getElementById('admin-login-box').classList.add('hidden');
                document.getElementById('admin-dashboard').classList.remove('hidden');
                loadAdminDashboard();
            } else {
                alert("គណនី ឬលេខសម្ងាត់រៀបចំការងារមិនត្រឹមត្រូវឡើយ!");
            }
        }

        function handleAdminLogout() {
            loggedInAdmin = null;
            document.getElementById('admin-login-box').classList.remove('hidden');
            document.getElementById('admin-dashboard').classList.add('hidden');
        }

        async function loadAdminDashboard() {
            document.getElementById('active-database-label').innerText = isDemoMode ? "ផ្ទាំងគ្រប់គ្រង (Offline Demo)" : "ផ្ទាំងគ្រប់គ្រង (Supabase Active)";
            const weddingsList = await fetchWeddings();
            const selectNode = document.getElementById('admin-wedding-select');
            
            const prevSelectedId = selectNode.value || currentAdminWeddingId;
            selectNode.innerHTML = "";
            
            weddingsList.forEach(w => {
                const opt = document.createElement('option');
                opt.value = w.id;
                opt.innerText = w.title;
                selectNode.appendChild(opt);
            });

            if (weddingsList.length > 0) {
                if (prevSelectedId && weddingsList.some(w => w.id === prevSelectedId)) {
                    selectNode.value = prevSelectedId;
                }
                currentAdminWeddingId = selectNode.value;
                loadAdminWeddingData();
            }
        }

        async function loadAdminWeddingData() {
            currentAdminWeddingId = document.getElementById('admin-wedding-select').value;
            if (!currentAdminWeddingId) return;

            searchAdminGuests();
        }

        async function searchAdminGuests() {
            if (!currentAdminWeddingId) return;
            const guestsList = await fetchGuests(currentAdminWeddingId);
            const searchKey = document.getElementById('admin-search').value.toLowerCase().trim();

            const filtered = guestsList.filter(g => 
                g.name.toLowerCase().includes(searchKey) || 
                g.phone.includes(searchKey)
            );

            document.getElementById('filtered-admin-count').innerText = filtered.length;

            const tableBody = document.getElementById('admin-guest-table-body');
            tableBody.innerHTML = "";

            if (filtered.length === 0) {
                tableBody.innerHTML = \`<tr><td colspan="7" class="p-8 text-center text-slate-400">មិនមានទិន្នន័យភ្ញៀវចូលរួមឡើយ</td></tr>\`;
                return;
            }

            filtered.forEach(g => {
                const tr = document.createElement('tr');
                tr.className = "hover:bg-slate-50 transition-colors";

                const isPending = g.status === 'pending';

                tr.innerHTML = \`
                    <td class="p-3 font-semibold text-slate-800">\${g.name}</td>
                    <td class="p-3 font-mono text-slate-600">\${g.phone}</td>
                    <td class="p-3 text-center">\${g.companions} នាក់</td>
                    <td class="p-3"><span class="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 font-medium">\${g.relation_type}</span></td>
                    <td class="p-3 text-right font-bold text-slate-900">\$\${parseFloat(g.amount).toFixed(2)}</td>
                    <td class="p-3 text-center">
                        \${isPending 
                            ? '<span class="px-2 py-0.5 rounded-md text-[10px] text-amber-700 bg-amber-50 border border-amber-200">Pending</span>'
                            : '<span class="px-2 py-0.5 rounded-md text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200">Approved</span>'
                        }
                    </td>
                    <td class="p-3 text-center space-x-1.5 flex justify-center items-center">
                        \${isPending 
                            ? \`<button onclick="approveGuest('\${g.id}')" class="bg-emerald-500 text-white p-1 rounded hover:bg-emerald-600 transition-colors cursor-pointer" title="យល់ព្រម"><i data-lucide="check" class="w-4 h-4"></i></button>\`
                            : ''
                        }
                        <button onclick="removeGuest('\${g.id}')" class="bg-rose-500 text-white p-1 rounded hover:bg-rose-600 transition-colors cursor-pointer" title="លុបចោល"><i data-lucide="trash" class="w-4 h-4"></i></button>
                    </td>
                \`;
                tableBody.appendChild(tr);
            });

            lucide.createIcons();
        }

        async function approveGuest(guestId) {
            await updateGuestStatus(guestId, 'approved');
            searchAdminGuests();
        }

        async function removeGuest(guestId) {
            if (confirm("តើអ្នកពិតជាចង់លុបចោលភ្ញៀវនេះមែនទេ?")) {
                await deleteGuest(guestId);
                searchAdminGuests();
            }
        }

        async function handleQuickAddGuest(event) {
            event.preventDefault();
            if (!currentAdminWeddingId) {
                alert("មិនទាន់បានជ្រើសរើសកម្មវិធីឡើយ!");
                return;
            }

            const name = document.getElementById('add-g-name').value;
            const phone = document.getElementById('add-g-phone').value;
            const companions = parseInt(document.getElementById('add-g-companions').value) || 0;
            const relation_type = document.getElementById('add-g-relation').value;
            const amount = parseFloat(document.getElementById('add-g-amount').value) || 0;

            const guestData = {
                wedding_id: currentAdminWeddingId,
                name: name,
                phone: phone,
                companions: companions,
                relation_type: relation_type,
                amount: amount,
                note: "បញ្ចូលដោយផ្ទាល់ដោយគណៈកម្មការ",
                status: 'approved' // Automatically approved
            };

            await addGuest(guestData);
            document.getElementById('add-g-name').value = '';
            document.getElementById('add-g-phone').value = '';
            document.getElementById('add-g-companions').value = '0';
            document.getElementById('add-g-amount').value = '0';

            searchAdminGuests();
        }

        function openCreateWeddingModal() {
            document.getElementById('create-wedding-modal').classList.remove('hidden');
        }

        function closeCreateWeddingModal() {
            document.getElementById('create-wedding-modal').classList.add('hidden');
        }

        async function handleCreateWedding(event) {
            event.preventDefault();
            const title = document.getElementById('w-title').value;
            const host_username = document.getElementById('w-host-username').value;
            const host_password = document.getElementById('w-host-password').value;
            const khqr_img_url = document.getElementById('w-img-url').value;

            const weddingData = {
                title,
                host_username,
                host_password,
                khqr_img_url
            };

            try {
                await addWedding(weddingData);
                closeCreateWeddingModal();
                alert("កម្មវិធីមង្គលការថ្មីត្រូវបានរៀបចំរួចរាល់!");
                loadAdminDashboard();
            } catch(e) {
                alert("បង្កើតមិនបានជោគជ័យឡើយ! ឈ្មោះអ្នកប្រើអាចជាន់គ្នា។");
            }
        }

        // =============================================
        // 6. HOST VIEW LOGIC
        // =============================================
        async function handleHostLogin(event) {
            event.preventDefault();
            const u = document.getElementById('host-user').value;
            const p = document.getElementById('host-pass').value;

            let success = false;
            let weddingObj = null;

            if (!isDemoMode) {
                const { data, error } = await supabase.from('weddings').select('*').eq('host_username', u).eq('host_password', p).maybeSingle();
                if (data) {
                    weddingObj = data;
                    success = true;
                }
            } else {
                const matched = localWeddings.find(w => w.host_username === u && w.host_password === p);
                if (matched) {
                    weddingObj = matched;
                    success = true;
                }
            }

            if (success && weddingObj) {
                loggedInHost = weddingObj;
                currentHostWeddingId = weddingObj.id;
                document.getElementById('host-login-box').classList.add('hidden');
                document.getElementById('host-dashboard').classList.remove('hidden');
                loadHostDashboard();
            } else {
                alert("គណនីម្ចាស់ការ ឬលេខសម្ងាត់មិនត្រឹមត្រូវឡើយ!");
            }
        }

        function handleHostLogout() {
            loggedInHost = null;
            document.getElementById('host-login-box').classList.remove('hidden');
            document.getElementById('host-dashboard').classList.add('hidden');
        }

        async function loadHostDashboard() {
            if (!loggedInHost) return;

            document.getElementById('host-wedding-title').innerText = loggedInHost.title;
            const guestsList = await fetchGuests(currentHostWeddingId);

            // Calculate statistics
            const totalRegistered = guestsList.length;
            
            // Total attendees: APPROVED + companions of approved
            const approvedGuests = guestsList.filter(g => g.status === 'approved');
            const totalAttendees = approvedGuests.reduce((tot, current) => {
                return tot + 1 + (current.companions || 0);
            }, 0);

            // Total Gift amount from approved
            const totalGifts = guestsList.reduce((sum, g) => sum + (parseFloat(g.amount) || 0), 0);

            document.getElementById('host-card-registered').innerText = totalRegistered;
            document.getElementById('host-card-attendees').innerText = totalAttendees + " នាក់";
            document.getElementById('host-card-gifts').innerText = "$" + totalGifts.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

            searchHostGuests();
        }

        async function searchHostGuests() {
            if (!currentHostWeddingId) return;
            const guestsList = await fetchGuests(currentHostWeddingId);
            const searchKey = document.getElementById('host-search').value.toLowerCase().trim();

            const filtered = guestsList.filter(g => 
                g.name.toLowerCase().includes(searchKey) || 
                g.phone.includes(searchKey)
            );

            document.getElementById('host-guest-totals').innerText = "មានភ្ញៀវសរុប " + filtered.length + " នាក់";

            const tableBody = document.getElementById('host-guest-table-body');
            tableBody.innerHTML = "";

            if (filtered.length === 0) {
                tableBody.innerHTML = \`<tr><td colspan="7" class="p-8 text-center text-slate-400">មិនមានទិន្នន័យភ្ញៀវចូលរួមឡើយ</td></tr>\`;
                return;
            }

            filtered.forEach(g => {
                const tr = document.createElement('tr');
                tr.className = "hover:bg-slate-50 transition-colors";

                const isPending = g.status === 'pending';

                tr.innerHTML = \`
                    <td class="p-3 font-semibold text-slate-800">\${g.name}</td>
                    <td class="p-3 font-mono text-slate-600">\${g.phone}</td>
                    <td class="p-3 text-center">\${g.companions}</td>
                    <td class="p-3"><span class="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 font-medium">\${g.relation_type}</span></td>
                    <td class="p-3 text-right font-bold text-slate-900">\$\${parseFloat(g.amount).toFixed(2)}</td>
                    <td class="p-3 text-slate-500 font-sans italic max-w-xs truncate">\${g.note || '-'}</td>
                    <td class="p-3 text-center">
                        \${isPending 
                            ? '<span class="px-1.5 py-0.5 rounded text-[10px] text-amber-700 bg-amber-50">Pending</span>'
                            : '<span class="px-1.5 py-0.5 rounded text-[10px] text-emerald-700 bg-emerald-50">Approved</span>'
                        }
                    </td>
                \`;
                tableBody.appendChild(tr);
            });
        }

        // SheetJS Excel file generation & download
        function exportToExcel() {
            const table = document.getElementById("host-excel-table");
            const wb = XLSX.utils.table_to_book(table, { sheet: "បញ្ជីភ្ញៀវមង្គលការ" });
            XLSX.writeFile(wb, "បញ្ជីភ្ញៀវ_" + (loggedInHost?.title || "មង្គលការ") + ".xlsx");
        }

        // Start initialization on window load
        window.addEventListener('DOMContentLoaded', () => {
            initDatabase();
            populateGuestWeddings();
            lucide.createIcons();
        });
    </script>
</body>
</html>`;

  const copyToClipboard = (text: string, type: 'sql' | 'html') => {
    navigator.clipboard.writeText(text);
    if (type === 'sql') {
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2000);
    } else {
      setCopiedHtml(true);
      setTimeout(() => setCopiedHtml(false), 2000);
    }
  };

  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-slate-900 text-slate-100 rounded-3xl p-5 md:p-8 border border-slate-800 shadow-2xl space-y-6">
      
      {/* Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-wedding-900 border border-wedding-700 text-wedding-300 p-2.5 rounded-2xl shadow-inner">
            <Database className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="text-xl md:text-2xl font-bold khmer-serif text-wedding-200">Supabase Deploy Tool</h3>
            <p className="text-xs text-slate-400 mt-1">កូដពេញវង់សម្រាប់ការដំឡើងនៅលើ Supabase & ការទាញយកឯកសារលីវ (Single-File Web Version)</p>
          </div>
        </div>

        <div className="flex bg-slate-800 border border-slate-700 p-1 rounded-xl w-full md:w-auto">
          <button
            onClick={() => setActiveTab('sql')}
            className={`flex-1 md:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'sql' ? 'bg-wedding-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            <Database className="w-4 h-4" /> SQL Schema Script
          </button>
          <button
            onClick={() => setActiveTab('html')}
            className={`flex-1 md:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'html' ? 'bg-wedding-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            <FileCode className="w-4 h-4" /> Standalone HTML5 Code
          </button>
        </div>
      </div>

      {/* Description Info Area */}
      <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/80 text-xs text-slate-300 leading-relaxed space-y-2">
        {activeTab === 'sql' ? (
          <>
            <p className="font-semibold text-wedding-300">💡 របៀបប្រើប្រាស់ SQL Script លើ Supabase Dashboard៖</p>
            <ol className="list-decimal pl-5 space-y-1.5 text-slate-400">
              <li>ចូលទៅកាន់គណនី Supabase របស់អ្នក រួចជ្រើសរើស Project របស់អ្នក។</li>
              <li>ស្វែងរកនិងចុចលើម៉ឺនុយ <strong className="text-white">SQL Editor</strong> នៅផ្នែកឆ្វេងដៃ។</li>
              <li>ចុចបង្កើត <strong className="text-white">New Query</strong> រួចចម្លង (Copy) កូដ SQL ខាងក្រោមនេះទៅបិទភ្ជាប់ (Paste)។</li>
              <li>ចុចប៊ូតុង <strong className="text-emerald-400">Run</strong> ដើម្បីដំណើរការបង្កើតតារាង <code className="text-rose-400 font-mono">admins</code>, <code className="text-rose-400 font-mono">weddings</code>, និង <code className="text-rose-400 font-mono">guests</code> រួមទាំង Policies RLS រួចរាល់។</li>
            </ol>
          </>
        ) : (
          <>
            <p className="font-semibold text-wedding-300">💡 របៀបប្រើប្រាស់ឯកសារ Standalone Single-File Web App៖</p>
            <ol className="list-decimal pl-5 space-y-1.5 text-slate-400">
              <li>ចម្លងកូដ HTML ខាងក្រោម ឬចុចប៊ូតុង <strong className="text-white">Download File</strong> ដើម្បីទទួលបានឯកសារ <code className="text-rose-400">index.html</code>។</li>
              <li>បើកកូដ HTML នោះ រួចស្វែងរកអថេរ <code className="text-rose-400 font-mono">SUPABASE_URL</code> និង <code className="text-rose-400 font-mono">SUPABASE_ANON_KEY</code> (នៅផ្នែកចំហៀងខាងក្រោមនៃ JavaScript code) ដើម្បីជំនួសដោយគ្រាប់ចុច API Keys ពិតប្រាកដរបស់លោកអ្នក។</li>
              <li>លោកអ្នកអាចបង្ហោះឯកសារ <code className="text-rose-400 font-mono">index.html</code> នេះលើ Hostings ឥតគិតថ្លៃនានាដូចជា Netlify, Vercel, Github Pages ឬជា QR code ឱ្យភ្ញៀវស្កែនចុះឈ្មោះជាការស្រេច។</li>
            </ol>
          </>
        )}
      </div>

      {/* Code Viewer Panel with Actions */}
      <div className="space-y-3">
        <div className="flex justify-between items-center text-xs">
          <span className="text-slate-400 font-mono">
            {activeTab === 'sql' ? 'supabase_schema.sql (PostgreSQL)' : 'index.html (HTML5 - Single File)'}
          </span>

          <div className="flex gap-2">
            <button
              onClick={() => copyToClipboard(activeTab === 'sql' ? pgSqlScript : singleHtmlCode, activeTab)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white transition-all flex items-center gap-1 cursor-pointer"
            >
              {activeTab === 'sql' ? (
                copiedSql ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied
                  </>
                ) : (
                  <>
                    <Clipboard className="w-3.5 h-3.5" /> Copy SQL
                  </>
                )
              ) : (
                copiedHtml ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied
                  </>
                ) : (
                  <>
                    <Clipboard className="w-3.5 h-3.5" /> Copy HTML
                  </>
                )
              )}
            </button>
            <button
              onClick={() => {
                if (activeTab === 'sql') {
                  downloadFile(pgSqlScript, 'supabase_setup.sql', 'text/sql');
                } else {
                  downloadFile(singleHtmlCode, 'index.html', 'text/html');
                }
              }}
              className="px-3 py-1.5 rounded-lg bg-wedding-700 text-white hover:bg-wedding-600 transition-all flex items-center gap-1.5 cursor-pointer"
              title="Download File"
            >
              <Download className="w-3.5 h-3.5" /> Download
            </button>
          </div>
        </div>

        {/* Code Code Block container */}
        <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 max-h-96 overflow-y-auto">
          <pre className="p-4 text-xs font-mono text-emerald-400 leading-relaxed whitespace-pre select-all">
            {activeTab === 'sql' ? pgSqlScript : singleHtmlCode}
          </pre>
        </div>
      </div>

    </div>
  );
}
