# Department-level regression for participants' 2023–24 campaign estimates.
# Usage: Rscript 03_modelos.R [data-directory] [crops|total]
args <- commandArgs(trailingOnly = TRUE)
data_dir <- if (length(args)) args[1] else "data"
read_table <- function(name, ...) read.csv(file.path(data_dir, name), ...)
season <- read_table("rendimiento_campana_2023_24.csv", colClasses = c(CCDD = "character"))
ndvi <- read_table("ndvi_departamental.csv", colClasses = c(CCDD = "character"))
edges <- read_table("vecindad_queen.csv", colClasses = "character")
stopifnot(!anyDuplicated(season$CCDD), !anyDuplicated(ndvi$CCDD))
eligible <- subset(season, status == "eligible")
domain <- if (length(args) >= 2L) match.arg(args[2], c("crops", "total")) else "crops"
suffix <- if (domain == "crops") "" else "_ndvi_total"
ndvi$ndvi <- ndvi[[paste0("ndvi_", domain)]]
ndvi$pixels <- ndvi[[paste0("pixels_", domain)]]
d <- merge(eligible, ndvi, by = "CCDD")
stopifnot(nrow(d) == nrow(eligible))
d <- subset(d, is.finite(ndvi) & pixels >= 20L)
n <- nrow(d)
if (n < 12L) stop("At least 12 modeled departments are required.")

a <- matrix(0L, n, n, dimnames = list(d$CCDD, d$CCDD))
pair <- subset(edges, from %in% d$CCDD & to %in% d$CCDD)
a[cbind(match(pair$from, d$CCDD), match(pair$to, d$CCDD))] <- 1L
stopifnot(all(diag(a) == 0L), all(a == t(a)), all(rowSums(a) > 0))
reach <- 1L
repeat {
  expanded <- sort(unique(c(reach, which(colSums(a[reach, , drop = FALSE]) > 0))))
  if (identical(reach, expanded)) break
  reach <- expanded
}
stopifnot(length(reach) == n)
w <- a / rowSums(a)

ols <- lm(yield_t_ha ~ ndvi, data = d)
x <- model.matrix(ols)
y <- d$yield_t_ha
errors <- residuals(ols)
moran <- function(z) {
  z <- z - mean(z)
  as.numeric(n / sum(w) * crossprod(z, w %*% z) / crossprod(z))
}
observed <- moran(errors)
q <- qr.Q(qr(x))
residual_projection <- diag(n) - tcrossprod(q)
null_mean <- n / sum(w) * sum(diag(residual_projection %*% w)) / (n - ncol(x))
set.seed(217046)
simulations <- 9999L
null <- apply(residual_projection %*% matrix(rnorm(n * simulations), n), 2L, moran)
p_moran <- (1 + sum(abs(null - null_mean) >= abs(observed - null_mean))) / (simulations + 1)
aicc <- function(loglik, k) -2 * loglik + 2 * k + 2 * k * (k + 1) / (n - k - 1)
s <- summary(ols)
ll <- as.numeric(logLik(ols))
comparisons <- data.frame(model = "OLS", spatial_coefficient = NA_real_, logLik = ll,
                          AICc = aicc(ll, 3), fitted = TRUE)

