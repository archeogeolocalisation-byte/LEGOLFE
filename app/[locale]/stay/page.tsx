import { notFound } from "next/navigation";
import StayCollection from "../../../components/StayCollection";
import { isLocale } from "../../../lib/i18n";
import { pageMetadata } from "../../../lib/seo";
type Props={params:Promise<{locale:string}>};
export async function generateMetadata({params}:Props){const {locale}=await params;if(!isLocale(locale))notFound();return pageMetadata({title:locale==="fr"?"Maisons et villas de vacances dans le Golfe de Saint-Tropez":"Holiday houses and villas in the Golfe de Saint-Tropez",description:locale==="fr"?"Trouvez une maison ou villa de vacances dans le Golfe de Saint-Tropez : commune, capacité, budget, équipements et contact direct avec l’annonceur.":"Find a holiday house or villa in the Golfe de Saint-Tropez. Compare towns, guest capacity, budgets and amenities, then contact the advertiser directly.",path:`/${locale}/stay`,locale});}
export default async function Page({params}:Props){const {locale}=await params;if(!isLocale(locale))notFound();return <StayCollection locale={locale}/>;}
