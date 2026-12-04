"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Loader2, Plus, Save, Trash2, Upload } from "lucide-react";
import { upsertSetting } from "@/lib/admin-content";
import { defaultCertifications, withCertDefaults, type Certifications } from "@/lib/certifications";

/** Admin editor for the certificates on the About page's Clinical Studies part. */
export default function CertificationsEditor() {
  const [c, setC] = useState<Certifications>(defaultCertifications);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [uploading, setUploading] = useState<number | null>(null);

  useEffect(() => {
    // A fresh URL so the editor never shows the cached public copy.
    fetch(`/api/site-settings?fresh=${Date.now()}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setC(withCertDefaults(d?.certifications)))
      .catch(() => {});
  }, []);

  const setItem = (i: number, field: "image" | "title" | "description", value: string) =>
    setC({ ...c, items: c.items.map((it, j) => (j === i ? { ...it, [field]: value } : it)) });

  const move = (i: number, d: number) => {
    const items = [...c.items];
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    [items[i], items[j]] = [items[j], items[i]];
    setC({ ...c, items });
  };

  async function upload(i: number, file: File) {
    setUploading(i);
    setMsg("");
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "certifications");
    try {
      const r = await fetch("/api/upload", { method: "POST", body: fd });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Upload failed");
      setItem(i, "image", d.url);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Upload failed");
    }
    setUploading(null);
  }

  async function save() {
    setSaving(true);
    setMsg("");
    const { error } = await upsertSetting("certifications", withCertDefaults(c));
    setMsg(error ? error.message : "Saved — the About page shows it within a minute");
    setSaving(false);
  }

  const input = "w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal/30";

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-800 mb-1">Certificates (About page)</h2>
          <p className="text-sm text-gray-500">
            Shown under Clinical Studies (<a href="/about#clinical" target="_blank" rel="noopener noreferrer" className="text-teal underline">view it</a>).
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-700 whitespace-nowrap">
          <input type="checkbox" checked={c.enabled} onChange={(e) => setC({ ...c, enabled: e.target.checked })} />
          Show
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Heading</label>
          <input className={input} value={c.heading} maxLength={120} onChange={(e) => setC({ ...c, heading: e.target.value })} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Small heading</label>
          <input className={input} value={c.subheading} maxLength={120} onChange={(e) => setC({ ...c, subheading: e.target.value })} />
        </div>
      </div>

      <div className="space-y-3">
        {c.items.map((it, i) => (
          <div key={i} className="flex gap-4 border border-gray-100 rounded-lg p-3">
            <div className="w-20 h-28 bg-gray-50 rounded flex-shrink-0 overflow-hidden flex items-center justify-center">
              {it.image ? <img src={it.image} alt="" className="w-full h-full object-contain" /> : <span className="text-xs text-gray-400">No image</span>}
            </div>
            <div className="flex-1 space-y-2 min-w-0">
              <input className={input} placeholder="Title, e.g. Halal" value={it.title} maxLength={80}
                onChange={(e) => setItem(i, "title", e.target.value)} />
              <input className={input} placeholder="Description" value={it.description} maxLength={160}
                onChange={(e) => setItem(i, "description", e.target.value)} />
              <label className="inline-flex items-center gap-2 text-sm text-teal cursor-pointer">
                {uploading === i ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                {it.image ? "Replace image" : "Upload image"}
                <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden"
                  onChange={(e) => e.target.files?.[0] && upload(i, e.target.files[0])} />
              </label>
            </div>
            <div className="flex flex-col gap-1">
              <button type="button" onClick={() => move(i, -1)} className="p-1 text-gray-400 hover:text-gray-700" aria-label="Move up"><ArrowUp className="w-4 h-4" /></button>
              <button type="button" onClick={() => move(i, 1)} className="p-1 text-gray-400 hover:text-gray-700" aria-label="Move down"><ArrowDown className="w-4 h-4" /></button>
              <button type="button" onClick={() => setC({ ...c, items: c.items.filter((_, j) => j !== i) })}
                className="p-1 text-red-400 hover:text-red-600" aria-label="Remove"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3 mt-4">
        <button type="button" onClick={() => setC({ ...c, items: [...c.items, { image: "", title: "", description: "" }] })}
          className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg text-sm hover:bg-gray-50">
          <Plus className="w-4 h-4" /> Add certificate
        </button>
        <button type="button" onClick={save} disabled={saving}
          className="flex items-center gap-2 px-4 py-2 bg-teal text-white rounded-lg text-sm font-medium hover:bg-teal-dark disabled:opacity-50">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save certificates
        </button>
        {msg && <span className="text-sm text-gray-600">{msg}</span>}
      </div>
    </div>
  );
}
