import React,{useEffect, useState, useRef} from 'react'
import Swal from 'sweetalert2'
import 'leaflet/dist/leaflet.css'
import 'sweetalert2/dist/sweetalert2.min.css'
import DataTable from 'react-data-table-component'
import {
  CContainer,
  CRow,
  CCol,
  CButton,
  CBadge,
  CFormSelect,
  CWidgetStatsF 
} from '@coreui/react'
import {CIcon} from '@coreui/icons-react'
import { cilBadge, cilCheck, cilEnvelopeLetter, cilSearch, cilSync, cilTrash, cilX, cilChartPie, cilResizeBoth } from '@coreui/icons';
import { getPedidosList, GetCotizaciones, getTruckPro } from '../../../Utilidades/Funciones'
import FechaI from '../../base/parametros/FechaInicio'
import FechaF from '../../base/parametros/FechaFinal'
import Plantas from '../../base/parametros/Plantas'
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet'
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
const PedidosMap = () => {
    //-----------------------------------------------------------------------------------
    const [markerPosition, setPosition] = useState([{latitud:0,longitud:0}]);
    const [mpPlanta, setMPlanta] = useState([0,0]);
    const [markerPedido, setPedido] = useState([{latitud:0,longitud:0,tipo:'',Asesor:'',Cliente:'',Obra:'', Cantidad:0}]);
    const [markerCotizacion, setCotizacion] = useState([{latitud:0,longitud:0,tipo:'',Asesor:'',Cliente:'',Obra:'', Cantidad:0}]);
    const [markerPC, setMarkerP] = useState([{latitud:0,longitud:0}]);
    const [mapCenter, setMapCenter] = useState([19.023968543290614,-98.2954168461941])
    const [zoom, setZoom] = useState(11);
    const [locMarkerPosition, setLocMarkPos] = useState({latitud:0,longitud:0})
    const [locMarkerCotizacion, setLocMarkCot] = useState({latitud:0,longitud:0})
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
    const [aPos, setAPos] = useState([]);
    const [aCot, setACot] = useState([]);
    const [plantasSel , setPlantas] = useState('');
    const [sTipo , setTipo] = useState('Pedidos');
    const [TxtTotales, setTxtTotales] = useState(0);
    const [TxtReales, setTxtReales] = useState(0);
    const [TxtMetros, setTxtMetros] = useState(0);
    const [TxtCancelados, setTxtCancelados] = useState(0);
    //******************************************************************************* */
    const handleInputChange = (e) => {
        setCotVenc(e.target.value); // Actualiza el estado con el nuevo valor del input
    };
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
                Swal.showLoading();  // Muestra la animación de carga
            }
        });
        const auxFcaI = format(vFechaI, 'yyyy/MM/dd');
        const auxFcaF = format(vFcaF, 'yyyy/MM/dd'); 
        setTxtTotales(0)
        setTxtReales(0)
        if(sTipo == 'Pedidos'){
            setPedido([]);
            setCotizacion([]);
            fPedidos(auxFcaI, auxFcaF);
        }else{
            setCotizacion([]);
            fCotizacion(auxFcaI, auxFcaF);
        }
    }
    //******************************************************************************* */
    const fPedidos = async (FI, FF) => {
    try {
        const data = await getTruckPro(FI, FF, plantasSel);

        if (!data) {
            Swal.close();
            Swal.fire("No se encontraron datos", "El número de cotización no es válido", "error");
            return;
        }

        Swal.close();

        const obj = data;

        setTxtTotales(obj.length);

        let totalM = 0;
        let totalC = 0;
        let cR = 0;

        const ap = [];
        const puntos = new Map();

        for (const item of obj) {

            const utm = item.UTM.split(",");

            if (utm.length < 2) continue;

            cR++;

            const cantidad = Number(item.Cantidad);

            totalM += cantidad;

            if (item.NoCancel != null) {
                totalC += cantidad;
            }

            ap.push({
                IdPedido: item.NoPedido,
                Obra: `${item.NoObra}-${item.Obra}`,
                Cliente: item.Cliente,
                Asesor: item.UsuarioCreo,
                Lat: utm[0],
                Lon: utm[1],
                Direccion: item.DireccionEntrega,
                Distancia: item.Distancia
            });

            const key = `${utm[0]},${utm[1]}`;

            if (!puntos.has(key)) {

                puntos.set(key, {
                    latitud: utm[0],
                    longitud: utm[1],
                    tipo: item.NoPedido.toString(),
                    Asesor: item.UsuarioCreo,
                    Cliente: item.Cliente,
                    Obra: `${item.NoObra}-${item.Obra}`,
                    Cantidad: cantidad,
                    Pedidos: 1, // <- contador
                    title: "Pedido",
                    Direccion: item.DireccionEntrega,
                    Distancia: item.Distancia
                });

            } else {

                const punto = puntos.get(key);

                punto.Cantidad += cantidad;
                punto.Pedidos++;

            }
        }

        totalM -= totalC;

        setTxtMetros(totalM);
        setTxtCancelados(totalC);
        setTxtReales(cR);
        setAPos(ap);

        // Solo un render
        setCotizacion([...puntos.values()]);

    } catch (error) {
        Swal.close();
        Swal.fire("Error", "Hubo un problema al obtener los datos", "error");
    }
};
    const fCotizacion = async(FI, FF)=>{
        try {
            const data = await GetCotizaciones(FI, FF, plantasSel);
            if (data) {
                Swal.close();
                var dCotizaciones = data;
                const obj = data.filter(
                    item => item.IdPlanta === plantasSel
                );
                console.log(obj)
                setTxtTotales(obj.length)
                var cR = 0;
                for(var x = 0; x < obj.length; x++)
                {
                    const lat = obj[x].LATITUDE;
                    const lon = obj[x].LONGITUDE;
                    if (
                        typeof lat === 'string' &&
                        typeof lon === 'string' &&
                        lat.trim() !== '' &&
                        lon.trim() !== ''
                    ) {
                        cR++;
                        const idc = obj[x].IdCotizacion.toString();
                        const asesor = obj[x].Creo;
                        const obra = obj[x].NoObra+'-'+obj[x].Obra;
                        const cliente = obj[x].NoCliente+'-'+obj[x].Cliente;
                        const cantidad = obj[x].M3.toString();
                        ap.push({
                            "IdCotizacion":idc,  
                            "Obra":obra,
                            "Cliente":cliente,
                            "Asesor":asesor,
                            "Lat":lat,
                            "Lon":lon,
                        });
                        console.log(lat,lon)
                        setCotizacion(prevState => [
                            ...prevState, 
                            { latitud: lat, longitud: lon, tipo:idc, Asesor:asesor, Cliente:cliente , Obra:obra, Cantidad:cantidad, title:'Cotización' } 
                        ]);
                    }
                }
                console.log(ap)
                setAPos(ap);
                setTxtReales(cR);
            } else {
                Swal.close();
                Swal.fire("No se encontraron datos", "El número de cotización no es válido", "error");
            }
        } catch (error) {
            Swal.close();
            Swal.fire("Error", "Hubo un problema al obtener los datos", "error");
        }
    }
    //******************************************************************************* */
    useEffect(() => {
        
    },);
    //******************************************************************************* */
    function ChangeView({ center, zoom }) {
        const map = useMap();

        map.setView(center, zoom);

        return null;
    }
    //--------------------------- Buscador --------------------------------------
    const [fText, setFText] = useState(''); 
    const [vBPlanta, setBPlanta] = useState('');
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
    const handleReset = () => {
        setCotizacion([{ latitud: 0, longitud: 0 }]); // Resetear a los valores iniciales
    };
    //==============================================================================================================
  return (
    <>
      <CContainer fluid>
        <h1>Pedidos Mapa</h1>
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
                <label>Tipo:</label>
                <div className='mt-2'>
                    <CFormSelect aria-label="Selecciona" id="cmbTipo" value={sTipo} onChange={mTipo}>
                        <option value="Pedidos" key="P">Pedidos</option>
                        <option value="Cotizaciones" key="C">Cotizaciones</option>
                    </CFormSelect>
                </div>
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
                style={{ height: '500px', width: '100%', position:'fixed !important' }}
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
                    radius={30000} // Radio de 1000 metros (ajustar según lo necesites)
                    color="blue"   // Color del borde
                    fillColor="blue" // Color de relleno
                    fillOpacity={0.1} // Opacidad del relleno
                />
                {markerCotizacion.map((point, index) => (
                    <Marker key={index} position={[point.latitud, point.longitud]} draggable={true} eventHandlers={{dragend:handleDragEnd,}}>
                        <Popup>
                            <b>({point.title}){point.tipo}</b><br />
                            Asesor:👩‍💻<b>{point.Asesor}</b><br />
                            Obra:🪏<b>{point.Obra}</b><br />
                            Cliente:👷‍♂️<b>{point.Cliente}</b><br />
                            Cantidad:📢<b>{point.Cantidad}</b><br />
                            Pedidos: 🚛<b>{point.Pedidos}</b><br />
                            Dirección:🌎{point.Direccion}<br />
                            Distancia:🛫{point.Distancia}
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </CRow>
        <CRow>
            <CCol xs={4}>
            <CWidgetStatsF
                className="mb-3"
                color="primary"
                icon={<CIcon icon={cilChartPie} height={24} />}
                title="Total Pedidos"
                value={TxtReales}
            />
            </CCol>
            <CCol xs={4}>
            <CWidgetStatsF
                className="mb-3"
                color="warning"
                icon={<CIcon icon={cilChartPie} height={24} />}
                title="Cancelados"
                value={TxtCancelados}
            />
            </CCol>
            <CCol xs={4}>
            <CWidgetStatsF
                className="mb-3"
                color="warning"
                icon={<CIcon icon={cilResizeBoth} height={24} />}
                title="Metros Totales"
                value={TxtMetros}
            />
            </CCol>
        </CRow>
        </>
        )}
      </CContainer>
    </>
  )
}

export default PedidosMap
