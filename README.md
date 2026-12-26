# Kahlschlag Kommando 1.5.0

## Installation
1. Neues privates oder öffentliches GitHub-Repository `KSK` erstellen. GitHub Pages benötigt je nach Tarif ein öffentliches Repository. Keine privaten Daten oder geheimen Schlüssel hochladen.
2. ZIP entpacken. Alle Dateien aus diesem Ordner in die Wurzel des Repositorys hochladen (Add file > Upload files > Commit changes).
3. Settings > Pages > Deploy from a branch > main > / (root) > Save. Die angezeigte HTTPS-Adresse öffnen.
4. Android: Chrome-Menü > Zum Startbildschirm hinzufügen / Installieren. iPhone: Safari > Teilen > Zum Home-Bildschirm.
5. Lokal ohne Konto testen: Workouts > Neuer Plan > Übung hinzufügen > Plan speichern > Start > Satz abhaken > Training abschließen. Setup > JSON exportieren.

## Supabase
1. Neues Projekt auf supabase.com erstellen, möglichst EU-Region. Nicht das Halbmarathon-Projekt verwenden.
2. SQL Editor > New query: Inhalt von supabase.sql einfügen und einmal Run ausführen.
3. Project Connect bzw. Settings > API Keys: Project URL und öffentlichen anon- oder publishable-Key kopieren. Niemals service_role oder secret key verwenden.
4. config.js in GitHub bearbeiten: url und anonKey eintragen, committen. Beispiel: window.KSK_CONFIG={url:'https://PROJEKT.supabase.co',anonKey:'OEFFENTLICHER_KEY'};
5. Authentication > URL Configuration: Site URL auf die tatsächliche GitHub-Pages-Adresse setzen. E-Mail-Bestätigung aktiv lassen.
6. App online neu laden, Konto > Registrieren. E-Mail bestätigen und anmelden. Die Sitzung bleibt im Session-Speicher des Browsers erhalten, solange dessen Sitzung besteht.
7. Für eine neue Installation zuerst `supabase-ksk-chat.sql` nach `supabase.sql` ausführen. Für vorhandene KSK-Datenbanken nur `supabase-ksk-chat.sql` einmalig ausführen. Authentication > Users: UUID des ersten bestätigten Administrators kopieren. SQL Editor: folgende Zeile mit echter UUID ausführen:

```sql
insert into public.members(user_id,name,rank,office,admin)
values ('ECHTE-UUID','Max','First Three','Präsident',true);
```

8. Weitere Nutzer registrieren sich selbst und bestätigen ihre E-Mail. Der KSK-Raum ist auf freigeschaltete Mitglieder beschränkt. Im Adminbereich sieht der Kontoinhaber die registrierten Profile und weist Rang und mehrere Ämter zu. Die bisherigen Gruppenfeed-Rechte erfordern weiterhin eine Freischaltung. Ränge und Ämter können mit einer Aufgabe hinzugefügt oder geändert werden.
9. Cloud sichern/laden unter Setup ist MANUELL. Beim Laden wird der lokale Stand nach Bestätigung überschrieben. Lokale Gastdaten sind getrennt von Kontodaten; bei Bedarf als Gast exportieren und nach Anmeldung importieren.

## Abnahmetest
- Plan erstellen, bearbeiten, löschen; Filter und eigene Übungen testen.
- Satz speichern, App neu laden, Training fortsetzen; Pausensignal testen.
- Körperdaten erfassen, JSON exportieren und wiederherstellen.
- Nach erstmaligem Online-Aufruf Flugmodus testen; Gastmodus und lokale Daten testen.
- Zwei Testkonten: private Backups dürfen nicht gegenseitig lesbar sein; nicht freigeschaltetes Konto darf keine Beiträge sehen; normales Mitglied darf keine Adminrechte vergeben.
- Plan teilen, mit zweitem Konto übernehmen; Beitrag löschen.

