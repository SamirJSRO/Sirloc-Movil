"use strict";

const app = document.querySelector("#app");
const dialog = document.querySelector("#action-dialog");
const announcer = document.querySelector("#announcer");
const validDemoDni = "40374767";
const dniIds = ["dni", "declaration-dni", "tracking-dni", "login-dni"];

const state = {
  screen: "splash",
  recordFrom: "",
  registrationStatus: "Vigente",
  verifiedDni: "",
  study: ["Título profesional", "Ingeniería de sistemas", "Universidad de demostración", "Lima / Perú"],
  personal: {
    names: "Ludkant Ronald",
    paternal: "Yabar",
    maternal: "Galindo",
    email: "ciudadano@ejemplo.pe",
    phone: "900 000 000",
    address: "Dirección de demostración",
    department: "Puno",
    province: "Puno",
    district: "Puno",
  },
  accepted: new Set(),
  courses: [
    ["Curso", "Gestión de proyectos", "Instituto de demostración", "80"],
    ["Taller", "Herramientas digitales", "Centro de formación", "40"],
  ],
  experience: [
    ["Entidad de demostración", "Asistente administrativo", "01/2022 - 12/2023"],
    ["Organización de ejemplo", "Soporte técnico", "03/2020 - 11/2021"],
  ],
  trackingSearched: false,
};

const stepNames = [
  "Datos personales",
  "Formación académica",
  "Experiencia laboral",
  "Declaración jurada",
  "Confirmación",
];

const declarations = [
  "Declaro que no me encuentro inscrito en el Registro de Deudores Alimentarios Morosos (REDAM).",
  "Declaro que no estoy impedido o impedida de contratar con el Estado.",
  "Declaro que la documentación y la información presentada son verdaderas.",
];

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}
function field({
  id,
  label,
  value = "",
  type = "text",
  required = false,
  hint = "",
  disabled = false,
  autocomplete = "",
  inputmode = "",
}) {
  const describedBy = hint ? ` aria-describedby="${id}-hint"` : "";
  const extra = [
    required ? " required" : "",
    disabled ? " disabled" : "",
    autocomplete ? ` autocomplete="${autocomplete}"` : "",
    inputmode ? ` inputmode="${inputmode}"` : "",
    describedBy,
  ].join("");
  return `
    <div class="field">
      <label for="${id}">${label}${required ? ' <span class="required-mark" aria-hidden="true">*</span>' : ""}</label>
      <input id="${id}" name="${id}" type="${type}" value="${escapeHTML(value)}"${extra}>
      ${hint ? `<p class="field-hint" id="${id}-hint">${hint}</p>` : ""}
    </div>`;
}

const backTargets = {
  personal: "home", academic: "personal", complementary: "academic", experience: "complementary",
  declaration: "experience", confirmation: "declaration",
};

function backTarget() {
  if (state.screen === "record-detail") return state.recordFrom || "tracking";
  if (state.screen === "chat") return state.chatFrom || "home";
  return backTargets[state.screen];
}

const screenTitles = {
  home: "SIRLOC", personal: "Datos personales", academic: "Formación académica",
  complementary: "Formación complementaria", experience: "Experiencia laboral",
  declaration: "Declaración jurada", confirmation: "Ficha de inscripción",
  tracking: "Consultar registro", "record-detail": "Ficha del registro", help: "Ayuda y contacto", vr: "Simulador VR", chat: "Asistente SIRLOC",
};

const topLevel = ["home", "tracking", "help", "vr"];
const bareScreens = ["splash", "login"];
const statusBarHTML = '<div class="statusbar" aria-hidden="true"><span>9:41</span><span class="sb-notch"></span><span>5G ▂▄▆ ▮</span></div>';
const keypadHTML = '<div class="keypad" id="keypad" hidden></div>';

function shell(content) {
  if (bareScreens.includes(state.screen)) {
    return `<div class="phone bare">${statusBarHTML}<div class="screen"><main id="main-content">${content}</main>${keypadHTML}</div><div class="home-bar" aria-hidden="true"></div></div>`;
  }
  const nav = [["home", "⌂", "Inicio", ""], ["personal", "＋", "Registrar", ""], ["tracking", "▣", "Consultar", ""], ["vr", "◉", "VR", "Simulador de realidad virtual"]];
  const back = backTarget();
  const hasNav = topLevel.includes(state.screen);
  return `
    <div class="phone${hasNav ? " has-nav" : ""}">
      ${statusBarHTML}
      <div class="screen">
        <header class="app-bar">
          ${back
            ? `<button class="icon-btn" type="button" data-screen="${back}" aria-label="Volver a la pantalla anterior">←</button>`
            : `<button class="icon-btn" type="button" data-action="open-drawer" aria-label="Abrir menú" aria-haspopup="dialog" aria-expanded="false">☰</button>`}
          <h1 id="page-title" tabindex="-1">${screenTitles[state.screen] || "SIRLOC"}</h1>
        </header>
        <main id="main-content">${content}</main>
        ${keypadHTML}
        ${hasNav ? `<nav class="bottom-nav" aria-label="Navegación principal">
          ${nav.map(([screen, icon, label, aria]) => `
            <a href="#${screen}" data-screen="${screen}"${aria ? ` aria-label="${aria}"` : ""}${screen === state.screen ? ' aria-current="page"' : ""}>
              <span class="nav-icon" aria-hidden="true">${icon}</span><span>${label}</span>
            </a>`).join("")}
        </nav>` : ""}
      </div>
      ${["home", "tracking", "help"].includes(state.screen) ? `<button class="fab-chat${state.screen === "help" ? "" : " high"}" type="button" data-screen="chat" aria-label="Abrir el asistente de SIRLOC"><span aria-hidden="true">✦</span> Asistente</button>` : ""}
      <div class="home-bar" aria-hidden="true"></div>
      <div class="drawer-layer">
        <div class="scrim" data-action="close-drawer"></div>
        <aside class="drawer" role="dialog" aria-modal="true" aria-label="Menú de la aplicación">
          <div class="drawer-head">
            <span class="brand-mark" aria-hidden="true">JNE</span>
            <div class="drawer-user"><strong>Ciudadano de ejemplo</strong><small>Modo demostración</small></div>
            <button class="icon-btn" type="button" data-action="close-drawer" aria-label="Cerrar menú">✕</button>
          </div>
          <ul class="drawer-list">
            <li><a class="drawer-item" href="#chat" data-screen="chat"><span class="di-icon" aria-hidden="true">✦</span>Asistente SIRLOC</a></li>
            <li><a class="drawer-item" href="#help" data-screen="help"><span class="di-icon" aria-hidden="true">?</span>Ayuda y contacto</a></li>
            <li><button class="drawer-item" type="button" data-action="about"><span class="di-icon" aria-hidden="true">i</span>Acerca de SIRLOC</button></li>
          </ul>
          <ul class="drawer-list drawer-danger">
            <li><button class="drawer-item danger" type="button" data-action="cancel-registration"${state.registrationStatus === "Vigente" ? "" : " disabled"}><span class="di-icon" aria-hidden="true">✕</span>Solicitar cancelación</button></li>
            <li><button class="drawer-item danger" type="button" data-action="logout"><span class="di-icon" aria-hidden="true">⎋</span>Cerrar sesión</button></li>
          </ul>
          <p class="drawer-version">SIRLOC móvil · prototipo v1.0</p>
        </aside>
      </div>
    </div>`;
}

function cta(label, { screen = "", action = "", disabled = false, submit = false } = {}) {
  const attrs = submit ? 'type="submit"' : `type="button" ${screen ? `data-screen="${screen}"` : `data-action="${action}"`}`;
  return `<div class="cta"><button class="button" ${attrs}${disabled ? " disabled" : ""}>${label}</button></div>`;
}

function homePage() {
  const active = state.registrationStatus === "Vigente";
  return shell(`
    <section class="hero" aria-labelledby="hero-title">
      <p class="hero-kicker">Bienvenido(a)</p>
      <h2 id="hero-title">Registro de locadores</h2>
      <p>Tu perfil para las convocatorias del Jurado Nacional de Elecciones.</p>
    </section>
    <section class="card" aria-labelledby="status-title">
      <h2 id="status-title">Tu inscripción</h2>
      <p><span class="status${active ? "" : " cancelled"}">${state.registrationStatus}</span> · REG-2026-0042</p>
      <p class="help-text">Última actualización: 15 de octubre de 2026.</p>
      <button class="button tonal" type="button" data-screen="record-detail">Ver ficha</button>
    </section>
    <section class="card" aria-labelledby="vr-home-title">
      <h2 id="vr-home-title">Capacitación en realidad virtual</h2>
      <p>Practica la inspección de un local de votación con el simulador SIRLOC VR.</p>
      <button class="button tonal" type="button" data-screen="vr">Probar simulador</button>
    </section>
    <p class="proto-note">Prototipo con datos simulados.</p>
    ${cta("Iniciar registro", { screen: "personal" })}`);
}

function helpPage() {
  return shell(`
    <section class="card"><h2>¿Necesitas ayuda?</h2><p>El equipo de soporte puede orientarte sobre el uso del sistema.</p></section>
    <section class="card"><h2>Horario de atención</h2><p>Lunes a viernes, de 8:30 a. m. a 5:30 p. m.</p></section>`);
}

function splashPage() {
  return shell(`
    <div class="splash">
      <span class="brand-mark xl" aria-hidden="true">JNE</span>
      <h1 id="page-title" tabindex="-1">SIRLOC</h1>
      <p>Registro de locadores</p>
      <div class="spinner" role="status" aria-label="Cargando"></div>
    </div>`);
}

function loginPage() {
  return shell(`
    <div class="login-hero">
      <span class="brand-mark xl" aria-hidden="true">JNE</span>
      <h1 id="page-title" tabindex="-1">SIRLOC</h1>
      <p>Registro de locadores</p>
    </div>
    <form id="login-form" class="login-form" novalidate>
      <h2>Iniciar sesión</h2>
      ${field({ id: "login-dni", label: "DNI", required: true, inputmode: "numeric", autocomplete: "username", hint: "8 dígitos. En la demostración usa 40374767." })}
      <div class="field">
        <label for="login-password">Contraseña <span class="required-mark" aria-hidden="true">*</span></label>
        <div class="pw-wrap">
          <input id="login-password" name="login-password" type="password" autocomplete="current-password" required aria-describedby="login-password-hint">
          <button class="pw-toggle" type="button" data-action="toggle-password" aria-pressed="false">Mostrar</button>
        </div>
        <p class="field-hint" id="login-password-hint">Mínimo 6 caracteres. En la demostración vale cualquiera.</p>
      </div>
      <p class="notice error" id="login-error" role="alert" hidden></p>
      <button class="link-btn" type="button" data-action="forgot-password">¿Olvidaste tu contraseña?</button>
      ${cta("Iniciar sesión", { submit: true })}
    </form>`);
}

function registrationHeader(step) {
  return `
    <nav aria-label="Progreso del registro">
      <ol class="steps">
        ${stepNames.map((name, index) => `<li class="step${index + 1 < step ? " done" : ""}"${index + 1 === step ? ' aria-current="step"' : ""}><span class="step-label">${name}</span></li>`).join("")}
      </ol>
    </nav>
    <p class="step-text">Paso ${step} de 5</p>`;
}

function registrationPage(content, step) {
  return shell(`${registrationHeader(step)}${content}`);
}

