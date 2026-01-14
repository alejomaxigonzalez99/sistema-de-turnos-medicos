let turnos = [];
let contadorTurnos = 1;

function cargarDatos() {
    const datosGuardados = localStorage.getItem('turnos');
    const contadorGuardado = localStorage.getItem('contadorTurnos');
    
    if (datosGuardados) {
        turnos = JSON.parse(datosGuardados);
    }
    
    if (contadorGuardado) {
        contadorTurnos = parseInt(contadorGuardado);
    }
}

function guardarDatos() {
    localStorage.setItem('turnos', JSON.stringify(turnos));
    localStorage.setItem('contadorTurnos', contadorTurnos);
}

function mostrarMensaje(texto, tipo) {
    const mensaje = document.getElementById('mensaje');
    mensaje.textContent = texto;
    mensaje.className = 'mensaje ' + tipo;
    mensaje.style.display = 'block';
    
    setTimeout(() => {
        mensaje.style.display = 'none';
    }, 3000);
}

function limpiarFormulario() {
    document.getElementById('nombre').value = '';
    document.getElementById('edad').value = '';
    document.getElementById('sintomas').value = '';
    document.getElementById('prioridad').value = 'Normal';
}

function validarFormulario(nombre, edad, sintomas) {
    if (nombre.trim() === '') {
        mostrarMensaje('El nombre es obligatorio', 'error');
        return false;
    }
    
    if (edad === '' || edad < 1 || edad > 120) {
        mostrarMensaje('La edad debe estar entre 1 y 120 años', 'error');
        return false;
    }
    
    if (sintomas.trim() === '') {
        mostrarMensaje('Debe describir los síntomas', 'error');
        return false;
    }
    
    return true;
}

function registrarTurno() {
    const nombre = document.getElementById('nombre').value;
    const edad = parseInt(document.getElementById('edad').value);
    const sintomas = document.getElementById('sintomas').value;
    const prioridad = document.getElementById('prioridad').value;
    
    if (!validarFormulario(nombre, edad, sintomas)) {
        return;
    }
    
    const nuevoTurno = {
        numero: contadorTurnos,
        nombre: nombre.trim(),
        edad: edad,
        sintomas: sintomas.trim(),
        prioridad: prioridad,
        estado: 'Pendiente'
    };
    
    turnos.push(nuevoTurno);
    contadorTurnos++;
    
    guardarDatos();
    mostrarMensaje('Turno #' + nuevoTurno.numero + ' registrado correctamente', 'exito');
    limpiarFormulario();
    mostrarTurnos();
}

function ordenarTurnos() {
    let pendientes = turnos.filter(t => t.estado === 'Pendiente');
    let urgentes = pendientes.filter(t => t.prioridad === 'Urgente');
    let normales = pendientes.filter(t => t.prioridad === 'Normal');
    let atendidos = turnos.filter(t => t.estado === 'Atendido');
    
    return [...urgentes, ...normales, ...atendidos];
}

function mostrarTurnos() {
    const lista = document.getElementById('listaTurnos');
    const turnosOrdenados = ordenarTurnos();
    
    if (turnosOrdenados.length === 0) {
        lista.innerHTML = '<p class="vacio">No hay turnos registrados</p>';
        return;
    }
    
    lista.innerHTML = '';
    
    for (let i = 0; i < turnosOrdenados.length; i++) {
        const turno = turnosOrdenados[i];
        const div = document.createElement('div');
        
        let clases = 'turno ';
        if (turno.estado === 'Atendido') {
            clases += 'atendido';
        } else if (turno.prioridad === 'Urgente') {
            clases += 'urgente';
        } else {
            clases += 'normal';
        }
        
        div.className = clases;
        
        let badgeClass = turno.estado === 'Atendido' ? 'badge-atendido' : 
                        (turno.prioridad === 'Urgente' ? 'badge-urgente' : 'badge-normal');
        
        div.innerHTML = `
            <div class="turno-info">
                <div class="turno-numero">Turno #${turno.numero}
                    <span class="badge ${badgeClass}">${turno.estado === 'Atendido' ? 'Atendido' : turno.prioridad}</span>
                </div>
                <div class="turno-datos">
                    <strong>${turno.nombre}</strong> - ${turno.edad} años - ${turno.sintomas}
                </div>
            </div>
        `;
        
        lista.appendChild(div);
    }
}

function atenderTurno() {
    let turnoAAtender = null;
    
    for (let i = 0; i < turnos.length; i++) {
        if (turnos[i].estado === 'Pendiente' && turnos[i].prioridad === 'Urgente') {
            turnoAAtender = turnos[i];
            break;
        }
    }
    
    if (!turnoAAtender) {
        for (let i = 0; i < turnos.length; i++) {
            if (turnos[i].estado === 'Pendiente' && turnos[i].prioridad === 'Normal') {
                turnoAAtender = turnos[i];
                break;
            }
        }
    }
    
    if (!turnoAAtender) {
        mostrarMensaje('No hay turnos pendientes para atender', 'error');
        return;
    }
    
    turnoAAtender.estado = 'Atendido';
    guardarDatos();
    mostrarMensaje('Turno #' + turnoAAtender.numero + ' de ' + turnoAAtender.nombre + ' atendido', 'exito');
    mostrarTurnos();
}

function limpiarAtendidos() {
    const pendientes = turnos.filter(t => t.estado === 'Pendiente');
    
    if (pendientes.length === turnos.length) {
        mostrarMensaje('No hay turnos atendidos para eliminar', 'error');
        return;
    }
    
    turnos = pendientes;
    guardarDatos();
    mostrarMensaje('Turnos atendidos eliminados', 'exito');
    mostrarTurnos();
}

document.getElementById('btnRegistrar').addEventListener('click', registrarTurno);
document.getElementById('btnAtender').addEventListener('click', atenderTurno);
document.getElementById('btnLimpiar').addEventListener('click', limpiarAtendidos);

cargarDatos();
mostrarTurnos();
