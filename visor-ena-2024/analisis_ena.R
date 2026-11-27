# Ejecutar desde la carpeta del proyecto: Rscript analisis_ena.R
# La cartografía es opcional: Rscript analisis_ena.R departamentos.geojson
data <- read.csv("indicadores_ena.csv", colClasses = c(codigo = "character"),
                 fileEncoding = "UTF-8", check.names = FALSE)
stopifnot(nrow(data) == 24L, !anyDuplicated(data$codigo),
          all(data$total_2022 > 0), all(data$total_2024 > 0),
          all(data$agricola_2022 <= data$total_2022),
          all(data$agricola_2024 <= data$total_2024))

data$pct_2022 <- 100 * data$agricola_2022 / data$total_2022
data$pct_2024 <- 100 * data$agricola_2024 / data$total_2024
model <- lm(pct_2024 ~ pct_2022, data = data)
data$ajustado <- fitted(model)
data$residuo <- residuals(model)
print(summary(model))
write.csv(data, "resultados_ols.csv", row.names = FALSE, fileEncoding = "UTF-8")

args <- commandArgs(trailingOnly = TRUE)
if (length(args)) {
  shp <- sf::st_read(args[1], quiet = TRUE)
  stopifnot("codigo" %in% names(shp))
  shp$codigo <- as.character(shp$codigo)
  if (anyDuplicated(shp$codigo)) {
    stop("Hay más de una geometría por código. Disolver los polígonos por código.")
  }
  rows <- match(data$codigo, shp$codigo)
  if (anyNA(rows)) stop("Faltan geometrías para códigos incluidos en el modelo.")
  shp <- sf::st_make_valid(shp[rows, ])
  shp <- sf::st_transform(shp, 6933)
  nb <- spdep::poly2nb(shp, row.names = data$codigo, queen = TRUE)
  if (any(spdep::card(nb) == 0)) {
    stop("Hay departamentos sin vecinos. Revisar la geometría y la tolerancia.")
  }
  weights <- spdep::nb2listw(nb, style = "W")
  print(spdep::lm.morantest(model, weights, alternative = "two.sided"))
  print(spdep::lm.RStests(model, weights, test = "all"))
}
