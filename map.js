import * as maplibregl from "https://unpkg.com/maplibre-gl@^6.16.0/dist/maplibre-gl.mjs";

const protocol = new pmtiles.Protocol();

maplibregl.addProtocol('pmtiles', protocol.tile);


const trappa_thing = await fetch(
  "https://ebjkcnxggyaiututphip.supabase.co/storage/v1/object/public/ceqr_data/traffic_no_pdf.json"
).then(response => response.json());


// Filters

function filterByYear(year) {
  map.setFilter("ceqr", [
    ">=",
    ["get", "year"],
    Number(year)
  ]);

  map.setFilter("ceqr_shapes", [
    ">=",
    ["get", "year"],
    Number(year)
  ]);

  document.getElementById("curr-year").innerHTML = year;
};

const trappa = document.getElementById("trappa");
trappa.addEventListener("click", function() {
  map.setFilter("ceqr", ["==", ["get", "has_trappa"], true]);
  map.setFilter("ceqr_shapes", ["==", ["get", "has_trappa"], true]);
})

const eas = document.getElementById("eas");
eas.addEventListener("click", function() {
  map.setFilter("ceqr", ["==", ["get", "has_eas"], true]);
  map.setFilter("ceqr_shapes", ["==", ["get", "has_eas"], true]);
})

const reset = document.getElementById("Reset");
reset.addEventListener("click", function() {
  map.setFilter("ceqr", null);
  map.setFilter("ceqr_shapes", null);
  filterByYear(2024);
})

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

const tree_toggle = document.getElementById("trees");
tree_toggle.addEventListener("change", () => toggleLayer("trees"));

const tax_lots = document.getElementById("ceqr_shapes");
tax_lots.addEventListener("change", () => {
  toggleLayer("ceqr_shapes");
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
  maxZoom: 16,
  minZoom: 10
});

