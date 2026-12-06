var INEI = 'https://www.datosabiertos.gob.pe/dataset/encuesta-nacional-agropecuaria-ena-2024-instituto-nacional-de-estad%C3%ADstica-e-inform%C3%A1tica-0';
var LAYERS = {
  'Rendimiento · campaña (t/ha)': {
    field: 'yield', cuts: [1.4, 1.7, 2.1, 2.5],
    colors: ['e8f2ea', 'c1dfc9', '83bb9e', '3c9276', '175744'],
    labels: ['< 1,4', '1,4 a < 1,7', '1,7 a < 2,1', '2,1 a < 2,5', '≥ 2,5']
  },
  'Rendimiento · ventana ENA (t/ha)': {
    field: 'yield_survey', cuts: [1.4, 1.7, 2.1, 2.5],
    colors: ['e8f2ea', 'c1dfc9', '83bb9e', '3c9276', '175744'],
    labels: ['< 1,4', '1,4 a < 1,7', '1,7 a < 2,1', '2,1 a < 2,5', '≥ 2,5']
  },
  'NDVI agrícola': {
    field: 'ndvi', cuts: [0.4, 0.5, 0.6, 0.7],
    colors: ['f4edcf', 'cbdc9a', '93bf76', '4f925a', '205638'],
    labels: ['< 0,40', '0,40 a < 0,50', '0,50 a < 0,60', '0,60 a < 0,70', '≥ 0,70']
  },
  'Rendimiento ajustado (t/ha)': {
    field: 'fit', cuts: [1.4, 1.7, 2.1, 2.5],
    colors: ['e8f2ea', 'c1dfc9', '83bb9e', '3c9276', '175744'],
    labels: ['< 1,4', '1,4 a < 1,7', '1,7 a < 2,1', '2,1 a < 2,5', '≥ 2,5']
  },
  'Residuo del modelo (t/ha)': {
    field: 'residual', cuts: [-0.5, -0.2, 0.2, 0.5],
    colors: ['a83a26', 'e3a484', 'eeeae2', '8cbdce', '246484'],
    labels: ['< −0,50', '−0,50 a < −0,20', '−0,20 a < 0,20', '0,20 a < 0,50', '≥ 0,50']
  }
};

var keys = Object.keys(LAYERS);
var names = Object.keys(DATA);
var areas = ee.FeatureCollection('WM/geoLab/geoBoundaries/600/ADM1')
  .filter(ee.Filter.eq('shapeGroup', 'PER'));
var gray = 'c8d0d4';
var green = '#174c42';
var ink = '#20353d';
var muted = '#52616b';
var map = ui.Map();
map.setOptions('TERRAIN');
map.setCenter(-75.4, -9.7, 5);
map.style().set('stretch', 'both');
map.style().set('cursor', 'crosshair');
var empty = ee.Image(0).selfMask();
var thematic = ui.Map.Layer(empty, {}, keys[0]);
var outline = ui.Map.Layer(empty, {}, 'Departamento seleccionado');
var rainLayer = ui.Map.Layer(empty, {}, 'Lluvia acumulada', false, 0.65);
var vegetationLayer = ui.Map.Layer(empty, {}, 'Vegetación agrícola', false, 0.65);
map.layers().reset([thematic, rainLayer, vegetationLayer, outline]);
map.setControlVisibility({layerList: false});

function text(value, size, color, bold) {
  return ui.Label(value, {
    fontSize: size + 'px', color: color, fontWeight: bold ? 'bold' : 'normal',
    whiteSpace: 'pre-wrap', margin: '4px 0'
  });
}
function number(value, digits) {
  return value === null ? '—' : value.toFixed(digits).replace('.', ',');
}
var missing = {
  harvest: ['e1e1e1', 'Sin cosechas válidas en la muestra'],
  sample: ['b5a39b', 'Muestra ENA insuficiente'],
  pixels: ['9ba9bf', 'Menos de 20 píxeles agrícolas válidos']
};
function missingReason(row, field) {
  if (row[field] !== null) return null;
  if (field === 'ndvi' || ((field === 'fit' || field === 'residual') && row.yield !== null)) return 'pixels';
  return (field === 'yield_survey' ? row.survey_records : row.records) ? 'sample' : 'harvest';
}
function classIndex(value, layer) {
  var bin = 0;
  while (bin < layer.cuts.length && value >= layer.cuts[bin]) bin++;
  return bin;
}

