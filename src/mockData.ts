/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Wedding, Guest, Admin } from './types';

export const DEFAULT_ADMINS: Admin[] = [
  {
    id: 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d',
    username: 'admin123',
    password: 'password123'
  }
];

export const DEFAULT_WEDDINGS: Wedding[] = [
  {
    id: 'w1111111-1111-1111-1111-111111111111',
    title: 'ពិធីមង្គលការ លី សុខា & ពេជ្រ ចិន្តា',
    host_username: 'sokha_chenda',
    host_password: 'weddingpassword123',
    khqr_img_url: 'https://i.ibb.co/ZxbT4vV/bakong-khqr-sample.png' // standard mock code
  },
  {
    id: 'w2222222-2222-2222-2222-222222222222',
    title: 'ពិធីមង្គលការ ចាន់ មុនី & គីម ណារី',
    host_username: 'mony_nary',
    host_password: 'weddingpassword123',
    khqr_img_url: 'https://i.ibb.co/ZxbT4vV/bakong-khqr-sample.png'
  }
];

export const DEFAULT_GUESTS: Guest[] = [
  // sokha & chenda guests
  {
    id: 'g1111111-1111-1111-1111-111111111111',
    wedding_id: 'w1111111-1111-1111-1111-111111111111',
    name: 'លោក ស៊ុន ហេង',
    phone: '012345678',
    companions: 1,
    relation_type: 'groom', // ខាងកូនកំលោះ
    amount: 100,
    note: 'សូមជូនពរឱ្យស្រឡាញ់គ្នាដល់ចាស់កោងខ្នង!',
    status: 'approved',
    created_at: '2026-05-28T08:30:00Z'
  },
  {
    id: 'g2222222-2222-2222-2222-222222222222',
    wedding_id: 'w1111111-1111-1111-1111-111111111111',
    name: 'អ្នកស្រី ជា ចាន់ថា',
    phone: '098765432',
    companions: 2,
    relation_type: 'bride', // ខាងកូនក្រមុំ
    amount: 150,
    note: 'ជូនពរមានសុភមង្គល និងលុយកាក់ហូរហៀរ!',
    status: 'approved',
    created_at: '2026-05-28T09:15:00Z'
  },
  {
    id: 'g3333333-3333-3333-3333-333333333333',
    wedding_id: 'w1111111-1111-1111-1111-111111111111',
    name: 'កញ្ញា លីដា សុភ័ក្រ',
    phone: '077123987',
    companions: 0,
    relation_type: 'friend', // មិត្តភក្តិ
    amount: 50,
    note: 'រីករាយថ្ងៃមង្គលការមិត្តសម្លាញ់!',
    status: 'pending',
    created_at: '2026-05-28T10:45:00Z'
  },
  {
    id: 'g4444444-4444-4444-4444-444444444444',
    wedding_id: 'w1111111-1111-1111-1111-111111111111',
    name: 'លោក ណារ៉ុង សុខជា',
    phone: '015668899',
    companions: 3,
    relation_type: 'other', // ផ្សេងៗ
    amount: 200,
    note: 'ជូនពរជីវិតអាពាហ៍ពិពាហ៍ទទួលបានជោគជ័យគ្រប់ភារកិច្ច!',
    status: 'pending',
    created_at: '2026-05-28T11:20:00Z'
  },
  
  // mony & nary guests
  {
    id: 'g5555555-5555-5555-5555-555555555555',
    wedding_id: 'w2222222-2222-2222-2222-222222222222',
    name: 'លោក សាំង ហួរ',
    phone: '092888777',
    companions: 1,
    relation_type: 'groom',
    amount: 120,
    note: 'អបអរសាទរគូស្នេហ៍ថ្មីថ្មោង!',
    status: 'approved',
    created_at: '2026-05-28T07:10:00Z'
  },
  {
    id: 'g6666666-6666-6666-6666-666666666666',
    wedding_id: 'w2222222-2222-2222-2222-222222222222',
    name: 'កញ្ញា សុខ ធីតា',
    phone: '010555444',
    companions: 0,
    relation_type: 'friend',
    amount: 40,
    note: 'Happy Wedding!',
    status: 'approved',
    created_at: '2026-05-28T09:40:00Z'
  }
];
