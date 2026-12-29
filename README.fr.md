# Indevolt Energy 1.0 Beta – Community Flex

**Sprache / Language / Langue / Taal :** [Deutsch](README.md) · [English](README.en.md) · [Français](README.fr.md) · [Nederlands](README.nl.md)

Carte Lovelace autonome et non officielle pour Home Assistant. Dérivée de la carte Zendure Energy Community Flex, avec son propre type de carte et ses propres profils d'appareils. Le tableau de bord Zendure existant reste inchangé. **Bêta : testée localement avec des états simulés ; aucune installation Indevolt réelle n'a été testée.** Affichage uniquement des entités HA existantes, sans commandes de pilotage des appareils.

## Profils de configuration pris en charge

| Modèle | Entrées MPPT/PV directes | Profil |
|---|---|---|
| SF2000 (SolidFlex 2000) | Oui | PV |
| SF3000 Hybrid Pro (SolidFlex 3000 Hybrid Pro) | Oui | PV |
| SF3000 AC (également appelé SF3000 Hybrid AC) | Non | AC |
| PF2000 (PowerFlex 2000) | Oui | PV |
| SF1200 (SolidFlex 1200) | Oui | PV |
| SF2000 ECO | Non | AC |
| PF2000 ECO | Non | AC |

Les sept profils sont **configurables dans la carte**, sans garantie que la connexion à chaque appareil ait été testée avec succès. L'intégration HA officielle indique les familles SF1200, SF2000/PF2000 et SF3000/PF3000 comme prises en charge ; les variantes exactes, le micrologiciel, les noms d'entités et les capteurs disponibles doivent être vérifiés sur l'appareil réel. La documentation du fabricant décrit les variantes AC/ECO sans entrée PV directe. La carte masque les champs MPPT pour ces profils et la vue solaire pour les installations exclusivement AC/ECO. Dans les installations mixtes, seuls les modèles PV contribuent aux valeurs PV directes. Une installation solaire de balcon ou de toiture externe n'est pas prise en compte automatiquement. Les quatre entrées MPPT constituent uniquement une configuration initiale modifiable pour les profils PV connus ; vérifier les entrées réellement présentes. Le nombre de batteries et les capacités ne sont pas déduits du modèle.

