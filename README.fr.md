# Indevolt Energy 1.0 Beta – Community Flex

**Sprache / Language / Langue / Taal :** [Deutsch](README.md) · [English](README.en.md) · [Français](README.fr.md) · [Nederlands](README.nl.md)

Carte Lovelace autonome et non officielle pour Home Assistant. Dérivée de la carte Zendure Energy Community Flex, avec son propre type de carte et ses propres profils d'appareils. Le tableau de bord Zendure existant reste inchangé. Affichage uniquement des entités HA existantes, sans commandes de pilotage des appareils.

**Version de développement actuelle : [1.0.0 Bêta 11](https://github.com/Halo1344/indevolt-energy-community-flex/releases/tag/v1.0.0-beta.11).**

## Nouveautés des bêtas 1 à 11

- **Bêta 1 :** Carte autonome avec sept profils d'appareils, flux d'énergie, stockage, statistiques et photos personnelles.
- **Bêta 2 :** Stabilisation du défilement lors des mises à jour en temps réel. Installation, défilement, batterie principale et supplémentaire testés sur un SF3000 Hybrid Pro avec un iPhone.
- **Bêta 3 :** Estimation automatique de la capacité restante déchargeable selon la limite de décharge ; affichage testé en conditions réelles. Ajout des instructions d'activation du capteur de charge de la batterie principale.
- **Bêta 4 :** Choix du compteur : Shelly, Indevolt Smartmeter, Ecotracker et Solarman IR. Shelly Pro 3EM testé en conditions réelles pour le prélèvement, les trois phases et les statistiques journalières.
- **Bêta 5 :** Calcul automatique de la consommation du logement à partir du bilan de puissance AC, avec priorité à un capteur de mesure valide. Affichage vérifié lors de tests ultérieurs en conditions réelles, en prélèvement réseau et en sortie AC active, à partir des valeurs affichées.
- **Bêta 6 :** Photos solaires personnelles sans assombrissement supplémentaire ; rendu vérifié sur iPhone.
- **Bêta 7 :** Assistant de configuration facultatif pour débutants avec suggestions de capteurs par appareil ; testé localement avec un registre d'appareils simulé.
- **Bêta 8 :** Séparation de la puissance batterie et AC ; arrêt de l'animation de décharge lorsque la sortie AC est confirmée à 0 W. Des valeurs résiduelles temporaires de la batterie ont encore été observées en conditions réelles.
- **Bêta 9 :** Prise en compte de l'état de fonctionnement de chaque unité de stockage ; affichage de la décharge active à 0 W lorsque la sortie AC est à 0 W, avec conservation des mesures divergentes de la batterie à titre de diagnostic. Comportement après arrêt de la décharge testé sur le SF3000 Hybrid Pro.
- **Bêta 10 :** Flux d'énergie en direct plus compact, sans texte explicatif permanent. Les notes techniques restent dans le guide ; présentation et veille vérifiées sur iPhone.
- **Bêta 11 :** Source de phases indépendante facultative (par ex. Ecotracker pour la puissance réseau et les compteurs de prélèvement/injection, Shelly Pro 3EM pour L1–L3). Signes distincts, nom de la source et assistant ; testé localement avec valeurs simulées.

Les tests en conditions réelles concernent une installation avec SF3000 Hybrid Pro, batterie principale et supplémentaire et Shelly Pro 3EM. Les autres profils d'appareils, types de compteurs, l'injection mesurée par le compteur intelligent et l'assistant de configuration restent à tester en conditions réelles. Les valeurs calculées n'ont pas fait l'objet de mesures indépendantes. La combinaison de compteurs de la bêta 11 n’a pas encore été testée dans une installation HA réelle.

Toutes les modifications figurent dans le [CHANGELOG](CHANGELOG.md) et les [Releases](https://github.com/Halo1344/indevolt-energy-community-flex/releases).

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

## Installation manuelle dans Home Assistant

1. Intégrer Indevolt dans Home Assistant : placer l'appareil et HA sur le même réseau local ; activer l'API HTTP locale conformément aux instructions officielles. Ajouter l'intégration existante dans HA sous Paramètres > Appareils et services. La carte ne remplace pas cette intégration.
2. Décompresser le ZIP et copier `indevolt-energy-community-flex.js` dans `/config/www/`. Dans HA, sous Paramètres > Tableaux de bord > Ressources (le mode avancé peut être nécessaire), ajouter `/local/indevolt-energy-community-flex.js` comme module JavaScript. Recharger l'interface HA.
3. Modifier le tableau de bord et sélectionner la carte personnalisée `Indevolt Energy 1.0 Beta – Community Flex`, ou copier [beispiel-ein-geraet.yaml](beispiel-ein-geraet.yaml) ou [kartenkonfiguration.yaml](kartenkonfiguration.yaml) dans une carte manuelle. Type YAML : `custom:indevolt-energy-community-flex`.
4. Ajouter les appareils dans l'éditeur de carte, choisir le modèle et associer les entités selon leur unité et leur signification réelles. Ajouter les batteries supplémentaires nécessaires.

## Installation via le Marketplace de Home Assistant (depuis 2026.11)

Le Marketplace est intégré à Home Assistant et remplace HACS depuis la version 2026.11. Ce projet n'étant pas encore référencé dans le catalogue, il faut connecter un compte GitHub. Autoriser la connexion sur GitHub à l'aide du code de l'appareil, sans saisir le mot de passe GitHub dans HA. L'installation manuelle depuis la [version publiée](https://github.com/Halo1344/indevolt-energy-community-flex/releases) ne nécessite pas de compte GitHub.

1. En tant qu'administrateur, ouvrir **Paramètres > Marketplace** dans Home Assistant.
2. En haut à droite, choisir **Ajouter depuis un lien** (Add from link). Si une connexion GitHub est demandée, valider le code affiché sur GitHub et revenir dans HA.
3. Saisir `https://github.com/Halo1344/indevolt-energy-community-flex` et ajouter le dépôt. Si le type de contenu est demandé, sélectionner **Dashboard** (tableau de bord).
4. Ouvrir **Indevolt Energy 1.0 Beta – Community Flex** et installer. Vérifier la version affichée. Si nécessaire, choisir **Installer une autre version** (Install another version) dans le menu à trois points et sélectionner `v1.0.0-beta.10` si disponible. Si la bêta ne peut pas être sélectionnée, utiliser l'installation manuelle ci-dessus.
5. Recharger l'interface HA. La ressource est normalement enregistrée automatiquement ; en cas de gestion des ressources en YAML, ajouter celle indiquée dans la boîte de dialogue d'installation. Ajouter la carte au tableau de bord et la configurer comme décrit ci-dessus.

Pour recevoir les futures préversions, ouvrir l'appareil Marketplace du dépôt sous Paramètres > Appareils et services > Marketplace, activer l'entité **Pre-release** (désactivée par défaut), puis activer son interrupteur.

**Bêta : absente du catalogue par défaut. L'installation via le Marketplace et la mise à jour vers la bêta 2 ont été testées dans une installation HA réelle.** Les mesures fictives de la démonstration ne sont pas transférées dans HA. Le fichier technique de métadonnées conserve le nom `hacs.json`.

Instructions officielles : [Home Assistant – Marketplace](https://www.home-assistant.io/integrations/marketplace/).

## Assistant de configuration pour débutants (bêta 7)

1. Ajouter la carte au tableau de bord et choisir **Einrichtungsassistent starten** (démarrer l’assistant) en haut de l’éditeur.
2. Choisir les batteries Indevolt détectées et vérifier le modèle et le signe de la puissance batterie.
3. Sélectionner éventuellement un compteur déjà intégré : Shelly, Indevolt Smartmeter, Ecotracker ou lecteur IR Solarman. Vérifier le signe de la puissance réseau. À partir de la bêta 11, choisir éventuellement un deuxième appareil HA pour L1–L3 sous **Phasenquelle (optional)** (source des phases), avec son propre signe.
4. Choisir **Sensoren vorschlagen** (proposer les capteurs). L’assistant propose les entités de chaque appareil HA, y compris les entrées MPPT et les batteries disponibles, lorsque les noms et unités correspondent sans ambiguïté.
5. Lire les avertissements et ouvrir chaque appareil pour vérifier les associations. Les capteurs manquants ou ambigus restent vides. Si le capteur de charge de la batterie principale est désactivé, l’activer dans l’intégration Indevolt (voir ci-dessous), puis relancer la recherche.
6. Choisir **Zuordnung übernehmen** (appliquer les associations). Ajouter éventuellement des photos ou des capteurs en mode expert, puis choisir **Speichern** (enregistrer).

Les associations, photos et options existantes sont conservées ; seuls les champs vides des appareils reconnus sont complétés. Si un appareil ne correspond pas à une configuration existante, il est proposé comme nouvel appareil : vérifier les doublons avant d’enregistrer. Les conflits de compteur nécessitent le mode expert. L’assistant n’installe aucune intégration et n’active aucune entité. Les droits administrateur peuvent être nécessaires pour obtenir les registres complets. Les noms inconnus, d’autres langues ou appareils restent configurables manuellement. La démonstration utilise un registre simulé. La bêta 7 a été testée localement avec des registres simulés ; les essais réels restent à effectuer.

## Association des capteurs

Les clés YAML internes ne sont pas des identifiants d'entités HA. Sélectionner manuellement les véritables identifiants dans l'éditeur HA local. Aucune donnée privée ni aucun identifiant d'entité de production inventé n'est inclus.

| Champ de la carte | Capteur HA approprié (à titre indicatif) | Unité |
|---|---|---|
| `electric_level` | État de charge (SOC) de la batterie, total par appareil | % |
| `total_kwh` | Capacité totale de l'appareil avec les batteries raccordées | kWh |
| `available_kwh` | Capacité restante déchargeable, si un capteur de mesure adapté existe | kWh |
| `discharge_limit` | Limite de décharge (automatique si identifiants standard non ambigus, ou association manuelle) | % |
| `battery_power` | Puissance signée de la batterie | W |
| `battery_state` | État de charge/décharge de la batterie (détection automatique ou association manuelle) | État texte |
| `output_pack_power` / `pack_input_power` | Puissance de charge/décharge distincte, si disponible ; prioritaire sur le capteur signé | W, positif |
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

**Convention de signe :** l'éditeur permet de choisir, pour chaque appareil, positif = charge (hypothèse par défaut) ou positif = décharge. Vérifier avec une situation réelle de charge/décharge avant utilisation en production. Les capteurs manquants sont affichés sous la forme « — ». La carte ne génère pas de mesures. Les valeurs facultatives non fournies par l'intégration restent vides, sauf la capacité déchargeable indiquée comme estimation et la consommation calculée ; des auxiliaires ou capteurs supplémentaires appropriés peuvent être ajoutés ultérieurement. Selon le capteur, les puissances de l'appareil peuvent inclure des flux de secours ou de dérivation (bypass) ; la puissance réseau nécessite une mesure au point de raccordement ; le calcul de la consommation exige des mesures AC complètes et adaptées. Le SOC global de plusieurs appareils est pondéré par leur capacité, uniquement si toutes les valeurs nécessaires sont associées.

**Affichage de la décharge (Beta 9) :** l’état de charge/décharge est lu pour chaque appareil (identifiant Indevolt standard non ambigu ou association manuelle dans les entités de l’appareil ; pas le mode énergie). Une veille signalée et des puissances AC entrante, AC sortante et PV toutes confirmées à 0 W affichent veille et 0 W de charge/décharge active. Sans état reconnu, une sortie AC nulle indique seulement « Ohne AC-Abgabe », pas forcément la veille ; la décharge active avec sortie AC est affichée à 0 W. Des valeurs AC/PV contradictoires empêchent la priorité à la veille. Les mesures de batterie divergentes restent visibles séparément pour le diagnostic, y compris 31 ou 17 W. Aucun seuil arbitraire ; les mesures HA et le signe choisi restent inchangés. Les états inconnus ne sont pas interprétés comme veille.

Depuis la bêta 10, ces explications techniques figurent dans le guide d’installation plutôt qu’en permanence sous le flux d’énergie en direct. Les valeurs de batterie divergentes restent visibles au besoin à titre de diagnostic.

### Activer le niveau de charge de la batterie principale

1. Ouvrir **Paramètres > Appareils et services > Indevolt > appareil**.
2. Afficher les entités masquées/désactivées et ouvrir le capteur du niveau de charge de la batterie principale (Main battery SOC, en allemand Haupt-Ladestand). Dans ses paramètres, activer **Activé** et **Visible** si nécessaire. Enregistrer et attendre une valeur valide.
3. Copier son identifiant. Dans l'éditeur de la carte, le renseigner sous **Appareil > Batteries > Batterie principale > Niveau de charge (%)**. Conserver le SOC global de l'appareil et associer séparément les batteries supplémentaires.

Exemple d'installation en allemand : `sensor.indevolt_cms_sf2000_haupt_ladestand`. L'identifiant réel et le nom peuvent varier selon l'installation et la langue.

### Capacité restante déchargeable (depuis la bêta 3)

Une mesure valide `available_kwh` est prioritaire. Sinon, estimation par appareil : **capacité × max(0, SOC global de l'appareil − limite de décharge) / 100**. Exemple : 5,60 kWh × (99 − 10) / 100 = 4,98 kWh. Une capacité totale valide, le SOC de l'appareil et la limite de décharge actuelle (en pourcentage) sont nécessaires. La limite est détectée si les identifiants Indevolt standard allemands/anglais non ambigus partagent le même préfixe d'appareil. Sinon, l'associer manuellement dans **Entités de l'appareil > Limite de décharge (%)**. Aucune valeur par défaut n'est supposée. Si une valeur manque, « — » s'affiche. Les appareils sont additionnés uniquement si toutes les valeurs sont disponibles ; une mesure valide du gestionnaire est prioritaire pour le total. La mention « Entladbar (geschätzt) » indique une estimation. La capacité nominale, les arrondis, le vieillissement, la température et les pertes peuvent influencer l'énergie utilisable. La carte ne modifie aucun réglage des appareils.

### Sélection du compteur (à partir de la bêta 4)

1. Intégrer d’abord le compteur dans Home Assistant. La carte ne communique pas directement avec les appareils.
2. Dans l’éditeur, ouvrir **Smart Meter / Zählerauswahl** (sélection du compteur) et choisir **Shelly**, **Indevolt Smartmeter**, **Ecotracker** ou **Solarman IR Zählerleser** (lecteur IR). Un compteur principal fournit la puissance réseau et les deux compteurs d’énergie. À partir de la bêta 11, un deuxième profil peut fournir uniquement les valeurs de phases. Les anciennes associations restent dans « Bisherige Zuordnung (manuell) » (association manuelle). Un bouton permet de les copier dans les champs vides d’un nouveau profil.
3. Associer la puissance réseau totale signée (W/kW) au point de raccordement et vérifier le signe en situation réelle. Si aucun capteur total n’est configuré, la somme complète de trois capteurs de phase distincts peut être utilisée. Les phases sont facultatives ; les laisser vides pour un lecteur IR sans capteurs de phase. Aucun recours à un autre profil.
4. Pour les statistiques, associer des compteurs cumulés totaux distincts pour le prélèvement et l’injection en Wh/kWh/MWh. Si seuls des compteurs par phase existent, utiliser au besoin des assistants HA adaptés et vérifier qu’ils représentent la mesure de facturation. Un capteur indépendant de consommation du logement sous **Manager und Hausverbrauch** est facultatif.

Chaque profil conserve ses propres entités et fournit la puissance réseau au flux d’énergie et au moniteur. Les valeurs indisponibles ou d’unité incompatible ne sont pas inventées. Les entités varient selon l’installation. Shelly Pro 3EM a été testé en conditions réelles dans Home Assistant en bêta 4 (prélèvement, trois phases et statistiques quotidiennes). Le sens d’injection et les trois autres profils restent à tester sur du matériel réel.

### Combiner deux compteurs (à partir de la bêta 11)

Exemple : **Ecotracker + Shelly Pro 3EM** au même point de raccordement (pas de double comptage de l’énergie).

1. Dans l’éditeur, sous **Smart Meter / Zählerauswahl → Zählertyp (Hauptzähler)** (compteur principal), choisir Ecotracker. Associer la puissance réseau totale et les compteurs cumulés **1.8.0 (prélèvement)** et **2.8.0 (injection)**. Le compteur principal fournit le flux en direct, le bilan du logement, les statistiques et les coûts.
2. Sous **Phasenquelle (optional)** (source des phases), choisir Shelly. Associer L1, L2, L3 (W/kW). Si les phases sont déjà configurées dans le profil Shelly enregistré, choisir **Phasen des gespeicherten Zählerprofils in leere Felder übernehmen** (copier les phases du profil enregistré dans les champs vides). Nom d’affichage facultatif : « Shelly Pro 3EM ». Vérifier séparément le signe du deuxième compteur.
3. Ou, dans l’assistant de configuration, choisir Ecotracker pour la puissance réseau et les compteurs d’énergie, puis Shelly comme source des phases. Vérifier les propositions avant de les appliquer, puis enregistrer.

La source de phases ne fournit que les trois valeurs de phases et son nom apparaît dans le moniteur. Ses compteurs d’énergie ne sont pas utilisés. En cas d’absence ou d’indisponibilité des valeurs du compteur principal, aucun remplacement par les phases du deuxième appareil. De petits écarts entre la puissance totale et la somme des phases peuvent résulter des mesures ou des instants d’actualisation. Les valeurs par jour/mois/année/plusieurs années nécessitent les statistiques HA à long terme du compteur principal ; les intervalles en cours peuvent manquer. Avec un seul compteur, choisir **Hauptzähler verwenden (Standard)** (utiliser le compteur principal, par défaut) ou désactiver les phases. Les configurations existantes conservent leur comportement. Exemple de démonstration « SF3000 Hybrid Pro · Ecotracker + Shelly ». Combinaison testée localement avec données simulées ; essai réel à effectuer.

### Consommation du logement dans le flux (depuis la bêta 5)

Un capteur de consommation indépendant valide est prioritaire. Sinon, la consommation totale est calculée à partir de la puissance réseau signée, plus toutes les puissances de sortie AC des appareils configurés, moins toutes les puissances d’entrée AC. Exemple : 132 W de prélèvement et 0 W en entrée/sortie AC donnent 132 W de consommation. Le PV et la puissance de la batterie ne sont pas ajoutés une deuxième fois. « Gesamt · berechnet » signifie total calculé, même en vue individuelle. Les valeurs manquantes, invalides ou un bilan négatif donnent « — ». Le calcul suppose des points de mesure AC adaptés et que toutes les sources et tous les stockages sont pris en compte. D’autres sources ou stockages actifs non mesurés, ou des points de mesure secours/bypass différents, peuvent fausser le résultat. Dans ce cas, associer un capteur de consommation adapté ou désactiver le calcul automatique sous **Manager und Hausverbrauch**.

## Statistiques et photos

- Statistiques solaires (profils PV uniquement), de charge, de décharge, de prélèvement AC et de sortie AC. Jour/semaine/mois/année, total et appareils individuels. Nécessite des compteurs d'énergie cumulée en Wh/kWh/MWh avec statistiques à long terme. Pour le solaire, le compteur total est privilégié, sinon tous les compteurs des canaux PV associés. Les intervalles manquants ou incomplets restent vides ; les sommes périodiques peuvent être incomplètes. Aucune statistique PV pour une installation exclusivement AC/ECO.
- Vue facultative du compteur intelligent avec prélèvement, injection, phases (si disponibles) et coûts hors abonnement. Ne pas confondre avec l'entrée AC d'une seule unité de stockage.
- Dans l'éditeur, sous **Eigene Hintergrundbilder** (images d'arrière-plan personnelles), sélectionner deux photos facultatives pour le solaire et le flux d'énergie, ou utiliser `/local/datei.jpg`. Les images sont redimensionnées localement (1200 px maximum, fichier source de 20 Mo maximum, 600 000 caractères après traitement). Les images intégrées font partie de la configuration de la carte ; partager celle-ci revient aussi à partager la photo. Aucun service d'images externe. Arrière-plan neutre par défaut. À partir de la bêta 6, les photos solaires personnalisées conservent leur luminosité d’origine, même la nuit.
- Automatique/téléphone/tablette/ordinateur selon la largeur disponible pour la carte. Une vue panneau large est recommandée sur ordinateur. La disposition ne modifie pas la largeur de la vue HA.

## Tests

`node pruefen.mjs && node fotofunktion-test.mjs && node profile-test.mjs && node dom-update-test.mjs && node capacity-test.mjs && node meter-test.mjs && node wizard-test.mjs && node flow-test.mjs`

Tests : syntaxe, égalité du code de la démonstration et de la carte, métadonnées du Marketplace (`hacs.json`), traitement des photos dans un navigateur simulé, sept profils d'appareils, AC/ECO sans MPPT, appareils mixtes, conventions de signe, valeurs manquantes, affichage des vues, statistiques simulées, changement de modèle dans l'éditeur, capacité restante et priorité aux mesures, profils des compteurs et bilan de puissance du logement, assistant de configuration, transitions de charge/décharge et affichage compact. Tests Node locaux jusqu’à la bêta 11, y compris profils compteur/phases indépendants, association OBIS, statistiques/coûts, signes distincts, indisponibilités et protection des associations. Tests navigateur et HA réel de la combinaison à effectuer. Les tests réels confirmés et ceux restant à réaliser sont décrits ci-dessus ; cela ne valide pas tous les appareils ni tous les états de fonctionnement.

## Licence

Le code dérivé est sous licence MIT, comme le projet d'origine (voir [LICENSE](LICENSE)). Indevolt et Home Assistant sont des marques de leurs propriétaires respectifs. Il ne s'agit pas d'un projet officiel du fabricant. Signaler les bugs sans numéros de série, identifiants, adresses IP ni photos privées.

## Signaler un problème et contribuer

Ouvrir un [ticket GitHub](https://github.com/Halo1344/indevolt-energy-community-flex/issues) en précisant le profil d'appareil, les versions de HA et de la carte, l'affichage attendu et réel et uniquement les noms de capteurs anonymisés nécessaires avec leurs unités. Ne pas publier d'identifiants de connexion, d'adresses IP ni de numéros de série.
