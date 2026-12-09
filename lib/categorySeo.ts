import type { PlaceCategory } from '../data/places';
import type { Locale } from './i18n';

// Describes the actual category selection rather than reusing a navigation label.
const copy: Record<PlaceCategory, Record<Locale, { title: string; description: string }>> = {
  eat: {
    fr: { title: 'Restaurants du Golfe de Saint-Tropez', description: 'Trouvez une table à Saint-Tropez, Ramatuelle ou Sainte-Maxime : restaurants, cuisine, ambiance et repères pour choisir où déjeuner ou dîner dans le Golfe.' },
    en: { title: 'Restaurants in the Golfe de Saint-Tropez', description: 'Find a restaurant in Saint-Tropez, Ramatuelle or Sainte-Maxime. Compare food, atmosphere and practical details to choose where to have lunch or dinner.' },
  },
  beach: {
    fr: { title: 'Plages et clubs de plage du Golfe de Saint-Tropez', description: 'Pampelonne, Gigaro, l’Escalet : découvrez les plages et clubs du Golfe de Saint-Tropez, avec des repères sur les accès, l’ambiance et les sorties en famille.' },
    en: { title: 'Beaches and beach clubs in the Golfe de Saint-Tropez', description: 'Explore Pampelonne, Gigaro, l’Escalet and other Golfe de Saint-Tropez beaches and beach clubs, with access details, atmosphere and family visiting tips.' },
  },
  sea: {
    fr: { title: 'Bateaux et sorties en mer dans le Golfe de Saint-Tropez', description: 'Préparez une sortie en mer dans le Golfe de Saint-Tropez : bateaux, excursions et activités nautiques, avec les informations utiles avant de contacter le prestataire.' },
    en: { title: 'Boat trips and sea activities in the Golfe de Saint-Tropez', description: 'Plan time on the water in the Golfe de Saint-Tropez: boats, coastal excursions and water activities, with useful details before contacting the operator.' },
  },
  do: {
    fr: { title: 'Que faire dans le Golfe de Saint-Tropez ? Activités et visites', description: 'Marchés, domaines, balades et visites : trouvez une activité dans le Golfe de Saint-Tropez et préparez votre sortie avec nos repères pratiques par lieu.' },
    en: { title: 'Things to do in the Golfe de Saint-Tropez', description: 'Browse markets, vineyards, walks and visits in the Golfe de Saint-Tropez. Find an activity and use practical place details to plan your day out.' },
  },
  services: {
    fr: { title: 'Chefs, chauffeurs et services dans le Golfe de Saint-Tropez', description: 'Chefs à domicile, chauffeurs et services du Golfe de Saint-Tropez : consultez les fiches et les contacts pour préparer votre séjour et préciser vos besoins.' },
    en: { title: 'Private chefs, drivers and services in the Golfe de Saint-Tropez', description: 'Find private chefs, drivers and useful services in the Golfe de Saint-Tropez. Read profiles and contact details to discuss what you need for your stay.' },
  },
  wellness: {
    fr: { title: 'Bien-être et sport dans le Golfe de Saint-Tropez', description: 'Découvrez les adresses de sport et de bien-être du Golfe de Saint-Tropez : séances privées, détente et repères pour choisir une activité pendant votre séjour.' },
    en: { title: 'Wellness and sport in the Golfe de Saint-Tropez', description: 'Explore sport and wellness addresses in the Golfe de Saint-Tropez, from private sessions to relaxing experiences, with details to help plan your stay.' },
  },
  party: {
    fr: { title: 'Bars et clubs : où sortir à Saint-Tropez et dans le Golfe', description: 'Bars, pubs, dîners-shows et clubs à Saint-Tropez et dans le Golfe : comparez les ambiances et consultez les repères pratiques avant de préparer votre soirée.' },
    en: { title: 'Bars and clubs: nightlife in Saint-Tropez and the Golfe', description: 'Explore bars, pubs, dinner-shows and nightclubs in Saint-Tropez and the Golfe. Compare atmospheres and check practical details before planning your evening.' },
  },
  places: {
    fr: { title: 'Patrimoine du Golfe de Saint-Tropez : sites et monuments', description: 'Citadelle, églises, moulins et sites historiques : découvrez le patrimoine du Golfe de Saint-Tropez et préparez vos visites avec nos fiches pratiques.' },
    en: { title: 'Golfe de Saint-Tropez heritage: historic sites and monuments', description: 'Discover the Golfe de Saint-Tropez’s citadel, churches, windmills and historic sites. Use our practical place guides to prepare your cultural visits.' },
  },
};

export function categorySeo(category: PlaceCategory, locale: Locale) {
  return copy[category][locale];
}
