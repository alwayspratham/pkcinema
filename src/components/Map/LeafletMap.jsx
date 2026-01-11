import {
  MapContainer,
  TileLayer,
  Marker,
  useMap
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { Icon } from "leaflet";
import useEventListener from "@use-it/event-listener";
import { useSnackbar } from "notistack";
import { totalBounds } from "../../data/bounds";
import { useMapContext } from "./context";

// Fix leaflet icon paths
Icon.Default.imagePath =
  "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.3/images/";

const convertBounds = ([w, s, e, n]) => [
  [s, w],
  [n, e]
];

/**
 * Listens for custom `map.snapTo` events
 * (used by CinemaList clicks)
 */
const MapSnappingEventListener = () => {
  const { enqueueSnackbar } = useSnackbar();
  const map = useMap();

  useEventListener("map.snapTo", ({ detail: { lat, lng } }) => {
    try {
      map.flyTo([lat, lng], 14, { duration: 0.5 });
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

/**
 * Marker wrapper with click handling
 */
const LeafletMarker = ({ lat, lon, cinema }) => {
  const map = useMap();
  const { setSelectedCinema } = useMapContext();

  return (
    <Marker
      position={[lat, lon]}
      eventHandlers={{
        click: () => {
          setSelectedCinema(cinema);
          map.flyTo([lat, lon], 14, { duration: 0.5 });
        }
      }}
    />
  );
};

const LeafletMap = ({ children }) => {
  console.log("render Leaflet map");

  return (
    <MapContainer
      bounds={convertBounds(totalBounds)}
      style={{ height: "100%", backgroundColor: "#99b3cc" }}
      zoomSnap={0.5}
      zoomDelta={0.5}
    >
      <MapSnappingEventListener />

      <TileLayer
        attribution='Map tiles by <a href="http://stamen.com">Stamen Design</a>, <a href="http://creativecommons.org/licenses/by/3.0">CC BY 3.0</a> &mdash; Map data &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://stamen-tiles-{s}.a.ssl.fastly.net/terrain/{z}/{x}/{y}{r}.{ext}"
        subdomains="abcd"
        maxZoom={18}
        ext="png"
      />

      {/* Expose Leaflet marker via context */}
      <MapContext.Provider value={{ Marker: LeafletMarker }}>
        {children}
      </MapContext.Provider>
    </MapContainer>
  );
};

export default LeafletMap;
