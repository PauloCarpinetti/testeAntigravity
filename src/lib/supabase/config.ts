export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  return {
    url: url ?? '',
    key: key ?? '',
    isConfigured: Boolean(url && key),
  }
}

export function requireSupabaseConfig() {
  const { url, key, isConfigured } = getSupabaseConfig()

  if (!isConfigured) {
    throw new Error(
      'Variáveis do Supabase não configuradas. Defina NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY no arquivo .env.local.'
    )
  }

  return { url, key }
}