function personalPage() {
  const verified = state.verifiedDni.length === 8;
  const d = state.personal;
  return registrationPage(`
    <form id="personal-form">
      <div class="card">
        ${field({ id: "dni", label: "Número de DNI", value: state.verifiedDni, required: true, inputmode: "numeric", autocomplete: "off", hint: "8 dígitos. En la demostración usa 40374767." })}
        <p class="notice${verified ? " success" : ""}" id="dni-status" role="status" aria-live="polite">${verified ? "Datos de demostración cargados correctamente." : "Escribe el DNI de ejemplo para continuar."}</p>
      </div>
      <section id="found-data" aria-labelledby="found-title"${verified ? "" : " hidden"}>
        <h2 id="found-title">Tus datos</h2>
        <div class="card"><dl class="data-list">
          <dt>Nombres</dt><dd>${d.names}</dd>
          <dt>Apellidos</dt><dd>${d.paternal} ${d.maternal}</dd>
          <dt>Dirección</dt><dd>${d.address}</dd>
          <dt>Ubicación</dt><dd>${d.district}, ${d.province}, ${d.department}</dd>
        </dl></div>
        <div class="card">
          ${field({ id: "email", label: "Correo electrónico", value: verified ? d.email : "", type: "email", inputmode: "email", autocomplete: "email" })}
          ${field({ id: "phone", label: "Celular", value: verified ? d.phone : "", type: "tel", autocomplete: "tel" })}
        </div>
      </section>
      <section aria-labelledby="documents-title">
        <h2 id="documents-title">Documentos</h2>
        <div class="card">
          ${field({ id: "cv-file", label: "Currículum vitae (PDF)", type: "file" })}
          ${field({ id: "identity-file", label: "Documento de identidad (PDF)", type: "file" })}
        </div>
      </section>
      ${cta("Continuar", { submit: true, disabled: !verified })}
    </form>`, 1);
}

function table(headers, rows, caption, hasIndex = true) {
  return `
    <div class="table-wrap">
      <table>
        <caption>${caption}</caption>
        <thead><tr>${headers.map((header) => `<th scope="col">${header}</th>`).join("")}</tr></thead>
        <tbody>
          ${rows.map((row, rowIndex) => `
              <tr>
                <th scope="row" data-label="${headers[0]}">${rowIndex + 1}</th>
                ${row.map((cell, cellIndex) => `<td data-label="${headers[cellIndex + 1]}">${escapeHTML(cell)}</td>`).join("")}
              </tr>`).join("")}
        </tbody>
      </table>
    </div>`;
}

function sectionNavigation(active) {
  const sections = [["academic", "Nivel de estudio"], ["complementary", "Formación complementaria"]];
  return `<nav class="section-nav" aria-label="Secciones de formación">
    ${sections.map(([screen, label]) => `<a href="#${screen}" data-screen="${screen}"${screen === active ? ' aria-current="page"' : ""}>${label}</a>`).join("")}
  </nav>`;
}

function academicPage() {
  return registrationPage(`
    ${sectionNavigation("academic")}
    ${table(["N.º", "Nivel de estudio", "Carrera", "Institución", "Ciudad / país"], [state.study], "Estudios registrados")}
    <button class="button tonal" type="button" data-action="add-study">＋ Agregar estudio</button>
    <p class="help-text">El nivel mínimo de estudios depende de cada convocatoria.</p>
    ${cta("Continuar", { screen: "complementary" })}`, 2);
}

function complementaryPage() {
  return registrationPage(`
    ${sectionNavigation("complementary")}
    ${table(["N.º", "Tipo", "Nombre de la formación", "Institución", "Horas"], state.courses, "Formación complementaria registrada")}
    <button class="button tonal" type="button" data-action="add-course">＋ Agregar formación</button>
    ${cta("Continuar", { screen: "experience" })}`, 2);
}

function experiencePage() {
  return registrationPage(`
    ${table(["N.º", "Empresa o entidad", "Función o actividad", "Periodo"], state.experience, "Experiencia profesional registrada")}
    <button class="button tonal" type="button" data-action="add-experience">＋ Agregar experiencia</button>
    ${cta("Continuar", { screen: "declaration" })}`, 3);
}

function declarationPage() {
  const valid = state.verifiedDni.length === 8;
  const allAccepted = state.accepted.size === declarations.length;
  return registrationPage(`
    <form id="declaration-form">
      <div class="card">
        ${field({ id: "declaration-dni", label: "Número de DNI", value: state.verifiedDni, required: true, inputmode: "numeric", autocomplete: "off", hint: "8 dígitos." })}
        <p class="notice${valid ? " success" : ""}" id="eligibility-status" role="status" aria-live="polite">${valid ? "Validación simulada: puedes continuar." : "Ingresa tu DNI para validar tus requisitos."}</p>
      </div>
      <fieldset class="check-list">
        <legend>Declaro bajo juramento que:</legend>
        ${declarations.map((text, index) => `
          <label class="check-row" for="declaration-${index}">
            <input id="declaration-${index}" name="declarations" type="checkbox" value="${index}"${state.accepted.has(index) ? " checked" : ""}${valid ? "" : " disabled"}>
            <span>${text}</span>
          </label>`).join("")}
      </fieldset>
      ${cta("Revisar ficha", { submit: true, disabled: !(valid && allAccepted) })}
    </form>`, 4);
}

function confirmationPage() {
  const d = state.personal;
  return registrationPage(`
    <article class="document-preview" aria-labelledby="document-title">
      <header><p class="eyebrow">Jurado Nacional de Elecciones · SIRLOC</p><h2 id="document-title">Ficha de inscripción</h2></header>
      <section aria-labelledby="summary-personal"><h3 id="summary-personal">1. Datos personales</h3>
        <dl class="data-list"><dt>Documento</dt><dd>DNI ${state.verifiedDni}</dd><dt>Nombres</dt><dd>${d.names} ${d.paternal} ${d.maternal}</dd><dt>Correo</dt><dd>${d.email}</dd></dl>
      </section>
      <section aria-labelledby="summary-academic"><h3 id="summary-academic">2. Formación académica</h3><p>${state.study[0]} · ${state.study[1]}</p></section>
      <section aria-labelledby="summary-experience"><h3 id="summary-experience">3. Experiencia laboral</h3><p>${state.experience.length} registros de demostración.</p></section>
      <section aria-labelledby="summary-declaration"><h3 id="summary-declaration">4. Declaración jurada</h3><p>Declaraciones aceptadas.</p></section>
    </article>
    <button class="button tonal" type="button" data-action="print">Imprimir o guardar como PDF</button>
    ${cta("Finalizar registro", { action: "complete-registration" })}`, 5);
}

function trackingPage() {
  const result = state.trackingSearched
    ? `<section class="card result-card" aria-labelledby="record-result-title">
        <h2 id="record-result-title" tabindex="-1">Resultado</h2>
        <dl class="data-list">
          <dt>Registro</dt><dd>REG-2026-0042</dd>
          <dt>Titular</dt><dd>Ciudadano de demostración</dd>
          <dt>Estado</dt><dd><span class="status${state.registrationStatus === "Vigente" ? "" : " cancelled"}">${state.registrationStatus}</span></dd>
          <dt>Actualizado</dt><dd>15 de octubre de 2026</dd>
        </dl>
        <button class="button tonal" type="button" data-screen="record-detail">Ver ficha del registro</button>
      </section>`
    : "";
  return shell(`
    <form id="tracking-form">
      <div class="card">${field({ id: "tracking-dni", label: "Número de DNI", value: state.verifiedDni, required: true, inputmode: "numeric", autocomplete: "off", hint: "8 dígitos. La búsqueda es simulada." })}</div>
      ${result}
      ${cta("Consultar registro", { submit: true })}
    </form>`);
}

function recordDetailPage() {
  return shell(`
    <article class="document-preview" aria-labelledby="detail-document-title">
      <header><p class="eyebrow">Jurado Nacional de Elecciones · SIRLOC</p><h2 id="detail-document-title">Ficha del registro REG-2026-0042</h2></header>
      <section><h3>Titular</h3><p>Ciudadano de demostración</p><p>Estado: <span class="status${state.registrationStatus === "Vigente" ? "" : " cancelled"}">${state.registrationStatus}</span></p></section>
      <section><h3>Información profesional</h3><p>Formación y experiencia registradas para fines de demostración.</p></section>
    </article>
    ${cta("Imprimir o guardar como PDF", { action: "print" })}`);
}

function render({ focus = true } = {}) {
  const pages = {
    home: homePage,
    personal: personalPage,
    academic: academicPage,
    complementary: complementaryPage,
    experience: experiencePage,
    declaration: declarationPage,
    confirmation: confirmationPage,
    tracking: trackingPage,
    help: helpPage,
    splash: splashPage,
    login: loginPage,
    vr: vrPage,
    chat: chatPage,
    "record-detail": recordDetailPage,
  };
  app.innerHTML = (pages[state.screen] || homePage)();
  kb.input = null;
  kb.host = null;
  setupVR();
  setupChat();
  if (focus) {
    const heading = app.querySelector("#page-title");
    heading?.focus();
  }
}

function navigate(screen) {
  state.screen = screen;
  render();
  window.scrollTo({ top: 0, behavior: "auto" });
}

function showToast(message, undo) {
  let toast = document.querySelector("#toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    document.body.append(toast);
  }
  toast.replaceChildren();
  const text = document.createElement("span");
  text.textContent = message;
  toast.append(text);
  toast.setAttribute("aria-hidden", undo ? "false" : "true");
  if (undo) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "toast-undo";
    button.textContent = undo.label;
    button.addEventListener("click", () => {
      toast.hidden = true;
      undo.run();
    });
    toast.append(button);
  }
  toast.hidden = false;
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => { toast.hidden = true; }, undo ? 7000 : 3500);
}

function notify(message, undo) {
  announcer.textContent = "";
  window.setTimeout(() => {
    announcer.textContent = message;
  }, 20);
  showToast(message, undo);
}

function openDrawer() {
  const phone = document.querySelector(".phone");
  if (!phone) return;
  phone.classList.add("drawer-open");
  phone.querySelector(".screen")?.setAttribute("inert", "");
  phone.querySelector('[data-action="open-drawer"]')?.setAttribute("aria-expanded", "true");
  phone.querySelector('.drawer [data-action="close-drawer"]')?.focus();
}

function closeDrawer(restoreFocus) {
  const phone = document.querySelector(".phone");
  if (!phone || !phone.classList.contains("drawer-open")) return;
  phone.classList.remove("drawer-open");
  phone.querySelector(".screen")?.removeAttribute("inert");
  const opener = phone.querySelector('[data-action="open-drawer"]');
  opener?.setAttribute("aria-expanded", "false");
  if (restoreFocus) opener?.focus();
}

function openAboutDialog() {
  dialog.innerHTML = `
    <div class="dialog-content">
      <h2 id="dialog-title">Acerca de SIRLOC</h2>
      <p>Prototipo móvil del Sistema Integrado de Registro de Locadores. Los datos son de demostración y no se envían a servicios externos.</p>
      <div class="dialog-actions"><button class="button" type="button" data-action="close-dialog">Entendido</button></div>
    </div>`;
  dialog.showModal();
}

function showDialog(title, body, onSubmit) {
  dialog.innerHTML = `
    <form class="dialog-content" method="dialog" id="dialog-form">
      <h2 id="dialog-title">${title}</h2>
      ${body}
      <div class="dialog-actions">
        <button class="button secondary" type="button" data-action="close-dialog">Cancelar</button>
        <button class="button" type="submit">Guardar</button>
      </div>
    </form>`;
  dialog.showModal();
  const dialogForm = dialog.querySelector("#dialog-form");
  const save = () => {
    if (!dialogForm.reportValidity()) return;
    onSubmit(new FormData(dialogForm));
    dialog.close();
    render();
    notify("El registro de demostración se agregó correctamente.");
  };
  dialogForm.addEventListener("submit", (event) => {
    event.preventDefault();
    save();
  });
  dialogForm.querySelector('[type="submit"]').addEventListener("click", (event) => {
    event.preventDefault();
    save();
  });
}

