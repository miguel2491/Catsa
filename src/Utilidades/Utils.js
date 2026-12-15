
import Swal from 'sweetalert2'
import 'leaflet/dist/leaflet.css'
import 'sweetalert2/dist/sweetalert2.min.css'
import { getGPSLocaliza, getAllDevicesGps, updateLastOlla, EstatusOllas, getPlantas } from './Funciones'
import Cookies from 'universal-cookie';

//------------------------------------------------------------------
const plantas = {
    GDL1: [20.6256, -103.2873667],
    MEX1: [19.31116667, -98.90875],
    PUE1: [19.02375, -98.2954],
    TLX1: [19.36148333, -98.1896]
};

const cookies = new Cookies();

export const CoordPlanta = (planta) => {
    return plantas[planta] || null;
};

export const getEstatusOllas = async () => {
    try {
        const respuesta = await EstatusOllas();

        const ultimaOlla = await setLastOlla();

        return {
            estatus: respuesta,
            ultimaOlla: ultimaOlla
        };

    } catch (error) {
        console.log(error);
    }
};

export const setLastOlla = async () => {
    try {
        const respuesta = await updateLastOlla();
        return respuesta;
    } catch (error) {
        console.log(error)
    }
};
export const getLastDevice = async () => {
    
    try {
        const respuesta = await getAllDevicesGps();
        return respuesta;
    } catch (error) {
        console.log(error)
    }
};
export const getPlantas_ = async() =>{
  try{
    const ocList = await getPlantas();
    if(ocList)
    {
      cookies.set('plantas', JSON.stringify(ocList), {path: '/'});
    }
    //=======================================================
  }catch(error){
    console.log(error);
  }
}
// Calcula distancia entre dos coordenadas en metros
export  const calcularDistancia = (lat1, lon1, lat2, lon2) => {

    const R = 6371000; // Radio de la Tierra en metros

    const rad = grados => grados * Math.PI / 180;

    const dLat = rad(lat2 - lat1);
    const dLon = rad(lon2 - lon1);

    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(rad(lat1)) *
        Math.cos(rad(lat2)) *
        Math.sin(dLon / 2) ** 2;

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
};
// Determina si una coordenada está dentro de la geocerca
export const dentroGeocerca = (lat, lon, centroLat, centroLon, radio = 150) => {

    const distancia = calcularDistancia(
        Number(lat),
        Number(lon),
        Number(centroLat),
        Number(centroLon)
    );

    return distancia <= radio;
};

//-------------------------------------------------------------------

