import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OlympiadView } from "@/components/views/OlympiadView";
import { OLYMPIADS, getOlympiad } from "@/data/olympiads";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => OLYMPIADS.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const o = getOlympiad((await params).slug);
  return o ? { title: o.shortName, description: o.summary.en } : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (!getOlympiad(slug)) notFound();
  return <OlympiadView slug={slug} />;
}