## Umfang und Grenzen
Erweiterte Startbibliothek (siehe app.js und fitness-ui.js), eigene Übungen, Muskel-/Gerätefilter, Pläne, Satztracking, Pausentimer, einfacher Progressionsvorschlag (+2,5 kg bei erfüllten Wiederholungen), Körperdaten, lokale Speicherung, Gruppenbeiträge und Planfreigabe, Admin-Freischaltung. Partnername wird dokumentiert, aber kein separater Satztracker je Partner. Challenges, Rekorde, Auszeichnungen und Verabredungen sind Beitragstypen, keine automatischen Ranglisten, Teilnahmeverwaltung oder Achievement-Engine. Bewegungsdemo ist generisch, nicht als Ausführungsanleitung geeignet. Kein automatischer Cloud-Sync, Anmeldung für die laufende Browser-Sitzung, keine garantierte Hintergrund-Audiofunktion. Offline-Cache enthält nur App-Dateien. Keine Live-Tests mit Supabase oder iOS/Android durchgeführt. Vor produktiver Nutzung Zugriffsrechte und Datenschutz prüfen. Keine echten personenbezogenen Daten in GitHub ablegen.

## KSK-Raum und Berechtigungen
- Die letzten 100 Chatnachrichten werden bei geöffneter Chatansicht ca. alle 5 Sekunden geladen. Keine Push-Nachrichten.
- E-Mail-Adressen werden nicht in der Mitgliederliste oder im Chat angezeigt. Der Anzeigename wird bei Registrierung gewählt.
- Ein Rang und mehrere Ämter pro Mitglied. Adminrechte sind hiervon getrennt.
- E-Mail-Bestätigung muss in Supabase aktiv bleiben. Für zuverlässige Zustellung an externe Nutzer ist ein eigener SMTP-Dienst erforderlich; den Site URL und Redirect URL auf die GitHub-Pages-Adresse konfigurieren.
- Private Trainingsdaten werden nur lokal gespeichert.

