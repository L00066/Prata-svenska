# Schwedisch lernen

Eine Web-App zum Schwedischlernen für iPad und Handy: Wortnetz mit Synonymen, Antonymen, Beispielsätzen und Bildern, Wiederholung im richtigen Abstand in beide Richtungen, Schreiben mit dem Apple Pencil, Hörstücke, Lesetexte, eine kleine Grammatiklektion am Tag und ein tägliches Gespräch mit dem Roboter Pelle. Öffnet sich nur nach einer Anmeldung, danach auch ohne Internet.

## Auf GitHub veröffentlichen

1. Auf github.com anmelden, oben rechts auf **+** und **New repository**. Einen Namen wählen, zum Beispiel `schwedisch`, **Public** auswählen und **Create repository** antippen. Mit einem kostenlosen Konto funktioniert GitHub Pages nur bei öffentlichen Repositorys.
2. Auf der neuen Seite **uploading an existing file** antippen. Alle Dateien aus dem entpackten Ordner auswählen, nicht den Ordner selbst und nicht die ZIP-Datei. Warten, bis alle geladen sind, dann **Commit changes**.
3. **Settings**, dann links **Pages**. Unter *Branch* `main` und `/ (root)` wählen, **Save**.
4. Nach ein bis zwei Minuten steht oben die Adresse, meist `https://NAME.github.io/schwedisch/`.

## Auf das iPad holen

Die Adresse in Safari öffnen, **Teilen**, **Zum Home-Bildschirm**. Von dort starten und erst dort mit dem Lernen beginnen: Safari und die App auf dem Home-Bildschirm speichern getrennt. Beim ersten Start einige Minuten online bleiben, bis alles für den Offline-Betrieb geladen ist.

## Einstufungstest

Wer schon etwas Schwedisch kann, startet auf der Seite **Heute** oder unter **Mehr** den Einstufungstest. Bei den Wörtern lässt er sich wiederholen, bei der Grammatik gibt es ihn einmal. Gespeichert wird erst, wenn das Ergebnis übernommen wird.

## KI-Gespräche (freiwillig)

