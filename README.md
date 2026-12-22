# ¿Qué tan SUMERCÉ somos? — tablero web

## Qué se sube a GitHub
Solo **index.html**, **logo.png** y **datos.json**. El Excel NO se sube.

`datos.json` lleva únicamente lo que el tablero muestra: código, nombre del indicador,
enlace a Almera, periodicidad, eje, promesa, proceso, subgerencia, color de los tres
semáforos, si tiene meta y el % de cumplimiento. No lleva valores, metas, fórmulas ni
responsables del análisis.

## Cada trimestre
1. Abre `preparar.html` en tu computador (doble clic). Necesita internet para el lector de Excel.
2. Elige el Reporte_Ind. Revisa el resumen y haz clic en **Descargar datos.json**.
3. En el repositorio: **Add file > Upload files**, sube `datos.json` y **Commit changes**.
4. En unos minutos el tablero muestra el nuevo trimestre. Recarga con Ctrl + F5.

`preparar.html` no hace falta subirlo; no contiene datos.

## Publicar por primera vez
1. Repositorio nuevo en calidadHUSRT, por ejemplo `sumerce`.
2. Sube `index.html`, `logo.png` y `datos.json`.
3. **Settings > Pages** > *Deploy from a branch* > `main` / `(root)` > **Save**.
4. Dirección: `https://calidadhusrt.github.io/sumerce/`

## Iframe para Almera
```html
<div style="width: 100%; height: 90vh; overflow: hidden;">
  <iframe src="https://calidadhusrt.github.io/sumerce/" title="SUMERCE" width="100%" height="100%" frameborder="0" style="width: 100%; height: 100%; border: none;"></iframe>
</div>
```

## Si ya subiste el datos.xlsx completo
Borrarlo no basta: queda en el historial del repositorio. Borra el repositorio
(**Settings > Delete this repository**) y créalo de nuevo solo con estos tres archivos.
