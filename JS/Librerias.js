
// =====================================
// BUSCADOR DE CONTENIDO
// =====================================

const formulario = document.getElementById("buscar");
const campoBusqueda = document.getElementById("lupa");
const contenidoPrincipal = document.querySelector("main");

// Crear mensaje de resultados
const mensaje = document.createElement("p");

mensaje.classList.add("mensaje-busqueda");
mensaje.hidden = true;

formulario.insertAdjacentElement("afterend", mensaje);


// =====================================
// ELIMINAR RESALTADOS ANTERIORES
// =====================================

function limpiarBusqueda() {

    const resaltados = contenidoPrincipal.querySelectorAll(".texto-encontrado");

    resaltados.forEach(elemento => {

        const texto = document.createTextNode(elemento.textContent);

        elemento.replaceWith(texto);

    });

    contenidoPrincipal.normalize();
}


// =====================================
// REALIZAR BUSQUEDA
// =====================================

formulario.addEventListener("submit", function(event) {

    event.preventDefault();

    const texto = campoBusqueda.value.trim().toLowerCase();

    limpiarBusqueda();

    mensaje.hidden = false;

    if (texto === "") {

        mensaje.textContent = "Escribe algo para buscar.";

        return;

    }

    // Recorrer los textos de la pagina
    const recorrido = document.createTreeWalker(
        contenidoPrincipal,
        NodeFilter.SHOW_TEXT
    );

    const nodos = [];

    let nodo;

    while (nodo = recorrido.nextNode()) {

        if (nodo.parentElement.closest("script, style, button, input")) {
            continue;
        }

        if (nodo.textContent.toLowerCase().includes(texto)) {

            nodos.push(nodo);

        }

    }

    let coincidencias = 0;

    let primerResultado = null;

    // Resaltar coincidencias
    nodos.forEach(nodoTexto => {

        const contenido = nodoTexto.textContent;

        const contenidoMinuscula = contenido.toLowerCase();

        const posicion = contenidoMinuscula.indexOf(texto);

        if (posicion === -1) {
            return;
        }

        const fragmento = document.createDocumentFragment();

        let inicio = 0;

        while (true) {

            const posicionActual = contenidoMinuscula.indexOf(texto, inicio);

            if (posicionActual === -1) {

                fragmento.appendChild(
                    document.createTextNode(contenido.substring(inicio))
                );

                break;

            }

            // Texto anterior a la coincidencia
            fragmento.appendChild(
                document.createTextNode(
                    contenido.substring(inicio, posicionActual)
                )
            );

            // Crear resaltado
            const resaltado = document.createElement("mark");

            resaltado.classList.add("texto-encontrado");

            resaltado.textContent = contenido.substring(
                posicionActual,
                posicionActual + texto.length
            );

            fragmento.appendChild(resaltado);

            if (primerResultado === null) {

                primerResultado = resaltado;

            }

            coincidencias++;

            inicio = posicionActual + texto.length;

        }

        nodoTexto.replaceWith(fragmento);

    });


    // Mostrar resultados
    if (coincidencias > 0) {

        mensaje.textContent =
            "Se encontraron " + coincidencias + " coincidencias.";

        // Desplazarse al primer resultado
        primerResultado.scrollIntoView({

            behavior: "smooth",
            block: "center"

        });

    } else {

        mensaje.textContent =
            "No se encontraron resultados para: " + campoBusqueda.value;

    }

});


// =====================================
// LIMPIAR BUSQUEDA AL BORRAR EL TEXTO
// =====================================

campoBusqueda.addEventListener("input", function() {

    if (campoBusqueda.value.trim() === "") {

        limpiarBusqueda();

        mensaje.hidden = true;

    }

});