function openCancelDialog() {
  dialog.innerHTML = `
    <div class="dialog-content">
      <h2 id="dialog-title">¿Anular la inscripción?</h2>
      <p>Esta acción cambiará el estado del registro de demostración a “Anulada”. La información seguirá disponible para consulta.</p>
      <div class="dialog-actions">
        <button class="button tonal" type="button" data-action="close-dialog">Volver</button>
        <button class="button danger" type="button" data-action="confirm-cancel">Sí, anular inscripción</button>
      </div>
    </div>`;
  dialog.showModal();
  dialog.querySelector('[data-action="close-dialog"]').focus();
}

function openLogoutDialog() {
  dialog.innerHTML = `
    <div class="dialog-content">
      <h2 id="dialog-title">¿Cerrar sesión?</h2>
      <p>Tendrás que ingresar de nuevo con tu DNI y contraseña.</p>
      <div class="dialog-actions">
        <button class="button tonal" type="button" data-action="close-dialog">Cancelar</button>
        <button class="button danger" type="button" data-action="confirm-logout">Sí, cerrar sesión</button>
      </div>
    </div>`;
  dialog.showModal();
  dialog.querySelector('[data-action="close-dialog"]').focus();
}

function openForgotDialog() {
  dialog.innerHTML = `
    <div class="dialog-content">
      <h2 id="dialog-title">¿Olvidaste tu contraseña?</h2>
      <p>En esta demostración no se envían correos. Usa el DNI 40374767 y cualquier contraseña de 6 o más caracteres.</p>
      <div class="dialog-actions"><button class="button" type="button" data-action="close-dialog">Entendido</button></div>
    </div>`;
  dialog.showModal();
}

function openAddDialog(kind) {
  if (kind === "study") {
    showDialog("Agregar nivel de estudio", `
      ${field({ id: "study-level", label: "Nivel de estudio", required: true })}
      ${field({ id: "study-career", label: "Carrera profesional", required: true })}
      ${field({ id: "study-institution", label: "Institución", required: true })}`, (form) => {
      state.study = [
        form.get("study-level"),
        form.get("study-career"),
        form.get("study-institution"),
        "Ciudad de demostración",
      ];
    });
    return;
  }

  if (kind === "course") {
    showDialog("Agregar formación complementaria", `
      ${field({ id: "course-type", label: "Tipo de formación", required: true })}
      ${field({ id: "course-name", label: "Nombre de la formación", required: true })}
      ${field({ id: "course-institution", label: "Institución", required: true })}
      ${field({ id: "course-hours", label: "Total de horas", type: "number", required: true })}`, (form) => {
      state.courses.push([
        form.get("course-type"),
        form.get("course-name"),
        form.get("course-institution"),
        form.get("course-hours"),
      ]);
    });
    return;
  }

  showDialog("Agregar experiencia laboral", `
    ${field({ id: "experience-company", label: "Empresa o entidad", required: true })}
    ${field({ id: "experience-role", label: "Función o actividad", required: true })}
    ${field({ id: "experience-period", label: "Periodo (inicio - fin)", required: true })}`, (form) => {
    state.experience.push([
      form.get("experience-company"),
      form.get("experience-role"),
      form.get("experience-period"),
    ]);
  });
}

const kb = { input: null, host: null, mode: "", layer: "letters", shift: false, email: false };

const letterRows = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ñ"],
  ["z", "x", "c", "v", "b", "n", "m"],
];
const symbolRows = [
  ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
  ["-", "/", ":", ";", "(", ")", "%", "&", "@", "+"],
  [".", ",", "?", "!", "'", "_", "#"],
];

function kbMode(el) {
  if (!(el instanceof HTMLInputElement)) return "";
  if (["file", "checkbox", "radio", "button", "submit", "range", "color"].includes(el.type)) return "";
  if (el.inputMode === "numeric" || el.type === "tel" || el.type === "number") return "numeric";
  return "text";
}

function keyButton(key, label, cls = "", aria = "") {
  return `<button class="key${cls ? ` ${cls}` : ""}" type="button" data-key="${key}"${aria ? ` aria-label="${aria}"` : ""}>${label}</button>`;
}

function keyboardHTML() {
  const del = keyButton("del", "⌫", "fn", "Borrar un carácter");
  if (kb.mode === "numeric") {
    const digits = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];
    return [0, 3, 6].map((i) => `<div class="kb-row">${digits.slice(i, i + 3).map((n) => keyButton(n, n)).join("")}</div>`).join("")
      + `<div class="kb-row">${keyButton("done", "Listo", "done")}${keyButton("0", "0")}${del}</div>`;
  }
  const letters = kb.layer === "letters";
  const show = (k) => (letters && kb.shift ? k.toUpperCase() : k);
  const row = (keys) => `<div class="kb-row">${keys.map((k) => keyButton(k, show(k))).join("")}</div>`;
  const rows = letters ? letterRows : symbolRows;
  const third = letters
    ? `<div class="kb-row">${keyButton("shift", "⇧", `fn${kb.shift ? " on" : ""}`, "Mayúsculas")}${rows[2].map((k) => keyButton(k, show(k))).join("")}${del}</div>`
    : `<div class="kb-row">${rows[2].map((k) => keyButton(k, k)).join("")}${del}</div>`;
  const bottom = letters
    ? `<div class="kb-row">${keyButton("layer", "?123", "fn", "Números y símbolos")}${kb.email ? keyButton("@", "@") : keyButton(",", ",")}${keyButton("space", "espacio", "wide", "Espacio")}${keyButton(".", ".")}${keyButton("done", "Listo", "done")}</div>`
    : `<div class="kb-row">${keyButton("layer", "ABC", "fn", "Letras")}${keyButton("space", "espacio", "wide", "Espacio")}${keyButton("done", "Listo", "done")}</div>`;
  return row(rows[0]) + row(rows[1]) + third + bottom;
}

function renderKeyboard() {
  if (!kb.host) return;
  kb.host.dataset.mode = kb.mode;
  kb.host.setAttribute("role", "group");
  kb.host.setAttribute("aria-label", kb.mode === "numeric" ? "Teclado numérico simulado" : "Teclado simulado");
  kb.host.innerHTML = keyboardHTML();
  const phone = document.querySelector(".phone");
  if (phone && !kb.host.closest("dialog")) phone.style.setProperty("--kb-h", `${kb.host.offsetHeight}px`);
}

function openKeyboard(input) {
  const mode = kbMode(input);
  if (!mode || !window.matchMedia("(pointer: fine)").matches) {
    closeKeyboard();
    return;
  }
  const dlg = input.closest("dialog");
  let host;
  if (dlg) {
    host = dlg.querySelector(".keypad");
    if (!host) {
      host = document.createElement("div");
      host.className = "keypad in-dialog";
      host.hidden = true;
      dlg.append(host);
    }
  } else {
    host = document.querySelector("#keypad");
  }
  if (!host) return;
  if (kb.host && kb.host !== host) kb.host.hidden = true;
  if (kb.input !== input) {
    kb.layer = "letters";
    kb.shift = false;
  }
  kb.input = input;
  kb.host = host;
  kb.mode = mode;
  kb.email = input.type === "email" || input.inputMode === "email";
  host.hidden = false;
  if (!dlg) document.querySelector(".phone")?.classList.add("kb-open");
  renderKeyboard();
  window.requestAnimationFrame(() => input.scrollIntoView({ block: "center", behavior: "smooth" }));
}

function closeKeyboard() {
  if (kb.host) kb.host.hidden = true;
  document.querySelector(".phone")?.classList.remove("kb-open");
  kb.input = null;
  kb.host = null;
}

function pressKey(key) {
  if (key === "done") {
    closeKeyboard();
    return;
  }
  if (key === "layer") {
    kb.layer = kb.layer === "letters" ? "symbols" : "letters";
    renderKeyboard();
    return;
  }
  if (key === "shift") {
    kb.shift = !kb.shift;
    renderKeyboard();
    return;
  }
  const input = kb.input;
  if (!input) return;
  let char = key === "space" ? " " : key;
  if (kb.shift && kb.layer === "letters" && /^[a-zñ]$/.test(char)) {
    char = char.toUpperCase();
    kb.shift = false;
    renderKeyboard();
  }
  input.value = key === "del" ? input.value.slice(0, -1) : input.value + char;
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

document.addEventListener("mousedown", (event) => {
  if (event.target instanceof Element && event.target.closest("[data-key]")) event.preventDefault();
});

document.addEventListener("focusin", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement) || target.closest(".keypad")) return;
  if (target instanceof HTMLInputElement || target instanceof HTMLSelectElement) openKeyboard(target);
});

document.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const keyEl = target.closest("[data-key]");
  if (keyEl) {
    pressKey(keyEl.dataset.key);
    return;
  }
  if (target instanceof HTMLInputElement) openKeyboard(target);
});

dialog.addEventListener("close", closeKeyboard);

app.addEventListener("click", (event) => {
  const submitter = event.target instanceof Element ? event.target.closest('button[type="submit"]') : null;
  if (submitter && !submitter.disabled && submitter.form && app.contains(submitter)) {
    event.preventDefault();
    handleForm(submitter.form);
    return;
  }
  const target = event.target instanceof Element ? event.target.closest("[data-screen], [data-action]") : null;
  if (!target || target.matches(":disabled")) return;
  if (target.dataset.screen) {
    event.preventDefault();
    if (target.dataset.screen === "record-detail") state.recordFrom = state.screen;
    if (target.dataset.screen === "chat") state.chatFrom = state.screen === "chat" ? state.chatFrom : state.screen;
    navigate(target.dataset.screen);
    return;
  }

  const { action } = target.dataset;
  if (action === "open-drawer") openDrawer();
  if (action === "close-drawer") closeDrawer(true);
  if (action === "about") {
    closeDrawer(false);
    openAboutDialog();
  }
  if (action === "logout") {
    closeDrawer(false);
    openLogoutDialog();
  }
  if (action === "forgot-password") openForgotDialog();
  if (action === "toggle-password") {
    const input = document.querySelector("#login-password");
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    target.textContent = show ? "Ocultar" : "Mostrar";
    target.setAttribute("aria-pressed", String(show));
  }
  if (action === "cancel-registration") {
    closeDrawer(false);
    openCancelDialog();
  }
  if (action === "complete-registration") {
    target.disabled = true;
    target.textContent = "Procesando…";
    window.setTimeout(() => {
      navigate("home");
      notify("✓ Registro completado (demostración).");
    }, 900);
  }
  if (action === "add-study") openAddDialog("study");
  if (action === "add-course") openAddDialog("course");
  if (action === "add-experience") openAddDialog("experience");
  if (action === "print") window.print();
});

