"use strict";

// ==========================================
// MATIŠLAGANIŠ - GLAVNA FUNKCIONALNOST
// ==========================================


// ==========================================
// 1. HTML ELEMENTI
// ==========================================

const listaInstrukcija =
    document.getElementById("lista-instrukcija");

const listaPaketa =
    document.getElementById("lista-paketa");

const nivoSelect =
    document.getElementById("nivo");

const paketSelect =
    document.getElementById("paket");

const forma =
    document.getElementById("forma-rezervacija");

const statusPoruka =
    document.getElementById("poruka-status");


// ==========================================
// 2. POMOĆNA FUNKCIJA
// ==========================================

function napraviElement(tag, klasa, tekst) {

    const element = document.createElement(tag);

    if (klasa) {
        element.className = klasa;
    }

    if (tekst !== undefined) {
        element.textContent = tekst;
    }

    return element;
}


// ==========================================
// 3. PRIKAZ INSTRUKCIJA
// ==========================================

function prikaziInstrukcije() {

    if (!listaInstrukcija) {
        console.error(
            "Nedostaje HTML element lista-instrukcija."
        );
        return;
    }

    listaInstrukcija.replaceChildren();

    nivoi.forEach((nivo) => {

        const kartica = napraviElement(
            "article",
            "kartica"
        );

        const ikona = napraviElement(
            "div",
            "kartica-ikona",
            nivo.ikona
        );

        const naslov = napraviElement(
            "h3",
            "",
            nivo.naziv
        );

        const opis = napraviElement(
            "p",
            "",
            nivo.opis
        );

        const cijena = napraviElement(
            "span",
            "cijena",
            `${nivo.cijena} KM`
        );

        const trajanje = napraviElement(
            "p",
            "trajanje",
            `${nivo.trajanje} minuta / čas`
        );

        const dugme = napraviElement(
            "a",
            "dugme",
            "Odaberi instrukcije ✨"
        );

        dugme.href = "#rezervacija";

        dugme.addEventListener("click", () => {

            if (nivoSelect) {
                nivoSelect.value = String(nivo.id);
            }

        });

        kartica.append(
            ikona,
            naslov,
            opis,
            cijena,
            trajanje,
            dugme
        );

        listaInstrukcija.appendChild(kartica);

    });

}


// ==========================================
// 4. PRIKAZ PAKETA
// ==========================================

function prikaziPakete() {

    if (!listaPaketa) {
        console.error(
            "Nedostaje HTML element lista-paketa."
        );
        return;
    }

    listaPaketa.replaceChildren();

    paketi.forEach((paket) => {

        const kartica = napraviElement(
            "article",
            "kartica"
        );

        const ikona = napraviElement(
            "div",
            "kartica-ikona",
            paket.ikona
        );

        const naslov = napraviElement(
            "h3",
            "",
            paket.naziv
        );

        const opis = napraviElement(
            "p",
            "",
            paket.opis
        );

        const trajanje = napraviElement(
            "p",
            "trajanje",
            paket.trajanje === null
                ? "Trajanje prema dogovoru"
                : `${paket.trajanje} minuta`
        );

        const dugme = napraviElement(
            "a",
            "dugme",
            "Odaberi paket 💜"
        );

        dugme.href = "#rezervacija";

        dugme.addEventListener("click", () => {

            if (paketSelect) {
                paketSelect.value = String(paket.id);
            }

        });

        kartica.append(
            ikona,
            naslov,
            opis,
            trajanje,
            dugme
        );

        listaPaketa.appendChild(kartica);

    });

}


// ==========================================
// 5. POPUNJAVANJE OPCIJA
// ==========================================

function popuniOpcije() {

    if (!nivoSelect || !paketSelect) {

        console.error(
            "Nedostaje meni za nivo ili paket."
        );

        return;
    }

    // Uklanjamo stare opcije.

    nivoSelect.replaceChildren();
    paketSelect.replaceChildren();

    // Početna opcija za nivo.

    const pocetniNivo = document.createElement("option");

    pocetniNivo.value = "";
    pocetniNivo.textContent = "Odaberi nivo";

    nivoSelect.appendChild(pocetniNivo);

    // Dodavanje nivoa.

    nivoi.forEach((nivo) => {

        const opcija = document.createElement("option");

        opcija.value = String(nivo.id);

        opcija.textContent =
            `${nivo.naziv} - ${nivo.cijena} KM / 45 min`;

        nivoSelect.appendChild(opcija);

    });

    // Početna opcija za paket.

    const pocetniPaket = document.createElement("option");

    pocetniPaket.value = "";
    pocetniPaket.textContent = "Odaberi paket";

    paketSelect.appendChild(pocetniPaket);

    // Dodavanje paketa.

    paketi.forEach((paket) => {

        const opcija = document.createElement("option");

        opcija.value = String(paket.id);

        opcija.textContent = paket.naziv;

        paketSelect.appendChild(opcija);

    });

}


// ==========================================
// 6. POSTAVLJANJE MINIMALNOG DATUMA
// ==========================================