spatial_fit <- function(model) {
  profile <- function(theta, details = FALSE) {
    transform <- diag(n) - theta * w
    regressors <- if (model == "SEM") transform %*% x else x
    fit <- lm.fit(regressors, drop(transform %*% y))
    sigma2 <- mean(fit$residuals^2)
    jacobian <- as.numeric(determinant(transform, logarithm = TRUE)$modulus)
    log_lik <- jacobian - n / 2 * (log(2 * pi * sigma2) + 1)
    if (details) list(loglik = log_lik, beta = fit$coefficients) else log_lik
  }
  optimum <- optimize(profile, c(-0.95, 0.95), maximum = TRUE)
  list(theta = optimum$maximum, ll = optimum$objective,
       beta = profile(optimum$maximum, details = TRUE)$beta)
}
selected <- "OLS"
selected_pred <- fitted(ols)
models <- list(SAR = spatial_fit("SAR"), SEM = spatial_fit("SEM"))
for (name in names(models)) {
  m <- models[[name]]
  comparisons <- rbind(comparisons, data.frame(model = name,
    spatial_coefficient = m$theta, logLik = m$ll, AICc = aicc(m$ll, 4), fitted = TRUE))
}
choice <- which.min(comparisons$AICc)
if (p_moran < 0.05 && comparisons$AICc[1] - comparisons$AICc[choice] >= 2) {
  selected <- comparisons$model[choice]
  best <- models[[selected]]
  selected_pred <- drop(x %*% best$beta)
  if (selected == "SAR") selected_pred <- solve(diag(n) - best$theta * w, selected_pred)
}
comparisons$selected <- comparisons$model == selected
coeff <- coef(s)
loo <- vapply(seq_len(n), function(i) coef(lm(yield_t_ha ~ ndvi, data = d[-i, ]))[2], numeric(1))
stats <- data.frame(n_departments = n, r_squared = s$r.squared, rmse_ols = sqrt(mean(errors^2)),
  intercept = coeff[1, 1], slope_per_01_ndvi = coeff[2, 1] / 10, slope_p_ols = coeff[2, 4],
  loo_slope_min_per_01 = min(loo) / 10, loo_slope_max_per_01 = max(loo) / 10,
  moran_i = observed, moran_null_mean = null_mean, moran_p = p_moran,
  simulations, n_neighbor_pairs = sum(a) / 2, selected_model = selected)
zones <- data.frame(CCDD = d$CCDD, department = d$department,
  observed_t_ha = y, ndvi = d$ndvi, fit_ols = fitted(ols), residual_ols = errors,
  selected_fit = selected_pred, selected_residual = y - selected_pred, neighbors = rowSums(a))
write.csv(comparisons, file.path(data_dir, paste0("comparacion_modelos", suffix, ".csv")), row.names = FALSE, na = "")

# Rao score diagnostics with row-standardized weights. See spdep::lm.RStests.
sigma2_ml <- mean(errors^2)
score_error <- drop(crossprod(errors, w %*% errors)) / sigma2_ml
score_lag <- drop(crossprod(errors, w %*% y)) / sigma2_ml
trace_w <- sum(w * (w + t(w)))
projected_fit <- qr.resid(ols$qr, drop(w %*% fitted(ols)))
extra_information <- sum(projected_fit^2) / sigma2_ml
info_lag <- trace_w + extra_information
stopifnot(trace_w > 0, extra_information > .Machine$double.eps)
rs <- c(RSerr = score_error^2 / trace_w, RSlag = score_lag^2 / info_lag,
        adjRSerr = (score_error - trace_w / info_lag * score_lag)^2 /
                   (trace_w * extra_information / info_lag),
        adjRSlag = (score_lag - score_error)^2 / extra_information)
rs_table <- data.frame(test = names(rs), statistic = unname(rs), df = 1L,
                       p = pchisq(unname(rs), 1L, lower.tail = FALSE))
interval <- confint(ols, "ndvi", level = 0.95) / 10
stats$slope_ci95_low <- interval[1]
stats$slope_ci95_high <- interval[2]
stats$adjusted_r_squared <- s$adj.r.squared
stats$loo_rmse <- sqrt(mean((errors / (1 - hatvalues(ols)))^2))
zones$cooks_distance <- cooks.distance(ols)
zones$slope_without_department_per_01 <- loo / 10
write.csv(rs_table, file.path(data_dir, paste0("pruebas_rs", suffix, ".csv")), row.names = FALSE)
write.csv(stats, file.path(data_dir, paste0("diagnostico_modelo", suffix, ".csv")), row.names = FALSE)
write.csv(zones, file.path(data_dir, paste0("resultados_departamentales", suffix, ".csv")), row.names = FALSE)
print(stats, row.names = FALSE)
print(rs_table, row.names = FALSE)
print(comparisons, row.names = FALSE)
