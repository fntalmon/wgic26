"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export function NewsletterSignup() {
  const t = useTranslations("home");
  const footer = useTranslations("footer");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(data)),
      });
      if (!response.ok) throw new Error("Subscription failed");
      setStatus("success");
      form.reset();
    } catch { setStatus("error"); }
  }
  const fields = [
    ["firstName", "newsletterFirstNamePlaceholder", "given-name"],
    ["lastName", "newsletterLastNamePlaceholder", "family-name"],
    ["company", "newsletterCompanyPlaceholder", "organization"],
    ["country", "newsletterCountryPlaceholder", "country-name"],
    ["email", "newsletterEmailPlaceholder", "email"],
  ] as const;
  return <details id="newsletter" className="scroll-mt-40 border-t border-white/20 pt-6 mt-6">
    <summary className="cursor-pointer text-sm text-white">{footer("newsletterLink")}</summary>
    <form onSubmit={submit} className="flex flex-col gap-5 py-6 max-w-3xl">
      <p className="text-sm text-white/80">{t("newsletterSubtitle")}</p>
      <fieldset disabled={status === "sending"} className="grid sm:grid-cols-2 gap-4">
        <legend className="sr-only">{footer("newsletterLink")}</legend>
        {fields.map(([name, label, autoComplete]) => <label key={name} className="flex flex-col gap-2 text-xs text-white">{t(label)}<input name={name} type={name === "email" ? "email" : "text"} autoComplete={autoComplete} required maxLength={254} className="bg-monstera border border-white/30 rounded-md p-3 focus-visible:outline-2 focus-visible:outline-potus" /></label>)}
      </fieldset>
      <label className="flex items-start gap-3 text-xs text-white/80"><input name="consent" type="checkbox" required className="mt-1 accent-potus" />{t("newsletterConsentLabel")}</label>
      <p className="text-xs text-white/70">{t.rich("newsletterPrivacyNotice", { privacyLink: (text) => <Link href="/privacy" className="underline">{text}</Link> })}</p>
      <Button type="submit" disabled={status === "sending"} className="self-start">{t(status === "sending" ? "newsletterSubmitting" : "newsletterSubmit")}</Button>
      <p role="status" className="text-sm text-white">{status === "success" ? t("newsletterSuccess") : status === "error" ? t("newsletterError") : ""}</p>
    </form>
  </details>;
}
