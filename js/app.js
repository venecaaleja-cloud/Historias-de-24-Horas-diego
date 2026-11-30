/* =========================================================
   app.js
   Lógica principal: pinta la lista, maneja el visor
   y conecta los eventos de la interfaz.
   ========================================================= */

// ---------- Referencias del DOM ----------
const listaHistorias = document.getElementById("listaHistorias");
const botonSubir = document.getElementById("botonSubir");
const inputImagen = document.getElementById("inputImagen");
const mensajeVacio = document.getElementById("mensajeVacio");

const visor = document.getElementById("visor");
const visorImagen = document.getElementById("visorImagen");
const botonCerrar = document.getElementById("botonCerrar");
const zonaIzquierda = document.getElementById("zonaIzquierda");
const zonaDerecha = document.getElementById("zonaDerecha");
const barraProgreso = document.getElementById("barraProgreso");

// ---------- Estado del visor ----------
let historiasActuales = [];
let indiceActual = 0;
let temporizador = null;
let intervaloProgreso = null;
const DURACION_HISTORIA = 5000; // 5 segundos por historia

// =========================================================
// 1. PINTAR LA LISTA DE HISTORIAS
// =========================================================
function pintarHistorias() {
    // Eliminar tarjetas anteriores (dejando el botón +)
    const tarjetasViejas = listaHistorias.querySelectorAll(".tarjeta-historia");
    tarjetasViejas.forEach(function (t) {
        t.remove();
    });

    historiasActuales = obtenerHistorias();

    // Mostrar u ocultar el mensaje de vacío
    mensajeVacio.style.display = historiasActuales.length === 0 ? "block" : "none";

    historiasActuales.forEach(function (historia, indice) {
        const tarjeta = document.createElement("div");
        tarjeta.className = "tarjeta-historia";

        // Contenedor con borde degradado
        const circulo = document.createElement("div");
        circulo.className = "circulo";

        const img = document.createElement("img");
        img.src = historia.imagen;
        img.alt = "Historia";
        circulo.appendChild(img);

        // Botón para borrar
        const botonBorrar = document.createElement("button");
        botonBorrar.className = "borrar";
        botonBorrar.textContent = "✕";
        botonBorrar.title = "Eliminar historia";

        // Eventos
        circulo.addEventListener("click", function () {
            abrirVisor(indice);
        });

        botonBorrar.addEventListener("click", function (evento) {
            evento.stopPropagation(); // evita que se abra el visor
            eliminarHistoria(historia.id);
            pintarHistorias();
        });

        tarjeta.appendChild(circulo);
        tarjeta.appendChild(botonBorrar);
        listaHistorias.appendChild(tarjeta);
    });
}

// =========================================================
// 2. SUBIR UNA NUEVA HISTORIA
// =========================================================
botonSubir.addEventListener("click", function () {
    inputImagen.click();
});

inputImagen.addEventListener("change", async function (evento) {
    const archivo = evento.target.files[0];
    if (!archivo) return;

    if (!archivo.type.startsWith("image/")) {
        alert("Solo se permiten imágenes.");
        return;
    }

    try {
        const base64 = await convertirImagenABase64(archivo);
        agregarHistoria(base64);
        pintarHistorias();
    } catch (error) {
        console.error(error);
        alert("Hubo un error al procesar la imagen.");
    }

    // Limpiar input para poder subir la misma imagen otra vez
    inputImagen.value = "";
});

// =========================================================
// 3. VISOR DE HISTORIAS
// =========================================================
function abrirVisor(indice) {
    historiasActuales = obtenerHistorias();
    if (historiasActuales.length === 0) return;

    indiceActual = indice;
    visor.classList.add("activo");
    mostrarHistoriaActual();
}

function cerrarVisor() {
    visor.classList.remove("activo");
    clearTimeout(temporizador);
    clearInterval(intervaloProgreso);
}

function mostrarHistoriaActual() {
    const historia = historiasActuales[indiceActual];
    if (!historia) return cerrarVisor();

    visorImagen.src = historia.imagen;
    iniciarProgreso();
}

function iniciarProgreso() {
    clearTimeout(temporizador);
    clearInterval(intervaloProgreso);

    // Reiniciar barra
    barraProgreso.style.setProperty("--progreso", "0%");
    barraProgreso.querySelector; // no-op, la barra usa ::after
    barraProgreso.style.cssText = "";
    barraProgreso.classList.remove("animando");

    let transcurrido = 0;
    const paso = 100; // ms

    intervaloProgreso = setInterval(function () {
        transcurrido += paso;
        const porcentaje = Math.min((transcurrido / DURACION_HISTORIA) * 100, 100);
        barraProgreso.style.setProperty("--progreso", porcentaje + "%");
        barraProgreso.style.background =
            "linear-gradient(to right, #fff " + porcentaje + "%, rgba(255,255,255,0.3) " + porcentaje + "%)";
    }, paso);

    temporizador = setTimeout(siguienteHistoria, DURACION_HISTORIA);
}

function siguienteHistoria() {
    if (indiceActual < historiasActuales.length - 1) {
        indiceActual++;
        mostrarHistoriaActual();
    } else {
        cerrarVisor();
    }
}

function historiaAnterior() {
    if (indiceActual > 0) {
        indiceActual--;
        mostrarHistoriaActual();
    }
}

// ---------- Eventos del visor ----------
botonCerrar.addEventListener("click", cerrarVisor);
zonaDerecha.addEventListener("click", siguienteHistoria);
zonaIzquierda.addEventListener("click", historiaAnterior);

// ---------- Swipe táctil ----------
let toqueInicialX = null;

visor.addEventListener("touchstart", function (evento) {
    toqueInicialX = evento.touches[0].clientX;
});

visor.addEventListener("touchend", function (evento) {
    if (toqueInicialX === null) return;

    const toqueFinalX = evento.changedTouches[0].clientX;
    const diferencia = toqueFinalX - toqueInicialX;

    if (diferencia > 50) {
        historiaAnterior();
    } else if (diferencia < -50) {
        siguienteHistoria();
    }

    toqueInicialX = null;
});

// =========================================================
// 4. INICIO Y LIMPIEZA AUTOMÁTICA
// =========================================================
pintarHistorias();

// Revisar cada minuto si alguna historia cumplió 24 horas
setInterval(function () {
    pintarHistorias();
}, 60 * 1000);