app.addEventListener("input", (event) => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement)) return;
  if (dniIds.includes(input.id)) {
    input.value = input.value.replace(/\D/g, "").slice(0, 8);
  }
  if (input.id === "dni") {
    const status = document.querySelector("#dni-status");
    const verified = input.value === validDemoDni;
    state.verifiedDni = verified ? input.value : "";
    if (status) {
      status.classList.toggle("success", verified);
      status.textContent = verified
        ? "Datos de demostración cargados correctamente."
        : input.value.length === 8
          ? "El DNI no coincide con el registro de demostración."
          : "Escribe el DNI de ejemplo para continuar.";
    }
    app.querySelector("#personal-form [type='submit']").disabled = !verified;
    const found = document.querySelector("#found-data");
    if (found) found.hidden = !verified;
    const personalFields = {
      names: "names",
      "paternal-name": "paternal",
      "maternal-name": "maternal",
      email: "email",
      phone: "phone",
      address: "address",
      department: "department",
      province: "province",
      district: "district",
    };
    for (const [id, key] of Object.entries(personalFields)) {
      const fieldInput = document.getElementById(id);
      if (fieldInput) fieldInput.value = verified ? state.personal[key] : "";
    }
  }
  if (input.id === "declaration-dni") {
    const valid = input.value === validDemoDni;
    const status = document.querySelector("#eligibility-status");
    if (status) {
      status.classList.toggle("success", valid);
      status.textContent = valid
        ? "Validación simulada: puedes continuar."
        : "Ingresa tu DNI para validar tus requisitos.";
    }
    const fieldset = app.querySelector("#declaration-form fieldset");
    if (fieldset) {
      for (const checkbox of fieldset.querySelectorAll("input")) checkbox.disabled = !valid;
    }
    const submit = app.querySelector("#declaration-form [type='submit']");
    if (submit) submit.disabled = !valid || state.accepted.size !== declarations.length;
  }
});

app.addEventListener("change", (event) => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement)) return;
  if (input.name === "declarations") {
    const index = Number(input.value);
    if (input.checked) state.accepted.add(index);
    else state.accepted.delete(index);
    const submit = app.querySelector("#declaration-form [type='submit']");
    if (submit) submit.disabled = state.accepted.size !== declarations.length || state.verifiedDni.length !== 8;
  }
});

function handleForm(form) {
  if (!(form instanceof HTMLFormElement)) return;

  if (form.id === "login-form") {
    const dniInput = form.querySelector("#login-dni");
    const passwordInput = form.querySelector("#login-password");
    const message = form.querySelector("#login-error");
    let error = "";
    let focusTarget = null;
    if (dniInput.value !== validDemoDni) {
      error = dniInput.value.length === 8 ? "El DNI no coincide con el de demostración (40374767)." : "Escribe tu DNI de 8 dígitos.";
      focusTarget = dniInput;
    } else if (passwordInput.value.length < 6) {
      error = "La contraseña debe tener al menos 6 caracteres.";
      focusTarget = passwordInput;
    }
    if (error) {
      message.textContent = error;
      message.hidden = false;
      focusTarget.focus();
      return;
    }
    message.hidden = true;
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    submit.textContent = "Ingresando…";
    window.setTimeout(() => {
      navigate("home");
      notify("Bienvenido(a), Ciudadano de ejemplo.");
    }, 900);
    return;
  }

  if (form.id === "personal-form") {
    const dni = form.elements.namedItem("dni").value;
    if (dni !== validDemoDni) {
      notify("Ingresa el DNI de demostración válido para continuar.");
      return;
    }
    state.verifiedDni = dni;
    navigate("academic");
  }

  if (form.id === "declaration-form") {
    const dni = form.elements.namedItem("declaration-dni").value;
    if (dni !== validDemoDni || state.accepted.size !== declarations.length) {
      notify("Completa la validación y acepta todas las declaraciones para continuar.");
      return;
    }
    state.verifiedDni = dni;
    navigate("confirmation");
  }

  if (form.id === "tracking-form") {
    const dni = form.elements.namedItem("tracking-dni").value;
    if (dni.length !== 8) {
      form.elements.namedItem("tracking-dni").focus();
      return;
    }
    state.verifiedDni = dni;
    state.trackingSearched = true;
    render();
    document.querySelector("#record-result-title")?.focus();
    notify("Consulta simulada completada.");
  }
}

app.addEventListener("submit", (event) => {
  event.preventDefault();
  handleForm(event.target);
});

app.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" || !(event.target instanceof HTMLInputElement)) return;
  const form = event.target.form;
  if (form && form.id) {
    event.preventDefault();
    handleForm(form);
  }
});

dialog.addEventListener("click", (event) => {
  const action = event.target instanceof Element ? event.target.closest("[data-action]")?.dataset.action : undefined;
  if (action === "close-dialog") dialog.close();
  if (action === "confirm-logout") {
    dialog.close();
    navigate("login");
    notify("Cerraste tu sesión.");
  }
  if (action === "confirm-cancel") {
    state.registrationStatus = "Anulada";
    dialog.close();
    render();
    notify("Inscripción anulada.", {
      label: "Deshacer",
      run() {
        state.registrationStatus = "Vigente";
        render({ focus: false });
        notify("Se deshizo la anulación.");
      },
    });
  }
  if (event.target === dialog) dialog.close();
});

/* ===== Simulador SIRLOC VR (demostración conceptual 2D del flujo del futuro entorno 3D) ===== */
const vr = { stage: 1, found: new Set(), obstruction: false, choice: null, order: ["a", "b", "c"], yaw: 0, target: 0, gyro: false, gyroBase: null, drag: null, raf: 0, last: 0, canvas: null, hits: [], fovShown: 75, dwell: { id: "", t: 0 } };
const VR_PW = 2880;
const VR_PH = 480;
const VR_PPD = VR_PW / 360;
const vrSpots = [
  { id: "mesa", a: 40, y: 300, label: "Mesa de votación", info: "Aquí se instala la mesa de sufragio, con el ánfora y el material electoral." },
  { id: "espacio", a: 110, y: 290, label: "Espacio de votación", info: "Las cabinas permiten votar en secreto, una persona a la vez." },
  { id: "senal", a: 180, y: 90, label: "Señalización", info: "Los carteles indican la zona de votación y la salida." },
  { id: "circ", a: 250, y: 420, label: "Área de circulación", info: "Las líneas amarillas marcan el recorrido para entrar y salir sin cruces." },
];
const vrObs = { id: "obs", a: 320, y: 330, label: "Vía de acceso obstruida", info: "Hay cajas bloqueando el camino hacia la salida de emergencia." };
const vrOptions = [
  { id: "a", text: "Mover las cajas yo mismo y seguir con la votación", ok: false, fb: "Mover la obstrucción por tu cuenta no deja registro ni garantiza la seguridad. Debe identificarse y comunicarse siguiendo los protocolos institucionales correspondientes." },
  { id: "b", text: "Ignorarla: no afecta a los votantes", ok: false, fb: "Una vía obstruida pone en riesgo la circulación y la evacuación. Debe identificarse y comunicarse siguiendo los protocolos institucionales correspondientes." },
  { id: "c", text: "Identificar la obstrucción y comunicarla según el protocolo institucional", ok: true, fb: "Una obstrucción debe identificarse y comunicarse siguiendo los protocolos institucionales correspondientes." },
];
const vrTex = {};

function vrReduced() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function drawPanorama(g, obstructed) {
  const W = VR_PW;
  const H = VR_PH;
  const X = (d) => d * VR_PPD;
  const at = (deg, fn) => [0, -W, W].forEach((o) => fn(X(deg) + o));
  const text = (s, x, y, size, color) => {
    g.fillStyle = color;
    g.font = `bold ${size}px Arial`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(s, x, y);
  };
  let gr = g.createLinearGradient(0, 0, 0, 150);
  gr.addColorStop(0, "#c5cfde");
  gr.addColorStop(1, "#e4e9f1");
  g.fillStyle = gr;
  g.fillRect(0, 0, W, 150);
  g.fillStyle = "#efe7d6";
  g.fillRect(0, 150, W, 140);
  g.fillStyle = "#b5bfcf";
  g.fillRect(0, 252, W, 38);
  gr = g.createLinearGradient(0, 290, 0, H);
  gr.addColorStop(0, "#a6b1c2");
  gr.addColorStop(1, "#68748a");
  g.fillStyle = gr;
  g.fillRect(0, 290, W, H - 290);
  g.strokeStyle = "rgba(255,255,255,.28)";
  g.lineWidth = 2;
  [300, 313, 328, 346, 367, 392, 421, 455].forEach((y) => {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(W, y);
    g.stroke();
  });
  for (let d = 22; d < 360; d += 45) {
    at(d, (x) => {
      g.fillStyle = "#fff";
      g.fillRect(x - 60, 40, 120, 14);
      g.fillStyle = "rgba(255,255,255,.25)";
      g.fillRect(x - 70, 54, 140, 10);
    });
  }
  [75, 145, 215, 285, 355].forEach((d) => at(d, (x) => {
    g.fillStyle = "#cfd5e0";
    g.fillRect(x - 22, 150, 44, 140);
    g.fillStyle = "rgba(0,0,0,.09)";
    g.fillRect(x + 8, 150, 14, 140);
  }));
  at(0, (x) => {
    g.fillStyle = "#44587a";
    g.fillRect(x - 70, 150, 140, 140);
    g.fillStyle = "#2f3f5b";
    g.fillRect(x - 70, 150, 8, 140);
    g.fillRect(x + 62, 150, 8, 140);
    g.fillStyle = "#17335b";
    g.fillRect(x - 60, 112, 120, 30);
    text("ENTRADA", x, 128, 20, "#fff");
  });
  at(40, (x) => {
    [-80, 0, 80].forEach((dx) => {
      g.fillStyle = "#2f4a73";
      g.fillRect(x + dx - 20, 226, 40, 44);
    });
    g.fillStyle = "#8a5a32";
    g.fillRect(x - 120, 268, 240, 18);
    g.fillStyle = "#a47443";
    g.fillRect(x - 112, 286, 224, 56);
    g.fillStyle = "#6e4727";
    g.fillRect(x - 112, 342, 12, 44);
    g.fillRect(x + 100, 342, 12, 44);
    g.fillStyle = "rgba(255,255,255,.92)";
    g.fillRect(x - 26, 226, 52, 42);
    g.fillStyle = "#17335b";
    g.fillRect(x - 15, 235, 30, 5);
    g.fillStyle = "#fff";
    g.fillRect(x - 58, 298, 116, 28);
    text("MESA 001", x, 313, 19, "#17335b");
  });
  at(110, (x) => [-1, 0, 1].forEach((i) => {
    const cx = x + i * 112;
    g.fillStyle = "#1f3b63";
    g.fillRect(cx - 48, 206, 96, 160);
    g.fillStyle = "#e8eef7";
    g.fillRect(cx - 38, 236, 76, 120);
    g.fillStyle = "#ad1018";
    g.fillRect(cx - 48, 206, 96, 30);
    text("VOTO", cx, 221, 18, "#fff");
  }));
  at(180, (x) => {
    g.strokeStyle = "#5b6b82";
    g.lineWidth = 3;
    [-90, 90].forEach((dx) => {
      g.beginPath();
      g.moveTo(x + dx, 0);
      g.lineTo(x + dx, 62);
      g.stroke();
    });
    g.fillStyle = "#17335b";
    g.fillRect(x - 130, 62, 260, 46);
    text("ZONA DE VOTACIÓN", x, 86, 24, "#fff");
    g.fillStyle = "#0f8a4f";
    g.fillRect(x - 70, 186, 140, 50);
    text("SALIDA  →", x, 212, 24, "#fff");
  });
  at(250, (x) => {
    g.strokeStyle = "#f2c200";
    g.lineWidth = 12;
    [[-120, 480, -42, 300], [120, 480, 42, 300]].forEach(([a, b, c, d]) => {
      g.beginPath();
      g.moveTo(x + a, b);
      g.lineTo(x + c, d);
      g.stroke();
    });
    g.strokeStyle = "rgba(255,255,255,.9)";
    g.lineWidth = 7;
    [0, 1, 2].forEach((i) => {
      const y = 450 - i * 52;
      const s = 34 - i * 8;
      g.beginPath();
      g.moveTo(x - s, y + 14);
      g.lineTo(x, y - 6);
      g.lineTo(x + s, y + 14);
      g.stroke();
    });
    text("CIRCULACIÓN", x, 470, 18, "#fff");
  });
  at(320, (x) => {
    g.fillStyle = "#5b6b82";
    g.fillRect(x - 70, 150, 140, 140);
    g.fillStyle = "#3f4d63";
    g.fillRect(x - 70, 150, 8, 140);
    g.fillRect(x + 62, 150, 8, 140);
    g.fillStyle = "#cbd5e1";
    g.fillRect(x - 50, 228, 100, 8);
    g.fillStyle = "#0f8a4f";
    g.fillRect(x - 46, 118, 92, 28);
    text("SALIDA", x, 132, 18, "#fff");
    if (obstructed) {
      const box = (bx, by, bw, bh) => {
        g.fillStyle = "#c9974f";
        g.fillRect(bx, by, bw, bh);
        g.strokeStyle = "#8a6a33";
        g.lineWidth = 3;
        g.strokeRect(bx, by, bw, bh);
        g.fillStyle = "rgba(255,255,255,.4)";
        g.fillRect(bx + bw / 2 - 5, by, 10, bh);
      };
      box(x - 96, 306, 76, 62);
      box(x - 16, 306, 76, 62);
      box(x + 64, 316, 60, 52);
      box(x - 66, 250, 70, 56);
      box(x + 8, 254, 62, 52);
      g.fillStyle = "#f97316";
      g.beginPath();
      g.moveTo(x - 128, 372);
      g.lineTo(x - 108, 322);
      g.lineTo(x - 88, 372);
      g.closePath();
      g.fill();
    }
  });
}

