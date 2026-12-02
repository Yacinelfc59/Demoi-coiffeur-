/* =========================================================
   Salon Karim — script du site (démo Rapidbot)
   👉 Pour adapter le site à un vrai client, modifiez surtout
      le bloc CONFIG ci-dessous : nom, téléphone, adresse,
      horaires et tarifs. Tout le reste se met à jour seul.
   ========================================================= */
const CONFIG = {
  name: "Salon Karim",
  phone: "03 28 00 00 00",
  address: "12 rue du Port, 59140 Dunkerque",
  mapsQuery: "Dunkerque, France",

  // Horaires : 0 = dimanche, 1 = lundi … 6 = samedi.
  // Chaque jour : liste de plages ["début", "fin"]. Liste vide = fermé.
  hours: {
    1: [["14:00", "19:00"]],
    2: [["09:00", "12:30"], ["13:30", "19:00"]],
    3: [["09:00", "12:30"], ["13:30", "19:00"]],
    4: [["09:00", "12:30"], ["13:30", "19:00"]],
    5: [["09:00", "19:00"]],
    6: [["08:30", "18:00"]],
    0: []
  },
  slotMinutes: 30,      // intervalle entre deux créneaux
  daysAhead: 14,        // nombre de jours proposés à la réservation

  // Tarifs : regroupés par catégorie. "from: true" affiche « dès ».
  services: [
    { group: "Homme", items: [
      { id: "homme",       name: "Coupe homme",           desc: "Shampoing, coupe, coiffage",         price: 22, duration: 30 },
      { id: "homme-barbe", name: "Coupe + barbe",         desc: "La formule complète",                price: 32, duration: 45 },
      { id: "barbe",       name: "Barbe",                 desc: "Taille, rasoir, serviette chaude",   price: 15, duration: 20 }
    ]},
    { group: "Femme", items: [
      { id: "femme",       name: "Coupe femme",           desc: "Shampoing, coupe, brushing",         price: 42, duration: 60 },
      { id: "brushing",    name: "Brushing",              desc: "Cheveux courts à longs",             price: 28, duration: 30 }
    ]},
    { group: "Couleur", items: [
      { id: "couleur",     name: "Couleur",               desc: "Coloration racines ou complète",     price: 55, duration: 90, from: true },
      { id: "balayage",    name: "Balayage / mèches",     desc: "Effet naturel et lumineux",          price: 85, duration: 120, from: true }
    ]},
    { group: "Enfant", items: [
      { id: "enfant",      name: "Coupe enfant",          desc: "Moins de 12 ans",                    price: 14, duration: 20 },
      { id: "etudiant",    name: "Coupe étudiant",        desc: "Sur présentation de la carte",       price: 18, duration: 30 }
    ]}
  ]
};

/* ---------------------------------------------------------
   Utilitaires
   --------------------------------------------------------- */
document.documentElement.classList.add("js");
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const DAY_NAMES = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const allServices = CONFIG.services.flatMap(g => g.items);
const euro = (s) => (s.from ? "dès " : "") + s.price + " €";
const toMin = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
const toHHMM = (min) => `${String(Math.floor(min / 60)).padStart(2, "0")}h${String(min % 60).padStart(2, "0")}`;
const fmtRange = ([a, b]) => `${a.replace(":", "h")} – ${b.replace(":", "h")}`;
const esc = (t) => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const dateLong = (d) => d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

/* ---------------------------------------------------------
   Contenu issu de CONFIG (nom, adresse, tarifs, horaires)
   --------------------------------------------------------- */
