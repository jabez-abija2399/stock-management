// Database configuration utility
// This allows you to switch between local PostgreSQL and Supabase

export const DATABASE_CONFIG = {
  // Set to 'local' for PostgreSQL or 'supabase' for Supabase
  provider: process.env.DATABASE_PROVIDER || 'local',
  
  // Local PostgreSQL configuration
  local: {
    url: process.env.DATABASE_URL,
    directUrl: process.env.DIRECT_URL,
  },
  
  // Supabase configuration
  supabase: {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  }
}

export function getDatabaseProvider() {
  return DATABASE_CONFIG.provider
}

export function isUsingSupabase() {
  return getDatabaseProvider() === 'supabase'
}

export function isUsingLocal() {
  return getDatabaseProvider() === 'local'
}
