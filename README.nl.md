# Indevolt Energy 1.0 Beta – Community Flex

**Sprache / Language / Langue / Taal:** [Deutsch](README.md) · [English](README.en.md) · [Français](README.fr.md) · [Nederlands](README.nl.md)

Onofficiële, zelfstandige Lovelace-kaart voor Home Assistant. Afgeleid van de Zendure Energy Community Flex-kaart, met een eigen kaarttype en apparaatprofielen. Het bestaande Zendure-dashboard blijft ongewijzigd. Alleen weergave van bestaande HA-entiteiten, zonder besturingscommando's naar apparaten.

**Huidige ontwikkelversie: [1.0.0 Bèta 11](https://github.com/Halo1344/indevolt-energy-community-flex/releases/tag/v1.0.0-beta.11).**

## Wat is nieuw? Bèta 1 tot en met bèta 11

- **Bèta 1:** Zelfstandige kaart met zeven apparaatprofielen, energiestroom, opslag, statistieken en eigen foto's.
- **Bèta 2:** Stabiele scrollpositie bij live-updates. Installatie, scrollen, hoofdaccu en extra accu getest met een SF3000 Hybrid Pro op iPhone.
- **Bèta 3:** Automatische schatting van de ontlaadbare restcapaciteit op basis van de ontlaadgrens; weergave getest in de praktijk. Instructies voor het activeren van de sensor voor het laadniveau van de hoofdaccu toegevoegd.
- **Bèta 4:** Meterkeuze voor Shelly, Indevolt Smartmeter, Ecotracker en Solarman IR. Shelly Pro 3EM in de praktijk getest op netafname, drie fasen en dagstatistieken.
- **Bèta 5:** Automatische berekening van huisverbruik uit de AC-vermogensbalans, met voorrang voor een bestaande geldige meetsensor. Bij latere praktijktests tijdens netafname en actieve AC-uitgang weergegeven en aan de hand van de getoonde waarden gecontroleerd.
- **Bèta 6:** Eigen zonne-energieachtergronden zonder extra verduistering; weergave op iPhone gecontroleerd.
- **Bèta 7:** Optionele configuratieassistent voor beginners met sensorsuggesties per apparaat; lokaal getest met een gesimuleerd apparaatregister.
- **Bèta 8:** Accuvermogen en AC-vermogen gescheiden; ontlaadanimatie stopt bij bevestigde 0 W AC-uitgang. Tijdens de praktijktest werden nog tijdelijke restwaarden van de accu waargenomen.
- **Bèta 9:** Houdt rekening met de bedrijfstoestand per opslagapparaat; actieve ontlaadweergave toont 0 W bij 0 W AC-uitgang, afwijkende accumeetwaarden blijven zichtbaar als diagnose. Gedrag na stoppen met ontladen getest op de SF3000 Hybrid Pro.
- **Bèta 10:** Compacte live-energiestroom zonder permanente uitlegtekst. Technische informatie blijft in de handleiding; weergave en stand-by gecontroleerd op iPhone.
- **Bèta 11:** Optionele onafhankelijke fasebron (bijv. Ecotracker voor netvermogen en afname-/terugleveringstellers, Shelly Pro 3EM voor L1–L3). Afzonderlijke tekeninstellingen, bronlabel en configuratieassistent; lokaal getest met gesimuleerde waarden.

De praktijktests betreffen één installatie met SF3000 Hybrid Pro, hoofdaccu en extra accu en Shelly Pro 3EM. Andere apparaatprofielen, metertypen, teruglevering via de slimme meter en de configuratieassistent moeten nog in de praktijk worden getest. Berekende waarden zijn niet onafhankelijk gemeten. De gecombineerde meterkeuze van bèta 11 is nog niet in een echte HA-installatie getest.

Alle wijzigingen staan in het [CHANGELOG](CHANGELOG.md) en bij de [Releases](https://github.com/Halo1344/indevolt-energy-community-flex/releases).

## Ondersteunde configuratieprofielen

| Model | Directe MPPT/PV-ingangen | Profiel |
|---|---|---|
| SF2000 (SolidFlex 2000) | Ja | PV |
| SF3000 Hybrid Pro (SolidFlex 3000 Hybrid Pro) | Ja | PV |
| SF3000 AC (ook SF3000 Hybrid AC genoemd) | Nee | AC |
| PF2000 (PowerFlex 2000) | Ja | PV |
| SF1200 (SolidFlex 1200) | Ja | PV |
| SF2000 ECO | Nee | AC |
| PF2000 ECO | Nee | AC |

Alle zeven profielen zijn **configureerbaar in de kaart**, maar daarmee is de koppeling met de echte apparaten nog niet getest. De officiële HA-integratie vermeldt SF1200, SF2000/PF2000 en SF3000/PF3000 als ondersteunde apparaatfamilies; controleer de exacte varianten, firmware, entiteitsnamen en beschikbare sensoren op het echte apparaat. De documentatie van de fabrikant vermeldt AC/ECO als varianten zonder directe PV-ingang. De kaart verbergt de MPPT-velden voor deze profielen en de zonne-energieweergave bij een installatie met uitsluitend AC/ECO. Bij gemengde installaties tellen alleen PV-modellen mee voor directe PV-waarden. Een externe balkon- of dakinstallatie met zonnepanelen wordt niet automatisch meegenomen. Vier MPPT-ingangen zijn slechts een aanpasbare beginconfiguratie voor bekende PV-profielen; controleer de werkelijk aanwezige ingangen. Het aantal accu's en de capaciteiten worden niet afgeleid uit het model.

Bronnen: [Home Assistant – Indevolt](https://www.home-assistant.io/integrations/indevolt/) · [Indevolt-productmodellen](https://docs.indevolt.com/de/docs/hardware/overview/product-models/) · [Indevolt-snelstart](https://docs.indevolt.com/de/docs/hardware/quick-start/) · [PG3000-firmware](https://docs.indevolt.com/de/docs/hardware/firmware/pg3000series/).

## Uitproberen zonder apparaat

Download het [demobestand](vorschau.html) en open het in een browser. Het HTML-bestand bevat de installeerbare kaart en gesimuleerde meetwaarden. Alle zeven apparaten en gemengde installaties kunnen worden geselecteerd. De getoonde capaciteiten en meetwaarden zijn fictief en geen specificaties van de fabrikant. Fotokeuze en configuratie blijven in de actieve voorvertoning beschikbaar; bij herladen of wisselen van installatie wordt de demo gereset. Gebruik de voorvertoning niet als HA-bronbestand.

## Handmatige installatie in Home Assistant

1. Integreer Indevolt in Home Assistant: sluit het apparaat en HA aan op hetzelfde lokale netwerk; activeer de lokale HTTP-API volgens de officiële handleiding. Voeg de bestaande integratie in HA toe onder Instellingen > Apparaten en diensten. De kaart vervangt deze integratie niet.
2. Pak het ZIP-bestand uit en kopieer `indevolt-energy-community-flex.js` naar `/config/www/`. Voeg in HA onder Instellingen > Dashboards > Bronnen (mogelijk is de geavanceerde modus nodig) `/local/indevolt-energy-community-flex.js` toe als JavaScript-module. Herlaad de HA-interface.
3. Bewerk je dashboard en selecteer de aangepaste kaart `Indevolt Energy 1.0 Beta – Community Flex`, of kopieer [beispiel-ein-geraet.yaml](beispiel-ein-geraet.yaml) of [kartenkonfiguration.yaml](kartenkonfiguration.yaml) naar een handmatige kaart. YAML-type: `custom:indevolt-energy-community-flex`.
4. Voeg apparaten toe in de kaarteditor, kies het model en koppel de entiteiten volgens hun werkelijke eenheid en betekenis. Voeg zo nodig extra accupakketten toe.

## Installatie via Home Assistant Marketplace (vanaf 2026.11)

Marketplace is ingebouwd in Home Assistant en vervangt HACS sinds versie 2026.11. Dit project staat nog niet in de catalogus, dus een gekoppeld GitHub-account is vereist. Bevestig de koppeling op GitHub met de apparaatcode; voer je GitHub-wachtwoord niet in HA in. Voor handmatige installatie via de [release](https://github.com/Halo1344/indevolt-energy-community-flex/releases) is geen GitHub-account nodig.

1. Open als beheerder **Instellingen > Marketplace** in Home Assistant.
2. Kies rechtsboven **Toevoegen via link** (Add from link). Als GitHub-koppeling wordt gevraagd, bevestig dan de weergegeven code op GitHub en keer terug naar HA.
3. Voer `https://github.com/Halo1344/indevolt-energy-community-flex` in en voeg de repository toe. Selecteer **Dashboard** als om het inhoudstype wordt gevraagd.
4. Open **Indevolt Energy 1.0 Beta – Community Flex** en installeer de kaart. Controleer de weergegeven versie. Kies indien nodig **Andere versie installeren** (Install another version) in het menu met drie punten en selecteer `v1.0.0-beta.10` indien beschikbaar. Is de bèta niet selecteerbaar, gebruik dan de handmatige installatie hierboven.
5. Herlaad de HA-interface. De bron wordt normaal automatisch geregistreerd; als je bronnen in YAML beheert, voeg dan de bron toe die in het installatievenster wordt getoond. Voeg de kaart toe aan het dashboard en configureer deze zoals hierboven beschreven.

Voor toekomstige voorlopige versies: open het Marketplace-apparaat van deze repository onder Instellingen > Apparaten en diensten > Marketplace, activeer de standaard uitgeschakelde entiteit **Pre-release** en zet de schakelaar aan.

**Bèta: niet opgenomen in de standaardcatalogus. Marketplace-installatie en de update naar bèta 2 zijn in een echte HA-installatie getest.** Fictieve demowaarden worden niet naar HA overgezet. Het technische metadatabestand behoudt de naam `hacs.json`.

Officiële handleiding: [Home Assistant – Marketplace](https://www.home-assistant.io/integrations/marketplace/).

## Installatieassistent voor beginners (bèta 7)

1. Voeg de kaart toe aan het dashboard en kies bovenaan de editor **Einrichtungsassistent starten** (assistent starten).
2. Selecteer de gevonden Indevolt-opslagapparaten. Controleer het model en het teken van het batterijvermogen.
3. Kies optioneel een reeds geïntegreerde slimme meter: Shelly, Indevolt Smartmeter, Ecotracker of Solarman IR-meterlezer. Controleer het teken van het netvermogen. Vanaf bèta 11 kan onder **Phasenquelle (optional)** (fasebron) optioneel een tweede HA-apparaat voor L1–L3 met een eigen teken worden gekozen.
4. Kies **Sensoren vorschlagen** (sensoren voorstellen). De assistent stelt entiteiten per HA-apparaat voor, inclusief beschikbare MPPT-ingangen en accupacks, wanneer namen en eenheden eenduidig overeenkomen.
5. Lees de meldingen en open elk apparaat om de koppelingen te controleren. Ontbrekende of dubbelzinnige sensoren blijven leeg. Is de hoofdbatterij-laadstand uitgeschakeld, activeer deze in de Indevolt-integratie (zie hieronder) en zoek opnieuw.
6. Kies **Zuordnung übernehmen** (koppelingen toepassen). Voeg eventueel foto's en andere sensoren toe in de expertmodus en kies vervolgens **Speichern** (opslaan).

Bestaande koppelingen, foto's en opties blijven behouden; alleen lege velden van herkende bestaande apparaten worden ingevuld. Kan een apparaat niet aan een bestaande configuratie worden gekoppeld, dan wordt het als nieuw apparaat voorgesteld. Controleer op duplicaten vóór het opslaan. Bij conflicterende meterkoppelingen is de expertmodus nodig. De assistent installeert geen integraties en activeert geen entiteiten. Voor het volledige apparaat- en entiteitenregister zijn mogelijk beheerdersrechten nodig. Onbekende namen, andere talen en apparaten kunnen handmatig worden gekoppeld. De demo gebruikt een gesimuleerd register. Bèta 7 is lokaal met gesimuleerde registers getest; de praktijktest volgt.

## Sensorkoppeling

Interne YAML-sleutels zijn geen HA-entiteits-ID's. Selecteer de echte ID's handmatig in de lokale HA-editor. Er zijn geen privégegevens of verzonnen productie-entiteits-ID's opgenomen.

| Kaartveld | Geschikte HA-sensor (indicatief) | Eenheid |
|---|---|---|
| `electric_level` | Laadtoestand (SOC) van de accu, totale opslag per apparaat | % |
| `total_kwh` | Totale apparaatcapaciteit inclusief aangesloten pakketten | kWh |
| `available_kwh` | Resterende ontlaadbare capaciteit, als er een geschikte meetsensor is | kWh |
| `discharge_limit` | Ontlaadgrens (automatisch bij eenduidige standaard-ID of handmatig koppelen) | % |
| `battery_power` | Accuvermogen met positief/negatief teken | W |
| `battery_state` | Laad-/ontlaadstatus van de accu (automatisch of handmatig gekoppeld) | Tekststatus |
| `output_pack_power` / `pack_input_power` | Afzonderlijk laad-/ontlaadvermogen, indien beschikbaar; krijgt voorrang boven sensor met teken | W, positief |
| `output_home_power` | Totaal AC-uitgangsvermogen | W, positief |
| `ac_input_power` | Totaal AC-ingangsvermogen | W, positief |
| `pv_inputs[].power` | DC-ingangsvermogen per MPPT | W |
| `solar_input_power` | Totaal DC-ingangsvermogen, of volledige som van geconfigureerde PV-ingangen | W |
| `daily_production` / `aggr_solar` | Dagproductie / cumulatieve productie (directe PV, indien van toepassing) | kWh |
| `aggr_charge` / `aggr_discharge` | Cumulatieve laad-/ontlaadenergie van de accu | kWh |
| `aggr_ac_input` / `aggr_output_home` | Cumulatieve AC-ingangs-/uitgangsenergie | kWh |
| `grid_voltage` / `grid_frequency` | Netspanning/netfrequentie | V / Hz |
| `remaining_time` | Resterende laad-/ontlaadtijd | min |
| `hyper_tmp` | Geschikte apparaattemperatuur (bijv. transformator) | °C |
| `packs[].entities` | Sensoren van hoofd- of uitbreidingsaccu: SOC, temperatuur, cycli, spanning, stroom, MOS-temperatuur, optionele verwarming | Zoals in de editor aangegeven |
| `netz_leistung` | Slimme-metervermogen bij de netaansluiting (afname positief, teruglevering negatief) | W |
| `house_power` | Bestaande afzonderlijke sensor voor huishoudelijk verbruik | W |
| `eco_netzbezug` / `eco_einspeisung` | Cumulatieve meters voor afname/teruglevering aan het net | Wh/kWh/MWh |

**Tekenconventie:** kies per apparaat in de kaarteditor positief = laden (standaardaanname) of positief = ontladen. Vergelijk dit vóór productiegebruik met een werkelijke laad-/ontlaadsituatie. Ontbrekende sensoren worden als ‘—’ weergegeven. De kaart genereert geen meetwaarden. Optionele waarden die niet door de integratie worden geleverd, blijven leeg, behalve de als schatting aangeduide ontlaadbare capaciteit en het berekende huisverbruik; geschikte helpers of aanvullende sensoren kunnen later worden toegevoegd. Afhankelijk van de sensor kan het apparaatvermogen ook noodstroom- of bypassstromen omvatten; netvermogen vereist een meting bij de netaansluiting; de berekening van het huisverbruik vereist volledige en passende AC-metingen. De totale SOC van meerdere apparaten wordt capaciteitsgewogen berekend, uitsluitend bij volledige sensorkoppeling.

**Ontlaadweergave (Beta 9):** de laad-/ontlaadstatus wordt per apparaat gelezen (eenduidige standaard-ID van Indevolt of handmatig gekoppeld bij apparaatentiteiten; niet de energiemodus). Gemelde stand-by met bevestigde 0 W voor AC-ingang, AC-uitgang en PV toont stand-by en 0 W actieve laad-/ontlaadactiviteit. Zonder herkende status betekent 0 W AC-uitgang alleen « Ohne AC-Abgabe », niet noodzakelijk stand-by; ontlading met AC-afgifte wordt als 0 W weergegeven. Tegenstrijdige AC/PV-waarden verhinderen een stand-by-override. Afwijkende accumeetwaarden blijven afzonderlijk zichtbaar voor diagnose, ook 31 of 17 W. Geen algemene wattdrempel; HA-meetwaarden en tekenkeuze blijven ongewijzigd. Onbekende statussen worden niet als stand-by geïnterpreteerd.

Sinds bèta 10 staan deze technische toelichtingen in de installatiehandleiding in plaats van permanent onder de live energiestroom. Afwijkende accumetingen blijven daar zo nodig zichtbaar als diagnose.

### Laadniveau van de hoofdaccu activeren

1. Open **Instellingen > Apparaten en diensten > Indevolt > apparaat**.
2. Toon verborgen/uitgeschakelde entiteiten en open het laadniveau van de hoofdaccu (Main battery SOC, Duits: Haupt-Ladestand). Schakel in de instellingen zo nodig **Ingeschakeld** en **Zichtbaar** in, sla op en wacht op een geldige waarde.
3. Kopieer de entiteits-ID. Vul deze in de kaarteditor in onder **Apparaat > Accupacks > Hoofdaccu > Laadniveau (%)**. Laat de totale SOC van het apparaat ongewijzigd en koppel extra accu's afzonderlijk.

Voorbeeld van een Duitse installatie: `sensor.indevolt_cms_sf2000_haupt_ladestand`. De werkelijke entiteits-ID en naam kunnen per installatie en taal verschillen.

### Resterende ontlaadbare capaciteit (vanaf bèta 3)

Een geldige meting `available_kwh` heeft voorrang. Anders wordt per apparaat geschat: **capaciteit × max(0, totale SOC van het apparaat − ontlaadgrens) / 100**. Voorbeeld: 5,60 kWh × (99 − 10) / 100 = 4,98 kWh. Een geldige totale capaciteit, SOC en actuele ontlaadgrens (procent) zijn vereist. De grens wordt automatisch herkend bij eenduidige Duitse/Engelse standaard-ID's van Indevolt met hetzelfde apparaatvoorvoegsel. Koppel bij afwijkende, hernoemde of dubbelzinnige ID's de entiteit handmatig onder **Apparaatentiteiten > Ontlaadgrens (%)**. Er wordt geen standaardwaarde aangenomen. Bij ontbrekende waarden verschijnt ‘—’. Meerdere apparaten worden alleen bij volledige waarden opgeteld; een geldige managermeting heeft voorrang voor het totaal. ‘Entladbar (geschätzt)’ betekent geschat ontlaadbaar. Nominale capaciteit, afronding, veroudering, temperatuur en verliezen kunnen de bruikbare energie beïnvloeden. De kaart wijzigt geen apparaatinstellingen.

### Keuze van de slimme meter (vanaf bèta 4)

1. Integreer de meter eerst in Home Assistant. De kaart maakt geen directe verbinding met apparaten.
2. Open **Smart Meter / Zählerauswahl** (meterkeuze) in de kaarteditor en kies **Shelly**, **Indevolt Smartmeter**, **Ecotracker** of **Solarman IR Zählerleser** (IR-meterlezer). Eén hoofdmeter levert netvermogen en beide energietellers. Vanaf bèta 11 kan een tweede profiel optioneel alleen fasewaarden leveren. Bestaande koppelingen blijven behouden onder ‘Bisherige Zuordnung (manuell)’ (vorige handmatige koppeling). Via een knop kunnen ze naar lege velden van een nieuw profiel worden gekopieerd.
3. Koppel het totale netvermogen met teken (W/kW) op de netaansluiting en controleer de richting aan de hand van werkelijke afname en teruglevering. Zonder gekoppelde totaalsensor kan de volledige som van drie verschillende fasesensoren worden gebruikt. Fasen zijn optioneel; laat ze leeg bij een IR-lezer zonder fasesensoren. Geen terugval op een ander profiel.
4. Koppel voor statistieken afzonderlijke cumulatieve totale afname- en terugleveringstellers in Wh/kWh/MWh. Als alleen energietellers per fase beschikbaar zijn, gebruik zo nodig geschikte HA-helpers en controleer of ze de facturatiemeting correct weergeven. Een afzonderlijke huisverbruikssensor onder **Manager und Hausverbrauch** is optioneel.

Elk profiel bewaart zijn eigen entiteiten en levert het gekozen netvermogen aan de live energiestroom en de metermonitor. Ontbrekende waarden of ongeschikte eenheden leiden niet tot verzonnen metingen. Entiteits-ID’s verschillen per installatie. Shelly Pro 3EM is in bèta 4 in echt Home Assistant getest op netafname, drie fasen en dagstatistieken. Terugleverrichting en de drie andere meterprofielen moeten nog met echte apparaten worden getest.

### Twee meters combineren (vanaf bèta 11)

Voorbeeld: **Ecotracker + Shelly Pro 3EM** op dezelfde netaansluiting (geen dubbele energietelling).

1. Kies in de kaarteditor onder **Smart Meter / Zählerauswahl → Zählertyp (Hauptzähler)** (hoofdmeter) Ecotracker. Koppel het totale netvermogen en cumulatieve tellers **1.8.0 (netafname)** en **2.8.0 (teruglevering)**. De hoofdmeter levert live-energiestroom, huisvermogensbalans, statistieken en stroomkosten.
2. Kies onder **Phasenquelle (optional)** (fasebron) Shelly. Koppel L1, L2 en L3 (W/kW). Zijn de fasen al ingesteld in het opgeslagen Shelly-meterprofiel, kies dan **Phasen des gespeicherten Zählerprofils in leere Felder übernehmen** (fasen uit het opgeslagen profiel naar lege velden kopiëren). Optionele weergavenaam: ‘Shelly Pro 3EM’. Controleer het teken van de tweede meter afzonderlijk.
3. Of kies in de configuratieassistent Ecotracker voor netvermogen en energietellers en Shelly als fasebron. Controleer de voorstellen vóór overname en sla daarna op.

De fasebron levert alleen de drie fasewaarden en wordt in de monitor vermeld. De energietellers daarvan worden niet gebruikt. Ontbrekende of niet-beschikbare hoofdmetingen worden nooit vervangen door de fasen van de tweede meter. Kleine verschillen tussen het totale netvermogen en de som van de fasen kunnen ontstaan door metingen of verschillende actualisatietijden. Dag-/maand-/jaar-/meerjarentotalen vereisen HA-langetermijnstatistieken van de hoofdmeter; lopende intervallen kunnen ontbreken. Kies bij één meter **Hauptzähler verwenden (Standard)** (hoofdmeter gebruiken, standaard) of schakel fasen uit. Bestaande configuraties blijven hetzelfde werken. Demovoorbeeld ‘SF3000 Hybrid Pro · Ecotracker + Shelly’. Combinatie lokaal getest met gesimuleerde gegevens; praktijktest volgt.

### Huisverbruik in de live energiestroom (vanaf bèta 5)

Een geldige afzonderlijke huisverbruikssensor heeft voorrang. Anders wordt het totale huisverbruik berekend uit het netvermogen met teken plus alle AC-uitgangsvermogens minus alle AC-ingangsvermogens van de geconfigureerde apparaten. Voorbeeld: 132 W netafname en 0 W AC-invoer/-uitvoer geven 132 W huisverbruik. PV- en accuvermogen worden niet opnieuw opgeteld. De aanduiding “Gesamt · berechnet” betekent totaal berekend, ook in de individuele apparaatweergave. Bij ontbrekende of ongeldige waarden of een negatieve balans verschijnt “—”. De berekening vereist passende AC-meetpunten en alle energiebronnen en opslagsystemen moeten worden meegenomen. Andere actieve, niet gemeten bronnen/opslagsystemen of afwijkende noodstroom-/bypass-meetpunten kunnen de uitkomst vertekenen. Koppel dan een passende huisverbruikssensor of schakel de automatische berekening uit onder **Manager und Hausverbrauch**.

## Statistieken en foto's

- Statistieken voor zonne-energie (alleen PV-profielen), laden, ontladen, AC-afname en AC-uitgang. Dag/week/maand/jaar, totaal en per apparaat. Vereist cumulatieve energiemeters in Wh/kWh/MWh met langetermijnstatistieken. Voor zonne-energie krijgt de totaalmeter voorrang, anders worden alle gekoppelde PV-kanaalmeters gebruikt. Ontbrekende of onvolledige intervallen blijven leeg; periodetotalen kunnen onvolledig zijn. Geen PV-statistieken voor installaties met uitsluitend AC/ECO.
- Optionele slimme-meterweergave met netafname, teruglevering, fasen (indien beschikbaar) en kosten exclusief vaste kosten. Niet verwarren met de AC-ingang van een afzonderlijk opslagapparaat.
- Kies in de editor onder **Eigene Hintergrundbilder** (eigen achtergrondafbeeldingen) twee optionele foto's voor zonne-energie en energiestroom, of gebruik `/local/datei.jpg`. Afbeeldingen worden lokaal verkleind (max. 1200 px, invoer max. 20 MB, 600.000 tekens na verwerking). Ingesloten afbeeldingen maken deel uit van de kaartconfiguratie; wie deze deelt, deelt ook de foto. Geen externe afbeeldingsdiensten. Neutrale standaardachtergrond. Vanaf bèta 6 behouden eigen zonne-energiefoto’s hun oorspronkelijke helderheid, ook ’s nachts.
- Automatisch/telefoon/tablet/computer, afhankelijk van de beschikbare kaartbreedte. Voor desktop wordt een brede HA-paneelweergave aanbevolen. De lay-out overschrijft de HA-weergavebreedte niet.

## Tests

`node pruefen.mjs && node fotofunktion-test.mjs && node profile-test.mjs && node dom-update-test.mjs && node capacity-test.mjs && node meter-test.mjs && node wizard-test.mjs && node flow-test.mjs`

Tests: syntaxis, gelijkheid van demo- en kaartcode, Marketplace-metadata (`hacs.json`), fotoverwerking in een gesimuleerde browser, zeven apparaatprofielen, AC/ECO zonder MPPT, gemengde apparaten, tekenconventies, ontbrekende waarden, gerenderde weergaven, gesimuleerde statistieken, modelwijziging in de editor, restcapaciteit en voorrang voor metingen, meterprofielen en huisvermogensbalans, configuratieassistent, laad-/ontlaadovergangen en compacte weergave. Lokale Node-tests tot en met bèta 11, inclusief onafhankelijke meter-/faseprofielen, OBIS-koppeling, statistieken/kosten, afzonderlijke tekens, uitval en bescherming van bestaande koppelingen. Browser- en HA-praktijktest van de combinatie volgen. Bevestigde praktijktests en nog openstaande controles zijn hierboven beschreven; dit is geen validatie van alle apparaten of bedrijfstoestanden.

## Licentie

De afgeleide code valt net als het oorspronkelijke project onder de MIT-licentie (zie [LICENSE](LICENSE)). Indevolt en Home Assistant zijn handelsmerken van hun respectieve rechthebbenden. Geen officieel project van de fabrikant. Meld bugs zonder serienummers, inloggegevens, IP-adressen of privéfoto's.

## Problemen melden en bijdragen

Open een [GitHub-issue](https://github.com/Halo1344/indevolt-energy-community-flex/issues) en vermeld het apparaatprofiel, de HA- en kaartversie, de verwachte en werkelijke weergave en uitsluitend de noodzakelijke geanonimiseerde sensornamen met eenheid. Publiceer geen inloggegevens, IP-adressen of serienummers.
