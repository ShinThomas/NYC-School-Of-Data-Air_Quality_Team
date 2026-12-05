import json

with open("ceqr.geojson") as f:
    ceqr = json.load(f)

with open("ceqr_shapes.geojson") as f:
    ceqr_shapes = json.load(f)

with open("pm25_concentrations.json") as f:
    eas = json.load(f)

with open("traffic_no_pdf.json") as f:
    trappa = json.load(f)

available_files = {
    str(item["file"])
    for item in trappa
    if item.get("file")
}

available_eas = {
    ceqr_id
    for item in eas
    for ceqr_id in item.keys()
}

for feature in ceqr["features"]:
    ceqr_id = feature["properties"]["CEQR"]

    feature["properties"]["has_eas"] = ceqr_id in available_eas
    feature["properties"]["has_trappa"] = ceqr_id in available_files

for feature in ceqr_shapes["features"]:
    ceqr_id = feature["properties"]["CEQR"]

    feature["properties"]["has_eas"] = ceqr_id in available_eas
    feature["properties"]["has_trappa"] = ceqr_id in available_files

with open("ceqr_filters.geojson", "w") as f:
    json.dump(ceqr, f)

with open("ceqr_shapes_filters.geojson", "w") as f:
    json.dump(ceqr_shapes, f)