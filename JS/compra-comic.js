// ==========================================
// JAVASCRIPT - S14: Menús, Ventanas y Navegación DOM
// ==========================================

document.addEventListener("DOMContentLoaded", function() {

    // --- 1. MENÚ HAMBURGUESA RESPONSIVE ---
    const btnHamburguesa = document.getElementById("btn-hamburguesa");
    const menuPrincipal = document.getElementById("menu-principal");

    btnHamburguesa.addEventListener("click", function() {
        menuPrincipal.classList.toggle("activo");
    });

    // --- 2. VENTANA MODAL CON NAVEGACIÓN DE NODOS ---
    const modal = document.getElementById("mi-modal");
    const modalTitulo = document.getElementById("modal-titulo");
    const modalImagen = document.getElementById("modal-imagen");
    const modalDescripcion = document.getElementById("modal-descripcion");

    window.abrirModal = function(boton) {
        const tarjeta = boton.parentNode;
        modalTitulo.innerText = tarjeta.querySelector("h3").innerText;
        modalImagen.src = tarjeta.querySelector("img").src;
        
        let infoExtra = "";
        for (let i = 0; i < tarjeta.children.length; i++) {
            if (tarjeta.children[i].classList.contains("info-oculta")) {
                infoExtra = tarjeta.children[i].innerHTML;
                break;
            }
        }
        modalDescripcion.innerHTML = infoExtra;
        modal.style.display = "flex";
    }

    window.cerrarModal = function() {
        modal.style.display = "none";
    }

    window.onclick = function(event) {
        if (event.target == modal) cerrarModal();
    }

    // --- 3. CARRUSEL CON NAVEGACIÓN DOM ---
    let indiceActual = 0;
    const recomendados = document.querySelectorAll(".recomendado-card");
    
    if (recomendados.length > 0) recomendados[0].classList.add("activo");

    window.moverCarrusel = function(direccion) {
        if (recomendados.length === 0) return;
        recomendados[indiceActual].classList.remove("activo");

        if (direccion === "siguiente") {
            indiceActual = (indiceActual < recomendados.length - 1) ? indiceActual + 1 : 0;
        } else {
            indiceActual = (indiceActual > 0) ? indiceActual - 1 : recomendados.length - 1;
        }
        recomendados[indiceActual].classList.add("activo");
    }

    // --- 4. LÓGICA DEL CARRITO (Arreglos, Variables y Pilas) ---
    let carrito = []; 
    let total = 0;
    let historialPagos = []; // PILA (Stack) para LIFO

    const contadorCarrito = document.getElementById("contador-carrito");
    const listaCarrito = document.getElementById("lista-carrito");
    const totalCarrito = document.getElementById("total-carrito");
    const panelCarrito = document.getElementById("panel-carrito");
    const btnCarrito = document.getElementById("btn-carrito");

    window.toggleCarrito = function() {
        panelCarrito.classList.toggle("abierto");
    }
    btnCarrito.addEventListener("click", toggleCarrito);

    window.agregarAlCarrito = function(nombre, precio) {
        // Si hay un mensaje de éxito previo, lo borramos para nueva compra
        if (document.getElementById("mensaje-exito")) {
            listaCarrito.innerHTML = "";
            carrito = [];
            total = 0;
        }

        carrito.push({ nombre: nombre, precio: precio });
        total += precio;
        actualizarCarrito();
        
        // Efecto visual con style
        contadorCarrito.style.transform = "scale(1.3)";
        setTimeout(() => contadorCarrito.style.transform = "scale(1)", 200);
    }

    function actualizarCarrito() {
        contadorCarrito.innerText = carrito.length;
        listaCarrito.innerHTML = "";
        
        if (carrito.length === 0) {
            listaCarrito.innerHTML = '<p style="text-align: center; color: #888;">El carrito está vacío.</p>';
        } else {
            carrito.forEach((item, index) => {
                listaCarrito.innerHTML += `
                    <div class="item-carrito" id="item-${index}">
                        <span>${item.nombre}</span>
                        <span>S/ ${item.precio.toFixed(2)}</span>
                    </div>
                `;
            });
        }
        totalCarrito.innerText = total.toFixed(2);
    }

    // --- 5. PROCESAR PAGO (Pilas, Operadores, Document.write y Body.style) ---
    window.procesarPago = function() {
        if (carrito.length === 0) {
            alert("Tu carrito está vacío.");
            return;
        }

        // OPERADORES MATEMÁTICOS: Calcular Subtotal, IGV (18%) y Total
        let subtotal = total / 1.18; 
        let igv = total - subtotal;
        let totalPagar = total;

        // USO DE PILA (push): Guardamos la compra en el historial
        historialPagos.push({
            items: [...carrito],
            total: totalPagar,
            fecha: new Date().toLocaleString()
        });

        // PINTAR DE VERDE USANDO STYLE (Manipulación del DOM directa)
        const items = document.querySelectorAll(".item-carrito");
        items.forEach(item => {
            item.style.backgroundColor = "#d4edda";
            item.style.color = "#155724";
            item.style.borderLeft = "5px solid #28a745";
            item.style.fontWeight = "bold";
        });

        // GENERAR BOLETA CON DOCUMENT.WRITE
        generarBoleta(subtotal, igv, totalPagar);

        // Mostrar resumen visual en la página
        let resumenHTML = `
            <div class="resumen-pago visible" id="mensaje-exito">
                ✅ ¡Pago Exitoso!<br>
                Total pagado: S/ ${totalPagar.toFixed(2)}
            </div>
        `;
        listaCarrito.innerHTML += resumenHTML;

        // Vaciar carrito y actualizar contador
        carrito = [];
        total = 0;
        contadorCarrito.innerText = "0";
    }

    // Función que usa document.write
    function generarBoleta(subtotal, igv, totalPagar) {
        let ventanaBoleta = window.open("", "Boleta", "width=400,height=600");
        
        ventanaBoleta.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Boleta - Comic World</title>
                <style>
                    body { font-family: monospace; padding: 20px; color: #333; }
                    h2 { text-align: center; }
                    hr { border-top: 1px dashed #000; }
                    .total { font-weight: bold; font-size: 18px; }
                </style>
            </head>
            <body>
                <h2>COMIC WORLD</h2>
                <p>RUC: 20123456789</p>
                <p>Fecha: ${new Date().toLocaleString()}</p>
                <hr>
                <h3>Detalle de Compra:</h3>
        `);

        historialPagos[historialPagos.length - 1].items.forEach(item => {
            ventanaBoleta.document.write(`
                <p>${item.nombre} - S/ ${item.precio.toFixed(2)}</p>
            `);
        });

        ventanaBoleta.document.write(`
                <hr>
                <p>Subtotal: S/ ${subtotal.toFixed(2)}</p>
                <p>IGV (18%): S/ ${igv.toFixed(2)}</p>
                <p class="total">TOTAL: S/ ${totalPagar.toFixed(2)}</p>
                <hr>
                <p style="text-align: center;">¡Gracias por su compra!</p>
            </body>
            </html>
        `);
        ventanaBoleta.document.close();
    }

    
    // --- 6. BUSCADOR Y ATRIBUTOS HTML ---
    const inputBuscador = document.getElementById("input-buscador");
    const btnBuscar = document.getElementById("btn-buscar");
    const divResultado = document.getElementById("resultado-busqueda");
    const productos = document.querySelectorAll(".producto-card");

    function filtrarComics() {
        const textoBusqueda = inputBuscador.value.trim().toLowerCase();
        let encontrados = 0;

        productos.forEach(producto => {
            const titulo = producto.querySelector("h3").textContent.toLowerCase();

            if (titulo.includes(textoBusqueda)) {
                producto.style.display = "";
                encontrados++;
            } else {
                producto.style.display = "none";
            }
        });

        // Mostrar resultado de la búsqueda
        const tipoInput = inputBuscador.getAttribute("type");
        const idInput = inputBuscador.getAttribute("id");
        const valorInput = inputBuscador.value;

        divResultado.innerHTML = `
            <span>Resultado: ${encontrados} cómic(s) encontrado(s).</span><br>
            <span style="color: #5d4037; font-size: 11px;">
                Atributos del buscador -> ID: ${idInput} |
                Type: ${tipoInput} |
                Value: "${valorInput}"
            </span>
        `;
    }

    // Buscar al presionar el botón
    btnBuscar.addEventListener("click", filtrarComics);

    // Buscar mientras se escribe
    inputBuscador.addEventListener("input", filtrarComics);


    // --- BONUS: MANIPULACIÓN DE BODY STYLE ---
    const logo = document.querySelector(".logo-header");
    if(logo) {
        logo.addEventListener("dblclick", function() {
            // Usando document.body.style
            document.body.style.backgroundColor = "#e6f2ff"; 
            setTimeout(() => { document.body.style.backgroundColor = ""; }, 1000);
        });
    }

});