Unter **Mehr** einen eigenen API-Schlüssel aus der [Claude Console](https://platform.claude.com/) eintragen und die KI einschalten. Der Schlüssel bleibt auf dem Gerät. **Nie einen Schlüssel in eine Datei dieses Repositorys schreiben**, denn sie ist öffentlich. Am sichersten ist ein eigener Schlüssel nur für diese App und ein kleines Guthaben ohne automatisches Aufladen.

## Alltagssituationen

Unter **Gespräch** stehen 16 Situationen, geordnet nach Orten. Jede zeigt vorab ihre Ziele und fünf nützliche Sätze zum Anhören und Üben. Danach spielt Pelle die andere Rolle, die App hakt erreichte Ziele ab. Das geht mit und ohne KI, schriftlich und mündlich. Die Situationen stehen in `dialogs.json`: `z` sind die Ziele (eins je Runde), `p` die nützlichen Sätze, `orte` die Gruppen.

## Mit Pelle sprechen

Unter **Gespräch** auf **Sprechen** umschalten und beim ersten Mal das Mikrofon erlauben. Pelle liest seine Antworten vor und hört danach wieder zu. Die Verbesserungen stehen nur zum Lesen da, über „Anhören“ lassen sie sich einzeln abspielen. Seine Stimme kommt dabei vom iPad (siehe „Wenn nichts zu hören ist“). Die Spracherkennung kommt vom iPad und fällt in Apps auf dem Home-Bildschirm manchmal aus. Dann wechselt die App zum Diktieren über die Tastatur, wofür unter **Einstellungen, Allgemein, Tastatur** die Diktierfunktion und die schwedische Tastatur eingerichtet sein müssen.

## Wenn nichts zu hören ist

Wörter, Sätze, Grammatik, Hörstücke und vorbereitete Gespräche sind Aufnahmen. Nur freie Antworten der KI, ihre Verbesserungen, deutsche Erklärungen und eigene Wörter spricht das iPad mit seiner eigenen Stimme. Unter **Mehr, Ton prüfen** lässt sich beides einzeln testen.

Safari zeigt Web-Apps nachgeladene Stimmen oft nicht an. Die App bittet das iPad dann trotzdem um Schwedisch und überlässt ihm die Wahl der Stimme. Bleibt nur die Gerätestimme still: im Kontrollzentrum den Stummmodus ausschalten, lauter stellen, die App ganz schließen und neu öffnen.

## Grammatik

Die 50 Lektionen sind nummeriert und bauen aufeinander auf. Die Nummer ist die empfohlene Reihenfolge, „Als Nächstes“ zeigt die nächste offene Lektion. Jede beginnt mit zwei Sätzen aus früheren Lektionen, übt dann das Neue und verlangt danach ganze Sätze: übersetzen, umformen, Neues mit Bekanntem verbinden und einen kurzen eigenen Text schreiben. Mit eingeschalteter KI prüft Claude abweichende Sätze und den eigenen Text, das zählt zum täglichen KI-Limit. Unter **Üben, Gemischte Wiederholung** kommt zuerst dran, was noch unsicher ist.

## Kurzer Tag

Auf der Seite **Heute** lässt sich zwischen **Ganzer Tag** und **Kurzer Tag** wechseln, die Voreinstellung steht unter **Mehr**. Der kurze Tag dauert etwa zehn Minuten: drei neue Wörter, die zwölf dringendsten Wiederholungen, drei Sätze (zuerst aus dem Fehlerheft) und ein Gespräch mit drei Antworten. Er zählt voll für die Serie, alles Übrige wartet bis morgen.

## Fehlerheft

Das Fehlerheft steht auf der Startseite **Heute** unter den drei Tagesschritten. Fehler aus Gesprächen, geschriebenen Grammatiksätzen und undeutlich gesprochene Wörter merkt sich die App von selbst. Beim Bereich **Ganze Sätze schreiben** nimmt man sie mit einem Knopf auf. Wiederholt wird am nächsten Tag, dann nach 3, 7 und 16 Tagen. War ein Satz viermal richtig, gilt er als geschafft, nach einem Fehler beginnt er von vorn. Einträge lassen sich jederzeit entfernen.

## Üben

Auf der Seite **Üben** steht alles, was freiwillig ist: das Bilderspiel (nur mit Wörtern, die beim Lernen schon dran waren), gemischte Wiederholung der Grammatik, 327 einzelne Sätze und 28 kurze Texte zum Übersetzen, die Vergangenheitsformen von über 300 Verben und das Wortnetz. Im **Wortnetz** steht ein Wort in der Mitte, dazu sortiert man Kärtchen in vier Felder: Formen, Wortpartner, Synonyme und Gegenteile. Einige Kärtchen gehören nicht dazu. Zuerst kommen deine gelernten Wörter, was falsch war, kommt früher wieder. Eine Aufgabe zählt als sicher, wenn sie zweimal hintereinander richtig war. Die Inhalte stehen in `uebungen.json` und im Wortschatz.

Unter **Heute** beim Schreiben ganzer Sätze und unter **Sätze übersetzen** kommen zuerst Sätze, die noch nie dran waren. Neue Wörter stehen dabei.

Einen **kurzen Text** übersetzt man erst ganz. Danach wird rot markiert, was falsch ist, was fehlt oder an der falschen Stelle steht, ohne die Lösung zu verraten. Man kann beliebig oft verbessern und neu markieren lassen. **Prüfen** erklärt, was dann noch falsch ist. Ohne KI ist rot, was von den hinterlegten Lösungen abweicht.

## Auf dem Handy

Die App passt sich von selbst an den Bildschirm an, im Hoch- und Querformat. Auf schmalen Bildschirmen stehen unten vier Seiten, **Üben**, **Hören**, **Lesen** und **Mehr** liegen im **Menü**. Auf dem iPhone in Safari **Teilen**, **Zum Home-Bildschirm**, auf Android im Browsermenü **App installieren**. Mit einem Konto ist der Lernstand auf beiden Geräten derselbe.

Unter **Mehr**, **Darstellung** wählt man *Hell*, *Dunkel* oder *Wie das Gerät*. Ohne Auswahl ist die App hell. Die Einstellung gilt pro Gerät.

## Redewendung des Tages

Beim ersten Öffnen an jedem Tag erscheint eine von 172 schwedischen Redewendungen, groß auf Schwedisch, darunter auf Deutsch. Mit dem Stern kommt sie in die eigene Sammlung. Die Sammlung liegt unter **Wörter**, **Redewendungen** und ist auch über die Karte auf **Heute** erreichbar. Sie gehört zum Lernstand und wird im Konto gesichert. Die Texte stehen in `uebungen.json` unter `r`.

## Hören und Lesen

Jeden Tag schlägt die App ein anderes Hörstück und einen anderen Text vor. Bearbeitet ist ein Stück, wenn alle Aufgaben gelöst sind oder man es selbst abhakt. Über **Alle**, **Offen** und **Bearbeitet** lässt sich die Liste filtern.

## Aussprache prüfen (freiwillig)

1. Auf [portal.azure.com](https://portal.azure.com/) ein Azure-Konto anlegen.
2. Eine Ressource vom Typ **Speech** (Spracherkennung) erstellen, Region zum Beispiel **West Europe**, Tarif **Free F0**.
3. In der Ressource unter **Schlüssel und Endpunkt** (Keys and Endpoint) Schlüssel 1 kopieren und die Region ablesen.
4. In der App unter **Mehr**, **Aussprache prüfen** beides eintragen und **Verbindung testen** antippen.

Beim Sprechen mit Pelle steht danach unter jedem Satz eine Bewertung für jedes Wort. Die Aufnahmen gehen dafür an Microsoft. **Auch dieser Schlüssel gehört nie in dieses Repository.**

## Anmeldung und Konto

Die App öffnet sich nur nach einer Anmeldung mit E-Mail-Adresse und Passwort, einmal pro Gerät. Danach sichert sie den Lernstand von selbst und führt mehrere Geräte zusammen: Für jedes Wort und jede Lektion gilt der neuere Stand. API-Schlüssel und Einstellungen gehen nie ins Konto. Angemeldete Geräte funktionieren auch ohne Internet.

Dahinter steht das Firebase-Projekt `prata-svenska-79f28` im kostenlosen Tarif *Spark*. Einmalig nötig in der [Firebase-Konsole](https://console.firebase.google.com/):

1. **Security**, **Authentication**, **Sign-in method**: *Email/Password* einschalten.
2. **Databases & Storage**, **Firestore**: Datenbank `(default)` anlegen, Standort Frankfurt (`europe-west3`), *Production mode*.
3. In Firestore unter **Rules** diese Zugriffsregeln einfügen und veröffentlichen. Ohne sie wird nichts gespeichert:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /staende/{uid}/{rest=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

Die Kennungen in `konto.js` sind öffentlich und kein Geheimnis, auch wenn GitHub sie als „Google API Key“ meldet. Den Schutz übernehmen die Regeln. Geheim wäre nur eine Datei von der Seite *Service accounts*, sie wird nicht gebraucht und gehört nie hierher.

**Registrieren abschalten.** Unter **Authentication**, **Settings**, **User actions** die Option *Enable create (sign-up)* ausschalten. Ohne diesen Schritt können sich Fachkundige über Firebase selbst ein Konto anlegen.

**Jemanden hereinlassen.** Unter **Authentication**, **Users**, **Add user** E-Mail-Adresse und ein vorläufiges Passwort eintragen. Mit *Passwort vergessen* im Anmeldefenster setzt die Person ihr eigenes. **Zugang entziehen:** dort das Konto deaktivieren oder löschen. Das Gerät wird beim nächsten Start mit Internet abgemeldet. Nutzen auch andere die App, gehört eine Datenschutzerklärung dazu, denn dann werden ihre E-Mail-Adressen und Lernstände bei Google gespeichert.

**Grenze des Schutzes.** Die Anmeldung schützt die App und die Lernstände, nicht die Dateien in diesem öffentlichen Repository. Hierher gehört deshalb nie etwas Geheimes oder Persönliches.

## Fortschritt sichern

Unter **Mehr** lässt sich jederzeit eine Sicherungsdatei speichern und wieder laden. API-Schlüssel sind darin nie enthalten.

Freiwillig geht es auch automatisch. Dafür braucht es ein **zweites, privates** Repository und unter github.com **Settings**, **Developer settings**, **Personal access tokens**, **Fine-grained tokens** einen Zugriffsschlüssel, der nur für dieses eine Repository gilt (*Only select repositories*) und bei *Contents* das Recht *Read and write* hat. Beides in der App unter **Mehr** bei der Sicherung eintragen. Der Schlüssel bleibt auf dem Gerät und gehört nie in dieses öffentliche Repository.

## Neue Fassung einspielen

1. In der App unter **Mehr** zur Sicherheit eine Sicherung speichern.
2. Im Repository der App **Add file**, **Upload files** antippen und alle Dateien aus dem entpackten Ordner auswählen. Gleichnamige Dateien werden ersetzt, gelöscht werden muss nichts.
3. Warten, bis alle Dateien geladen sind, dann **Commit changes**.
4. Nach ein bis zwei Minuten die App auf dem iPad mit Internet öffnen, einmal ganz schließen und wieder öffnen. Der Lernstand bleibt erhalten. Einige Minuten online bleiben, bis neue Aufnahmen für den Offline-Betrieb geladen sind (beim ersten Mal rund 91 MB).

## Wortschatz und Niveaus

Der Wortschatz umfasst 1970 Wörter: 886 für A1, 810 für A2 und 274 für B1. Grundlage der Einteilung ist das Raster zur Selbstbeurteilung des Gemeinsamen Europäischen Referenzrahmens. A1: ich selbst, Familie, Wohnen, konkrete Dinge um mich herum, Formulare, Schilder, Postkarten. A2: Einkaufen, Arbeit und Ausbildung, nähere Umgebung, Gesundheit, Fahrpläne und Speisekarten, kurze Mitteilungen, Vergangenes. Das Raster enthält keine Wortliste, die Zuordnung der einzelnen Wörter wurde für diese App getroffen.

## Eigene Anpassungen am Wortschatz

Eigene Wörter gibt man am einfachsten in der App ein: **Wörter**, **Eigenes Wort**. Sie liegen auf dem iPad und in den Sicherungen, nicht in diesem Repository.

## Sprechtempo

Hörstücke und Lesetexte sind in natürlichem Tempo aufgenommen, A1 etwas ruhiger als B1. Mit **Langsamer** laufen sie langsamer. Einzelne Sätze spielt die App mit 1,15-fachem Tempo ab (`tempo` in `app.js`).

## Welche Version läuft?

In der App steht sie unter **Mehr** ganz unten. Dort lässt sich auch nach einer neuen Version suchen. Ist eine da, erscheint beim Öffnen der Knopf **Neue Version laden**.

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html`, `app.css`, `app.js` | Oberfläche und Ablauf |
| `texte.js` | Hören und Lesen |
| `grammatik.js`, `grammatik.json` | Tägliche Grammatiklektion |
| `netz.js` | Übung Wortnetz |
| `rede.js` | Redewendung des Tages und Sammlung |
| `fehler.js` | Fehlerheft |
| `wichtel.js` | Tomte bei richtigen Antworten: tanzt, macht Purzelbäume oder fährt Auto und Fahrrad, bei Fehlern schüttelt er den Kopf, unter **Mehr** abschaltbar |
| `felder.js` | Themenfelder der Wörteransicht |
| `einstufung.js` | Einstufungstest für Wörter und Grammatik |
| `pen.js` | Schreibblatt für den Apple Pencil |
| `bild.js`, `images.json` | Bilder zu den Wörtern |
| `lang.js` | Prüfung schwedischer Sätze ohne KI |
| `srs.js` | Wiederholungsabstände: Leicht in 2, dann 4, 8, 16 Tagen und so weiter, Mittel morgen, Schwer gleich noch mal |
| `konto.js` | Anmeldung und Konto bei Google Firebase |
| `cloud.js` | Freiwillige Sicherung in ein privates Repository |
| `ai.js` | Zusatzfunktion mit dem Anthropic SDK, wird nur bei eingeschalteter KI ausgeführt |
| `aussprache.js`, `speech-sdk.js` | Zusatzfunktion Aussprache mit dem Speech SDK von Microsoft, nur mit eigenem Schlüssel |
| `words.json`, `dialogs.json`, `content.json` | Wortschatz, Gespräche, Hörstücke und Lesetexte |
| `audio-1.bin` bis `audio-12.bin`, `audio.json` | Aufnahmen (aneinandergehängte MP3) und ihr Verzeichnis |
| `sw.js`, `manifest.json`, `icon-*.png` | Offline-Betrieb und Home-Bildschirm |

## Quellen

Die Aufnahmen wurden mit der Computerstimme [Supertonic 3](https://github.com/supertone-inc/supertonic) erzeugt. Wortschatz, Beispielsätze, Hörstücke, Lesetexte, Grammatiklektionen und die Einteilung in A1, A2 und B1 wurden für diese App geschrieben, sie sind keine amtliche Liste. Die Lautschrift wurde, soweit vorhanden, mit [WikiPron](https://github.com/CUNY-CL/wikipron)-Daten aus dem Wiktionary abgeglichen. Das Anthropic SDK und das Speech SDK von Microsoft stehen unter der MIT-Lizenz.

Die Bilder stammen aus [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) von Microsoft, die Zeichnungen zu Präpositionen, Flaggen, Zahlen und Wochentagen wurden für diese App gemacht. Lizenz der Fluent Emoji:

> MIT License. Copyright (c) Microsoft Corporation.
>
> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
