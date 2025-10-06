import { obtenerFichas } from './fichasADSO.js';
import { obtenerAprendicesFicha } from './aprendicesFicha.js';
import { validarIngreso } from './validaringreso.js';

// Gestión de rutas y autenticación
function manejarRutas() {
    const usuario = localStorage.getItem("usuario");
    const paginaActual = window.location.pathname.split('/').pop();
    
    if (paginaActual === 'index.html' || paginaActual === '') {
        if (usuario) {
            window.location.href = 'juiciosAprendicesFicha.html';
        }
    } else if (paginaActual === 'juiciosAprendicesFicha.html') {
        if (!usuario) {
            window.location.href = 'index.html';
        } else {
            inicializarAplicacion();
        }
    }
}

// Inicialización de la aplicación principal
function inicializarAplicacion() {
    const usuario = localStorage.getItem("usuario");
    document.getElementById('nombreUsuario').textContent = usuario;
    
    configurarEventos();
    cargarFichas();
}

// Configuración de eventos
function configurarEventos() {
    document.getElementById('btnSalir').addEventListener('click', cerrarSesion);
    document.getElementById('selectFicha').addEventListener('change', manejarCambioFicha);
    document.getElementById('selectAprendiz').addEventListener('change', manejarCambioAprendiz);
}

// Cargar fichas en el selector
async function cargarFichas() {
    try {
        const fichas = await obtenerFichas();
        const selectFicha = document.getElementById('selectFicha');
        
        selectFicha.innerHTML = '<option value="">-- seleccionar ficha --</option>';
        
        fichas.forEach(ficha => {
            const option = document.createElement('option');
            option.value = ficha.url;
            option.textContent = ficha.codigo;
            selectFicha.appendChild(option);
        });
    } catch (error) {
        console.error('Error cargando fichas:', error);
    }
}

// Manejar cambio de ficha
async function manejarCambioFicha(event) {
    const urlFicha = event.target.value;
    const selectAprendiz = document.getElementById('selectAprendiz');
    
    // Limpiar datos anteriores
    selectAprendiz.innerHTML = '<option value="">-- seleccionar aprendiz --</option>';
    selectAprendiz.disabled = true;
    limpiarDatosAprendiz();
    limpiarTablaJuicios();
    
    if (urlFicha) {
        await cargarAprendices(urlFicha);
    }
}

// Cargar aprendices de la ficha seleccionada
async function cargarAprendices(urlFicha) {
    try {
        const datos = await obtenerAprendicesFicha(urlFicha);
        const selectAprendiz = document.getElementById('selectAprendiz');
        
        // Obtener aprendices únicos
        const aprendicesUnicos = obtenerAprendicesUnicos(datos);
        
        aprendicesUnicos.forEach(aprendiz => {
            const option = document.createElement('option');
            option.value = JSON.stringify(aprendiz);
            option.textContent = `${aprendiz["Número de Documento"]} - ${aprendiz.Nombre} ${aprendiz.Apellidos}`;
            selectAprendiz.appendChild(option);
        });
        
        selectAprendiz.disabled = false;
        
        // Guardar datos para uso posterior
        sessionStorage.setItem('datosFichaActual', JSON.stringify(datos));
        
    } catch (error) {
        console.error('Error cargando aprendices:', error);
    }
}

// Obtener aprendices únicos por documento
function obtenerAprendicesUnicos(datos) {
    const aprendicesMap = new Map();
    
    datos.forEach(item => {
        const documento = item["Número de Documento"];
        if (!aprendicesMap.has(documento)) {
            aprendicesMap.set(documento, {
                "Número de Documento": documento,
                "Nombre": item.Nombre,
                "Apellidos": item.Apellidos,
                "Estado": item.Estado,
                "PROGRAMA": item.PROGRAMA
            });
        }
    });
    
    return Array.from(aprendicesMap.values());
}

