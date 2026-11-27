// Earth Engine Code Editor · ENA 2024
var FILAS = [
  {
    "codigo": "01",
    "departamento": "Amazonas",
    "total_2022": 660800,
    "agricola_2022": 355754,
    "total_2024": 797744,
    "agricola_2024": 400420,
    "pct_2022": 53.83686440677966,
    "pct_2024": 50.194047213141054,
    "ajustado": 63.334359358355144,
    "residuo": -13.14031214521409
  },
  {
    "codigo": "02",
    "departamento": "Áncash",
    "total_2022": 272078,
    "agricola_2022": 215130,
    "total_2024": 492890,
    "agricola_2024": 344632,
    "pct_2022": 79.06923749807041,
    "pct_2024": 69.92067195520299,
    "ajustado": 74.1066541480372,
    "residuo": -4.185982192834203
  },
  {
    "codigo": "03",
    "departamento": "Apurímac",
    "total_2022": 147607,
    "agricola_2022": 126091,
    "total_2024": 305601,
    "agricola_2024": 212256,
    "pct_2022": 85.4234555271769,
    "pct_2024": 69.45527010710043,
    "ajustado": 76.81941959105745,
    "residuo": -7.364149483957021
  },
  {
    "codigo": "04",
    "departamento": "Arequipa",
    "total_2022": 878550,
    "agricola_2022": 228681,
    "total_2024": 935172,
    "agricola_2024": 238762,
    "pct_2022": 26.029366569916338,
    "pct_2024": 25.531346105315386,
    "ajustado": 51.462683120120886,
    "residuo": -25.9313370148055
  },
  {
    "codigo": "05",
    "departamento": "Ayacucho",
    "total_2022": 260518,
    "agricola_2022": 180596,
    "total_2024": 439099,
    "agricola_2024": 309181,
    "pct_2022": 69.32188946637085,
    "pct_2024": 70.41259488179203,
    "ajustado": 69.94528153218374,
    "residuo": 0.46731334960828974
  },
  {
    "codigo": "06",
    "departamento": "Cajamarca",
    "total_2022": 1131334,
    "agricola_2022": 667813,
    "total_2024": 2085083,
    "agricola_2024": 1242855,
    "pct_2022": 59.028810236411175,
    "pct_2024": 59.60697967419043,
    "ajustado": 65.5509234051255,
    "residuo": -5.943943730935075
  },
  {
    "codigo": "08",
    "departamento": "Cusco",
    "total_2022": 1463728,
    "agricola_2022": 365466,
    "total_2024": 1471697,
    "agricola_2024": 566615,
    "pct_2022": 24.968163483925974,
    "pct_2024": 38.50079194290672,
    "ajustado": 51.00963051057643,
    "residuo": -12.508838567669706
  },
  {
    "codigo": "09",
    "departamento": "Huancavelica",
    "total_2022": 155123,
    "agricola_2022": 115258,
    "total_2024": 795667,
    "agricola_2024": 292204,
    "pct_2022": 74.30103853071434,
    "pct_2024": 36.724408577960375,
    "ajustado": 72.07099762431743,
    "residuo": -35.34658904635705
  },
  {
    "codigo": "10",
    "departamento": "Huánuco",
    "total_2022": 998113,
    "agricola_2022": 681812,
    "total_2024": 1287892,
    "agricola_2024": 1011563,
    "pct_2022": 68.3101011608906,
    "pct_2024": 78.54408599478839,
    "ajustado": 69.5133252571258,
    "residuo": 9.03076073766259
  },
  {
    "codigo": "11",
    "departamento": "Ica",
    "total_2022": 162628,
    "agricola_2022": 148957,
    "total_2024": 172989,
    "agricola_2024": 132756,
    "pct_2022": 91.59369850210295,
    "pct_2024": 76.74245183219742,
    "ajustado": 79.45364174722913,
    "residuo": -2.71118991503171
  },
  {
    "codigo": "12",
    "departamento": "Junín",
    "total_2022": 596660,
    "agricola_2022": 324532,
    "total_2024": 507602,
    "agricola_2024": 393737,
    "pct_2022": 54.39144571447726,
    "pct_2024": 77.56805528741022,
    "ajustado": 63.57112318987235,
    "residuo": 13.996932097537865
  },
  {
    "codigo": "13",
    "departamento": "La Libertad",
    "total_2022": 666387,
    "agricola_2022": 497726,
    "total_2024": 1196723,
    "agricola_2024": 686150,
    "pct_2022": 74.6902325525558,
    "pct_2024": 57.335741019433904,
    "ajustado": 72.23715372539003,
    "residuo": -14.901412705956126
  },
  {
    "codigo": "14",
    "departamento": "Lambayeque",
    "total_2022": 301649,
    "agricola_2022": 239971,
    "total_2024": 351538,
    "agricola_2024": 276242,
    "pct_2022": 79.55305669834809,
    "pct_2024": 78.58097844329774,
    "ajustado": 74.31320796806209,
    "residuo": 4.2677704752356505
  },
  {
    "codigo": "15",
    "departamento": "Lima",
    "total_2022": 208957,
    "agricola_2022": 157948,
    "total_2024": 279396,
    "agricola_2024": 209973,
    "pct_2022": 75.58875749556128,
    "pct_2024": 75.15247176051196,
    "ajustado": 72.62075520143503,
    "residuo": 2.5317165590769264
  },
  {
    "codigo": "16",
    "departamento": "Loreto",
    "total_2022": 468177,
    "agricola_2022": 292426,
    "total_2024": 316032,
    "agricola_2024": 231280,
    "pct_2022": 62.46056512814598,
    "pct_2024": 73.18246253543946,
    "ajustado": 67.0160204535066,
    "residuo": 6.166442081932857
  },
  {
    "codigo": "17",
    "departamento": "Madre de Dios",
    "total_2022": 436934,
    "agricola_2022": 180111,
    "total_2024": 77444,
    "agricola_2024": 52359,
    "pct_2022": 41.221557489231785,
    "pct_2024": 67.6088528485099,
    "ajustado": 57.94858749748142,
    "residuo": 9.660265351028478
  },
  {
    "codigo": "18",
    "departamento": "Moquegua",
    "total_2022": 126339,
    "agricola_2022": 23148,
    "total_2024": 72571,
    "agricola_2024": 25818,
    "pct_2022": 18.322133308004656,
    "pct_2024": 35.576194347604414,
    "ajustado": 48.172283584184555,
    "residuo": -12.596089236580141
  },
  {
    "codigo": "19",
    "departamento": "Pasco",
    "total_2022": 617981,
    "agricola_2022": 209909,
    "total_2024": 680130,
    "agricola_2024": 265111,
    "pct_2022": 33.96690189504208,
    "pct_2024": 38.97945980915413,
    "ajustado": 54.85140403497144,
    "residuo": -15.871944225817309
  },
  {
    "codigo": "20",
    "departamento": "Piura",
    "total_2022": 486320,
    "agricola_2022": 342730,
    "total_2024": 738058,
    "agricola_2024": 534229,
    "pct_2022": 70.47417338378023,
    "pct_2024": 72.3830647455891,
    "ajustado": 70.43721869539999,
    "residuo": 1.945846050189104
  },
  {
    "codigo": "21",
    "departamento": "Puno",
    "total_2022": 3476629,
    "agricola_2022": 294367,
    "total_2024": 1120497,
    "agricola_2024": 707368,
    "pct_2022": 8.467023659987879,
    "pct_2024": 63.129843274903905,
    "ajustado": 43.964904994426796,
    "residuo": 19.16493828047711
  },
  {
    "codigo": "22",
    "departamento": "San Martín",
    "total_2022": 1098380,
    "agricola_2022": 805384,
    "total_2024": 1085573,
    "agricola_2024": 1004475,
    "pct_2022": 73.32471457965367,
    "pct_2024": 92.5294752172355,
    "ajustado": 71.65418191804196,
    "residuo": 20.875293299193544
  },
  {
    "codigo": "23",
    "departamento": "Tacna",
    "total_2022": 214201,
    "agricola_2022": 68954,
    "total_2024": 70858,
    "agricola_2024": 60916,
    "pct_2022": 32.191259611299664,
    "pct_2024": 85.9691213412741,
    "ajustado": 54.09334049285856,
    "residuo": 31.875780848415545
  },
  {
    "codigo": "24",
    "departamento": "Tumbes",
    "total_2022": 25898,
    "agricola_2022": 23047,
    "total_2024": 27070,
    "agricola_2024": 25326,
    "pct_2022": 88.99142790949108,
    "pct_2024": 93.55744366457333,
    "ajustado": 78.34267109675902,
    "residuo": 15.214772567814308
  },
  {
    "codigo": "25",
    "departamento": "Ucayali",
    "total_2022": 531650,
    "agricola_2022": 287686,
    "total_2024": 578867,
    "agricola_2024": 455891,
    "pct_2022": 54.11191573403555,
    "pct_2024": 78.75574181979626,
    "ajustado": 63.4517852528112,
    "residuo": 15.303956566985057
  }
];
var MODELO = {"n": 24, "intercepto": 40.35013302959384, "pendiente": 0.42692356960274386, "r2": 0.2922292225522894, "p": 0.006385645665534644};
var FUENTE = 'https://www.gob.pe/institucion/inei/informes-publicaciones/7567714-peru-anuario-de-estadisticas-ambientales-2025';
var FUENTE_MAPA = 'https://www.geoboundaries.org/';
var CAPAS = {
  'Participación agrícola 2024 (%)': {
    campo: 'pct_2024',
    cortes: [25, 50, 75, 90],
    colores: ['e5f3ee', 'aad9cb', '5fb99e', '27856b', '125341'],
    rotulos: ['0 a <25', '25 a <50', '50 a <75', '75 a <90', '90 a 100']
  },
  'Residuo del modelo (p.p.)': {
    campo: 'residuo',
    cortes: [-20, -5, 5, 20],
    colores: ['8d390d', 'edac70', 'eeeae0', '82b5d6', '205a8c'],
    rotulos: ['Menor que −20', '−20 a <−5', '−5 a <5', '5 a <20', '20 o más']
  }
};
var nombresCapa = Object.keys(CAPAS);

