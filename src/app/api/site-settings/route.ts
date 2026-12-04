import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
// Read with the server key and filtered by PUBLIC_KEYS below, so a new public
// setting needs no database policy change — and a secret row still never leaves.
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

// This endpoint is public and unauthenticated, so it returns an explicit
// allow-list rather than every row. Settings holding credentials (e.g. the
// WhatsApp automation webhook key) must never be served here.
const PUBLIC_KEYS = ["brand", "contact", "social", "site_images", "shipping", "promo", "policies", "certifications"];

export async function GET() {
  try {
    if (!supabaseUrl || supabaseUrl === "your_supabase_url_here") {
      return Response.json({
        brand: { name: "Dr.Smells", tagline: "Simple . Effective . 100hrs", mission: "Your skin, our mission - smell like you", company: "LIFE BIO LAB SDN. BHD (1452572-P)" },
      });
    }

    const supabase = createClient(supabaseUrl, supabaseKey);
    const { data } = await supabase.from("site_settings").select("key, value").in("key", PUBLIC_KEYS);

    const settings: Record<string, Record<string, string>> = {};
    data?.forEach((row: { key: string; value: Record<string, string> }) => {
      if (PUBLIC_KEYS.includes(row.key)) settings[row.key] = row.value;
    });

    // Every page load asks for this before it can draw the promo menu item and
    // the WhatsApp button, and an uncached Supabase round trip on a cold
    // function took long enough for both to appear seconds late. Settings
    // change rarely, so a short shared cache is safe; stale-while-revalidate
    // means an edit is picked up in the background rather than making the next
    // visitor wait for it.
    return Response.json(settings, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=600" },
    });
  } catch {
    return Response.json({
      brand: { name: "Dr.Smells", tagline: "Simple . Effective . 100hrs", mission: "Your skin, our mission - smell like you", company: "LIFE BIO LAB SDN. BHD (1452572-P)" },
    });
  }
}
