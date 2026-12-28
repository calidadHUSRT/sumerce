// CONTROLADOR: arranca la app, recibe los clics y búsquedas de la vista, actualiza el
// modelo y le pide a la vista que vuelva a dibujar lo que cambió.

// Modelo y vista se cargan con la misma versión (?v=...) con la que index.html cargó este
// archivo: así el navegador nunca mezcla una vista vieja guardada en caché con una página nueva.
const version = new URL(import.meta.url).search;
const [{Modelo, PROMESAS}, vista] = await Promise.all([import(`./modelo.js${version}`), import(`./vista.js${version}`)]);

const modelo = new Modelo();
const multiple = e => e.ctrlKey || e.metaKey;   // Ctrl + clic (Cmd en Mac)

// Qué control muestra cada grupo de filtros.
const GRUPOS = {
  subgerencia: {id: "f-subgerencia", tipo: "botones"},
  proceso:     {id: "f-proceso",     tipo: "botones"},
  eje:         {id: "f-eje",         tipo: "casillas"},
  promesa:     {id: "f-promesa",     tipo: "casillas"},
  ePromesa:    {id: "e-promesa",     tipo: "botones"},
};
const FILTROS_SUMERCE = ["subgerencia", "proceso", "eje", "promesa"];

function marcar(grupo) {
  const {id, tipo} = GRUPOS[grupo];
  (tipo === "botones" ? vista.marcarBotones : vista.marcarCasillas)(id, modelo.filtros[grupo]);
}

// Página SUMERCE: filtros cruzados (cada filtro muestra solo las opciones que existen con
// lo elegido en los demás), tarjetas, rueda y tabla.
function actualizarSumerce() {
  for (const g of FILTROS_SUMERCE) {
    const disponibles = modelo.disponibles(g);
    vista.mostrarOpciones(GRUPOS[g].id, disponibles);
    marcar(g);
    if (g === "proceso") vista.tituloProcesos(disponibles.length);
  }
  vista.pintarSumerce(modelo.sumerce(), modelo.meses);
}
const actualizarEscalera = () => vista.pintarEscalera(modelo.escalera());

function elegir(grupo, opcion, evento) {
  modelo.seleccionar(grupo, opcion, multiple(evento));
  if (grupo === "ePromesa") { marcar(grupo); actualizarEscalera(); }
  else actualizarSumerce();
}

function crearFiltros() {
  const colorPromesa = n => PROMESAS.find(p => p.nombre === n).color;
  const al = grupo => (o, e) => elegir(grupo, o, e);
  vista.crearBotones("f-subgerencia", modelo.opciones("subgerencia"), al("subgerencia"));
  vista.crearBotones("f-proceso", modelo.opciones("proceso"), al("proceso"));
  vista.crearCasillas("f-eje", modelo.opciones("eje"), al("eje"));
  vista.mostrarEjes(modelo.opciones("eje").length > 0);   // IV Trim 2025 no trae ejes
  vista.crearCasillas("f-promesa", PROMESAS.map(p => p.nombre), al("promesa"), colorPromesa);
  vista.crearBotones("e-promesa", PROMESAS.map(p => p.nombre), al("ePromesa"));
}

let espera;
vista.alBuscar(texto => {
  modelo.busqueda = texto;
  clearTimeout(espera);
  espera = setTimeout(actualizarSumerce, 250);
});

vista.alBorrar(() => {
  modelo.limpiarFiltros();
  vista.limpiarBusqueda();
  actualizarSumerce();
});

vista.alCambiarPagina(pagina => { if (modelo.cargado) vista.mostrarPagina(pagina); });

async function iniciar() {
  try {
    await modelo.cargar(new URLSearchParams(location.search).get("t"));
    vista.mostrarCabecera(modelo.titulo, modelo.generado);
    crearFiltros();
    actualizarSumerce();
    actualizarEscalera();
    vista.mostrarPagina("sumerce");
  } catch (e) {
    vista.mostrarError(e.message);
  }
}
iniciar();