var legend = ui.Panel({style: {position: 'bottom-left', padding: '5px 9px', width: '252px'}});
var legendBody = ui.Panel();
var fold = ui.Button({label: 'Ocultar leyenda', onClick: function () {
  var visible = legendBody.style().get('shown');
  legendBody.style().set('shown', !visible);
  fold.setLabel(visible ? 'Mostrar leyenda' : 'Ocultar leyenda');
}});
legendBody.style().set('shown', true);
legend.add(fold).add(legendBody);
map.add(legend);
var card = ui.Panel({style: {margin: '6px 0 8px 0', padding: '8px', backgroundColor: '#f1f6f3'}});
var choices = [{label: 'Todo el Perú', value: 'all'}].concat(names.map(function (name) {
  return {label: DATA[name].name, value: name};
}));
var department = ui.Select({items: choices, value: 'all', style: {stretch: 'horizontal'}});
var layerSelector = ui.Select({items: keys, value: keys[0], style: {stretch: 'horizontal'}});
var requestId = 0;

var currentName = 'all';
var detail = ui.Panel();
var view = ui.Select({items: ['Explorar', 'Comparar', 'Resultados y método'],
  value: 'Explorar', style: {stretch: 'horizontal'}});
var peer = ui.Select({items: choices.slice(1), value: 'Puno', style: {stretch: 'horizontal'}});
var caption = text('', 12, ink, true);
caption.style().set({position: 'top-left', backgroundColor: 'white', padding: '6px'});
map.add(caption);

function period(field) {
  if (field === 'yield_survey') return 'Ventana de referencia ENA 2024';
  if (field === 'ndvi') return 'Sept. 2023 – jun. 2024';
  return 'Campaña 2023–2024';
}

function updateCaption() {
  var title = layerSelector.getValue();
  var field = LAYERS[title].field;
  var label = currentName === 'all' ? 'Todo el Perú' : DATA[currentName].name;
  var value = currentName === 'all' ? '' : DATA[currentName][field];
  if (value === null) value = ' · ' + missing[missingReason(DATA[currentName], field)][1];
  else if (value !== '') value = ' · ' + number(value, field === 'ndvi' ? 3 : 2);
  caption.setValue(label + ' · ' + title + value + '\n' + period(field));
}

var metrics = [
  ['Rendimiento (t/ha)', 'yield', 2], ['NDVI agrícola', 'ndvi', 3],
  ['Ajustado (t/ha)', 'fit', 2], ['Residuo (t/ha)', 'residual', 2],
  ['Unidades agrícolas', 'n', 0], ['Segmentos', 'segments', 0],
  ['Píxeles agrícolas válidos', 'ndvi_pixels', 0]
];
function coverage(row) {
  if (!row.records) return 'Sin cosechas válidas en la muestra de campaña.';
  if (row.yield === null) return 'Muestra ENA insuficiente para publicar rendimiento.';
  if (row.ndvi === null) return 'Menos de 20 píxeles agrícolas válidos para el modelo.';
  return 'Incluido en el modelo.';
}
function metricsTable(zones) {
  var table = ui.Panel();
  function line(values, header) {
    var cells = values.map(function (value, index) {
      var cell = text(value, 11, header ? green : ink, header);
      cell.style().set({width: index === 0 ? '138px' : '90px', margin: '3px 2px'});
      return cell;
    });
    table.add(ui.Panel(cells, ui.Panel.Layout.flow('horizontal')));
  }
  line(['Indicador'].concat(zones.map(function (r) { return r.name; })), true);
  metrics.forEach(function (m) {
    line([m[0]].concat(zones.map(function (r) { return number(r[m[1]], m[2]); })), false);
  });
  zones.forEach(function (r) { table.add(text(r.name + ' · ' + coverage(r), 11, muted, false)); });
  return table;
}
var modeled = names.filter(function (name) { return DATA[name].fit !== null; })
  .sort(function (a, b) { return DATA[a].ndvi - DATA[b].ndvi; });

