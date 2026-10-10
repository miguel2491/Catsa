import React,{useEffect, useState, useRef} from 'react'
import Swal from 'sweetalert2'
import 'leaflet/dist/leaflet.css'
import 'sweetalert2/dist/sweetalert2.min.css'
import {
  CContainer,
  CRow,
  CCol,
  CButton,
  CFormSelect 
} from '@coreui/react'
import {CIcon} from '@coreui/icons-react'
import { cilSearch } from '@coreui/icons';
import { getGPSUnidad } from '../../../Utilidades/Funciones'
import FechaI from '../../base/parametros/FechaInicio'
import FechaF from '../../base/parametros/FechaFinal'
import Plantas from '../../base/parametros/Plantas'
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap, Polyline } from 'react-leaflet'
import { format } from 'date-fns';
import BuscadorDT from '../../base/parametros/BuscadorDT'
import { Icon } from 'leaflet'
import L from 'leaflet'
import centerSvg from "../../../assets/images/CatsaPos.svg";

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
const Rep = () => {
    
    const [posicionesGPS, setPosicionesGPS] = useState([]);
    //-----------------------------------------------------------------------------------
    const [markerPosition, setPosition] = useState([{latitud:0,longitud:0}]);
    const [mpPlanta, setMPlanta] = useState([0,0]);
    const [markerPedido, setPedido] = useState([{latitud:0,longitud:0,tipo:'',Asesor:'',Cliente:'',Obra:'', Cantidad:0}]);
    const [markerCotizacion, setCotizacion] = useState([{latitud:0,longitud:0,tipo:'',Asesor:'',Cliente:'',Obra:'', Cantidad:0}]);
    const [markerPC, setMarkerP] = useState([{latitud:0,longitud:0}]);
    const [mapCenter, setMapCenter] = useState([19.023968543290614,-98.2954168461941])
    const [zoom, setZoom] = useState(12);
    const [locMarkerPosition, setLocMarkPos] = useState({latitud:0,longitud:0})
    const [locMarkerCotizacion, setLocMarkCot] = useState({latitud:0,longitud:0})
    const [unidad, setUnidad] = useState('');
    //-----------------------------------------------------------------------------------
    const centerIcon = L.icon({
        iconUrl: centerSvg,
        iconSize: [50, 50],
        iconAnchor: [25, 25],
    });
    
    //-----------------------------------------------------------------------------------
    const cFechaI = (fecha) => {
        setFechaIni(fecha.toLocaleDateString('en-US',opcionesFca));
    };
    const mFcaF = (fcaF) => {
        setFechaFin(fcaF.toLocaleDateString('en-US',opcionesFca));
    };
    const mCambio = (event) => {
        const pla = event.target.value; 
        setPlantas(pla);
        console.log(pla);
        if(pla=='GDL1'){
            setMapCenter([20.6256,-103.2873667]);
            setMPlanta([20.6256, -103.2873667]);
        }else if(pla=='MEX1'){
            setMapCenter([19.31116667,-98.90875]);
            setMPlanta([19.31116667, -98.90875]);
        }else if(pla=='PUE1'){
            setMapCenter([19.02375,-98.2954]);
            setMPlanta([19.02375, -98.2954]);
        }else if(pla=='TLX1'){
            setMapCenter([19.36148333,-98.1896]);
            setMPlanta([19.36148333, -98.1896]);
        }
    };
    const mTipo = (event) => {
        const tipo = event.target.value; 
        setTipo(tipo);
    };
    //-----------------------------------------------------------------------------------
    const [vFechaI, setFechaIni] = useState(null);
    const [vFcaF, setFechaFin] = useState(null);
    const [plantasSel , setPlantas] = useState('');
    const [sTipo , setTipo] = useState('Pedidos');
    //******************************************************************************* */
    
    //******************************************************************************* */
    const [shDiv, setShDiv] = useState(true);
    const opcionesFca = {
        year: 'numeric', // '2-digit' para el año en dos dígitos
        month: '2-digit',   // 'numeric', '2-digit', 'short', 'long', 'narrow'
        day: '2-digit'   // 'numeric', '2-digit'
    };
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
            const auxFcaI = format(vFechaI, 'yyyy/MM/dd');
            const auxFcaF = format(vFcaF, 'yyyy/MM/dd');

            const respuesta = await getGPSUnidad(
                auxFcaI,
                auxFcaF,
                unidad
            );

            console.log("Respuesta completa API:", respuesta);

            // Admite un arreglo directo o una respuesta con propiedad data
            const datos = Array.isArray(respuesta)
                ? respuesta
                : Array.isArray(respuesta?.data)
                    ? respuesta.data
                    : [];

            console.log("Posiciones GPS:", datos);

            setPosicionesGPS(datos);

            Swal.close();

            if (datos.length === 0) {
                Swal.fire(
                    "Sin posiciones",
                    "No se encontraron posiciones GPS para los filtros seleccionados.",
                    "info"
                );
            }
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
    useEffect(() => {
        
    },);
    //******************************************************************************* */
    function ChangeView({ center, zoom }) {
        const map = useMap();

        map.setView(center, zoom);

        return null;
    }
    //==============================================================
    //-----                  AGREGAR MARCADORES               ------
    //==============================================================
    const hUnidad = (e) => {
        setUnidad(e.target.value);
    }
    //==============================================================================================================
  return (
    <>
      <CContainer fluid>
        <h1>Rutas Mapa</h1>
        <CRow>
            <CCol xs={12} md={2}>
                <FechaI 
                    vFechaI={vFechaI} 
                    cFechaI={cFechaI} 
                />
            </CCol>
            <CCol xs={12} md={2}>
                <FechaF 
                    vFcaF={vFcaF} 
                    mFcaF={mFcaF}
                />
            </CCol>
            <CCol xs={12} md={3}>
                <Plantas  
                    mCambio={mCambio}
                    plantasSel={plantasSel}
                />
            </CCol>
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
                    Buscar
                </CButton>
            </CCol>
        </CRow>
        {shDiv && (
        <>
            <CRow className='mt-4' style={{position:'sticky'}}>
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
                    <Marker position={mapCenter} icon={centerIcon}>
                        <Popup>Centro</Popup>
                    </Marker>
                    <Circle
                        center={mpPlanta} // Usamos el centro actualizado
                        radius={100} // Radio de 1000 metros (ajustar según lo necesites)
                        color="blue"   // Color del borde
                        fillColor="blue" // Color de relleno
                        fillOpacity={0.1} // Opacidad del relleno
                    />
                    {rutaGPS.length >= 2 && (
                        <Polyline
                            positions={rutaGPS}
                            pathOptions={{
                                color: "blue",
                                weight: 8,
                                opacity: 2.8
                            }}
                        />
                    )}
                </MapContainer>
            </CRow>
        </>
        )}
      </CContainer>
    </>
  )
}

export default Rep
