"use client";
import Link from "next/link";
import { useT } from "@/i18n/store";

export default function NotFound() {
  const { t } = useT();
  return (
    <div className="shell py-24">
      <h1>{t.notFound.title}</h1>
      <p className="mt-4 text-lg text-soft">{t.notFound.body} <Link href="/explore" className="link">{t.notFound.home}</Link></p>
    </div>
  );
}