function clave(nombre) {
  return nombre.toLowerCase()
    .replace(/[áàäâ]/g, 'a').replace(/[éèëê]/g, 'e')
    .replace(/[íìïî]/g, 'i').replace(/[óòöô]/g, 'o')
    .replace(/[úùüû]/g, 'u').replace(/[^a-z]/g, '');
}

var porCodigo = {};
var codigos = {};
var departamentos = [{label: 'Todo el Perú', value: 'todos'}];
FILAS.forEach(function (fila) {
  porCodigo[fila.codigo] = fila;
  var nombre = clave(fila.departamento);
  codigos[nombre] = fila.codigo;
  codigos['departamentode' + nombre] = fila.codigo;
  codigos['regionde' + nombre] = fila.codigo;
  departamentos.push({label: fila.departamento, value: fila.codigo});
});
codigos.cuzco = '08';
codigos.ancashdepartment = '02';
codigos.provinciadelima = '15';
codigos.limaprovince = '15';
codigos.limametropolitana = '15';
codigos.metropolitanlima = '15';
codigos.limaprovincias = '15';
codigos.gobiernoregionaldelima = '15';
codigos.callao = '07';
codigos.elcallao = '07';
codigos.provinciaconstitucionaldelcallao = '07';
departamentos.splice(7, 0, {label: 'Callao', value: '07'});