Sources : [Home Assistant – Indevolt](https://www.home-assistant.io/integrations/indevolt/) · [Modèles Indevolt](https://docs.indevolt.com/de/docs/hardware/overview/product-models/) · [Démarrage rapide Indevolt](https://docs.indevolt.com/de/docs/hardware/quick-start/) · [Micrologiciel PG3000](https://docs.indevolt.com/de/docs/hardware/firmware/pg3000series/).

## Essayer sans appareil

Télécharger le [fichier de démonstration](vorschau.html) et l'ouvrir dans un navigateur. Le fichier HTML contient la carte installable et des mesures simulées. Les sept appareils et les installations mixtes peuvent être sélectionnés. Les capacités et mesures affichées sont fictives et ne constituent pas des spécifications du fabricant. Les photos et la configuration restent disponibles dans l'aperçu en cours ; recharger ou changer d'installation réinitialise la démonstration. Ne pas utiliser ce fichier d'aperçu comme ressource HA.

## Installation dans Home Assistant

1. Intégrer Indevolt dans Home Assistant : placer l'appareil et HA sur le même réseau local ; activer l'API HTTP locale conformément aux instructions officielles. Ajouter l'intégration existante dans HA sous Paramètres > Appareils et services. La carte ne remplace pas cette intégration.
2. Décompresser le ZIP et copier `indevolt-energy-community-flex.js` dans `/config/www/`. Dans HA, sous Paramètres > Tableaux de bord > Ressources (le mode avancé peut être nécessaire), ajouter `/local/indevolt-energy-community-flex.js` comme module JavaScript. Recharger l'interface HA.
3. Modifier le tableau de bord et sélectionner la carte personnalisée `Indevolt Energy 1.0 Beta – Community Flex`, ou copier [beispiel-ein-geraet.yaml](beispiel-ein-geraet.yaml) ou [kartenkonfiguration.yaml](kartenkonfiguration.yaml) dans une carte manuelle. Type YAML : `custom:indevolt-energy-community-flex`.
4. Ajouter les appareils dans l'éditeur de carte, choisir le modèle et associer les entités selon leur unité et leur signification réelles. Ajouter les batteries supplémentaires nécessaires.

### Installation via HACS / Marketplace (dépôt personnalisé)

1. Dans HACS, ouvrir le menu à trois points → **Dépôts personnalisés / Custom repositories** ; dans le Marketplace HA, utiliser l'option d'ajout de dépôt par lien.
2. Saisir `https://github.com/Halo1344/indevolt-energy-community-flex` et choisir la catégorie **Dashboard** (tableau de bord) si elle est demandée.
3. Ajouter le dépôt et installer la bêta. Vérifier la ressource et le type de carte, puis configurer la carte dans le tableau de bord.

**Bêta : absente du catalogue par défaut et pas encore testée avec HACS dans une installation HA réelle.** Les mesures fictives de la démonstration ne sont pas transférées dans HA.

Instructions officielles : [HACS – Dépôts personnalisés](https://hacs.dev/docs/faq/custom_repositories/) · [Home Assistant – Marketplace](https://www.home-assistant.io/integrations/marketplace/).

## Association des capteurs

Les clés YAML internes ne sont pas des identifiants d'entités HA. Sélectionner manuellement les véritables identifiants dans l'éditeur HA local. Aucune donnée privée ni aucun identifiant d'entité de production inventé n'est inclus.

| Champ de la carte | Capteur HA approprié (à titre indicatif) | Unité |
|---|---|---|
| `electric_level` | État de charge (SOC) de la batterie, total par appareil | % |
| `total_kwh` | Capacité totale de l'appareil avec les batteries raccordées | kWh |
| `available_kwh` | Capacité disponible, si un capteur adapté existe | kWh |
| `battery_power` | Puissance signée de la batterie | W |
| `output_pack_power` / `pack_input_power` | Puissance de décharge/charge distincte, si disponible ; prioritaire sur le capteur signé | W, positif |
| `output_home_power` | Puissance totale de sortie AC | W, positif |
| `ac_input_power` | Puissance totale d'entrée AC | W, positif |
| `pv_inputs[].power` | Puissance d'entrée CC par MPPT | W |
| `solar_input_power` | Puissance totale d'entrée CC, ou somme complète des entrées PV configurées | W |
| `daily_production` / `aggr_solar` | Production journalière / cumulée (PV direct, si applicable) | kWh |
| `aggr_charge` / `aggr_discharge` | Énergie cumulée de charge/décharge de la batterie | kWh |
| `aggr_ac_input` / `aggr_output_home` | Énergie cumulée d'entrée/sortie AC | kWh |
| `grid_voltage` / `grid_frequency` | Tension/fréquence du réseau | V / Hz |
| `remaining_time` | Temps de charge/décharge restant | min |
| `hyper_tmp` | Température appropriée de l'appareil (p. ex. transformateur) | °C |
| `packs[].entities` | Capteurs des batteries principales ou supplémentaires : SOC, température, cycles, tension, courant, température MOS, chauffage facultatif | Selon l'éditeur |
| `netz_leistung` | Puissance au point de raccordement réseau (prélèvement positif, injection négative) | W |
| `house_power` | Capteur distinct de consommation du logement déjà disponible | W |
| `eco_netzbezug` / `eco_einspeisung` | Compteurs cumulés de prélèvement/injection réseau | Wh/kWh/MWh |

**Convention de signe :** l'éditeur permet de choisir, pour chaque appareil, positif = charge (hypothèse par défaut) ou positif = décharge. Vérifier avec une situation réelle de charge/décharge avant utilisation en production. Les capteurs manquants sont affichés sous la forme « — ». La carte ne génère pas de mesures. Les valeurs facultatives non fournies par l'intégration restent vides ; des auxiliaires ou capteurs supplémentaires appropriés peuvent être ajoutés ultérieurement. Selon le capteur, les puissances de l'appareil peuvent inclure des flux de secours ou de dérivation (bypass) ; la consommation du logement et la puissance réseau nécessitent des capteurs de mesure distincts adaptés. Pas d'estimation de la consommation à partir de flux incomplets. Le SOC global de plusieurs appareils est pondéré par leur capacité, uniquement si toutes les valeurs nécessaires sont associées.

## Statistiques et photos

- Statistiques solaires (profils PV uniquement), de charge, de décharge, de prélèvement AC et de sortie AC. Jour/semaine/mois/année, total et appareils individuels. Nécessite des compteurs d'énergie cumulée en Wh/kWh/MWh avec statistiques à long terme. Pour le solaire, le compteur total est privilégié, sinon tous les compteurs des canaux PV associés. Les intervalles manquants ou incomplets restent vides ; les sommes périodiques peuvent être incomplètes. Aucune statistique PV pour une installation exclusivement AC/ECO.
- Vue facultative du compteur intelligent avec prélèvement, injection, phases (si disponibles) et coûts hors abonnement. Ne pas confondre avec l'entrée AC d'une seule unité de stockage.
- Dans l'éditeur, sous **Eigene Hintergrundbilder** (images d'arrière-plan personnelles), sélectionner deux photos facultatives pour le solaire et le flux d'énergie, ou utiliser `/local/datei.jpg`. Les images sont redimensionnées localement (1200 px maximum, fichier source de 20 Mo maximum, 600 000 caractères après traitement). Les images intégrées font partie de la configuration de la carte ; partager celle-ci revient aussi à partager la photo. Aucun service d'images externe. Arrière-plan neutre par défaut.
- Automatique/téléphone/tablette/ordinateur selon la largeur disponible pour la carte. Une vue panneau large est recommandée sur ordinateur. La disposition ne modifie pas la largeur de la vue HA.

## Tests

`node pruefen.mjs && node fotofunktion-test.mjs && node profile-test.mjs`

Tests : syntaxe, égalité du code de la démonstration et de la carte, métadonnées HACS, traitement des photos dans un navigateur simulé, sept profils et alias AC, absence de MPPT pour AC/ECO, appareils mixtes, conventions de signe, valeurs manquantes, affichage des vues, statistiques simulées et changement de modèle dans l'éditeur. Aucun test sur un appareil réel, aucune vérification des entités HA réelles ni d'un compteur intelligent en production. Aucun test en direct sur Safari.

## Licence

Le code dérivé est sous licence MIT, comme le projet d'origine (voir [LICENSE](LICENSE)). Indevolt et Home Assistant sont des marques de leurs propriétaires respectifs. Il ne s'agit pas d'un projet officiel du fabricant. Signaler les bugs sans numéros de série, identifiants, adresses IP ni photos privées.

## Signaler un problème et contribuer

Ouvrir un [ticket GitHub](https://github.com/Halo1344/indevolt-energy-community-flex/issues) en précisant le profil d'appareil, les versions de HA et de la carte, l'affichage attendu et réel et uniquement les noms de capteurs anonymisés nécessaires avec leurs unités. Ne pas publier d'identifiants de connexion, d'adresses IP ni de numéros de série.
