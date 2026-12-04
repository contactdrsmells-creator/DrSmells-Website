"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { Save } from "lucide-react";
import { upsertSetting } from "@/lib/admin-content";
import { defaultPolicies, withDefaults, type Policies } from "@/lib/policies";
import CertificationsEditor from "@/components/admin/CertificationsEditor";

interface Settings {
  brand: { name: string; tagline: string; mission: string; company: string };
  contact: { email: string; phone: string; whatsapp: string; address: string };
  social: { facebook: string; instagram: string; tiktok: string; whatsapp: string };
  // Header promo pill and the floating WhatsApp button. Stored as strings
  // because every other section is, and the storefront normalises them.
  promo: {
    enabled: string;
    label: string;
    href: string;
    whatsapp_enabled: string;
    whatsapp_url: string;
  };
  // Where a member's tracking number takes them. Kept here rather than in the
  // code because the courier is a business decision, not a fact about code.
  shipping: { tracking_url: string };
  // The Shipping & Returns page's wording.
  policies: Policies;
}

const defaultSettings: Settings = {
  brand: { name: "Dr.Smells", tagline: "Simple . Effective . 100hrs", mission: "Your skin, our mission - smell like you", company: "LIFE BIO LAB SDN. BHD (1452572-P)" },
  contact: { email: "info@drsmells.com.my", phone: "", whatsapp: "", address: "" },
  social: { facebook: "", instagram: "", tiktok: "", whatsapp: "" },
  promo: {
    enabled: "false",
    label: "HOT PROMO",
    href: "/shop?category=promo",
    whatsapp_enabled: "true",
    whatsapp_url: "",
  },
  shipping: { tracking_url: "https://ecommerceportal.dhl.com/track/?ref={code}" },
  policies: defaultPolicies,
};

