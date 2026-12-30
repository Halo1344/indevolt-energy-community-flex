# 1.0.0-beta.11

- Optional separate Phasenquelle für L1, L2 und L3: z. B. Ecotracker als Hauptzähler für Netzleistung sowie kumulative Bezug-/Einspeisezähler (OBIS 1.8.0/2.8.0), Shelly Pro 3EM ausschließlich für die Phasenanzeige. Unabhängige Vorzeichen, Quellenbezeichnung und gespeicherte Zuordnungen.
- Energiefluss, Hausverbrauchsbilanz, Statistik und Kosten nutzen weiterhin den Hauptzähler. Keine Addition oder automatische Umschaltung auf die Phasenquelle; diese liefert keine Energiewerte. Standard bleibt „Hauptzähler verwenden“; ältere Konfigurationen behalten ihr Verhalten.
- Einrichtungsassistent unterstützt getrennte HA-Geräte und eindeutige OBIS-Sensorvorschläge; vorhandene Entitätszuordnungen bleiben geschützt. Expertenmodus kann gespeicherte Phasen in leere Felder übernehmen.
- Demo-Szenario Ecotracker + Shelly, YAML-Beispiele und vier Installationsanleitungen aktualisiert. Lokale JavaScript-Regressionsprüfungen einschließlich kombinierter Messwerte und Statistik bestanden; Browser-CI und Test der Kombination in einer realen HA-Installation stehen aus.

# 1.0.0-beta.10

- Live-Energiefluss kompakter: dauerhaften Erklärungstext unter den Leistungskacheln entfernt; technische Hinweise bleiben in den mehrsprachigen Installationsanleitungen. Bedarfsabhängige Diagnosewerte, Energiefluss, Berechnungen und Zuordnungen unverändert.
- Beta 9 am SF3000 Hybrid Pro im Praxistest bestätigt: Bei 0 W AC-Ausgang stoppt die Entladeanzeige trotz vorübergehend weiter gemeldeter Akkuleistung.

# 1.0.0-beta.9

- Betriebszustand je Speicher: automatische, gerätebezogene Erkennung des Lade-/Entladezustands bei eindeutiger Standard-ID oder manuelle Zuordnung. Der Einrichtungsassistent schlägt den Status-Sensor ebenfalls vor.
- Standby mit bestätigtem AC-Eingang, AC-Ausgang und PV von 0 W beendet die aktive Anzeige. Ohne erkannten Status bleibt „Ohne AC-Abgabe“ statt einer erzwungenen Standby-Angabe; bei 0 W AC-Ausgang zeigt die aktive AC-Entladung 0 W. Abweichende Akkumesswerte bleiben als separate Diagnose erhalten. Keine pauschale Leistungsschwelle, keine Sensorwertänderung.
- Praxistest Beta 8: 80 W Entladung, nach Stopp 0 W AC-Ausgang, vorübergehend 31 W und später 17 W am Akku, schließlich 0 W. Regressionstests für diese Übergänge, Statuswechsel, echte Kleinleistungen und mehrere Geräte ergänzt; tatsächlicher Statuswert des SF3000 Hybrid Pro im Standby noch zu bestätigen.
- Demo und vier Installationsanleitungen aktualisiert.

# 1.0.0-beta.8

- Akku- und AC-Leistung getrennt: Bei bestätigtem AC-Ausgang von 0 W stoppt die Entladeanimation pro Gerät. Gemeldete Akkuleistung bleibt im Energiefluss und Speicher sichtbar, mit „Ohne AC-Abgabe“. Keine künstliche Nullsetzung oder Annahme der Ursache; unbekannte AC-Werte sind nicht null.
- Standby erst bei gemeldeten 0 W Lade- und Entladeleistung. Gleichzeitige Lade-/Entladewerte werden nicht als Standby dargestellt. Vorzeichenwahl und bestehende Entitätszuordnungen bleiben unverändert.
- Praxistest Beta 7 am SF3000 Hybrid Pro: Einstellung „Positiv = Entladen“ bestätigte die Richtung; nach Entladestopp AC-Ausgang 0 W, Akku vorübergehend 31 W und später 0 W. Beta 8 bildet diese Situation in neuen Regressionstests ab; erneuter Gerätetest erforderlich.
- Demo und vier Installationsanleitungen aktualisiert.

# 1.0.0-beta.7

