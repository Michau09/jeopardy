const spielerliste = document.querySelector("#spielerliste");
const spielbrett = document.querySelector("#spielbrett");
const start = document.querySelector("#start");
const frageAnzeige = document.querySelector("#frage");
const aufloesenKnopf = document.querySelector("#aufloesen-knopf");
const antwortAnzeige = document.querySelector("#antwort");
const nameEingabe = document.querySelector("#eingabefeld");
const hinzufuegenKnopf = document.querySelector("#hinzufuegen");
const startenKnopf = document.querySelector("#spielstart");
const antwortKnoepfe = document.querySelector("#antwort-knoepfe");
const richtigKnopf = document.querySelector("#richtig-knopf");
const falschKnopf = document.querySelector("#falsch-knopf");
const kategoriePunkte = document.querySelector("#kategorie-punkte");
const fragebildschirm = document.querySelector("#fragebildschirm");
const weiterKnopf = document.querySelector("#weiter-knopf");

// aktuelle ausgewählte Frage
let aktuelleFrage = null;
// aktuelle Punkte zum Hinzufügen
let aktuellePunkte = 0;
// aktueller Spieler
let aktuellerSpielerIndex = 0;
// aktueller antwortender Spieler
let antwortenderSpieler = null;
// aktuelle Runde
let rundenIndex = 0;
// alle Spieler, die falsch geantwortet haben
let falschSpieler = [];
// alle Spieler im Spiel
const alleSpieler = [];

spielbrettAufbauen();

// Hinzufügen Button
hinzufuegenKnopf.addEventListener("click", () => {
    spielerHinzufuegen();
});

// Hinzufügen Enter
nameEingabe.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") {
        return;    
    } 
    
    spielerHinzufuegen();
});

// Start Button
startenKnopf.addEventListener("click", () => {
    // auf mind. 2 Spieler prüfen
    if (alleSpieler.length <= 1) {
        return;
    }

    // Start ausblenden, Brett einblenden
    start.classList.add("versteckt");
    spielbrett.classList.remove("versteckt");
    amZugAnzeigen();
});

// Antwort Button
aufloesenKnopf.addEventListener("click", () => {
    if (aktuelleFrage === null) {
        return;
    }
    frageAufloesen();
});

// Richtig Button
richtigKnopf.addEventListener("click", () => {
    // Prüfen ob Frage offen und Spieler noch antworten darf
    if (aktuelleFrage === null || antwortenderSpieler === null) {
        return;
    }
    // Punktestand erhöhen
    antwortenderSpieler.punktestand += aktuellePunkte;
    spielerlisteAktualisieren();
    frageAufloesen();
});

// Falsch Button
falschKnopf.addEventListener("click", () => {
    // Prüfen ob Frage offen und Spieler noch antworten darf
    if (aktuelleFrage === null || antwortenderSpieler === null) {
        return;
    }

    // Punktestand verringern
    antwortenderSpieler.punktestand -= aktuellePunkte / 2;
    falschSpieler.push(antwortenderSpieler);
    spielerlisteAktualisieren();
    antwortenderSpieler = null;
    antwortetAnzeigen();
});

// Weiter Button
weiterKnopf.addEventListener("click", () => {
    const offeneFragen = document.querySelectorAll(".punktefeld:not(.gespielt)");
    
    // Prüfen ob alle Fragen gespielt 
    if (offeneFragen.length === 0) {
        // auf Runde prüfen oder Sieger*innen anzeigen
        if ((alleRunden.length - 1) > rundenIndex) {
            rundenIndex++;
            spielbrettAufbauen();
        } else {
            gewinnerAnzeigen();
            kategoriePunkte.classList.add("versteckt");
            antwortAnzeige.classList.add("versteckt");
            weiterKnopf.classList.add("versteckt");
            return;
        }
    }
    fragebildschirm.classList.add("versteckt");
    weiterKnopf.classList.add("versteckt");
    spielbrett.classList.remove("versteckt");
});

/**
 * Baut ein Spielbrett auf
 */
function spielbrettAufbauen() {
    spielbrett.textContent = "";
    alleRunden[rundenIndex].alleKategorien.forEach(kategorie => {
        // neues div erzeugen
        const kategorieFeld = document.createElement("div");
        // Text reinschreiben
        kategorieFeld.textContent = kategorie.name;
        // class vergeben
        kategorieFeld.classList.add("kategorie");
        // in Container hängen
        spielbrett.appendChild(kategorieFeld);

        kategorie.fragen.forEach(frage => {
            // neues div erzeugen
            const punkteFeld = document.createElement("div");
            // Text reinschreiben
            punkteFeld.textContent = frage.punkte;
            // class vergeben
            punkteFeld.classList.add("punktefeld");

            // Punktefeld
            punkteFeld.addEventListener("click", () => {
                // Prüfen auf gespieltes Feld und Frage noch offen
                if (punkteFeld.classList.contains("gespielt") || aktuelleFrage !== null) {
                    return;
                }
                falschSpieler = [];
                antwortenderSpieler = alleSpieler[aktuellerSpielerIndex];
                antwortetAnzeigen();
                // Frage vom Punktefeld einblenden
                spielbrett.classList.add("versteckt");
                fragebildschirm.classList.remove("versteckt");

                antwortKnoepfe.classList.remove("versteckt");
                antwortAnzeige.classList.add("versteckt");
                frageAnzeige.textContent = frage.fragetext;
                aktuelleFrage = frage;
                antwortAnzeige.textContent = "";
                punkteFeld.classList.add("gespielt");
                //Prüfen ob doppelte Punkte
                aktuellePunkte = aktuelleFrage.punkte;
                if (punkteFeld.classList.contains("doppelt")) {
                    aktuellePunkte = aktuelleFrage.punkte * 2;
                }
                kategoriePunkte.textContent = kategorie.name + ": " + aktuellePunkte;
            });

            // in Container hängen
            spielbrett.appendChild(punkteFeld);
        });
    });
}

