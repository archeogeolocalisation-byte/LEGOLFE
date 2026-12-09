import type { Locale } from './i18n';
import type { VillaListing } from './villaListing';

export function villaSeo(villa: VillaListing, locale: Locale) {
  const fr = locale === 'fr';
  const bedrooms = `${villa.bedrooms} ${fr ? (villa.bedrooms === 1 ? 'chambre' : 'chambres') : (villa.bedrooms === 1 ? 'bedroom' : 'bedrooms')}`;
  const guests = `${villa.guests} ${fr ? (villa.guests === 1 ? 'voyageur' : 'voyageurs') : (villa.guests === 1 ? 'guest' : 'guests')}`;
  return {
    title: fr ? `${villa.name} à ${villa.location} : ${bedrooms}` : `${villa.name}, ${villa.location}: ${bedrooms}`,
    description: fr
      ? `${villa.name} à ${villa.location} : ${guests}, ${bedrooms}. Découvrez les photos, les équipements et contactez l’annonceur pour préparer votre séjour.`
      : `${villa.name} in ${villa.location}: ${guests}, ${bedrooms}. View photos and amenities, then contact the advertiser to discuss your stay.`,
  };
}
