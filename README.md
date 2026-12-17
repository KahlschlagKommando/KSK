# Kahlschlag Kommando 1.3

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

8. Weitere Nutzer registrieren sich selbst und bestätigen ihre E-Mail. Im KSK-Raum können alle bestätigten angemeldeten Nutzer chatten. Unter KSK sieht der Admin die registrierten Profile und weist Rang und Amt zu. Die bisherigen Gruppenfeed-Rechte erfordern weiterhin eine Freischaltung. Ränge und Ämter können mit einer Aufgabe hinzugefügt oder geändert werden.
9. Cloud sichern/laden unter Setup ist MANUELL. Beim Laden wird der lokale Stand nach Bestätigung überschrieben. Lokale Gastdaten sind getrennt von Kontodaten; bei Bedarf als Gast exportieren und nach Anmeldung importieren.

## Abnahmetest
- Plan erstellen, bearbeiten, löschen; Filter und eigene Übungen testen.
- Satz speichern, App neu laden, Training fortsetzen; Pausensignal testen.
- Körperdaten erfassen, JSON exportieren und wiederherstellen.
- Nach erstmaligem Online-Aufruf Flugmodus testen; Gastmodus und lokale Daten testen.
- Zwei Testkonten: private Backups dürfen nicht gegenseitig lesbar sein; nicht freigeschaltetes Konto darf keine Beiträge sehen; normales Mitglied darf keine Adminrechte vergeben.
- Plan teilen, mit zweitem Konto übernehmen; Beitrag löschen; Cloud-Backup auf zweitem Gerät laden.

## Umfang und Grenzen
33 Startübungen (siehe app.js), eigene Übungen, Muskel-/Gerätefilter, Pläne, Satztracking, Pausentimer, einfacher Progressionsvorschlag (+2,5 kg bei erfüllten Wiederholungen), Körperdaten, lokale Speicherung, manuelle Cloud-Sicherung, Gruppenbeiträge und Planfreigabe, Admin-Freischaltung. Partnername wird dokumentiert, aber kein separater Satztracker je Partner. Challenges, Rekorde, Auszeichnungen und Verabredungen sind Beitragstypen, keine automatischen Ranglisten, Teilnahmeverwaltung oder Achievement-Engine. Bewegungsdemo ist generisch, nicht als Ausführungsanleitung geeignet. Supplement-Erinnerungen funktionieren nur bei geöffneter App; keine Push-Nachrichten. Kein automatischer Cloud-Sync, Anmeldung für die laufende Browser-Sitzung, keine garantierte Hintergrund-Audiofunktion. Offline-Cache enthält nur App-Dateien. Keine Live-Tests mit Supabase oder iOS/Android durchgeführt. Vor produktiver Nutzung Zugriffsrechte und Datenschutz prüfen. Keine echten personenbezogenen Daten in GitHub ablegen.

## KSK-Raum und Berechtigungen
- Die letzten 100 Chatnachrichten werden bei geöffneter Chatansicht ca. alle 5 Sekunden geladen. Keine Push-Nachrichten.
- E-Mail-Adressen werden nicht in der Mitgliederliste oder im Chat angezeigt. Der Anzeigename wird bei Registrierung gewählt.
- Ein Rang und ein Amt pro Mitglied. Adminrechte sind hiervon getrennt.
- E-Mail-Bestätigung muss in Supabase aktiv bleiben. Für zuverlässige Zustellung an externe Nutzer ist ein eigener SMTP-Dienst erforderlich; den Site URL und Redirect URL auf die GitHub-Pages-Adresse konfigurieren.
- Private Trainingsdaten werden weiterhin nur lokal bzw. bei manueller Cloud-Sicherung gespeichert.

## Abzeichen-Bibliothek
- `badges.html`: öffentliche Übersicht mit einzelnen PNG-Downloads.
- `badge-catalog.js`: Zuordnung der 10 Standardabzeichen zu Namen der vorhandenen Ränge und Ämter.
- `badges/ranks/` und `badges/offices/`: einzelne Bilder, 512 × 512, transparenter Außenbereich.
- Die zugewiesenen Standardabzeichen erscheinen automatisch unter Konto; zusätzliche neue Ränge und Ämter benötigen einen Eintrag im Katalog und eine Bilddatei. Datenbank und persönliche Konten bleiben unverändert.
