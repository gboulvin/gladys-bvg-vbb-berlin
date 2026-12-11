# BVG / VBB Berlin

Nächste BVG-/VBB-Abfahrten in Berlin (Bus, Tram, U-Bahn, S-Bahn) in Gladys.

## Installation

1. Öffne in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suche **BVG / VBB Berlin** und klicke auf **Installieren**.
3. Warte, bis der Container gestartet ist.

## Konfiguration

Öffne den Reiter **Konfiguration**:

- **Haltestellen-ID**: die VBB-ID deiner Haltestelle (Standard `900100003`, Alexanderplatz). Mit der Aktion **Haltestelle suchen** findest du sie per Name.
- **Gehzeit**: frühere Abfahrten werden ignoriert.
- **Linien** und **Verkehrsmittel**: begrenzen die angezeigten Abfahrten.
- **Verspätungsschwelle**: Verspätung, ab der der Auslöser _Abfahrt verspätet_ feuert.
- **Aktualisierungsintervall**: mindestens 60 s.

Die Aktion **VBB-API testen** prüft die Verbindung. Die Daten stammen von der kostenlosen öffentlichen transport.rest-API (Cloud, kein Konto, kein Schlüssel); der Dienst deckt nur Berlin-Brandenburg (VBB) ab.

## Verwendung

Die Integration erstellt pro Haltestelle ein **BVG / VBB**-Gerät mit vier Sensoren: Minuten bis zur nächsten Abfahrt, deren Verspätung, Linie und Richtung.

## Szenen und Dashboards

- **Auslöser**: _Abfahrt verspätet_ und _Abfahrt fällt aus_, filterbar nach Haltestelle und Linie; Variablen: Linie, Richtung, Verspätung, Minuten.
- **Aktion**: _Nächste Abfahrt lesen_ (optional einer Linie) liefert gefunden, Minuten, Linie, Richtung und Verspätung an die folgenden Aktionen der Szene.
- **Widget**: _Nächste Abfahrten_ listet die nächsten Abfahrten mit Verspätungen und einer Aktualisieren-Schaltfläche.

## Hilfe

Eine Frage oder ein Problem? Frag im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffne ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-bvg-vbb-berlin/issues).