- Optionaler Einrichtungsassistent im Karteneditor: erkannte Indevolt-Geräte und Smart Meter auswählen, eindeutige Entitäten gerätebezogen vorschlagen, MPPT/akzeptierte Akkupack-Sensoren erkennen und Vorschläge vor Übernahme kontrollieren.
- Hinweise zu fehlenden Sensoren (insbesondere Haupt-Ladestand), Vorzeichen und Zählermesspunkten; keine automatische Aktivierung, keine Gerätebefehle. Bestehende Konfigurationen bleiben erhalten, Expertenmodus weiterhin verfügbar.
- Simulierte Geräteregister in der Demo, Regressionstests und Installationsanleitungen in Deutsch, Englisch, Französisch und Niederländisch. Praxistest in Home Assistant steht aus.

# 1.0.0-beta.6

- Solaransicht: Eigene Hintergrundfotos tagsüber und nachts ohne zusätzliche Abdunklung anzeigen. Lesbarkeit durch Textschatten und halbtransparente PV-Kacheln erhalten.
- Versionsangabe im Kartenkopf auf Beta 6 korrigiert (in Beta 5 stand fälschlich Beta 4).
- Regressionstest für beide Solar-Fotobereiche bei Tag und Nacht.

# 1.0.0-beta.5

- Live-Energiefluss: Hausverbrauch aus der vollständigen AC-Leistungsbilanz mit Netzleistung, allen AC-Ausgängen und AC-Eingängen. Anzeige „Gesamt · berechnet“, auch in der einzelnen Geräteansicht.
- Gültiger Messsensor hat Vorrang, Berechnung im Editor abschaltbar. Fehlende/inkonsistente Messwerte bleiben „—“. Hinweise zu weiteren Stromquellen und Messpunkten in allen vier Anleitungen.
- Neue Regressionstests. Beta 5 lokal geprüft; Praxistest der Berechnung ausstehend.
- Beta 4: Shelly Pro 3EM im echten HA für Netzbezug, drei Phasen und Tagesstatistik bestätigt.

# 1.0.0-beta.4

- Zählerauswahl im Karteneditor: Shelly, Indevolt Smartmeter, Ecotracker und Solarman IR Zählerleser.
- Separate, gespeicherte Zuordnung je Profil; bisherige manuelle Zuordnung unverändert, optionale Übernahme in leere Profilfelder. Nur ein Zähler gleichzeitig aktiv.
- Einheitliche Netzleistung für Live-Fluss und Monitor, Vorzeichenwahl, W/kW/MW, vollständige Dreiphasen-Summe als Alternative zur Gesamtleistung, optionale Phasen. Statistik aus getrennten kumulativen Gesamtzählern.
- Mehrsprachige Anleitungen und Demo erweitert. Simulationstests für die vier Profile; noch kein Praxistest an diesen Zählern.

# 1.0.0-beta.3

- Entladbare Restkapazität wird bei fehlender gültiger Messentität pro Gerät aus Kapazität, SOC und aktueller Entladegrenze geschätzt; vorhandene gültige Messwerte haben Vorrang. Keine angenommene Entladegrenze.
- Deutsche/englische eindeutige Standard-IDs der Indevolt-Entladegrenze werden automatisch erkannt; manuelle Zuordnung im Editor bei anderen IDs. Berechnete Werte als Schätzung gekennzeichnet, Summen nur bei vollständigen Werten.
- Anleitung in Deutsch, Englisch, Französisch und Niederländisch um Aktivierung und Zuordnung des Haupt-Ladestands und die Berechnung ergänzt.
- Regressionstests und Demo angepasst. Beta 3 noch nicht am echten Gerät geprüft.

# 1.0.0-beta.2

- Live-Messwerte werden innerhalb der bestehenden Kartenstruktur aktualisiert, statt die Karte bei jeder HA-Aktualisierung neu aufzubauen.
- Änderungen nicht zugeordneter Entitäten lösen keine Neudarstellung aus; Scroll-Anker, Schaltflächen und Akkudetails bleiben möglichst erhalten.
- Regressionstests für DOM-Knoten und Messwertaktualisierung sowie Browser-Test für die Scrollposition in Automatisch/Handy ergänzt.
- Echte iPhone-/Home-Assistant-Nachprüfung mit SF3000 Hybrid Pro: Scrollposition blieb erhalten.

# 1.0.0-beta.1

- Eigenständige Indevolt-Ausgabe der Community Flex Karte.
- Sieben Geräteprofile mit MPPT-freien AC-/ECO-Varianten und gemischten Anlagen.
- Manuelle Entitätszuordnung, Akkuleistung mit Richtungswahl, AC-Eingang und AC-Ausgang, optionale Smart-Meter-Anzeige.
- Energie-Statistik für direkte PV, Lade-/Entladeenergie und AC-Ein-/Ausgang.
- Eigene Fotos, responsive Ansichten, Standalone-Demo mit fiktiven Messwerten.
- Simulierte Tests; echte Home-Assistant-/Gerätetests stehen aus.