## Abzeichen-Bibliothek
- `badges.html`: öffentliche Übersicht mit einzelnen PNG-Downloads.
- `badge-catalog.js` enthält vier Rangabzeichen und 78 Amtsabzeichen. Die 72 neuen Motive verwenden [Lucide](https://lucide.dev/) unter der [beiliegenden Lizenz](badges/offices/LUCIDE-LICENSE.txt).
- `badges/ranks/` und `badges/offices/`: einzelne Bilder, 512 × 512, transparenter Außenbereich.
- Die neuen Ämter stehen nach dem Laden des Katalogs zur Auswahl. Beim ersten Zuweisen speichert die App fehlende Ämter über das Admin-Konto in `ksk_offices`. Bereits gespeicherte Aufgaben und eigene Ämter bleiben erhalten. Zugewiesene Abzeichen erscheinen im Profil.


## KSK 1.4 – Trainingsstudio (Entwicklungsstand)
- Workouts: Trainingstage mit Muskelgruppen, geschätzter Dauer und letztem Training. Über „Übungsübersicht“ lassen sich Sätze und Wiederholungen anzeigen. Tage und Übungen können umsortiert werden.
- Übungen: eigens erstellte schematische Körperkarte, Auswahl über Vorder-/Rückseite oder Muskelgruppenliste. Filter nach Haupt-/Nebenmuskel (für hinterlegte Übungen), Geräten und Namen; zusätzliche Übungen einschließlich Unterarmen und Waden.
- Planeditor: Suchfeld und Muskel-/Gerätefilter direkt bei der Übungsauswahl. Bestehende Pläne behalten beim Bearbeiten ihre Position.
- Aktives Training: Satzfortschritt und verstrichene Dauer. Neue Workouts erfassen Start- und Abschlusszeit; alte Einträge bleiben unverändert. Die Dauer enthält auch Pausen.
- Statistik: rollierende letzte sieben Tage (Volumen = Summe der abgeschlossenen Sätze × jeweilige Wiederholungen × Gewicht), Monatskalender mit Tagesdetails und höchstes protokolliertes Gewicht je Übung. Für alte Einträge ohne Dauer wird keine Dauer geraten.
- Lokaler Speicher, Supabase-Konfiguration, Konten, Chat und Abzeichen bleiben bestehen. Keine SQL-Migration nötig. Keine automatische Cloud-Synchronisation hinzugefügt.
- Die Körperkarte ist eine Orientierung, kein medizinisch exaktes Anatomiemodell. Übungsspezifische Fotos oder Animationen sind noch nicht enthalten; die bisherige generische Bewegungsskizze ist keine Ausführungsanleitung. Cardio erfasst weiterhin nur das bestehende Satzschema, keine Distanz oder Pace.
- Lokale Tests in VS Code: mit installiertem Node.js im Terminal `node --test tests/studio.test.cjs` ausführen. Diese Tests prüfen die Filter, die erzeugte Oberfläche, Planbearbeitung/Reihenfolge, Trainingsabschluss, Volumen, Kalender und alte Einträge mit einem DOM-Testmodell. Ein echter Browser- und Mobilgerätetest ist vor der Freigabe zusätzlich erforderlich.


## Version 1.5.0
- Responsives schwarz-goldenes Dashboard und untere Navigation.
- Schnellerfassung ohne Trainingsplan, lokale Trainingshistorie und sechs persönliche Trainingsabzeichen.
- Profil mit Name, Rang, mehreren Ämtern und Freischaltungsstatus; Administrator weist Ämter zu.
- Chat ausschließlich für freigeschaltete Mitglieder (RLS). Freischaltung unter „Adminbereich“.
- Bestehende Trainingspläne und lokale Daten bleiben erhalten.
- Bei einer neuen Supabase-Installation nach den bisherigen SQL-Dateien auch supabase-ksk-v1.5.sql einmal ausführen. Für dieses Projekt ist die Änderung bereits angewendet.

## KSK-Raum

Die Kommando-Lounge verwendet weiterhin `ksk_chat`. Der KSK-Raum öffnet direkt die Chats.

Die Erweiterung in `supabase-ksk-room.sql` setzt das Schema von KSK 1.5 voraus. Die App nutzt die Themenkanäle und die Mannschaftsliste. Die Mannschaft zeigt freigeschalteten Mitgliedern Namen, Ränge, Ämter und den Online-Status. Als online gilt, wer in den letzten 90 Sekunden die Mannschaft im KSK-Raum abgerufen hat.

- Ab Prospect ist Organisation zugänglich. Admins haben Zugriff auf alle Kanäle.
- Präsident und Vice President dürfen Kommando-Mitteilungen schreiben, auch wenn sie das Amt zusätzlich innehaben.
- Der aktive Chat lädt alle fünf Sekunden bis zu 100 Nachrichten. Die Galerie verwendet HTTPS-Links.

## Adminbereich

Bei Neuinstallationen nach der Einrichtung des einzigen bestätigten Administrators einmalig `supabase-ksk-owner.sql` ausführen. Die Datenbank bindet die Berechtigung an die Konto-ID und die bestätigte E-Mail-Adresse. Eine Änderung der E-Mail sperrt den Adminzugang, bis die Bindung in `ksk_private.admin_owner` durch den Datenbankbetreiber geprüft und aktualisiert wurde. Ein Rang oder Amt allein verleiht keine Adminrechte.

## Mehrere Ränge

Nach Einrichtung der Mitgliedertabelle einmalig `supabase-ksk-ranks.sql` anwenden. Der Hauptrang bestimmt die Rangrechte. Für das Profil können weitere Ränge gewählt werden. Full Member umfasst Prospect und Hangaround, Prospect umfasst Hangaround. First Three ist unabhängig davon.

Nach `supabase-ksk-ranks.sql` einmalig `supabase-ksk-rank-order.sql` anwenden. Im Adminbereich die Rangabzeichen pro Mitglied mit den Pfeilen sortieren und die Zuweisung speichern. Neue Abzeichen werden hinten angefügt.

Für die separate Reihenfolge der Amtsabzeichen einmalig `supabase-ksk-office-order.sql` anwenden. Verschieben der Abzeichen lässt das Hauptamt unverändert.
