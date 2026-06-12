export function isPlaceholderConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return (
    !url ||
    url.includes('placeholder-project-id') ||
    !anonKey ||
    anonKey.includes('placeholder-anon-key')
  );
}