function fillContent() {
  $$("[data-config=name]").forEach(el => (el.textContent = CONFIG.name));
  $("#address").textContent = CONFIG.address;
  const phoneLink = $("#phone-link");
  phoneLink.textContent = CONFIG.phone;
  phoneLink.href = "tel:" + CONFIG.phone.replace(/\s/g, "").replace(/^0/, "+33");
  $("#directions").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(CONFIG.address);
  $("#year").textContent = new Date().getFullYear();

  // Tarifs
  $("#pricing").innerHTML = CONFIG.services.map(g => `
    <div class="price-group">
      <h3>${esc(g.group)}</h3>
      ${g.items.map(s => `
        <div class="price-row">
          <span class="price-row__name">${esc(s.name)}<span class="price-row__desc">${esc(s.desc)} · ${s.duration} min</span></span>
          <span class="price-row__dots"></span>
          <span class="price-row__price">${s.from ? "<small>dès</small>" : ""}${s.price} €</span>
        </div>`).join("")}
    </div>`).join("");

  // Horaires
  const today = new Date().getDay();
  $("#hours tbody").innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => {
    const r = CONFIG.hours[d];
    const val = r.length ? r.map(fmtRange).join("<br>") : '<span class="closed">Fermé</span>';
    return `<tr class="${d === today ? "is-today" : ""}"><th scope="row">${DAY_NAMES[d][0].toUpperCase() + DAY_NAMES[d].slice(1)}${d === today ? " · aujourd'hui" : ""}</th><td>${val}</td></tr>`;
  }).join("");
}

/* ---------------------------------------------------------
   En-tête : menu burger
   --------------------------------------------------------- */
function initNav() {
  const burger = $("#burger"), nav = $("#nav");
  const close = () => { nav.classList.remove("is-open"); burger.setAttribute("aria-expanded", "false"); burger.setAttribute("aria-label", "Ouvrir le menu"); };
  burger.addEventListener("click", () => {
    const open = !nav.classList.contains("is-open");
    nav.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
  });
  $$("a", nav).forEach(a => a.addEventListener("click", close));
  document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  window.addEventListener("resize", () => { if (window.innerWidth >= 900) close(); });
}

/* ---------------------------------------------------------
   Animations légères au défilement
   --------------------------------------------------------- */
