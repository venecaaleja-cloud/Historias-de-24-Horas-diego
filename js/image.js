/* =========================================================
   image.js
   Convierte un archivo de imagen a base64 y lo redimensiona
   como máximo a 1080 x 1920 px (requisito del proyecto).
   ========================================================= */

const ANCHO_MAXIMO = 1080;
const ALTO_MAXIMO = 1920;

/**
 * Recibe un File (del input) y devuelve una promesa con el base64.
 */
function convertirImagenABase64(archivo) {
    return new Promise(function (resolve, reject) {
        const lector = new FileReader();

        lector.onload = function (evento) {
            const imagen = new Image();

            imagen.onload = function () {
                // Calcular nuevas dimensiones respetando la proporción
                let ancho = imagen.width;
                let alto = imagen.height;

                if (ancho > ANCHO_MAXIMO || alto > ALTO_MAXIMO) {
                    const factor = Math.min(ANCHO_MAXIMO / ancho, ALTO_MAXIMO / alto);
                    ancho = Math.round(ancho * factor);
                    alto = Math.round(alto * factor);
                }

                // Dibujar en un canvas del tamaño final
                const canvas = document.createElement("canvas");
                canvas.width = ancho;
                canvas.height = alto;

                const contexto = canvas.getContext("2d");
                contexto.drawImage(imagen, 0, 0, ancho, alto);

                // Convertir a base64 (JPEG con calidad 0.85 para no pesar mucho)
                const base64 = canvas.toDataURL("image/jpeg", 0.85);
                resolve(base64);
            };

            imagen.onerror = function () {
                reject(new Error("No se pudo cargar la imagen"));
            };

            imagen.src = evento.target.result;
        };

        lector.onerror = function () {
            reject(new Error("No se pudo leer el archivo"));
        };

        lector.readAsDataURL(archivo);
    });
}