function vrTexture(obstructed) {
  const key = obstructed ? "o" : "c";
  if (!vrTex[key]) {
    const c = document.createElement("canvas");
    c.width = VR_PW;
    c.height = VR_PH;
    drawPanorama(c.getContext("2d"), obstructed);
    vrTex[key] = c;
  }
  return vrTex[key];
}

function vrDrawView(g, tex, yaw, x0, cw, ch, spots, eyeOffset) {
  const fov = (VR_PH * cw / ch) / VR_PPD;
  const sw = fov * VR_PPD;
  const sx = ((((yaw + eyeOffset - fov / 2) % 360) + 360) % 360) * VR_PPD;
  g.save();
  g.beginPath();
  g.rect(x0, 0, cw, ch);
  g.clip();
  if (sx + sw <= VR_PW) {
    g.drawImage(tex, sx, 0, sw, VR_PH, x0, 0, cw, ch);
  } else {
    const w1 = VR_PW - sx;
    g.drawImage(tex, sx, 0, w1, VR_PH, x0, 0, (cw * w1) / sw, ch);
    g.drawImage(tex, 0, 0, sw - w1, VR_PH, x0 + (cw * w1) / sw, 0, (cw * (sw - w1)) / sw, ch);
  }
  g.restore();
  const out = [];
  spots.forEach((s) => {
    const dx = ((s.a - yaw - eyeOffset + 540) % 360) - 180;
    if (Math.abs(dx) > fov / 2 + 6) return;
    out.push({ s, px: x0 + cw / 2 + (dx * cw) / fov, py: (s.y * ch) / VR_PH, dx });
  });
  return { fov, out };
}

function vrActive() {
  if (vr.stage === 2) return vrSpots;
  if (vr.stage === 3) return [vrObs];
  return [];
}

function vrDone(id) {
  return id === "obs" ? vr.obstruction : vr.found.has(id);
}

function vrSize(c) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = c.clientWidth;
  const h = c.clientHeight;
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
  }
  const g = c.getContext("2d");
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { g, w, h };
}

function vrMarker(g, px, py, r, ts, s, near) {
  const done = vrDone(s.id);
  const pulse = vrReduced() ? 0 : (Math.sin(ts / 280) + 1) * 3;
  g.save();
  g.translate(px, py);
  g.fillStyle = done ? "rgba(18,102,63,.94)" : s.id === "obs" ? "rgba(185,28,28,.94)" : "rgba(255,255,255,.94)";
  g.strokeStyle = done ? "#bbf7d0" : "#ad1018";
  g.lineWidth = 3;
  g.beginPath();
  g.arc(0, 0, r, 0, 7);
  g.fill();
  g.stroke();
  if (!done) {
    g.strokeStyle = "rgba(255,255,255,.8)";
    g.lineWidth = 2;
    g.beginPath();
    g.arc(0, 0, r + 6 + pulse, 0, 7);
    g.stroke();
  }
  g.fillStyle = done || s.id === "obs" ? "#fff" : "#ad1018";
  g.font = "bold 24px Arial";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(done ? "✓" : s.id === "obs" ? "!" : "+", 0, 1);
  if (near) {
    g.font = "bold 14px Arial";
    const tw = g.measureText(s.label).width + 18;
    g.fillStyle = "rgba(23,43,69,.94)";
    g.fillRect(-tw / 2, r + 8, tw, 24);
    g.fillStyle = "#fff";
    g.fillText(s.label, 0, r + 21);
  }
  g.restore();
}

function vrRadar() {
  const c = document.querySelector(".vr-radar");
  if (!c) return;
  const g = c.getContext("2d");
  const S = c.width;
  const rad = (d) => ((d - 90) * Math.PI) / 180;
  g.clearRect(0, 0, S, S);
  g.fillStyle = "rgba(16,26,44,.8)";
  g.beginPath();
  g.arc(S / 2, S / 2, S / 2 - 2, 0, 7);
  g.fill();
  g.fillStyle = "rgba(255,255,255,.28)";
  g.beginPath();
  g.moveTo(S / 2, S / 2);
  g.arc(S / 2, S / 2, S / 2 - 4, rad(vr.yaw - vr.fovShown / 2), rad(vr.yaw + vr.fovShown / 2));
  g.closePath();
  g.fill();
  vrActive().forEach((s) => {
    g.fillStyle = vrDone(s.id) ? "#4ade80" : s.id === "obs" ? "#f87171" : "#fff";
    g.beginPath();
    g.arc(S / 2 + Math.cos(rad(s.a)) * (S / 2 - 12), S / 2 + Math.sin(rad(s.a)) * (S / 2 - 12), 5, 0, 7);
    g.fill();
  });
}

function vrDrawNormal(ts) {
  const { g, w, h } = vrSize(vr.canvas);
  if (!w) return;
  const r = vrDrawView(g, vrTexture(vr.stage === 3), vr.yaw, 0, w, h, vrActive(), 0);
  vr.fovShown = r.fov;
  vr.hits = r.out.map((o) => ({ id: o.s.id, x: o.px, y: o.py }));
  r.out.forEach((o) => vrMarker(g, o.px, o.py, 26, ts, o.s, Math.abs(o.dx) < 12));
  const vg = g.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, Math.max(w, h) * 0.72);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, "rgba(0,0,0,.45)");
  g.fillStyle = vg;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = "rgba(255,255,255,.9)";
  g.lineWidth = 2;
  g.beginPath();
  g.arc(w / 2, h / 2, 7, 0, 7);
  g.stroke();
  vrRadar();
}

function vrDrawVisor(c, ts, dt) {
  const { g, w, h } = vrSize(c);
  if (!w) return;
  g.fillStyle = "#000";
  g.fillRect(0, 0, w, h);
  const half = w / 2;
  const tex = vrTexture(vr.stage === 3);
  const spots = vrActive();
  let center = null;
  [0, 1].forEach((i) => {
    const eye = i === 0 ? -1.4 : 1.4;
    g.save();
    g.beginPath();
    g.arc(i * half + half / 2, h / 2, Math.max(10, Math.min(half / 2 - 6, h / 2 - 6)), 0, 7);
    g.clip();
    const r = vrDrawView(g, tex, vr.yaw, i * half, half, h, spots, eye);
    r.out.forEach((o) => vrMarker(g, o.px, o.py, 22, ts, o.s, false));
    g.strokeStyle = "#fff";
    g.lineWidth = 2;
    g.beginPath();
    g.arc(i * half + half / 2, h / 2, 6, 0, 7);
    g.stroke();
    g.restore();
    if (i === 0) {
      vr.fovShown = r.fov;
      r.out.forEach((o) => {
        if (Math.abs(o.dx) < 5 && !vrDone(o.s.id)) center = o.s;
      });
    }
  });
  if (center) {
    if (vr.dwell.id === center.id) vr.dwell.t += dt;
    else vr.dwell = { id: center.id, t: 0 };
    if (vr.dwell.t >= 1500) {
      vr.dwell = { id: "", t: 0 };
      vrSelect(center.id);
    }
  } else {
    vr.dwell = { id: "", t: 0 };
  }
  if (vr.dwell.id) {
    [0, 1].forEach((i) => {
      g.strokeStyle = "#4ade80";
      g.lineWidth = 5;
      g.beginPath();
      g.arc(i * half + half / 2, h / 2, 18, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * vr.dwell.t) / 1500);
      g.stroke();
    });
  }
  const msg = vr.stage === 2 ? `Identificados ${vr.found.size} de ${vrSpots.length}` : vr.obstruction ? "Obstrucción identificada: sal del visor" : "Busca la vía obstruida";
  g.fillStyle = "#fff";
  g.font = "bold 16px Arial";
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  g.fillText(msg, half / 2, h - 14);
  g.fillText(msg, half + half / 2, h - 14);
}

function vrTick(ts) {
  const dt = vr.last ? Math.min(64, ts - vr.last) : 16;
  vr.last = ts;
  if (!vr.drag && !vr.gyro) {
    const d = ((vr.target - vr.yaw + 540) % 360) - 180;
    vr.yaw = Math.abs(d) < 0.15 ? vr.target : vr.yaw + d * (vrReduced() ? 1 : 0.18);
    vr.yaw = ((vr.yaw % 360) + 360) % 360;
  }
  if (vr.canvas && vr.canvas.isConnected) vrDrawNormal(ts);
  const visor = document.querySelector("#vr-visor canvas");
  if (visor) vrDrawVisor(visor, ts, dt);
  vr.raf = window.requestAnimationFrame(vrTick);
}

function vrBind(c, allowTap) {
  c.addEventListener("pointerdown", (e) => {
    c.setPointerCapture?.(e.pointerId);
    vr.drag = { x: e.clientX, yaw: vr.yaw, moved: false };
  });
  c.addEventListener("pointermove", (e) => {
    if (!vr.drag) return;
    const dx = e.clientX - vr.drag.x;
    if (Math.abs(dx) > 6) vr.drag.moved = true;
    if (vr.drag.moved) vr.yaw = vr.target = ((((vr.drag.yaw - (dx * vr.fovShown) / c.clientWidth) % 360) + 360) % 360);
  });
  c.addEventListener("pointerup", (e) => {
    const d = vr.drag;
    vr.drag = null;
    if (!d || d.moved || !allowTap) return;
    const r = c.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const hit = vr.hits.map((h) => ({ ...h, d: Math.hypot(h.x - x, h.y - y) })).filter((h) => h.d <= 34).sort((a, b) => a.d - b.d)[0];
    if (hit) vrSelect(hit.id);
  });
  c.addEventListener("pointercancel", () => {
    vr.drag = null;
  });
}

function vrSelect(id) {
  if (vr.stage === 2) {
    const s = vrSpots.find((x) => x.id === id);
    if (!s) return;
    vr.found.add(id);
    vrUpdate(`${s.label}: ${s.info}`);
  } else if (vr.stage === 3 && id === "obs") {
    vr.obstruction = true;
    vrUpdate(`${vrObs.label}: ${vrObs.info}`);
  } else {
    return;
  }
  navigator.vibrate?.(15);
}