function scatter() {
  var cols = ['NDVI agrícola', 'Departamentos', 'Selección', 'Ajuste OLS'].map(function (label) {
    return {label: label, type: 'number'};
  });
  var rows = modeled.map(function (name) {
    var r = DATA[name];
    var values = [r.ndvi, name === currentName ? null : r.yield,
      name === currentName ? r.yield : null, r.fit];
    return {c: values.map(function (v) { return {v: v}; })};
  });
  var chart = ui.Chart({cols: cols, rows: rows}, 'ScatterChart', {
    height: 225, legend: {position: 'none'}, chartArea: {left: 47, top: 12, width: '78%', height: '72%'},
    hAxis: {title: 'NDVI agrícola'}, vAxis: {title: 'Rendimiento (t/ha)'},
    series: {0: {color: '#147d70', pointSize: 6}, 1: {color: '#ac4814', pointSize: 11},
      2: {color: '#495d66', pointSize: 0, lineWidth: 2}}
  });
  chart.onClick(function (x, y, series) {
    if (series !== 'Departamentos' && series !== 'Selección') return;
    var hit = modeled.filter(function (name) {
      return DATA[name].ndvi === x && DATA[name].yield === y;
    });
    if (hit.length === 1) department.setValue(hit[0], true);
  });
  return chart;
}

function renderDetails() {
  detail.clear();
  var row = DATA[currentName];
  if (view.getValue() === 'Comparar') {
    if (!row) {
      detail.add(text('Elige el primer departamento en el mapa o en el selector.', 12, ink, false));
      return;
    }
    detail.add(text('Segundo departamento', 13, green, true));
    detail.add(peer);
    if (peer.getValue() === currentName) {
      detail.add(text('Elige otro departamento para comparar.', 12, ink, false));
      return;
    }
    detail.add(text('Campaña 2023–2024 · NDVI de sept. 2023 a jun. 2024', 11, muted, false));
    detail.add(metricsTable([row, DATA[peer.getValue()]]));
    return;
  }
  if (view.getValue() === 'Resultados y método') {
    detail.add(text('Modelo departamental · ' + MODEL.n + ' departamentos', 14, green, true));
    detail.add(text('Por +0,10 de NDVI: ' + number(MODEL.slope, 2) + ' t/ha. IC 95 % de ' +
      number(MODEL.ci_low, 2) + ' a ' + number(MODEL.ci_high, 2) + '. p = ' +
      number(MODEL.p_slope, 3) + '.', 12, ink, true));
    detail.add(text('R² ' + number(MODEL.r2, 3) + ' · RMSE ' + number(MODEL.rmse, 2) +
      ' t/ha. El intervalo corresponde a la regresión entre departamentos.', 12, ink, false));
    detail.add(text('Moran de residuos: I ' + number(MODEL.i, 3) + ', p ' + number(MODEL.p, 3) +
      '. Pruebas de Rao (p): error ' + number(MODEL.rs.RSerr, 3) + ', rezago ' +
      number(MODEL.rs.RSlag, 3) + '.', 12, ink, false));
    detail.add(text('AICc: OLS ' + number(MODEL.comparison.OLS, 2) + ', SAR ' +
      number(MODEL.comparison.SAR, 2) + ', SEM ' + number(MODEL.comparison.SEM, 2) +
      '. Se conserva OLS por su menor AICc y el diagnóstico de residuos.', 12, ink, false));
    detail.add(text('ENA: toneladas expandidas divididas entre hectáreas cosechadas expandidas. Cobertura mínima: 30 unidades y 10 segmentos. NDVI: vegetación agrícola general, septiembre de 2023 a junio de 2024, al menos 20 píxeles. Vecindad departamental Queen.', 11, muted, false));
  }
  if (row && view.getValue() === 'Explorar') detail.add(metricsTable([row]));
  detail.add(text('NDVI y rendimiento de campaña', 14, green, true));
  detail.add(scatter());
  detail.add(text('Cada punto es un departamento. La línea gris muestra el ajuste OLS. Pulsa un punto para consultar su ficha.', 11, muted, false));
  if (row) detail.add(text(row.name + (row.fit === null ? ' queda fuera del gráfico. ' +
    coverage(row) : ' aparece en naranja.'), 11, ink, true));
}
view.onChange(renderDetails);
peer.onChange(renderDetails);