var limites = ee.FeatureCollection('WM/geoLab/geoBoundaries/600/ADM1')
  .filter(ee.Filter.eq('shapeGroup', 'PER'));
var formas = ee.FeatureCollection([]);

function colorDe(valor, capa) {
  var indice = 0;
  while (indice < capa.cortes.length && valor >= capa.cortes[indice]) {
    indice += 1;
  }
  return capa.colores[indice];
}

function imagenDe(capa) {
  var colores = {};
  FILAS.forEach(function (fila) {
    colores[fila.codigo] = colorDe(fila[capa.campo], capa);
  });
  var paleta = ee.Dictionary(colores);
  return formas.map(function (f) {
    return f.set('estilo', ee.Dictionary({
      color: 'ffffff',
      width: 1,
      fillColor: paleta.get(ee.String(f.get('codigo')), 'c7ced3')
    }));
  }).style({styleProperty: 'estilo'});
}

function label(texto, tamano, color, negrita) {
  return ui.Label(texto, {
    fontSize: tamano + 'px',
    color: color,
    fontWeight: negrita ? 'bold' : 'normal',
    whiteSpace: 'pre-wrap',
    margin: '4px 0 4px 0'
  });
}

function numero(valor, decimales) {
  return valor.toFixed(decimales).replace('.', ',');
}

