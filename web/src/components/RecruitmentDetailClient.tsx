"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, MapPin, DollarSign, Briefcase, Mail } from "lucide-react";
import { api, type RecruitmentJob, type SystemSettings } from "@/lib/api";
import { useI18n } from "@/i18n/provider";
import { getVal } from "@/lib/i18n-utils";
import { siteDictionaries } from "@/i18n/site-dictionaries";
import ScrollReveal from "@/components/ScrollReveal";

interface ListedJobDetail {
  title: string;
  department: string;
  location: string;
  salary: string;
  deadline: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
}

function normalizeList(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === "string" && item.trim() !== "");
  if (typeof value === "string" && value.trim() !== "") return [value];
  return [];
}

interface RecruitmentDetailClientProps {
  id: string;
  initialJob?: RecruitmentJob | null;
  initialSettings?: SystemSettings | null;
}

export default function RecruitmentDetailClient({
  id,
  initialJob,
  initialSettings,
}: RecruitmentDetailClientProps) {
  const { locale } = useI18n();
  const t = siteDictionaries[locale];
  const [fetchedJob, setFetchedJob] = useState<RecruitmentJob | null>(null);
  const [loadedJobId, setLoadedJobId] = useState<string | null>(null);

  const rawJob = initialJob !== undefined ? initialJob : fetchedJob;
  const isLoading = initialJob === undefined && loadedJobId !== id;

  useEffect(() => {
    if (initialJob !== undefined) return;

    let cancelled = false;

    api.getJob(id).then((data) => {
      if (cancelled) return;
      setFetchedJob(data);
    }).catch((err) => {
      console.error("Failed to load recruitment job detail dynamically:", err);
      if (!cancelled) setFetchedJob(null);
    }).finally(() => {
      if (!cancelled) setLoadedJobId(id);
    });

    return () => {
      cancelled = true;
    };
  }, [id, initialJob]);

  const job = useMemo<ListedJobDetail | null>(() => {
    if (!rawJob) return null;
    return {
      title: getVal(rawJob.title, locale),
      department: getVal(rawJob.department, locale),
      location: getVal(rawJob.location, locale),
      salary: getVal(rawJob.salary, locale),
      deadline: rawJob.deadline,
      summary: getVal(rawJob.summary, locale) || "",
      responsibilities: normalizeList(getVal(rawJob.responsibilities, locale, [])),
      requirements: normalizeList(getVal(rawJob.requirements, locale, [])),
      benefits: normalizeList(getVal(rawJob.benefits, locale, [])),
    };
  }, [rawJob, locale]);

  const contactEmail = initialSettings?.contact_email || "info@sophchem.com";

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  return (
    <div className="mx-auto max-w-4xl px-3 py-12 sm:px-4 lg:px-6">
      <div className="mb-6">
        <Link
          href="/recruitment"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-brand-green transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.recruitment.backLink}
        </Link>
      </div>

      {isLoading ? (
        <div className="rounded-2xl bg-white border border-gray-150 p-10 text-center text-gray-500 shadow-sm">
          {t.common.loading}
        </div>
      ) : !job ? (
        <div className="rounded-2xl bg-white border border-gray-150 p-10 text-center text-gray-500 shadow-sm">
          {t.recruitment.empty}
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-gray-150 p-6 sm:p-10 shadow-sm space-y-8 animate-in fade-in duration-500">
          <ScrollReveal direction="up" duration={600}>
            <div className="space-y-3">
              <span className="text-xs font-bold text-brand-green uppercase tracking-wide">
                {job.department}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 leading-tight">
                {job.title}
              </h1>
            </div>
          </ScrollReveal>

          {job.summary && (
            <ScrollReveal direction="up" delay={100} duration={600}>
              <div
                className="rich-text text-gray-655 text-sm sm:text-base leading-relaxed text-justify border-l-4 border-brand-green/30 pl-4 py-1"
                dangerouslySetInnerHTML={{ __html: job.summary }}
              />
            </ScrollReveal>
          )}

          <ScrollReveal direction="up" delay={150} duration={600}>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4 border-y border-gray-100 text-xs text-gray-500 font-medium">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4.5 w-4.5 text-brand-green shrink-0" />
                {job.location}
              </span>
              <span className="flex items-center gap-1.5">
                <DollarSign className="h-4.5 w-4.5 text-brand-green shrink-0" />
                {job.salary}
              </span>
              <span className="flex items-center gap-1.5">
                <Briefcase className="h-4.5 w-4.5 text-brand-green shrink-0" />
                {t.recruitment.type}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4.5 w-4.5 text-brand-green shrink-0" />
                {t.recruitment.deadlineDetail} {formatDate(job.deadline)}
              </span>
            </div>
          </ScrollReveal>

          {job.responsibilities.length > 0 && (
            <ScrollReveal direction="up" delay={200} duration={600}>
              <div className="space-y-4">
                <h3 className="text-base font-bold text-gray-900 border-l-3 border-brand-green pl-3">
                  {t.recruitment.jobDescription}
                </h3>
                <ul className="list-disc pl-5 space-y-2 text-sm text-gray-650">
                  {job.responsibilities.map((resp, i) => (
                    <li key={i}>{resp}</li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>
          )}

          {job.requirements.length > 0 && (
            <ScrollReveal direction="up" delay={255} duration={600}>
              <div className="space-y-4">
                <h3 className="text-base font-bold text-gray-900 border-l-3 border-brand-green pl-3">
                  {t.recruitment.jobRequirements}
                </h3>
                <ul className="list-disc pl-5 space-y-2 text-sm text-gray-650">
                  {job.requirements.map((req, i) => (
                    <li key={i}>{req}</li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>
          )}

          {job.benefits.length > 0 && (
            <ScrollReveal direction="up" delay={300} duration={600}>
              <div className="space-y-4">
                <h3 className="text-base font-bold text-gray-900 border-l-3 border-brand-green pl-3">
                  {t.recruitment.benefits}
                </h3>
                <ul className="list-disc pl-5 space-y-2 text-sm text-gray-655">
                  {job.benefits.map((bene, i) => (
                    <li key={i}>{bene}</li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>
          )}

          <ScrollReveal direction="up" delay={350} duration={600}>
            <div className="rounded-xl bg-brand-green/5 p-6 border border-brand-green/20 space-y-3">
              <h4 className="font-bold text-brand-green text-sm">{t.recruitment.guideTitle}</h4>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                {t.recruitment.guideDesc}
              </p>
              <div className="flex items-center gap-2 text-brand-green font-bold text-sm sm:text-base pt-1">
                <Mail className="h-5 w-5 shrink-0" />
                <a href={`mailto:${contactEmail}`} className="hover:underline">
                  {contactEmail}
                </a>
              </div>
            </div>
          </ScrollReveal>
        </div>
      )}
    </div>
  );
}
