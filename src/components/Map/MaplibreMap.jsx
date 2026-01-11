import "maplibre-gl/dist/maplibre-gl.css";
import Map, { Marker, useMap } from "react-map-gl";
import maplibregl from "maplibre-gl";
import useEventListener from "@use-it/event-listener";
import { useSnackbar } from "notistack";
import { totalBounds } from "../../data/bounds";
import { useMapContext } from "./context";
import maplibreglWorker from "maplibre-gl/dist/maplibre-gl-csp-worker";

maplibregl.workerClass = maplibreglWorker;

const convertBounds = ([w, s, e, n]) => [
  [w, s],
  [e, n],
];

/**
 * Marker wrapper with click handling
 */
const MaplibreMarker = ({ lat, lon, cinema }) => {
  const { setSelectedCinema } = useMapContext();
  const map = useMap().current;

  return (
    <Marker longitude={lon} latitude={lat} anchor="bottom">
      <div
        onClick={() => {
          setSelectedCinema(cinema);
          map.easeTo({
            center: [lon, lat],
            zoom: 14,
          });
        }}
        style={{ cursor: "pointer" }}
      />
    </Marker>
  );
};

/**
 * Listens for `map.snapTo` events (CinemaList clicks)
 */
const MapSnappingEventListener = () => {
  const { enqueueSnackbar } = useSnackbar();
  const map = useMap().current;

  useEventListener("map.snapTo", ({ detail: { lat, lng } }) => {
    try {
      map.flyTo({
        center: [lng, lat],
        zoom: 14,
      });
    } catch (e) {
      console.error(e);
      enqueueSnackbar(
        "Unexpected error while attempting map navigation",
        { variant: "error" }
      );
    }
  });

  return null;
};

const MaplibreMap = ({ children }) => {
  console.log("render Maplibre map");

  return (
    <Map
      mapLib={maplibregl}
      mapStyle="https://api.maptiler.com/maps/streets-v2/style.json?key=46DCXvzkGNIvqAgCljGV"
      initialViewState={{
        bounds: convertBounds(totalBounds),
      }}
      padding={24}
    >
      <MapSnappingEventListener />

      {/* Expose MapLibre marker via context */}
      {children}
    </Map>
  );
};

export default MaplibreMap;
