import {connection} from 'next/server';
import {notFound} from 'next/navigation';
import {isLocale} from '../../../lib/i18n';
import {pageMetadata} from '../../../lib/seo';
import {parisIsoDay} from '../../../lib/localCalendar';
import {getPublicNews} from '../../../lib/publicNews';
import {getLocalFeeds} from '../../../lib/localFeeds';
import LocalJournal from '../../../components/LocalJournal';
type Props={params:Promise<{locale:string}>};
export default async function LocalPage({params}:Props){await connection();const {locale}=await params;if(!isLocale(locale))notFound();const [news,feeds]=await Promise.all([getPublicNews(),getLocalFeeds()]);return <LocalJournal locale={locale} news={news} feeds={feeds} today={parisIsoDay()}/>;}
export async function generateMetadata({params}:Props){const {locale}=await params;if(!isLocale(locale))notFound();return pageMetadata({title:locale==='fr'?'Vie locale : actualités et informations du Golfe de Saint-Tropez':'Local life: Golfe de Saint-Tropez news and practical updates',description:locale==='fr'?'Actualités du Golfe de Saint-Tropez : travaux, services, culture et environnement à Saint-Tropez, Sainte-Maxime et dans les communes du Golfe.':'Golfe de Saint-Tropez news: works, local services, culture and the environment in Saint-Tropez, Sainte-Maxime and nearby towns, with official sources.',path:`/${locale}/local`,locale,image:{src:'/media/tourist-map/saint-tropez-illustration.webp',alt:'Saint-Tropez · LE GOLFE'}});}
