import * as maplibregl from "https://unpkg.com/maplibre-gl@^6.16.0/dist/maplibre-gl.mjs";

// Filters
function filterByCategory(category) {
  map.setFilter("ceqr", ["==", ["get", "project_status"], category]);
}

// Toggle Layers
function toggleLayer(layer) {
  const checkbox = document.getElementById(layer);

  const v = map.getLayoutProperty(layer, "visibility");
  checkbox.checked = v == "visible" ? false : true;

  map.setLayoutProperty(
    layer,
    "visibility",
    v == "visible" ? "none" : "visible",
  );
}

function filterByYear(year) {
  console.log(year);
  map.setFilter("ceqr", [
    "==",
    ["get", "year"],
    Number(year)
  ]);

  map.setFilter("ceqr_shapes", [
    "==",
    ["get", "year"],
    Number(year)
  ]);

  document.getElementById("curr-year").innerHTML = year;
}

// Event listeners
/*const complete = document.getElementById("Complete");
complete.addEventListener("click", () => filterByCategory("Complete"));

const onhold = document.getElementById("On-Hold");
onhold.addEventListener("click", () => filterByCategory("On-Hold"));

const active = document.getElementById("Active");
active.addEventListener("click", () => filterByCategory("Active"));

const reset = document.getElementById("Reset");
reset.addEventListener("click", () => map.setFilter("ceqr", null));*/

const tree_toggle = document.getElementById("trees");
tree_toggle.addEventListener("change", () => toggleLayer("trees"));

const tax_lots = document.getElementById("ceqr_shapes");
tax_lots.addEventListener("change", () => toggleLayer("ceqr_shapes"));
const cats = document.getElementById("cats");
cats.addEventListener("change", () => toggleLayer("cats"));
const traffic = document.getElementById("traffic");
traffic.addEventListener("change", () => toggleLayer("traffic"));

var year = document.getElementById("year");
year.addEventListener("change", () => filterByYear(document.getElementById("year").value));

const x = document.getElementById("x");
const data = document.getElementById("data");
x.addEventListener("click", function() {
  data.style.display = "none";
})

const zoom = 10;
const map_center = [-73.9, 40.65];

// Map instances
const map = new maplibregl.Map({
  container: "map", // container id
  style: "https://maps.gishub.org/styles/openstreetmap.json", // style URL
  center: map_center, // starting position [lng, lat]
  zoom: zoom, // starting zoom
});

map.on("load", async () => {
  map.addSource("ceqr", {
    type: "geojson",
    data: "data_cleaning/ceqr.geojson",
  });

  // Plot each project as 1 circle
  map.addLayer({
    id: "ceqr",
    type: "circle",
    source: "ceqr",
    paint: {
      "circle-radius": 5,
      "circle-color": "#739E82",
      "circle-stroke-width": 2,
      "circle-stroke-color": "#F3FFB6",
    },
  });

  map.addSource("ceqr_shapes", {
    type: "geojson",
    data: "data_cleaning/ceqr_shapes.geojson",
  });

  // Plot the taxlots
  map.addLayer({
    id: "ceqr_shapes",
    type: "fill",
    source: "ceqr_shapes",
    layout: { visibility: "none" },
    paint: {
      "fill-color": "#d38b5d",
      "fill-opacity": 0.7,
    },
  });

  map.addSource("trees", {
    type: "geojson",
    data: "data_cleaning/tree_census.geojson",
    cluster: true,
    clusterMaxZoom: 15, // Max zoom to cluster points on
    clusterRadius: 4,
  });

  map.addLayer({
    id: "trees",
    type: "circle",
    source: "trees",
    layout: { visibility: "none" },
    paint: {
      "circle-color": "#2c5530",
      "circle-opacity": 0.5,
      "circle-radius": ["step", ["get", "point_count"], 4, 5, 7, 10, 10],
    },
  });

  map.addSource("cats", {
    type: "geojson",
    data: "data_cleaning/cats.geojson",
    cluster: true,
    clusterMaxZoom: 15, // Max zoom to cluster points on
    clusterRadius: 4,
  });

  map.addLayer({
    id: "cats",
    type: "circle",
    source: "cats",
    layout: { visibility: "none" },
    paint: {
      "circle-color": "purple",
      "circle-radius": ["step", ["get", "point_count"], 4, 5, 7, 10, 10],
    },
  });

   map.addSource("traffic", {
    type: "geojson",
    data: "data_cleaning/traffic.geojson",
  });

  map.addLayer({
    id: "traffic",
    type: "line",
    source: "traffic",
    layout: { visibility: "none" },
    paint: {
      "line-width": 3,
      "line-color": [
        "interpolate",
      ["linear"],
      ["get", "Vol"],
      50, "#1e00ff",
      100, "#7300ff",
      600, "#ee00ff",
      1000, "#d7191c"
    ]
    },
  });


  filterByYear(2026);

  map.addControl(
    new maplibregl.NavigationControl({
      visualizePitch: true,
      visualizeRoll: true,
      showZoom: true,
    }),
  );
});

map.on("click", "ceqr", (e) => {
  const feature = e.features[0];

  const coordinates = feature.geometry.coordinates;
  const properties = feature.properties;

  var current_zoom = map.getZoom();
  console.log(current_zoom);

  if (current_zoom > 14) {
    map.flyTo({
      center: map_center,
      zoom: zoom,
      speed: 1.2,
      curve: 1.4,
      essential: true,
    });
  } else {
    map.flyTo({
      center: coordinates,
      zoom: 16,
      speed: 1.2,
      curve: 1.4,
      essential: true,
    });
  }

  // On click: toggle visibility of taxlot
  toggleLayer("ceqr_shapes");
  //toggleLayer("trees");

  const HTML = `
    <div class="popup">
      <h3 class="name">${properties.project_name}</h3>
    </div>
    `;

  // Display information
  new maplibregl.Popup().setLngLat(coordinates).setHTML(HTML).addTo(map);


  function showDesc() {
    const heading = document.getElementById("description-heading");
    const description = document.getElementById("description");
    
    if (description.style.display == "none") {
      description.style.display = "block"
      heading.innerHTML = `<b>Hide Description</b>`
    } else {
      description.style.display = "none"
      heading.innerHTML = `<b>Show Description</b>`
    }
  }

  document.getElementById("info").innerHTML = `
    <h1>${properties.project_name}</h1>
    <p><a href=${properties.URL}>Link</a></p>
    <p><b>Milestone Name: </b>${properties.milestone_name}</p>
    <p><b>Date: </b>${properties.date}</p>
    <p id="description-heading" style="display:block"><b>Show Description</b></p>
    <p id="description" style="display: none">${properties.project_description}</p>
    `;

  data.style.display = "block";
  data.innerHTML = `<p>this is where the data would go? in a table</p>`


  document.getElementById("description-heading").addEventListener("click", () => showDesc());
});

// TODO:
// On double click, zoom back out and toggle shapes off
/*On zoom, display: 
Trees
Law 84 (color coded??????)
CATS ---- MERGE WITH PLUTO and put on map as cloropleth? 
traffic volume
project status
model prediction
EIS/EAS data
Local sensor
TRAPPA data*
*/
