// CONTROLADOR: arranca la app, recibe los clics y búsquedas de la vista, actualiza el
// modelo y le pide a la vista que vuelva a dibujar lo que cambió.

import {Modelo, PROMESAS} from "./modelo.js";
import * as vista from "./vista.js";

const modelo = new Modelo();
const multiple = e => e.ctrlKey || e.metaKey;   // Ctrl + clic (Cmd en Mac)

const pintarSumerce = () => vista.pintarSumerce(modelo.sumerce(), modelo.meses);
const pintarEscalera = () => vista.pintarEscalera(modelo.escalera());

function pintarProcesos() {
  const posibles = modelo.procesosPosibles();
  vista.tituloProcesos(posibles.length);
  vista.crearBotones("f-proceso", posibles, (o, e) => elegir("proceso", o, e));
  vista.marcarBotones("f-proceso", modelo.filtros.proceso);
}

// Qué control muestra cada grupo de filtros y qué hay que redibujar cuando cambia.
const GRUPOS = {
  subgerencia: {id: "f-subgerencia", tipo: "botones", luego: () => { pintarProcesos(); pintarSumerce(); }},
  proceso:     {id: "f-proceso",     tipo: "botones", luego: pintarSumerce},
  eje:         {id: "f-eje",         tipo: "casillas", luego: pintarSumerce},
  promesa:     {id: "f-promesa",     tipo: "casillas", luego: pintarSumerce},
  ePromesa:    {id: "e-promesa",     tipo: "botones", luego: pintarEscalera},
};

function marcar(grupo) {
  const {id, tipo} = GRUPOS[grupo];
  (tipo === "botones" ? vista.marcarBotones : vista.marcarCasillas)(id, modelo.filtros[grupo]);
}

function elegir(grupo, opcion, evento) {
  modelo.seleccionar(grupo, opcion, multiple(evento));
  marcar(grupo);
  GRUPOS[grupo].luego();
}

function crearFiltros() {
  const colorPromesa = n => PROMESAS.find(p => p.nombre === n).color;
  vista.crearBotones("f-subgerencia", modelo.opciones("subgerencia"), (o, e) => elegir("subgerencia", o, e));
  vista.crearCasillas("f-eje", modelo.opciones("eje"), (o, e) => elegir("eje", o, e));
  vista.mostrarEjes(modelo.opciones("eje").length > 0);   // IV Trim 2025 no trae ejes
  vista.crearCasillas("f-promesa", PROMESAS.map(p => p.nombre), (o, e) => elegir("promesa", o, e), colorPromesa);
  vista.crearBotones("e-promesa", PROMESAS.map(p => p.nombre), (o, e) => elegir("ePromesa", o, e));
  pintarProcesos();
}

let espera;
vista.alBuscar(texto => {
  modelo.busqueda = texto;
  clearTimeout(espera);
  espera = setTimeout(pintarSumerce, 250);
});

vista.alBorrar(() => {
  modelo.limpiarFiltros();
  vista.limpiarBusqueda();
  for (const g of ["subgerencia", "eje", "promesa"]) marcar(g);
  pintarProcesos();
  pintarSumerce();
});

vista.alCambiarPagina(pagina => { if (modelo.cargado) vista.mostrarPagina(pagina); });

async function iniciar() {
  try {
    await modelo.cargar(new URLSearchParams(location.search).get("t"));
    vista.mostrarCabecera(modelo.titulo, modelo.generado);
    crearFiltros();
    pintarSumerce();
    pintarEscalera();
    vista.mostrarPagina("sumerce");
  } catch (e) {
    vista.mostrarError(e.message);
  }
}
iniciar();