function postaviMinimalniDatum() {

    const datumPolje =
        document.getElementById("datum");

    if (!datumPolje) {
        return;
    }

    const danas = new Date();

    const godina = danas.getFullYear();

    const mjesec =
        String(danas.getMonth() + 1).padStart(2, "0");

    const dan =
        String(danas.getDate()).padStart(2, "0");

    datumPolje.min =
        `${godina}-${mjesec}-${dan}`;

}


// ==========================================
// 7. PRIKAZ STATUSA
// ==========================================

function prikaziStatus(tekst, tip) {

    if (!statusPoruka) {
        console.error(tekst);
        return;
    }

    statusPoruka.textContent = tekst;

    statusPoruka.className = tip;

}


// ==========================================
// 8. OBRADA REZERVACIJE - SUPABASE
// ==========================================

async function obradiRezervaciju(event) {

    event.preventDefault();

    if (!forma.reportValidity()) {
        return;
    }

    const dugme = forma.querySelector(
        'button[type="submit"]'
    );

    if (dugme.disabled) {
        return;
    }

    // Podaci iz forme.

    const ime =
        document.getElementById("ime").value.trim();

    const email =
        document.getElementById("email").value.trim();

    const telefon =
        document.getElementById("telefon").value.trim();

    const nivo_id =
        Number(nivoSelect.value);

    const paket_id =
        Number(paketSelect.value);

    const nacin =
        document.getElementById("nacin").value;

    const datum =
        document.getElementById("datum").value;

    const vrijeme =
        document.getElementById("vrijeme").value;

    const poruka =
        document.getElementById("poruka").value.trim();


    // ======================================
    // PROVJERA OBAVEZNIH PODATAKA
    // ======================================

    if (
        !ime ||
        !email ||
        !nivo_id ||
        !paket_id ||
        !nacin ||
        !datum ||
        !vrijeme
    ) {

        prikaziStatus(
            "Molimo popunite sva obavezna polja.",
            "greska"
        );

        return;
    }


    // ======================================
    // PROVJERA DATUMA I VREMENA
    // ======================================

    const odabraniDatum =
        new Date(`${datum}T${vrijeme}:00`);

    if (
        Number.isNaN(odabraniDatum.getTime()) ||
        odabraniDatum <= new Date()
    ) {

        prikaziStatus(
            "Molimo odaberite budući datum i vrijeme.",
            "greska"
        );

        return;
    }


    // ======================================
    // PROVJERA SUPABASE VEZE
    // ======================================

    if (
        typeof supabaseClient === "undefined"
    ) {

        prikaziStatus(
            "Veza s bazom nije uspostavljena. Provjerite Supabase postavke.",
            "greska"
        );

        return;
    }


    // ======================================
    // SLANJE ZAHTJEVA
    // ======================================

    dugme.disabled = true;

    dugme.textContent = "Slanje zahtjeva...";

    try {

        const { error } = await supabaseClient
            .from("upiti")
            .insert({

                ime: ime,

                email: email,

                telefon: telefon || null,

                nivo_id: nivo_id,

                paket_id: paket_id,

                nacin: nacin,

                datum: datum,

                vrijeme: vrijeme,

                poruka: poruka || null

            });


        if (error) {
            throw error;
        }


        // USPJEŠNO SLANJE

        prikaziStatus(
            "Zahtjev je uspješno poslan! 💛 Uskoro ćemo vas kontaktirati radi potvrde termina.",
            "uspjeh"
        );


        // PRAŽNJENJE FORME

        forma.reset();


    } catch (error) {

        console.error(
            "Greška pri slanju rezervacije:",
            error
        );

        prikaziStatus(
            "Zahtjev nije poslan. Molimo pokušajte ponovo.",
            "greska"
        );

    } finally {

        dugme.disabled = false;

        dugme.textContent = "Pošalji zahtjev ✨";

    }

}


// ==========================================
// 9. GODINA U PODNOŽJU
// ==========================================

function postaviGodinu() {

    const godinaElement =
        document.getElementById("godina");

    if (godinaElement) {

        godinaElement.textContent =
            new Date().getFullYear();

    }

}


// ==========================================
// 10. POKRETANJE APLIKACIJE
// ==========================================

function pokreniAplikaciju() {

    // Provjera podataka.

    if (
        typeof nivoi === "undefined" ||
        typeof paketi === "undefined"
    ) {

        console.error(
            "Datoteka data.js nije pravilno učitana."
        );

        return;
    }

    // Prikaz instrukcija.

    prikaziInstrukcije();

    // Prikaz paketa.

    prikaziPakete();

    // Popunjavanje padajućih menija.

    popuniOpcije();

    // Postavljanje minimalnog datuma.

    postaviMinimalniDatum();

    // Godina u podnožju.

    postaviGodinu();

    // Povezivanje forme.

    if (forma) {

        forma.addEventListener(
            "submit",
            obradiRezervaciju
        );

    }

    console.log(
        "Matišlaganiš je uspješno pokrenut!"
    );

}


// ==========================================
// 11. START APLIKACIJE
// ==========================================

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        pokreniAplikaciju
    );

} else {

    pokreniAplikaciju();

}
