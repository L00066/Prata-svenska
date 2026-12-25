# Schwedisch lernen

Eine Web-App zum Schwedischlernen für das iPad: Wortnetz mit Synonymen, Antonymen und Beispielsätzen, Wiederholung im richtigen Abstand, Sätze schreiben und ein tägliches Gespräch mit dem Roboter Pelle. Läuft ohne Server und ohne Konto, nach dem ersten Öffnen auch ohne Internet.

## Auf GitHub veröffentlichen

1. Auf github.com anmelden, oben rechts auf **+** und **New repository**. Einen Namen wählen, zum Beispiel `schwedisch`, **Public** auswählen und **Create repository** antippen. Mit einem kostenlosen Konto funktioniert GitHub Pages nur bei öffentlichen Repositorys.
2. Auf der neuen Seite **uploading an existing file** antippen. Alle Dateien aus dem entpackten Ordner auswählen, nicht den Ordner selbst und nicht die ZIP-Datei. Warten, bis alle geladen sind, dann **Commit changes**.
3. **Settings**, dann links **Pages**. Unter *Branch* `main` und `/ (root)` wählen, **Save**.
4. Nach ein bis zwei Minuten steht oben die Adresse, meist `https://NAME.github.io/schwedisch/`.

## Auf das iPad holen

Die Adresse in Safari öffnen, **Teilen**, **Zum Home-Bildschirm**. Von dort starten und erst dort mit dem Lernen beginnen: Safari und die App auf dem Home-Bildschirm speichern getrennt. Beim ersten Start etwa eine Minute online bleiben, bis alles für den Offline-Betrieb geladen ist.

## KI-Gespräche (freiwillig)

Unter **Mehr** einen eigenen API-Schlüssel aus der [Claude Console](https://platform.claude.com/) eintragen und die KI einschalten. Der Schlüssel bleibt auf dem Gerät. **Nie einen Schlüssel in eine Datei dieses Repositorys schreiben**, denn sie ist öffentlich. Am sichersten ist ein eigener Schlüssel nur für diese App und ein kleines Guthaben ohne automatisches Aufladen.

## Neue Fassung einspielen

Im Repository **Add file**, **Upload files** und die geänderten Dateien hochladen. Gleichnamige Dateien werden ersetzt. Der Lernstand auf dem iPad bleibt erhalten.

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html`, `app.css`, `app.js` | Oberfläche und Ablauf |
| `lang.js` | Prüfung schwedischer Sätze ohne KI |
| `srs.js` | Wiederholungsabstände nach dem SM-2-Prinzip |
| `ai.js` | Zusatzfunktion mit dem Anthropic SDK, wird nur bei eingeschalteter KI ausgeführt |
| `words.json`, `dialogs.json` | Wortschatz und Gespräche |
| `audio-1.bin` bis `audio-3.bin`, `audio.json` | Aufnahmen (aneinandergehängte MP3) und ihr Verzeichnis |
| `sw.js`, `manifest.json`, `icon-*.png` | Offline-Betrieb und Home-Bildschirm |

## Quellen

Die Aufnahmen wurden mit der Computerstimme [Supertonic 3](https://github.com/supertone-inc/supertonic) erzeugt. Wortschatz, Beispielsätze und Einteilung in A1 und A2 wurden für diese App geschrieben, sie sind keine amtliche Liste. Die Lautschrift wurde, soweit vorhanden, mit [WikiPron](https://github.com/CUNY-CL/wikipron)-Daten aus dem Wiktionary abgeglichen. Das Anthropic SDK steht unter der MIT-Lizenz.
