import React, {useEffect, useState, useRef} from 'react'
import '../../../estilos.css';
import Swal from "sweetalert2";
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import "sweetalert2/dist/sweetalert2.min.css";
import DataTable from 'react-data-table-component';
import "react-datepicker/dist/react-datepicker.css";
import 'rc-time-picker/assets/index.css';
import { useNavigate } from "react-router-dom";
import { GetClienteObraI,convertArrayOfObjectsToCSV, getAsesores, getAsesoresClientes, getObrasClientes} from '../../../Utilidades/Funciones';
import {
  CFormSelect,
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
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilCloudDownload,
  cilFile,
  cilPlus,
  cilSearch,
} from '@coreui/icons'
import { generarPDF } from "./../../utils/CotizacionPDF";

import BuscadorDT from '../../base/parametros/BuscadorDT'
import Plantas from '../../base/parametros/Plantas'
import { Rol } from '../../../Utilidades/Roles'
import { jsPDF } from "jspdf";

const AClientes = () => {    
    const navigate = useNavigate();
    const [plantasSel , setPlantas] = useState('');
    const [posts, setPosts] = useState([]);
    //--------------- MODALS ---------------------------------
    const [mNCliente, setMNCliente] = useState(false);
    //------------------Shows---------------------------------
    const [shDiv, setShDiv] = useState(false);
    const [shDivM, setShDivM] = useState(false);
    //Cliente
    const[n_cliente, setNClie] = useState("");
    const[n_obra, setNObra] = useState("");
    const[txtNombre, setTxtNombre] = useState("");
    const[txtAsesor, setTxtAsesor] = useState("");
    //--DT Clientes
    const [dtAsesores, setDTAsesores] = useState([]);
    const [dtAsesoresF, setDTAsesoresF] = useState([]);
    const [dtClientes, setDTClientes] = useState([]);
    const [dtObras, setDTObras] = useState([]);
    //EXTRAS
    const [dtNCliente, setDTNCliente] = useState([]);
    //--------------------------- Buscador --------------------------------------
    const [fText, setFText] = useState(''); // Estado para el filtro de búsqueda
    const [vBPlanta, setBPlanta] = useState('');
    // ROLES
    const userIsAdmin = Rol('Admin');
    useEffect(()=>{    
        if(plantasSel.length > 0)
        {
            _fAsesor(plantasSel);
        }
        _getAsesores();
    },[plantasSel]);
    //-----------------------------------------------------------------------------------
    const mCambio = (event) => {
        const pla = event.target.value; 
        setPlantas(pla);
    };
    const mAsesor = (event) => {
        const cmn = event.target.value; 
        setTxtAsesor(cmn);
    };
    //---------------------------- BOTONS --------------------------------------------
    const btnBuscar = async() =>{
        setShDiv(true);
        Swal.fire({
          title: 'Cargando...',
          text: 'Estamos obteniendo la información...',
          didOpen: () => {
              Swal.showLoading();  // Muestra la animación de carga
          }
        });
        try {
          // Llamada a la API
            const rClientes = await getAsesoresClientes(txtAsesor);
            Swal.close();
            if (rClientes) {
              setDTClientes(rClientes);  // Procesar la respuesta
              setShDiv(true);
            } else {
                Swal.close();
                Swal.fire("Error", "Ocurrió un error, vuelve a intentar", "error");
            }
        } catch (error) {
            // Cerrar el loading y mostrar el error
            Swal.close();
            Swal.fire("Error", "No se pudo obtener la información", "error");
        }    
    }
    const btnBuscarObra = async(ncliente) =>{
        Swal.fire({
          title: 'Cargando...',
          text: 'Estamos obteniendo la información...',
          didOpen: () => {
              Swal.showLoading();  // Muestra la animación de carga
          }
        });
        try {
            const rObras = await getObrasClientes(ncliente);
            Swal.close();
            if (rObras) {
              setDTObras(rObras);  // Procesar la respuesta
              setShDivM(true);
            } else {
                Swal.close();
                Swal.fire("Error", "Ocurrió un error, vuelve a intentar", "error");
            }
        } catch (error) {
            // Cerrar el loading y mostrar el error
            Swal.close();
            Swal.fire("Error", "No se pudo obtener la información", "error");
        }    
    }
    const _getAsesores = async() =>{
        try{
            const cotC = await getAsesores();
            setDTAsesores(cotC);
        }catch(error){
            Swal.close();
            Swal.fire("Error", "No se pudo obtener la información", "error");
        }
    }
    const _fAsesor = async() =>{
        const asesoresFiltrados = dtAsesores.filter(a => a.IdPlanta === plantasSel && a.MobileAlias && typeof a.MobileAlias === 'string' && a.MobileAlias.trim() !== '');
        setDTAsesoresF(asesoresFiltrados);
    }    
    //--------------------------- COLS -----------------------------------------------
    const colClie = [
        {
            name: 'OBRAS',
            sortable:true,
            width:"120px",
            cell: (row) => {    
                return (
                <div>
                    <CRow>
                        <CCol xs={3} md={3} lg={3}>
                        <CButton
                            style={{ color: 'white' }}
                            color="primary"
                            onClick={() => btnBuscarObra(row.NoCliente)}
                            size="sm"
                            className="me-2"
                            title="Consulta"
                        >
                            <CIcon icon={cilFile} />
                        </CButton>
                        </CCol>
                    </CRow>
                </div>
                );
            },
        },
        {
            name: 'No. CLIENTE',
            sortable:true,
            selector: row => row.NoCliente,
            width:"150px",
        },
        {
            name: 'RFC',
            selector: row => row.RFC,
            sortable:true,
            width:"150px",
        },{
            name: 'NOMBRE',
            selector: row => {
                const vendedor = row.Nombre
                if (vendedor === null || vendedor === undefined) {
                    return "No disponible";
                }
                if (typeof vendedor === 'object') {
                    return "-"; // O cualquier mensaje que prefieras
                }
                return vendedor;
            },
        },{
            name: 'CALLE',
            selector: row => {
                var ncliente = row.Calle
                if (ncliente === null || ncliente === undefined) {
                ncliente =  "-";
                }
                if (typeof ncliente === 'object') {
                ncliente = "-"; // O cualquier mensaje que prefieras
                }
                var nombreCliente = row.Cliente
                if (nombreCliente === null || nombreCliente === undefined) {
                nombreCliente = "-";
                }
                if (typeof nombreCliente === 'object') {
                nombreCliente = "-"; // O cualquier mensaje que prefieras
                }
                return ncliente+" "+nombreCliente;
            },
            sortable:true,
            width:"300px",
        },{
            name: 'NÚMERO',
            selector: row => {
                var numero = row.Numero
                if (numero === null || numero === undefined) {
                numero = "No disponible";
                }
                return numero;
            },
            sortable:true,
            width:"120px",
        },
        {
            name: 'COLONIA',
            selector: row => {
                var Direccion = row.Colonia
                if (Direccion === null || Direccion === undefined) {
                    Direccion = "-";
                }
                if (typeof Direccion === 'object') {
                    Direccion = "-"; // O cualquier mensaje que prefieras
                }
                return Direccion;
            },
            sortable:true,
            width:"200px",
        },
        {
            name: 'MUNICIPIO',
            selector: row => {
                var ncliente = row.Municipio
                if (ncliente === null || ncliente === undefined) {
                    ncliente =  "-";
                }
                if (typeof ncliente === 'object') {
                    ncliente = "-"; // O cualquier mensaje que prefieras
                }
                return ncliente;
            },
            sortable:true,
            width:"200px",
        },
        {
            name: 'ESTADO',
            selector: row => {
                const edo = row.Estado;
                if (edo === null || edo === undefined) {
                return "No disponible";
                }
                if (typeof edo === 'object') {
                return "Sin Estado"; // O cualquier mensaje que prefieras
                }
                return edo;
            },
            sortable:true,
            width:"100px",
        },    
        {
            name: 'CÓDIGO POSTAL',
            selector: row => {
                const actualizo = row.CodigoPostal
                if (actualizo === null || actualizo === undefined) {
                    return "No disponible";
                }
                if (typeof actualizo === 'object') {
                    return "-"; // O cualquier mensaje que prefieras
                }
                return actualizo;
            },
            sortable:true,
            width:"200px",
        },
        {
            name: 'TELÉFONO',
            selector: row => {
                const actualizo = row.Telefono
                if (actualizo === null || actualizo === undefined) {
                    return "No disponible";
                }
                if (typeof actualizo === 'object') {
                    return "-"; // O cualquier mensaje que prefieras
                }
                return actualizo;
            },
            sortable:true,
            width:"200px",
        },
        {
            name: 'TELÉFONO 2',
            selector: row => {
                const autorizo = row.Telefono2
                if (autorizo === null || autorizo === undefined) {
                return "No disponible";
                }
                if (typeof autorizo === 'object') {
                return "-"; // O cualquier mensaje que prefieras
                }
                return autorizo;
            },
            sortable:true,
            width:"200px",
        },
        {
            name: 'COMENTARIO',
            selector: row => {
                const autorizo = row.Comentario
                if (autorizo === null || autorizo === undefined) {
                return "No disponible";
                }
                if (typeof autorizo === 'object') {
                return "-"; // O cualquier mensaje que prefieras
                }
                return autorizo;
            },
            sortable:true,
            width:"300px",
        },
    ];
    const colObra = [
        {
            name: 'No. OBRA',
            sortable:true,
            selector: row => row.NoObra,
            width:"150px",
        },
        {
            name: 'OBRA',
            selector: row => row.Obra,
            sortable:true,
            width:"150px",
        },{
            name: 'DIRECCIÓN',
            selector: row => {
                const vendedor = row.Region+','+row.Direccion+','+row.Localidad
                if (vendedor === null || vendedor === undefined) {
                    return "No disponible";
                }
                if (typeof vendedor === 'object') {
                    return "-"; // O cualquier mensaje que prefieras
                }
                return vendedor;
            },
        },{
            name: 'VENDEDOR',
            selector: row => {
                var ncliente = row.Vendedor
                if (ncliente === null || ncliente === undefined) {
                    ncliente =  "-";
                }
                if (typeof ncliente === 'object') {
                    ncliente = "-"; // O cualquier mensaje que prefieras
                }
                return ncliente;
            },
            sortable:true,
            width:"300px",
        },{
            name: 'PLANTA',
            selector: row => {
                var numero = row.Planta
                if (numero === null || numero === undefined) {
                    numero = "No disponible";
                }
                return numero;
            },
            sortable:true,
            width:"120px",
        },
        {
            name: 'FECHA CREACIÓN',
            selector: row => {
                const fecha = row.FechaCreacion;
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
    ];    
    //--------------------------------------------------------------------------------
    // Buscador
    //************************************************************************************************************************************************************************** */
    // Función de búsqueda
    const onFindBusqueda = (e) => {
        setBPlanta(e.target.value);
        setFText(e.target.value);
    };
    const fBusqueda = () => {
        if(vBPlanta.length != 0){
            const valFiltrados = dtClientes.filter(dtClientes => 
            dtClientes.Planta.includes(vBPlanta) // Filtra los clientes por el número de cliente
            );
            setDTClientes(valFiltrados);
        }else{
            btnBuscar()
        }
    };
    const fCliente = dtClientes.filter(item => {
        // Filtrar por planta, interfaz y texto de búsqueda
        return item.NoCliente.toString().includes(fText) || item.Nombre.toString().includes(fText);
    });
    //************************* HANDLE*************************************************************** */
    const hn_cli = (e) =>{
        setNClie(e.target.value)
    };
    const hn_obra = (e) =>{
        setNObra(e.target.value)
    };
    //******************************************************** */
    // Descargar CSV
    const downloadCSV = () => {
        const link = document.createElement('a');
        let csv = convertArrayOfObjectsToCSV(dtClientes);
        if (csv == null) return;
        const filename = 'Clientes.csv';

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
      <h1>Clientes por Asesor</h1>
      <CRow className='mt-3 mb-3'>
        <CCol xs={3} md={3}>
          <Plantas  
            mCambio={mCambio}
            plantasSel={plantasSel}
          />
        </CCol>
        <CCol xs={3} md={3}>
            <label>Asesor</label>
            <div className='mt-2'>
                <CFormSelect aria-label="Selecciona" id="cmbAsesor" value={txtAsesor} onChange={mAsesor}>
                    <option value="" >Selecciona...</option>
                    {dtAsesoresF.map(item => (
                        <option key={item.MobileAlias} value={item.MobileAlias}>
                        {item.UserName}
                        </option>
                    ))}
                </CFormSelect>
            </div>
        </CCol>
        <CCol xs={3} md={3} className='mt-4'>
            <CButton color='info' style={{"color":"white"}} onClick={btnBuscar} > 
                <CIcon icon={cilSearch} />
                {' '}Buscar
            </CButton>
            <CButton color='warning' style={{"color":"white"}} onClick={downloadCSV}>
                <CIcon icon={cilCloudDownload} className="me-2" />
                Exportar
            </CButton>
        </CCol>        
        <CCol xs={3} md={3}>
            <BuscadorDT value={vBPlanta} onChange={onFindBusqueda} onSearch={fBusqueda} />
        </CCol>
      </CRow>
      {shDiv && (
        <>
        <CRow className='mt-4 mb-4' id="divTb">
          <DataTable
            columns={colClie}
            data={fCliente}
            pagination
            persistTableHead
            subHeader
          />
        </CRow>
       
        </>
      )}
       {/* Modal Nuevo Cliente */}
          <CModal
            backdrop="static"
            visible={shDivM}
            onClose={() => setShDivM(false)}
            size='xl'
          >
          <CModalHeader>
            <CModalTitle>Nuevo Cliente</CModalTitle>
          </CModalHeader>
          <CModalBody>
            <CRow className='mt-2 mb-2'>
                <DataTable
                    columns={colObra}
                    data={dtObras}
                    pagination
                    persistTableHead
                    subHeader
                />
            </CRow>
          </CModalBody>
          <CModalFooter>
            <CButton color="secondary" onClick={() => setShDivM(false)}>
              Cerrar
            </CButton>
          </CModalFooter>
          </CModal>
    </CContainer>
    </>
  )
}

export default AClientes
