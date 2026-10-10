import React, {useEffect, useState, useRef} from 'react'
import '../../../estilos.css';
import Swal from "sweetalert2";
import FechaI from '../../base/parametros/FechaInicio';
import FechaF from '../../base/parametros/FechaFinal';
import 'leaflet/dist/leaflet.css'
import "sweetalert2/dist/sweetalert2.min.css";
import DataTable from 'react-data-table-component';
import "react-datepicker/dist/react-datepicker.css";
import "./Stylepedidos.css";
import 'rc-time-picker/assets/index.css';
import { useNavigate } from "react-router-dom";
import { getPedidosF, getDisenosF, getRemisionF, convertArrayOfObjectsToCSV, fNumber } from '../../../Utilidades/Funciones';
import {
  CButton,
  CContainer,
  CRow,
  CCol,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CFormInput,
  CFormTextarea,
  CTable, CTableHead, CTableRow, CTableHeaderCell,CTableBody,CTableDataCell,
  CTab, CTabContent, CTabList, CTabPanel, CTabs,
  CFormCheck,
  CBadge
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilBackspace,
  cilCut,
  cilCloudDownload,
  cilCloudUpload,
  cilCopy,
  cilFile,
  cilImage,
  cilLevelDown,
  cilLocationPin,
  cilPlus,
  cilSearch,
  cilSmilePlus,
  cilTrash,
  cilSave,
  cilBuilding,
  cilPlaylistAdd,
  cilBadge,
  cilLan,
  cil3d, 
  cilAccountLogout,
  cilBullhorn
} from '@coreui/icons'
import { VerticalTimeline, VerticalTimelineElement }  from 'react-vertical-timeline-component';
import 'react-vertical-timeline-component/style.min.css';
import { getStyle } from '@coreui/utils'
import { CChart } from '@coreui/react-chartjs'

import BuscadorDT from '../../base/parametros/BuscadorDT'
import Plantas from '../../base/parametros/Plantas'
import { Rol } from '../../../Utilidades/Roles'
import { format } from 'date-fns';

