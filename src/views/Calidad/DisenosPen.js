import React, {useEffect, useState, useRef} from 'react'
import '../../estilos.css';
import Swal from "sweetalert2";
import FechaI from '../base/parametros/FechaInicio';
import FechaF from '../base/parametros/FechaFinal';
import 'leaflet/dist/leaflet.css'
import "sweetalert2/dist/sweetalert2.min.css";
import DataTable from 'react-data-table-component';
import "react-datepicker/dist/react-datepicker.css";
import 'rc-time-picker/assets/index.css';
import { useNavigate } from "react-router-dom";
import { getDisenosPen, getDisenosIP, setDesignPen, setComentarioDes, 
    getProductosPen, setProductoPen, convertArrayOfObjectsToCSV, fNumber } from '../../Utilidades/Funciones';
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
  cilBullhorn,
  cilSync,
  cilCommentBubble
} from '@coreui/icons'
import { getStyle } from '@coreui/utils'
import BuscadorDT from '../base/parametros/BuscadorDT'
import Plantas from '../base/parametros/Plantas'
import { Rol } from '../../Utilidades/Roles'
import { format } from 'date-fns';

const DisenosPen = () => {    
    const navigate = useNavigate();
    const [vFechaI, setFechaIni] = useState(new Date());
    const [vFechaF, setFechaFin] = useState(new Date());
    //--------------- TABLES --------------------------------
    const [productos, setProductos] = useState([]);
    const [dtDisenos, setDisenos] = useState([]);
    const [dtProductos, setDTProductos] = useState([]);
    const [dtProductosPen, setDTProductosPen] = useState([]);
    //--------------- MODALS ---------------------------------
    const [mDisenos, setMDisenos] = useState(false);
    const [mComentarios, setMComentarios] = useState(false);
    //--------------------------------------------------------------------------
    const [TxtObservacion, setTxtObs] = useState('');
    const [TxtOProducto, setTxtOProducto] = useState('');
    const [TxtOPlanta, setTxtOPlanta] = useState('');
    //------------------Shows---------------------------------------------------
    const [shDiv, setShDiv] = useState(false);
    const [shDivPn, setShDivPn] = useState(false);
    //--------------------------- Buscador --------------------------------------
    const [fText, setFText] = useState(''); 
    const [vBPlanta, setBPlanta] = useState('');
    // ROLES
    const userIsAdmin = Rol('Admin');
    const userIsDireccion = Rol('Direccion');
    const userIsCalidad = Rol('Calidad');
    useEffect(()=>{    
        btnBuscar();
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
            const datos = await getDisenosPen(auxFcaI, auxFcaF);
            const datosPen = await getProductosPen();
            Swal.close(); 
            if(datos)
            {
                setShDiv(true)
                setProductos(datos);
                setDTProductos(datos);
            }
            if(datosPen){
                const tPedidosF = datosPen.filter(
                    item => item.MotivoAutoriza === 'FIJO'
                );
                setDTProductosPen(tPedidosF);
            }
        } catch (error) {
            Swal.close();
            Swal.fire("Error", "No se pudo obtener la información", "error");
        }    
    };
    // ============================= MODALS =============================================
    const mDisenosPn = async(producto, planta) =>{
        setMDisenos(true);
        Swal.fire({
          title: 'Cargando...',
          text: 'Estamos obteniendo la información...',
          didOpen: () => {
              Swal.showLoading();  // Muestra la animación de carga
          }
        });
        try {
            const disenos = await getDisenosIP(producto, planta);
            Swal.close();
            setDisenos(disenos)
        }
        catch (error) {
            Swal.close();
            Swal.fire("Error", "No se pudo obtener la información", "error");
        } 
    }
    const oMComentarios = async(productos, pla, obs) =>{
        setMComentarios(true);
        Swal.fire({
          title: 'Cargando...',
          text: 'Estamos obteniendo la información...',
          didOpen: () => {
              Swal.showLoading();  // Muestra la animación de carga
          }
        });
        try {
            Swal.close();
            setTxtOProducto(productos);
            setTxtOPlanta(pla);
            setTxtObs(obs);
        }
        catch (error) {
            Swal.close();
            Swal.fire("Error", "No se pudo obtener la información", "error");
        }
    }
    const hObs = (e) =>{
        setTxtObs(e.target.value);
    };
    const sComentario = async() =>{
        Swal.fire({
          title: 'Cargando...',
          text: 'Estamos obteniendo la información...',
          didOpen: () => {
              Swal.showLoading();  // Muestra la animación de carga
          }
        });
        try {
            const datos = await setComentarioDes(TxtOProducto, TxtOPlanta, TxtObservacion);
            Swal.close();
            if(datos){
                setTxtOPlanta('');
                setTxtOProducto('');
                setTxtObs('');
                setMComentarios(false);
            }else{
                
            }
        }
        catch (error) {
            Swal.close();
            Swal.fire("Error", "No se pudo obtener la información", "error");
        }
    }
    //--------------------------- COLS -----------------------------------------------
    const colProductos = [
        {
            name: 'ACCIONES',
            selector: row => row.id,
            width:"100px",
            cell: (row) => (
                <div>
                    <CRow>
                        <CCol xs={3} md={6} lg={6}>
                            <CButton
                                color="primary"
                                onClick={() => mDisenosPn(row.Item_Code, row.Planta)}
                                size="sm"
                                className="me-2"
                                title="Detalle"
                            >
                                <CIcon icon={cilBadge} style={{'color':'white'}} />
                            </CButton>
                        </CCol>
                        <CCol xs={3} md={6} lg={6}>
                            <CButton
                                color="success"
                                onClick={() => oMComentarios(row.Item_Code, row.Planta, row.Observacion)}
                                size="sm"
                                className="me-2"
                                title="Observaciones"
                            >
                                <CIcon icon={cilCommentBubble} style={{'color':'white'}} />
                            </CButton>
                        </CCol>
                    </CRow>
                </div>
            ),
        },
        {
            name: 'PLANTA',
            selector: row =>{ 
                let Planta = row.Planta;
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
            name: 'PRODUCTO',
            selector: row => {
                const Producto = row.Item_Code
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
            name: 'TIPO AUTORIZACIÓN',
            cell: (row) => (
                <select
                    value={row.Conteo > 1 ? "FIJO" : (row.MotivoAutoriza || "FIJO")}
                    onChange={(e) => cambiarTipo(row.Item_Code, row.Planta, e.target.value)}
                    className="form-select"
                    disabled={row.Conteo > 1}
                >
                    <option value="FIJO">FIJO</option>
                    <option value="TEMPORAL">TEMPORAL</option>
                </select>
            ),
            sortable: true,
            width: "200px",
        },
        {
            name: 'ESTATUS',
            cell: row => {
                return (
                    <input 
                        type="checkbox"
                        checked={String(row.MotivoAutoriza).trim().toUpperCase() === "FIJO" || String(row.MotivoAutoriza).trim().toUpperCase() === "UNDEFINED"}
                        readOnly
                    />
                );
            },
            sortable:true,
            width:"200px",
        },
        {
            name: 'VECES AUTORIZADA',
            selector: row =>{ 
                let Veces = row.Conteo;
                if(Veces === null || Veces === undefined)
                {
                    Veces = "0";
                }
                if(typeof Veces === 'object')
                {
                    Veces = "0";
                }
                return Veces
            },
            sortable:true,
            width:"200px",
        },
    ];
    const colDisenos = [
        {
            name: 'Producto',
            selector: row =>{ 
                let Pedido = row.Item_Code;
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
            width:"200px",
            sortable:true,
        },
        {
            name: 'Material',
            selector: row => row.Item,
            sortable:true,
            width:"100px",
        },
        {
            name: 'Cantidad',
            selector: row =>{ 
                let Pedido = row.Qty;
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
    ];
    const colProductosPen = [
        {
            name: 'ACCIONES',
            selector: row => row.Item_Code,
            width:"80px",
            cell: (row) => (
                <div>
                    <CRow>
                        <CCol xs={3} md={3} lg={3}>
                            <CButton
                                color="primary"
                                onClick={() => mDisenosPn(row.Item_Code, row.Planta)}
                                size="sm"
                                className="me-2"
                                title="Detalle"
                            >
                                <CIcon icon={cilBadge} style={{'color':'white'}} />
                            </CButton>
                        </CCol>
                    </CRow>
                </div>
            ),
        },
        {
            name: 'PLANTA',
            selector: row =>{ 
                let Planta = row.Planta;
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
            name: 'PRODUCTO',
            selector: row => {
                const Producto = row.Item_Code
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
            name: 'TIPO AUTORIZACIÓN',
            selector: row => row.MotivoAutoriza,
            sortable:true,
            width:"200px",
        },
        {
            name: 'ESTATUS',
            cell: row => {
                return (
                    <input 
                        type="checkbox"
                        checked={row.BanderaAut === 1}
                        onChange={(e) =>
                            autorizarPen(
                                row.Item_Code,
                                row.Planta,
                                e.target.checked
                            )
                        }
                    />
                );
            },
            sortable:true,
            width:"200px",
        },
        {
            name: 'OBSERVACION',
             selector: row => {
                const Obs = row.Observacion
                if (Obs === null || Obs === undefined) {
                    return "Sin Observaciones";
                }
                if (typeof Obs === 'object') {
                    return "-"; // O cualquier mensaje que prefieras
                }
                return Obs;
            },
            sortable:true,
            width:"200px",
        },
        {
            name: 'VECES AUTORIZADA',
             selector: row => {
                const Conteo = row.Conteo
                if (Conteo === null || Conteo === undefined) {
                    return "No disponible";
                }
                if (typeof Conteo === 'object') {
                    return "-"; // O cualquier mensaje que prefieras
                }
                return Conteo;
            },
            sortable:true,
            width:"200px",
        },
    ];
    //--------------------------- FUNCTION ACCIONES -----------------------------------------------
    const cambiarTipo = (producto, planta, valor) => {
        const boolB = valor === "TEMPORAL" ? 1:0;
        console.log(boolB);
        console.log(valor);
        const nuevosDatos = dtProductos.map(item => {
            if (item.Item_Code === producto && item.Planta === planta) {
                return {
                    ...item,
                    MotivoAutoriza: valor,
                    BanderaAut:boolB,
                };
            }
            return item;
        });
        console.log(nuevosDatos)
        setDTProductos(nuevosDatos);
    };

    const autorizarPen = (producto, planta, checked) => {
        Swal.fire({
            title: '¿Deseas Autorizar el Diseño?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí',
            cancelButtonText: 'No',
        }).then(async (result) => {
            if (result.isConfirmed) {
                Swal.fire({
                    title: 'Cargando...',
                    text: 'Procesando Solicitud...',
                    allowOutsideClick: false,
                    didRender: async () => {
                        Swal.showLoading();
                        const resp = await setProductoPen(producto, planta);
                        // Forza el postback para que se dispare el evento del servidor
                        if (resp) {
                            Swal.close();
                            Swal.fire('Aviso', 'Acción realizada.', 'success');
                            setTimeout(function () {
                                btnBuscar();
                            }, 2000)
                        }
                    },
                    customClass: {
                        popup: 'loading-popup', // Personaliza el contenedor del popup
                        confirmButton: 'confirm-button' // Personaliza el botón de confirmación
                    }
                });
            } else {
                // Si el usuario cancela, mantiene el estado original
                Swal.fire('Cancelado', 'La acción fue cancelada.', 'info');
            }
        });
    };

    const btnGuardar = async () => {
        Swal.fire({
            title: 'Cargando...',
            text: 'Actualizando ...',
            didOpen: () => {
                Swal.showLoading();  // Muestra la animación de carga
            }
        });
        try{
            const dtDesign = dtProductos.map(item => ({
                Cuenta: item.Item_Code.trim(),
                Planta: item.Planta.trim(),
                tipoAutorizacion: item.MotivoAutoriza,
                banderaA: item.BanderaAut.toString(),
                autoriza:'CALIDAD',
                autorizo:'INTELISIS',
            }));
            const ocList = await setDesignPen(dtDesign);
            if(ocList)
            {
                Swal.close();
                Swal.fire(
                "Se Actualizo correctamente",
                "success"
                );
                btnBuscar();
            }
        }catch(error){
            Swal.close();
            Swal.fire("Error al guardar", error.message, "error");
        }
    };
    const btnGuardarPen = async () => {
        Swal.fire({
            title: '¿Deseas Autorizar el Diseño?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí',
            cancelButtonText: 'No',
        }).then(async (result) => {
            if (result.isConfirmed) {
                Swal.fire({
                    title: 'Cargando...',
                    text: 'Actualizando ...',
                    didOpen: () => {
                        Swal.showLoading();  // Muestra la animación de carga
                    }
                });
                try{
                    const dtDesign = dtProductosPen.map(item => ({
                        Cuenta: item.Item_Code.trim(),
                        Planta: item.Planta.trim(),
                        tipoAutorizacion: "FIJO",
                        banderaA: item.BanderaAut.toString() == "1"? "0":"1",
                        autoriza:'DIRECCION',
                        autorizo:'CALIDAD',
                    }));
                    const ocList = await setDesignPen(dtDesign);
                    if(ocList)
                    {
                        Swal.close();
                        Swal.fire(
                        "Se Actualizo correctamente",
                        "success"
                        );
                        btnBuscar();
                    }
                }catch(error){
                    Swal.close();
                    Swal.fire("Error al guardar", error.message, "error");
                }
            }else {
                // Si el usuario cancela, mantiene el estado original
                Swal.fire('Cancelado', 'La acción fue cancelada.', 'info');
            }
        });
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
            const valFiltrados = dtProductos.filter(dtProductos => 
                dtProductos.Cuenta.includes(vBPlanta) // Filtra los clientes por el número de cliente
            );
            setDTProductos(valFiltrados);
        }else{
            btnBuscar()
        }
    };
    const fProductos = dtProductos.filter(item => {
        // Filtrar por planta, interfaz y texto de búsqueda
        return item.Item_Code.toString().includes(fText) || item.MotivoAutoriza.toString().includes(fText.toUpperCase());
    });
    const fProductosPen = dtProductosPen.filter(item => {
        return item.Item_Code.toString().includes(fText);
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
      <h1>DISEÑOS PENDIENTES</h1>
      <CRow className='mt-3 g-2 align-items-end'>
        <CCol xs={12} md={4}>
            <div className='d-flex gap-2'>
                <CButton color='info' style={{color:"white",marginRight:"1px"}} onClick={btnBuscar} > 
                    <CIcon icon={cilSync} />
                </CButton>
                {(userIsCalidad || userIsAdmin) &&(
                <CButton color='primary' style={{color:"white",marginRight:"1px"}} onClick={btnGuardar} > 
                    <CIcon icon={cilSave} />
                    {' '}Guardar
                </CButton>
                )}
                {(userIsAdmin || userIsDireccion) &&(
                <CButton color='success' style={{color:"white",marginRight:"1px"}} onClick={btnGuardarPen} > 
                    <CIcon icon={cilSave} />
                    {' '}Autorizar Todos
                </CButton>
                )}
            </div>
        </CCol>        
      </CRow>
      <CRow>
        <CCol
            xs={12}
            md={5}
            className='d-flex align-items-end'
        >
            <BuscadorDT
                value={vBPlanta}
                onChange={onFindBusqueda}
                onSearch={fBusqueda}
            />
        </CCol>
      </CRow>
      {(userIsAdmin || userIsCalidad) &&(
      <CRow className='mt-3 mb-2'>
        {shDiv && (
            <DataTable
                columns={colProductos}
                data={fProductos}
                pagination
                persistTableHead
                subHeader
            />
        )}
      </CRow>
      )}
      {(userIsAdmin || userIsDireccion) &&(
      <CRow className='mt-3 mb-2'>
        <DataTable
            columns={colProductosPen}
            data={fProductosPen}
            pagination
            persistTableHead
            subHeader
        />
      </CRow>
      )}
      {/* Modal DISEÑOS */}
        <CModal
            size='xl'
            backdrop="static"
            visible={mDisenos}
            onClose={() => setMDisenos(false)}
        >
            <CModalHeader>
                <CModalTitle>Registro de Ventas</CModalTitle>
            </CModalHeader>
            <CModalBody>
                <CRow className='mt-2 mb-2'>
                    <CCol xs={12}>
                        <DataTable
                            columns={colDisenos}
                            data={dtDisenos}
                            pagination
                            persistTableHead
                            subHeader
                        />
                    </CCol>            
                </CRow>
            </CModalBody>
            <CModalFooter>
                <CButton color="secondary" onClick={() => setMDisenos(false)}>
                    Cerrar
                </CButton>
            </CModalFooter>
        </CModal>
    {/* Modal COMENTARIOS */}
        <CModal
            size='lg'
            backdrop="static"
            visible={mComentarios}
            onClose={() => setMComentarios(false)}
        >
            <CModalHeader>
                <CModalTitle>OBSERVACIONES</CModalTitle>
            </CModalHeader>
            <CModalBody>
                <CRow className='mt-2 mb-2'>
                    <CCol xs={12}>
                        <CFormTextarea
                            placeholder="Observaciones"
                            aria-label="Observaciones"
                            value={TxtObservacion}
                            onChange={hObs}
                        ></CFormTextarea>
                    </CCol>            
                </CRow>
            </CModalBody>
            <CModalFooter>
                <CButton color="primary" onClick={sComentario}>
                    <CIcon icon={cilSave} /> Guardar
                </CButton>
                <CButton color="danger" onClick={() => setMComentarios(false)}>
                    Cerrar
                </CButton>
            </CModalFooter>
        </CModal>
    </CContainer>
    </>
  )
}

export default DisenosPen
