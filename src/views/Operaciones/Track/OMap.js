import React,{useEffect, useState, useRef} from 'react'
import Cookies from 'universal-cookie';
import Swal from 'sweetalert2'
import 'leaflet/dist/leaflet.css'
import 'sweetalert2/dist/sweetalert2.min.css'
import {
  CContainer,
  CRow,
  CListGroup,
  CListGroupItem,
  CCol,
  CButton,
  CFormSelect,
} from '@coreui/react'
import {CIcon} from '@coreui/icons-react'
import { cilSearch } from '@coreui/icons';
import { getGPSLocaliza, getAllDevicesGps, updateLastOlla, EstatusOllas } from '../../../Utilidades/Funciones'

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

const OMap = () => {    
    const [posicionesGPS, setPosicionesGPS] = useState([]);
    const cookies = new Cookies();
    //-----------------------------------------------------------------------------------
    const [mpPlanta, setMPlanta] = useState([0,0]);
    const [nDevice, setDevices] = useState([]);
    const [mapCenter, setMapCenter] = useState([19.02375, -98.2954])
    const [zoom, setZoom] = useState(7);
    const [dOllas, setDOllas] = useState([])
    const [datos, setDatos] = useState([])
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
        getEstatusOllas();
    },[]);
    //******************************************************************************* */
    const getEstatusOllas = async() => {
        Swal.fire({
            title: 'Sincronizando...',
            text: 'Estamos obteniendo la información...',
            didOpen: () => {
                Swal.showLoading();
            },
            allowOutsideClick: false
        });
        try { 
            const respuesta = await EstatusOllas();
            // Admite un arreglo directo o una respuesta con propiedad data
            setLastOlla();
        } catch (error) {
            Swal.close();
            Swal.fire(
                "Error",
                "No se pudo obtener la información GPS.",
                "error"
            );
        }
        
    }
    const setLastOlla = async() =>{
        Swal.fire({
            title: 'Cargando...',
            text: 'Estamos obteniendo la información...',
            didOpen: () => {
                Swal.showLoading();
            },
            allowOutsideClick: false
        });
        try {
            const respuesta = await updateLastOlla();
            // Admite un arreglo directo o una respuesta con propiedad data
            BuscarGPS();
        } catch (error) {
            Swal.close();

            Swal.fire(
                "Error",
                "No se pudo obtener la información GPS.",
                "error"
            );
        }
    }
    //-----------------------------------------------------------------------------------
    const BuscarGPS = async () =>{
        try {
            const respuesta = await getAllDevicesGps();
            const plantasUsuario = cookies.get('plantas') || [];
            // Admite un arreglo directo o una respuesta con propiedad data
            const gpss = Array.isArray(respuesta)
                ? respuesta
                : Array.isArray(respuesta?.data)
                    ? respuesta.data
                    : [];

            // Obtener los primeros 3 caracteres de las plantas autorizadas
            const plantasPermitidas = plantasUsuario.map(p =>
                p.IdPlanta?.substring(0, 3).toUpperCase()
            );

            // Filtrar dispositivos GPS
            const gpsFiltrados = gpss.filter(gps =>
                plantasPermitidas.includes(gps.Planta?.substring(0, 3).toUpperCase())
            );
            console.log(plantasPermitidas)
            console.log(gpsFiltrados)

            setDatos(gpsFiltrados);
            setDevices(gpsFiltrados);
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
    const btnBuscar = async (id) =>{
        Swal.fire({
            title: 'Cargando...',
            text: 'Estamos obteniendo la información...',
            didOpen: () => {
                Swal.showLoading();
            },
            allowOutsideClick: false
        });

        try {
            const respuesta = await getGPSLocaliza(id);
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
    const h_map = (e) =>{
        console.log(e);
        const lat = Number(e.latitude);
        const lng = Number(e.longitude);

        if (
            !Number.isFinite(lat) ||
            !Number.isFinite(lng) ||
            lat === 0 ||
            lng === 0
        ) {
            Swal.fire(
                "Error",
                "Este dispositivo todavía no tiene una posición GPS válida.",
                "error"
            );
            return;
        }

        setMapCenter([lat, lng]);
        setZoom(16);
    }
    //==============================================================================================================
  return (
    <>
      <CContainer fluid>
        <h1>Ollas</h1>
        <CRow>
            <CCol xs={12} md={2}>
                <CListGroup>
                    {nDevice.map((device, index) =>(
                    <CListGroupItem as="a" key={`${index}`} onClick={() => h_map(device)} style={{cursor:'pointer'}}>
                        {device.nombre}({device.Planta})
                    </CListGroupItem>
                    ))}
                </CListGroup>
            </CCol>
            <CCol xs={12} md={9}>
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
                    {datos?.map((device) => {
                        const lat = Number(device.latitude);
                        const lng = Number(device.longitude);

                        if (
                            device.latitude == null ||
                            device.longitude == null ||
                            device.latitude === "" ||
                            device.longitude === "" ||
                            !Number.isFinite(lat) ||
                            !Number.isFinite(lng) ||
                            lat === 0 ||
                            lng === 0
                        ) {
                            return null;
                        }

                        return (
                            <Marker
                                key={device.deviceIdTraccar}
                                position={[lat, lng]}
                                icon={centerIcon}
                            >
                                <Popup>
                                    <strong>{device.nombre}</strong>
                                    <hr />
                                    <p>Dispositivo: {device.nombre}</p>
                                    <p>Última Fecha: {device.lastUpdate}</p>
                                    <p>Latitud: {lat}</p>
                                    <p>Longitud: {lng}</p>
                                </Popup>
                            </Marker>
                        );
                    })}
                    
                </MapContainer>
                )}
            </CCol>
        </CRow>
      </CContainer>
    </>
  )
}

export default OMap