function hectareas(valor) {
  return String(valor).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ha';
}

var mapa = ui.Map();
mapa.setOptions('TERRAIN');
mapa.setCenter(-75, -9.4, 5);
mapa.style().set('stretch', 'both');

var mapaDatos = ui.Map.Layer(ee.Image(0).selfMask(), {}, nombresCapa[0]);
var borde = ui.Map.Layer(ee.Image(0).selfMask(), {}, 'Departamento seleccionado');
mapa.layers().reset([mapaDatos, borde]);

var panel = ui.Panel({style: {width: '345px', padding: '16px', backgroundColor: '#fff'}});
var selectorCapa = ui.Select({
  items: nombresCapa,
  value: nombresCapa[0],
  onChange: mostrarCapa,
  style: {stretch: 'horizontal'}
});
var selectorDepto = ui.Select({
  items: departamentos,
  value: 'todos',
  onChange: elegirDepartamento,
  style: {stretch: 'horizontal'}
});
var ficha = ui.Panel({style: {margin: '10px 0 10px 0'}});
var leyenda = ui.Panel({style: {margin: '4px 0 10px 0'}});
var estado = label('Comprobando límites del mapa…', 11, '#52616b', false);
var totalAgricola = 9680119;
var totalAgropecuario = 15886190;

panel.add(label('Superficie agrícola en el Perú', 24, '#174c42', true));
panel.add(label('ENA 2024 · Vista departamental', 13, '#52616b', false));
panel.add(label('Departamento', 13, '#20353d', true));
panel.add(selectorDepto);
panel.add(label('Indicador del mapa', 13, '#20353d', true));
panel.add(selectorCapa);
panel.add(leyenda);
panel.add(ficha);
panel.add(label('Resumen del modelo OLS', 14, '#174c42', true));
panel.add(label('Participación agrícola en 2024 según la de 2022', 12, '#20353d', false));
panel.add(label(MODELO.n + ' departamentos  ·  R² ' + numero(MODELO.r2, 3) +
    '  ·  Pendiente ' + numero(MODELO.pendiente, 3), 12, '#20353d', true));
panel.add(label('Modelo exploratorio. El residuo es el valor observado menos el ajustado, en puntos porcentuales.', 11, '#52616b', false));
panel.add(estado);
panel.add(ui.Label({
  value: 'Fuente de datos · INEI, ENA 2024',
  targetUrl: FUENTE,
  style: {fontSize: '11px', color: '#175e74', margin: '6px 0 0 0'}
}));
panel.add(ui.Label({
  value: 'Límites referenciales · geoBoundaries v6.0.0',
  targetUrl: FUENTE_MAPA,
  style: {fontSize: '11px', color: '#175e74', margin: '3px 0 0 0'}
}));
ui.root.widgets().reset([ui.SplitPanel(panel, mapa, 'horizontal', false)]);

