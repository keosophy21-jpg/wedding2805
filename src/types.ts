/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Wedding {
  id: string;
  title: string;
  host_username: string;
  host_password?: string; // only returned or compared on validation
  khqr_img_url: string; // ImgBB or other image link
  created_at?: string;
}

export interface Guest {
  id: string;
  wedding_id: string;
  name: string;
  phone: string;
  companions: number; // integer
  relation_type: 'groom' | 'bride' | 'friend' | 'other' | string;
  amount: number; // numeric (USD gift amount)
  note: string;
  status: 'pending' | 'approved';
  created_at?: string;
}

export interface Admin {
  id: string;
  username: string;
  password?: string;
}

export interface DatabaseConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  useSupabase: boolean; // Toggle between Supabase and LocalStorage Demo Mode
}
