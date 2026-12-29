// VISTA: dibuja la página a partir de lo que le pasa el controlador y le avisa de los
// clics y búsquedas. No calcula nada ni guarda estado de los filtros.

const ALMERA = "https://sgi.almeraim.com/sgi/secciones/?a=indicadores&option=seguimientoindicador&indicadorid=";
const SEMAFORO = {verde: "#63BE7B", rojo: "#F8696B", otro: "#FFEB84", vacio: "#D9D9D9"};
// Estilo de cada escalón: intervalo -> [degradado, nivel desde abajo, sangría izquierda %]
const ESCALON = {"< 80%": ["#c0392b, #e74c3c", 0, 0], "80% - 84%": ["#e67e22, #f39c12", 1, 8],
  "85% - 89%": ["#d4ac0d, #f1c40f", 2, 16], "90% - 94%": ["#6c3483, #8e44ad", 3, 24],
  "95% - 99%": ["#2471a3, #3498db", 4, 32], "100%": ["#27ae60, #2ecc71", 5, 40]};
const MARCA = {oro: "🥇 ", plata: "🥈 ", bronce: "🥉 ", alerta: "⚠️ "};
const AYUDA = "Ctrl + clic para seleccionar varios";

const $ = id => document.getElementById(id);
const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pct = (x, d = 1) => x == null || isNaN(x) ? "–" : (x * 100).toFixed(d).replace(".", ",") + "%";
const miles = n => n.toLocaleString("es-CO");

// ----------------------------------------------------------------- Generales
export function mostrarError(mensaje) { $("estado").textContent = mensaje; }

export function mostrarCabecera(titulo, generado) {
  $("titulo").textContent = titulo;
  document.title = `¿Qué tan SUMERCÉ somos? · ${titulo}`;
  $("origen").textContent = `Datos generados el ${generado}`;
}

export function mostrarPagina(nombre) {
  $("estado").classList.add("oculto");
  document.querySelectorAll("[data-pagina]").forEach(b => b.setAttribute("aria-pressed", b.dataset.pagina === nombre));
  $("pagina-sumerce").classList.toggle("oculto", nombre !== "sumerce");
  $("pagina-escalera").classList.toggle("oculto", nombre !== "escalera");
}

// ----------------------------------------------------------------- Controles de filtro
// alClic(opcion, evento) lo atiende el controlador.
export function crearBotones(id, opciones, alClic) {
  const c = $(id);
  c.innerHTML = "";
  for (const o of opciones) {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = o; b.dataset.opcion = o; b.title = AYUDA;
    b.setAttribute("aria-pressed", "false");
    b.onclick = e => alClic(o, e);
    c.append(b);
  }
}
export function marcarBotones(id, seleccion) {
  $(id).querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", seleccion.has(b.dataset.opcion)));
}

export function crearCasillas(id, opciones, alClic, color) {
  const c = $(id);
  c.innerHTML = "";
  for (const o of opciones) {
    const l = document.createElement("label"), cb = document.createElement("input");
    cb.type = "checkbox"; cb.dataset.opcion = o; l.title = AYUDA;
    // La casilla la marca marcarCasillas() según el modelo, no el navegador.
    l.onclick = e => { e.preventDefault(); alClic(o, e); };
    l.append(cb);
    if (color) { const m = document.createElement("span"); m.className = "muestra"; m.style.background = color(o); l.append(m); }
    l.append(o); c.append(l);
  }
}
export function marcarCasillas(id, seleccion) {
  const marcar = () => $(id).querySelectorAll("input").forEach(cb => cb.checked = seleccion.has(cb.dataset.opcion));
  marcar();
  // Tras preventDefault el navegador restaura la casilla al terminar el clic: volver a marcar después.
  setTimeout(marcar);
}

// Oculta las opciones que no están en "visibles" (no se recrean: el foco del teclado se conserva).
export function mostrarOpciones(id, visibles) {
  $(id).querySelectorAll("[data-opcion]").forEach(el => (el.closest("label") || el).hidden = !visibles.includes(el.dataset.opcion));
}

export function mostrarEjes(visible) { $("f-eje").closest("fieldset").classList.toggle("oculto", !visible); }
export function tituloProcesos(cantidad) { $("titulo-proceso").textContent = `PROCESO (${cantidad})`; }

export function alBuscar(fn) {
  for (const id of ["f-codigo", "f-indicador"]) $(id).oninput = () => fn({codigo: $("f-codigo").value, indicador: $("f-indicador").value});
}
export function limpiarBusqueda() { $("f-codigo").value = $("f-indicador").value = ""; }
export function alBorrar(fn) { $("borrar").onclick = fn; }
export function alCambiarPagina(fn) {
  document.querySelectorAll("[data-pagina]").forEach(b => b.onclick = () => fn(b.dataset.pagina));
}

// ----------------------------------------------------------------- Página SUMERCE
function rueda(promesas, prom) {
  let s = "<svg viewBox='0 0 500 500' xmlns='http://www.w3.org/2000/svg'><g transform='translate(250,250)'>";
  promesas.forEach((p, i) => s += `<path d='M0,-220 A220,220 0 0,1 169.4,-140.7 L0,0 Z' fill='${p.promedio == null ? "#e4e4e4" : p.color}' stroke='white' stroke-width='8' transform='rotate(${i * 360 / 7})'><title>${p.nombre}: ${p.promedio == null ? "sin datos" : pct(p.promedio)} · ${p.cantidad} indicadores</title></path>`);
  s += "<circle r='112' fill='white'/>";
  promesas.forEach((p, i) => {
    if (p.promedio == null) return;
    const a = (i * 360 / 7 + 180 / 7) * Math.PI / 180, x = 166 * Math.sin(a), y = -166 * Math.cos(a);
    s += `<text x='${x}' y='${y - 6}' text-anchor='middle' font-size='38' font-weight='700' fill='white'>${p.letra}</text>`;
    s += `<text x='${x}' y='${y + 20}' text-anchor='middle' font-size='16' fill='white'>${pct(p.promedio)}</text>`;
  });
  s += `<text y='-16' text-anchor='middle' font-size='14' font-weight='600' letter-spacing='2' fill='#5f6478'>PROMEDIO</text>`;
  s += `<text y='28' text-anchor='middle' font-size='44' font-weight='700' fill='#2b2a5e'>${pct(prom)}</text></g></svg>`;
  return s;
}

