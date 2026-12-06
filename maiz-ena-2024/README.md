# Maíz amiláceo en el Perú · ENA 2024

Aplicación de Google Earth Engine para el curso de Estadística Espacial de la Universidad Nacional del Altiplano. Explora la estimación de rendimiento departamental, el NDVI agrícola y la regresión espacial calculada en R.

[Abrir la aplicación de Earth Engine](https://proyecto-espacial-gee.projects.earthengine.app/view/maz-amilceo-ena-2024)

## Datos y estimación

- INEI, módulo `03_CAP200AB.csv` de la ENA 2024, código de cultivo 2108. Se analizan cosechas de productores personas naturales con entrevista completa y área, producción y factor válidos. La cantidad se convierte a toneladas con la equivalencia en kg de la encuesta. La estimación es la producción expandida dividida entre las hectáreas cosechadas expandidas.
- Se presentan dos ventanas. La ventana ENA incluye todos los registros elegibles del módulo. La campaña modelada incluye inicios de cosecha de enero a agosto de 2024 y siembras desde agosto de 2023 hasta el inicio de cosecha. El formulario puede incluir producción prevista dentro del período de referencia.
- De 165 711 filas del módulo, 12 416 corresponden a cosechas válidas del cultivo y marco seleccionado. En la campaña quedan 10 623. Se muestran cifras para 16 de 25 unidades territoriales con 30 o más unidades agrícolas y 10 o más segmentos. Puno tiene siete unidades y seis segmentos en la campaña. Los cortes son criterios exploratorios de cobertura, sin estimación de la varianza del diseño complejo.
- Google Earth Engine redujo 19 compuestos MOD13Q1 de septiembre de 2023 a junio de 2024. Se tomó la mediana por píxel con seis o más observaciones válidas y `SummaryQA=0`. Se emplearon las clases agrícolas 12 y 14 de MCD12Q1 2023 y la grilla sinusoidal MODIS a escala de 1 km para la media zonal. El NDVI caracteriza vegetación agrícola general. El modelo principal requiere 20 píxeles agrícolas válidos por departamento. Huánuco, Pasco y Tacna permanecen disponibles en el mapa de rendimiento.
- Las aristas Queen proceden de intersecciones geométricas entre polígonos de geoBoundaries 6.0.0 en Earth Engine. Se usa el subgrafo inducido y se normalizan las filas después de seleccionar las observaciones del modelo.

## Resultados

| Indicador | Modelo principal con NDVI agrícola | Sensibilidad con NDVI territorial |
| --- | --- | --- |
| Departamentos | 13 | 16 |
| R² de OLS | 0,337 | 0,419 |
| Pendiente por 0,10 de NDVI, t/ha | −0,648 | −0,171 |
| I de Moran de los residuos | 0,065 | −0,154 |
| p de Moran | 0,278 | 0,749 |
| AICc de OLS / SAR / SEM | 25,19 / 29,40 / 29,42 | 23,41 / 26,95 / 26,31 |

OLS se conserva en ambos análisis. La regla exige p de Moran < 0,05 y una mejora de AICc de al menos 2 para seleccionar un modelo espacial. Moran se contrasta bajo el modelo OLS gaussiano mediante 9 999 simulaciones de residuos refitados. SAR y SEM se ajustan por máxima verosimilitud y se usan para comparar el ajuste. Los contrastes del modelo son exploratorios y tratan las estimaciones departamentales como observaciones. La pendiente expresa una asociación departamental. Los dos modelos de NDVI abarcan muestras distintas.

## Reproducción

1. Descarga el ZIP del INEI y extrae `ENA_2024/973-Modulo1895/03_CAP200AB.csv`.
2. Ejecuta `Rscript 01_estimaciones.R /ruta/03_CAP200AB.csv` desde esta carpeta. Se generan estimaciones y un control de cobertura en `data/`.
3. En el Code Editor de Earth Engine ejecuta `02_ndvi_y_vecindad.js`. La consola emite las tablas de NDVI y la lista de vecinos. Esta carpeta incluye los CSV ya generados y enlazados a CCDD.
4. Ejecuta `Rscript 03_modelos.R` para el análisis principal y `Rscript 03_modelos.R data total` para la sensibilidad. Verificado con R 4.5.0. Se vuelven a generar las salidas `diagnostico`, `comparacion` y `resultados`.
5. Ejecuta `python 04_compilar_app.py` tras actualizar los CSV. Pega `app_gee_maiz.js` en el Code Editor y pulsa **Run**. En el visor, selecciona Cusco y verifica 1,96 t/ha, cambia al mapa de residuos y selecciona Puno para verificar el estado de cobertura.

## Fuentes

- [INEI, descarga oficial de microdatos, diccionario y cuestionario](https://www.datosabiertos.gob.pe/dataset/encuesta-nacional-agropecuaria-ena-2024-instituto-nacional-de-estad%C3%ADstica-e-inform%C3%A1tica-0).
- [INEI, ficha técnica de la ENA 2024](https://proyectos.inei.gob.pe/iinei/srienaho/Descarga/DocumentosMetodologicos/2024-62/03_FICHA_TECNICA_ENA_2024.pdf).
- NASA LP DAAC, [MOD13Q1](https://developers.google.com/earth-engine/datasets/catalog/MODIS_061_MOD13Q1) y [MCD12Q1](https://developers.google.com/earth-engine/datasets/catalog/MODIS_061_MCD12Q1).
- William & Mary geoLab, [geoBoundaries 6.0 ADM1](https://developers.google.com/earth-engine/datasets/catalog/WM_geoLab_geoBoundaries_600_ADM1). Límites referenciales.

## Evidencia estadística de la campaña 2023–2024

Los comandos de reproducción del paso 4 generan el intervalo t al 95 % de la pendiente por 0,10 de NDVI, R² ajustado y RMSE al retirar un departamento por turno en diagnostico_modelo.csv. resultados_departamentales.csv incluye la distancia de Cook y la pendiente al retirar cada departamento. pruebas_rs.csv contiene los contrastes de Rao con matriz Queen normalizada por filas. Los archivos con sufijo _ndvi_total repiten los cálculos para el NDVI territorial.

| Resultado principal (13 departamentos) | Estimación |
| --- | --- |
| Pendiente por +0,10 de NDVI agrícola | −0,648 t/ha (IC 95 % de −1,252 a −0,045), p = 0,0376 |
| R² / R² ajustado | 0,337 / 0,276 |
| RMSE de ajuste / al omitir cada departamento | 0,457 / 0,542 t/ha |
| Pendientes al omitir un departamento | −0,828 a −0,443 t/ha |
| Moran residual (9 999 simulaciones) | I = 0,065, p = 0,278 |
| RS error / rezago (p asintóticos) | 0,791 / 0,785 |
| RS error / rezago ajustados por la otra alternativa (p) | 0,950 / 0,929 |
| AICc OLS / SAR / SEM | 25,19 / 29,40 / 29,42 |

Se conserva OLS por su menor AICc y por el diagnóstico de residuos. Con 13 observaciones, los contrastes tienen capacidad limitada para detectar dependencia. El intervalo supone errores independientes con varianza constante y trata los rendimientos estimados como observaciones. La incertidumbre del diseño muestral de la ENA requiere una estimación aparte. El NDVI mide la vegetación agrícola general y la asociación es entre departamentos. El análisis territorial alternativo también da una pendiente negativa, pero cambia tanto la máscara como la muestra (16 departamentos). Se reservan altitud y precipitación para incorporar mediciones que correspondan a la superficie agrícola y al período de análisis.

Referencia metodológica para RS y sus variantes ajustadas: https://r-spatial.github.io/spdep/reference/lm.RStests.html

## Exploración y comparación

En Explorar, selecciona Cusco desde el mapa, el menú o un punto del gráfico. La ficha, la tabla de campaña y el contorno señalan el mismo departamento. El gráfico conserva los 13 departamentos del modelo y destaca la selección en naranja. La recta representa el ajuste OLS y el rótulo del mapa identifica la capa activa y su período.

En Comparar, elige Cusco y Puno para contrastar el rendimiento, NDVI, ajuste, residuo y cobertura en las mismas ventanas. El guion indica ausencia de un valor publicable. Puno conserva su NDVI y queda fuera de la regresión. Resultados y método reúne el intervalo de la pendiente, las pruebas espaciales y la comparación de modelos. Para previsualizar esta versión en Earth Engine, ejecuta app_gee_maiz.js en el Code Editor.

### Fase 4 · lectura del mapa
La leyenda cuenta las 25 unidades territoriales por clase del indicador activo. Para el modelo, si faltan ambos insumos se muestra primero el motivo ENA. La ficha conserva el recuento de píxeles. El botón Volver al Perú recupera la extensión nacional.

Las capas opcionales cubren septiembre de 2023 a junio de 2024. CHIRPS suma los 304 días completos (mm). MODIS presenta la mediana de NDVI de píxeles agrícolas con seis o más observaciones válidas, con los filtros del script 02. Los controles de opacidad son independientes. El NDVI se dibuja sobre la lluvia cuando ambos están activos. Estas imágenes describen la campaña y el ajuste estadístico sigue usando los agregados departamentales originales.

### Fase 5 · piloto distrital de Puno
Seleccionar Puno en el menú de departamentos habilita las fichas de Puno, Ácora, Ilave y Juliaca. Las fichas usan el UBIGEO de seis dígitos, límites censales distritales referenciales del INEI (2023) y estadísticas zonales de septiembre de 2023 a junio de 2024. La lluvia CHIRPS es la media espacial de las sumas de los 304 días, calculada a escala de 5566 m. El NDVI es la media distrital de las medianas temporales agrícolas, en la proyección MODIS a 1 km, con un mínimo de 20 píxeles válidos. Se presentan el conteo y los motivos de ausencia. La muestra departamental de siete unidades en seis segmentos impide publicar rendimiento ENA por distrito con los criterios de este visor.

Los polígonos de data/distritos_piloto_puno.geojson proceden de https://ide.inei.gob.pe/files/Distrito.rar (DISTRITO.gpkg). Se seleccionaron los UBIGEO 210101, 210102, 210501 y 211101 con ogr2ogr, se simplificaron a 0,0007 grados y se conservaron cinco decimales. Las cifras son aproximaciones ambientales sensibles a los límites y resolución. Cada ficha se calcula en Earth Engine al consultarla. Ejecutar 04_compilar_app.py vuelve a integrar geometrías y agregados en el código publicado.