function initReveal() {
  const els = $$(".reveal");
  if (!("IntersectionObserver" in window)) { els.forEach(el => el.classList.add("is-visible")); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  // petit décalage en cascade pour les éléments d'une même grille
  els.forEach(el => {
    const sibs = [...el.parentElement.children].filter(c => c.classList.contains("reveal"));
    el.style.transitionDelay = Math.min(sibs.indexOf(el), 5) * 70 + "ms";
    io.observe(el);
  });
}

/* ---------------------------------------------------------
   Réservation (simulée, sans serveur)
   --------------------------------------------------------- */
const booking = { service: null, date: null, time: null };

// Générateur pseudo-aléatoire stable : un même jour affiche toujours les mêmes créneaux pris.
function seeded(seed) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function slotsFor(date, duration) {
  const ranges = CONFIG.hours[date.getDay()] || [];
  const rand = seeded(date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate());
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  const nowMin = now.getHours() * 60 + now.getMinutes() + 30; // pas de réservation dans les 30 min
  const out = [];
  ranges.forEach(([a, b]) => {
    for (let t = toMin(a); t + duration <= toMin(b); t += CONFIG.slotMinutes) {
      const taken = rand() < 0.38;
      out.push({ t, free: !taken && !(isToday && t < nowMin) });
    }
  });
  return out;
}

function goStep(n) {
  $$(".booking__panel").forEach(p => p.classList.toggle("is-active", p.dataset.step == n));
  $$("[data-step-dot]").forEach(li => {
    const k = Number(li.dataset.stepDot);
    li.classList.toggle("is-active", k === n);
    li.classList.toggle("is-done", k < n);
  });
  const legend = $(`.booking__panel[data-step="${n}"] .booking__legend`);
  if (legend) { legend.setAttribute("tabindex", "-1"); legend.focus({ preventScroll: true }); }
  const top = $("#booking").getBoundingClientRect().top;
  if (top < 0 || top > window.innerHeight * 0.6) $("#reservation").scrollIntoView({ behavior: "smooth" });
}

function renderServices() {
  $("#service-choices").innerHTML = allServices.map(s => `
    <button type="button" class="choice" data-service="${s.id}">
      <span><strong>${esc(s.name)}</strong><small>${s.duration} min</small></span>
      <span class="choice__price">${euro(s)}</span>
    </button>`).join("");
  $$("#service-choices .choice").forEach(btn => btn.addEventListener("click", () => {
    booking.service = allServices.find(s => s.id === btn.dataset.service);
    booking.date = booking.time = null;
    renderDays();
    $("#slots-wrap").hidden = true;
    $("#to-step-3").disabled = true;
    goStep(2);
  }));
}

function renderDays() {
  const wrap = $("#day-choices");
  const start = new Date(); start.setHours(0, 0, 0, 0);
  let html = "";
  for (let i = 0; i < CONFIG.daysAhead; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    const hasFree = slotsFor(d, booking.service.duration).some(s => s.free);
    const label = i === 0 ? "auj." : i === 1 ? "demain" : d.toLocaleDateString("fr-FR", { weekday: "short" }).replace(".", "");
    html += `<button type="button" class="day" role="radio" aria-checked="false" data-date="${d.toISOString()}" ${hasFree ? "" : "disabled"}
      aria-label="${dateLong(d)}${hasFree ? "" : ", complet ou fermé"}">
      <small>${label}</small><strong>${d.getDate()}</strong><small>${d.toLocaleDateString("fr-FR", { month: "short" }).replace(".", "")}</small></button>`;
  }
  wrap.innerHTML = html;
  $$(".day", wrap).forEach(btn => btn.addEventListener("click", () => {
    $$(".day", wrap).forEach(b => b.setAttribute("aria-checked", "false"));
    btn.setAttribute("aria-checked", "true");
    booking.date = new Date(btn.dataset.date);
    booking.time = null;
    $("#to-step-3").disabled = true;
    renderSlots();
  }));
}

function renderSlots() {
  const wrap = $("#slot-choices");
  const slots = slotsFor(booking.date, booking.service.duration);
  $("#slots-title").textContent = "Créneaux disponibles — " + dateLong(booking.date);
  wrap.innerHTML = slots.length
    ? slots.map(s => `<button type="button" class="slot" role="radio" aria-checked="false" data-t="${s.t}" ${s.free ? "" : "disabled"} aria-label="${toHHMM(s.t)}${s.free ? "" : ", déjà réservé"}">${toHHMM(s.t)}</button>`).join("")
    : '<p class="slots__empty">Aucun créneau ce jour-là.</p>';
  $("#slots-wrap").hidden = false;
  $$(".slot", wrap).forEach(btn => btn.addEventListener("click", () => {
    $$(".slot", wrap).forEach(b => b.setAttribute("aria-checked", "false"));
    btn.setAttribute("aria-checked", "true");
    booking.time = Number(btn.dataset.t);
    $("#to-step-3").disabled = false;
  }));
}

function initBooking() {
  renderServices();
  $$("[data-back]").forEach(b => b.addEventListener("click", () => {
    const current = Number($(".booking__panel.is-active").dataset.step);
    goStep(Math.max(1, current - 1));
  }));
  $("#to-step-3").addEventListener("click", () => {
    const s = booking.service;
    $("#recap").innerHTML = `
      <p><strong>${esc(s.name)}</strong> · ${euro(s)} · ${s.duration} min</p>
      <p>Le ${dateLong(booking.date)} à <strong>${toHHMM(booking.time)}</strong></p>`;
    goStep(3);
  });

  $("#booking-form").addEventListener("submit", e => {
    e.preventDefault();
    const name = $("#b-name"), phone = $("#b-phone"), err = $("#form-error");
    const okName = name.value.trim().length >= 2;
    const okPhone = /^(\+33\s?|0)[1-9](\s?\.?-?\d{2}){4}$/.test(phone.value.trim());
    name.setAttribute("aria-invalid", String(!okName));
    phone.setAttribute("aria-invalid", String(!okPhone));
    if (!okName || !okPhone) {
      err.textContent = !okName ? "Merci d'indiquer votre nom." : "Merci d'indiquer un numéro de téléphone valide (ex. : 06 12 34 56 78).";
      (!okName ? name : phone).focus();
      return;
    }
    err.textContent = "";
    const first = esc(name.value.trim().split(" ")[0]);
    $("#confirm-text").innerHTML = `Merci ${first}, votre rendez-vous <strong>${esc(booking.service.name)}</strong> est confirmé
      le <strong>${dateLong(booking.date)} à ${toHHMM(booking.time)}</strong>.<br>À très vite chez ${esc(CONFIG.name)}&nbsp;!`;
    $("#booking-form").hidden = true;
    $(".booking__steps").hidden = true;
    const c = $("#confirm"); c.hidden = false; c.focus();
  });

  $("#booking-reset").addEventListener("click", () => {
    booking.service = booking.date = booking.time = null;
    $("#booking-form").reset();
    $("#booking-form").hidden = false;
    $(".booking__steps").hidden = false;
    $("#confirm").hidden = true;
    goStep(1);
  });
}

/* ---------------------------------------------------------
   Chatbot de démonstration (réponses préparées)
   --------------------------------------------------------- */
function openingSummary() {
  return [1, 2, 3, 4, 5, 6, 0].map(d => {
    const r = CONFIG.hours[d];
    return `• ${DAY_NAMES[d][0].toUpperCase() + DAY_NAMES[d].slice(1)} : ${r.length ? r.map(fmtRange).join(" / ") : "fermé"}`;
  }).join("\n");
}
function isOpenNow() {
  const n = new Date(), m = n.getHours() * 60 + n.getMinutes();
  return (CONFIG.hours[n.getDay()] || []).some(([a, b]) => m >= toMin(a) && m < toMin(b));
}
const priceOf = (id) => euro(allServices.find(s => s.id === id));

const INTENTS = [
  { keys: ["bonjour", "salut", "hello", "coucou", "bonsoir", "hey"],
    reply: () => "Bonjour 👋 Je peux vous renseigner sur nos horaires, nos tarifs, l'adresse ou vous aider à réserver. Que puis-je faire pour vous ?" },
  { keys: ["horaire", "heure", "ouvert", "ouvre", "ferme", "fermé", "dimanche", "lundi", "samedi", "quand"],
    reply: () => `${isOpenNow() ? "✅ Nous sommes ouverts en ce moment." : "Nous sommes fermés en ce moment."}\n\nNos horaires :\n${openingSummary()}` },
  { keys: ["barbe", "rasage", "rasoir"],
    reply: () => `La taille de barbe est à ${priceOf("barbe")} (rasoir et serviette chaude inclus). En formule coupe + barbe : ${priceOf("homme-barbe")}.` },
  { keys: ["couleur", "coloration", "balayage", "mèche", "meche", "blond", "teinture"],
    reply: () => `Couleur : ${priceOf("couleur")}. Balayage / mèches : ${priceOf("balayage")}. Le prix final dépend de la longueur ; on fait un diagnostic gratuit avant de commencer.` },
  { keys: ["enfant", "fils", "fille", "bébé", "bebe", "petit", "ado"],
    reply: () => `La coupe enfant (moins de 12 ans) est à ${priceOf("enfant")}. Les étudiants bénéficient d'un tarif à ${priceOf("etudiant")}.` },
  { keys: ["femme", "brushing", "carré", "carre"],
    reply: () => `Coupe femme (shampoing, coupe, brushing) : ${priceOf("femme")}. Brushing seul : ${priceOf("brushing")}.` },
  { keys: ["homme", "dégradé", "degrade", "fade"],
    reply: () => `Coupe homme : ${priceOf("homme")}. Coupe + barbe : ${priceOf("homme-barbe")}.` },
  { keys: ["prix", "tarif", "combien", "coût", "cout", "cher", "€", "euro"], weight: 0.5,
    reply: () => `Voici nos principaux tarifs :\n• Coupe homme : ${priceOf("homme")}\n• Coupe femme : ${priceOf("femme")}\n• Barbe : ${priceOf("barbe")}\n• Couleur : ${priceOf("couleur")}\n• Enfant : ${priceOf("enfant")}\n\nTous les tarifs sont dans la rubrique <a href="#tarifs" data-close-chat>Tarifs</a>.` },
  { keys: ["réserv", "reserv", "rendez", "rdv", "dispo", "créneau", "creneau", "place", "prendre"],
    reply: () => `Vous pouvez réserver en ligne 24h/24 : choisissez la prestation, le jour puis l'heure. C'est confirmé tout de suite.\n\n👉 <a href="#reservation" data-close-chat>Réserver maintenant</a>` },
  { keys: ["adresse", "où", "ou se", "situé", "situe", "trouver", "venir", "parking", "garer", "itinéraire", "plan"],
    reply: () => `Nous sommes au ${CONFIG.address}. Stationnement facile dans les rues voisines.\n\n📍 <a href="#contact" data-close-chat>Voir la carte</a>` },
  { keys: ["téléphone", "telephone", "appeler", "numéro", "numero", "contact", "joindre"],
    reply: () => `Vous pouvez nous appeler au ${CONFIG.phone} pendant les heures d'ouverture.` },
  { keys: ["paiement", "carte", "espèce", "espece", "cb", "payer", "chèque"],
    reply: () => "Nous acceptons la carte bancaire (y compris sans contact), les espèces et Apple Pay / Google Pay." },
  { keys: ["merci", "super", "parfait", "top", "génial", "genial"],
    reply: () => "Avec plaisir ! 😊 À bientôt au salon." },
  { keys: ["au revoir", "bye", "ciao"],
    reply: () => "Au revoir et à bientôt ✂️" }
];

function answer(text) {
  const t = text.toLowerCase().normalize("NFC");
  let best = null, score = 0;
  for (const intent of INTENTS) {
    const s = intent.keys.reduce((n, k) => n + (t.includes(k) ? (intent.weight || 1) : 0), 0);
    if (s > score) { score = s; best = intent; }
  }
  return best ? best.reply()
    : "Je n'ai pas bien compris 🤔 Je peux vous répondre sur les horaires, les prix, la réservation ou l'adresse. Vous pouvez aussi appeler le salon au " + CONFIG.phone + ".";
}

function initChat() {
  const root = $("#chat"), panel = $("#chat-panel"), toggle = $("#chat-toggle"),
        body = $("#chat-body"), form = $("#chat-form"), input = $("#chat-input"), chips = $("#chat-chips");
  let started = false;

  const addMsg = (html, who) => {
    const m = document.createElement("div");
    m.className = "msg msg--" + who;
    m.innerHTML = html;
    body.appendChild(m);
    body.scrollTop = body.scrollHeight;
  };
  const botSay = (html, delay = 650) => {
    const typing = document.createElement("div");
    typing.className = "msg msg--bot typing";
    typing.setAttribute("aria-label", "L'assistant écrit…");
    typing.innerHTML = "<span></span><span></span><span></span>";
    body.appendChild(typing); body.scrollTop = body.scrollHeight;
    setTimeout(() => { typing.remove(); addMsg(html, "bot"); }, delay);
  };
  const ask = (q) => { addMsg(esc(q), "user"); botSay(answer(q)); };

  const open = (state) => {
    panel.hidden = !state;
    root.classList.toggle("is-open", state);
    toggle.setAttribute("aria-expanded", String(state));
    toggle.setAttribute("aria-label", state ? "Fermer l'assistant" : "Ouvrir l'assistant");
    if (state) {
      $("#chat-badge").classList.add("is-hidden");
      if (!started) {
        started = true;
        botSay(`Bonjour 👋 Bienvenue chez ${esc(CONFIG.name)} ! Je réponds à vos questions sur les horaires, les prix, la réservation et l'adresse.`, 450);
      }
      if (window.matchMedia("(min-width: 700px)").matches) setTimeout(() => input.focus(), 50);
    } else {
      toggle.focus();
    }
  };

  ["Horaires", "Prix", "Réserver", "Adresse"].forEach(label => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "chip"; b.textContent = label;
    b.addEventListener("click", () => ask(label));
    chips.appendChild(b);
  });

  toggle.addEventListener("click", () => open(panel.hidden));
  $("#chat-close").addEventListener("click", () => open(false));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) open(false); });
  $$("[data-open-chat]").forEach(b => b.addEventListener("click", () => open(true)));
  body.addEventListener("click", e => { if (e.target.closest("[data-close-chat]")) open(false); });

  form.addEventListener("submit", e => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    input.value = "";
    ask(q);
  });
}

/* ---------------------------------------------------------
   Démarrage
   --------------------------------------------------------- */
fillContent();
initNav();
initReveal();
initBooking();
initChat();
