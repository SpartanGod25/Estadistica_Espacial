# Superficie agrícola en el Perú · ENA 2024

Prototipo para el curso de Estadística Espacial de la Universidad Nacional del Altiplano. El visor presenta la participación de la superficie agrícola en la superficie agropecuaria por departamento. Incluye un filtro territorial, una ficha y un mapa de residuos de una regresión lineal exploratoria.

**Versión preliminar para la entrega del 27 de noviembre de 2026.**

[Abrir Visor ENA 2024](https://proyecto-espacial-gee.projects.earthengine.app/view/visor-ena-2024)

En la aplicación publicada, Puno muestra 707 368 ha de superficie agrícola en 2024, 63,1 % observado y un residuo de 19,2 puntos porcentuales.

## Abrir en Earth Engine

1. Abre el [Code Editor](https://code.earthengine.google.com/) con un proyecto de Google Cloud habilitado para Earth Engine.
2. Crea un script, pega el contenido completo de `app_ena_gee.js` y pulsa **Run** y **Save**. El script carga cartografía pública de geoBoundaries y las cifras agregadas están incorporadas en el archivo.
3. Verifica que el panel muestre **24 departamentos con cifras de la ENA**. Selecciona **Puno**, comprueba que muestre **707 368 ha** y cambia el indicador a **Residuo del modelo (p.p.)**. Selecciona **Todo el Perú** y verifica que Callao se muestre como sin dato.
4. Publica desde **Apps → New App**. Verifica en una ventana privada si la aplicación se publica con acceso abierto. Copia la URL pública de la aplicación para la entrega.

## Reproducir los resultados

Ejecuta `Rscript analisis_ena.R` desde esta carpeta. El script usa R base para reproducir el ajuste mostrado y genera `resultados_ols.csv`. El repositorio incluye ese CSV listo para revisar.

- Unidad de análisis · 24 departamentos. El cuadro oficial no presenta una fila propia para Callao.
- Indicador · 100 × superficie agrícola / superficie agropecuaria. Se usa el total agropecuario de cada año y departamento como denominador.
- Modelo preliminar · OLS de la participación agrícola departamental de 2024 sobre la participación del mismo departamento en 2022. Se usa una observación por departamento. El total nacional se presenta en la vista general y queda fuera del ajuste.
- Resultados · R² = 0,292. Pendiente = 0,427 puntos porcentuales en 2024 por cada punto porcentual adicional en 2022. La relación se interpreta como descriptiva. La regresión de esta versión se calculó en Python y el script de R reproduce el mismo modelo.
- Diagnóstico pendiente · Con una capa geográfica de un polígono o multipolígono por departamento y un campo de texto `codigo` con códigos de dos dígitos, `Rscript analisis_ena.R departamentos.geojson` ejecuta Moran de residuos y las pruebas RS de error y rezago. Para este paso se necesitan `sf` y `spdep`. Revisar el diagnóstico antes de interpretar la inferencia o seleccionar un modelo espacial.

## Próxima versión

Procesar los módulos de superficie cosechada y producción de los microdatos de ENA 2024, construir el rendimiento de maíz por departamento con el código de cultivo y la ponderación documentados, estimar el NDVI de una ventana agrícola pertinente, ejecutar Moran y comparar modelos espaciales cuando corresponda. Mantener la URL de la App al actualizar el proyecto y conservar esta versión preliminar en el historial del repositorio.

## Fuentes

- INEI, *Perú: Anuario de Estadísticas Ambientales 2025*, cuadro 1 de la sección 1.2.1, p. 101. [Publicación oficial](https://www.gob.pe/institucion/inei/informes-publicaciones/7567714-peru-anuario-de-estadisticas-ambientales-2025) · [Cuadro de 2024](https://siar.regionpiura.gob.pe/documentos/estadisticas/phpNsqG9B.PDF).
- INEI, *Perú: Anuario de Estadísticas Ambientales 2024*, cuadro 1 de la sección 1.2.1, p. 103. [Cuadro de 2021–2022](https://www.inei.gob.pe/media/MenuRecursivo/publicaciones_digitales/Est/Lib1994/libro.pdf).
- INEI, [microdatos y documentación de la ENA 2024](https://www.datosabiertos.gob.pe/dataset/encuesta-nacional-agropecuaria-ena-2024-instituto-nacional-de-estad%C3%ADstica-e-inform%C3%A1tica-inei).
- William & Mary geoLab, [geoBoundaries v6.0.0, ADM1](https://developers.google.com/earth-engine/datasets/catalog/WM_geoLab_geoBoundaries_600_ADM1), CC BY 4.0. Límites referenciales.