export default function AdminSettings() {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const isConfigured =
    typeof window !== "undefined" &&
    process.env.NEXT_PUBLIC_SUPABASE_URL !== "your_supabase_url_here";

  useEffect(() => {
    async function load() {
      if (!isConfigured) return;
      const { data } = await supabase.from("site_settings").select("*");
      if (data) {
        const s = { ...defaultSettings };
        data.forEach((row: { key: string; value: Record<string, string> }) => {
          if (row.key === "policies") {
            s.policies = withDefaults(row.value as Partial<Policies>);
          } else if (row.key in s) {
            (s as unknown as Record<string, Record<string, string>>)[row.key] = row.value;
          }
        });
        setSettings(s);
      }
    }
    load();
  }, []);

  async function handleSave() {
    if (!isConfigured) {
      alert("Connect Supabase to save settings.");
      return;
    }
    setSaving(true);
    for (const [key, value] of Object.entries(settings)) {
      { const { error } = await upsertSetting(key, value); if (error) alert(error.message); }
    }
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function updateField(section: keyof Settings, field: string, value: string) {
    setSettings({
      ...settings,
      [section]: { ...settings[section], [field]: value },
    });
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Site Settings</h1>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-4 py-2 bg-teal text-white rounded-lg text-sm font-medium hover:bg-teal-dark disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? "Saving..." : saved ? "Saved!" : "Save Settings"}
        </button>
      </div>

      <div className="space-y-6">
        {/* Certificates on the About page — saves on its own button */}
        <CertificationsEditor />

        {/* Shipping & Returns page */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-1">Shipping &amp; Returns Page</h2>
          <p className="text-sm text-gray-500 mb-4">
            The page the footer&apos;s &ldquo;Shipping &amp; Returns&rdquo; link opens (
            <a href="/shipping-returns" target="_blank" rel="noopener noreferrer" className="text-teal underline">view it</a>).
            Leave a blank line between paragraphs. A number written as 60… becomes a WhatsApp link.
          </p>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Page title</label>
              <input type="text" value={settings.policies.page_title}
                onChange={(e) => updateField("policies", "page_title", e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal/50" />
            </div>
            {([
              ["returns_title", "returns_body"],
              ["shipping_title", "shipping_body"],
            ] as const).map(([title, body]) => (
              <div key={title} className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Section heading</label>
                <input type="text" value={settings.policies[title]}
                  onChange={(e) => updateField("policies", title, e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal/50" />
                <textarea value={settings.policies[body]} rows={7} maxLength={5000}
                  onChange={(e) => updateField("policies", body, e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-teal/50" />
              </div>
            ))}
          </div>
        </div>

        {/* Shipment tracking */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-1">Shipment Tracking</h2>
          <p className="text-sm text-gray-500 mb-4">
            Where the Track button in a member&apos;s order takes them. Put <code className="px-1 bg-gray-100 rounded">{"{code}"}</code> where
            the courier&apos;s site expects the tracking number.
          </p>
          <input
            type="text"
            value={settings.shipping.tracking_url}
            onChange={(e) => updateField("shipping", "tracking_url", e.target.value)}
            placeholder="https://ecommerceportal.dhl.com/track/?ref={code}"
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal/50"
          />
          <p className="text-xs text-gray-400 mt-2">
            Leave as it is for DHL eCommerce, which is what the labels are made with.
          </p>
        </div>

        {/* Brand Settings */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Brand</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Brand Name</label>
              <input type="text" value={settings.brand.name} onChange={(e) => updateField("brand", "name", e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal/50" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tagline</label>
              <input type="text" value={settings.brand.tagline} onChange={(e) => updateField("brand", "tagline", e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal/50" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mission / Subtitle</label>
              <input type="text" value={settings.brand.mission || ""} onChange={(e) => updateField("brand", "mission", e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal/50" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
              <input type="text" value={settings.brand.company} onChange={(e) => updateField("brand", "company", e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal/50" />
            </div>
          </div>
        </div>

        {/* Promo button & floating WhatsApp */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-1">Promo Button &amp; WhatsApp</h2>
          <p className="text-xs text-gray-500 mb-4">
            The pill in the site header, and the floating WhatsApp button at the bottom right.
          </p>

          <div className="space-y-4">
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={settings.promo.enabled === "true"}
                onChange={(e) => updateField("promo", "enabled", e.target.checked ? "true" : "false")}
              />
              Show the promo button in the header
            </label>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Button text</label>
                <input type="text" value={settings.promo.label}
                  onChange={(e) => updateField("promo", "label", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal/50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Links to</label>
                <input type="text" value={settings.promo.href}
                  onChange={(e) => updateField("promo", "href", e.target.value)}
                  placeholder="/shop?category=promo"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal/50" />
                <p className="text-xs text-gray-500 mt-1">
                  A category page, e.g. <code>/shop?category=promo</code>. Tag the products you want
                  shown with that category under Products.
                </p>
              </div>
            </div>

            <hr className="border-gray-100" />

            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={settings.promo.whatsapp_enabled === "true"}
                onChange={(e) => updateField("promo", "whatsapp_enabled", e.target.checked ? "true" : "false")}
              />
              Show the floating WhatsApp button
            </label>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp link</label>
              <input type="text" value={settings.promo.whatsapp_url}
                onChange={(e) => updateField("promo", "whatsapp_url", e.target.value)}
                placeholder="https://wa.me/60123456789"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal/50" />
              <p className="text-xs text-gray-500 mt-1">
                Leave blank to use the WhatsApp link from Social Media below.
              </p>
            </div>
          </div>
        </div>

        {/* Contact Settings */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Contact</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" value={settings.contact.email} onChange={(e) => updateField("contact", "email", e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal/50" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input type="tel" value={settings.contact.phone} onChange={(e) => updateField("contact", "phone", e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal/50" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp</label>
              <input type="tel" value={settings.contact.whatsapp} onChange={(e) => updateField("contact", "whatsapp", e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal/50" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <input type="text" value={settings.contact.address} onChange={(e) => updateField("contact", "address", e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal/50" />
            </div>
          </div>
        </div>

        {/* Social Media */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Social Media</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Facebook URL</label>
              <input type="url" value={settings.social.facebook} onChange={(e) => updateField("social", "facebook", e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal/50" placeholder="https://facebook.com/..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Instagram URL</label>
              <input type="url" value={settings.social.instagram} onChange={(e) => updateField("social", "instagram", e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal/50" placeholder="https://instagram.com/..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">TikTok URL</label>
              <input type="url" value={settings.social.tiktok} onChange={(e) => updateField("social", "tiktok", e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal/50" placeholder="https://tiktok.com/..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp Link</label>
              <input type="url" value={settings.social.whatsapp} onChange={(e) => updateField("social", "whatsapp", e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal/50" placeholder="https://wa.me/..." />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
