"use client";

import React, { useEffect, useState } from "react";
import { Phone, Mail, ArrowUp } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { siteDictionaries } from "@/i18n/site-dictionaries";
import { api } from "@/lib/api";
import {
  DEFAULT_EMAIL,
  DEFAULT_PHONE,
  SettingsRecord,
  getSettingValue,
  sanitizePhone,
} from "@/lib/brand";

interface ToolbarProps {
  initialSettings?: SettingsRecord;
}

export default function Toolbar({ initialSettings }: ToolbarProps = {}) {
  const { locale } = useI18n();
  const t = siteDictionaries[locale];
  const [showScroll, setShowScroll] = useState(false);
  const [settings, setSettings] = useState<SettingsRecord>(initialSettings ?? null);

  useEffect(() => {
    if (initialSettings === undefined) {
      api.getSettings()
        .then(setSettings)
        .catch((err) => console.error("Failed to load settings in toolbar:", err));
    }
  }, [initialSettings]);

  useEffect(() => {
    const checkScrollTop = () => {
      if (!showScroll && window.scrollY > 400) {
        setShowScroll(true);
      } else if (showScroll && window.scrollY <= 400) {
        setShowScroll(false);
      }
    };

    window.addEventListener("scroll", checkScrollTop);
    return () => window.removeEventListener("scroll", checkScrollTop);
  }, [showScroll]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const phone = getSettingValue(settings, "contact_phone") || DEFAULT_PHONE;
  const phoneDigits = sanitizePhone(phone) || sanitizePhone(DEFAULT_PHONE);
  const email = getSettingValue(settings, "contact_email") || DEFAULT_EMAIL;

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-center gap-3">
      {/* Phone/Zalo Link */}
      <a
        href={`tel:${phoneDigits}`}
        title={`Tel/Zalo: ${phone}`}
        className="group relative flex h-12 w-12 items-center justify-center rounded-full bg-brand-green text-white shadow-lg transition-transform hover:scale-110 animate-hotline-pulse"
      >
        <Phone className="h-5 w-5 animate-hotline-ring" />
        <span className="absolute right-14 scale-0 rounded-lg bg-gray-900 px-3 py-1.5 text-xs text-white shadow-md transition-all group-hover:scale-100 whitespace-nowrap">
          Zalo: {phone}
        </span>
      </a>

      {/* Email Link */}
      <a
        href={`mailto:${email}`}
        title={`Email: ${email}`}
        className="group relative flex h-12 w-12 items-center justify-center rounded-full bg-brand-green text-white shadow-lg transition-transform hover:scale-110"
      >
        <Mail className="h-5 w-5" />
        <span className="absolute right-14 scale-0 rounded-lg bg-gray-900 px-3 py-1.5 text-xs text-white shadow-md transition-all group-hover:scale-100 whitespace-nowrap">
          {email}
        </span>
      </a>

      {/* Scroll to Top */}
      {showScroll && (
        <button
          onClick={scrollToTop}
          title={t.common.scrollToTop}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 border border-gray-200 text-gray-700 shadow-md transition-all hover:bg-gray-200 hover:scale-110 cursor-pointer"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}
