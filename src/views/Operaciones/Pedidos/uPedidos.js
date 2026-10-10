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
  CForm,
  CFormLabel,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CFormInput,
  CFormSwitch,
  CFormSelect
} from '@coreui/react'
import {CIcon} from '@coreui/icons-react'
import { cilBadge, cilCheck, cilEnvelopeLetter, cilMobile, cilPencil, cilSearch, cilSync, cilTrash, cilX, cilPen } from '@coreui/icons';
import { getUPedidos, setUpdPedidos } from '../../../Utilidades/Funciones'
import FechaI from '../../base/parametros/FechaInicio'
import FechaF from '../../base/parametros/FechaFinal'
import { format } from 'date-fns';
import BuscadorDT from '../../base/parametros/BuscadorDT'
import { Icon } from 'leaflet'
import DatePicker,{registerLocale, setDefaultLocale} from 'react-datepicker';
import {es} from 'date-fns/locale/es';
import "react-datepicker/dist/react-datepicker.css"

const uPedidos = () => {
    //-----------------------------------------------------------------------------------
    const cFechaI = (fecha) => {
        setFechaIni(fecha.toLocaleDateString('en-US',opcionesFca));
    };
    const mFcaF = (fcaF) => {
        setFechaFin(fcaF.toLocaleDateString('en-US',opcionesFca));
    };
    //-----------------------------------------------------------------------------------
    const [vFechaI, setFechaIni] = useState(null);
    const [vFcaF, setFechaFin] = useState(null);
    const [dtUP, setDTUP] = useState([]);
    //******************************************************************************* */
    const handleInputChange = (e) => {
        setCotVenc(e.target.value); // Actualiza el estado con el nuevo valor del input
    };
    //******************************************************************************* */
    const [shDiv, setShDiv] = useState(false);
    const [mEdit, setMEdit] = useState(false);
    const opcionesFca = {
        year: 'numeric', // '2-digit' para el año en dos dígitos
        month: '2-digit',   // 'numeric', '2-digit', 'short', 'long', 'narrow'
        day: '2-digit'   // 'numeric', '2-digit'
    };
    //******************************************************************************* */
    const [IdPedidoE, setIdPedidoE] = useState(0);
    const [TxtCantidad, setTxtCantidad] = useState(0);
    const [FcaHP, setFHP] = useState('');
    const [FcaHS, setFHS] = useState('');
    const [selTBomba, setSelBomba] = useState('');
    const [txtPBomba, setTxtPBomba] = useState(0);
    const [txtPExtra, setPExra] = useState(0);
    const [bEliminado, setBEliminado] = useState(false);
    const [bActivo, setActivo] = useState(false);
    const [bVB, setBVB] = useState(false);
    const [bAdjunto, setbAdjunto] = useState(false);
    //******************************************************************************* */
    const getUPedidos_ = async () =>{
        const auxFcaI = format(vFechaI, 'yyyy/MM/dd');
        const auxFcaF = format(vFcaF, 'yyyy/MM/dd');
        try {
            const data = await getUPedidos(auxFcaI, auxFcaF);
            const valFiltrados = data.filter(data => 
                data.Planta !== 'BMD1' 
            );
            if (data) {
                console.log(data)
                setDTUP(valFiltrados)
                setShDiv(true)
            } else {
                Swal.fire("No se encontraron datos", "El número de cotización no es válido", "error");
            }
        } catch (error) {
            console.error(error);
            Swal.fire("Error", "Hubo un problema al obtener los datos", "error");
        } 
    }
    //******************************************************************************* */
    const colUP = [
        {
            name: 'ACCION',
            width:"100px",
            sortable:true,
            cell: (row) => {
                
                return (
                <div>
                    <CRow>
                        <CCol xs={2} md={2} lg={2}>
                        <CButton
                            style={{ color: 'white' }}
                            color="warning"
                            onClick={() => EditarP(row.IdPedido,row.CantidadM3,row.FechaHoraPedido,row.hrSalida,row.CodBomba,row.PrecioBomba,row.PrecioExtra,
                                row.flag_delete,row.activo,row.VistoBueno,row.Archivos)}
                            size="sm"
                            className="me-2"
                            title="Editar"
                        >
                            <CIcon icon={cilPencil} />
                        </CButton>
                        </CCol>
                    </CRow>
                </div>
                );
            },
        },
        {
            name: 'VB',
            width:"80px",
            sortable:true,
            selector: row => {
                const aux = row.VistoBueno;
                if(aux)
                    return <CBadge color='primary' textBgColor='primary'><CIcon icon={cilCheck}></CIcon></CBadge>;
                else
                    return <CBadge color='danger' textBgColor='white'><CIcon icon={cilX}></CIcon></CBadge>;
            },
        },
        {
            name: 'PROGRAMADO',
            width:"80px",
            sortable:true,
            selector: row => {
                const aux = row.activo;
                if(aux)
                    return <CBadge color='primary' textBgColor='primary'><CIcon icon={cilCheck}></CIcon></CBadge>;
                else
                    return <CBadge color='danger' textBgColor='white'><CIcon icon={cilX}></CIcon></CBadge>;
            },
        },
        {
            name: 'ID',
            sortable: true,
            width: '100px',
            selector: row => {
                const aux = row.IdPedido;
                    return <CBadge color='primary' textBgColor='primary'>{aux}</CBadge>;
            },
        },
        {
            name: 'PLANTA',
            selector: (row) => row.Planta,
            sortable: true,
            width: '120px',
        },
        {
            name: 'FECHA CREACIÓN',
            sortable: true,
            width: '180px',
            selector: (row) => {
            var fecha = row.FechaCreacion
                if (fecha === null || fecha === undefined) {
                return "No disponible";
                }
                if (typeof fecha === 'object') {
                return "Sin Fecha"; // O cualquier mensaje que prefieras
                }
                const [fecha_, hora_] = fecha.split("T");
                return fecha_ +' '+hora_
            },
        },
        {
            name: 'OBRA',
            sortable: true,
            width: '300px',
            selector: row => {
                const aux = row.NoObra;
                const aux_o = row.Obra;
                if (aux === null || aux === undefined) {
                    return 'No disponible'
                }
                if (typeof aux === 'object') {
                return '-'
                }
                return aux+'-'+aux_o;
            },
        },{
            name: 'CLIENTE',
            sortable: true,
            width: '300px',
            selector: row => {
                const aux = row.Cliente;
                if (aux === null || aux === undefined) {
                    return 'No disponible'
                }
                if (typeof aux === 'object') {
                return '-'
                }
                return aux;
            },
        },
        
        {
            name: 'PRODUCTO',
            selector: (row) => {
               var aux = row.Producto
                if (aux === null || aux === undefined) {
                return "----";
                }
                if (typeof aux === 'object') {
                return "--"; // O cualquier mensaje que prefieras
                }
                return aux
            },
            sortable: true,
            width: '200px',
        },
        {
            name: 'CANTIDAD',
            sortable: true,
            width: '160px',
            selector: row => {
                const aux = row.CantidadM3;
                if (aux === null || aux === undefined) {
                return 'No disponible'
                }
                if (typeof aux === 'object') {
                return '-' // O cualquier mensaje que prefieras
                }
                return aux;
            },
        },
        {
            name: 'FECHA PEDIDO',
            sortable: true,
            width: '160px',
            selector: (row) => {
            var fecha = row.FechaHoraPedido
                if (fecha === null || fecha === undefined) {
                return "No disponible";
                }
                if (typeof fecha === 'object') {
                return "Sin Fecha"; // O cualquier mensaje que prefieras
                }
                const [fecha_, hora_] = fecha.split("T");
                return fecha_ +' '+hora_
            },
        },
        {
            name: 'ASESOR',
            selector: (row) => {
                const obra_ = row.UsuarioCreo
                if (obra_ === null || obra_ === undefined) {
                return 'No disponible'
                }
                if (typeof obra_ === 'object') {
                return '-' // O cualquier mensaje que prefieras
                }
                return obra_
            },
            sortable: true,
            width: '150px',
        },
        
    ];
    //******************************************************************************* */
    useEffect(() => {
        
    },);
    //******************************************************************************* */
    const sendAviso = async () =>{
        Swal.fire({
            title: 'Enviando...',
            text: '...Enviando Avisos...',
            didOpen: () => {
                Swal.showLoading();
            }
        });
        try {
            const result = await sAvisoMoroso(dtPE);
            Swal.fire("Correcto", "Avisos Enviados", "success");
        } catch (error) {
            Swal.close()
            Swal.fire("Error", "Hubo un problema al obtener los datos", "error");
        } 
    }
    const EditarP = async (idPedido, Cantidad, FcaHP, FcaHS, TBomba, PBomba, PExtra, BEliminado, BActivo, BVB, BAdjunto ) =>{
        setIdPedidoE(idPedido);
        setTxtCantidad(Cantidad);
        setFHP(FcaHP);
        setFHS(FcaHS);
        setSelBomba(TBomba);
        setTxtPBomba(PBomba);
        setPExra(PExtra);
        setBEliminado(BEliminado);
        setActivo(BActivo);
        setBVB(BVB);
        setbAdjunto(BAdjunto);
        setMEdit(true);
    }
    const sEditP = async() => {
        Swal.fire({
            title: 'Cargando...',
            text: 'Modificando...',
            didOpen: () => {
                Swal.showLoading();  // Muestra la animación de carga
            }
        });
        const formData = {
            idPedido: IdPedidoE,
            CantidadM3:TxtCantidad,
            FechaHoraPedido:FcaHP,
            hrSalida:FcaHS,
            CodBomba:selTBomba,
            PrecioBomba:txtPBomba,
            PrecioExtra:txtPExtra,
            eliminar:bEliminado,
            activo:bActivo,
            VistoBueno:bVB,
            Archivos:bAdjunto,
        };
        try{
            const ocList = await setUpdPedidos(formData);
            // Cerrar el loading al recibir la respuesta
            console.log(ocList)
            Swal.close();
            if(ocList){
                Swal.fire("Éxito", "Se Modifico Correctamente", "success");
                setMEdit(false);
                getUPedidos_();
            }
        }catch(error){
            Swal.close();
            Swal.fire("Error", "No se pudo obtener la información", "error");
        }
    }
    //******************************************************************************* */
    const chTBomba = (e) => {
        setTxtBomba(e.target.value);
    }
    //--------------------------- Buscador --------------------------------------
    const [fText, setFText] = useState(''); 
    const [vBPlanta, setBPlanta] = useState('');
    // Función de búsqueda
    const onFindBusqueda = (e) => {
      setBPlanta(e.target.value)
      setFText(e.target.value)
    }
    const fBusqueda = () => {
      if (vBPlanta.length != 0) {
        const valFiltrados = dtUP.filter((dtPE) => dtUP.Planta.includes(vBPlanta) || dtUP.IdPedido.includes(vBPlanta))
      } else {
        
      }
    }
    const fUP = dtUP.filter((item) => {
      return item.Planta.toString().includes(fText.toUpperCase()) || String(item.IdPedido).includes(fText)
    })
    //==============================================================================================================
  return (
    <>
      <CContainer fluid>
        <h1>Últimos Pedidos</h1>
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
            <CCol xs={12} md={2} style={{marginTop:'30px'}}>
                <CButton color='primary' onClick={getUPedidos_}>
                    <CIcon icon={cilSearch} className="me-2" />
                    Realizar
                </CButton>
            </CCol>
            <CCol xs={12} md={3} className='mt-2'>
                <BuscadorDT value={vBPlanta} onChange={onFindBusqueda} onSearch={fBusqueda} />
            </CCol>
        </CRow>
        {shDiv && (
        <CRow className='mt-4'>
            <DataTable
                columns={colUP}
                data={fUP}
                pagination
                persistTableHead
                subHeader
              />
        </CRow>
        )}
        {/* Modal EDITAR PEDIDO */}
        <CModal
            size='lg'
            backdrop="static"
            visible={mEdit}
            onClose={() => setMEdit(false)}
        >
            <CModalHeader>
                <CModalTitle>PEDIDO N. {IdPedidoE}</CModalTitle>
            </CModalHeader>
            <CModalBody>
                <CRow className='mt-2 mb-2'>
                    <CCol xs={3}>
                       <CFormLabel>Cantidad</CFormLabel> 
                       <CFormInput
                        type="text"
                        id="txtCantidad"
                        placeholder="0"
                        value={TxtCantidad}
                        onChange={(e)=> setTxtCantidad(e.target.value)}
                        />
                    </CCol> 
                    <CCol xs={4}>
                       <CFormLabel>Fecha Hora Pedido</CFormLabel> 
                        <DatePicker 
                            id='fcaHP'
                            selected={FcaHP}
                            onChange={(date) => setFHP(date)}
                            placeholderText='Selecciona Fecha' 
                            dateFormat="yyyy/MM/dd HH:mm"
                            showTimeSelect
                            timeFormat='HH:mm'
                            timeIntervals={15}
                            timeCaption='Hora'
                            className='form-control' />
                    </CCol>    
                    <CCol xs={4}>
                       <CFormLabel>Hora Salida</CFormLabel> 
                       <DatePicker 
                            id='fcaHS'
                            selected={FcaHS}
                            onChange={(date) => setFHS(date)}
                            placeholderText='Selecciona Hora Salida' 
                            dateFormat="HH:mm"
                            showTimeSelect
                            timeFormat='HH:mm'
                            timeIntervals={15}
                            timeCaption='Hora'
                            className='form-control' />
                    </CCol>           
                </CRow>
                <CRow className='mt-2 mb-2'>
                    <CCol xs={4}>
                       <CFormLabel>Bomba</CFormLabel> 
                       <CFormSelect aria-label="Selecciona" value={selTBomba} onChange={chTBomba} className='mt-1'>
                            <option value="-">Selecciona...</option>
                            <option value="Bomba Pluma" >Bomba Pluma</option>
                            <option value="Bomba Estacionaria" >Bomba Estacionaria</option>
                        </CFormSelect>
                    </CCol>      
                    <CCol xs={4}>
                       <CFormLabel>Precio Bomba</CFormLabel> 
                       <CFormInput
                            type="text"
                            id="txtPBomba"
                            placeholder="0"
                            value={txtPBomba}
                        />
                    </CCol>
                    <CCol xs={4}>
                       <CFormLabel>Precio Extra</CFormLabel> 
                       <CFormInput
                            type="text"
                            id="txtPExtra"
                            placeholder="0"
                            value={txtPExtra}
                        />
                    </CCol>
                </CRow>
                <CRow className='mt-2 mb-2'>
                    <CCol xs={4}>
                       <CFormSwitch
                            size="lg"
                            label="Eliminado"
                            id="bFlagDelete"
                            checked={bEliminado}
                            onChange={({ target }) => setBEliminado(target.checked)}
                        /> 
                    </CCol>    
                    <CCol xs={4}>
                        <CFormSwitch
                            size="lg"
                            label="Activo"
                            id="bActivo"
                            checked={bActivo}
                            onChange={({ target }) => setActivo(target.checked)}
                        />
                    </CCol>
                    <CCol xs={4}>
                        <CFormSwitch
                            size="lg"
                            label="Visto Bueno"
                            id="bVB"
                            checked={bVB}
                            onChange={({ target }) => setBVB(target.checked)}
                        />
                    </CCol>
                </CRow>
                <CRow className='mt-2 mb-2'>
                    <CCol xs={12}>
                       <CFormSwitch
                            size="lg"
                            label="Adjunto"
                            id="bAdjunto"
                            checked={bAdjunto}
                            onChange={({ target }) => setbAdjunto(target.checked)}
                        />
                    </CCol>            
                </CRow>
            </CModalBody>
            <CModalFooter>
                <CButton color="primary" onClick={sEditP} >
                    <CIcon icon={cilPen} /> Guardar
                </CButton>
                <CButton color="danger" onClick={() => setMEdit(false)}>
                    Cerrar
                </CButton>
            </CModalFooter>
        </CModal>
      </CContainer>
    </>
  )
}

export default uPedidos
