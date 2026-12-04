import pandas as pd
import geopandas as gpd

path = "../../data/"

ceqr_locations = pd.read_csv(path + "CEQR_Project_Locations.csv")
pluto = pd.read_csv(path + "PLUTO.csv")
zap = pd.read_csv(path + "Zoning_Application_Portal_(ZAP).csv")
ceqr_info = pd.read_csv(path + "CEQR_Project_Info.csv")
ceqr_milestones = pd.read_csv(path + "CEQR_Project_Milestones.csv")
cats = pd.read_csv(path + "CATS.csv")
traffic = pd.read_csv(path + "traffic.csv", thousands=",")


# Boiler permits
# Traffic data
# Zoning ->> Milestones
# Year filter
# Data box

ceqr_info = ceqr_info.rename({"Project Description" : "project_description", "Lead Agency" : "lead_agency"}, axis="columns")
print(ceqr_info.columns)

ceqr_milestones = ceqr_milestones.rename({"Project Name" : "project_name", "Milestone Name" : "milestone_name", "Milestone Date" : "date" }, axis="columns")

current_milestone_year = []
current_milestone_month = []

for _, row in ceqr_milestones.iterrows():
    if len(str(row["date"])) == 10:
        date = str(row["date"])
        year = date.split("/")[2]
        month = date.split("/")[0]
        year = int(year)
        month = int(month)
    else:
        year=0
        month = 0

    current_milestone_year.append(year)
    current_milestone_month.append(month)


ceqr_milestones["year"] = current_milestone_year
ceqr_milestones["month"] = current_milestone_month

merged = pd.merge(ceqr_milestones, ceqr_info, how="inner", on="CEQR")
print(f"Merged info shape: {merged.shape}")


merged = pd.merge(merged, ceqr_locations, on="CEQR")
print(f"Merged with CEQR info shape: {merged.shape}")


merged = merged.dropna(subset="CEQR").dropna(subset="Block").dropna(subset="Lot")
print(f"Merged dropping NaN shape: {merged.shape}")

locations_shape = merged.shape

def get_bbl(borough, block, lot):
    bbl = ""
    if borough == "Manhattan":
        bbl = bbl + "1"
    elif borough == "Bronx":
        bbl = bbl + "2"
    elif borough == "Brooklyn":
        bbl = bbl + "3"
    elif borough == "Queens":
        bbl = bbl + "4"
    elif borough == "Staten Island":
        bbl = bbl + "5"

    bbl += block.zfill(5)
    bbl += lot.zfill(4)

    if bbl.isdigit():
        return int(bbl)
    else:
        return 0

bbls = []

for _, row in merged.iterrows():
    borough = row["Borough"]
    block = str(int(row["Block"]))
    lot = str(int(row["Lot"]))
    bbl = get_bbl(borough, block, lot)
    bbls.append(bbl)

merged["BBL"] = bbls

merged = pd.merge(merged, pluto, on="BBL").dropna(subset="latitude").dropna(subset="longitude")

print(f"Merged with PLUTO shape: {merged.shape}")
print(f"{locations_shape[0]-merged.shape[0]} records lost")
print(f"{((locations_shape[0] - merged.shape[0])/merged.shape[0])*100}% records lost")
print(merged.columns)

cleaned_merge = merged[["project_name", "project_description", "milestone_name", "CEQR", "BBL", "latitude", "longitude", "date", "year", "month"]]

print(cleaned_merge.columns)

cleaned_merge.drop_duplicates(subset="BBL")

print(cleaned_merge.shape)

final_merge_1 = cleaned_merge.iloc[:50000]
final_merge_2 = cleaned_merge.iloc[50000:]

import geopandas as gpd
from shapely.geometry import Point, Polygon

gdf_1 = gpd.GeoDataFrame(final_merge_1, geometry=[Point(xy) for xy in zip(final_merge_1['longitude'], final_merge_1['latitude'])])

geojson_str_1 = gdf_1.to_json()

with open("ceqr_1.geojson", "w") as f:
    f.write(geojson_str_1)

print("Points written to ceqr_1.geojson")

gdf_2 = gpd.GeoDataFrame(final_merge_2, geometry=[Point(xy) for xy in zip(final_merge_2['longitude'], final_merge_2['latitude'])])

geojson_str_2 = gdf_2.to_json()

with open("ceqr_2.geojson", "w") as f:
    f.write(geojson_str_2)

print("Points written to ceqr_2.geojson")

tax_lots = pd.read_csv(path + "TAX_LOT_POLYGON.csv")

merged_geometry = pd.merge(left=merged, right=tax_lots, how="left", left_on="BBL", right_on="BBL")

merged_geometry = merged_geometry[["project_name", "milestone_name", "CEQR", "date", "year", "the_geom"]]

from shapely import wkt

merged_geometry = merged_geometry.dropna()

polygons = []

for _, row in merged_geometry.iterrows():
    P = wkt.loads(str(row["the_geom"]))
    polygons.append(P)

merged_geometry["geometry"] = polygons

merged_geometry_1 = merged_geometry[:30000]

merged_geometry_2 = merged_geometry[30000:65000]

merged_geometry_3 = merged_geometry[65000:]

gpd_tax_lots_1 = gpd.GeoDataFrame(merged_geometry_1, geometry=merged_geometry_1["geometry"])

geojson_shapes_str = gpd_tax_lots_1.to_json()

with open("ceqr_shapes_1.geojson", "w") as f:
    f.write(geojson_shapes_str)

print("Tax lot shapefiles written to ceqr_shapes_1.json")

gpd_tax_lots_2 = gpd.GeoDataFrame(merged_geometry_2, geometry=merged_geometry_2["geometry"])

geojson_shapes_str = gpd_tax_lots_1.to_json()

with open("ceqr_shapes_2.geojson", "w") as f:
    f.write(geojson_shapes_str)

print("Tax lot shapefiles written to ceqr_shapes_2.json")

gpd_tax_lots_3 = gpd.GeoDataFrame(merged_geometry_3, geometry=merged_geometry_3["geometry"])

geojson_shapes_str = gpd_tax_lots_3.to_json()

with open("ceqr_shapes_3.geojson", "w") as f:
    f.write(geojson_shapes_str)

print("Tax lot shapefiles written to ceqr_shapes_3.json")

cats = cats.dropna(subset="longitude")

cats_gdf = gpd.GeoDataFrame(cats[["latitude", "longitude"]], geometry=[Point(xy) for xy in zip(cats['longitude'], cats['latitude'])])

cats_str = cats_gdf.to_json()

with open("cats.geojson", "w") as f:
    f.write(cats_str)

traffic["Vol"] = pd.to_numeric(traffic["Vol"])

traffic_vols = traffic[["SegmentID", "Vol"]].groupby("SegmentID").mean()

lion = gpd.read_file(filename=path + "nyc_lion14d/lion.gdb", layer="lion")

lion = lion[["SegmentID", "geometry"]]

lion = lion.to_crs("EPSG:4326")


lion["SegmentID"] = pd.to_numeric(lion["SegmentID"])
traffic["SegmentID"] = pd.to_numeric(traffic["SegmentID"])


traffic_segments = pd.merge(traffic_vols, lion, on="SegmentID")

traffic_segments = traffic_segments.rename({"Vol_x" : "vol"})

traffic_gdf = gpd.GeoDataFrame(traffic_segments, geometry=traffic_segments["geometry"])

traffic_str = traffic_gdf.to_json()

with open("traffic.geojson", "w") as f:
    f.write(traffic_str)

cleaned_merge.to_csv("merged_CEQR.csv")