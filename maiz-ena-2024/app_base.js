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
map.layers().reset([thematic, outline]);

function text(value, size, color, bold) {
  return ui.Label(value, {
    fontSize: size + 'px', color: color, fontWeight: bold ? 'bold' : 'normal',
    whiteSpace: 'pre-wrap', margin: '4px 0'
  });
}
function number(value, digits) {
  return value === null ? '—' : value.toFixed(digits).replace('.', ',');
}
function classColor(value, layer) {
  if (value === null) return gray;
  var bin = 0;
  while (bin < layer.cuts.length && value >= layer.cuts[bin]) bin++;
  return layer.colors[bin];
}

var legend = ui.Panel({style: {margin: '6px 0 10px 0'}});
var card = ui.Panel({style: {margin: '6px 0 8px 0', padding: '8px', backgroundColor: '#f1f6f3'}});
var choices = [{label: 'Todo el Perú', value: 'all'}].concat(names.map(function (name) {
  return {label: DATA[name].name, value: name};
}));
var department = ui.Select({items: choices, value: 'all', style: {stretch: 'horizontal'}});
var layerSelector = ui.Select({items: keys, value: keys[0], style: {stretch: 'horizontal'}});
var requestId = 0;

function legendRow(color, label) {
  var chip = ui.Label(' ', {backgroundColor: '#' + color, padding: '7px', margin: '2px 8px 2px 0'});
  legend.add(ui.Panel([chip, text(label, 11, ink, false)], ui.Panel.Layout.flow('horizontal')));
}

function showLayer(name) {
  var layer = LAYERS[name];
  var colors = {};
  names.forEach(function (shapeName) {
    colors[shapeName] = classColor(DATA[shapeName][layer.field], layer);
  });
  var palette = ee.Dictionary(colors);
  thematic.setEeObject(areas.map(function (feature) {
    return feature.set('style', {
      color: 'ffffff', width: 1, fillColor: palette.get(feature.get('shapeName'), gray)
    });
  }).style({styleProperty: 'style'}));
  thematic.setName(name);
  legend.clear();
  layer.labels.forEach(function (label, index) { legendRow(layer.colors[index], label); });
  legendRow(gray, 'Sin cobertura suficiente para esta capa');
}

function selectDepartment(name, zoom) {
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

var panel = ui.Panel({style: {width: '375px', padding: '14px', backgroundColor: '#ffffff'}});
panel.add(text('Maíz amiláceo en el Perú', 23, green, true));
panel.add(text('ENA 2024 · campaña 2023–2024', 13, muted, false));
panel.add(text('Departamento', 13, ink, true));
panel.add(department);
panel.add(text('Capa del mapa', 13, ink, true));
panel.add(layerSelector);
panel.add(legend);
panel.add(card);
panel.add(text('Regresión y diagnóstico espacial en R', 14, green, true));
panel.add(text(MODEL.model + ' · ' + MODEL.n + ' departamentos · R² ' +
  number(MODEL.r2, 3) + ' · RMSE ' + number(MODEL.rmse, 2) + ' t/ha', 12, ink, true));
panel.add(text('Pendiente de ' + number(MODEL.slope, 2) + ' t/ha por 0,10 de NDVI. Observacional.', 12, ink, false));
panel.add(text('Moran I ' + number(MODEL.i, 3) + ' · p ' + number(MODEL.p, 3) +
  ' · contigüidad Queen', 12, ink, false));
panel.add(text('AICc · OLS ' + number(MODEL.comparison.OLS, 2) + ' · SAR ' +
  number(MODEL.comparison.SAR, 2) + ' · SEM ' + number(MODEL.comparison.SEM, 2), 11, muted, false));
panel.add(text('Mínimos · 30 unidades, 10 segmentos y 20 píxeles agrícolas para el modelo. El NDVI describe vegetación agrícola general.', 11, muted, false));
panel.add(ui.Label({value: 'Microdatos oficiales · INEI, ENA 2024', targetUrl: INEI,
  style: {fontSize: '11px', margin: '5px 0'}}));
panel.add(text('Límites referenciales · geoBoundaries 6.0', 10, muted, false));
ui.root.widgets().reset([ui.SplitPanel(panel, map, 'horizontal', false)]);
selectDepartment('all', false);
showLayer(keys[0]);
