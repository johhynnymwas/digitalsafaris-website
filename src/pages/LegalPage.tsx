import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  ChevronRight,
  FileText,
  LifeBuoy,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { api } from "../api/axios";

type LegalDocumentType = "privacy-policy" | "terms-of-service";

interface LegalDocument {
  title?: string;
  content?: string;
  updatedAt?: string;
}

interface LegalPageProps {
  documentType: LegalDocumentType;
}

const titles: Record<LegalDocumentType, string> = {
  "privacy-policy": "Privacy Policy",
  "terms-of-service": "Terms of Service",
};

const descriptions: Record<LegalDocumentType, string> = {
  "privacy-policy":
    "Find out how Digital Safaris handles the information you share with us.",
  "terms-of-service":
    "Review the terms that apply when you use Digital Safaris services.",
};

const backendType: Record<LegalDocumentType, string> = {
  "privacy-policy": "privacy",
  "terms-of-service": "terms",
};

const LEGAL_LINKS = [
  { type: "privacy-policy", title: "Privacy Policy", to: "/privacy-policy" },
  { type: "terms-of-service", title: "Terms of Service", to: "/terms-of-service" },
] as const;

export const LegalPage: React.FC<LegalPageProps> = ({ documentType }) => {
  const [document, setDocument] = useState<LegalDocument | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    setDocument(null);
    setIsLoading(true);
    setError(false);

    const load = async () => {
      try {
        const res = await api.get(`/public/legals/${backendType[documentType]}`);
        const body = res.data?.document ?? res.data?.data ?? res.data;
        if (isCurrent) setDocument(body);
      } catch {
        if (isCurrent) setError(true);
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    };

    void load();
    return () => {
      isCurrent = false;
    };
  }, [documentType]);

  const title = document?.title || titles[documentType];
  const content = document?.content;
  const updatedAt = document?.updatedAt;
  const DocumentIcon = documentType === "privacy-policy" ? ShieldCheck : Scale;

  return (
    <div className="min-h-screen bg-[#f8f6f2] pb-20 pt-7 text-[#191816] sm:pt-9">
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg text-sm font-medium text-[#71685d] transition-colors hover:text-[#a7671c] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a7671c]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
        </nav>

        <header className="mt-6 overflow-hidden rounded-[26px] border border-[#e9dfd1] bg-white shadow-[0_14px_42px_-30px_rgba(54,37,20,.32)]">
          <div className="h-1 bg-gradient-to-r from-[#94551f] via-[#d49a4d] to-[#f0dfc0]" />
          <div className="grid gap-6 p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_250px] lg:items-center lg:p-9">
            <div className="flex items-start gap-4">
              <span className="hidden h-14 w-14 shrink-0 place-items-center rounded-2xl border border-[#ead8bf] bg-[#fffaf2] text-[#a7671c] sm:grid">
                <DocumentIcon className="h-6 w-6" />
              </span>
              <div className="min-w-0">
                <p className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.18em] text-[#a7671c] sm:text-xs">
                  <FileText className="h-3.5 w-3.5 sm:hidden" />
                  Digital Safaris · Legal
                </p>
                <h1 className="m-0 text-3xl font-semibold leading-tight tracking-[-.035em] text-[#29221c] sm:text-4xl lg:text-5xl">
                  {title}
                </h1>
                <p className="mb-0 mt-3 max-w-2xl text-sm leading-relaxed text-[#625950] sm:text-base">
                  {descriptions[documentType]}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-[#eee4d6] bg-[#fcfaf6] p-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-[#9b6529] shadow-sm">
                <CalendarDays className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="m-0 text-[10px] font-semibold uppercase tracking-[.12em] text-[#8b7b68]">
                  Last updated
                </p>
                <p className="mb-0 mt-1 text-sm font-semibold text-[#342719]">
                  {updatedAt
                    ? new Date(updatedAt).toLocaleDateString()
                    : "Current document"}
                </p>
              </div>
            </div>
          </div>
        </header>

        <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_270px] lg:gap-6">
          <div className="min-w-0 overflow-hidden rounded-2xl border border-[#e6dfd5] bg-white shadow-[0_12px_34px_-26px_rgba(54,37,20,.3)]">
            <div className="flex items-center justify-between gap-3 border-b border-[#eee7dd] bg-gradient-to-r from-white to-[#fcfaf6] px-5 py-4 sm:px-7">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f7ecdd] text-[#91551f]">
                  <DocumentIcon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <h2 className="m-0 truncate text-sm font-semibold text-[#342719]">
                    {title}
                  </h2>
                  <p className="mb-0 mt-0.5 text-[11px] text-[#827360]">
                    Official policy document
                  </p>
                </div>
              </div>
              <span className="hidden shrink-0 rounded-full border border-[#e9dfd1] bg-white px-3 py-1.5 text-[10px] font-medium text-[#71685d] sm:inline-flex">
                Scroll to read
              </span>
            </div>

            <article
              aria-label={`${title} content`}
              tabIndex={0}
              className="h-[55vh] min-h-72 overflow-y-auto overscroll-contain p-5 text-sm leading-7 text-[#5e5950] focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#c47c2b] sm:p-8 sm:text-[15px]"
            >
              {isLoading && <p>Loading {title.toLowerCase()}...</p>}
              {!isLoading && error && (
                <p>
                  We could not load this document right now. Please try again
                  later.
                </p>
              )}
              {!isLoading && !error && content && (
                <div className="whitespace-pre-wrap">{content}</div>
              )}
              {!isLoading && !error && !content && (
                <p>This document is not available yet.</p>
              )}
            </article>
          </div>

          <aside className="space-y-4">
            <section className="rounded-2xl border border-[#e6dfd5] bg-white p-4 shadow-[0_8px_24px_-20px_rgba(54,37,20,.28)] sm:p-5">
              <h2 className="mb-3 text-xs font-bold uppercase tracking-[.14em] text-[#71685d]">
                Legal documents
              </h2>
              <nav aria-label="Legal documents" className="space-y-1.5">
                {LEGAL_LINKS.map((item) => {
                  const active = item.type === documentType;
                  return (
                    <Link
                      key={item.type}
                      to={item.to}
                      aria-current={active ? "page" : undefined}
                      className={`flex min-h-11 items-center justify-between gap-3 rounded-xl px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#a7671c] ${
                        active
                          ? "bg-[#fff6e9] text-[#8d531b]"
                          : "text-[#625950] hover:bg-[#faf7f1] hover:text-[#342719]"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <FileText className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.title}</span>
                      </span>
                      {active ? (
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#c47c2b]" />
                      ) : (
                        <ChevronRight className="h-4 w-4 shrink-0 text-[#a99b89]" />
                      )}
                    </Link>
                  );
                })}
              </nav>
            </section>

            <section className="rounded-2xl border border-[#ead8bf] bg-gradient-to-br from-[#fffaf2] to-[#f4efe8] p-4 sm:p-5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-[#9b6529] shadow-sm">
                <LifeBuoy className="h-4 w-4" />
              </span>
              <h2 className="mb-0 mt-3 text-sm font-semibold text-[#342719]">
                Need help?
              </h2>
              <p className="mb-0 mt-1.5 text-xs leading-relaxed text-[#71685d]">
                If you have a question about this document, our team can help.
              </p>
              <Link
                to="/contact"
                className="mt-4 inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold text-[#92591f] transition-colors hover:text-[#6f3f12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a7671c]"
              >
                Contact us
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </section>
          </aside>
        </div>
      </section>
    </div>
  );
};
