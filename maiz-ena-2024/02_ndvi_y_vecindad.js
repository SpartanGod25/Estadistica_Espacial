// Earth Engine Code Editor. ENA maize campaign: zonal NDVI and Queen links.
var departments = ee.FeatureCollection('WM/geoLab/geoBoundaries/600/ADM1')
  .filter(ee.Filter.eq('shapeGroup', 'PER'));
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
var projection = ee.Image(series.first()).select('NDVI').projection();

function report(image, label) {
  var reducer = ee.Reducer.mean().combine({
    reducer2: ee.Reducer.count(), sharedInputs: true
  });
  var table = image.reduceRegions({
    collection: departments, reducer: reducer,
    scale: 1000, crs: projection, tileScale: 4
  }).map(function (f) {
    return ee.Feature(null, f.toDictionary(['shapeName', 'mean', 'count']));
  });
  table.evaluate(function (result, error) {
    if (error) { print(error); return; }
    print(label + ' ' + JSON.stringify(result.features.map(function (f) {
      return f.properties;
    })));
  });
}

print('Department count', departments.size());
print('Composite count', series.size());
report(seasonal, 'TOTAL_ROWS');
report(cropPixels, 'NDVI_ROWS');

departments.map(function (f) {
  var neighbors = departments.filterBounds(f.geometry())
    .filter(ee.Filter.neq('shapeName', f.get('shapeName')));
  return ee.Feature(null, {
    name: f.get('shapeName'), neighbors: neighbors.aggregate_array('shapeName')
  });
}).evaluate(function (result, error) {
  if (error) { print(error); return; }
  print('NEIGHBOR_ROWS ' + JSON.stringify(result.features.map(function (f) {
    return f.properties;
  })));
});
