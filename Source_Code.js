
// 1. Area of Interest & Time Range
var aoi = ee.FeatureCollection('projects/gee-trial2/assets/Shapfile/WMH_Distric')
                                            .filter(ee.Filter.eq('dt_code', 530));
Map.centerObject(aoi);

var start = '2017-01-01';
var end   = '2025-11-30';

// 2. Load Sentinel-1 VV SAR Data
var s1 = ee.ImageCollection('COPERNICUS/S1_GRD')
  .filterBounds(aoi)
  .filterDate(start, end)
  .filter(ee.Filter.eq('instrumentMode', 'IW'))
  .filter(ee.Filter.listContains('transmitterReceiverPolarisation', 'VV'))
  .filter(ee.Filter.eq('orbitProperties_pass', 'ASCENDING'))
  .filter(ee.Filter.eq('resolution_meters', 10))
  .select('VV');

// 3. Speckle Noise Reduction
var speckleFiltered = s1.map(function(img) {
  return img
    .focal_mean(50, 'circle', 'meters')
    .copyProperties(img, img.propertyNames());
});

// 4. Generate 10-Day Composites
var daysBetween = ee.Date(end).difference(ee.Date(start), 'day');
var numIntervals = daysBetween.divide(10).floor();

var compositeList = ee.List.sequence(0, numIntervals.subtract(1)).map(function(i) {
  i = ee.Number(i);
  var startDate = ee.Date(start).advance(i.multiply(10), 'day');
  var endDate   = startDate.advance(10, 'day');

  var ic = speckleFiltered.filterDate(startDate, endDate);

  // Only create composite if images exist
  return ee.Algorithms.If(
    ic.size().gt(0),
    ic.mean().set('system:time_start', startDate.millis()),
    null
  );
});

// Remove null images
var compositeCollection = ee.ImageCollection(compositeList)
  .filter(ee.Filter.notNull(['system:time_start']));

// 5. Normalize VV → NSMI (0–1)
var minVV = -25;
var maxVV = -5;

var normSM = compositeCollection.map(function(img){
  return img
    .subtract(minVV)
    .divide(maxVV - minVV)
    .clamp(0, 1)
    .rename('NSMI')
    .copyProperties(img, img.propertyNames());
});

// 6. Mask Water & Urban Areas (MODIS LULC)
var landcover = ee.Image('MODIS/006/MCD12Q1/2020_01_01')
  .select('LC_Type1');

var mask = landcover.neq(0)     // Water
  .and(landcover.neq(13))       // Urban
  .selfMask();

var maskedSM = normSM.map(function(img){
  return img.updateMask(mask);
});

// 7. Soil Moisture Anomaly
var meanSM = maskedSM.mean();

var smAnomaly = maskedSM.map(function(img){
  return img
    .subtract(meanSM)
    .rename('Anomaly')
    .copyProperties(img, img.propertyNames());
});

// 8. Monthly Aggregation
var months = ee.List.sequence(2017, 2024).map(function(year){
  return ee.List.sequence(1, 12).map(function(month){
    return ee.Date.fromYMD(year, month, 1);
  });
}).flatten();

var monthlySM = ee.ImageCollection(months.map(function(date){
  date = ee.Date(date);
  var next = date.advance(1, 'month');

  return maskedSM
    .filterDate(date, next)
    .mean()
    .set('system:time_start', date.millis());
}));

// 9. Linear Trend Analysis
var withTime = maskedSM.map(function(img){
  var time = ee.Image.constant(
    img.date().difference(ee.Date(start), 'year')
  ).rename('time');
  return img.addBands(time);
});

var trend = withTime.reduce(ee.Reducer.linearFit());

// 10. Visualization
Map.centerObject(aoi, 9);
Map.addLayer( meanSM.clip(aoi), {min: 0, max: 1, palette: ['brown','yellow','green']}, 'Mean Soil Moisture (NSMI)');
//Map.addLayer( trend.select('scale'),{min: -0.05, max: 0.05, palette: ['red','white','blue']}, 'Soil Moisture Trend');

// ===============================
// 11. Low–Medium–High Legend (NSMI)
// ===============================

// Legend title
var legendTitle = ui.Label({
  value: 'Soil Moisture (NSMI)',
  style: {
    fontWeight: 'bold',
    fontSize: '14px',
    margin: '0 0 6px 0'
  }
});

// Create legend panel
var legend = ui.Panel({
  style: {
    position: 'bottom-left',
    padding: '8px 12px'
  }
});

// Low / Medium / High classes
var legendItems = [
  {label: 'Low',    color: 'brown'},
  {label: 'Medium', color: 'yellow'},
  {label: 'High',   color: 'green'}
];

// Add title
legend.add(legendTitle);

// Add legend rows
legendItems.forEach(function(item) {
  var row = ui.Panel({
    layout: ui.Panel.Layout.Flow('horizontal'),
    style: {margin: '4px 0'}
  });

  var colorBox = ui.Label({
    style: {
      backgroundColor: item.color,
      padding: '8px',
      margin: '0 6px 0 0'
    }
  });

  var description = ui.Label({
    value: item.label,
    style: {fontSize: '12px'}
  });

  row.add(colorBox);
  row.add(description);
  legend.add(row);
});

// Add legend to map
Map.add(legend);

