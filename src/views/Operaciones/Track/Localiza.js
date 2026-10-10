import React,{useEffect, useState, useRef} from 'react'
import Swal from 'sweetalert2'
import 'leaflet/dist/leaflet.css'
import 'sweetalert2/dist/sweetalert2.min.css'
import {
  CContainer,
  CRow,
  CCol,
  CButton,
  CFormSelect,
} from '@coreui/react'
import {CIcon} from '@coreui/icons-react'
import { cilSearch } from '@coreui/icons';
import { getGPSLocaliza, getDevicesGps } from '../../../Utilidades/Funciones'

import { MapContainer, TileLayer, Marker, Popup, Circle, useMap, Polyline } from 'react-leaflet'
import { format } from 'date-fns';
import { Icon } from 'leaflet'
import L from 'leaflet'
import centerSvg from "../../../assets/images/marker_catsa.svg";

import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});

const ap = [];
const Localiza = () => {
    
    const [posicionesGPS, setPosicionesGPS] = useState([]);
    //-----------------------------------------------------------------------------------
    const [mpPlanta, setMPlanta] = useState([0,0]);
    const [nDevice, setDevices] = useState([]);
    const [markerCotizacion, setCotizacion] = useState([{latitud:0,longitud:0,tipo:'',Asesor:'',Cliente:'',Obra:'', Cantidad:0}]);
    const [mapCenter, setMapCenter] = useState(null)
    const [zoom, setZoom] = useState(16);
    const [datos, setDatos] = useState(null)
    const [locMarkerCotizacion, setLocMarkCot] = useState({latitud:0,longitud:0})
    const [unidad, setUnidad] = useState('');
    const [shDiv, setShDiv] = useState(true);
    //-----------------------------------------------------------------------------------
    const centerIcon = L.icon({
        iconUrl: centerSvg,
        iconSize: [60, 60],
        iconAnchor: [30, 30],
        popupAnchor: [0, -75]
    });
    
    //-----------------------------------------------------------------------------------
    useEffect(() => {
        BuscarGPS();
    },);
    //-----------------------------------------------------------------------------------
    const BuscarGPS = async () =>{
        Swal.fire({
            title: 'Cargando...',
            text: 'Estamos obteniendo la información...',
            didOpen: () => {
                Swal.showLoading();
            },
            allowOutsideClick: false
        });

        try {
            const respuesta = await getDevicesGps();
            console.log("Respuesta completa API:", respuesta);
            // Admite un arreglo directo o una respuesta con propiedad data
            const gpss  = Array.isArray(respuesta)
                ? respuesta
                : Array.isArray(respuesta?.data)
                    ? respuesta.data
                    : [];

            console.log("Posiciones GPS:", gpss);
            setDevices(gpss);
            Swal.close();
        } catch (error) {
            console.error("Error consultando GPS:", error);
            Swal.close();
            Swal.fire(
                "Error",
                "No se pudo obtener la información GPS.",
                "error"
            );
        }
    };
    //******************************************************************************* */
    
    //******************************************************************************* */
    
    //******************************************************************************* */
    const btnBuscar = async () =>{
        Swal.fire({
            title: 'Cargando...',
            text: 'Estamos obteniendo la información...',
            didOpen: () => {
                Swal.showLoading();
            },
            allowOutsideClick: false
        });

        try {
            const respuesta = await getGPSLocaliza(unidad);
            console.log("Respuesta completa API:", respuesta);
            // Admite un arreglo directo o una respuesta con propiedad data
            const posiciones  = Array.isArray(respuesta)
                ? respuesta
                : Array.isArray(respuesta?.data)
                    ? respuesta.data
                    : [];

            console.log("Posiciones GPS:", posiciones);
            setDatos(posiciones);
            if (posiciones.length > 0) {
                const ultimaPosicion = posiciones[0];
                console.log(ultimaPosicion.Latitud);
                console.log(ultimaPosicion.Longitud);
                setMapCenter([
                    Number(ultimaPosicion.Latitud),
                    Number(ultimaPosicion.Longitud)
                ]);
            }
            Swal.close();
        } catch (error) {
            console.error("Error consultando GPS:", error);

            Swal.close();

            Swal.fire(
                "Error",
                "No se pudo obtener la información GPS.",
                "error"
            );
        }
    };
    
    //******************************************************************************* */
    const rutaGPS = (Array.isArray(posicionesGPS) ? posicionesGPS : [])
    .filter(p =>
        Number.isFinite(Number(p.Latitud)) &&
        Number.isFinite(Number(p.Longitud)) &&
        !(Number(p.Latitud) === 0 && Number(p.Longitud) === 0)
    )
    .sort(
        (a, b) =>
            new Date(a.FechaGPS).getTime() -
            new Date(b.FechaGPS).getTime()
    )
    .map(p => [
        Number(p.Latitud),
        Number(p.Longitud)
    ]);
    //******************************************************************************* */
    

    //******************************************************************************* */
    function ChangeView({ center, zoom }) {
        const map = useMap();

        map.setView(center, zoom);

        return null;
    }
    //==============================================================
    //-----                  AGREGAR MARCADORES               ------
    //==============================================================
    const handleDragEnd = (e) =>{
        const { lat, lng } = e.target.getLatLng();  // Obtener la nueva latitud y longitud
        setCotizacion(prevState => [
            { latitud: lat, longitud: lng, tipo:'Ubicación' }  // Actualizar el estado con el nuevo marcador
        ]);

        setLocMarkCot([{latitud:lat, longitud:lng}]);
        onMarkerPositionR([{latitud:lat, longitud:lng}])
    }
    const hUnidad = (e) => {
        setUnidad(e.target.value);
        console.log(nDevice)
    }
    //==============================================================================================================
  return (
    <>
      <CContainer fluid>
        <h1>Localizar</h1>
        <CRow>
            <CCol xs={12} md={3}>
                <label>Unidad</label>
                <CFormSelect size="lg" className="mb-3" aria-label="Olla" value={unidad} onChange={hUnidad}>
                    <option value="-">-</option>
                    <option value="2">TestOllaCatsa</option>
                </CFormSelect>
            </CCol>
            <CCol xs={12} md={2} style={{marginTop:'30px'}}>
                <CButton color='primary' onClick={btnBuscar}>
                    <CIcon icon={cilSearch} className="me-2" />
                    Localizar
                </CButton>
            </CCol>
        </CRow>
        {shDiv && (
        <>
            <CRow className='mt-4' style={{position:'sticky'}}>
                {mapCenter && (
                <MapContainer
                    center={mapCenter} // Centro de México como ejemplo
                    zoom={zoom}
                    style={{ height: '800px', width: '100%', position:'fixed !important' }}
                    id="map"
                    whenCreated={(map) =>{
                        map.on('moveend', () =>{
                        setMapCenter(map.getCenter());
                        });
                    }}
                    >
                    <ChangeView center={mapCenter} zoom={zoom} />
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">
                        OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    {datos.length > 0 && (
                    <Marker position={mapCenter} icon={centerIcon}>
                        <Popup>
                            <div style={{ minWidth: '200px' }}>
                                <h6>
                                    <strong>
                                        {datos[0].NombreOlla ?? 'Olla CATSA'}
                                    </strong>
                                </h6>

                                <hr />

                                <p>
                                    <strong># Dispositivo: </strong>
                                    {datos[0].DeviceId}
                                </p>

                                <p>
                                    <strong>Fecha GPS: </strong>
                                    {datos[0].FechaGPS}
                                </p>

                                <p>
                                    <strong>Velocidad: </strong>
                                    {datos[0].Velocidad} km/h
                                </p>

                                <p>
                                    <strong>Movimiento: </strong>
                                    <span
                                        title={datos[0].Movimiento ? "En movimiento" : "Detenido"}
                                        style={{
                                            display: "inline-block",
                                            width: "12px",
                                            height: "12px",
                                            borderRadius: "50%",
                                            backgroundColor: datos[0].Movimiento ? "#28a745" : "#dc3545"
                                        }}
                                    />
                                    {" "}
                                    {datos[0].Movimiento ? "En movimiento" : "Detenido"}
                                </p>

                                <p>
                                    <strong>Bateria: </strong>
                                    {datos[0].Bateria} %
                                </p>

                                <p>
                                    <strong>Latitud: </strong>
                                    {datos[0].Latitud}
                                </p>

                                <p>
                                    <strong>Longitud: </strong>
                                    {datos[0].Longitud}
                                </p>

                                <span className="badge bg-success">
                                    En movimiento
                                </span>
                            </div>
                        </Popup>
                    </Marker>
                    )}
                    <Circle
                        center={mpPlanta} // Usamos el centro actualizado
                        radius={100} // Radio de 1000 metros (ajustar según lo necesites)
                        color="blue"   // Color del borde
                        fillColor="blue" // Color de relleno
                        fillOpacity={0.1} // Opacidad del relleno
                    />
                </MapContainer>
                )}
            </CRow>
        </>
        )}
      </CContainer>
    </>
  )
}

export default Localiza
