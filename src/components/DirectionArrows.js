import { useEffect } from "react";
import L from "leaflet";
import "leaflet-polylinedecorator";
import { useMap } from 'react-leaflet'

const DirectionArrows = ({ positions }) => {

    const map = useMap();

    useEffect(() => {

        if (!positions || positions.length < 2) return;

        const decorator = L.polylineDecorator(positions, {
            patterns: [
                {
                    offset: "10%",
                    repeat: "100px",
                    symbol: L.Symbol.arrowHead({
                        pixelSize: 12,
                        polygon: true,
                        pathOptions: {
                            color: "red",
                            fillOpacity: 1,
                            weight: 2
                        }
                    })
                }
            ]
        });

        decorator.addTo(map);

        return () => {
            map.removeLayer(decorator);
        };

    }, [map, positions]);

    return null;
};
export default DirectionArrows;