function vrUpdate(msg) {
  const count = document.querySelector("#vr-count");
  if (count) count.textContent = `Identificados ${vr.found.size} de ${vrSpots.length}`;
  document.querySelectorAll(".vr-spot").forEach((b) => {
    const done = vrDone(b.dataset.spot);
    b.classList.toggle("done", done);
    b.querySelector(".vr-spot-state").textContent = done ? "✓ Identificado" : "Pendiente";
  });
  const next = document.querySelector("#vr-next");
  if (next) next.disabled = vr.found.size < vrSpots.length;
  const opts = document.querySelector("#vr-options");
  if (opts) opts.hidden = !vr.obstruction;
  const info = document.querySelector("#vr-info");
  if (info && msg) info.textContent = msg;
}

function vrOrient(e) {
  if (e.alpha == null) return;
  if (!vr.gyroBase) vr.gyroBase = { a: e.alpha, y: vr.yaw };
  vr.yaw = vr.target = ((((vr.gyroBase.y - (e.alpha - vr.gyroBase.a)) % 360) + 360) % 360);
}

function vrGyroOff(btn, message) {
  vr.gyro = false;
  window.removeEventListener("deviceorientation", vrOrient);
  btn?.setAttribute("aria-pressed", "false");
  if (message) vrUpdate(message);
}

async function vrToggleGyro(btn) {
  if (vr.gyro) {
    vrGyroOff(btn, "Giroscopio apagado.");
    return;
  }
  if (typeof DeviceOrientationEvent === "undefined") {
    vrUpdate("Este dispositivo no tiene giroscopio. Arrastra la escena o usa los botones ◀ ▶.");
    return;
  }
  if (typeof DeviceOrientationEvent.requestPermission === "function") {
    const result = await DeviceOrientationEvent.requestPermission().catch(() => "denied");
    if (result !== "granted") {
      vrUpdate("No se dio permiso al giroscopio. Arrastra la escena o usa los botones ◀ ▶.");
      return;
    }
  }
  vr.gyro = true;
  vr.gyroBase = null;
  window.addEventListener("deviceorientation", vrOrient);
  btn.setAttribute("aria-pressed", "true");
  vrUpdate("Giroscopio activado: mueve el celular para mirar a tu alrededor.");
  window.setTimeout(() => {
    if (vr.gyro && !vr.gyroBase) vrGyroOff(btn, "No se detectó giroscopio. Arrastra la escena o usa los botones ◀ ▶.");
  }, 2000);
}

function vrOpenVisor() {
  const phone = document.querySelector(".phone");
  if (!phone || document.querySelector("#vr-visor")) return;
  const el = document.createElement("div");
  el.id = "vr-visor";
  el.className = "vr-visor";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "true");
  el.setAttribute("aria-label", "Visor de realidad virtual");
  el.innerHTML = `
    <div class="vr-visor-bar">
      <button class="button tonal" type="button" data-vr="exit-visor">Salir del visor</button>
      <p>Gira el celular en horizontal y colócalo en tu visor. Mira un punto durante 1,5 s para seleccionarlo.</p>
    </div>
    <canvas class="vr-visor-canvas" aria-label="Vista en dos pantallas para visor de realidad virtual"></canvas>`;
  phone.append(el);
  phone.querySelector(".screen")?.setAttribute("inert", "");
  vrBind(el.querySelector("canvas"), false);
  el.querySelector("[data-vr=exit-visor]").focus();
}

function vrCloseVisor() {
  const el = document.querySelector("#vr-visor");
  if (!el) return;
  el.remove();
  document.querySelector(".phone .screen")?.removeAttribute("inert");
  vr.dwell = { id: "", t: 0 };
  document.querySelector('[data-vr="visor"]')?.focus();
}

function setupVR() {
  window.cancelAnimationFrame(vr.raf);
  vr.raf = 0;
  vr.canvas = null;
  vr.drag = null;
  if (state.screen !== "vr") {
    if (vr.gyro) vrGyroOff(null, "");
    return;
  }
  const holder = document.querySelector("#vr-view");
  if (holder) {
    holder.innerHTML = `<canvas class="vr-canvas" tabindex="0" role="img" aria-label="Vista panorámica 360 grados del local de votación. Usa las flechas del teclado, los botones o la lista para recorrerla."></canvas><canvas class="vr-radar" width="84" height="84" aria-hidden="true"></canvas>`;
    vr.canvas = holder.querySelector(".vr-canvas");
    vrBind(vr.canvas, true);
    vr.canvas.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") vr.target = (vr.target + 30) % 360;
      else if (e.key === "ArrowLeft") vr.target = (vr.target + 330) % 360;
      else if (e.key === "Enter") {
        const near = vrActive().find((s) => Math.abs(((s.a - vr.yaw + 540) % 360) - 180) < 12);
        if (near) vrSelect(near.id);
      } else return;
      e.preventDefault();
    });
  }
  vrUpdate();
  vr.last = 0;
  vr.raf = window.requestAnimationFrame(vrTick);
}

function vrGo(stage) {
  vr.stage = stage;
  if (stage === 2) vr.yaw = vr.target = 0;
  if (stage === 3) vr.yaw = vr.target = 200;
  render({ focus: false });
  document.querySelector(".vr-card")?.scrollIntoView({ block: "start" });
  document.querySelector("#vr-stage-title")?.focus({ preventScroll: true });
}

function vrReset() {
  vr.found = new Set();
  vr.obstruction = false;
  vr.choice = null;
  vr.order = ["a", "b", "c"].sort(() => Math.random() - 0.5);
  vr.yaw = vr.target = 0;
  vrGo(1);
}

function vrStageHTML() {
  if (vr.stage === 1) {
    return `
      <h2 id="vr-stage-title" tabindex="-1">Ingreso al local de votación</h2>
      <p>Recibes instrucciones sobre la simulación y los controles de navegación.</p>
      <ul class="vr-help">
        <li><b>Mirar:</b> arrastra la escena o usa los botones ◀ ▶ (giran 30° cada vez).</li>
        <li><b>Seleccionar:</b> toca un punto brillante o elige el elemento en la lista.</li>
        <li><b>Giroscopio (opcional):</b> mueve el celular para mirar a tu alrededor.</li>
        <li><b>Visor VR (opcional):</b> divide la pantalla en dos para usarla con un visor tipo cardboard; mira un punto 1,5 s para seleccionarlo.</li>
      </ul>
      <button class="button" type="button" data-vr="start">Comenzar</button>`;
  }
  const controls = `
    <div class="vr-view" id="vr-view"></div>
    <div class="vr-controls" role="group" aria-label="Controles de navegación">
      <button class="button tonal" type="button" data-vr="turn-left" aria-label="Girar 30 grados a la izquierda">◀</button>
      <button class="button tonal" type="button" data-vr="center">Centrar</button>
      <button class="button tonal" type="button" data-vr="turn-right" aria-label="Girar 30 grados a la derecha">▶</button>
    </div>
    <div class="vr-toggles">
      <button class="button tonal" type="button" data-vr="gyro" aria-pressed="false">Giroscopio</button>
      <button class="button tonal" type="button" data-vr="visor">Visor VR</button>
    </div>`;
  const spotBtn = (s) => `<li><button class="vr-spot" type="button" data-vr="spot" data-spot="${s.id}"><span>${s.label}</span><span class="vr-spot-state">Pendiente</span></button></li>`;
  if (vr.stage === 2) {
    return `
      <h2 id="vr-stage-title" tabindex="-1">Exploración del entorno 3D</h2>
      <p>Recorre el local e identifica las mesas, las áreas de circulación, las señalizaciones y los espacios de votación.</p>
      ${controls}
      <p class="vr-count" id="vr-count" role="status" aria-live="polite"></p>
      <ul class="vr-list">${vrSpots.map(spotBtn).join("")}</ul>
      <p class="vr-info" id="vr-info" role="status" aria-live="polite">Toca un punto brillante de la escena o elige un elemento de la lista.</p>
      <button class="button" type="button" data-vr="next" id="vr-next" disabled>Continuar</button>`;
  }
  if (vr.stage === 3) {
    return `
      <h2 id="vr-stage-title" tabindex="-1">Identificación de incidencias</h2>
      <p>Observa la situación simulada: una vía de acceso podría estar obstruida. Localízala en la escena.</p>
      ${controls}
      <ul class="vr-list">${spotBtn({ id: "obs", label: "Vía de acceso a la salida" })}</ul>
      <p class="vr-info" id="vr-info" role="status" aria-live="polite">Gira hasta encontrar la salida de emergencia y toca el punto rojo.</p>
      <div id="vr-options" hidden>
        <h3>¿Qué acción corresponde?</h3>
        <div class="vr-opts">${vr.order.map((id) => `<button class="vr-option" type="button" data-vr="choose" data-choice="${id}">${vrOptions.find((o) => o.id === id).text}</button>`).join("")}</div>
      </div>`;
  }
  const opt = vrOptions.find((o) => o.id === vr.choice) || vrOptions[0];
  return `
    <div class="vr-result">
      <span class="vr-check${opt.ok ? "" : " bad"}" aria-hidden="true">${opt.ok ? "✓" : "✕"}</span>
      <h2 id="vr-stage-title" tabindex="-1">${opt.ok ? "Respuesta correcta" : "Respuesta incorrecta"}</h2>
      <p class="vr-score${opt.ok ? "" : " bad"}">${opt.ok ? "100%" : "0%"}</p>
      <p>${opt.fb}</p>
    </div>
    <button class="button" type="button" data-vr="restart">Reiniciar simulación</button>`;
}

function vrPage() {
  return shell(`
    <div class="vr-card">
      <div class="vr-head"><strong>◈ SIRLOC VR</strong><span>Etapa ${vr.stage} de 4</span></div>
      <div class="vr-progress" role="progressbar" aria-label="Progreso de la simulación" aria-valuemin="0" aria-valuemax="4" aria-valuenow="${vr.stage}"><span style="width:${vr.stage * 25}%"></span></div>
      <div class="vr-body">${vrStageHTML()}</div>
      <p class="vr-note">Demostración conceptual interactiva en 2D del flujo que tendría el futuro entorno 3D. No constituye una capacitación oficial del JNE.</p>
    </div>
    <button class="button tonal" type="button" data-vr="immersive">Diseño inmersivo: principios y retos</button>`);
}

function openImmersiveDialog() {
  dialog.innerHTML = `
    <div class="dialog-content">
      <h2 id="dialog-title">Diseño inmersivo del simulador</h2>
      <section><h3>Tipo de experiencia</h3><p>Realidad virtual de 3 grados de libertad (3DoF): la persona mira a su alrededor desde un punto fijo del local, con el celular o con un visor tipo cardboard. Sesiones cortas, de 3 a 5 minutos.</p></section>
      <section><h3>Principios de diseño inmersivo aplicados</h3><ol>
        <li><b>Presencia y contexto realista:</b> el local tiene mesa, cabinas, señalización y circulación reconocibles.</li>
        <li><b>Comodidad primero:</b> giros de 30° con animación corta, sin desplazamiento continuo y con viñeta en los bordes.</li>
        <li><b>Orientación constante:</b> radar con el campo de visión, contador de avance y botón «Centrar».</li>
        <li><b>Interacción directa con alternativas:</b> tocar o mirar 1,5 s un punto, y la misma acción en una lista de botones.</li>
        <li><b>Feedback inmediato:</b> el punto cambia a verde, aparece un mensaje y el celular vibra.</li>
        <li><b>Control del usuario:</b> puede salir del visor, reiniciar y usar la simulación sin giroscopio.</li></ol></section>
      <section><h3>Retos de usabilidad 3D y cómo se resolvieron</h3><ol>
        <li><b>Mareo (cinetosis):</b> giros por pasos, sin traslación continua y con viñeta.</li>
        <li><b>Desorientación:</b> radar, contador y regreso rápido al punto inicial.</li>
        <li><b>Selección imprecisa de objetos:</b> puntos de 52 px, lista alternativa y selección por mirada con tiempo de permanencia.</li>
        <li><b>Accesibilidad:</b> teclado (flechas y Enter), mensajes de estado para lectores de pantalla y respeto de «reducir movimiento».</li></ol></section>
      <div class="dialog-actions"><button class="button" type="button" data-action="close-dialog">Entendido</button></div>
    </div>`;
  dialog.showModal();
}