// Manejar cambio de aprendiz
function manejarCambioAprendiz(event) {
    const aprendizSeleccionado = event.target.value;
    
    if (!aprendizSeleccionado) {
        limpiarDatosAprendiz();
        limpiarTablaJuicios();
        return;
    }
    
    const aprendiz = JSON.parse(aprendizSeleccionado);
    const datosFicha = JSON.parse(sessionStorage.getItem('datosFichaActual'));
    
    mostrarDatosAprendiz(aprendiz);
    mostrarJuiciosAprendiz(aprendiz, datosFicha);
}

// Mostrar datos del aprendiz
function mostrarDatosAprendiz(aprendiz) {
    document.getElementById('resumenJuicios').innerHTML = `
        <p><strong>Programa:</strong> ${aprendiz.PROGRAMA || 'No disponible'}</p>
        <p><strong>Nombres:</strong> ${aprendiz.Nombre || ''}</p>
        <p><strong>Apellidos:</strong> ${aprendiz.Apellidos || ''}</p>
        <p><strong>Estado:</strong> ${aprendiz.Estado || ''}</p>
    `;
}

// Mostrar juicios del aprendiz
function mostrarJuiciosAprendiz(aprendiz, datosFicha) {
    const juiciosAprendiz = datosFicha.filter(item => 
        item["Número de Documento"] === aprendiz["Número de Documento"]
    );
    
    const evaluados = juiciosAprendiz.filter(item => 
        item["Juicio de Evaluación"] !== "POR EVALUAR"
    ).length;
    
    const porEvaluar = juiciosAprendiz.length - evaluados;
    
    // Actualizar resumen
    const resumen = document.getElementById('resumenJuicios');
    resumen.innerHTML += `
        <p><strong>Juicios Evaluados:</strong> ${evaluados}</p>
        <p><strong>Juicios por Evaluar:</strong> ${porEvaluar}</p>
    `;
    
    // Llenar tabla
    llenarTablaJuicios(juiciosAprendiz);
}

// Llenar tabla de juicios
function llenarTablaJuicios(juicios) {
    const tabla = document.getElementById('tablaJuicios');
    
    // Crear encabezados
    tabla.innerHTML = `
        <thead>
            <tr>
                <th>Competencia</th>
                <th>Resultado de Aprendizaje</th>
                <th>Juicio de Evaluación</th>
                <th>Instructor que Evaluó</th>
            </tr>
        </thead>
        <tbody>
            ${juicios.map(juicio => `
                <tr>
                    <td>${juicio.Competencia || ''}</td>
                    <td>${juicio["Resultado de Aprendizaje"] || ''}</td>
                    <td>${juicio["Juicio de Evaluación"] || ''}</td>
                    <td>${juicio["Funcionario que registro el juicio evaluativo"]?.trim() || 'No asignado'}</td>
                </tr>
            `).join('')}
        </tbody>
    `;
}

// Limpiar datos del aprendiz
function limpiarDatosAprendiz() {
    document.getElementById('resumenJuicios').innerHTML = '';
}

// Limpiar tabla de juicios
function limpiarTablaJuicios() {
    document.getElementById('tablaJuicios').innerHTML = '';
}

// Cerrar sesión
function cerrarSesion() {
    if (confirm('¿Está seguro de que desea cerrar sesión?')) {
        localStorage.removeItem('usuario');
        sessionStorage.removeItem('datosFichaActual');
        window.location.href = 'index.html';
    }
}

// Inicializar aplicación de login
function inicializarLogin() {
    const formIngreso = document.getElementById('formIngreso');
    const mensajeError = document.getElementById('mensajeError');
    
    formIngreso.addEventListener('submit', function(event) {
        event.preventDefault();
        
        const usuario = document.getElementById('usuario').value;
        const contrasena = document.getElementById('contrasena').value;
        
        if (validarIngreso(usuario, contrasena)) {
            window.location.href = 'juiciosAprendicesFicha.html';
        } else {
            mensajeError.textContent = 'Usuario o contraseña incorrectos';
            mensajeError.style.color = 'red';
        }
    });
}

// Inicialización basada en la página actual
document.addEventListener('DOMContentLoaded', function() {
    const paginaActual = window.location.pathname.split('/').pop();
    
    if (paginaActual === 'index.html' || paginaActual === '') {
        inicializarLogin();
    } else {
        manejarRutas();
    }
});