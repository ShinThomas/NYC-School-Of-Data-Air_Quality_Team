import pandas as pd

tree_census = pd.read_csv("../../data/2015_Street_Tree_Census.csv") 

print(tree_census.columns)

tree_census = tree_census[['latitude', "longitude"]]

print(tree_census.shape)


import geopandas as gpd
from shapely.geometry import Point
from shapely import wkt

gdf = gpd.GeoDataFrame(tree_census, geometry=[Point(xy) for xy in zip(tree_census['longitude'], tree_census['latitude'])])
geojson_str_census = gdf.to_json()
with open(f"tree_census.geojson", "w") as f:
    f.write(geojson_str_census)

# TODO: Try splitting by state senate dist, state assembly dist, or NTA?
# ? Why isn't it loading? Is it purely because the data is too huge ? Store online somewhere?
# ? Cloropleth? 