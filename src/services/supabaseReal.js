import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

let supabaseInstance = null;

if (supabaseUrl && supabaseAnonKey && !supabaseAnonKey.includes('bu_yerga')) {
  try {
    supabaseInstance = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true
      }
    });
    console.log("✅ Supabase ulandi!");
  } catch (error) {
    console.error("❌ Supabase ulanishi xatosi:", error);
  }
}

if (!supabaseInstance) {
  console.warn("⚠️ Supabase kalitlari topilmadi. .env faylini tekshiring:");
  console.warn("   VITE_SUPABASE_URL=https://xxxx.supabase.co");
  console.warn("   VITE_SUPABASE_ANON_KEY=eyJhbGci...");
}

// Null safe wrapper — supabase null bo'lsa qulay xato xabar beradi
export const supabase = supabaseInstance || new Proxy({}, {
  get: (_, prop) => {
    if (prop === 'auth') {
      return {
        getUser: async () => ({ data: { user: null }, error: null }),
        getSession: async () => ({ data: { session: null }, error: null }),
        signInWithPassword: async () => ({ data: null, error: { message: "Supabase ulanmagan. .env faylini to'g'irlang!" } }),
        signUp: async () => ({ data: null, error: { message: "Supabase ulanmagan!" } }),
        signOut: async () => { },
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => { } } } }),
        updateUser: async () => ({ error: { message: "Supabase ulanmagan!" } }),
        resetPasswordForEmail: async () => ({ error: { message: "Supabase ulanmagan!" } }),
      };
    }
    if (prop === 'from') {
      return () => ({
        select: () => ({ data: [], error: null, then: (fn) => fn({ data: [], error: null }) }),
        insert: () => ({ data: null, error: null }),
        update: () => ({ data: null, error: null }),
        upsert: () => ({ data: null, error: null }),
        delete: () => ({ data: null, error: null }),
        eq: () => ({ data: [], error: null, single: async () => ({ data: null, error: null }), maybeSingle: async () => ({ data: null, error: null }) }),
      });
    }
    if (prop === 'storage') {
      return { from: () => ({ upload: async () => ({ error: { message: "Supabase ulanmagan!" } }), getPublicUrl: () => ({ data: { publicUrl: '' } }) }) };
    }
    if (prop === 'rpc') {
      return async () => ({ data: null, error: { message: "Supabase ulanmagan!" } });
    }
    if (prop === 'channel') {
      return () => ({ on: () => ({ subscribe: () => { } }) });
    }
    if (prop === 'removeChannel') return () => { };
    return () => ({ data: null, error: null });
  }
});
