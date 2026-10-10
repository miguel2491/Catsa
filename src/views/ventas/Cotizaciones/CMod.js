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
import { getCotizacionDId, setCotUpd } from '../../../Utilidades/Funciones'
import FechaI from '../../base/parametros/FechaInicio'
import FechaF from '../../base/parametros/FechaFinal'
import { format } from 'date-fns';
import { Icon } from 'leaflet'
import DatePicker,{registerLocale, setDefaultLocale} from 'react-datepicker';
import {es} from 'date-fns/locale/es';
import "react-datepicker/dist/react-datepicker.css"

const CMod = () => {
    //-----------------------------------------------------------------------------------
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
    //-----------------------------------------------------------------------------------
    const [vFechaI, setFechaIni] = useState(null);
    const [vFcaF, setFechaFin] = useState(null);
    //******************************************************************************* */
    
    //******************************************************************************* */
    const [shDiv, setShDiv] = useState(false);
    const [mEdit, setMEdit] = useState(false);
    //******************************************************************************* */
    const [IdCotizacion, setIdCotizacion] = useState('');
    const [TxtCantidad, setTxtCantidad] = useState(0);
    const [TxtPrecio, setTxtPrecio] = useState(0);
    //******************************************************************************* */
    const getCotizacion_ = async () =>{
        try {
            const data = await getCotizacionDId(IdCotizacion);
            if (data) {
                console.log(data)
                setIdCotizacion(data[0].IdCotizacion)
                setTxtCantidad(data[0].CantidadCot);
                setTxtPrecio(data[0].Precio);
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
    useEffect(() => {
        
    },);
    //******************************************************************************* */
    const sEditP = async() => {
        Swal.fire({
            title: 'Cargando...',
            text: 'Modificando...',
            didOpen: () => {
                Swal.showLoading();  // Muestra la animación de carga
            }
        });
        const formData = {
            IdCotizacion: IdCotizacion,
            Cantidad:parseFloat(TxtCantidad),
            Precio:parseFloat(TxtPrecio),
        };
        try{
            const ocList = await setCotUpd(formData);
            // Cerrar el loading al recibir la respuesta
            console.log(ocList)
            Swal.close();
            if(ocList){
                Swal.fire("Éxito", "Se Modifico Correctamente", "success");
                setMEdit(false);
                setShDiv(false);
                setIdCotizacion('')
            }
        }catch(error){
            Swal.close();
            Swal.fire("Error", "No se pudo obtener la información", "error");
        }
    }
    //******************************************************************************* */
    //==============================================================================================================
  return (
    <>
      <CContainer fluid>
        <h1>Cotización a Modificar</h1>
        <CRow>
            <CCol xs={12} md={2}>
                <CFormLabel>N° de Cotización </CFormLabel> 
                <CFormInput
                type="text"
                id="txtIdPedido"
                value={IdCotizacion}
                onChange={(e)=> setIdCotizacion(e.target.value)}
                />
            </CCol>
            <CCol xs={12} md={2} style={{marginTop:'30px'}}>
                <CButton color='primary' onClick={getCotizacion_}>
                    <CIcon icon={cilSearch} className="me-2" />
                    Buscar
                </CButton>
            </CCol>
        </CRow>
        {shDiv && (
        <CRow className='mt-4'>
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
            <CCol xs={3}>
                <CFormLabel>Precio</CFormLabel> 
                 <CFormInput
                type="text"
                id="txtPrecio"
                placeholder="0"
                value={TxtPrecio}
                onChange={(e)=> setTxtPrecio(e.target.value)}
                />
            </CCol> 
            <CCol xs={3}>
                <CButton color="primary" onClick={sEditP} >
                    <CIcon icon={cilPen} /> Modificar
                </CButton>
            </CCol>          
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
                <CModalTitle>Cotización N. {IdCotizacion}</CModalTitle>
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
                       <CFormLabel>Precio</CFormLabel> 
                        
                    </CCol>           
                </CRow>
            </CModalBody>
            <CModalFooter>
                <CButton color="primary" onClick={sEditP} >
                    <CIcon icon={cilPen} /> Modificar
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

export default CMod