const PFinales = () => {    
    const navigate = useNavigate();
    const [plantasSel , setPlantas] = useState('');
    const [vFechaI, setFechaIni] = useState(new Date());
    const [vFechaF, setFechaFin] = useState(new Date());
    //--------------- TABLES --------------------------------
    const [pedidosF, setPedidosF] = useState([]);
    const [ventasF, setVentasF] = useState([]);
    const [ticketF, setTicketF] = useState([]);

    const [disenosF, setDisenosF] = useState([]);
    const [almacenF, setAlmacenF] = useState([]);
    //------------------- 
    const [dtPedidosF, setDtPedidosF] = useState([]);
    const [dtTickets, setDtTicket] = useState([]);
    const [dtVentas, setDtVentas] = useState([]);
    //--------------- MODALS ---------------------------------
    const [mVentas, setMVentas] = useState(false);
    const [mTicket, setMTicket] = useState(false);
    const [mInventario, setMInventarios] = useState(false);
    const [mHis, setMHis] = useState(false);
    //------------------Shows---------------------------------
    const [shDiv, setShDiv] = useState(false);
    const [shDivV, setShDivV] = useState(false);
    const [shDivI, setShDivI] = useState(false);
    //--------------------------- GRÁFICAS --------------------------------------
    const chartRef = useRef(null);
    const [chartDataD, setChartDataD] = useState({
        labels: [],
        datasets: [
          {
            label: 'Pedidos',
            data: [],
            backgroundColor: ['#FF6384', '#4BC0C0', '#FFCE56', '#E7E9ED', '#36A2EB'],
          },
        ],
    });
    const [chartDataDA, setChartDataDA] = useState({
        labels: [],
        datasets: [
          {
            label: 'Pedidos CB',
            data: [],
            backgroundColor: ['#FF6384', '#4BC0C0', '#FFCE56', '#E7E9ED', '#36A2EB'],
          },
        ],
    });
    //--------------------------- Buscador --------------------------------------
    const [fText, setFText] = useState(''); 
    const [vBPlanta, setBPlanta] = useState('');
    // ROLES
    const userIsAdmin = Rol('Admin');
    useEffect(()=>{    
        if(plantasSel.length > 0)
        {
            btnBuscar();
        }
        const handleColorSchemeChange = () => {
        const chartInstance = chartRef.current
        if (chartInstance) {
            const { options } = chartInstance

            if (options.plugins?.legend?.labels) {
            options.plugins.legend.labels.color = getStyle('--cui-body-color')
            }

            if (options.scales?.x) {
            if (options.scales.x.grid) {
                options.scales.x.grid.color = getStyle('--cui-border-color-translucent')
            }
            if (options.scales.x.ticks) {
                options.scales.x.ticks.color = getStyle('--cui-body-color')
            }
            }

            if (options.scales?.y) {
            if (options.scales.y.grid) {
                options.scales.y.grid.color = getStyle('--cui-border-color-translucent')
            }
            if (options.scales.y.ticks) {
                options.scales.y.ticks.color = getStyle('--cui-body-color')
            }
            }

            chartInstance.update()
        }
        }

        document.documentElement.addEventListener('ColorSchemeChange', handleColorSchemeChange)

        return () => {
        document.documentElement.removeEventListener('ColorSchemeChange', handleColorSchemeChange)
        }
    },[]);
    //-----------------------------------------------------------------------------------
    const mCambio = (event) => {
        const pla = event.target.value; 
        setPlantas(pla);
    };
    const cFechaI = (fecha) => {
        setFechaIni(fecha.toLocaleDateString('en-US',opcionesFca));
    };
    const mFcaF = (fcaF) => {
        setFechaFin(fcaF.toLocaleDateString('en-US',opcionesFca));
    };
    const opcionesFca = {
        year: 'numeric', // '2-digit' para el año en dos dígitos
        month: '2-digit',   // 'numeric', '2-digit', 'short', 'long', 'narrow'
        day: '2-digit'   // 'numeric', '2-digit'
    };    
    //---------------------------- BOTONS --------------------------------------------
    const btnBuscar = async() =>{
        setShDiv(false);
        Swal.fire({
          title: 'Cargando...',
          text: 'Estamos obteniendo la información...',
          didOpen: () => {
              Swal.showLoading();  // Muestra la animación de carga
          }
        });
        try {
            const auxFcaI = format(vFechaI, 'yyyy/MM/dd');
            const auxFcaF = format(vFechaF, 'yyyy/MM/dd');
            const datos = await getPedidosF(auxFcaI, auxFcaF);
            Swal.close(); 
            if(datos)
            {
                const tPedidosF = datos.pedidos.filter(
                    item => item.Planta === plantasSel
                ).sort((a, b) => new Date(b.FechaHoraPedido) - new Date(a.FechaHoraPedido));
                const tPedidosT = datos.tickets.filter(
                    item => item.Planta === plantasSel
                ).sort((a, b) => b.NoRemision - a.NoRemision)
                setShDiv(true)
                setPedidosF(tPedidosF);
                setVentasF(datos.facturados);
                setTicketF(tPedidosT);
            }
        } catch (error) {
            Swal.close();
            Swal.fire("Error", "No se pudo obtener la información", "error");
        }    
    };
    // ============================= MODALS =============================================
    const mPedidoFinal = async(producto) =>{
        setMDisenos(true);
        Swal.fire({
          title: 'Cargando...',
          text: 'Estamos obteniendo la información...',
          didOpen: () => {
              Swal.showLoading();  // Muestra la animación de carga
          }
        });
        try {
            const disenosFinal = await getDisenosF(plantasSel, producto);
            setDisenosF(disenosFinal);
            Swal.close();
        }
        catch (error) {
            Swal.close();
            Swal.fire("Error", "No se pudo obtener la información", "error");
        } 
    }
    //--------------------------- COLS -----------------------------------------------
    const colPedidoFin = [
        {
            name: 'Acciones',
            selector: row => row.id,
            width:"220px",
            cell: (row) => (
                <div>
                    <CRow>
                    <CCol xs={3} md={3} lg={3}>
                        <CButton
                            color="primary"
                            onClick={() => ventasRep(row.IdPedido)}
                            size="sm"
                            className="me-2"
                            title="VENTAS"
                        >
                            <CIcon icon={cilBadge} style={{'color':'white'}} />
                        </CButton>
                    </CCol>
                    <CCol xs={3} md={3} lg={3}>
                        <CButton
                            color="info"
                            onClick={() => ticketRep(row.IdPedido)}
                            size="sm"
                            className="me-2"
                            title="TICKET"
                        >
                            <CIcon icon={cilBullhorn} style={{'color':'white'}} />
                        </CButton>
                    </CCol>
                    <CCol xs={3} md={3} lg={3}>
                        <CButton
                            color="warning"
                            onClick={() => invRep(row.Producto, row.IdPedido)}
                            size="sm"
                            className="me-2"
                            title="INVENTARIO"
                        >
                            <CIcon icon={cilBuilding} style={{'color':'white'}} />
                        </CButton>
                    </CCol>
                    <CCol xs={3} md={3} lg={3}>
                        <CButton
                            color="success"
                            onClick={() => hisPed(row.IdPedido)}
                            size="sm"
                            className="me-2"
                            title="Historial"
                        >
                            <CIcon icon={cilLan} style={{'color':'white'}} />
                        </CButton>
                    </CCol>
                    </CRow>
                </div>
            ),
        },
        {
            name: 'No. PEDIDO',
            selector: row =>{ 
                let Pedido = row.IdPedido;
                if(Pedido === null || Pedido === undefined)
                {
                    Pedido = "-";
                }
                if(typeof Pedido === 'object')
                {
                    Pedido = "-";
                }
                return <CBadge color="secondary">{Pedido}</CBadge>
            },
            width:"120px",
            sortable:true,
        },
        {
            name: 'PLANTA',
            selector: row => row.PlantaEnvio,
            sortable:true,
            width:"120px",
        },
        {
            name: 'PRODUCTO',
            selector: row => {
                const Producto = row.Producto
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
            name: 'M3',
            selector: row => {
                const cantidad = row.CantidadM3
                if (cantidad === null || cantidad === undefined) {
                return "No disponible";
                }
                if (typeof cantidad === 'object') {
                return "-"; // O cualquier mensaje que prefieras
                }
                return cantidad;
            },
            sortable:true,
            width:"80px",
        },
        {
            name: 'BOMBA',
            selector: row => {
                const bomba = row.CodBomba
                if (bomba === null || bomba === undefined) {
                return "No disponible";
                }
                if (typeof bomba === 'object') {
                return "-"; // O cualquier mensaje que prefieras
                }
                return bomba;
            },
            sortable:true,
            width:"200px",
        },
        {
            name: 'FECHA ENTREGA',
            selector: row => {
                const fecha = row.FechaHoraPedido;
                if (fecha === null || fecha === undefined) {
                return "No disponible";
                }
                if (typeof fecha === 'object') {
                return "Sin Fecha"; // O cualquier mensaje que prefieras
                }
                const [fecha_, hora_] = fecha.split("T");
                return fecha_;
            },
            sortable:true,
            width:"180px",
        },
        {
            name: 'PRECIO PRODUCTO',
            selector: row => {
                const PrecioProducto = row.PrecioProducto
                if (PrecioProducto === null || PrecioProducto === undefined) {
                return 0;
                }
                if (typeof PrecioProducto === 'object') {
                return 0; // O cualquier mensaje que prefieras
                }
                return "$ "+fNumber(PrecioProducto);
            },
            sortable:true,
            width:"150px",
        },
        {
            name: 'PRECIO BOMBEO',
            selector: row => {
                const precioB = row.PrecioBomba
                if (precioB === null || precioB === undefined) {
                return 0;
                }
                if (typeof precioB === 'object') {
                return 0; // O cualquier mensaje que prefieras
                }
                return "$ "+fNumber(precioB);
            },
            sortable:true,
            width:"150px",
        },
        {
            name: 'PRECIO EXTRA',
            selector: row => {
                const pExtra = row.PrecioExtra
                if (pExtra === null || pExtra === undefined) {
                return 0;
                }
                if (typeof pExtra === 'object') {
                return 0; // O cualquier mensaje que prefieras
                }
                return "$ "+fNumber(pExtra);
            },
            sortable:true,
            width:"150px",
        },
        {
            name: 'IMPORTE TOTAL A PAGAR',
            selector: row => {
                const itotal = row.Total
                if (itotal === null || itotal === undefined) {
                return 0;
                }
                if (typeof itotal === 'object') {
                return 0; // O cualquier mensaje que prefieras
                }
                return "$ "+fNumber(itotal);
            },
            sortable:true,
            width:"180px",
        },
        {
            name: 'FORMA PAGO',
            selector: row => {
                const fPago = row.Pago
                if (fPago === null || fPago === undefined) {
                return "No disponible";
                }
                if (typeof fPago === 'object') {
                return "-"; // O cualquier mensaje que prefieras
                }
                return fPago;
            },
            sortable:true,
            width:"150px",
        },
        {
            name: 'OBSERVACIONES',
            selector: row => {
                const observaciones = row.Observaciones ?? "No disponible";

                return (
                <textarea
                    style={{ width: "100%", resize: "vertical" }}
                    value={observaciones}
                    onChange={e => handleObservacionesChange(row.IdPedido, e.target.value)}
                />
                );
            },
            sortable:true,
            width:"400px",
        },
        {
            name: 'CREO',
            selector: row => {
                const creo = row.UsuarioCreo
                if (creo === null || creo === undefined) {
                return "No disponible";
                }
                if (typeof creo === 'object') {
                return "-"; // O cualquier mensaje que prefieras
                }
                return creo;
            },
            sortable:true,
            width:"120px",
        },
        {
            name: 'ACTUALIZO',
            selector: row => {
                const autorizo = row.UsuarioActualizo
                if (autorizo === null || autorizo === undefined) {
                return "No disponible";
                }
                if (typeof autorizo === 'object') {
                return "-"; // O cualquier mensaje que prefieras
                }
                return autorizo;
            },
            sortable:true,
            width:"150px",
        },
    ];
    const colVentas = [
        {
            name: 'No. PEDIDO',
            selector: row =>{ 
                let Pedido = row.PedidoPrograma;
                if(Pedido === null || Pedido === undefined)
                {
                    Pedido = "-";
                }
                if(typeof Pedido === 'object')
                {
                    Pedido = "-";
                }
                return <CBadge color="primary">{Pedido}</CBadge>
            },
            width:"120px",
            sortable:true,
        },
        {
            name: 'CLIENTE',
            selector: row => row.NomCliente,
            sortable:true,
            width:"300px",
        },
        {
            name: '# REMISIÓN',
            selector: row =>{ 
                let Pedido = row.PedidoCB;
                if(Pedido === null || Pedido === undefined)
                {
                    Pedido = "-";
                }
                if(typeof Pedido === 'object')
                {
                    Pedido = "-";
                }
                return <CBadge color="secondary">{Pedido}</CBadge>
            },
            width:"120px",
            sortable:true,
        },
        {
            name: 'PRODUCTO',
            selector: row =>{ 
                let Pedido = row.Producto;
                if(Pedido === null || Pedido === undefined)
                {
                    Pedido = "-";
                }
                if(typeof Pedido === 'object')
                {
                    Pedido = "-";
                }
                return <CBadge color="secondary">{Pedido}</CBadge>
            },
            width:"120px",
            sortable:true,
        },
        {
            name: 'CANTIDAD',
            selector: row =>{ 
                let Pedido = row.Cantidad;
                if(Pedido === null || Pedido === undefined)
                {
                    Pedido = "-";
                }
                if(typeof Pedido === 'object')
                {
                    Pedido = "-";
                }
                return Pedido
            },
            width:"120px",
            sortable:true,
        },
        {
            name: 'COSTO MP',
            selector: row =>{ 
                let Pedido = row.CostoMP;
                if(Pedido === null || Pedido === undefined)
                {
                    Pedido = "-";
                }
                if(typeof Pedido === 'object')
                {
                    Pedido = "-";
                }
                return <CBadge color="secondary">{Pedido}</CBadge>
            },
            width:"120px",
            sortable:true,
        },
        {
            name: 'IMPORTE',
            selector: row =>{ 
                let Pedido = row.Importe;
                if(Pedido === null || Pedido === undefined)
                {
                    Pedido = "-";
                }
                if(typeof Pedido === 'object')
                {
                    Pedido = "-";
                }
                return <CBadge color="secondary">{Pedido}</CBadge>
            },
            width:"120px",
            sortable:true,
        },
        {
            name: 'PRECIO COTIZADO',
            selector: row =>{ 
                let Pedido = row.PrecioCotizado;
                if(Pedido === null || Pedido === undefined)
                {
                    Pedido = "-";
                }
                if(typeof Pedido === 'object')
                {
                    Pedido = "-";
                }
                return <CBadge color="secondary">{Pedido}</CBadge>
            },
            width:"120px",
            sortable:true,
        },
        {
            name: 'TIPO DOC',
            selector: row =>{ 
                let Pedido = row.TipoDoc;
                if(Pedido === null || Pedido === undefined)
                {
                    Pedido = "-";
                }
                if(typeof Pedido === 'object')
                {
                    Pedido = "-";
                }
                return <CBadge color="secondary">{Pedido}</CBadge>
            },
            width:"120px",
            sortable:true,
        },
    ];
    const colTickets = [
        {
            name: 'No. PEDIDO',
            selector: row =>{ 
                let Pedido = row.Col8;
                if(Pedido === null || Pedido === undefined)
                {
                    Pedido = "-";
                }
                if(typeof Pedido === 'object')
                {
                    Pedido = "-";
                }
                return <CBadge color="primary">{Pedido}</CBadge>
            },
            width:"120px",
            sortable:true,
        },
        {
            name: '# REMISIÓN',
            selector: row =>{ 
                let Pedido = row.NoRemision;
                if(Pedido === null || Pedido === undefined)
                {
                    Pedido = "-";
                }
                if(typeof Pedido === 'object')
                {
                    Pedido = "-";
                }
                return <CBadge color="secondary">{Pedido}</CBadge>
            },
            width:"120px",
            sortable:true,
        },
        {
            name: 'PRODUCTO',
            selector: row =>{ 
                let Pedido = row.Producto;
                if(Pedido === null || Pedido === undefined)
                {
                    Pedido = "-";
                }
                if(typeof Pedido === 'object')
                {
                    Pedido = "-";
                }
                return <CBadge color="secondary">{Pedido}</CBadge>
            },
            width:"120px",
            sortable:true,
        },
        {
            name: 'CANTIDAD',
            selector: row =>{ 
                let Pedido = row.Cantidad;
                if(Pedido === null || Pedido === undefined)
                {
                    Pedido = "-";
                }
                if(typeof Pedido === 'object')
                {
                    Pedido = "-";
                }
                return Pedido
            },
            width:"120px",
            sortable:true,
        },
        {
            name: 'PRECIO',
            selector: row =>{ 
                let Pedido = row.Precio;
                if(Pedido === null || Pedido === undefined)
                {
                    Pedido = "-";
                }
                if(typeof Pedido === 'object')
                {
                    Pedido = "-";
                }
                return <CBadge color="secondary">{Pedido}</CBadge>
            },
            width:"120px",
            sortable:true,
        },
        {
            name: 'TR',
            selector: row =>{ 
                let Pedido = row.TR;
                if(Pedido === null || Pedido === undefined)
                {
                    Pedido = "-";
                }
                if(typeof Pedido === 'object')
                {
                    Pedido = "-";
                }
                return <CBadge color="secondary">{Pedido}</CBadge>
            },
            width:"120px",
            sortable:true,
        },
    ];
    //--------------------------- FUNCTION ACCIONES -----------------------------------------------
    const ventasRep = async(idPed) =>{
        setMVentas(true);
        const tPedidosV = ventasF.filter(
            item => item.PedidoPrograma === idPed.toString()
        );
        setDtVentas(tPedidosV);
    };
    const ticketRep = async(idPed) =>{
        setMTicket(true);
        const tPedidosT = ticketF.filter(
            item => item.Col8 === idPed.toString()
        );
        setDtTicket(tPedidosT);
    };
    const invRep = async(producto, nRem) =>{
        setMInventarios(true);
        Swal.fire({
          title: 'Cargando...',
          text: 'Estamos obteniendo la información...',
          didOpen: () => {
              Swal.showLoading();  // Muestra la animación de carga
          }
        });
        try {
            const labels = [];
            const dataSet = [];
            var totalP = 0;
            var totalPR = 0;
            const datos = await getDisenosF(plantasSel, producto, nRem);
            Swal.close(); 
            if(datos)
            {
                console.log(datos)
                setDisenosF(datos.design);
                const datosD = datos.design;
                const datosA = datos.inventario;
                const agrupados = {};

                datosD.forEach(item => {
                //   if (item.TPA !== null && !(typeof item.TPA === 'object' && Object.keys(item.TPA).length === 0)) {
                    totalP += 1;
                    totalPR += 1;
                    labels.push(item.Item);
                    dataSet.push(item.Qty);
                //}
                });

                datosA.forEach(item => {
                    const material = item.Material;
                    const cantidad = Number(item.CantCarga);

                    if (agrupados[material]) {
                        agrupados[material] += cantidad;
                    } else {
                        agrupados[material] = cantidad;
                    }
                });
                const labelsA = Object.keys(agrupados);
                const dataSetR = Object.values(agrupados);
                
                // Actualiza el estado con los nuevos datos
                setChartDataD({
                    labels: labels,
                    datasets: [
                    {
                        label: ' DISEÑO',
                        data: dataSet,
                        backgroundColor: ['#FF6384', '#4BC0C0', '#FFCE56', '#E7E9ED', '#36A2EB'],
                    }
                ],
                });
                setChartDataDA({
                    labels: labelsA,
                    datasets: [
                        {
                            label: 'Pedidos CB',
                            data: dataSetR,
                            backgroundColor: [
                                '#FF6384',
                                '#4BC0C0',
                                '#FFCE56',
                                '#E7E9ED',
                                '#36A2EB'
                            ],
                        }
                    ],
                });
            }
        }catch (error) {
            Swal.close();
            Swal.fire("Error", "No se pudo obtener la información", "error");
        }
    };
    const hisPed = async() =>{
        setMHis(true);
    };
    //--------------------------------------------------------------------------------
    // Buscador
    //************************************************************************************************************************************************************************** */
    const onFindBusqueda = (e) => {
        setBPlanta(e.target.value);
        setFText(e.target.value);
    };
    const fBusqueda = () => {
        if(vBPlanta.length != 0){
            const valFiltrados = pedidosF.filter(pedidosF => 
            pedidosF.IdPedido.includes(vBPlanta) // Filtra los clientes por el número de cliente
            );
            setPedidosF(valFiltrados);
        }else{
            btnBuscar()
        }
    };
    const fPedido = pedidosF.filter(item => {
        // Filtrar por planta, interfaz y texto de búsqueda
        return item.IdPedido.toString().includes(fText);
    });
    //******************************************************** */
    // Descargar CSV
    const downloadCSV = () => {
        const link = document.createElement('a');
        let csv = convertArrayOfObjectsToCSV(FileDT);
        if (csv == null) return;
        const filename = 'HistoricoCli_'+plantasSelF+'.csv';

        if (!csv.match(/^data:text\/csv/i)) {
            csv = `data:text/csv;charset=utf-8,${csv}`;
        }

        link.setAttribute('href', encodeURI(csv));
        link.setAttribute('download', filename);
        link.click();
    };
    //********************************************************************************************** */
  return (
    <>
    <CContainer fluid>
      <h1>Pedidos</h1>
      <CRow className='mt-3 mb-3'>
        <CCol xs={3} md={3}>
          <Plantas  
            mCambio={mCambio}
            plantasSel={plantasSel}
          />
        </CCol>
        <CCol xs={2} md={2}>
            <FechaI 
                vFechaI={vFechaI} 
                cFechaI={cFechaI} 
                className='form-control'
            />
        </CCol>
        <CCol xs={2} md={2}>
            <FechaF 
                vFcaF={vFechaF} 
                mFcaF={mFcaF}
                className='form-control'
            />
        </CCol>
        <CCol xs={5} md={5} className='mt-4'>
            <CButton color='info' style={{color:"white",marginRight:"10px"}} onClick={btnBuscar} > 
                <CIcon icon={cilSearch} />
                {' '}Buscar
            </CButton>
        </CCol>        
      </CRow>
      <CRow className='mt-3 mb-2'>
        {shDiv && (
            <DataTable
                columns={colPedidoFin}
                data={fPedido}
                pagination
                persistTableHead
                subHeader
            />
        )}
      </CRow>
      {/* Modal Ventas */}
        <CModal
            size='xl'
            backdrop="static"
            visible={mVentas}
            onClose={() => setMVentas(false)}
        >
            <CModalHeader>
                <CModalTitle>Registro de Ventas</CModalTitle>
            </CModalHeader>
            <CModalBody>
                <CRow className='mt-2 mb-2'>
                    <CCol xs={12}>
                        <DataTable
                            columns={colVentas}
                            data={dtVentas}
                            pagination
                            persistTableHead
                            subHeader
                        />
                    </CCol>            
                </CRow>
            </CModalBody>
            <CModalFooter>
                <CButton color="secondary" onClick={() => setMVentas(false)}>
                    Cerrar
                </CButton>
            </CModalFooter>
        </CModal>
      {/* Modal TICKET */}
        <CModal
            size='xl'
            backdrop="static"
            visible={mTicket}
            onClose={() => setMTicket(false)}
        >
            <CModalHeader>
                <CModalTitle>Registro de Ticket CB</CModalTitle>
            </CModalHeader>
            <CModalBody>
                <CRow className='mt-2 mb-2'>
                    <CCol xs={12}>
                        <DataTable
                            columns={colTickets}
                            data={dtTickets}
                            pagination
                            persistTableHead
                            subHeader
                        />
                    </CCol>            
                </CRow>
            </CModalBody>
            <CModalFooter>
                <CButton color="secondary" onClick={() => setMTicket(false)}>
                    Cerrar
                </CButton>
            </CModalFooter>
        </CModal>
      {/* Modal Inventario */}
        <CModal
            size='xl'
            backdrop="static"
            visible={mInventario}
            onClose={() => setMInventarios(false)}
        >
            <CModalHeader>
                <CModalTitle>
                <CRow className='mt-2 mb-2'>
                    <CCol xs={6} md={6} lg={6}>Inventario</CCol>
                </CRow>    
                    
                </CModalTitle>
            </CModalHeader>
            <CModalBody>
                <CRow className='mt-2 mb-2'>
                    <CCol xs={6} md={6} lg={6}>
                       <CChart
                            type="bar"
                            data={chartDataD}
                        />
                    </CCol>
                    <CCol xs={6} md={6} lg={6}>
                       <CChart
                            type="bar"
                            data={chartDataDA}
                        />
                    </CCol>            
                </CRow>
            </CModalBody>
            <CModalFooter>
                <CButton color="secondary" onClick={() => setMInventarios(false)}>
                    Cerrar
                </CButton>
            </CModalFooter>
        </CModal>
      {/* Modal Historial */}
        <CModal
            size='xl'
            backdrop="static"
            visible={mHis}
            onClose={() => setMHis(false)}
        >
            <CModalHeader>
                <CModalTitle>Historial Pedido</CModalTitle>
            </CModalHeader>
            <CModalBody>
                <CRow className='mt-2 mb-2'>
                    <VerticalTimeline>
                        <VerticalTimelineElement
                            className="vertical-timeline-element--work"
                            date="2011 - present"
                            iconStyle={{ background: 'rgb(33, 150, 243)', color: '#fff' }}
                            icon={<CIcon icon={cil3d} className="me-2" />}
                            >
                            <h3 className="vertical-timeline-element-title">Software Engineer</h3>
                            <h4 className="vertical-timeline-element-subtitle">Company XYZ</h4>
                            <p>
                                Responsible for developing and maintaining software solutions.
                            </p>
                        </VerticalTimelineElement>
            
                        <VerticalTimelineElement
                            className="vertical-timeline-element--work"
                            date="2008 - 2011"
                            iconStyle={{ background: 'rgb(233, 30, 99)', color: '#fff' }}
                            icon={<CIcon icon={cilAccountLogout} className="me-2" />}
                            >
                            <h3 className="vertical-timeline-element-title">Bachelor's Degree in Computer Science</h3>
                            <h4 className="vertical-timeline-element-subtitle">University ABC</h4>
                            <p>
                                Graduated with honors in the field of Computer Science.
                            </p>
                        </VerticalTimelineElement>
            
                        <VerticalTimelineElement
                            className="vertical-timeline-element--work"
                            date="2011 - present"
                            iconStyle={{ background: 'rgb(33, 150, 243)', color: '#fff' }}
                            icon={<CIcon icon={cil3d} className="me-2" />}
                            >
                            <h3 className="vertical-timeline-element-title">Software Engineer</h3>
                            <h4 className="vertical-timeline-element-subtitle">Company XYZ</h4>
                            <p>
                                Responsible for developing and maintaining software solutions.
                            </p>
                        </VerticalTimelineElement>
            
                        <VerticalTimelineElement
                            className="vertical-timeline-element--work"
                            date="2008 - 2011"
                            iconStyle={{ background: 'rgb(233, 30, 99)', color: '#fff' }}
                            icon={<CIcon icon={cilAccountLogout} className="me-2" />}
                            >
                            <h3 className="vertical-timeline-element-title">Bachelor's Degree in Computer Science</h3>
                            <h4 className="vertical-timeline-element-subtitle">University ABC</h4>
                            <p>
                                Graduated with honors in the field of Computer Science.
                            </p>
                        </VerticalTimelineElement>
                    {/* Puedes añadir más elementos según sea necesario */}
                    </VerticalTimeline>                                
                </CRow>
            </CModalBody>
            <CModalFooter>
                <CButton color="secondary" onClick={() => setMHis(false)}>
                    Cerrar
                </CButton>
            </CModalFooter>
        </CModal>

    </CContainer>
    </>
  )
}

export default PFinales
