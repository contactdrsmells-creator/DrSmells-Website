"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import { defaultCertifications, withCertDefaults, type Certifications } from "@/lib/certifications";

/** Certificates under Clinical Studies; tap one to see it full size. */
export default function CertificationsSection() {
  const [certs, setCerts] = useState<Certifications>(defaultCertifications);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/site-settings")
      .then((r) => r.json())
      .then((d) => setCerts(withCertDefaults(d?.certifications)))
      .catch(() => {});
  }, []);

  const items = certs.items.filter((i) => i.image || i.title);
  if (!certs.enabled || items.length === 0) return null;

  return (
    <section className="pb-16 md:pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {certs.heading && <h2 className="text-2xl md:text-3xl font-bold text-olive mb-2">{certs.heading}</h2>}
        {certs.subheading && (
          <p className="text-sm font-semibold tracking-wider uppercase text-sage-dark mb-10">{certs.subheading}</p>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {items.map((item, i) => (
            <div key={i} className="flex flex-col items-center">
              {item.image && (
                <button type="button" onClick={() => setOpen(item.image)}
                  className="w-full bg-white border border-olive/10 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                  <img src={item.image} alt={item.title || "Certificate"} loading="lazy"
                    className="w-full aspect-[3/4] object-contain bg-white" />
                </button>
              )}
              <CheckCircle2 className="w-8 h-8 text-olive/70 mt-5 mb-2" />
              {item.title && <h3 className="text-xl font-bold text-olive">{item.title}</h3>}
              {item.description && <p className="text-sm text-olive/60 mt-1">{item.description}</p>}
            </div>
          ))}
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-[90] bg-black/80 flex items-center justify-center p-4" onClick={() => setOpen(null)}>
          <button type="button" aria-label="Close" className="absolute top-4 right-4 text-white">
            <X className="w-7 h-7" />
          </button>
          <img src={open} alt="Certificate" className="max-h-full max-w-full object-contain rounded-lg" />
        </div>
      )}
    </section>
  );
}
