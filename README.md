# Indevolt Energy 1.0 Beta – Community Flex

**Sprache / Language / Langue / Taal:** [Deutsch](README.md) · [English](README.en.md) · [Français](README.fr.md) · [Nederlands](README.nl.md)

Inoffizielle, eigenständige Lovelace-Karte für Home Assistant. Abgeleitet aus der Zendure Energy Community Flex Karte, aber mit eigenem Kartentyp und eigenen Geräteprofilen. Das bestehende Zendure-Dashboard bleibt unverändert. Keine Steuerbefehle an Geräte, ausschließlich Anzeige vorhandener HA-Entitäten.

**Aktueller Entwicklungsstand: [1.0.0 Beta 11](https://github.com/Halo1344/indevolt-energy-community-flex/releases/tag/v1.0.0-beta.11).**

## Was ist neu? Beta 1 bis Beta 11

- **Beta 1:** Eigenständige Karte mit sieben Geräteprofilen, Energiefluss, Speicher, Statistik und eigenen Fotos.
- **Beta 2:** Scrollposition bei Live-Updates stabilisiert. Installation, Scrollen sowie Haupt- und Zusatzakku am SF3000 Hybrid Pro auf dem iPhone erprobt.
- **Beta 3:** Automatische Schätzung der entladbaren Restkapazität anhand der Entladegrenze; Anzeige in der Praxis geprüft. Anleitung zur Aktivierung des Haupt-Ladestands ergänzt.
- **Beta 4:** Zählerauswahl für Shelly, Indevolt Smartmeter, Ecotracker und Solarman IR. Shelly Pro 3EM mit Netzbezug, drei Phasen und Tagesstatistik in der Praxis erprobt.
- **Beta 5:** Automatische Hausverbrauchsberechnung aus der AC-Leistungsbilanz, mit Vorrang eines vorhandenen gültigen Messsensors. In späteren Praxistests bei Netzbezug und aktiver AC-Abgabe angezeigt und anhand der angezeigten Werte geprüft.
- **Beta 6:** Eigene Solar-Hintergrundbilder ohne zusätzlichen Dunkelfilter; Darstellung am iPhone geprüft.
- **Beta 7:** Optionaler Einrichtungsassistent für Einsteiger mit gerätebezogenen Sensorvorschlägen; lokal mit simuliertem Geräteregister getestet.
- **Beta 8:** Akku- und AC-Leistung getrennt; Entladeanimation stoppt bei bestätigten 0 W AC-Ausgang. Im Gerätetest wurden weiterhin vorübergehende Akkurestwerte beobachtet.
- **Beta 9:** Betriebszustand je Speicher berücksichtigt; aktive Entladeanzeige bei 0 W AC-Ausgang auf 0 W, abweichende Akkumesswerte bleiben als Diagnose sichtbar. Verhalten nach Entladestopp am SF3000 Hybrid Pro erprobt.
- **Beta 10:** Kompakter Live-Energiefluss ohne dauerhaften Erklärungstext. Technische Hinweise bleiben in der Anleitung; Darstellung und Standby-Anzeige auf dem iPhone geprüft.
- **Beta 11:** Optionale unabhängige Phasenquelle (z. B. Ecotracker für Netzleistung und Bezugs-/Einspeisezähler, Shelly Pro 3EM für L1–L3). Getrennte Vorzeichen, Quellenbezeichnung und Einrichtungsassistent; lokal mit simulierten Messwerten getestet.

Die Praxistests betreffen eine konkrete Installation mit SF3000 Hybrid Pro, Haupt- und Zusatzakku sowie Shelly Pro 3EM. Weitere Geräteprofile, Zählertypen, Einspeisung am Smart Meter und der Einrichtungsassistent benötigen noch Praxistests. Die berechneten Werte wurden nicht unabhängig vermessen. Die kombinierte Zählerauswahl aus Beta 11 ist noch nicht in einer realen HA-Installation geprüft.

Alle Änderungen im [CHANGELOG](CHANGELOG.md) und unter [Releases](https://github.com/Halo1344/indevolt-energy-community-flex/releases).

## Unterstützte Konfigurationsprofile

| Modell | Direkte MPPT-/PV-Eingänge | Profil |
|---|---|---|
| SF2000 (SolidFlex 2000) | ja | PV |
| SF3000 Hybrid Pro (SolidFlex 3000 Hybrid Pro) | ja | PV |
| SF3000 AC (auch als SF3000 Hybrid AC bezeichnet) | nein | AC |
| PF2000 (PowerFlex 2000) | ja | PV |
| SF1200 (SolidFlex 1200) | ja | PV |
| SF2000 ECO | nein | AC |
| PF2000 ECO | nein | AC |

Die sieben Profile sind **in der Karte konfigurierbar**, keine Aussage über erfolgreich geprüfte Geräteanbindung. Die offizielle HA-Integration führt SF1200, SF2000/PF2000 und SF3000/PF3000 als unterstützte Gerätefamilien; genaue Varianten, Firmware, Entitätsnamen und verfügbare Sensoren sind am echten Gerät zu prüfen. Dokumentation des Herstellers führt AC/ECO als Varianten ohne direkten PV-Eingang. Die Karte blendet MPPT-Felder für diese Profile aus. Bei ausschließlich AC/ECO wird die Solaransicht ausgeblendet. In gemischten Anlagen zählen nur PV-Modelle zu den direkten PV-Werten. Ein externes Balkonkraftwerk oder eine Dach-PV-Anlage wird dadurch nicht automatisch erfasst. Vier MPPT-Einträge sind nur eine editierbare Startkonfiguration für bekannte PV-Profile; beachte die tatsächlich vorhandenen Eingänge. Akkuanzahl und Kapazitäten werden nicht aus dem Modell geraten.

Quellen: [Home Assistant – Indevolt](https://www.home-assistant.io/integrations/indevolt/) · [Indevolt Produktmodelle](https://docs.indevolt.com/de/docs/hardware/overview/product-models/) · [Indevolt Schnellstart](https://docs.indevolt.com/de/docs/hardware/quick-start/) · [PG3000-Firmware](https://docs.indevolt.com/de/docs/hardware/firmware/pg3000series/).

## Ohne Gerät ausprobieren

[Demo-Datei](vorschau.html) herunterladen und im Browser öffnen. Die HTML-Datei enthält die installierbare Karte und simulierte Messwerte. Alle sieben Geräte sowie gemischte Anlagen sind auswählbar. Angezeigte Kapazitäten und Messwerte sind rein fiktiv, keine technischen Herstellerangaben. Fotoauswahl und Konfiguration bleiben in der laufenden Vorschau; ein Neuladen oder Wechsel der Anlage setzt die Demo zurück. Die Vorschau-Datei ist nicht als HA-Ressource vorgesehen.

## Manuelle Installation in Home Assistant

1. Indevolt in Home Assistant integrieren: Gerät und HA im selben lokalen Netzwerk; die lokale HTTP-API gemäß der offiziellen Anleitung aktivieren. Vorhandene Integration in HA unter Einstellungen > Geräte & Dienste hinzufügen. Die Karte ersetzt diese Integration nicht.
2. ZIP entpacken und `indevolt-energy-community-flex.js` in `/config/www/` kopieren. In HA unter Einstellungen > Dashboards > Ressourcen (erweiterter Modus ggf. nötig) `/local/indevolt-energy-community-flex.js` als JavaScript-Modul hinzufügen. HA-Oberfläche neu laden.
3. Dashboard bearbeiten und Benutzerspezifische Karte `Indevolt Energy 1.0 Beta – Community Flex` auswählen oder `beispiel-ein-geraet.yaml` bzw. `kartenkonfiguration.yaml` in eine manuelle Karte kopieren. YAML-Typ: `custom:indevolt-energy-community-flex`.
4. Im Karteneditor Geräte hinzufügen, Modell wählen, Entitäten gemäß ihrer tatsächlichen Einheit und Bedeutung zuordnen. Weitere Akkupacks ergänzen.

## Installation über den Home Assistant Marketplace (ab 2026.11)

Der Marketplace ist in Home Assistant integriert und ersetzt HACS seit Version 2026.11. Für dieses noch nicht im Katalog gelistete Projekt muss ein GitHub-Konto verbunden sein. Die Verbindung erfolgt über den Gerätecode auf GitHub, nicht durch Eingabe deines GitHub-Passworts in HA. Die manuelle Installation über das [Release](https://github.com/Halo1344/indevolt-energy-community-flex/releases) benötigt hingegen kein GitHub-Konto.

1. Als Administrator in Home Assistant **Einstellungen > Marketplace** öffnen.
2. Oben rechts **Über Link hinzufügen** (Add from link) wählen. Falls nötig, der Aufforderung zur GitHub-Verbindung folgen: den angezeigten Code auf GitHub bestätigen und zu HA zurückkehren.
3. `https://github.com/Halo1344/indevolt-energy-community-flex` eingeben und hinzufügen. Falls nach dem Typ gefragt wird, **Dashboard** wählen.
4. Den Eintrag **Indevolt Energy 1.0 Beta – Community Flex** öffnen und installieren. Die angezeigte Version überprüfen. Falls nötig, im Drei-Punkte-Menü **Andere Version installieren** (Install another version) wählen und `v1.0.0-beta.10` auswählen, sofern verfügbar. Ist die Beta nicht auswählbar, die obige manuelle Installation nutzen.
5. Die HA-Oberfläche neu laden. Die Ressource wird normalerweise automatisch registriert; bei YAML-Ressourcenverwaltung die im Installationsdialog angezeigte Ressource eintragen. Im Dashboard die Karte hinzufügen und wie oben beschrieben konfigurieren.

Für künftige Vorabversionen unter Einstellungen > Geräte & Dienste > Marketplace beim Repository die standardmäßig deaktivierte Entität **Pre-release** aktivieren und einschalten.

**Beta: nicht im Standardkatalog. Die Marketplace-Installation und das Update auf Beta 2 wurden in einer echten HA-Installation erprobt.** Fiktive Demo-Messwerte werden nicht auf HA übertragen. Die technische Metadatendatei `hacs.json` behält ihren Namen.

Offizielle Anleitung: [Home Assistant – Marketplace](https://www.home-assistant.io/integrations/marketplace/).

## Einrichtungsassistent für Einsteiger (Beta 7)

1. Die Karte im Dashboard hinzufügen und oben im Karteneditor **Einrichtungsassistent starten** wählen.
2. Erkannte Indevolt-Speicher auswählen. Gerätemodell und Vorzeichen der Akkuleistung überprüfen.
3. Optional einen bereits integrierten Smart Meter wählen: Shelly, Indevolt Smartmeter, Ecotracker oder Solarman IR Zählerleser. Vorzeichen der Netzleistung prüfen. Seit Beta 11 kann unter **Phasenquelle (optional)** zusätzlich ein zweites HA-Gerät für L1–L3 mit eigenem Vorzeichen gewählt werden.
4. **Sensoren vorschlagen** antippen. Der Assistent sucht passende Entitäten je HA-Gerät, einschließlich vorhandener MPPT-Eingänge und Akkupacks. Eindeutige Namen und passende Einheiten sind Voraussetzung; fremde Geräte werden nicht vermischt.
5. Hinweise lesen, Geräte aufklappen und die Zuordnungen kontrollieren. Fehlende oder mehrdeutige Sensoren bleiben leer. Falls der Haupt-Ladestand deaktiviert ist, diesen in der Indevolt-Integration aktivieren (siehe unten) und erneut suchen.
6. **Zuordnung übernehmen** wählen. Optional Fotos und weitere Sensoren im Expertenmodus ergänzen. Anschließend die Karte mit **Speichern** sichern.

Bestehende Zuordnungen, Fotos und Optionen bleiben erhalten; bei passenden vorhandenen Geräten werden nur leere Felder ergänzt. Ist ein Gerät nicht eindeutig einer vorhandenen Konfiguration zuzuordnen, wird es als neues Gerät vorgeschlagen. Vor dem Speichern auf Duplikate prüfen. Bei einem Konflikt mit einer bestehenden Zählerzuordnung bleibt der Expertenmodus verfügbar. Der Assistent installiert keine Integration und aktiviert keine Entitäten. Für die vollständige Geräte-/Entitätsliste ggf. als Administrator anmelden. Unbekannte Namen, andere Sprachen oder nicht integrierte Geräte können weiterhin manuell zugeordnet werden. Die Vorschau enthält eine simulierte Geräteliste. Beta 7 ist lokal mit simulierten Registern getestet; der Praxistest steht aus.

## Sensorzuordnung

Interne YAML-Schlüssel sind keine HA-Entitäts-IDs. Echte IDs werden im lokalen HA-Editor manuell ausgewählt. Es sind keine privaten Daten und keine erfundenen produktiven Entitäts-IDs hinterlegt.

| Kartenfeld | Geeigneter HA-Sensor (sinngemäß) | Einheit |
|---|---|---|
| `electric_level` | Battery SOC (Gesamtspeicher je Gerät) | % |
| `total_kwh` | Gesamtkapazität des Geräts inkl. angeschlossener Packs | kWh |
| `available_kwh` | Entladbare Restkapazität, falls passender Messsensor vorhanden | kWh |
| `discharge_limit` | Entladegrenze (automatisch bei eindeutiger Standard-ID oder manuell zuordnen) | % |
| `battery_power` | Vorzeichenbehaftete Battery Power | W |
| `battery_state` | Lade-/Entladezustand der Batterie (automatische Erkennung oder manuelle Zuordnung) | Textstatus |
| `output_pack_power` / `pack_input_power` | Separate Lade-/Entladeleistung, falls vorhanden; hat Vorrang vor vorzeichenbehaftetem Sensor | W, positiv |
| `output_home_power` | Total AC output power | W, positiv |
| `ac_input_power` | Total AC input power | W, positiv |
| `pv_inputs[].power` | DC input power je MPPT | W |
| `solar_input_power` | Gesamt-DC-Eingangsleistung, alternativ vollständige Summe der konfigurierten PV-Eingänge | W |
| `daily_production` / `aggr_solar` | Daily production / cumulative production (direkte PV, nur sofern passend) | kWh |
| `aggr_charge` / `aggr_discharge` | Kumulative Akku-Lade-/Entladeenergie | kWh |
| `aggr_ac_input` / `aggr_output_home` | Kumulative AC-Eingangs-/Ausgangsenergie | kWh |
| `grid_voltage` / `grid_frequency` | Grid voltage / frequency | V / Hz |
| `remaining_time` | Restlade-/Entladezeit | min |
| `hyper_tmp` | Geeignete Gerätetemperatur (z.B. Transformator) | °C |
| `packs[].entities` | Sensoren des jeweiligen Haupt- oder Zusatzakkus: SOC, Temperatur, Zyklen, Spannung, Strom, MOS-Temperatur, optionale Heizung | wie im Editor angegeben |
| `netz_leistung` | Smart-Meter-Netzleistung am Netzanschluss (Bezug positiv, Export negativ) | W |
| `house_power` | Separater bereits vorhandener Hausverbrauchssensor | W |
| `eco_netzbezug` / `eco_einspeisung` | Kumulative Netzbezugs-/Einspeisezähler | Wh/kWh/MWh |

**Vorzeichen:** der Karteneditor lässt pro Gerät `Positiv = Laden` (Standardannahme) bzw. `Positiv = Entladen` wählen. Vor produktiver Nutzung gegen reale Lade-/Entladesituation abgleichen. Fehlende Sensoren bleiben als „—“ sichtbar. Die Karte erzeugt keine Messwerte. Optionale Werte, die die Integration nicht liefert, bleiben leer, außer der gekennzeichneten Schätzung der entladbaren Restkapazität und der berechneten Hausleistung; passende Helfer oder zusätzliche Sensoren können später ergänzt werden. Geräteleistungen können je nach Sensor Notstrom-/Bypass-Flüsse einschließen; Netzleistung benötigt eine Messung am Netzanschluss; der berechnete Hausverbrauch setzt vollständige, passende AC-Messwerte voraus. Gesamt-SOC über mehrere Geräte wird kapazitätsgewichtet berechnet, nur bei vollständiger Zuordnung.

**Entladeanzeige (Beta 9):** Der Lade-/Entladezustand wird pro Gerät aus der passenden Sensor-Entität gelesen (eindeutige Indevolt-Standard-ID oder manuell unter Geräte-Entitäten → Lade-/Entladezustand; nicht Energie-Modus). Meldet sie Standby und melden AC-Eingang, AC-Ausgang und PV-Leistung jeweils 0 W, zeigt die aktive Lade-/Entladeanzeige 0 W und Standby. Ohne eindeutigen Status bedeutet 0 W AC-Ausgang nur „Ohne AC-Abgabe“, nicht zwingend Standby; die Entladeanzeige mit AC-Abgabe bleibt bei 0 W. Widersprechende AC-/PV-Werte verhindern eine Standby-Übersteuerung. Abweichende Akkumesswerte bleiben separat als Diagnose erhalten, auch bei 31 oder 17 W. Keine pauschale Watt-Schwelle, keine Änderung der HA-Messwerte oder Vorzeichenwahl. Unbekannte Statuswerte werden nicht als Standby interpretiert.

Seit Beta 10 stehen diese technischen Hinweise nur in der Installationsanleitung statt dauerhaft unter dem Live-Energiefluss. Abweichende Akkumesswerte bleiben bei Bedarf als Diagnose dort sichtbar.

### Hauptakku-Ladestand aktivieren

1. **Einstellungen > Geräte & Dienste > Indevolt > Gerät** öffnen.
2. In der Geräteliste ausgeblendete/deaktivierte Entitäten anzeigen und **Haupt-Ladestand** (Main battery SOC) öffnen. Über das Zahnrad bei Bedarf **Aktiviert** und **Sichtbar** einschalten. Speichern und warten, bis der Sensor einen gültigen Wert liefert.
3. Die Entitäts-ID kopieren. Im Karteneditor **Gerät > Akkupacks > Hauptakku > Ladezustand (%)** eintragen. Den Gesamt-SOC unter Geräte-Entitäten unverändert lassen. Zusatzakkus separat zuordnen.

Beispiel für eine deutsche Installation: `sensor.indevolt_cms_sf2000_haupt_ladestand`. Die tatsächliche ID kann abweichen; bei anderen Sprachversionen kann der Name anders lauten.

### Entladbare Restkapazität (ab Beta 3)

Ein gültiger Messsensor `available_kwh` hat Vorrang. Andernfalls schätzt die Karte je Gerät: **Kapazität × max(0, Gesamt-SOC − Entladegrenze) / 100**. Beispiel: 5,60 kWh × (99 − 10) / 100 = 4,98 kWh. Voraussetzung sind eine gültige Gesamtkapazität, der Geräte-SOC und die aktuelle Entladegrenze (Prozent). Bei eindeutigen deutschen/englischen Indevolt-Standard-Entitäts-IDs mit gleichem Gerätepräfix wird die Grenze automatisch erkannt; bei umbenannten, abweichenden oder mehrdeutigen IDs im Karteneditor unter **Geräte-Entitäten > Entladegrenze (%)** manuell zuordnen. Kein angenommener Standardwert. Fehlt ein benötigter Wert, bleibt die Anzeige „—“. Mehrere Geräte werden nur bei vollständigen Werten summiert; ein gültiger Manager-Messsensor hat beim Gesamtwert Vorrang. Berechnete Werte werden als „Entladbar (geschätzt)“ angezeigt: Nennkapazität, Rundung, Alterung, Temperatur und Verluste können die tatsächlich nutzbare Energie beeinflussen. Die Karte ändert keine Geräteeinstellungen.

### Smart Meter / Zählerauswahl (ab Beta 4)

1. Den gewünschten Zähler zuerst in Home Assistant integrieren. Die Karte kommuniziert nicht direkt mit den Geräten.
2. Im Karteneditor **Smart Meter / Zählerauswahl** öffnen und unter **Zählertyp** zwischen **Shelly**, **Indevolt Smartmeter**, **Ecotracker** und **Solarman IR Zählerleser** wählen. Ein Hauptzähler liefert die Netzleistung und beide Energiezähler. Seit Beta 11 kann zusätzlich ein zweites Profil nur für die Phasenanzeige gewählt werden. Die bisherigen Zuordnungen bleiben unter „Bisherige Zuordnung (manuell)“ erhalten. Über die Schaltfläche können sie bei Bedarf in leere Felder eines neuen Profils übernommen werden.
3. Die vorzeichenbehaftete Gesamt-Netzleistung am Netzanschluss (W/kW) zuordnen und das Vorzeichen anhand realer Netzbezug-/Einspeisewerte prüfen. Wenn kein Gesamtsensor zugeordnet ist, kann die vollständige Summe dreier unterschiedlicher Phasen verwendet werden. Phasen sind optional; für einen IR-Zähler ohne Phasensensoren bleiben sie leer. Kein Rückgriff auf Daten eines anderen Profils.
4. Für die Statistik separate kumulative Gesamtzähler für Bezug und Einspeisung in Wh/kWh/MWh zuordnen. Bietet die Integration nur Einzelphasen-Energiezähler, ggf. geeignete HA-Helfer für Gesamtzähler verwenden; prüfen, ob diese die Abrechnungsmessung korrekt repräsentieren. Ein separater Hausverbrauchssensor unter **Manager und Hausverbrauch** ist optional.

Die Profile speichern ihre Entitäten unabhängig und verwenden die ausgewählte Netzleistung im Live-Energiefluss und Energiemonitor. Bei fehlenden/falschen Einheiten oder nicht verfügbaren Messwerten keine erfundenen Daten. Geräte und Entitätsnamen sind installationsabhängig. Shelly Pro 3EM wurde in Beta 4 im realen Home Assistant mit Netzbezug, drei Phasen und Tagesstatistik geprüft. Die Einspeiserichtung und die drei anderen Zählerprofile müssen noch in realen Installationen geprüft werden.

### Zwei Zähler kombinieren (ab Beta 11)

Beispiel: **Ecotracker + Shelly Pro 3EM** am selben Netzanschluss (keine doppelte Energieerfassung).

1. Im Karteneditor unter **Smart Meter / Zählerauswahl → Zählertyp (Hauptzähler)** Ecotracker wählen. Gesamt-Netzleistung sowie die kumulativen Zähler **1.8.0 (Bezug)** und **2.8.0 (Einspeisung)** zuordnen. Das Hauptzähler-Profil bestimmt Live-Energiefluss, Hausverbrauchsbilanz, Statistik und Stromkosten.
2. Unter **Phasenquelle (optional)** Shelly wählen. Phase L1, L2, L3 (W/kW) zuordnen. Sind die Phasen bereits im gespeicherten Shelly-Zählerprofil hinterlegt, **Phasen des gespeicherten Zählerprofils in leere Felder übernehmen** wählen. Optional als Anzeigename „Shelly Pro 3EM“ eintragen. Das Vorzeichen dieses zweiten Messgeräts separat prüfen.
3. Alternativ im Einrichtungsassistenten Ecotracker unter Netzleistung und Energiezähler und Shelly unter Phasenquelle auswählen. Vorschläge vor Übernahme prüfen, anschließend speichern.

Die Phasenquelle liefert nur die drei Phasenwerte und wird im Energiemonitor benannt. Ihre Energiezähler werden nicht verwendet. Ausfall oder fehlende Gesamtleistung des Hauptzählers werden nicht mit den Phasen des zweiten Geräts überdeckt. Kleine Abweichungen zwischen Netzleistung und der Summe der Phasen können durch Messung oder unterschiedliche Aktualisierungszeitpunkte entstehen. Tages-/Monats-/Jahres-/Mehrjahreswerte benötigen HA-Langzeitstatistik der Hauptzähler-Entitäten; aktuelle Intervalle können fehlen. Bei nur einem Zähler **Hauptzähler verwenden (Standard)** auswählen oder Phasenanzeige deaktivieren. Bestehende Konfigurationen behalten ohne Änderung ihr bisheriges Verhalten. Demo-Beispiel „SF3000 Hybrid Pro · Ecotracker + Shelly“. Kombination bisher lokal simuliert, Praxistest steht aus.

### Hausverbrauch im Live-Energiefluss (ab Beta 5)

Ein gültiger separater Hausverbrauchssensor hat Vorrang. Ohne diesen berechnet die Karte den Gesamtverbrauch aus der vorzeichenbehafteten Netzleistung plus allen AC-Ausgangsleistungen minus allen AC-Eingangsleistungen der konfigurierten Speicher. Beispiel: 132 W Netzbezug und 0 W AC-Ein-/Ausgang ergeben 132 W Hausverbrauch. PV und Batterieleistung werden nicht zusätzlich addiert. Die Anzeige heißt „Gesamt · berechnet“ und zeigt auch in einer Einzelgeräteansicht das ganze Haus. Alle AC-Messwerte müssen verfügbar und plausibel sein; bei fehlenden Werten oder negativer Bilanz erscheint „—“. Die Berechnung setzt passende AC-Messpunkte und vollständig erfasste Stromquellen/Speicher voraus. Weitere aktive, nicht erfasste Erzeuger/Speicher oder abweichende Notstrom-/Bypass-Messpunkte können sie verfälschen. In diesem Fall einen geeigneten Hausverbrauchssensor zuordnen oder unter **Manager und Hausverbrauch** die automatische Berechnung deaktivieren.

## Statistik und Fotos

- Statistik für Solar (nur PV-Profile), Laden, Entladen, AC-Bezug, AC-Ausgang. Tag/Woche/Monat/Jahr, Gesamt und einzelne Geräte. Benötigt kumulative Energiezähler in Wh/kWh/MWh mit Langzeitstatistik. Für Solar wird der Gesamtzähler bevorzugt, sonst alle zugeordneten PV-Kanalzähler. Fehlende oder unvollständige Intervalle bleiben leer; Periodensummen können unvollständig sein. Keine PV-Statistik für reine AC/ECO-Anlage.
- Optional Smart-Meter-Ansicht mit Netzbezug, Einspeisung, Phasen (nur wenn vorhanden) und Kosten ohne Grundpreis. Nicht mit dem AC-Eingang eines einzelnen Speichers verwechseln.
- Im Editor unter **Eigene Hintergrundbilder** zwei optionale Fotos für Solar und Energiefluss auswählen, oder `/local/datei.jpg` verwenden. Bilder werden lokal verkleinert (max. 1200 px, 20 MB Eingang, 600.000 Zeichen nach Verarbeitung). Eingebettete Bilder sind Bestandteil der Kartenkonfiguration; wer diese weitergibt, gibt auch das Foto weiter. Keine externen Bilddienste. Neutraler Standardhintergrund. Eigene Solar-Fotos werden ab Beta 6 ohne zusätzlichen Dunkelfilter angezeigt, auch nachts.
- Automatisch/Handy/Tablet/Rechner nach verfügbarer Kartenbreite. Breite Panel-Ansicht in HA empfohlen für Desktop. Das Layout überschreibt keine HA-Ansichtsbreite.

## Tests

`node pruefen.mjs && node fotofunktion-test.mjs && node profile-test.mjs && node dom-update-test.mjs && node capacity-test.mjs && node meter-test.mjs && node wizard-test.mjs && node flow-test.mjs`

Tests: Syntax, Demo-/Kartencode-Gleichheit, Marketplace-Metadaten (`hacs.json`), Fotoverarbeitung im simulierten Browser, sieben Geräteprofile, AC/ECO ohne MPPT, gemischte Geräte, Vorzeichen, fehlende Werte, gerenderte Ansichten, simulierte Statistik, Modellwechsel im Editor, Restkapazität und Messwertvorrang, Zählerprofile und Hausverbrauchsbilanz, Einrichtungsassistent sowie Lade-/Entladeübergänge und kompakte Darstellung. Lokale Node-Tests bis Beta 11 einschließlich unabhängiger Zähler-/Phasenprofile, OBIS-Zuordnung, Statistik/Kosten, separater Vorzeichen, Ausfällen und Schutz vorhandener Zuordnungen. Browser-/HA-Praxistests der Kombination stehen aus. Die bestätigten Praxistests und noch offenen Prüfungen sind oben aufgeführt; daraus folgt keine Freigabe sämtlicher Geräte und Betriebszustände.

## Lizenz

Der abgeleitete Code steht wie das Ausgangsprojekt unter MIT (siehe LICENSE). Indevolt und Home Assistant sind Marken der jeweiligen Rechteinhaber. Kein offizielles Herstellerprojekt. Bugs bitte ohne Seriennummern, Zugangsdaten, IPs oder private Fotos melden.

## Fehler melden und helfen

Bitte bei einem [GitHub-Issue](https://github.com/Halo1344/indevolt-energy-community-flex/issues) das Geräteprofil, HA- und Karten-Version nennen, erwartete und tatsächliche Anzeige beschreiben und nur notwendige, anonymisierte Sensorbezeichnungen samt Einheit angeben. Keine Zugangsdaten, IP-Adressen oder Seriennummern veröffentlichen.
