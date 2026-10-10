import React, {useEffect, useState, useRef} from 'react'
import Swal from "sweetalert2";
import ProgressBar from "@ramonak/react-progress-bar";
import DataTable from 'react-data-table-component';
import '../../estilos.css'
import Plantas from '../base/parametros/Plantas'
import FechaI from '../base/parametros/FechaInicio'
import { getAlkon, getProducto } from '../../Utilidades/Funciones';
import {
  CInputGroup,
  CFormInput,
  CFormSwitch,
  CFormSelect,
  CContainer,
  CButton,
  CRow,
  CCol,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter
} from '@coreui/react'
import '../../estilos.css';
import {CIcon} from '@coreui/icons-react'
import { cilSearch } from '@coreui/icons'

const BitacoraProd = () => {
    const [plantasSel , setPlantas] = useState('');
    const [interfazSel, setInterfaz] = useState('');
    const [dEstatus, setDEstatus] = useState(['Correcto', 'Error']); // Lista de Estatus
    const [filteredEstatus, setFilteredEstatus] = useState(dEstatus); // Interfaz filtrada según fText
    const [estatusSel, setEstatus] = useState('');
    const [vFechaI, setFechaIni] = useState(new Date());
    const [loading, setLoading] = useState(false);
    const [percentage, setPercentage] = useState(0);
    const [vModal, setVModal] = useState(false);
    const [vVMR, setVPR] = useState(false);
    const [dAlkon, setDAlkon] = useState([]);
    const [dProductoDT, setDProductoDT] = useState([]);
    const [productoF, setProductoF] = useState([]);
    const [fText, setFText] = useState(''); // Estado para el filtro de búsqueda
    //Arrays
    const cFechaI = (fecha) => {
        setFechaIni(fecha);
    };
    const mCambio = (event) => {
        setPlantas(event.target.value);
    };
    const fStatus = (event) => {
        setFText(event.target.value)
    }
    const fProducto = async() =>{
        try {
            const producto = await getProducto(productoF);
            if (producto) {
                setDProductoDT(producto); 
            } else {
                Swal.fire("Error", "Ocurrió un error, vuelve a intentar", "error");
            }
        } catch (error) {
            Swal.fire("Error", "No se pudo obtener la información", "error");
        }
    }
    const opcionesFca = {
        year: 'numeric', // '2-digit' para el año en dos dígitos
        month: '2-digit',   // 'numeric', '2-digit', 'short', 'long', 'narrow'
        day: '2-digit'   // 'numeric', '2-digit'
    };  
    const obtenerDatosObra = async () => {
        setVModal(true);
        setLoading(true);
        setPercentage(0);
        const interval = setInterval(() => {
            setPercentage(prev => {
            if (prev < 90) return prev + 10;
            return prev;
            });
        }, 900);
        // Aquí puedes colocar la lógica para llamar a tu API o hacer lo que necesites
        try {
            const yyyy = vFechaI.getFullYear();
            const MM = String(vFechaI.getMonth() + 1).padStart(2, '0');
            const dd = String(vFechaI.getDate()).padStart(2, '0');

            const fechaFormato = `${yyyy}-${MM}-${dd}`;

            console.log(fechaFormato);

            const alkon = await getAlkon(fechaFormato);
            console.log(alkon)
            if (alkon) {
                setDAlkon(alkon); 
            } else {
                Swal.fire("Error", "Ocurrió un error, vuelve a intentar", "error");
            }
        } catch (error) {
            Swal.fire("Error", "No se pudo obtener la información", "error");
        } finally {
            setLoading(false);
            setVModal(false); // Oculta el modal de carga
            setPercentage(100);
        }
    };
    // Filtrar datos en función del texto de búsqueda
    const fDataAlkon = dAlkon.filter(item => {
        // Filtrar por planta, interfaz y texto de búsqueda
        const matchesPlanta = plantasSel ? item.Planta.toLowerCase().includes(plantasSel.toLowerCase()) : true;
        const matchesInterfaz = interfazSel ? item.Interfaz.toLowerCase().includes(interfazSel.toLowerCase()) : true;
        const matchesEstatus = estatusSel ? item.Estatus.toLowerCase().includes(estatusSel.toLowerCase()) : true;
        const matchesText = fText ? item.Planta.toLowerCase().includes(fText.toLowerCase()) ||
                                    item.Registro.toLowerCase().includes(fText.toLowerCase()) ||
                                    item.StatusRecord.toLowerCase().includes(fText.toLowerCase()) ||
                                    item.Operacion.toLowerCase().includes(fText.toLowerCase()) : true;

        return matchesPlanta && matchesInterfaz && matchesText && matchesEstatus;
        //return item.Planta.toLowerCase().includes(fText.toLowerCase()) || item.StatusRecord.includes(fText) || item.Operacion.includes(fText) || item.Interfaz.includes(fText);
    });
    // Lógica de filtro
    const onFilter = (e) => {
        setFText(e.target.value); // Actualiza el texto del filtro
    };
    const columnsAlkon = [
        {
            name: 'Planta',
            selector: row => row.Planta,
            width:"80px",
        },{
            name: 'Fecha',
            selector: row => row.Fecha,
            width:"180px",
            sortable:true,
            grow:1,
        },{
            name: 'Registro',
            selector: row => row.Registro,
            sortable: true,
            grow: 1,
            width:"200px",
        },
        {
            name: 'Status',
            width:"100px",
            selector: row => row.StatusRecord,
        },
        {
          name: 'Operación',
          width:"150px",
          selector: row => row.Operacion,
        },
        {
          name: 'Interfaz',
          width:"120px",
          selector: row => row.Interfaz,
        },
        {
          name: 'Comentario',
          width:"500px",
          selector: row => row.Comentario,
        },
    ];
    return (
    <>
        <CContainer fluid>
        <h3>Interfaz Productos</h3>
            <CRow className='mt-2 mb-2'>
                <CCol xs={6} md={2} lg={2}>
                    <FechaI 
                        vFechaI={vFechaI} 
                        cFechaI={cFechaI} 
                    />
                </CCol>
                <CCol xs={6} md={2} lg={2}>
                    <Plantas  
                        mCambio={mCambio}
                        plantasSel={plantasSel}
                    />
                </CCol>
                <CCol xs={6} md={2} lg={2}>
                    <label>Estatus</label>
                    <CFormSelect className='mt-2' aria-label="Seleccione Estatus" onChange={fStatus}>
                        <option>-</option>
                        {filteredEstatus.map((estatus, index) => (
                            <option key={index} value={estatus}>{estatus}</option>
                        ))}
                    </CFormSelect>
                </CCol>
                <CCol xs={6} md={3} lg={3}>
                    <label>Buscar</label>
                    <CInputGroup className='mt-2'>
                        <CFormInput 
                            id='search'
                            type='text'
                            placeholder='Buscar'
                            aria-label='Buscar...'
                            value={fText}
                            onChange={onFilter}  
                        />
                    </CInputGroup>
                </CCol>
                <CCol xs={6} md={3} lg={3} className='mt-3 justify-content-center'>
                    <CButton color='primary' className='mt-3' onClick={obtenerDatosObra}>
                      <CIcon icon={cilSearch} className="me-2" />
                       Buscar
                    </CButton>
                </CCol>
            </CRow>
            <CRow className='mt-2 mb-2'>
                <DataTable
                    columns={columnsAlkon}
                    data={fDataAlkon}
                    pagination
                    persistTableHead
                    subHeader
                />
            </CRow>
            <br />
            <CModal
                backdrop="static"
                visible={vModal}
                onClose={() => setVModal(false)}
                aria-labelledby="StaticBackdropExampleLabel"
            >
            <CModalHeader>
                <CModalTitle id="StaticBackdropExampleLabel">Cargando...</CModalTitle>
            </CModalHeader>
            <CModalBody>
                {loading && (
                    <CRow className="mt-3">
                        <ProgressBar completed={percentage} />
                        <p>Cargando: {percentage}%</p>
                    </CRow>
                )}
            </CModalBody>
            <CModalFooter />
            </CModal>
        </CContainer>
    </>
    )
}
export default BitacoraProd
