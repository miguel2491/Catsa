import React,{useEffect, useState, useRef} from 'react'
import Swal from 'sweetalert2'
import 'leaflet/dist/leaflet.css'
import 'sweetalert2/dist/sweetalert2.min.css'
import Plantas from '../../base/parametros/Plantas'
import FechaI from '../../base/parametros/FechaInicio'
import {
  CContainer,
  CRow,
  CCol,
  CButton,
  CFormSelect,
} from '@coreui/react'
import {CIcon} from '@coreui/icons-react'
import { cilSearch } from '@coreui/icons';
import { getPLineaGPS, getPLineaGPSA, getPedidoGPS, getIdUnidad, getGPSUnidad, setPosGPS } from '../../../Utilidades/Funciones'
import DataTable from 'react-data-table-component';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap, Polyline } from 'react-leaflet'
import { format, startOfDay, isBefore, isSameDay, subMinutes, addHours } from 'date-fns';
import DirectionArrows from './../../../components/DirectionArrows'
import { CoordPlanta, calcularDistancia, dentroGeocerca } from '../../../Utilidades/Utils'
import { Icon } from 'leaflet'
import L from 'leaflet'
import centerSvg from "../../../assets/images/CatsaPos.svg";
import iOlla from "../../../assets/images/InicioRuta.png";
import fOlla from "../../../assets/images/Llegada.png";
import tOlla from "../../../assets/images/Transito.png";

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
const RPedido = () => {
    const [plantasSel , setPlantas] = useState('');
    const [unidad, setUnidad] = useState('');
    const [posicionesGPS, setPosicionesGPS] = useState({ida:[], regreso:[]});
    const [mapCenter, setMapCenter] = useState([19.023968543290614,-98.2954168461941])
    const [mapObra, setMapObra] = useState([0,0])
    const [mpPlanta, setMPlanta] = useState([0,0]);
    const [zoom, setZoom] = useState(12);
    //-----------------------------------------------------------------------------------
    const [nDevice, setDevices] = useState([]);
    const [nDeviceP, setDevicesP] = useState([]);
    const [dtPed, setDtPed] = useState([]);
    const [vFechaI, setFechaIni] = useState(null);
    const [vFechaF, setFechaFin] = useState(null);
    //-----------------------------------------------------------------------------------
    //-----------------------------------------------------------------------------------
    const centerIcon = L.icon({
        iconUrl: centerSvg,
        iconSize: [50, 50],
        iconAnchor: [25, 25],
    });
    const iconStart = L.icon({
        iconUrl: iOlla,
        iconSize: [80, 80],
        iconAnchor: [25, 25],
    });
    const iconEnd = L.icon({
        iconUrl: fOlla,
        iconSize: [80, 80],
        iconAnchor: [25, 25],
    });
    const iconTransito = L.icon({
        iconUrl: tOlla,
        iconSize: [80, 80],
        iconAnchor: [50, 50],
    });
    //-----------------------------------------------------------------------------------
    const [shDivP, setShDivP] = useState(false);
    const [shDivM, setShDivM] = useState(false);
    const opcionesFca = {
        year: 'numeric', // '2-digit' para el año en dos dígitos
        month: '2-digit',   // 'numeric', '2-digit', 'short', 'long', 'narrow'
        day: '2-digit'   // 'numeric', '2-digit'
    };
    function ChangeView({ center, zoom }) {
        const map = useMap();
        map.setView(center, zoom);
        return null;
    }
    const cFechaI = (fecha) => {
        setFechaIni(fecha.toLocaleDateString('en-US',opcionesFca));
    };
    //-----------------------------------------------------------------------------------
    useEffect(() => {
        
    },[]);
    //-----------------------------------------------------------------------------------
    const mCambio = (event) => {
        const pla = event.target.value; 
        setPlantas(pla);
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
        const auxFind = pla.slice(0,3)
        
        const uFiltradas = nDevice.filter(
            row => row.Planta === auxFind
        );
        setDevicesP(uFiltradas);
    };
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
            setDtPed([]);
            setShDivP(true)
            try {
                const auxFcaI = format(vFechaI, 'yyyy/MM/dd');
                const hoy = new Date();
                if (isSameDay(vFechaI, hoy)) {
                    // Es el día de hoy
                    const respuesta = await getPLineaGPS(plantasSel, auxFcaI);
                    setDtPed(respuesta)
                } else if (isBefore(startOfDay(vFechaI), startOfDay(hoy))) {
                    // Es una fecha anterior a hoy
                    console.log('La fecha es anterior, realizar otra acción');
                    const respuestaA = await getPLineaGPSA(plantasSel, auxFcaI);
                    console.log(respuestaA)
                    setDtPed(respuestaA)
                    setFechaFin(vFechaI)
                } else {
                    // Es una fecha posterior a hoy
                    console.log('La fecha es futura');
                }
                
                //console.log('🚩',respuesta)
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
    const colPed = [
            {
                name: 'ACCIONES',
                selector: row => row.IdPedido,
                width:"150px",
                cell: (row) => (
                    <div>
                        {Number(row.IdPedido) > 0 && (
                            <CButton
                                color="primary"
                                onClick={() => trazarRuta(row.IdPedido, row.TR, row.InicioCarga, row.FechaHoraPedido)}
                                size="sm"
                                className="me-2"
                                title="Ver Ruta"
                            >
                                {row.TR}
                                <CIcon icon={cilSearch} style={{ color: 'white' }} />
                            </CButton>
                        )}
                    </div>
                ),
            },
            {
                name: 'PEDIDO',
                selector: row =>{ 
                    let Planta = row.IdPedido;
                    if(Planta === null || Planta === undefined)
                    {
                        Planta = "-";
                    }
                    if(typeof Planta === 'object')
                    {
                        Planta = "-";
                    }
                    return Planta
                },
                width:"120px",
                sortable:true,
            },
            {
                name: 'OBRA',
                selector: row => {
                    const Producto = row.Obra
                    if (Producto === null || Producto === undefined) {
                        return "No disponible";
                    }
                    if (typeof Producto === 'object') {
                        return "-"; // O cualquier mensaje que prefieras
                    }
                    return Producto;
                },
                sortable:true,
                width:"200px",
            },
            {
                name: 'ENVIADOS',
                selector: row => {
                    const remision = row.Enviado
                    if (remision === null || remision === undefined) {
                        return "No disponible";
                    }
                    if (typeof remision === 'object') {
                        return "-"; // O cualquier mensaje que prefieras
                    }
                    return remision;
                },
                sortable: true,
                width: "150px",
            },
    ];
    const trazarRuta = async (idPedido, unidad, fInicio, fPedido) =>{
        Swal.fire({
            title: 'Cargando...',
            text: 'Estamos obteniendo la información...',
            didOpen: () => {
                Swal.showLoading();
            },
            allowOutsideClick: false
        });
        setShDivM(true)
        try{
            const res = await getPedidoGPS(idPedido);
            const objP = res.pedido;

            const coordenadasObra = objP.UTM
            ?.split(',')
            .map(v => Number(v.trim()));

            if (coordenadasObra?.length === 2) {
                coordenadasObra[1] = -Math.abs(coordenadasObra[1]);
            }

            if (
                !coordenadasObra ||
                coordenadasObra.length !== 2 ||
                !coordenadasObra.every(Number.isFinite)
            ) {
                throw new Error("Las coordenadas de la obra no son válidas.");
            }
            
            setMapObra(coordenadasObra);
            // Pasar las coordenadas directamente
            await getDRuta(
                unidad,
                fInicio,
                fPedido,
                coordenadasObra
            );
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
    const getDRuta = async (u, fI, fPedido, coordenadasObra) => {
        try {
            const rU = await getIdUnidad(u);

            if (!Array.isArray(rU) || rU.length === 0 || !rU[0].id) {
                throw new Error("No se encontró la unidad GPS.");
            }
            console.log(rU)
            const id = rU[0].deviceIdTraccar;//id
            const idD = rU[0].id;

            // Validar coordenadas antes de detectar el ciclo
            if (
                !Array.isArray(coordenadasObra) ||
                coordenadasObra.length !== 2 ||
                !coordenadasObra.every(Number.isFinite)
            ) {
                throw new Error("La ubicación de la obra no es válida.");
            }

            const fechaFinal = new Date();
            const fFinal = format(fechaFinal, "yyyy-MM-dd'T'HH:mm:ss");
            const auxFcaF = format(fechaFinal, 'yyyy/MM/dd');
            const [fcaF, hraF] = fFinal.split('T');
            const feFin = fcaF + " " + hraF;
            const [fca, hra] = fI.split('T');
            const fechaR = fca + " " + hra;
            const auxFcaI = format(fca, 'yyyy/MM/dd');            
            
            if (isSameDay(auxFcaI, hraF)) {
                // Es el día de hoy
                setFechaFin(feFin);
            } else if (isBefore(startOfDay(auxFcaI), startOfDay(hraF))) {
                // Es una fecha anterior a hoy
                setFechaFin(fechaR);
            } else {
                // Es una fecha posterior a hoy
                setFechaFin(fechaR);
            }
            const AuxfFinal = format(vFechaF, "yyyy-MM-dd'T'HH:mm:ss");
            const [fcaAux, hraAux] = AuxfFinal.split('T');
            const fechaRAux = fcaAux + "  23:59:59";
            const resUpd = await setPosGPS(id,auxFcaI,hra,fcaAux,hraF);
            if (resUpd.data) {
                console.log('⚙️',fechaR, fechaRAux)
                const respuesta = await getGPSUnidad(fechaR, fechaRAux, idD);
                console.log('🗺️',respuesta)
                const datos = Array.isArray(respuesta)
                    ? respuesta
                    : Array.isArray(respuesta?.data)
                        ? respuesta.data
                        : [];

                console.log("Posiciones recibidas:", datos.length);
                // console.log("Centro planta:", mapCenter);
                // console.log("Coordenadas obra:", coordenadasObra);

                if (datos.length === 0) {
                    Swal.close();
                    Swal.fire(
                        "Sin posiciones",
                        "No se encontraron posiciones GPS.",
                        "info"
                    );
                    return;
                }

                const resu = detectarCiclo(
                    datos,
                    mapCenter,
                    coordenadasObra,
                    fPedido
                );

                console.log("========== DIAGNÓSTICO GPS ==========");
                console.log("Total posiciones recibidas:", datos.length);
                console.log("Primera posición:", datos[0]);
                console.log("Última posición:", datos[datos.length - 1]);

                // console.log("Coordenadas planta:", mapCenter);
                // console.log("Coordenadas obra:", coordenadasObra);

                console.log("Resultado completo:", resu);
                console.log("Salida planta:", resu?.ciclo?.salidaPlanta);
                console.log("Llegada obra:", resu?.ciclo?.llegadaObra);
                console.log("Salida obra:", resu?.ciclo?.salidaObra);
                console.log("Regreso planta:", resu?.ciclo?.regresoPlanta);

                console.log("Ruta ida:", resu?.rutaIda?.length);
                console.log("Ruta regreso:", resu?.rutaRegreso?.length);
                console.log("Ciclo finalizado:", resu?.finalizado);

                console.log("====================================");
                
                const ruta = Array.isArray(resu?.ruta)
                    ? resu.ruta
                    : [];

                setPosicionesGPS({
                    ida: resu.rutaIda || [],
                    regreso: resu.rutaRegreso || []
                });

                Swal.close();

                if (
                    resu.rutaIda.length === 0 &&
                    resu.rutaRegreso.length === 0
                ) {
                    Swal.fire(
                        "Sin recorrido",
                        "No se encontró un ciclo GPS válido para este pedido.",
                        "info"
                    );
                    console.log(shDivM)
                }
            } else {
                Swal.close();
                Swal.fire("Aviso", "No se pudieron actualizar las posiciones GPS.", "info");
            }

        } catch (error) {
            console.error("Error consultando GPS:", error);
            Swal.close();

            Swal.fire(
                "Error",
                error.message || "No se pudo obtener la información GPS.",
                "error"
            );
        }
    };
    //************************** RUTA TRAZA *****************************************/
    const detectarCiclo = (posiciones, Aplanta, Aobra, fPedido) => {

        const planta = {
            lat: Number(Aplanta[0]),
            lon: Number(Aplanta[1])
        };

        const obra = {
            lat: Number(Aobra[0]),
            lon: Number(Aobra[1])
        };
        
        const gps = [...posiciones]
            .filter(p =>
                p.Latitud != null &&
                p.Longitud != null &&
                Number.isFinite(Number(p.Latitud)) &&
                Number.isFinite(Number(p.Longitud)) &&
                Number(p.Latitud) !== 0 &&
                Number(p.Longitud) !== 0 &&
                p.Valida !== false &&
                p.FechaGPS
            )
            .sort((a, b) =>
                new Date(a.FechaGPS) - new Date(b.FechaGPS)
            );

        const ciclo = {
            salidaPlanta: null,
            llegadaObra: null,
            salidaObra: null,
            regresoPlanta: null
        };

        let estado = "ESPERANDO_SALIDA";

        let indiceSalida = -1;
        let indiceLlegada = -1;
        let indiceSalidaObra = -1;
        let indiceRegreso = -1;

        let contadorPlanta = 0;
        
        for (let i = 0; i < gps.length; i++) {

            const p = gps[i];

            const enPlanta = dentroGeocerca(
                p.Latitud, p.Longitud,
                planta.lat, planta.lon, 150
            );

            const enObra = dentroGeocerca(
                p.Latitud, p.Longitud,
                obra.lat, obra.lon, 100
            );
            
            // 1. Detectar salida de planta
            if (estado === "ESPERANDO_SALIDA") {

                if (!enPlanta && !enObra) {

                    indiceSalida = Math.max(0, i - 1);

                    ciclo.salidaPlanta = gps[indiceSalida];

                    estado = "EN_RUTA_OBRA";
                }
            }

            // 2. Detectar llegada a obra
            else if (estado === "EN_RUTA_OBRA") {

                if (enObra) {

                    indiceLlegada = i;

                    ciclo.llegadaObra = p;

                    estado = "EN_OBRA";
                }
            }

            // 3. Detectar salida de obra
            else if (estado === "EN_OBRA") {

                if (!enObra) {

                    indiceSalidaObra = i;

                    ciclo.salidaObra = p;

                    estado = "REGRESANDO_PLANTA";
                }
            }

            // 4. Detectar regreso a planta
            else if (estado === "REGRESANDO_PLANTA") {

                if (enPlanta) {

                    contadorPlanta++;

                    if (contadorPlanta >= 2) {

                        indiceRegreso = i;

                        ciclo.regresoPlanta = p;

                        estado = "FINALIZADO";

                        break;
                    }

                } else {
                    contadorPlanta = 0;
                }
            }
        }

        // ====================================
        // RUTA DE IDA: completa o parcial
        // ====================================

        const rutaIda =
            indiceSalida >= 0
                ? gps.slice(
                    indiceSalida,
                    indiceLlegada >= 0
                        ? indiceLlegada + 1
                        : gps.length
                )
                : [];

        // ====================================
        // RUTA DE REGRESO: completa o parcial
        // ====================================

        const rutaRegreso =
            indiceSalidaObra >= 0
                ? gps.slice(
                    indiceSalidaObra,
                    indiceRegreso >= 0
                        ? indiceRegreso + 1
                        : gps.length
                )
                : [];

        return {
            ciclo,
            ruta: [...rutaIda, ...rutaRegreso],
            rutaIda,
            rutaRegreso,
            finalizado: estado === "FINALIZADO",
            estado
        };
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
    .map(p => ({
        ...p,
        Latitud: Number(p.Latitud),
        Longitud: Number(p.Longitud)
    }));
    const tMapa = async(utm) => {
        Swal.close();
        setShDivM(true);
        const coordenadas = utm.split(',').map(Number);

        if (
            coordenadas.length === 2 &&
            coordenadas.every(Number.isFinite)
        ) {
            const [lat, lon] = coordenadas;

            setMapObra(prev => [
                ...prev,
                {
                    Latitud: lat,
                    Longitud: lon
                }
            ]);
        }
        
    }
    //==============================================================
    //-----                  AGREGAR MARCADORES               ------
    //==============================================================
    const coordenadaValida = (p) =>
        Array.isArray(p) &&
        p.length >= 2 &&
        p[0] != null &&
        p[1] != null &&
        Number.isFinite(Number(p[0])) &&
        Number.isFinite(Number(p[1]));

    const rutaValida = Array.isArray(rutaGPS)
        ? rutaGPS.filter(p =>
            p &&
            p.Latitud != null &&
            p.Longitud != null &&
            Number.isFinite(Number(p.Latitud)) &&
            Number.isFinite(Number(p.Longitud))
        )
        : [];

    const tieneRuta = rutaValida.length >= 2;

    const tieneCentro = coordenadaValida(mapCenter);
    const tienePlanta = coordenadaValida(mpPlanta);
    const tieneObra = coordenadaValida(mapObra);
    
    const rutaIda = posicionesGPS.ida || [];
    const rutaRegreso = posicionesGPS.regreso || [];
    //==============================================================================================================
    const hUnidad = (e) => {
        const aux = e.target.value;
        const [deviceIdTraccar, id] = aux.split(',');
        setUnidad(aux);
    };
    const inicio = rutaGPS[0];
    const puntoLlegada = posicionesGPS.ida.length > 0
    ? posicionesGPS.ida[posicionesGPS.ida.length - 1]
    : null;
    //==============================================================================================================
  return (
    <>
      <CContainer fluid>
        <h1>Ruta por Pedido</h1>
        <CRow className='mt-4 mb-4'>
            <CCol xs={12} md={2}>
                <Plantas  
                    mCambio={mCambio}
                    plantasSel={plantasSel}
                />
            </CCol>
            <CCol xs={6} md={2} lg={2}>
                <FechaI 
                    vFechaI={vFechaI} 
                    cFechaI={cFechaI} 
                />
            </CCol>
            <CCol xs={12} md={2} style={{marginTop:'30px'}}>
                <CButton color='primary' onClick={btnBuscar}>
                    <CIcon icon={cilSearch} className="me-2" />
                    Buscar
                </CButton>
            </CCol>
        </CRow>            
        {shDivP && (
        <>
        <CRow>
            <CCol xs={12} md={12}>
                <DataTable
                    columns={colPed}
                    data={dtPed}
                    pagination
                    persistTableHead
                    subHeader
                />
            </CCol>
        </CRow>
        </>
        )}
        {shDivM && (
        <>
        <CRow>
            <CCol xs={12} md={12}>                
                <MapContainer
                    center={mapCenter}
                    zoom={zoom}
                    style={{
                        height: '800px',
                        width: '100%'
                    }}
                    id="map"
                    whenCreated={(map) => {
                        map.on('moveend', () => {
                            setMapCenter([map.getCenter().lat, map.getCenter().lng]);
                        });
                    }}
                >
                    <ChangeView
                        center={mapCenter}
                        zoom={zoom}
                    />

                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    {/* Centro del mapa */}
                    {tieneCentro && (
                        <Marker position={mapCenter} icon={centerIcon}>
                            <Popup>Planta</Popup>
                        </Marker>
                    )}

                    {/* Planta */}
                    {tienePlanta && (
                        <Circle
                            center={mpPlanta}
                            radius={100}
                            color="blue"
                            fillColor="blue"
                            fillOpacity={0.1}
                        />
                    )}

                    {/* Obra */}
                    {tieneObra && (
                        <Marker position={mapObra} icon={iconEnd}>
                            <Popup>Obra</Popup>
                        </Marker>
                    )}
                    {/* Obra */}
                    {tieneObra && (
                        <Circle
                            center={mapObra}
                            radius={100}
                            color="red"
                            fillColor="red"
                            fillOpacity={0.1}
                        />
                    )}

                    {/* Ruta de ida: Planta → Obra */}
                    {posicionesGPS.ida.length >= 2 && (
                        <>
                        <Polyline
                            positions={posicionesGPS.ida.map(p => [
                                Number(p.Latitud),
                                Number(p.Longitud)
                            ])}
                            pathOptions={{
                                color: "blue",
                                weight: 6,
                                opacity: 0.8
                            }}
                        />
                        <DirectionArrows
                            positions={posicionesGPS.ida.map(p => [
                                Number(p.Latitud),
                                Number(p.Longitud)
                            ])}
                        />
                        </>
                    )}

                    {/* Ruta de regreso: Obra → Planta */}
                    {posicionesGPS.regreso.length >= 2 && (
                        <>
                        <Polyline
                            positions={posicionesGPS.regreso.map(p => [
                                Number(p.Latitud),
                                Number(p.Longitud)
                            ])}
                            pathOptions={{
                                color: "red",
                                weight: 6,
                                opacity: 0.8
                            }}
                        />
                        <DirectionArrows
                            positions={posicionesGPS.regreso.map(p => [
                                Number(p.Latitud),
                                Number(p.Longitud)
                            ])}
                        />
                        </>
                    )}

                    {/* Última posición conocida */}
                    {(() => {
                        const rutaActual = posicionesGPS.regreso.length > 0
                            ? posicionesGPS.regreso
                            : posicionesGPS.ida;

                        const ultimaPosicion = rutaActual[rutaActual.length - 1];

                        if (!ultimaPosicion) return null;

                        return (
                            <Marker
                                position={[
                                    Number(ultimaPosicion.Latitud),
                                    Number(ultimaPosicion.Longitud)
                                ]}
                            >
                                <Popup>
                                    <strong>Última ubicación GPS</strong>
                                    <br />
                                    {new Date(
                                        ultimaPosicion.FechaGPS
                                    ).toLocaleString("es-MX")}
                                </Popup>
                            </Marker>
                        );
                    })()}

                    {/* Llegada a obra */}
                    {puntoLlegada && (
                        <Marker
                            position={[
                                Number(puntoLlegada.Latitud),
                                Number(puntoLlegada.Longitud)
                            ]}
                            icon={iconTransito}
                        >
                            <Popup>
                                <div style={{ minWidth: "180px" }}>
                                    <strong>🏁 Llegada a obra</strong>
                                    <hr />
                                    <div>
                                        <strong>Fecha:</strong>
                                        <br />
                                        {new Date(puntoLlegada.FechaGPS).toLocaleString("es-MX")}
                                    </div>
                                    <div>
                                        <strong>Coordenadas:</strong>
                                        <br />
                                        {puntoLlegada.Latitud}, {puntoLlegada.Longitud}
                                    </div>
                                </div>
                            </Popup>
                        </Marker>
                    )}
                </MapContainer>
            </CCol>
        </CRow>
        </>
        )}
      </CContainer>
    </>
  )
}

export default RPedido