function legendRow(color, label) {
  var chip = ui.Label(' ', {backgroundColor: '#' + color, padding: '7px', margin: '2px 8px 2px 0'});
  legendBody.add(ui.Panel([chip, text(label, 11, ink, false)], ui.Panel.Layout.flow('horizontal')));
}

function showLayer(name) {
  updateCaption();
  var layer = LAYERS[name];
  var colors = {};
  var counts = layer.labels.map(function () { return 0; });
  var gaps = {harvest: 0, sample: 0, pixels: 0};
  names.forEach(function (shapeName) {
    var row = DATA[shapeName];
    var reason = missingReason(row, layer.field);
    if (reason) {
      gaps[reason]++;
      colors[shapeName] = missing[reason][0];
    } else {
      var bin = classIndex(row[layer.field], layer);
      counts[bin]++;
      colors[shapeName] = layer.colors[bin];
    }
  });
  var palette = ee.Dictionary(colors);
  thematic.setEeObject(areas.map(function (feature) {
    return feature.set('style', {
      color: 'ffffff', width: 1, fillColor: palette.get(feature.get('shapeName'), gray)
    });
  }).style({styleProperty: 'style'}));
  thematic.setName(name);
  legendBody.clear();
  var source = layer.field === 'ndvi' ? 'NASA · MODIS' :
    (layer.field === 'fit' || layer.field === 'residual' ? 'OLS · ENA y MODIS' : 'INEI · ENA');
  legendBody.add(text(name + (layer.field === 'ndvi' ? ' (sin unidad)' : ''), 12, ink, true));
  legendBody.add(text(source + ' · ' + period(layer.field), 11, muted, false));
  legendBody.add(text('Departamentos por intervalo · Perú', 11, green, true));
  layer.labels.forEach(function (label, index) { legendRow(layer.colors[index], label + '   ·   ' + counts[index]); });
  Object.keys(gaps).forEach(function (key) {
    if (gaps[key]) legendRow(missing[key][0], missing[key][1] + '   ·   ' + gaps[key]);
  });
}

function selectDepartment(name, zoom) {
  resetDistrict(name);
  currentName = name;
  updateCaption();
  renderDetails();
  card.clear();
  if (name === 'all') {
    outline.setEeObject(empty);
    if (zoom) map.setCenter(-75.4, -9.7, 5);
    card.add(text('Cobertura departamental', 14, green, true));
    card.add(text('16 de 25 unidades territoriales con estimación de campaña. ' +
      MODEL.n + ' entran en el modelo agrícola.', 12, ink, false));
    card.add(text('Selecciona un departamento en el menú o en el mapa.', 11, muted, false));
    return;
  }
  var row = DATA[name];
  var selected = areas.filter(ee.Filter.eq('shapeName', name));
  outline.setEeObject(selected.style({color: '163b33', width: 3, fillColor: '00000000'}));
  if (zoom) map.centerObject(selected, 7);
  card.add(text(row.name, 17, green, true));
  card.add(text(row.n + ' unidades agrícolas · ' + row.segments + ' segmentos · ' +
    row.records + ' cosechas', 11, muted, false));
  if (row.yield === null) {
    card.add(text(row.records ? 'Muestra insuficiente para publicar el rendimiento.'
      : 'Sin cosechas válidas de la campaña en la muestra.', 12, ink, true));
  } else {
    card.add(text(number(row.yield, 2) + ' t/ha en la campaña', 17, ink, true));
    card.add(text('Producción y área expandidas · ' + number(row.tonnes, 0) + ' t · ' +
      number(row.ha, 0) + ' ha', 11, muted, false));
  }
  card.add(text('NDVI agrícola · ' + number(row.ndvi, 3) + ' · ' + row.ndvi_pixels +
    ' píxeles válidos', 11, muted, false));
  if (row.fit !== null) {
    card.add(text('Ajustado · ' + number(row.fit, 2) + ' t/ha   Residuo · ' +
      number(row.residual, 2) + ' t/ha', 12, ink, false));
  }
}

