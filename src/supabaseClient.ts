/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { DatabaseConfig } from './types';

// Global variable to hold active client
let activeSupabaseClient: SupabaseClient | null = null;
let currentConfig: DatabaseConfig = {
  supabaseUrl: '',
  supabaseAnonKey: '',
  useSupabase: false,
};

// Initialize with environment variables or storage
export function getSavedConfig(): DatabaseConfig {
  try {
    const saved = localStorage.getItem('wedding_supabase_config');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') {
        return {
          supabaseUrl: parsed.supabaseUrl || '',
          supabaseAnonKey: parsed.supabaseAnonKey || '',
          useSupabase: !!parsed.useSupabase,
        };
      }
    }
  } catch (e) {
    console.error('Failed to read config from localStorage', e);
  }

  // Fallback to environment variables
  // Check window.env (Vercel) or import.meta.env (Vite)
  const envUrl = (window as any).env?.SUPABASE_URL || (import.meta as any).env?.VITE_SUPABASE_URL || '';
  const envKey = (window as any).env?.SUPABASE_ANON_KEY || (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';

  return {
    supabaseUrl: envUrl,
    supabaseAnonKey: envKey,
    useSupabase: !!(envUrl && envKey),
  };
}

export function saveConfig(config: DatabaseConfig) {
  try {
    localStorage.setItem('wedding_supabase_config', JSON.stringify(config));
    currentConfig = config;
    activeSupabaseClient = null; // force re-creation
  } catch (e) {
    console.error('Failed to save config to localStorage', e);
  }
}

export function getSupabaseClient(): SupabaseClient | null {
  if (activeSupabaseClient) {
    return activeSupabaseClient;
  }

  const config = getSavedConfig();
  if (config.useSupabase && config.supabaseUrl && config.supabaseAnonKey) {
    try {
      activeSupabaseClient = createClient(config.supabaseUrl, config.supabaseAnonKey);
      return activeSupabaseClient;
    } catch (e) {
      console.error('Failed to initialize Supabase client instance', e);
      return null;
    }
  }

  return null;
}
