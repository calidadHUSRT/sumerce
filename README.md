# ¿Qué tan SUMERCÉ somos? — tablero web

Cada trimestre tiene su propio enlace. El código es uno solo; los datos de cada trimestre van
en un archivo aparte dentro de `datos/`.

## Código (modelo, vista y controlador)
| Archivo | Qué hace |
|---|---|
| `index.html` | Estructura de la página. |
| `css/estilos.css` | Apariencia. |
| `js/modelo.js` | Carga el trimestre, guarda los filtros elegidos y calcula las medidas (iguales al .pbix). No toca la página. |
| `js/vista.js` | Dibuja tarjetas, filtros, tabla, rueda y escalera, y avisa de los clics. No calcula nada. |
| `js/controlador.js` | Arranca el tablero, recibe los clics, actualiza el modelo y pide a la vista que redibuje. |

Si cambias algo en `css/` o `js/`, sube el número `?v=` en las dos líneas marcadas con VERSION
en `index.html` (por ejemplo `2026-12-28b` → `2027-01-15`); así ningún navegador mezcla archivos viejos y nuevos.

Para probarlo en tu equipo hace falta un servidor local (con doble clic no carga los datos):
`python -m http.server` en la carpeta y abrir http://localhost:8000/?t=2026-T3

## Enlaces por trimestre
| Trimestre | Archivo | Enlace |
|---|---|---|
| IV 2025 | `datos/2025-T4.json` | https://calidadhusrt.github.io/sumerce/?t=2025-T4 |
| I 2026 | `datos/2026-T1.json` | https://calidadhusrt.github.io/sumerce/?t=2026-T1 |
| II 2026 | `datos/2026-T2.json` | https://calidadhusrt.github.io/sumerce/?t=2026-T2 |
| III 2026 | `datos/2026-T3.json` | https://calidadhusrt.github.io/sumerce/?t=2026-T3 |

Sin `?t=`, el enlace https://calidadhusrt.github.io/sumerce/ muestra el trimestre más reciente.

## Agregar un trimestre
1. Abre `preparar.html` (doble clic) y elige el Reporte_Ind del trimestre.
2. Descarga el archivo que te propone, por ejemplo `2026-T4.json`.
3. Ponlo en la carpeta `datos/` y súbelo:
   ```
   git add datos/2026-T4.json
   git commit -m "Datos IV Trimestre 2026"
   git push
   ```
4. En uno o dos minutos funciona su enlace: `https://calidadhusrt.github.io/sumerce/?t=2026-T4`
5. Agrega la fila a la tabla de arriba.

Los trimestres anteriores no cambian: cada uno conserva su archivo.

## Regla especial del II Trimestre 2026
Su Power Query quitaba los indicadores sin meta en abril antes de calcular todo. Para
reproducir esas cifras, `2026-T2.json` se generó marcando en `preparar.html` la opción
"Quitar del todo los indicadores sin meta en el primer mes". Para los demás trimestres,
déjala sin marcar.

## I Trimestre 2026
`2026-T1.json` se generó con los datos guardados en `SUMERCE_T1_2026.pbix` (los que se
publicaron), porque el Excel de ese trimestre no trae `COD_ALMERA` ni `Ejes de acreditación`
y tiene 199 indicadores que el tablero no incluía. Reglas de ese trimestre: TOTAL INDICADORES
cuenta todos los indicadores (no exige meta) y el proceso "SISTEMA DE INFORMACION Y ATENCION AL
USUARIO" aparece como SIAU.

## IV Trimestre 2025
`2025-T4.json` sale de los datos guardados en `sumerceII.pbix`. Ese trimestre solo tenía
semáforos, promesa, proceso y subgerencia: no hay filtro de ejes ni enlace a Almera, y todos
los indicadores se muestran con tres semáforos. El cumplimiento es el `resultado SUMERCE`
que ya venía calculado (0,6667 en vez de 0,66) y TOTAL INDICADORES cuenta todos.

## Iframe para Almera (uno por página de trimestre)
```html
<div style="width: 100%; height: 90vh; overflow: hidden;">
  <iframe src="https://calidadhusrt.github.io/sumerce/?t=2026-T3" title="SUMERCE III Trimestre 2026" width="100%" height="100%" frameborder="0" style="width: 100%; height: 100%; border: none;"></iframe>
</div>
```
Cambia solo `?t=2026-T3` y el título en cada página.

## Qué se publica
Solo lo que muestra el tablero: código, nombre del indicador, enlace a Almera, periodicidad,
eje, promesa, proceso, subgerencia, color de los semáforos, si tiene meta y el % de
cumplimiento. **Nunca subas el Excel**: el `.gitignore` lo bloquea, y `preparar.html` se
queda solo en tu equipo.
