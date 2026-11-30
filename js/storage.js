/* =========================================================
   storage.js
   Maneja todo lo relacionado con localStorage.
   Guarda, lee y limpia las historias que duran 24 horas.
   ========================================================= */

const CLAVE_STORAGE = "historias_24h";
const UNA_HORA = 60 * 60 * 1000;
const VEINTICUATRO_HORAS = 24 * UNA_HORA;

/**
 * Devuelve las historias activas (menos de 24 horas).
 * También borra del localStorage las que ya expiraron.
 */
function obtenerHistorias() {
    let historias = [];

    try {
        const guardadas = JSON.parse(localStorage.getItem(CLAVE_STORAGE)) || [];
        // Filtrar las que todavía están dentro de las 24 horas
        historias = guardadas.filter(function (historia) {
            return Date.now() - historia.fecha < VEINTICUATRO_HORAS;
        });

        // Si se eliminó alguna vencida, actualizamos el almacenamiento
        if (historias.length !== guardadas.length) {
            guardarHistorias(historias);
        }
    } catch (error) {
        console.error("Error leyendo historias:", error);
        historias = [];
    }

    return historias;
}

/**
 * Guarda el arreglo completo de historias en localStorage.
 */
function guardarHistorias(historias) {
    localStorage.setItem(CLAVE_STORAGE, JSON.stringify(historias));
}

/**
 * Agrega una nueva historia (con imagen en base64).
 */
function agregarHistoria(imagenBase64) {
    const historia = {
        id: Date.now().toString(), // id único simple
        imagen: imagenBase64,
        fecha: Date.now()
    };

    const historias = obtenerHistorias();
    historias.unshift(historia); // la más reciente al inicio
    guardarHistorias(historias);

    return historia;
}

/**
 * Elimina una historia por su id.
 */
function eliminarHistoria(id) {
    const historias = obtenerHistorias().filter(function (h) {
        return h.id !== id;
    });
    guardarHistorias(historias);
}