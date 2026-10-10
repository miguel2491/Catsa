import React, {useEffect, useState, useRef} from 'react'
import Swal from "sweetalert2";
import ProgressBar from "@ramonak/react-progress-bar";
import DataTable from 'react-data-table-component';
import '../../estilos.css'
import Plantas from '../base/parametros/Plantas'
import FechaI from '../base/parametros/FechaInicio'
import FechaF from '../base/parametros/FechaFinal';
import { getEstadias, convertArrayOfObjectsToCSV } from '../../Utilidades/Funciones';
import {
  CInputGroup,
  CFormInput,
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
import { cilCloudDownload, cilSearch } from '@coreui/icons'
import { format } from 'date-fns';

const REstadias = () => {
    const [plantasSel , setPlantas] = useState('');
    const [vFechaI, setFechaIni] = useState(new Date());
    const [vFechaF, setFechaFin] = useState(new Date());
    const [vModal, setVModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [percentage, setPercentage] = useState(0);
    const [dtEstadias, setEstadias] = useState([]);
    const [fText, setFText] = useState(''); // Estado para el filtro de búsqueda
    const [exOC, setExOc] = useState([]);
    
    //Arrays
    const cFechaI = (fecha) => {
        setFechaIni(fecha);
    };
    const mFcaF = (fcaF) => {
        setFechaFin(fcaF.toLocaleDateString('en-US',opcionesFca));
    };
    const mCambio = (event) => {
        setPlantas(event.target.value);
    };
    const opcionesFca = {
        year: 'numeric', // '2-digit' para el año en dos dígitos
        month: '2-digit',   // 'numeric', '2-digit', 'short', 'long', 'narrow'
        day: '2-digit'   // 'numeric', '2-digit'
    };
    const obtenerDatos = async () => {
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
            
            const fI = format(vFechaI, 'yyyy/MM/dd');
            const fF = format(vFechaF, 'yyyy/MM/dd');
            const dats = await getEstadias(fI,fF, plantasSel);
            console.log(dats)
            if (dats) {
                setEstadias(dats); 
                setExOc(dats)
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
    // Lógica de filtro
    const onFilter = (e) => {
        setFText(e.target.value); // Actualiza el texto del filtro
    };
    const columnsAlkon = [
        {
            name: 'Planta',
            selector: row => row.Planta,
            width:"80px",
        },
        {
            name: 'Fecha Carga',
            selector: row => row.FechaCarga,
            width:"120px",
        },
        {
            name: 'Remisión',
            selector: row => row.Remision,
            width:"120px",
        },
        {
            name: '# Pedido',
            selector: row => row.NoPedido,
            width:"80px",
        },
        {
            name: 'Camión',
            selector: row => row.Camion,
            width:"80px",
        },
        {
            name: 'Cantidad',
            selector: row => row.Cantidad,
            width:"120px",
        },
        {
            name: 'Hora Solicitada',
            selector: row => row.HoraSolicitada,
            width:"120px",
        },
        {
            name: 'Tiempo Carga',
            selector: row => row.TiempoCarga,
            width:"120px",
        },
        {
            name: 'Fin Carga',
            selector: row => row.FinCarga,
            width:"120px",
        },
        {
            name: 'Salida',
            selector: row => row.Salida,
            width:"120px",
        },
        {
            name: 'Salio de Planta',
            selector: row => row.SalioPlanta,
            width:"120px",
        },
        {
            name: 'Llego Obra',
            selector: row => row.LlegoObra,
            width:"120px",
        },
        {
            name: 'Salio de Obra',
            selector: row => row.SalioObra,
            width:"120px",
        },
        {
            name: 'Estadia en Obra',
            selector: row => row.EstadiaObra,
            width:"120px",
        },
        {
            name: 'Regreso a Planta',
            selector: row => row.RegresoPlanta,
            width:"120px",
        },
        {
            name: 'Tiempo Transcurrido',
            selector: row => row.TiempoTranscurrido,
            width:"150px",
        },
        {
            name: 'ODO Inicial',
            selector: row => row.ODOIni,
            width:"120px",
        },
        {
            name: 'ODO Final',
            selector: row => row.ODOFin,
            width:"120px",
        },
        {
            name: 'KM Inicial',
            selector: row => row.KmIni,
            width:"120px",
        },
        {
            name: 'KM Final',
            selector: row => row.KmFin,
            width:"120px",
        },
        {
            name: 'Dirección Entrega',
            selector: row => row.DireccionEntrega,
            width:"400px",
        },
        {
            name: 'Operador',
            selector: row => row.Operador,
            width:"160px",
        },
        {
            name: 'Cliente',
            selector: row => row.Cliente,
            width:"300px",
        },
        {
            name: 'Producto',
            selector: row => row.Producto,
            width:"160px",
        },
        {
            name: 'Bomba',
            selector: row => row.CodBomba,
            width:"100px",
        },
        {
            name: 'Bomba Ext',
            selector: row => row.BombaExt,
            width:"100px",
        },
        {
            name: 'Elemento',
            selector: row => row.Elemento,
            width:"200px",
        },
        {
            name: 'Usuario',
            selector: row => row.UsuarioCreo,
            width:"160px",
        }
    ];
    // Filtrar datos en función del texto de búsqueda
    const fDataAlkon = dtEstadias.filter(item => {

    const matchesText = fText
        ? String(item.Camion ?? '').toLowerCase().includes(fText.toLowerCase()) ||
          String(item.Remision ?? '').toLowerCase().includes(fText.toLowerCase()) ||
          String(item.Operador ?? '').toLowerCase().includes(fText.toLowerCase()) ||
          String(item.Cliente ?? '').toLowerCase().includes(fText.toLowerCase()) ||
          String(item.Producto ?? '').toLowerCase().includes(fText.toLowerCase()) ||
          String(item.UsuarioCreo ?? '').toLowerCase().includes(fText.toLowerCase()) ||
          String(item.NoPedido ?? '').toLowerCase().includes(fText.toLowerCase())
        : true;

        return matchesText;
    });
    //************************************************************************************************************************************************************************************* */
    const downloadCSV = (e) => {
        const link = document.createElement('a');
        let csv = convertArrayOfObjectsToCSV(exOC);
        if (csv == null) return;
    
        const filename = 'ESTADIAS_'+vFechaI+'_'+plantasSel+'.csv';
    
        if (!csv.match(/^data:text\/csv/i)) {
            csv = `data:text/csv;charset=utf-8,${csv}`;
        }
    
        link.setAttribute('href', encodeURI(csv));
        link.setAttribute('download', filename);
        link.click();
    };
    return (
    <>
    <CContainer fluid>
        <h3>Estadias</h3>
            <CRow className='mt-2 mb-2'>
                <CCol xs={6} md={2} lg={2}>
                    <FechaI 
                        vFechaI={vFechaI} 
                        cFechaI={cFechaI} 
                    />
                </CCol>
                <CCol xs={6} md={2}>
                    <FechaF 
                        vFcaF={vFechaF} 
                        mFcaF={mFcaF}
                        className='form-control'
                    />
                </CCol>
                <CCol xs={6} md={2} lg={2}>
                    <Plantas  
                        mCambio={mCambio}
                        plantasSel={plantasSel}
                    />
                </CCol>
                
                <CCol xs={6} md={2} lg={2}>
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
                    <CButton color='primary' className='mt-3' onClick={obtenerDatos}>
                      <CIcon icon={cilSearch} className="me-2" />
                       Buscar
                    </CButton>
                    <CButton color='warning' className='mt-3' onClick={downloadCSV}>
                      <CIcon icon={cilCloudDownload} className="me-2" />
                       Exportar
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
export default REstadias