department.onChange(function (name) {
  requestId++;
  selectDepartment(name, true);
});
layerSelector.onChange(showLayer);
map.onClick(function (coords) {
  var current = ++requestId;
  var point = ee.Geometry.Point([coords.lon, coords.lat]);
  areas.filterBounds(point).aggregate_array('shapeName').evaluate(function (hits) {
    if (current === requestId && hits && hits.length && DATA[hits[0]]) {
      department.setValue(hits[0], false);
      selectDepartment(hits[0], false);
    }
  });
});

function rainImage() {
  var daily = ee.ImageCollection('UCSB-CHG/CHIRPS/DAILY')
    .filterDate('2023-09-01', '2024-07-01').select('precipitation');
  return daily.sum().updateMask(daily.count().eq(304));
}
function vegetationImage() {
  var series = ee.ImageCollection('MODIS/061/MOD13Q1')
    .filterDate('2023-09-01', '2024-07-01');
  var good = series.map(function (image) {
    var ndvi = image.select('NDVI');
    return ndvi.updateMask(image.select('SummaryQA').eq(0))
      .updateMask(ndvi.gte(-2000).and(ndvi.lte(10000))).multiply(0.0001);
  });
  var cover = ee.ImageCollection('MODIS/061/MCD12Q1')
    .filterDate('2023-01-01', '2024-01-01').first().select('LC_Type1');
  var seasonal = good.median().updateMask(good.count().gte(6));
  var cropPixels = seasonal.updateMask(cover.eq(12).or(cover.eq(14)));
  return cropPixels;
}
function contextControl(title, layer, build, vis, scaleLabel) {
  var ready = false;
  var box = ui.Checkbox({label: title, value: false, onChange: function (enabled) {
    if (enabled && !ready) {
      layer.setVisParams(vis);
      layer.setEeObject(build().clipToCollection(areas));
      ready = true;
    }
    layer.setShown(enabled);
    controls.style().set('shown', enabled);
  }});
  var opacity = ui.Slider({min: 0, max: 1, step: 0.05, value: 0.65,
    onChange: function (v) { layer.setOpacity(v); }, style: {stretch: 'horizontal'}});
  var controls = ui.Panel([text(scaleLabel, 11, muted, false), text('Opacidad', 11, ink, false), opacity]);
  controls.style().set('shown', false);
  return ui.Panel([box, controls]);
}
// District geography is limited to the four named pilot areas (INEI 2023).
var districtNames = {'210101': 'Puno', '210102': 'Ácora', '210501': 'Ilave', '211101': 'Juliaca'};
var pilot = ee.FeatureCollection(DISTRICTS);
var districtLines = ui.Map.Layer(empty, {}, 'Límites del piloto');
var districtOutline = ui.Map.Layer(empty, {}, 'Distrito seleccionado');
map.layers().add(districtLines);
map.layers().add(districtOutline);
var districtVersion = 0;
var districtCache = {};
var districtChoices = [{value: 'none', label: 'Elegir distrito'}].concat(
  Object.keys(districtNames).map(function (id) { return {value: id, label: districtNames[id] + ' · ' + id}; }));
