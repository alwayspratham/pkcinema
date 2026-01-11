import { createContext, useContext, useState } from "react";

const MapContext = createContext(null);

export const useMapContext = () => {
  const context = useContext(MapContext);
  if (!context) {
    throw new Error("useMapContext must be used within MapContextProvider");
  }
  return context;
};

export const MapContextProvider = ({ children }) => {
  const [map, setMap] = useState(null);
  const [selectedCinema, setSelectedCinema] = useState(null);

  return (
    <MapContext.Provider
      value={{
        map,
        setMap,
        selectedCinema,
        setSelectedCinema,
      }}
    >
      {children}
    </MapContext.Provider>
  );
};

export default MapContext;
