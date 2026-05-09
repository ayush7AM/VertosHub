import { createBrowserClient } from "@supabase/ssr";

let client: ReturnType<typeof createBrowserClient> | null = null;

export function createClient() {
  if (client) return client;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key || url.startsWith("your_") || !url.startsWith("http")) {
    // Return a mock client that won't crash — shows clear error in console
    console.warn(
      "⚠️ Supabase not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local"
    );
    // Use dummy values so createBrowserClient doesn't throw at initialization
    // All actual API calls will fail gracefully
    client = createBrowserClient(
      "https://placeholder.supabase.co",
      "placeholder-key"
    );
    return client;
  }

  client = createBrowserClient(url, key);
  return client;
}
