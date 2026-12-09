# Duolingo

Duolingo-Serie, Tagesziel und XP in Gladys verfolgen.

## Installation

Öffne in Gladys **Integrationen** und den Store für externe Integrationen, suche **Duolingo** und klicke auf **Installieren**.

## Konfiguration

Öffne den Tab **Konfiguration** und gib deinen **Duolingo-Benutzernamen** ein. Es wird nur das öffentliche Profil gelesen (kein Passwort, kein Token): Das Profil muss öffentlich sein. Optional kannst du die **Zeitzone** (sie bestimmt den Tagesbeginn für das Tagesziel) und das **Aktualisierungsintervall** (mindestens 5 Minuten) festlegen. Mit **Verbindung testen** prüfst du alles. Die Integration arbeitet nur über die Cloud: Duolingo hat keine lokale API.

## Geräte

Die Integration legt ein Gerät an, _Duolingo (Benutzername)_, mit drei Sensoren: **Serie** (Tage), **Tagesziel erreicht** (1, sobald die Serie heute verlängert wurde) und **Gesamt-XP**.

## Szenen und Dashboards

**Auslöser**: _Tagesziel erreicht_ (Variablen `streak`, `total_xp`) und _Serie verloren_ (Variable `previous_streak`). **Aktion**: _Duolingo aktualisieren_ liest das Profil sofort und liefert `streak`, `goal_reached` und `total_xp`. **Widget**: _Duolingo-Fortschritt_ zeigt Serie, XP, Tagesziel, Kurs und eine Schaltfläche zum Aktualisieren.

## Hilfe

Fragen oder Probleme? Frage im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffne ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-duolingo/issues).