map.on("load", async () => {
  // Tax lots
  map.addSource("ceqr_shapes", {
    type: "vector",
    url: "pmtiles://https://ebjkcnxggyaiututphip.supabase.co/storage/v1/object/public/ceqr_data/ceqr_shapes.pmtiles"
  });

  // Trees
   map.addSource("trees", {
    type: "vector",
    url: "pmtiles://https://ebjkcnxggyaiututphip.supabase.co/storage/v1/object/public/ceqr_data/trees.pmtiles",
  });

  // Boiler permits
  map.addSource("cats", {
    type: "vector",
    url: "pmtiles://https://ebjkcnxggyaiututphip.supabase.co/storage/v1/object/public/ceqr_data/cats.pmtiles",
  });

  // Traffic volume
  map.addSource("traffic", {
    type: "geojson",
    data: "https://ebjkcnxggyaiututphip.supabase.co/storage/v1/object/public/ceqr_data/traffic.geojson",
  });

  // CEQR projects
  map.addSource("ceqr", {
    type: "vector",
    url: "pmtiles://https://ebjkcnxggyaiututphip.supabase.co/storage/v1/object/public/ceqr_data/ceqr.pmtiles"
  })

  // Plot the taxlots
  map.addLayer({
    id: "ceqr_shapes",
    type: "fill",
    source: "ceqr_shapes",
    "source-layer": "polygons",
    layout: { visibility: "none" },
    paint: {
      "fill-color": "#d38b5d",
      "fill-opacity": 0.7,
    },
  });

  map.addLayer({
    id: "trees",
    type: "circle",
    source: "trees",
    'source-layer': 'trees',
    layout: { visibility: "none" },
    paint: {
      "circle-color": "#2c5530",
      "circle-opacity": 0.5,
    },
  });

  map.addLayer({
    id: "cats",
    type: "circle",
    source: "cats",
    "source-layer": "cats",
    layout: { visibility: "none" },
    paint: {
      "circle-color": "purple",
      "circle-radius": 3
    },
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

  map.addLayer({
    id: "ceqr",
    type: "circle",
    source: "ceqr",
    "source-layer": "ceqr",
    paint: {
      "circle-radius": 5,
      "circle-color": "#739E82",
      "circle-stroke-width": 2,
      "circle-stroke-color": "#F3FFB6",
    },
  });


  filterByYear(2024);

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

  // Go to the point
   map.flyTo({
      center: coordinates,
      zoom: 16,
      speed: 1.2,
      curve: 1.4,
      essential: true,
  });

  // On click: make taxlots visible
  map.setLayoutProperty("ceqr_shapes", "visibility", "visible");
  document.getElementById("ceqr_shapes").checked = true;

  // Show name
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

  const html = `<p><b>Milestone Name: </b>${properties.milestone_name}</p>
    <p><b>Date: </b>${properties.date}</p>
    <p id="description-heading" style="display:block"><b>Show Description</b></p>
    <p id="description" style="display: none">${properties.project_description}</p>
    `

  if (properties.URL != undefined) {
    document.getElementById("info").innerHTML = `
    <h1>${properties.project_name}</h1>
    <p><a href=${properties.URL}>Link</a></p>
    ` + html} 
  else {
    document.getElementById("info").innerHTML = `
    <h1>${properties.project_name}</h1>
    <p><b>Milestone Name: </b>${properties.milestone_name}</p>` + html;
  }

  data.style.display = "block";
  data_details.innerHTML = `
  <h4>${properties.project_name} Data</h4>
    <div id="pm25"></div>
  `;

  const panel = document.getElementById("pm25");
  const ceqr = properties.CEQR;

   fetch("https://ebjkcnxggyaiututphip.supabase.co/storage/v1/object/public/ceqr_data/pm25_concentrations.json")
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

  // Show TRAPPA instructions only when the selected project has matching data.
  // Match its CEQR file ID first; use its project name if no file ID is available.

  const trappaButton = document.getElementById("show-trappa");

  const projectFile = String(
    properties.CEQR || properties.project_name || properties.URL || ""
  ).match(/\d{2}[A-Z]{3}\d{3}[A-Z]/i)?.[0]?.toUpperCase();

  const trappaRecord = trappa_thing.find(row => row.file === projectFile) ||
    trappa_thing.find(row =>
      String(row["\uFEFFproject_name"] || row.project_name || "").trim().toLowerCase() ===
      String(properties.project_name || "").trim().toLowerCase()
    );

  const trappaBox = document.getElementById("trappa-instructions");

  if (trappaRecord) {
    trappaButton.style.display = "block";
    document.getElementById("trappa-project-name").textContent = properties.project_name;
    document.getElementById("trappa-tract").textContent =
      trappaRecord.tract_2020 || "not provided (look it up online)";

    const pollutants = {
      "trappa-nh3": "NH3_annual_emissions_change_tons_per_year",
      "trappa-nox": "NOx_annual_emissions_change_tons_per_year",
      "trappa-pm25": "PM2.5_annual_emissions_change_tons_per_year",
      "trappa-so2": "SO2_annual_emissions_change_tons_per_year",
      "trappa-voc": "VOC_annual_emissions_change_tons_per_year"
    };

    for (const [elementId, fieldName] of Object.entries(pollutants)) {
      document.getElementById(elementId).textContent = trappaRecord[fieldName] ?? "N/A";
    }
  }

  function showTrappa() {
    if (trappaRecord && trappaBox.hidden) {
      trappaBox.hidden = false;
      trappaButton.innerHTML = `<b>Hide TRAPPA Instructions</b>`;
    } else if (trappaRecord && !trappaBox.hidden) {
      trappaBox.hidden = true;
      trappaButton.innerHTML = `<b>Show TRAPPA Instructions</b>`;
    }
  }

  trappaButton.addEventListener("click", () => showTrappa())
});

// TODO:
/* 
Filter by TRAPPA data
Filter by EAS data
Add model data
*/