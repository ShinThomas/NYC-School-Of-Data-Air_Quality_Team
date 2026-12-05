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

function toggleTaxLots() {

  console.log('hello');
   const checkbox = document.getElementById("ceqr_shapes");

  const v = map.getLayoutProperty("ceqr_shapes-1", "visibility");
  checkbox.checked = v == "visible" ? false : true;

  map.setLayoutProperty(
    "ceqr_shapes-1",
    "visibility",
    v == "visible" ? "none" : "visible",
  );

  map.setLayoutProperty(
    "ceqr_shapes-2",
    "visibility",
    v == "visible" ? "none" : "visible",
  );

  map.setLayoutProperty(
    "ceqr_shapes-3",
    "visibility",
    v == "visible" ? "none" : "visible",
  );
}

function filterByYear(year) {
  console.log(year);
  map.setFilter("ceqr-1", [
    "==",
    ["get", "year"],
    Number(year)
  ]);

  map.setFilter("ceqr-2", [
    "==",
    ["get", "year"],
    Number(year)
  ]);

  map.setFilter("ceqr_shapes-1", [
    "==",
    ["get", "year"],
    Number(year)
  ]);

  map.setFilter("ceqr_shapes-2", [
    "==",
    ["get", "year"],
    Number(year)
  ]);

  map.setFilter("ceqr_shapes-3", [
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
tax_lots.addEventListener("change", function() {
  toggleTaxLots();
});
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

const data_details = document.getElementById("data-details");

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
  map.addSource("ceqr-1", {
    type: "geojson",
    data: "https://ebjkcnxggyaiututphip.supabase.co/storage/v1/object/public/ceqr_data/ceqr_1.geojson",
  });

  map.addSource("ceqr-2", {
    type: "geojson",
    data: "https://ebjkcnxggyaiututphip.supabase.co/storage/v1/object/public/ceqr_data/ceqr_2.geojson",
  });

  map.addSource("ceqr_shapes-1", {
    type: "geojson",
    data: "https://ebjkcnxggyaiututphip.supabase.co/storage/v1/object/public/ceqr_data/ceqr_shapes_1.geojson",
  });

  map.addSource("ceqr_shapes-2", {
    type: "geojson",
    data: "https://ebjkcnxggyaiututphip.supabase.co/storage/v1/object/public/ceqr_data/ceqr_shapes_2.geojson",
  });

  map.addSource("ceqr_shapes-3", {
    type: "geojson",
    data: "https://ebjkcnxggyaiututphip.supabase.co/storage/v1/object/public/ceqr_data/ceqr_shapes_3.geojson",
  });

  // Plot the taxlots
  map.addLayer({
    id: "ceqr_shapes-1",
    type: "fill",
    source: "ceqr_shapes-1",
    layout: { visibility: "none" },
    paint: {
      "fill-color": "#d38b5d",
      "fill-opacity": 0.7,
    },
  });

  map.addLayer({
    id: "ceqr_shapes-2",
    type: "fill",
    source: "ceqr_shapes-2",
    layout: { visibility: "none" },
    paint: {
      "fill-color": "#d38b5d",
      "fill-opacity": 0.7,
    },
  });

  map.addLayer({
    id: "ceqr_shapes-3",
    type: "fill",
    source: "ceqr_shapes-3",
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
    data: "https://ebjkcnxggyaiututphip.supabase.co/storage/v1/object/public/ceqr_data/cats.geojson",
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
    data: "https://ebjkcnxggyaiututphip.supabase.co/storage/v1/object/public/ceqr_data/traffic.geojson",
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

  // Plot each project as 1 circle
  map.addLayer({
    id: "ceqr-1",
    type: "circle",
    source: "ceqr-1",
    paint: {
      "circle-radius": 5,
      "circle-color": "#739E82",
      "circle-stroke-width": 2,
      "circle-stroke-color": "#F3FFB6",
    },
  });

  map.addLayer({
    id: "ceqr-2",
    type: "circle",
    source: "ceqr-2",
    paint: {
      "circle-radius": 5,
      "circle-color": "#739E82",
      "circle-stroke-width": 2,
      "circle-stroke-color": "#F3FFB6",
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

function ceqrClick(e) {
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
  toggleTaxLots();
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
  data_details.innerHTML = `
    <div id="pm25"></div>
    <p>this is where the data would go? in a table</p>
  `;

  const panel = document.getElementById("pm25");
  const ceqr = properties.CEQR;

  fetch("data_cleaning/pm25_concentrations.json")
    .then(response => response.ok ? response.json() : [])
    .then(projects => {
      const project = projects.find(item => item[ceqr])?.[ceqr] ?? {};
      const readings = Object.values(project).filter(row => row.with_action != null);
      const locationsWith24Hour = new Set(
        readings.filter(row => !row.is_annual && row.n_hours === 24).map(row => row.location_name),
      );
      const locations = new Map();
      const scenarios = [["existing", "Existing"], ["no_action", "No Action"], ["with_action", "With Action"]];

      for (const row of readings) {
        if (row.is_annual && locationsWith24Hour.has(row.location_name)) continue;

        const period = row.averaging_period ?? (row.is_annual ? "Annual" : `${row.n_hours}-hour`);
        const year = row.analysis_year ? `${row.analysis_year} · ` : "";
        const increment = row.is_increment ? " (increment)" : "";
        const values = scenarios.filter(([key]) => row[key] != null)
          .map(([key, label]) => `${label}${increment}: ${row[key]} µg/m³`);

        if (!locations.has(row.location_name)) locations.set(row.location_name, []);
        locations.get(row.location_name).push(`${year}${period}`, ...values);
      }

      for (const [location, lines] of locations) {
        const p = document.createElement("p");
        const heading = document.createElement("strong");
        heading.textContent = `Location: ${location}`;
        p.append(heading, " · PM2.5");
        for (const line of lines) p.append(document.createElement("br"), line);
        panel.append(p);
      }
    })
    .catch(console.error);

  document.getElementById("description-heading").addEventListener("click", () => showDesc());
}

map.on("click", "ceqr-1", (e) => {
  ceqrClick(e);
});

map.on("click", "ceqr-2", (e) => {
  ceqrClick(e);
});

var prev_zoom = map.getZoom();

map.on("zoom", () => {
  var current_zoom = map.getZoom();

  if ((current_zoom < 11) && (current_zoom < prev_zoom)) {
    map.setLayoutProperty("trees", "visibility", "none");
    document.getElementById("trees").checked = false;

    map.setLayoutProperty("cats", "visibility", "none");
    document.getElementById("cats").checked = false;

    map.setLayoutProperty("traffic", "visibility", "none");
    document.getElementById("traffic").checked = false;

    map.setLayoutProperty("ceqr_shapes-1", "visibility", "none");
    map.setLayoutProperty("ceqr_shapes-2", "visibility", "none");
    map.setLayoutProperty("ceqr_shapes-3", "visibility", "none");

    document.getElementById("ceqr_shapes").checked = false;
  }
})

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
