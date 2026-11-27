# ENA 2024. Ratio of expanded starchy maize production to harvested hectares.
# Usage: Rscript 01_estimaciones.R path/to/03_CAP200AB.csv [output-directory]
args <- commandArgs(trailingOnly = TRUE)
if (!length(args)) stop("Provide the official 03_CAP200AB.csv from ENA 2024.")
out <- if (length(args) > 1L) args[2] else "data"
dir.create(out, recursive = TRUE, showWarnings = FALSE)
source_file <- args[1]
key <- c("CCDD", "CCPP", "CCDI", "NSEGM", "ID_PROD", "UA")
harvest_key <- c(key, "P147", "P203", "P205_N")
needed <- c(harvest_key, "NOMBREDD", "CODIGO", "RESFIN", "P204_COD",
            "P217_SUP_ha", "P219_CANT_1", "P219_CANT_2", "P219_EQUIV_KG",
            "FACTOR_PRODUCTOR", "P206_INI_ANIO", "P206_INI_MES",
            "P209_ANIO", "P209_MES")
header <- names(read.csv(source_file, nrows = 0, fileEncoding = "latin1"))
stopifnot(all(needed %in% header))
raw <- read.csv(source_file, colClasses = ifelse(header %in% needed, "character", "NULL"),
                fileEncoding = "latin1", strip.white = TRUE,
                na.strings = c("", "NA"))
stopifnot(nrow(raw) > 0)
all_depts <- unique(raw[!is.na(raw$CCDD), c("CCDD", "NOMBREDD")])
all_depts <- all_depts[order(all_depts$CCDD), ]
stopifnot(nrow(all_depts) == 25L, !anyDuplicated(all_depts$CCDD))

as_num <- function(x) suppressWarnings(as.numeric(x))
d <- subset(raw, CODIGO == "1" & RESFIN == "1" & as_num(P204_COD) == 2108)
stopifnot(nrow(d) > 0, !anyNA(d[harvest_key]), !anyDuplicated(d[harvest_key]))
d$unit <- do.call(paste, d[key])
d$segment <- do.call(paste, d[key[1:4]])
d$weight <- as_num(d$FACTOR_PRODUCTOR)
d$area <- as_num(d$P217_SUP_ha)
d$quantity_whole <- as_num(d$P219_CANT_1)
d$quantity_frac <- as_num(d$P219_CANT_2)
d$kg_per_unit <- as_num(d$P219_EQUIV_KG)
d$tonnes <- (d$quantity_whole + d$quantity_frac / 1000) * d$kg_per_unit / 1000
d$valid <- with(d, is.finite(weight) & weight > 0 &
  is.finite(area) & area > 0 & is.finite(kg_per_unit) & kg_per_unit > 0 &
  is.finite(quantity_whole) & quantity_whole >= 0 &
  is.finite(quantity_frac) & quantity_frac >= 0 & quantity_frac < 1000 &
  is.finite(tonnes) & tonnes > 0)
d$initial_harvest <- with(d, 100 * as_num(P206_INI_ANIO) + as_num(P206_INI_MES))
d$sowing <- with(d, 100 * as_num(P209_ANIO) + as_num(P209_MES))
# Retain the overlapping 2023–24 season for the satellite model.
d$in_season <- !is.na(d$initial_harvest) & !is.na(d$sowing) &
  d$initial_harvest >= 202401 & d$initial_harvest <= 202408 &
  d$sowing >= 202308 & d$sowing <= d$initial_harvest
d$weighted_area <- d$weight * d$area
d$weighted_tonnes <- d$weight * d$tonnes

calculate <- function(code, selected) {
  rows <- d[d$CCDD == code & selected, ]
  n_units <- length(unique(rows$unit))
  n_segments <- length(unique(rows$segment))
  show <- n_units >= 30 && n_segments >= 10
  totals <- c(area = sum(rows$weighted_area), tonnes = sum(rows$weighted_tonnes))
  data.frame(CCDD = code, n_records = nrow(rows), n_units, n_segments,
    status = if (nrow(rows) == 0) "no_valid_records" else
      if (show) "eligible" else "low_sample",
    weighted_ha = if (show) totals[["area"]] else NA_real_,
    weighted_t = if (show) totals[["tonnes"]] else NA_real_,
    yield_t_ha = if (show) totals[["tonnes"]] / totals[["area"]] else NA_real_)
}
summarize <- function(selected) {
  estimates <- do.call(rbind, lapply(all_depts$CCDD, calculate, selected = selected))
  cbind(estimates[1], department = all_depts$NOMBREDD, estimates[-1])
}
all_est <- summarize(d$valid)
season_est <- summarize(d$valid & d$in_season)
stopifnot(all(season_est$n_records <= all_est$n_records))
write.csv(all_est, file.path(out, "rendimiento_ena_2024.csv"), row.names = FALSE, na = "")
write.csv(season_est, file.path(out, "rendimiento_campana_2023_24.csv"), row.names = FALSE, na = "")
audit <- c(agricultural_harvest_rows = nrow(raw), crop_rows = nrow(d),
           valid_rows = sum(d$valid), season_rows = sum(d$valid & d$in_season),
           eligible_departments_ena = sum(all_est$status == "eligible"),
           eligible_departments_season = sum(season_est$status == "eligible"))
write.csv(data.frame(metric = names(audit), value = as.integer(audit)),
          file.path(out, "control_calidad.csv"), row.names = FALSE)
print(audit)
print(season_est[, c("CCDD", "department", "n_units", "n_segments", "yield_t_ha")],
      row.names = FALSE)