app.addEventListener("click", (event) => {
  const t = event.target instanceof Element ? event.target.closest("[data-vr]") : null;
  if (!t) return;
  const a = t.dataset.vr;
  if (a === "start") vrGo(2);
  else if (a === "next") {
    if (!t.disabled) vrGo(3);
  } else if (a === "restart") vrReset();
  else if (a === "turn-left") vr.target = (vr.target + 330) % 360;
  else if (a === "turn-right") vr.target = (vr.target + 30) % 360;
  else if (a === "center") vr.target = 0;
  else if (a === "gyro") vrToggleGyro(t);
  else if (a === "visor") vrOpenVisor();
  else if (a === "exit-visor") vrCloseVisor();
  else if (a === "spot") {
    const s = [...vrSpots, vrObs].find((x) => x.id === t.dataset.spot);
    if (s) {
      vr.target = s.a;
      vrSelect(s.id);
    }
  } else if (a === "choose") {
    vr.choice = t.dataset.choice;
    vrGo(4);
  } else if (a === "immersive") openImmersiveDialog();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") vrCloseVisor();
});

/* ===== Asistente SIRLOC: chatbot con reglas (IA simulada) y voz opcional ===== */
const chat = { msgs: [], typing: false, voiceOut: false, rec: null, nextId: 1 };

const chatNorm = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();

const chatIntents = [
  { id: "registro", name: "Cómo registrarme", strong: ["registr", "inscribi"], kw: ["pasos", "empezar", "comenzar", "iniciar", "tramite"], source: "Guía de registro de locadores (demostración)",
    answer: () => "Registrarte tiene 5 pasos: datos personales con tu DNI, formación académica, experiencia laboral, declaración jurada y confirmación. Toma unos 10 minutos y puedes volver atrás en cualquier paso.",
    actions: [{ label: "Iniciar registro", screen: "personal" }] },
  { id: "requisitos", name: "Documentos que necesito", strong: ["requisit", "document", "curricul", "adjunt"], kw: ["necesit", "pdf", "presentar", "dni"], source: "Requisitos del registro (demostración)",
    answer: () => "Necesitas tu DNI vigente, tu currículum vitae en PDF y tu documento de identidad en PDF. Además debes aceptar las 3 declaraciones juradas.",
    actions: [{ label: "Ir a Datos personales", screen: "personal" }] },
  { id: "datos", name: "Mis datos personales", strong: ["datos", "personal", "correo", "celular", "telefon", "nombre", "apellid"], kw: ["actualiz", "cambiar", "corregir"], source: "Pantalla Datos personales (demostración)",
    answer: () => "En Datos personales verificas tu DNI y puedes actualizar tu correo y tu celular. Los demás datos se cargan automáticamente.",
    actions: [{ label: "Ir a Datos personales", screen: "personal" }] },
  { id: "estado", name: "Estado de mi inscripción", strong: ["estado", "vigent", "anulad", "consult", "ficha", "inscripc"], kw: ["registr"], source: "Registro REG-2026-0042 (datos de demostración)",
    answer: () => `Tu inscripción REG-2026-0042 figura como ${state.registrationStatus}. Última actualización: 15 de octubre de 2026.`,
    actions: [{ label: "Ver mi ficha", screen: "record-detail" }, { label: "Consultar registro", screen: "tracking" }] },
  { id: "cancelar", name: "Cancelar mi registro", strong: ["cancel", "anul", "baja"], kw: ["registr", "inscripc", "eliminar"], source: "Política de cancelación (demostración)",
    answer: () => (state.registrationStatus === "Vigente"
      ? "Puedo llevarte a solicitar la cancelación, pero no la hago sin tu confirmación. Después de confirmar tendrás unos segundos para deshacerla."
      : "Tu inscripción ya figura como anulada. Si fue un error, escribe a soporte; desde aquí ya no se puede revertir."),
    actions: [{ label: "Solicitar cancelación", chat: "cancel" }] },
  { id: "horario", name: "Horario de atención", strong: ["horari", "atenci", "soport", "contact", "abren", "atienden"], kw: ["hora", "ayuda", "cuando"], source: "Información de contacto (demostración)",
    answer: () => "El equipo de soporte atiende de lunes a viernes, de 8:30 a. m. a 5:30 p. m.",
    actions: [{ label: "Ayuda y contacto", screen: "help" }] },
  { id: "vr", name: "Simulador de realidad virtual", strong: ["simulad", "vr", "realidad", "virtual", "capacit", "entrenar", "practic"], kw: ["votacion", "local", "mesa", "360"], source: "Simulador SIRLOC VR (demostración)",
    answer: () => "El simulador SIRLOC VR te deja recorrer un local de votación en 360° e identificar incidencias, como una vía obstruida. Dura de 3 a 5 minutos.",
    actions: [{ label: "Abrir simulador", screen: "vr" }] },
  { id: "clave", name: "Contraseña y acceso", strong: ["contras", "clave", "olvid", "password", "login", "ingres"], kw: ["sesion", "entrar", "acceso", "recuper"], source: "Acceso a la demostración",
    answer: () => "En esta demostración entras con el DNI 40374767 y cualquier contraseña de 6 o más caracteres. En la versión real recibirías un enlace para recuperarla.",
    actions: [] },
  { id: "declaracion", name: "Declaración jurada", strong: ["declarac", "jurad", "jurar", "deudores", "impedid", "veracid"], kw: ["declarar", "acepto", "casilla"], source: "Declaración jurada del registro (demostración)",
    answer: () => "La declaración jurada tiene 3 puntos: no estar en el Registro de Deudores Alimentarios Morosos, no estar impedido de contratar con el Estado y responsabilizarte de la veracidad de la información.",
    actions: [] },
  { id: "accesibilidad", name: "Accesibilidad y voz", strong: ["accesib", "voz", "dictar", "dictad", "lector", "discapac", "ciego"], kw: ["teclado", "visual", "hablar", "audio", "escuchar"], source: "Diseño accesible de SIRLOC",
    answer: () => "Puedes usar la app con teclado y con lector de pantalla. En este chat también puedes dictar tu pregunta con el botón Voz y escuchar las respuestas si activas «Leer en voz alta» (según tu navegador).",
    actions: [] },
  { id: "humano", name: "Hablar con una persona", strong: ["human", "agent", "asesor", "operad", "hablar"], kw: ["persona", "alguien", "real"], source: "Soporte de SIRLOC",
    answer: () => "Te paso con el equipo de soporte. En esta demostración no se conecta a nadie real; en la versión real tu consulta quedaría registrada y te responderían de lunes a viernes, de 8:30 a. m. a 5:30 p. m.",
    actions: [{ label: "Ayuda y contacto", screen: "help" }] },
  { id: "saludo", name: "Saludo", strong: ["hola", "buenas", "buenos", "hey", "saludo"], kw: ["dias", "tardes", "noches"], source: "",
    answer: () => "¡Hola! Soy el asistente automático de SIRLOC. ¿En qué te puedo ayudar con tu registro?", actions: [] },
  { id: "gracias", name: "Agradecimiento", strong: ["gracias", "perfecto", "excelent"], kw: ["listo", "ok", "vale"], source: "",
    answer: () => "¡De nada! Si necesitas algo más, aquí estoy.", actions: [] },
];
const chatTopics = ["registro", "requisitos", "estado", "cancelar", "vr", "horario"];
const chatById = (id) => chatIntents.find((i) => i.id === id);

function chatMatch(text) {
  const tokens = chatNorm(text).split(" ").filter(Boolean);
  const hit = (t, k) => t === k || (k.length >= 4 && t.startsWith(k));
  return chatIntents.map((it) => {
    let score = 0;
    const words = [];
    tokens.forEach((t) => {
      if (it.strong.some((k) => hit(t, k))) { score += 2; words.push(t); }
      else if (it.kw.some((k) => hit(t, k))) { score += 1; words.push(t); }
    });
    return { it, score, conf: score / (score + 1), words: [...new Set(words)] };
  }).sort((a, b) => b.score - a.score);
}

function chatBot(it, info) {
  return { role: "bot", text: it.answer(), actions: it.actions || [], why: { name: it.name, words: info.words, conf: info.conf, source: it.source, chosen: Boolean(info.chosen) }, fb: it.source ? "ask" : "none" };
}

function chatRespond(text, forcedId) {
  if (forcedId) return chatBot(chatById(forcedId), { words: [], conf: 1, chosen: true });
  const [best, second] = chatMatch(text);
  if (best.conf >= 0.6) return chatBot(best.it, best);
  if (best.score >= 1) {
    const opts = [best.it.id, second.score >= 1 ? second.it.id : chatTopics.find((t) => t !== best.it.id)];
    return { role: "bot", text: "No estoy seguro de haber entendido. ¿Te refieres a alguno de estos temas?", options: opts, why: { name: "Respuesta dudosa", words: best.words, conf: best.conf, source: "", unsure: true }, fb: "none" };
  }
  return { role: "bot", text: "No entendí tu consulta. Puedes escribirla con otras palabras, elegir un tema o hablar con una persona.", options: [...chatTopics.slice(0, 4), "humano"], why: { name: "Sin coincidencias", words: [], conf: 0, source: "", unsure: true }, fb: "none" };
}

function chatWhy(m) {
  const w = m.why;
  if (!w) return "";
  const pct = Math.round(w.conf * 100);
  const words = w.words.length ? `Palabras que reconocí: ${w.words.join(", ")}.` : "No reconocí palabras clave.";
  const how = w.chosen ? "Elegiste esta opción, así que no hizo falta interpretar tu texto." : `${words} Confianza: ${pct}%.`;
  const src = w.source ? ` Fuente: ${w.source}.` : "";
  return `<details class="chat-why"><summary>¿Por qué esta respuesta?</summary><p>${w.unsure ? "Elegí pedirte una aclaración porque mi confianza fue baja. " : `Tema detectado: «${w.name}». `}${how}${src} Soy un asistente automático con reglas, no una persona ni un modelo de lenguaje.</p></details>`;
}

function chatMsgHTML(m) {
  if (m.role === "user") return `<div class="chat-msg user" data-mid="${m.id}"><p class="chat-who">Tú</p><div class="bubble"><p>${escapeHTML(m.text)}</p></div></div>`;
  if (m.role === "sys") return `<div class="chat-msg bot" data-mid="${m.id}"><div class="bubble"><p>${escapeHTML(m.text)}</p></div></div>`;
  const actions = (m.actions || []).map((a) => (a.screen
    ? `<button class="chat-action" type="button" data-screen="${a.screen}">${a.label}</button>`
    : `<button class="chat-action" type="button" data-chat="${a.chat}">${a.label}</button>`)).join("");
  const opts = (m.options || []).map((id) => `<button class="chat-chip" type="button" data-chat="ask" data-intent="${id}">${chatById(id).name}</button>`).join("");
  const reform = m.reform ? `<button class="chat-chip" type="button" data-chat="reform">Reformular</button><button class="chat-chip" type="button" data-chat="ask" data-intent="humano">Hablar con una persona</button>` : "";
  let fb = "";
  if (m.fb === "ask") fb = `<div class="chat-fb"><span>¿Te sirvió?</span><button type="button" data-chat="fb" data-v="up" data-mid="${m.id}">Me sirvió</button><button type="button" data-chat="fb" data-v="down" data-mid="${m.id}">No me sirvió</button></div>`;
  else if (m.fb === "up" || m.fb === "down") fb = `<p class="chat-thanks">Gracias por tu opinión.</p>`;
  return `<div class="chat-msg bot" data-mid="${m.id}"><p class="chat-who">Asistente SIRLOC · automático</p><div class="bubble"><p>${escapeHTML(m.text)}</p>${actions ? `<div class="chat-actions">${actions}</div>` : ""}${opts || reform ? `<div class="chat-actions">${opts}${reform}</div>` : ""}${chatWhy(m)}${fb}</div></div>`;
}

