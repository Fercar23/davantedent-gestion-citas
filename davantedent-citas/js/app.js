/************************************************************
 * APLICACIÓN DE GESTIÓN DE CITAS - DAVANTEDENT
 * Desarrollo Web en Entorno Cliente
 * Autora: Fernanda Carvalho
 ************************************************************/

/************************************************************
 * CLASE CITA
 * Representa una cita médica de la clínica dental
 ************************************************************/
class Cita {
    constructor(id, fecha, paciente, observaciones) {
        // Identificador único de la cita (timestamp)
        this.id = id;

        // Objeto con los datos de la fecha de la cita
        this.fecha = fecha;

        // Objeto con los datos del paciente
        this.paciente = paciente;

        // Observaciones adicionales
        this.observaciones = observaciones;
    }
}

/************************************************************
 * VARIABLES GLOBALES
 ************************************************************/
let citas = []; // Array donde se almacenan todas las citas

// Referencias a elementos del DOM
const form = document.getElementById("formCita");
const cuerpoTabla = document.getElementById("cuerpoTabla");
const filaVacia = document.getElementById("filaVacia");
const mensajesError = document.getElementById("mensajesError");
const btnActualizar = document.getElementById("btnActualizar");

/************************************************************
 * EVENTOS
 ************************************************************/

// Evento al cargar la página: recuperar citas desde cookies
document.addEventListener("DOMContentLoaded", () => {
    cargarCitasDesdeCookies();
    pintarTabla();
});

// Evento submit del formulario (crear nueva cita)
form.addEventListener("submit", (e) => {
    e.preventDefault(); // Evita el envío tradicional del formulario
    crearCita();
});

// Evento botón actualizar cita
btnActualizar.addEventListener("click", () => {
    actualizarCita();
});

/************************************************************
 * FUNCIÓN PARA CREAR UNA NUEVA CITA
 ************************************************************/
function crearCita() {

    // Limpiar mensajes de error anteriores
    mensajesError.textContent = "";

    const fechaCompleta = document.getElementById("fechaCita").value;
const horaCompleta = document.getElementById("horaCita").value;

// Separar fecha
const [anio, mes, dia] = fechaCompleta.split("-");

// Separar hora
const [hora, minuto] = horaCompleta.split(":");


    const nombre = document.getElementById("nombre").value.trim();
    const apellidos = document.getElementById("apellidos").value.trim();
    const dni = document.getElementById("dni").value.trim();
    const telefono = document.getElementById("telefono").value.trim();
    const fechaNacimiento = document.getElementById("fechaNacimiento").value;
    const observaciones = document.getElementById("observaciones").value.trim();

    // Validar datos del formulario
    if (!validarFormulario(dia, mes, anio, hora, minuto, nombre, apellidos, dni, telefono, fechaNacimiento)) {
        return;
    }

    // Crear objetos fecha y paciente
    const fecha = { dia, mes, anio, hora, minuto };
    const paciente = { nombre, apellidos, dni, telefono, fechaNacimiento };

    // Crear ID único usando timestamp
    const id = Date.now();

    // Crear nueva cita usando POO
    const nuevaCita = new Cita(id, fecha, paciente, observaciones);

    // Añadir cita al array
    citas.push(nuevaCita);

    // Guardar en cookies
    guardarCitasEnCookies();

    // Actualizar tabla
    pintarTabla();

    // Limpiar formulario
    form.reset();

    if (!fechaCompleta || !horaCompleta) {
    errores.push("Debe seleccionar una fecha y una hora disponible.");
}

}

/************************************************************
 * FUNCIÓN PARA VALIDAR EL FORMULARIO
 ************************************************************/
