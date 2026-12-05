"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Phone, Facebook, Linkedin, Youtube, Globe } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { siteDictionaries } from "@/i18n/site-dictionaries";
import { api, ProductCategory } from "@/lib/api";
import { getVal } from "@/lib/i18n-utils";
import {
  BRAND_NAME,
  DEFAULT_ADDRESS_EN,
  DEFAULT_ADDRESS_VI,
  DEFAULT_EMAIL,
  DEFAULT_PHONE,
  PARENT_ORG_NAME,
  PARENT_ORG_URL,
  SettingsRecord,
  getSettingValue,
  getZaloUrl,
  sanitizePhone,
} from "@/lib/brand";

interface FooterProps {
  initialSettings?: SettingsRecord;
  initialCategories?: ProductCategory[];
}

export default function Footer({ initialSettings, initialCategories }: FooterProps = {}) {
  const { locale } = useI18n();
  const t = siteDictionaries[locale];

  const [settings, setSettings] = useState<SettingsRecord>(initialSettings ?? null);
  const [rootCategories, setRootCategories] = useState<ProductCategory[]>(initialCategories ?? []);

  useEffect(() => {
    if (initialSettings === undefined) {
      api.getSettings()
        .then(setSettings)
        .catch((err) => console.error("Failed to load settings in footer:", err));
    }

    if (initialCategories === undefined) {
      api.getProductCategories()
        .then(setRootCategories)
        .catch((err) => console.error("Failed to load product categories in footer:", err));
    }
  }, [initialSettings, initialCategories]);

  const rawPhone = getSettingValue(settings, "contact_phone") || DEFAULT_PHONE;
  const sanitizedPhone = sanitizePhone(rawPhone) || sanitizePhone(DEFAULT_PHONE);
  const contactEmail = getSettingValue(settings, "contact_email") || DEFAULT_EMAIL;
  const contactAddress =
    locale === "vi"
      ? (getSettingValue(settings, "contact_address_vi") || DEFAULT_ADDRESS_VI)
      : (getSettingValue(settings, "contact_address_en") || DEFAULT_ADDRESS_EN);
  const zaloHref = getZaloUrl(settings);
  const siteLogo = getSettingValue(settings, "site_logo");
  const socialFacebook = getSettingValue(settings, "social_facebook");
  const socialLinkedin = getSettingValue(settings, "social_linkedin");
  const socialYoutube = getSettingValue(settings, "social_youtube");
  const socialGlobe = getSettingValue(settings, "social_globe");

  const productLinks = rootCategories.length > 0
    ? rootCategories.map((cat) => ({
        name: getVal(cat.name, locale),
        path: cat.slug ? `/${cat.slug}` : (cat.type === 'food' ? '/nguyen-lieu-thuc-pham' : '/nguyen-lieu-my-pham'),
      }))
    : [
        { name: t.footer.foodIngredients, path: "/nguyen-lieu-thuc-pham" },
        { name: t.footer.cosmeticIngredients, path: "/nguyen-lieu-my-pham" },
      ];

  const categories = {
    ingredients: {
      title: t.footer.products.toUpperCase(),
      links: productLinks,
    },
    company: {
      title: "SOPHCHEM",
      links: [
        { name: t.footer.aboutUs, path: "/about" },
        { name: t.footer.newsEvents, path: "/news" },
        { name: t.footer.careers, path: "/recruitment" },
      ],
    },
  };

  return (
    <footer className="mt-auto bg-[#072415] bg-dot-matrix text-white border-t border-emerald-950/20 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Contact Banner Card */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#106d38] to-[#0a4f27] border border-emerald-500/20 px-6 py-8 sm:px-10 sm:py-10 md:px-12 md:py-12 shadow-xl mb-12 w-full">
          {/* Subtle background pattern overlay inside the card */}
          <div className="absolute inset-0 bg-dot-matrix opacity-20 pointer-events-none" />

          {/* Card Content */}
          <div className="relative z-10 flex flex-col lg:flex-row justify-between items-center gap-6 lg:gap-12">
            <div className="text-center lg:text-left space-y-2 max-w-2xl">
              <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white tracking-wide leading-tight">
                {t.footer.contactTitle}
              </h3>
              <p className="text-sm sm:text-base text-emerald-100/90 font-medium leading-relaxed">
                {t.footer.contactSub}
              </p>
            </div>

            {/* Email Contact Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                alert(t.footer.emailSuccess);
                (e.target as HTMLFormElement).reset();
              }}
              className="w-full sm:w-auto min-w-[280px] sm:min-w-[360px]"
            >
              <div className="flex items-center bg-white/10 hover:bg-white/15 border border-white/20 focus-within:border-white focus-within:ring-2 focus-within:ring-white/20 rounded-full p-1 pl-4 transition-all duration-300 shadow-inner">
                <input
                  type="email"
                  required
                  placeholder={t.footer.emailPlaceholder}
                  className="bg-transparent border-0 outline-none text-xs sm:text-sm text-white placeholder-emerald-200/50 flex-1 min-w-0"
                />
                <button
                  type="submit"
                  className="bg-white hover:bg-emerald-50 text-[#106d38] rounded-full p-2.5 hover:scale-105 active:scale-95 transition-all duration-200 shrink-0 cursor-pointer shadow-md"
                  aria-label={t.footer.emailSubmitAria}
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Top Section */}
        <div className="flex flex-col lg:flex-row justify-between items-start gap-12 pb-12 border-b border-white/10">

          {/* Left: Brand Logo */}
          <div className="shrink-0 space-y-2.5 max-w-xs sm:max-w-sm">
            <a
              href={socialGlobe || PARENT_ORG_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="block hover:opacity-90 transition-opacity"
            >
              {siteLogo ? (
                <img
                  src={api.getImageUrl(siteLogo)}
                  alt={`${BRAND_NAME} Logo`}
                  className="h-14 w-auto object-contain hover:scale-102 transition-transform duration-300"
                />
              ) : (
                <span className="text-3xl sm:text-4xl font-bold tracking-wider text-white uppercase font-logo">
                  SOPHCHEM
                </span>
              )}
            </a>
            <p className="text-xs sm:text-sm font-semibold tracking-wider text-gray-300 uppercase">
              {t.footer.companyName}
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-1.5 text-xs sm:text-sm">
              <span className="text-brand-green-light font-medium">{t.footer.divisionText}</span>
              <a
                href={PARENT_ORG_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-green-light font-bold hover:underline transition-colors"
              >
                {PARENT_ORG_NAME}
              </a>
            </div>
          </div>

          {/* Center: Multi-column link directories */}
          <div className="grid grid-cols-2 gap-8 md:gap-16 w-full lg:w-auto lg:ml-auto lg:pl-16">
            {/* Column 1 */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold tracking-widest text-brand-green-light uppercase">
                {categories.ingredients.title}
              </h3>
              <ul className="space-y-2.5">
                {categories.ingredients.links.map((link) => (
                  <li key={link.path}>
                    <Link
                      href={link.path}
                      className="text-sm text-gray-300 hover:text-white transition-colors font-medium"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 2 */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold tracking-widest text-brand-green-light uppercase">
                {categories.company.title}
              </h3>
              <ul className="space-y-2.5">
                {categories.company.links.map((link) => (
                  <li key={link.path}>
                    <Link
                      href={link.path}
                      className="text-sm text-gray-300 hover:text-white transition-colors font-medium"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right: Social icons & Capsule Call-to-action buttons */}
          <div className="flex flex-col items-start lg:items-end gap-6 w-full lg:w-auto">
            {/* Social Icons */}
            <div className="flex gap-5">
              {socialFacebook && (
                <a
                  href={socialFacebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-green-light hover:text-white hover:scale-110 active:scale-95 transition-all duration-300 p-1"
                  aria-label="Facebook"
                >
                  <Facebook className="w-5 h-5" />
                </a>
              )}
              {socialLinkedin && (
                <a
                  href={socialLinkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-green-light hover:text-white hover:scale-110 active:scale-95 transition-all duration-300 p-1"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="w-5 h-5" />
                </a>
              )}
              {socialYoutube && (
                <a
                  href={socialYoutube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-green-light hover:text-white hover:scale-110 active:scale-95 transition-all duration-300 p-1"
                  aria-label="YouTube"
                >
                  <Youtube className="w-5 h-5" />
                </a>
              )}
              <a
                href={socialGlobe || PARENT_ORG_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-green-light hover:text-white hover:scale-110 active:scale-95 transition-all duration-300 p-1"
                aria-label="Website"
              >
                <Globe className="w-5 h-5" />
              </a>
            </div>

            {/* Capsule Pill Buttons */}
            <div className="flex flex-col gap-3 w-full sm:w-auto">
              <a
                href={zaloHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-between gap-4 bg-white hover:bg-gray-100 text-gray-900 rounded-full px-5 py-2.5 font-bold tracking-wider text-xs uppercase shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 w-full sm:w-auto cursor-pointer"
              >
                <span>{t.footer.contactZalo}</span>
                <span className="bg-[#106d38] text-white p-1 rounded-full shrink-0">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </a>
              <a
                href={`tel:${sanitizedPhone}`}
                className="inline-flex items-center justify-between gap-4 bg-white hover:bg-gray-100 text-gray-900 rounded-full px-5 py-2.5 font-bold tracking-wider text-xs uppercase shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 w-full sm:w-auto cursor-pointer"
              >
                <span>HOTLINE: {rawPhone}</span>
                <span className="bg-[#106d38] text-white p-1 rounded-full shrink-0">
                  <Phone className="w-3.5 h-3.5" />
                </span>
              </a>
            </div>
          </div>

        </div>

        {/* Bottom copyright & details info */}
        <div className="flex flex-col md:flex-row justify-between items-start gap-8 mt-12 text-xs text-gray-400 leading-relaxed">
          <div className="space-y-3 max-w-2xl">
            <p className="font-semibold text-gray-300">
              © {new Date().getFullYear()} {t.footer.copyright}
            </p>
            <p className="text-justify text-gray-400">
              {t.footer.description}
            </p>
          </div>

          <div className="space-y-1.5 md:text-right text-gray-400 shrink-0">
            <p className="font-medium text-gray-300">
              Website:{" "}
              <a
                href={PARENT_ORG_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-green-light hover:underline font-semibold"
              >
                www.sophpower.net
              </a>
            </p>
            <p className="font-medium text-gray-300">Email: {contactEmail}</p>
            <p>{contactAddress}</p>
          </div>
        </div>

      </div>
    </footer>
  );
}