function chatSpeak(text) {
  if (!chat.voiceOut || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "es-PE";
  window.speechSynthesis.speak(u);
}

function chatStatus(text) {
  const el = document.querySelector("#chat-status");
  if (el) el.textContent = text;
}

function chatScroll() {
  const last = document.querySelector("#chat-log")?.lastElementChild;
  last?.scrollIntoView({ block: "nearest", behavior: vrReduced() ? "auto" : "smooth" });
}

function chatPush(m) {
  m.id = chat.nextId++;
  chat.msgs.push(m);
  const log = document.querySelector("#chat-log");
  if (log && state.screen === "chat") {
    log.insertAdjacentHTML("beforeend", chatMsgHTML(m));
    chatScroll();
  }
  if (m.role === "bot") chatSpeak(m.text);
}

function chatSend(text, forcedId) {
  const t = text.trim();
  if (!t || chat.typing) return;
  chatPush({ role: "user", text: t });
  const input = document.querySelector("#chat-input");
  if (input) input.value = "";
  chat.typing = true;
  const log = document.querySelector("#chat-log");
  const typing = document.createElement("p");
  typing.className = "chat-typing";
  typing.setAttribute("role", "status");
  typing.textContent = "El asistente está escribiendo…";
  log?.append(typing);
  chatScroll();
  window.setTimeout(() => {
    typing.remove();
    chat.typing = false;
    chatPush(chatRespond(t, forcedId));
  }, vrReduced() ? 0 : 650);
}

function chatMic(btn) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    chatStatus("Tu navegador no permite dictado por voz. Escribe tu consulta.");
    return;
  }
  if (chat.rec) {
    chat.rec.stop();
    return;
  }
  const r = new SR();
  r.lang = "es-PE";
  r.interimResults = true;
  r.maxAlternatives = 1;
  chat.rec = r;
  let heard = "";
  btn.setAttribute("aria-pressed", "true");
  btn.textContent = "Detener";
  chatStatus("Escuchando… habla ahora.");
  r.onresult = (e) => {
    heard = [...e.results].map((x) => x[0].transcript).join(" ").trim();
    const input = document.querySelector("#chat-input");
    if (input) input.value = heard;
  };
  r.onerror = (e) => {
    heard = "";
    chatStatus(e.error === "not-allowed" ? "No tengo permiso para usar el micrófono. Puedes escribir tu consulta." : "No pude escucharte bien. Inténtalo de nuevo o escribe tu consulta.");
    chat.rec = null;
  };
  r.onend = () => {
    chat.rec = null;
    btn.setAttribute("aria-pressed", "false");
    btn.textContent = "Voz";
    if (heard) {
      chatStatus(`Escuché: «${heard}». Revisa el texto y toca Enviar.`);
      navigator.vibrate?.(15);
    } else if (document.querySelector("#chat-status")?.textContent.startsWith("Escuchando")) {
      chatStatus("No te escuché. Inténtalo de nuevo o escribe tu consulta.");
    }
  };
  try {
    r.start();
  } catch (err) {
    chat.rec = null;
    btn.setAttribute("aria-pressed", "false");
    btn.textContent = "Voz";
    chatStatus("No pude iniciar el micrófono. Escribe tu consulta.");
  }
}

function chatPage() {
  return shell(`
    <details class="chat-opts">
      <summary>Opciones y ayuda</summary>
      <div class="chat-opts-body">
        <button class="button tonal" type="button" data-chat="tts" aria-pressed="${chat.voiceOut}">Leer respuestas en voz alta: ${chat.voiceOut ? "sí" : "no"}</button>
        <button class="button tonal" type="button" data-chat="clear">Nueva conversación</button>
        <button class="button tonal" type="button" data-chat="about">Cómo funciona este asistente</button>
      </div>
    </details>
    <div class="chat-log" id="chat-log" role="log" aria-live="polite" aria-label="Conversación con el asistente"></div>
    <p class="chat-status" id="chat-status" role="status" aria-live="polite"></p>
    <div class="chat-bar">
      <button class="chat-btn voice" type="button" data-chat="mic" aria-pressed="false" aria-label="Dictar la consulta por voz">Voz</button>
      <label class="visually-hidden" for="chat-input">Escribe tu consulta</label>
      <input id="chat-input" type="text" autocomplete="off" enterkeyhint="send" placeholder="Escribe tu consulta">
      <button class="chat-btn" type="button" data-chat="send">Enviar</button>
    </div>`);
}

function setupChat() {
  if (state.screen !== "chat") {
    chat.rec?.stop?.();
    chat.rec = null;
    chat.typing = false;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    return;
  }
  const log = document.querySelector("#chat-log");
  if (!log) return;
  if (!chat.msgs.length) {
    chat.msgs.push({ id: chat.nextId++, role: "bot", text: "Hola, soy el asistente automático de SIRLOC. Puedo orientarte sobre tu registro, los documentos, el estado de tu inscripción y el simulador VR. No soy una persona y no hago nada sin tu confirmación. ¿Sobre qué tema necesitas ayuda?", options: [...chatTopics, "humano"], fb: "none" });
  }
  log.innerHTML = chat.msgs.map(chatMsgHTML).join("");
  chatScroll();
}

function openChatAbout() {
  dialog.innerHTML = `
    <div class="dialog-content">
      <h2 id="dialog-title">Cómo funciona este asistente</h2>
      <section><h3>Categoría de interfaz emergente</h3><p>Interfaz de inteligencia artificial conversacional (chatbot) con entrada y salida por voz opcionales. Se conecta con el simulador de realidad virtual y con el registro.</p></section>
      <section><h3>Por qué es pertinente para SIRLOC</h3><ol>
        <li>Quien se registra suele dudar de los requisitos, del estado de su inscripción o de cómo cancelar. El asistente responde al instante, sin buscar en menús.</li>
        <li>La voz ayuda a personas con baja alfabetización digital o discapacidad visual, que en la auditoría de accesibilidad tuvieron barreras para completar el registro con teclado y lector de pantalla.</li>
        <li>Reduce llamadas al soporte y deja a la persona decidir cuándo pasar con alguien del equipo.</li></ol></section>
      <section><h3>Flujo de interacción</h3><ol>
        <li><b>Percibe:</b> recibe tu texto o tu voz (dictado) y la convierte en palabras.</li>
        <li><b>Decide:</b> busca el tema más probable con reglas y calcula su confianza. Si es alta responde; si es media pide aclarar; si es baja lo dice y ofrece alternativas.</li>
        <li><b>Actúa y explica:</b> responde, muestra botones de acción, explica «¿Por qué esta respuesta?» y permite corregir con «No me sirvió» o pasar con una persona.</li></ol></section>
      <section><h3>Principios de usabilidad y pautas aplicadas</h3><ol>
        <li><b>Visibilidad del estado del sistema (heurística 1):</b> «escribiendo…», «escuchando…» y estados de los botones.</li>
        <li><b>Control y libertad del usuario (heurística 3):</b> el asistente no ejecuta acciones sin confirmación, se puede deshacer una anulación y siempre hay una salida a una persona.</li>
        <li><b>Reconocer antes que recordar (heurística 6):</b> temas sugeridos en botones, sin memorizar comandos.</li>
        <li><b>Ayudar a recuperarse de errores (heurística 9):</b> si no entiende, lo dice, pide aclarar o propone opciones.</li>
        <li><b>Interacción humano-IA (Amershi et al., 2019):</b> deja claro que es un asistente automático, qué puede hacer, por qué respondió así y cómo corregirlo.</li></ol></section>
      <section><h3>Cómo anticipa tendencias futuras</h3><p>Apunta hacia asistentes conversacionales conectados a documentos oficiales, interfaces multimodales (voz, texto e imagen) y capacitación asistida dentro de entornos de realidad virtual. Aquí la voz, el chat y el simulador VR forman un solo flujo: preguntar, practicar y volver a consultar.</p></section>
      <section><h3>Límites de este prototipo</h3><p>Funciona con reglas y datos de demostración, sin conexión a un modelo de lenguaje ni a sistemas reales del JNE. La voz depende del navegador y del permiso del micrófono.</p></section>
      <div class="dialog-actions"><button class="button" type="button" data-action="close-dialog">Entendido</button></div>
    </div>`;
  dialog.showModal();
}

app.addEventListener("click", (event) => {
  const t = event.target instanceof Element ? event.target.closest("[data-chat]") : null;
  if (!t) return;
  const a = t.dataset.chat;
  const input = document.querySelector("#chat-input");
  if (a === "send") chatSend(input?.value || "");
  else if (a === "ask") chatSend(chatById(t.dataset.intent).name, t.dataset.intent);
  else if (a === "mic") chatMic(t);
  else if (a === "cancel") {
    if (state.registrationStatus === "Vigente") openCancelDialog();
    else chatStatus("Tu inscripción ya figura como anulada.");
  } else if (a === "tts") {
    chat.voiceOut = !chat.voiceOut;
    t.setAttribute("aria-pressed", String(chat.voiceOut));
    t.textContent = `Leer respuestas en voz alta: ${chat.voiceOut ? "sí" : "no"}`;
    if (chat.voiceOut && !("speechSynthesis" in window)) {
      chat.voiceOut = false;
      t.setAttribute("aria-pressed", "false");
      t.textContent = "Leer respuestas en voz alta: no";
      chatStatus("Tu navegador no puede leer en voz alta.");
    } else if (!chat.voiceOut && "speechSynthesis" in window) window.speechSynthesis.cancel();
  } else if (a === "clear") {
    chat.msgs = [];
    setupChat();
    chatStatus("Conversación nueva.");
  } else if (a === "about") openChatAbout();
  else if (a === "reform") {
    chatStatus("Escribe tu consulta con otras palabras.");
    input?.focus();
  } else if (a === "fb") {
    const m = chat.msgs.find((x) => x.id === Number(t.dataset.mid));
    if (!m) return;
    m.fb = t.dataset.v;
    const el = document.querySelector(`.chat-msg[data-mid="${m.id}"]`);
    if (el) el.outerHTML = chatMsgHTML(m);
    if (t.dataset.v === "down") chatPush({ role: "bot", text: "Lamento no haberte ayudado. ¿Quieres reformular tu pregunta o hablar con una persona?", reform: true, fb: "none" });
  }
});

app.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && event.target instanceof HTMLInputElement && event.target.id === "chat-input") {
    event.preventDefault();
    chatSend(event.target.value);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeDrawer(true);
});

document.addEventListener("click", (event) => {
  if (event.target instanceof Element && event.target.closest("button, a[href], .check-row") && navigator.vibrate) navigator.vibrate(12);
});

render({ focus: false });
window.setTimeout(() => {
  if (state.screen === "splash") navigate("login");
}, 900);