function validarFormulario(dia, mes, anio, hora, minuto, nombre, apellidos, dni, telefono, fechaNacimiento) {

    let errores = [];

    // Validaciones básicas
    if (!dia || !mes || !anio || !hora || !minuto) {
        errores.push("La fecha de la cita es obligatoria.");
    }

    if (nombre === "" || apellidos === "") {
        errores.push("El nombre y los apellidos son obligatorios.");
    }

    if (dni === "") {
        errores.push("El DNI es obligatorio.");
    }

    // Validar teléfono: solo números
    if (!/^[0-9]+$/.test(telefono)) {
        errores.push("El teléfono solo puede contener números.");
    }

    if (!fechaNacimiento) {
        errores.push("La fecha de nacimiento es obligatoria.");
    }

    // Mostrar errores si existen
    if (errores.length > 0) {
        mensajesError.innerHTML = errores.join("<br>");
        return false;
    }

    return true;
}

/************************************************************
 * FUNCIÓN PARA PINTAR LA TABLA DE CITAS
 ************************************************************/
function pintarTabla() {

    // Limpiar tabla
    cuerpoTabla.innerHTML = "";

    // Si no hay citas, mostrar fila "dato vacío"
    if (citas.length === 0) {
        cuerpoTabla.appendChild(filaVacia);
        return;
    }

    // Eliminar fila vacía si existe
    if (filaVacia) {
        filaVacia.remove();
    }

    // Recorrer citas y crear filas
    citas.forEach((cita, index) => {
        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${index + 1}</td>
            <td>${cita.fecha.dia}/${cita.fecha.mes}/${cita.fecha.anio} ${cita.fecha.hora}:${cita.fecha.minuto}</td>
            <td>${cita.paciente.nombre} ${cita.paciente.apellidos}</td>
            <td>${cita.paciente.telefono}</td>
            <td>${cita.observaciones}</td>
            <td>
                <button onclick="cargarCitaEnFormulario(${cita.id})">Modificar</button>
                <button onclick="eliminarCita(${cita.id})">Eliminar</button>
            </td>
        `;

        cuerpoTabla.appendChild(fila);
    });
}

/************************************************************
 * FUNCIÓN PARA ELIMINAR UNA CITA
 ************************************************************/
function eliminarCita(id) {
    citas = citas.filter(cita => cita.id !== id);
    guardarCitasEnCookies();
    pintarTabla();
}

/************************************************************
 * FUNCIÓN PARA CARGAR UNA CITA EN EL FORMULARIO
 * 
 ************************************************************/
function cargarCitaEnFormulario(id) {

    // Recuperar desde LocalStorage (exigência do enunciado)
    const citasStorage = JSON.parse(localStorage.getItem("citas")) || [];
    const cita = citasStorage.find(c => c.id === id);
    if (!cita) return;

    // Guardar ID oculto
    document.getElementById("idCita").value = cita.id;

    // Reconstruir fecha YYYY-MM-DD
    const fechaFormateada = `${cita.fecha.anio}-${cita.fecha.mes.padStart(2, "0")}-${cita.fecha.dia.padStart(2, "0")}`;
    document.getElementById("fechaCita").value = fechaFormateada;

    // Reconstruir hora HH:MM
    document.getElementById("horaCita").value = `${cita.fecha.hora}:${cita.fecha.minuto}`;

    // Datos del paciente
    document.getElementById("nombre").value = cita.paciente.nombre;
    document.getElementById("apellidos").value = cita.paciente.apellidos;
    document.getElementById("dni").value = cita.paciente.dni;
    document.getElementById("telefono").value = cita.paciente.telefono;
    document.getElementById("fechaNacimiento").value = cita.paciente.fechaNacimiento;
    document.getElementById("observaciones").value = cita.observaciones;

    // Activar modo edición
    document.getElementById("btnActualizar").disabled = false;
}



/************************************************************
 * FUNCIÓN PARA ACTUALIZAR UNA CITA EXISTENTE
 ************************************************************/
function actualizarCita() {

    const id = Number(document.getElementById("idCita").value);
    const indice = citas.findIndex(c => c.id === id);
    if (indice === -1) return;

    // Obtener fecha y hora seleccionadas
    const fechaCompleta = document.getElementById("fechaCita").value;
    const horaCompleta = document.getElementById("horaCita").value;

    if (!fechaCompleta || !horaCompleta) {
        alert("Debe seleccionar una fecha y una hora.");
        return;
    }

    const [anio, mes, dia] = fechaCompleta.split("-");
    const [hora, minuto] = horaCompleta.split(":");

    // Actualizar objeto existente
    citas[indice] = new Cita(
        id, // ❗ SE MANTIENE EL MISMO ID
        { dia, mes, anio, hora, minuto },
        {
            nombre: document.getElementById("nombre").value.trim(),
            apellidos: document.getElementById("apellidos").value.trim(),
            dni: document.getElementById("dni").value.trim(),
            telefono: document.getElementById("telefono").value.trim(),
            fechaNacimiento: document.getElementById("fechaNacimiento").value
        },
        document.getElementById("observaciones").value.trim()
    );

    // Guardar cambios
    guardarCitasEnCookies();
    pintarTabla();

    // Resetear formulario
    form.reset();
    document.getElementById("btnActualizar").disabled = true;
}

/************************************************************
 * GESTIÓN DE COOKIES
 ************************************************************/
function guardarCitasEnCookies() {
    // Guardar en cookies 
    document.cookie = "citas=" + encodeURIComponent(JSON.stringify(citas)) + "; path=/";

    // Guardar también en LocalStorage 
    localStorage.setItem("citas", JSON.stringify(citas));
}

function cargarCitasDesdeCookies() {
    const cookies = document.cookie.split(";");

    cookies.forEach(cookie => {
        const [nombre, valor] = cookie.split("=");

        if (nombre.trim() === "citas") {
            citas = JSON.parse(decodeURIComponent(valor));
        }
    });
}
function obtenerHorariosOcupados(fechaSeleccionada) {

    // Convertir fecha seleccionada a formato comparable
    const [anio, mes, dia] = fechaSeleccionada.split("-");

    // Recuperar citas desde cookies
    const citasStorage = JSON.parse(localStorage.getItem("citas")) || [];

    // Filtrar citas de la misma fecha
    const citasMismaFecha = citasStorage.filter(c =>
        c.fecha.anio === anio &&
        c.fecha.mes === mes &&
        c.fecha.dia === dia
    );

    // Devolver solo horas ocupadas
    return citasMismaFecha.map(c => `${c.fecha.hora}:${c.fecha.minuto}`);
}
/************************************************************
 * HORARIOS DISPONIBLES POR DEFECTO
 ************************************************************/
const horariosDisponibles = [
    "08:00", "09:00", "10:00", "11:00",
    "12:00", "13:00", "15:00", "16:00", "17:00"
];

const fechaInput = document.getElementById("fechaCita");
const horaSelect = document.getElementById("horaCita");

/************************************************************
 * EVENTO: CUANDO SE SELECCIONA UNA FECHA
 ************************************************************/
fechaInput.addEventListener("change", () => {
    cargarHorariosDisponibles();
});

/************************************************************
 * FUNCIÓN PARA CARGAR HORARIOS
 ************************************************************/
function cargarHorariosDisponibles() {

    const fechaSeleccionada = document.getElementById("fechaCita").value;

    // Limpiar select
    horaSelect.innerHTML = '<option value="">Seleccione una hora</option>';

    if (!fechaSeleccionada) return;

    // Obtener horarios ocupados para esa fecha
    const horariosOcupados = obtenerHorariosOcupados(fechaSeleccionada);

    horariosDisponibles.forEach(hora => {

        // Si la hora NO está ocupada, se muestra
        if (!horariosOcupados.includes(hora)) {
            const option = document.createElement("option");
            option.value = hora;
            option.textContent = hora;
            horaSelect.appendChild(option);
        }
    });

    // Si no quedan horarios disponibles
    if (horaSelect.options.length === 1) {
        const option = document.createElement("option");
        option.textContent = "No hay horarios disponibles";
        option.disabled = true;
        horaSelect.appendChild(option);
    }
}