function agregarClase(color, texto) {
  var cuadro = ui.Label(' ', {backgroundColor: '#' + color, padding: '7px', margin: '2px 7px 2px 0'});
  var frase = label(texto, 11, '#20353d', false);
  leyenda.add(ui.Panel([cuadro, frase], ui.Panel.Layout.flow('horizontal')));
}

function mostrarLeyenda(nombre) {
  var capa = CAPAS[nombre];
  leyenda.clear();
  capa.colores.forEach(function (color, i) {
    agregarClase(color, capa.rotulos[i]);
  });
  agregarClase('c7ced3', 'Sin dato en el cuadro');
}

function mostrarCapa(nombre) {
  mapaDatos.setEeObject(imagenDe(CAPAS[nombre]));
  mapaDatos.setName(nombre);
  mostrarLeyenda(nombre);
}

function mostrarFicha(codigo) {
  ficha.clear();
  if (codigo === 'todos') {
    ficha.add(label('Perú · 2024', 16, '#174c42', true));
    ficha.add(label(hectareas(totalAgricola) + ' de superficie agrícola', 13, '#20353d', false));
    ficha.add(label(numero(100 * totalAgricola / totalAgropecuario, 1) +
      ' % de la superficie agropecuaria nacional', 12, '#52616b', false));
    return;
  }

  var fila = porCodigo[codigo];
  if (!fila) {
    ficha.add(label('Callao', 16, '#174c42', true));
    ficha.add(label('Sin fila propia en el cuadro del INEI.', 12, '#52616b', false));
    return;
  }

  ficha.add(label(fila.departamento + ' · 2024', 16, '#174c42', true));
  ficha.add(label(hectareas(fila.agricola_2024) + ' de superficie agrícola', 13, '#20353d', false));
  ficha.add(label('Observado ' + numero(fila.pct_2024, 1) + ' %' +
    '  ·  Ajustado ' + numero(fila.ajustado, 1) + ' %', 12, '#20353d', false));
  ficha.add(label('Residuo ' + numero(fila.residuo, 1) + ' p.p.', 12, '#52616b', false));
}

var codigosEnMapa = [];
function elegirDepartamento(codigo) {
  mostrarFicha(codigo);
  if (codigo === 'todos') {
    borde.setEeObject(ee.Image(0).selfMask());
    mapa.setCenter(-75, -9.4, 5);
    return;
  }

  var seleccion = formas.filter(ee.Filter.eq('codigo', codigo));
  borde.setEeObject(seleccion.style({color: '152b38', fillColor: '00000000', width: 3}));
  if (codigosEnMapa.indexOf(codigo) >= 0) mapa.centerObject(seleccion);
}

mostrarLeyenda(nombresCapa[0]);
mostrarFicha('todos');
limites.aggregate_array('shapeName').evaluate(function (valores, error) {
  if (error || !valores || valores.length === 0) {
    estado.setValue('No se pudo cargar la capa de límites de geoBoundaries.');
    return;
  }
  var codigosPorNombre = {};
  valores.forEach(function (nombre) {
    codigosPorNombre[nombre] = codigos[clave(nombre)] || '99';
  });
  var cruces = ee.Dictionary(codigosPorNombre);
  formas = limites.map(function (f) {
    var codigo = cruces.get(ee.String(f.get('shapeName')), '99');
    return f.set('codigo', codigo);
  });
  codigosEnMapa = valores.map(function (nombre) { return codigosPorNombre[nombre]; });
  mostrarCapa(selectorCapa.getValue());
  elegirDepartamento(selectorDepto.getValue());

  var faltan = FILAS.filter(function (fila) {
    return codigosEnMapa.indexOf(fila.codigo) < 0;
  });
  if (faltan.length) {
    var sinCruce = valores.filter(function (nombre) { return codigosPorNombre[nombre] === '99'; });
    estado.setValue('Cruzar límites: ' +
      faltan.map(function (fila) { return fila.departamento; }).join(', ') +
      (sinCruce.length ? '. Nombres en el mapa: ' + sinCruce.join(', ') : ''));
    return;
  }
  estado.setValue('24 departamentos con cifras de la ENA.');
});