var districtSelector = ui.Select({items: districtChoices, value: 'none', style: {stretch: 'horizontal'}});
var districtResult = ui.Panel();
var districtPanel = ui.Panel([
  text('Piloto distrital de Puno', 15, green, true),
  text('Cuatro distritos · límites censales INEI 2023. Elige uno para consultar la campaña de septiembre de 2023 a junio de 2024.', 11, muted, false),
  districtSelector, districtResult,
  text('Rendimiento distrital ENA sin estimación: el departamento reúne 7 unidades y 6 segmentos. La ficha inferior y la leyenda corresponden al nivel departamental.', 11, muted, false)
]);
function resetDistrict(name) {
  districtVersion++;
  districtPanel.style().set('shown', name === 'Puno');
  districtSelector.setValue('none', false);
  districtResult.clear();
  districtOutline.setEeObject(empty);
  districtLines.setEeObject(name === 'Puno' ? pilot.style({color:'844c18', width:1, fillColor:'00000000'}) : empty);
}
function districtStats(geometry) {
  var rainfall = rainImage();
  var rain = rainfall.reduceRegion({reducer: ee.Reducer.mean(), geometry: geometry,
    crs: ee.ImageCollection('UCSB-CHG/CHIRPS/DAILY').first().projection(), scale: 5566, maxPixels: 1e7});
  var vegetation = vegetationImage().rename('vegetation');
  var plants = vegetation.reduceRegion({reducer: ee.Reducer.mean().combine({
    reducer2:ee.Reducer.count(), sharedInputs:true}), geometry:geometry,
    crs:ee.ImageCollection('MODIS/061/MOD13Q1').first().select('NDVI').projection(), scale:1000, maxPixels:1e7});
  return rain.combine(plants);
}
function drawDistrict(id, result) {
  districtResult.clear();
  districtResult.add(text(districtNames[id] + ' · campaña 2023–2024', 13, green, true));
  var precip = result.precipitation;
  var count = result.vegetation_count || 0;
  districtResult.add(text('Lluvia acumulada media · ' +
    (typeof precip === 'number' ? number(precip, 0) + ' mm' : 'Sin cobertura'), 12, ink, true));
  districtResult.add(text('NDVI agrícola medio · ' +
    (count >= 20 && typeof result.vegetation_mean === 'number' ? number(result.vegetation_mean, 3) :
    'Cobertura insuficiente') + ' · ' + count + ' píxeles válidos a 1 km', 12, ink, false));
  districtResult.add(text('CHIRPS promedia la lluvia de todo el distrito. MODIS resume la vegetación de las áreas agrícolas.', 11, muted, false));
}
function chooseDistrict(id) {
  var ticket = ++districtVersion;
  districtResult.clear();
  if (id === 'none') {
    districtOutline.setEeObject(empty);
    map.centerObject(areas.filter(ee.Filter.eq('shapeName', 'Puno')), 7);
    return;
  }
  var area = pilot.filter(ee.Filter.eq('ubigeo', id));
  districtOutline.setEeObject(area.style({color:'8b310f',width:3,fillColor:'00000000'}));
  map.centerObject(area, 9);
  if (districtCache[id]) { drawDistrict(id, districtCache[id]); return; }
  districtResult.add(text('Calculando indicadores distritales…', 12, muted, false));
  districtStats(area.geometry()).evaluate(function (result, error) {
    if (!error && result) districtCache[id] = result;
    if (ticket !== districtVersion) return;
    if (error || !result) {
      districtResult.clear();
      districtResult.add(ui.Button('Reintentar cálculo distrital', function () { chooseDistrict(id); }));
    } else drawDistrict(id, result);
  });
}
districtSelector.onChange(chooseDistrict);
var panel = ui.Panel({style: {width: '390px', padding: '14px', backgroundColor: '#ffffff'}});
panel.add(text('Maíz amiláceo en el Perú', 23, green, true));
panel.add(text('ENA 2024 · campaña 2023–2024', 13, muted, false));
panel.add(text('Departamento', 13, ink, true));
panel.add(department);
panel.add(text('Capa del mapa', 13, ink, true));
panel.add(layerSelector);
panel.add(ui.Button('Volver al Perú', function () {
  if (department.getValue() === 'all') map.setCenter(-75.4, -9.7, 5);
  else department.setValue('all', true);
}));
panel.add(text('Contexto satelital · sept. 2023 a jun. 2024', 13, green, true));
panel.add(contextControl('Lluvia acumulada · CHIRPS', rainLayer, rainImage,
  {min: 0, max: 1500, palette: ['f1eef6', '9ebcda', '08519c']},
  'Blanco a azul oscuro · 0 a ≥ 1500 mm acumulados.'));
panel.add(contextControl('Vegetación agrícola · MODIS', vegetationLayer, vegetationImage,
  {min: 0, max: 0.8, palette: ['f6e8c3', 'a6d96a', '006837']},
  'Beige a verde oscuro · NDVI ≤ 0 a ≥ 0,8. Se dibuja sobre la lluvia.'));
panel.add(districtPanel);
panel.add(card);
panel.add(view);
panel.add(detail);
panel.add(ui.Label({value: 'Microdatos oficiales · INEI, ENA 2024', targetUrl: INEI,
  style: {fontSize: '11px', margin: '5px 0'}}));
panel.add(text('Límites referenciales · geoBoundaries 6.0', 10, muted, false));
ui.root.widgets().reset([ui.SplitPanel(panel, map, 'horizontal', false)]);
selectDepartment('all', false);
showLayer(keys[0]);
