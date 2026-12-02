// ==========================================
// JAVASCRIPT - S14 + CRUD de Productos
// ==========================================

document.addEventListener("DOMContentLoaded", function() {

    // --- 1. MENÚ HAMBURGUESA ---
    const btnHamburguesa = document.getElementById("btn-hamburguesa");
    const menuPrincipal = document.getElementById("menu-principal");
    btnHamburguesa.addEventListener("click", function() {
        menuPrincipal.classList.toggle("activo");
    });

    // --- 2. MODAL DETALLE ---
    const modal = document.getElementById("mi-modal");
    const modalTitulo = document.getElementById("modal-titulo");
    const modalImagen = document.getElementById("modal-imagen");
    const modalDescripcion = document.getElementById("modal-descripcion");

    window.abrirModal = function(id) {
        const producto = productosDB.find(p => p.id === id);
        if (!producto) return;
        modalTitulo.innerText = producto.nombre;
        modalImagen.src = producto.imagen;
        modalDescripcion.innerHTML = `
            <p>${producto.descripcion}</p>
            <p><strong>Autor:</strong> ${producto.autor}</p>
            <p><strong>Precio:</strong> S/ ${producto.precio.toFixed(2)}</p>
        `;
        modal.style.display = "flex";
    }
    window.cerrarModal = function() { modal.style.display = "none"; }
    window.onclick = function(event) {
        if (event.target == modal) cerrarModal();
    }

    // --- 3. CARRUSEL ---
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

    // --- 4. CARRITO ---
    let carrito = [];
    let total = 0;
    let historialPagos = [];

    const contadorCarrito = document.getElementById("contador-carrito");
    const listaCarrito = document.getElementById("lista-carrito");
    const totalCarrito = document.getElementById("total-carrito");
    const panelCarrito = document.getElementById("panel-carrito");
    const btnCarrito = document.getElementById("btn-carrito");

    window.toggleCarrito = function() { panelCarrito.classList.toggle("abierto"); }
    btnCarrito.addEventListener("click", toggleCarrito);

    window.agregarAlCarrito = function(nombre, precio) {
        if (document.getElementById("mensaje-exito")) {
            listaCarrito.innerHTML = "";
            carrito = [];
            total = 0;
        }
        carrito.push({ nombre, precio });
        total += precio;
        actualizarCarrito();
        contadorCarrito.style.transform = "scale(1.3)";
        setTimeout(() => contadorCarrito.style.transform = "scale(1)", 200);
    }

    function actualizarCarrito() {
        contadorCarrito.innerText = carrito.length;
        listaCarrito.innerHTML = "";
        if (carrito.length === 0) {
            listaCarrito.innerHTML = '<p class="carrito-vacio">El carrito está vacío.</p>';
        } else {
            carrito.forEach((item, index) => {
                listaCarrito.innerHTML += `
                    <div class="item-carrito" id="item-${index}">
                        <span>${item.nombre}</span>
                        <span>S/ ${item.precio.toFixed(2)}</span>
                    </div>`;
            });
        }
        totalCarrito.innerText = total.toFixed(2);
    }

    // --- 5. PROCESAR PAGO ---
    window.procesarPago = function() {
        if (carrito.length === 0) { alert("Tu carrito está vacío."); return; }
        let subtotal = total / 1.18;
        let igv = total - subtotal;
        let totalPagar = total;

        historialPagos.push({ items: [...carrito], total: totalPagar, fecha: new Date().toLocaleString() });

        document.querySelectorAll(".item-carrito").forEach(item => {
            item.style.backgroundColor = "#d4edda";
            item.style.color = "#155724";
            item.style.borderLeft = "5px solid #28a745";
            item.style.fontWeight = "bold";
        });

        generarBoleta(subtotal, igv, totalPagar);
        listaCarrito.innerHTML += `
            <div class="resumen-pago visible" id="mensaje-exito">
                ✅ ¡Pago Exitoso!<br>Total pagado: S/ ${totalPagar.toFixed(2)}
            </div>`;
        carrito = [];
        total = 0;
        contadorCarrito.innerText = "0";
    }

    function generarBoleta(subtotal, igv, totalPagar) {
        let ventanaBoleta = window.open("", "Boleta", "width=400,height=600");
        ventanaBoleta.document.write(`
            <!DOCTYPE html><html><head><title>Boleta - Comic World</title>
            <style>body{font-family:monospace;padding:20px;color:#333}h2{text-align:center}hr{border-top:1px dashed #000}.total{font-weight:bold;font-size:18px}</style>
            </head><body>
            <h2>COMIC WORLD</h2><p>RUC: 20123456789</p>
            <p>Fecha: ${new Date().toLocaleString()}</p><hr>
            <h3>Detalle de Compra:</h3>`);
        historialPagos[historialPagos.length - 1].items.forEach(item => {
            ventanaBoleta.document.write(`<p>${item.nombre} - S/ ${item.precio.toFixed(2)}</p>`);
        });
        ventanaBoleta.document.write(`
            <hr><p>Subtotal: S/ ${subtotal.toFixed(2)}</p>
            <p>IGV (18%): S/ ${igv.toFixed(2)}</p>
            <p class="total">TOTAL: S/ ${totalPagar.toFixed(2)}</p>
            <hr><p style="text-align:center;">¡Gracias por su compra!</p>
            </body></html>`);
        ventanaBoleta.document.close();
    }

    // ==========================================
    // --- 6. CRUD DE PRODUCTOS ---
    // ==========================================

    const productosIniciales = [
        { id: 1, nombre: "Spider-Verse",     precio: 45, imagen: "../imagenes/imagen101.png", descripcion: "Miles Morales se embarca en una aventura a través del multiverso para salvar a sus seres queridos.", autor: "Dan Slott" },
        { id: 2, nombre: "Batman: Hush",     precio: 55, imagen: "../imagenes/imagen102.png", descripcion: "Un misterioso nuevo villano llamado Hush comienza a acosar a Batman.", autor: "Jeph Loeb" },
        { id: 3, nombre: "The Walking Dead", precio: 40, imagen: "../imagenes/imagen103.png", descripcion: "La historia de Rick Grimes y su lucha por sobrevivir en un mundo post-apocalíptico.", autor: "Robert Kirkman" }
    ];

    let productosDB = JSON.parse(localStorage.getItem("productosDB")) || [...productosIniciales];

    const contenedorProductos = document.getElementById("lista-productos");
    const tablaProductos     = document.getElementById("tabla-productos");
    const panelCrud          = document.getElementById("panel-crud");
    const overlayCrud        = document.getElementById("overlay-crud");
    const crudBadge          = document.getElementById("crud-badge");
    const toastContainer     = document.getElementById("toast-container");

    // ----- READ: grid principal -----
    function renderizarProductos() {
        contenedorProductos.innerHTML = "";
        if (productosDB.length === 0) {
            contenedorProductos.innerHTML = '<p style="text-align:center; color:#888; grid-column:1/-1;">No hay productos disponibles.</p>';
            return;
        }
        productosDB.forEach(p => {
            contenedorProductos.innerHTML += `
                <div class="producto-card" data-id="${p.id}">
                    <span class="badge-id">#${p.id}</span>
                    <img src="${p.imagen}" alt="${p.nombre}" class="producto-img">
                    <h3>${p.nombre}</h3>
                    <p class="producto-precio">S/ ${p.precio.toFixed(2)}</p>
                    <button class="btn-agregar" onclick="agregarAlCarrito('${p.nombre}', ${p.precio})">Añadir al carrito</button>
                    <button class="btn-detalle" onclick="abrirModal(${p.id})">Ver detalles</button>
                </div>`;
        });
    }

    // ----- READ: tabla del admin -----
    function renderizarTablaAdmin() {
        tablaProductos.innerHTML = "";
        if (productosDB.length === 0) {
            tablaProductos.innerHTML = '<tr><td colspan="5" style="text-align:center; padding:15px; color:#888;">No hay productos. Crea uno arriba ☝️</td></tr>';
            return;
        }
        productosDB.forEach(p => {
            tablaProductos.innerHTML += `
                <tr>
                    <td style="text-align:center; font-weight:bold; color:#007bff;">#${p.id}</td>
                    <td style="text-align:center;"><img src="${p.imagen}" alt="${p.nombre}"></td>
                    <td>${p.nombre}</td>
                    <td style="text-align:right; font-weight:bold;">S/ ${p.precio.toFixed(2)}</td>
                    <td style="text-align:center; white-space:nowrap;">
                        <button class="btn-accion btn-editar"   onclick="editarProducto(${p.id})"   title="Editar">✏️</button>
                        <button class="btn-accion btn-eliminar" onclick="eliminarProducto(${p.id})" title="Eliminar">🗑️</button>
                    </td>
                </tr>`;
        });
    }

    // ----- Estadísticas -----
    function renderizarStats() {
        const totalEl    = document.getElementById("stat-total");
        const promEl     = document.getElementById("stat-promedio");
        const caroEl     = document.getElementById("stat-caros");
        const baratoEl   = document.getElementById("stat-baratos");
        if (!totalEl) return;

        totalEl.innerText = productosDB.length;
        if (productosDB.length === 0) {
            promEl.innerText = "S/ 0";
            caroEl.innerText = "—";
            baratoEl.innerText = "—";
            return;
        }
        const precios = productosDB.map(p => p.precio);
        const suma = precios.reduce((a, b) => a + b, 0);
        promEl.innerText   = "S/ " + (suma / precios.length).toFixed(2);
        caroEl.innerText   = "S/ " + Math.max(...precios).toFixed(2);
        baratoEl.innerText = "S/ " + Math.min(...precios).toFixed(2);
    }

    // ----- Refresca TODO -----
    function refrescarTodo() {
        guardarEnStorage();
        renderizarProductos();
        renderizarTablaAdmin();
        renderizarStats();
        crudBadge.innerText = productosDB.length;
        filtrarComics();
    }

    function guardarEnStorage() {
        localStorage.setItem("productosDB", JSON.stringify(productosDB));
    }

    // ----- Toast -----
    function mostrarToast(mensaje, tipo = "info") {
        const toast = document.createElement("div");
        toast.className = "toast toast-" + tipo;
        const iconos = { c: "✅", u: "✏️", d: "🗑️", info: "ℹ️" };
        toast.innerHTML = `<span>${iconos[tipo] || ""}</span><span>${mensaje}</span>`;
        toastContainer.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = "0";
            toast.style.transform = "translateX(60px)";
            toast.style.transition = "all .3s";
            setTimeout(() => toast.remove(), 300);
        }, 2500);
    }

    // ----- CREATE / UPDATE -----
    window.guardarProducto = function() {
        const id          = document.getElementById("form-id").value;
        const nombre      = document.getElementById("form-nombre").value.trim();
        const precio      = parseFloat(document.getElementById("form-precio").value);
        const imagen      = document.getElementById("form-imagen").value.trim() || "../imagenes/imagen101.png";
        const descripcion = document.getElementById("form-descripcion").value.trim();
        const autor       = document.getElementById("form-autor").value.trim();

        if (!nombre || isNaN(precio) || precio < 0) {
            mostrarToast("Nombre y precio válido son obligatorios", "d");
            return;
        }

        if (id) {
            const index = productosDB.findIndex(p => p.id === parseInt(id));
            if (index !== -1) {
                productosDB[index] = { id: parseInt(id), nombre, precio, imagen, descripcion, autor };
                mostrarToast(`Producto #${id} actualizado`, "u");
            }
        } else {
            const nuevoId = productosDB.length > 0 ? Math.max(...productosDB.map(p => p.id)) + 1 : 1;
            productosDB.push({ id: nuevoId, nombre, precio, imagen, descripcion, autor });
            mostrarToast(`Producto #${nuevoId} creado`, "c");
        }

        limpiarFormulario();
        refrescarTodo();
    }

    // ----- UPDATE: cargar al form -----
    window.editarProducto = function(id) {
        const p = productosDB.find(x => x.id === id);
        if (!p) return;
        document.getElementById("form-id").value = p.id;
        document.getElementById("form-nombre").value = p.nombre;
        document.getElementById("form-precio").value = p.precio;
        document.getElementById("form-imagen").value = p.imagen;
        document.getElementById("form-descripcion").value = p.descripcion;
        document.getElementById("form-autor").value = p.autor;
        document.getElementById("form-titulo").innerHTML = `<span class="tag tag-u">UPDATE</span> Editando Producto #${p.id}`;
        document.getElementById("btn-guardar").innerText = "💾 Actualizar";
        document.getElementById("form-nombre").focus();
        document.querySelector(".crud-form").scrollIntoView({ behavior: "smooth", block: "start" });
    }

    // ----- DELETE -----
    window.eliminarProducto = function(id) {
        const p = productosDB.find(x => x.id === id);
        if (!p) return;
        if (!confirm(`¿Eliminar "${p.nombre}"?`)) return;
        productosDB = productosDB.filter(x => x.id !== id);
        mostrarToast(`Producto #${id} eliminado`, "d");
        refrescarTodo();
    }

    window.limpiarFormulario = function() {
        document.getElementById("form-id").value = "";
        document.getElementById("form-nombre").value = "";
        document.getElementById("form-precio").value = "";
        document.getElementById("form-imagen").value = "";
        document.getElementById("form-descripcion").value = "";
        document.getElementById("form-autor").value = "";
        document.getElementById("form-titulo").innerHTML = `<span class="tag tag-c">CREATE</span> Nuevo Producto`;
        document.getElementById("btn-guardar").innerText = "💾 Guardar";
    }

    // ----- Restaurar datos -----
    window.restaurarDatos = function() {
        if (!confirm("¿Restaurar los 3 productos originales? Se perderán tus cambios.")) return;
        productosDB = [...productosIniciales];
        mostrarToast("Datos restaurados", "info");
        refrescarTodo();
    }

    // ----- Abrir / Cerrar panel CRUD -----
    window.abrirAdmin = function() {
        renderizarTablaAdmin();
        renderizarStats();
        panelCrud.classList.add("abierto");
        overlayCrud.classList.add("activo");
    }
    window.cerrarAdmin = function() {
        panelCrud.classList.remove("abierto");
        overlayCrud.classList.remove("activo");
        limpiarFormulario();
    }

    // Render inicial
    refrescarTodo();

    // --- 7. BUSCADOR ---
    const inputBuscador = document.getElementById("input-buscador");
    const btnBuscar     = document.getElementById("btn-buscar");
    const divResultado  = document.getElementById("resultado-busqueda");

    function filtrarComics() {
        const textoBusqueda = inputBuscador.value.trim().toLowerCase();
        const tarjetas = document.querySelectorAll("#lista-productos .producto-card");
        let encontrados = 0;

        tarjetas.forEach(tarjeta => {
            const titulo = tarjeta.querySelector("h3").textContent.toLowerCase();
            if (titulo.includes(textoBusqueda)) {
                tarjeta.style.display = "";
                encontrados++;
            } else {
                tarjeta.style.display = "none";
            }
        });

        const tipoInput = inputBuscador.getAttribute("type");
        const idInput   = inputBuscador.getAttribute("id");
        const valorInput = inputBuscador.value;
        divResultado.innerHTML = `
            <span>Resultado: ${encontrados} cómic(s) encontrado(s).</span><br>
            <span style="color: #5d4037; font-size: 11px;">
                Atributos del buscador -> ID: ${idInput} | Type: ${tipoInput} | Value: "${valorInput}"
            </span>`;
    }

    btnBuscar.addEventListener("click", filtrarComics);
    inputBuscador.addEventListener("input", filtrarComics);

    // --- BONUS: BODY STYLE ---
    const logo = document.querySelector(".logo-header");
    if (logo) {
        logo.addEventListener("dblclick", function() {
            document.body.style.backgroundColor = "#e6f2ff";
            setTimeout(() => { document.body.style.backgroundColor = ""; }, 1000);
        });
    }

});