function punto(e) {
  const t = {verde: "Cumple", rojo: "No cumple", vacio: "Sin dato"}[e] || e;
  return `<div class="punto" style="background:${SEMAFORO[e]}" title="${t}" role="img" aria-label="${t}"></div>`;
}

export function pintarSumerce({filas, total, promesas, promedio}, meses) {
  $("total").innerHTML = `<div class="numero">${miles(total)}</div>TOTAL INDICADORES`;
  $("tarjetas").innerHTML = promesas.map(p => `<div class="tarjeta" style="--c:${p.color}"><div class="numero">${p.cantidad}</div><div class="nombre">${p.nombre.toUpperCase()}</div></div>`).join("");
  $("rueda").innerHTML = rueda(promesas, promedio);
  $("conteo").textContent = `${miles(filas.length)} indicadores`;
  if (!filas.length) { $("tabla").innerHTML = "<p class='aviso'>Ningún indicador coincide con los filtros.</p>"; return; }
  const cuerpo = filas.map(r => {
    const nombre = r.almera ? `<a href="${ALMERA}${r.almera}" target="_blank" rel="noopener noreferrer">${esc(r.indicador)}</a>` : esc(r.indicador);
    const puntos = r.periodicidad === "Mensual"
      ? [r.sem1, r.sem2, r.sem3].map(s => `<td class="centro">${punto(s)}</td>`).join("")
      : `<td colspan="3" class="centro">${punto(r.sem3)}</td>`;
    return `<tr><td class="centro codigo">${esc(r.codigo)}</td><td>${nombre}</td>${puntos}<td class="centro valor">${esc(r.texto)}</td></tr>`;
  }).join("");
  $("tabla").innerHTML = `<table><thead><tr><th class="centro">Código</th><th>Indicador</th>${meses.map(m => `<th class="centro">${esc(m)}</th>`).join("")}<th class="centro">%</th></tr></thead><tbody>${cuerpo}</tbody></table>`;
}

// ----------------------------------------------------------------- Página Escalera
// Muñeco azul que sube la escalera (dibujo tipo boceto: trazo oscuro con relleno azul).
// Cada extremidad se dibuja dos veces: contorno grueso oscuro y relleno azul encima.
function munieco() {
  const trazo = d => `<path d="${d}" class="m-borde"/><path d="${d}" class="m-relleno"/>`;
  return `<div class="munieco" aria-hidden="true"><svg viewBox="0 0 80 100" xmlns="http://www.w3.org/2000/svg">
    <g class="m-cuerpo">
      <g class="m-normal"><g class="m-brazo-atras">${trazo("M40 32 L28 44 L20 37")}</g></g>
      <g class="m-pierna-atras">${trazo("M36 58 L26 74 L13 79")}</g>
      ${trazo("M42 28 L36 58")}
      <g class="m-pierna-frente">${trazo("M37 58 L51 71 L50 90")}</g>
      <g class="m-normal"><g class="m-brazo-frente">${trazo("M42 32 L55 41 L65 33")}</g></g>
      <g class="m-arriba">
        <g class="m-alza-izq">${trazo("M40 32 L30 20 L25 6")}</g>
        <g class="m-alza-der">${trazo("M43 32 L58 24 L66 9")}</g>
      </g>
      <circle cx="47" cy="15" r="10" class="m-cabeza"/>
      <path d="M41 11 l9 9 M45 8 l7 7 M40 16 l5 5" class="m-rayas"/>
    </g></svg></div>`;
}

export function pintarEscalera({ranking, escalones}) {
  $("e-tabla").innerHTML = `<table><thead><tr><th class="centro">#</th><th>Proceso</th><th class="centro">Indicadores</th><th class="centro">Promedio SUMERCE</th></tr></thead><tbody>${
    ranking.map(r => `<tr><td class="centro">${r.ranking}</td><td>${esc(r.proceso)}</td><td class="centro">${r.indicadores}</td><td class="centro valor">${pct(r.promedio, 2)}</td></tr>`).join("")}</tbody></table>`;

  let html = "";
  for (const {nombre, procesos} of escalones) {
    const [colores, nivel, izq] = ESCALON[nombre];
    const columnas = procesos.length > 5 ? ";column-count:2;column-gap:18px" : "";
    const textos = procesos.map(p => esc((MARCA[p.marca] || "") + p.nombre));
    html += `<div class="escalon" style="bottom:${nivel * 14.3}%;left:${izq}%;width:${83 - izq}%;background:linear-gradient(90deg,${colores})${columnas}">${textos.join("<br>")}</div>`;
    html += `<div class="rango" style="bottom:${nivel * 14.3 + 5}%">${esc(nombre)}</div>`;
  }
  $("e-escalera").innerHTML = html + `<div class="trofeo" aria-hidden="true">🏆</div>` + munieco();
}
