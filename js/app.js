"use strict";
const $ = id => document.getElementById(id);
const forma = $("rezervacija-forma");

// Sigurno ispisuje podatke bez tumačenja korisničkog sadržaja kao HTML-a.
function tekstElement(tag, tekst, klasa = "") {
  const el = document.createElement(tag);
  el.textContent = tekst;
  if (klasa) el.className = klasa;
  return el;
}

// Popunjava kartice ponude, cjenovnik i izbor nivoa iz data.js.
function prikaziPonudu() {
  podaci.ponuda.forEach(stavka => {
    const kartica = tekstElement("article", "", "service-card");
    kartica.append(tekstElement("span", stavka.ikona, "service-icon"), tekstElement("h3", stavka.naziv), tekstElement("p", stavka.opis));
    $("ponuda").append(kartica);
    const cijena = tekstElement("article", "", "price-card");
    cijena.append(tekstElement("h3", stavka.naziv), tekstElement("p", `${stavka.cijena} KM`, "price"), tekstElement("span", "45 minuta / čas"));
    $("cijene").append(cijena);
    const opcija = document.createElement("option");
    opcija.value = stavka.naziv;
    opcija.textContent = `${stavka.naziv} (${stavka.cijena} KM / 45 min)`;
    $("nivo").append(opcija);
  });
}

// Postavlja minimalni datum na današnji dan u lokalnoj vremenskoj zoni.
function postaviDatum() {
  const danas = new Date();
  const lokalni = new Date(danas.getTime() - danas.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  $("datum").min = lokalni;
}

// Provjerava obavezna polja, e-mail i da termin nije u prošlosti.
function validirajZahtjev() {
  if (!forma.checkValidity()) {
    forma.reportValidity();
    return false;
  }
  const izabrano = new Date(`${$("datum").value}T${$("vrijeme").value}:00`);
  if (Number.isNaN(izabrano.getTime()) || izabrano <= new Date()) {
    $("status").textContent = "Odaberi datum i vrijeme u budućnosti.";
    return false;
  }
  return true;
}

// Sastavlja tekst zahtjeva iz podataka forme, bez slanja na server.
function sastaviZahtjev() {
  const polja = [
    ["Ime i prezime", $("ime").value.trim()],
    ["E-mail", $("email").value.trim()],
    ["Telefon", $("telefon").value.trim() || "Nije naveden"],
    ["Nivo", $("nivo").value],
    ["Razred / godina", $("razred").value.trim()],
    ["Način održavanja", $("nacin").value],
    ["Željeni datum", $("datum").value],
    ["Željeno vrijeme", $("vrijeme").value],
    ["Gradivo / napomena", $("napomena").value.trim() || "Nije navedeno"]
  ];
  return "Poštovani,\n\nŽelim poslati zahtjev za instrukcije iz matematike.\n\n" + polja.map(([naziv, vrijednost]) => `${naziv}: ${vrijednost}`).join("\n") + "\n\nMolim vas da mi potvrdite dostupnost termina.\n\nHvala!";
}

// Priprema e-mail u korisnikovoj aplikaciji; ne tvrdi da je zahtjev poslan.
function obradiRezervaciju(event) {
  event.preventDefault();
  $("status").textContent = "";
  if (!validirajZahtjev()) return;
  const poruka = sastaviZahtjev();
  $("tekst-zahtjeva").value = poruka;
  $("rezervacija-rezultat").hidden = false;
  if (!podaci.kontaktEmail) {
    $("status").textContent = "Kontakt e-mail još nije podešen. Zahtjev nije poslan. Možeš kopirati pripremljeni tekst.";
    return;
  }
  const naslov = encodeURIComponent("Matislaganis - zahtjev za instrukcije");
  const tijelo = encodeURIComponent(poruka);
  $("status").textContent = "Otvara se e-mail aplikacija. Potrebno je kliknuti Pošalji u e-mailu; zahtjev još nije poslan.";
  window.location.href = `mailto:${podaci.kontaktEmail}?subject=${naslov}&body=${tijelo}`;
}

// Kopira pripremljeni tekst, uz rezervni postupak kada Clipboard API nije dostupan.
async function kopirajZahtjev() {
  const polje = $("tekst-zahtjeva");
  try {
    await navigator.clipboard.writeText(polje.value);
    $("status").textContent = "Tekst je kopiran.";
  } catch {
    polje.focus(); polje.select();
    $("status").textContent = "Označen je tekst. Kopiraj ga pomoću Ctrl+C ili opcije Kopiraj.";
  }
}

// Otvara ili zatvara mobilni meni.
function promijeniMeni() {
  const dugme = document.querySelector(".menu-toggle");
  const otvoren = dugme.getAttribute("aria-expanded") === "true";
  dugme.setAttribute("aria-expanded", String(!otvoren));
  $("nav-links").classList.toggle("open", !otvoren);
}

prikaziPonudu();
postaviDatum();
$("godina").textContent = new Date().getFullYear();
forma.addEventListener("submit", obradiRezervaciju);
$("kopiraj").addEventListener("click", kopirajZahtjev);
document.querySelector(".menu-toggle").addEventListener("click", promijeniMeni);
document.querySelectorAll(".nav-links a").forEach(link => link.addEventListener("click", () => {
  $("nav-links").classList.remove("open");
  document.querySelector(".menu-toggle").setAttribute("aria-expanded", "false");
}));
if (podaci.kontaktEmail) $("kontakt-info").textContent = `E-mail: ${podaci.kontaktEmail}`;
