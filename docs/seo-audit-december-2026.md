# Référencement : contrôle du 9 décembre 2026

## Constats en production avant modification

- Accueil FR/EN, Explorer, Guides, Vie locale et Maisons : réponse HTTP 200, titre et description présents dans le HTML rendu côté serveur.
- Accueil FR : `index, follow`, canonique `https://www.legolfe.com/fr`, alternatives FR/EN/x-default cohérentes. Un seul H1 dans les pages principales examinées.
- `https://www.legolfe.com/robots.txt` : accessible, exploration publique autorisée, sitemap déclaré. Les espaces privés restent exclus.
- `https://www.legolfe.com/sitemap.xml` : HTTP 200, 710 URL au moment du contrôle. Ce nombre représente les URL proposées à l’exploration, pas les pages indexées par Google.
- La recherche publique renvoie notamment l’agenda FR/EN, des événements, des fiches lieux et des guides. Aucun blocage général d’indexation n’a été observé ; cela ne prouve pas que toutes les pages sont indexées.
- Plusieurs descriptions de catégories étaient de simples phrases d’ambiance sans contexte géographique ; patrimoine : « Sites et monuments à découvrir dans le Golfe. »
- Les métadonnées des villas réutilisaient tout le texte propriétaire, et pouvaient reprendre un texte français sur la version anglaise.

## Changements proposés

- Titres et descriptions FR/EN plus explicites pour l’accueil, Explorer, Guides, Vie locale et Maisons. Accueil et Guides : introduction visible plus précise, sans changer l’agencement ni la punchline.
- Huit catégories : 16 paires titre/description spécifiques, avec contexte géographique et description également visible sur la page.
- Villas : résumés FR/EN fondés sur le nom, la commune, la capacité et les chambres. Aucune disponibilité, prestation ou promesse tarifaire inventée. Les annonces de démonstration restent non indexables.
- Autorisation des grands aperçus d’images sur les pages publiques ; logo actuel ajouté à l’identité structurée Organization. Cela ne garantit aucun affichage enrichi.
- Tests des catégories, des résumés et des protections production/preview intégrés au contrôle CI existant. Aucun déploiement de preview pour cette branche.

## Ce qui reste à mesurer dans Search Console

Aucune donnée Search Console accessible pendant ce contrôle. Il serait injustifié d’attribuer un manque de trafic aux seules métadonnées.

Après fusion et déploiement, vérifier la propriété du domaine, le traitement du sitemap, puis inspecter les URL accueil, Explorer, Guides, Agenda, Vie locale et une fiche publiée. Relever les exclusions d’indexation, la canonique retenue par Google et la dernière exploration. Comparer ensuite clics, impressions, CTR et position par page, requête et pays sur des périodes comparables. Demander une réexploration des pages prioritaires une fois le nouveau HTML en production.

La méta-vérification Google n’était pas visible sur l’accueil ; une vérification DNS peut toutefois exister. Ne pas ajouter de jeton fictif ni conclure que la propriété n’est pas vérifiée.

## Références officielles

- Google ignore les meta keywords : https://developers.google.com/search/docs/crawling-indexing/special-tags
- Titres descriptifs et concis : https://developers.google.com/search/docs/appearance/title-link
- Descriptions uniques, pertinentes et fidèles au contenu : https://developers.google.com/search/docs/appearance/snippet

Les métadonnées améliorent la présentation possible des résultats ; Google peut choisir un autre titre ou extrait. Elles ne garantissent ni indexation ni position.
