import brand from '../design/home/pilot.module.css';
import theme from '../../../components/AgendaEditorial.module.css';
import { agendaRange } from "../../../lib/agendaDiscovery";
import { parisIsoDay } from "../../../lib/localCalendar";
import { pageMetadata } from "../../../lib/seo";
import { notFound } from "next/navigation";
import SiteHeader from "../../../components/SiteHeader";
import { isLocale } from "../../../lib/i18n";
import AgendaClient from "./AgendaClient";
import { getPublicEvents } from "../../../lib/publicEvents";

export const dynamic = "force-dynamic";

export default async function WhatsOn({ params,searchParams }: { params: Promise<{ locale: string }>;searchParams?:Promise<Record<string,string|string[]|undefined>> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const query=await searchParams??{};
  const initialCategory=query.category==="cinema"?"cinema":"all";
  const merged = await getPublicEvents();

  return (
    <main className={`agenda-page min-h-screen bg-[var(--lg-blue)] text-[var(--lg-ivory)] ${brand.pilot} ${theme.dark}`}>
      <SiteHeader light={false} locale={locale} path="/whats-on" />
      <AgendaClient locale={locale} events={merged} initialDay={parisIsoDay()} initialCategory={initialCategory} initialRange={agendaRange(query.range)} />
    </main>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
 const { locale } = await params; if (!isLocale(locale)) notFound();
 return pageMetadata({ title: locale === "fr" ? "Agenda du Golfe de Saint-Tropez : sorties et événements" : "Golfe de Saint-Tropez events and things to do", description: locale === "fr" ? "Cinéma, concerts, culture, régates et sorties en famille : consultez l’agenda de Saint-Tropez, Ramatuelle et des communes du Golfe." : "Cinema, concerts, culture, sailing and family outings: explore events in Saint-Tropez, Ramatuelle and around the Golfe.", path: `/${locale}/whats-on`, locale });
}
