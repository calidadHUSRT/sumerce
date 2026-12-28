// MODELO: carga los datos del trimestre, guarda el estado de los filtros y calcula
// las medidas del tablero (iguales al .pbix). No toca la página: no usa document.

export const PROMESAS = [
  {nombre: "Seguro", letra: "S", color: "#EC6E62"}, {nombre: "Universitario", letra: "U", color: "#EA964D"},
  {nombre: "Mejorado", letra: "M", color: "#F4CF3B"}, {nombre: "Eficiente", letra: "E", color: "#5DC3AE"},
  {nombre: "Responsable", letra: "R", color: "#5FABDC"}, {nombre: "Cálido", letra: "C", color: "#AAB5B7"},
  {nombre: "Excelente", letra: "E", color: "#A47BB3"}];

// Intervalos de la escalera, del más bajo al más alto.
export const INTERVALOS = ["< 80%", "80% - 84%", "85% - 89%", "90% - 94%", "95% - 99%", "100%"];

const unicos = (f, c) => [...new Set(f.map(r => r[c]).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es"));
export const promedio = v => { const n = v.filter(x => x != null && !isNaN(x)); return n.length ? n.reduce((a, b) => a + b, 0) / n.length : null; };

// ----------------------------------------------------------------- Medidas
const totalIndicadores = f => new Set(f.filter(r => r.con_meta).map(r => r.indicador)).size;
const porPromesa = f => PROMESAS.map(p => {
  const d = f.filter(r => r.promesa === p.nombre);
  return {...p, cantidad: totalIndicadores(d), promedio: promedio(d.map(r => r.cumplimiento))};
});
const promedioSumerce = f => promedio(porPromesa(f).map(p => p.promedio));
const intervalo = p => p === 1 ? "100%" : p >= .95 ? "95% - 99%" : p >= .90 ? "90% - 94%" : p >= .85 ? "85% - 89%" : p >= .80 ? "80% - 84%" : "< 80%";

// ----------------------------------------------------------------- Carga
// Cada trimestre es un archivo aparte: datos/2026-T3.json -> index.html?t=2026-T3
// Sin trimestre se busca el más reciente que exista.
async function buscarArchivo(t) {
  if (t) {
    if (!/^\d{4}-T[1-4]$/.test(t)) throw new Error(`Trimestre no válido: "${t}". Usa por ejemplo ?t=2026-T3`);
    const r = await fetch(`datos/${t}.json`, {cache: "no-store"});
    if (!r.ok) throw new Error(`No hay datos para ${t}. Sube datos/${t}.json al repositorio.`);
    return r;
  }
  const hoy = new Date();
  let anio = hoy.getFullYear(), q = Math.floor(hoy.getMonth() / 3) + 1;
  for (let i = 0; i < 12; i++) {           // revisa hacia atrás hasta 3 años
    const r = await fetch(`datos/${anio}-T${q}.json`, {cache: "no-store"});
    if (r.ok) return r;
    if (--q === 0) { q = 4; anio--; }
  }
  throw new Error("No se encontró ningún archivo en la carpeta datos/.");
}

export class Modelo {
  constructor() {
    this.filas = [];
    this.titulo = ""; this.meses = []; this.generado = "";
    this.filtros = {subgerencia: new Set(), proceso: new Set(), eje: new Set(), promesa: new Set(), ePromesa: new Set()};
    this.busqueda = {codigo: "", indicador: ""};
  }

  async cargar(trimestre) {
    const j = await (await buscarArchivo(trimestre)).json();
    this.filas = j.filas.map(f => Object.fromEntries(j.campos.map((c, i) => [c, f[i]])));
    Object.assign(this, {titulo: j.titulo, meses: j.meses, generado: j.generado});
  }

  get cargado() { return this.filas.length > 0; }
  opciones(campo) { return unicos(this.filas, campo); }

  // Filtros cruzados: opciones de un grupo que existen con lo elegido en los DEMÁS filtros
  // (y la búsqueda). Las ya elegidas se mantienen para poder quitarlas.
  disponibles(grupo) {
    const hay = new Set(this.filtradas(grupo).map(r => r[grupo]));
    const todas = grupo === "promesa" ? PROMESAS.map(p => p.nombre) : this.opciones(grupo);
    return todas.filter(o => hay.has(o) || this.filtros[grupo].has(o));
  }

  // Sin "multiple": selección única (elegir otra vez la única opción activa la quita).
  // Con "multiple" (Ctrl + clic): agrega o quita la opción sin tocar las demás.
  seleccionar(grupo, opcion, multiple) {
    const s = this.filtros[grupo];
    if (multiple) { s.has(opcion) ? s.delete(opcion) : s.add(opcion); return; }
    const solo = s.size === 1 && s.has(opcion);
    s.clear();
    if (!solo) s.add(opcion);
  }

  limpiarFiltros() {
    for (const k of ["subgerencia", "proceso", "eje", "promesa"]) this.filtros[k].clear();
    this.busqueda = {codigo: "", indicador: ""};
  }

  // Filas que cumplen todos los filtros; con "excepto" se ignora ese grupo (para los filtros cruzados).
  filtradas(excepto) {
    const grupos = ["subgerencia", "proceso", "eje", "promesa"].filter(g => g !== excepto && this.filtros[g].size);
    const cod = this.busqueda.codigo.trim(), txt = this.busqueda.indicador.trim().toLocaleLowerCase("es");
    return this.filas.filter(r => grupos.every(g => this.filtros[g].has(r[g])) &&
      (!cod || r.codigo.includes(cod)) && (!txt || r.indicador.toLocaleLowerCase("es").includes(txt)));
  }

  // Página SUMERCE: filas filtradas, total y resumen por promesa.
  sumerce() {
    const filas = this.filtradas(), promesas = porPromesa(filas);
    return {filas, total: totalIndicadores(filas), promesas, promedio: promedio(promesas.map(p => p.promedio))};
  }

  // Página Escalera: ranking de procesos y procesos de cada escalón.
  // marca: "oro" | "plata" | "bronce" (más indicadores al 100%) o "alerta" (los dos últimos bajo 80%).
  escalera() {
    const todas = this.filas, sel = this.filtros.ePromesa;
    const f = sel.size ? todas.filter(r => sel.has(r.promesa)) : todas;
    const ranking = unicos(f, "proceso").map(p => {
      const d = f.filter(r => r.proceso === p);
      return {proceso: p, indicadores: totalIndicadores(d), promedio: promedioSumerce(d),
              todos: todas.filter(r => r.proceso === p).length};
    }).filter(r => r.promedio != null);
    const valores = [...new Set(ranking.map(r => r.promedio))].sort((a, b) => b - a);
    ranking.forEach(r => { r.ranking = valores.indexOf(r.promedio) + 1; r.intervalo = intervalo(r.promedio); });
    ranking.sort((a, b) => a.ranking - b.ranking || a.proceso.localeCompare(b.proceso, "es"));

    const escalones = INTERVALOS.map(nombre => {
      let d = ranking.filter(r => r.intervalo === nombre), procesos;
      if (nombre === "< 80%" && d.length) {
        const peor = Math.max(...d.map(r => r.ranking));
        procesos = d.map(r => ({nombre: r.proceso, marca: r.ranking >= peor - 1 ? "alerta" : null}));
      } else if (nombre === "100%" && d.length) {
        d = [...d].sort((a, b) => b.todos - a.todos);
        const cant = [...new Set(d.map(r => r.todos))];
        procesos = d.map(r => ({nombre: r.proceso, marca: ["oro", "plata", "bronce"][cant.indexOf(r.todos)] || null}));
      } else procesos = d.map(r => ({nombre: r.proceso, marca: null}));
      return {nombre, procesos};
    });
    return {ranking, escalones};
  }
}