/**
 * Fügt einen Spieler hinzu mit Name, Punktestand
 */
function spielerHinzufuegen() {
    const spielerName = nameEingabe.value.trim();
    nameEingabe.focus();
    // auf leeres Feld prüfen
    if(spielerName === "" ) {
        return;
    }

    // Spielerfeld aufbauen
    const spieler = { name: spielerName, punktestand: 0};
    alleSpieler.push(spieler);
    spielerFeldBauen(spieler);
    nameEingabe.value = "";
}

/**
 * Baut das Feld für einen Spieler auf mit Name, Punktestand
 * @param spieler 
 */
function spielerFeldBauen(spieler) {
    // Feld selbst
    const spielerFeld = document.createElement("div");
    spielerFeld.classList.add("spieler");

    // Text
    const spielerText = document.createElement("div");
    spielerText.textContent = punktestandText(spieler);
    spielerText.classList.add("spielerText");

    // in Feld hängen
    spielerFeld.appendChild(spielerText);
    spielerliste.appendChild(spielerFeld);

    // Antwort Button
    spielerFeld.addEventListener("click", () => {
        if (aktuelleFrage === null || antwortenderSpieler !== null || falschSpieler.includes(spieler)) {
            return;    
        }

        antwortenderSpieler = spieler;
        antwortetAnzeigen();
    });
}

/** 
* Spielerfeld Text zusammensetzen
* @param spieler Spieler
* @return Spielername: Punktestand
*/
function punktestandText(spieler) {
    return spieler.name + ": " + spieler.punktestand;
}

/**
 * Ermitteln des Gewinners und einblenden
 */
function gewinnerAnzeigen() {
    let hoechsterPunktestand = -Infinity;
    const alleSiegerInNamen = [];
    // Höchstpunktzahl ermitteln
    alleSpieler.forEach(spieler => {
        if (hoechsterPunktestand < spieler.punktestand) {
            hoechsterPunktestand = spieler.punktestand;
        }
    });

    // Sieger ermitteln
    alleSpieler.forEach(spieler => {
        if (hoechsterPunktestand === spieler.punktestand) {
            alleSiegerInNamen.push(spieler.name);
        }
    });

    // Sieger einblenden
    if (alleSiegerInNamen.length === 1) {
        frageAnzeige.textContent = "Sieger*in: " + alleSiegerInNamen[0] + " mit " + hoechsterPunktestand + " Punkten";
    } else {
        frageAnzeige.textContent = "Sieger*innen: " + alleSiegerInNamen.join(", ") + " mit je " + hoechsterPunktestand  + " Punkten";
    }
}

/**
 * Löst die Frage auf und blendet die Auflösen-Button aus.
 */
function frageAufloesen() {
    antwortAnzeige.classList.remove("versteckt");
    weiterKnopf.classList.remove("versteckt");
    antwortKnoepfe.classList.add("versteckt");
    antwortAnzeige.textContent = aktuelleFrage.antwort;
    aktuelleFrage = null;

    const offeneFragen = document.querySelectorAll(".punktefeld:not(.gespielt)");

    aktuellerSpielerIndex = (aktuellerSpielerIndex + 1) % alleSpieler.length;
    amZugAnzeigen();
    antwortenderSpieler = null;
    antwortetAnzeigen();

    // letzten Punktefelder doppelte Punkte
    if (offeneFragen.length > 0 && offeneFragen.length <= alleSpieler.length) {
        offeneFragen.forEach(frage => {
            if (!frage.classList.contains("doppelt")) {
                frage.classList.add("doppelt");
                frage.textContent = Number(frage.textContent) * 2;
            }
        });
    }
}

/**
 * Den aktuell am Zug spielenden Spieler anzeigen
 */
function amZugAnzeigen() {
    const alleSpielenden = document.querySelectorAll(".spieler");
    alleSpielenden.forEach((spieler, index) => {
        spieler.classList.toggle("am-zug", index === aktuellerSpielerIndex);
    });
}

/**
 * Aktualisiert die Spielerliste
 */
function spielerlisteAktualisieren() {
    const alleSpielerTexte = document.querySelectorAll(".spielerText");
    alleSpielerTexte.forEach((spielerText, index) => {
        const spieler = alleSpieler[index];
        spielerText.textContent = punktestandText(spieler);
    });
}

/**
 * Den aktuell antwortenden Spieler anzeigen nach falscher Antwort
 */
function antwortetAnzeigen() {
    const alleSpielenden = document.querySelectorAll(".spieler");
    alleSpielenden.forEach((spieler, index) => {
        const spielerDaten = alleSpieler[index];

        spieler.classList.toggle("antwortet", spielerDaten === antwortenderSpieler);

        // Auswählbar: Frage läuft, niemand antwortet, Spieler hat noch nicht falsch geantwortet
        const istAuswaehlbar =
            aktuelleFrage !== null &&
            antwortenderSpieler === null &&
            !falschSpieler.includes(spielerDaten);
        spieler.classList.toggle("auswaehlbar", istAuswaehlbar);
    });
}