import React,{useEffect, useState, useRef} from 'react'
import Swal from 'sweetalert2'
import 'leaflet/dist/leaflet.css'
import 'sweetalert2/dist/sweetalert2.min.css'
import DataTable from 'react-data-table-component'
import {
  CFormInput,
  CContainer,
  CRow,
  CCol,
  CCard,
  CCardHeader,
  CCardBody,
  CButton,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter
} from '@coreui/react'
import BuscadorDT from '../../base/parametros/BuscadorDT'
import FechaI from '../../base/parametros/FechaInicio'
import FechaF from '../../base/parametros/FechaFinal'
import {CIcon} from '@coreui/icons-react'
import { cilCloudDownload, cilLoopCircular, cilSearch, cilSend } from '@coreui/icons';
import {getFacturasMail, setUpdFcaVenc, sendCopyFacturas} from '../../../Utilidades/Funciones'
import { format } from 'date-fns';

const FacturasMail = () => {
    //==================================== Constantes Formulario =======================================
    const [vFechaI, setFechaIni] = useState(null);
    const [vFcaF, setFechaFin] = useState(null);
    const [nFact, setNFact] = useState('');
    const [shDiv, setShDiv] = useState(false);
    const [dtFact, setDTFact] = useState([]);
    // BUSCADOR
    const [fText, setFText] = useState(''); 
    const [vBuscar, setBuscar] = useState('');
    const handleInputChange = (e) => {
        setNFact(e.target.value); 
    };
    //============================================ FECHAS ================================================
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
    //========================================== COL ===================================================
    const colFact = [
        {
            name: 'ID',
            selector: (row) => row.mailitem_id,
            sortable: true,
            width: '80px',
        },
        {
            name: 'ARCHIVO',
            sortable: true,
            selector: (row) => {
                const vendedor = row.subject
                if (vendedor === null || vendedor === undefined) {
                    return 'No disponible'
                }
                if (typeof vendedor === 'object') {
                    return '-' // O cualquier mensaje que prefieras
                }
                return vendedor
            },
            width: '300px',
        },
        {
            name: 'EMAIL PRINCIPAL',
            sortable: true,
            selector: (row) => {
                const vendedor = row.recipients
                if (vendedor === null || vendedor === undefined) {
                    return 'No disponible'
                }
                if (typeof vendedor === 'object') {
                    return '-' // O cualquier mensaje que prefieras
                }
                return vendedor
            },
            width: '300px',
        },
        {
            name: 'EMAIL COPIA',
            selector: (row) => {
                const obra_ = row.copy_recipients
                if (obra_ === null || obra_ === undefined) {
                return 'No disponible'
                }
                if (typeof obra_ === 'object') {
                return '-' // O cualquier mensaje que prefieras
                }
                return obra_
            },
            sortable: true,
            width: '200px',
        },
        {
            name: 'ESTATUS EMAIL',
            selector: (row) => {
                const obra_ = row.sent_status
                if (obra_ === null || obra_ === undefined) {
                return 'No disponible'
                }
                if (typeof obra_ === 'object') {
                return '-' // O cualquier mensaje que prefieras
                }
                return obra_
            },
            sortable: true,
            width: '200px',
        },
        {
            name: 'ULTIMA FECHA',
            selector: (row) => {
            var fecha = row.sent_date
                if (fecha === null || fecha === undefined) {
                return "No disponible";
                }
                if (typeof fecha === 'object') {
                return "Sin Fecha"; // O cualquier mensaje que prefieras
                }
                const [fecha_, hora_] = fecha.split("T");
                return fecha_ +" "+hora_
            },
            sortable: true,
            width: '150px',
        },
    ];
    //========================================= FUNCIONES ==============================================
    const getFacturasList = async () =>{
        const auxFcaI = format(vFechaI, 'yyyy/MM/dd');
        const auxFcaF = format(vFcaF, 'yyyy/MM/dd');
        try {
            const data = await getFacturasMail(auxFcaI, auxFcaF);
            if (data) {
                console.log(data)
                setShDiv(true)
                setDTFact(data);
            } else {
                Swal.fire("No se encontraron datos", "El número de cotización no es válido", "error");
            }
        } catch (error) {
            console.error(error);
            Swal.fire("Error", "Hubo un problema al obtener los datos", "error");
        } 
    }
    const downloadDoc = async(id, ruta, tipo) =>{
        Swal.fire({
            title: "¿Deseas descargar el documento?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Download",
            denyButtonText: "Cancelar"
        }).then((result) => {
            if (result.isConfirmed) {
                Swal.fire({
                    title: 'Cargando...',
                    text: 'Procesando Solicitud...',
                    didOpen: () => {
                        Swal.showLoading();
                        downloadD(id, ruta, tipo);
                    }
                });
            }
        });
    }
    const downloadD = async (id, ruta, tipo) => {
        const valFiltrados = dtFact.filter(data => 
            data.ID === id &&
            data.Direccion.toUpperCase().endsWith(`.${tipo.toUpperCase()}`)
        );
        if (!valFiltrados.length) {
            return;
        }
        const direccion = valFiltrados[0].Direccion;
        // Quitar extensión
        const rutaSinExtension = direccion.replace(/\.[^\\\/]+$/i, "");
        
    };
    const sendCorreos = async() => {
        Swal.fire({
            title: "¿Deseas enviar correos pendientes?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Enviar",
            denyButtonText: "Cancelar"
        }).then((result) => {
            if (result.isConfirmed) {
                Swal.fire({
                    title: 'Cargando...',
                    text: 'Enviando...',
                    didOpen: () => {
                        Swal.showLoading();
                        sendCopyFact();
                    }
                });
            }
        });
    };
    const sendCopyFact = async() => {
        try {
            const data = await sendCopyFacturas();
            if (data) {
                console.log(data)
                Swal.close();
            } else {
                Swal.fire("Error", "Ocurrio un problema, intente mas tarde", "error");
            }
        } catch (error) {
            Swal.fire("Error", "Hubo un problema al obtener los datos", "error");
        } 
    };
    //========================================== BUSCAR ===================================================
    const onFindBusqueda = (e) => {
        setBuscar(e.target.value);
        setFText(e.target.value);
    };
    const fBusqueda = () => {

    };
    const fDFactura = dtFact.filter(item => {
        return (
            item.subject.includes(fText) 
        );
    },[dtFact]);
    //=====================================================================================================    
    useEffect(() => {
        
    },);

  return (
    <>
      <CContainer fluid>
        <h2>Facturas Correo</h2>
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
            <CCol sm="auto" className='mt-4'>
                <CButton color='primary' onClick={getFacturasList}>
                    <CIcon icon={cilSearch} className="me-2" />
                    Buscar
                </CButton>
            </CCol>
            <CCol xs={3} md={3}>
                <BuscadorDT value={vBuscar} onChange={onFindBusqueda} onSearch={fBusqueda} />
            </CCol>
            <CCol xs={12} md={2} className='mt-4'>
                <CButton color='success' style={{'color':'white'}} onClick={sendCorreos}>
                    <CIcon icon={cilSend} className="me-2" />
                    Enviar Correos
                </CButton>
            </CCol>
        </CRow>
        {shDiv && (
        <CRow className='mt-4'>
            <DataTable
                columns={colFact}
                data={fDFactura}
                pagination
                persistTableHead
                subHeader
              />
        </CRow>
        )}
      </CContainer>
    </>
  )
}

export default FacturasMail
