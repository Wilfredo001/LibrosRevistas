
const imagePaths = {
    principal: "../Img/Div/principal.jpeg",

    novedades: {
        sapiens: "../Img/Div/animalesDioses.jpeg",
        habitos: "../Img/Div/habitosA.jpeg",
        principito: "../Img/Div/principito.jpeg"
    },

    catalogo: {
        1: "../Img/Div/cienAñossoledad.jpeg",
        2: "../Img/Div/principito.jpeg",
        3: "../Img/Div/quijote.jpeg",
        4: "../Img/Div/laCiudadPerros.jpeg",
        5: "../Img/Div/1984.jpeg",
        6: "../Img/Div/riosProfundos.jpeg",
        7: "../Img/Div/animalesDioses.jpeg",
        8: "../Img/Div/sofia.jpeg",
        9: "../Img/Div/habitosA.jpeg"
    }
};

// Coloca las imágenes de la portada principal y de novedades.
document.getElementById("mainBookImage").src = imagePaths.principal;
document.getElementById("releaseImage1").src = imagePaths.novedades.sapiens;
document.getElementById("releaseImage2").src = imagePaths.novedades.habitos;
document.getElementById("releaseImage3").src = imagePaths.novedades.principito;

// Menú responsivo.
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", function () {
    const isOpen = navLinks.classList.toggle("isOpen");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
});

// Catálogo de 9 libros.
let books = JSON.parse(localStorage.getItem("librosVirtuales")) || [
    [1, "Cien años de soledad", "Novela", 65, "La historia de la familia Buendía a través de varias generaciones en el pueblo ficticio de Macondo.", "Gabriel García Márquez"],
    [2, "El principito", "Novela", 35, "Un pequeño príncipe viaja por distintos planetas y descubre reflexiones sobre la amistad, el amor y la vida.", "Antoine de Saint-Exupéry"],
    [3, "Don Quijote de la Mancha", "Novela", 75, "Las aventuras de Alonso Quijano, quien decide convertirse en caballero andante junto a su compañero Sancho Panza.", "Miguel de Cervantes"],
    [4, "La ciudad y los perros", "Novela", 55, "Una historia ambientada en el Colegio Militar Leoncio Prado, donde se muestran los conflictos y la vida de sus cadetes.", "Mario Vargas Llosa"],
    [5, "1984", "Novela", 48, "Una sociedad totalitaria donde el Gran Hermano vigila constantemente a sus habitantes.", "George Orwell"],
    [6, "Los ríos profundos", "Novela", 52, "Ernesto, un adolescente, descubre las diferencias culturales y sociales del Perú a través de sus experiencias.", "José María Arguedas"],
    [7, "Sapiens: De animales a dioses", "Historia", 72, "Un recorrido por la historia de la humanidad, desde los primeros seres humanos hasta las sociedades modernas.", "Yuval Noah Harari"],
    [8, "El mundo de Sofía", "Filosofia", 60, "Una joven recibe misteriosas lecciones que la introducen en la historia de la filosofía occidental.", "Jostein Gaarder"],
    [9, "Hábitos atómicos", "Desarrollo personal", 58, "Una guía práctica sobre cómo los pequeños cambios y hábitos diarios pueden producir grandes resultados.", "James Clear"]
];

// NUEVO: clase para administrar el catálogo mediante operaciones CRUD.
class CatalogoLibros {
    constructor(lista) {
        this.lista = lista;
    }

    insertar(libro) {
        this.lista.push(libro);
        this.guardar();
    }

    buscar(texto = "") {
        const termino = texto.toLowerCase().trim();
        return this.lista.filter(function (libro) {
            return libro[1].toLowerCase().includes(termino) ||
                libro[4].toLowerCase().includes(termino) ||
                libro[5].toLowerCase().includes(termino);
        });
    }

    editar(id, datos) {
        const posicion = this.lista.findIndex(function (libro) {
            return libro[0] === Number(id);
        });
        if (posicion === -1) return false;
        this.lista[posicion] = [Number(id), datos.titulo, datos.categoria,
            datos.precio, datos.descripcion, datos.autor];
        this.guardar();
        return true;
    }

    eliminar(id) {
        const posicion = this.lista.findIndex(function (libro) {
            return libro[0] === Number(id);
        });
        if (posicion === -1) return false;
        this.lista.splice(posicion, 1);
        this.guardar();
        return true;
    }

    mostrar() {
        return this.lista;
    }

    ordenar(tipo) {
        if (tipo === "title") {
            this.lista.sort((a, b) => a[1].localeCompare(b[1], "es"));
        } else if (tipo === "priceAsc") {
            this.lista.sort((a, b) => a[3] - b[3]);
        } else if (tipo === "priceDesc") {
            this.lista.sort((a, b) => b[3] - a[3]);
        }
        this.guardar();
        return this.lista;
    }

    guardar() {
        localStorage.setItem("librosVirtuales", JSON.stringify(this.lista));
    }
}

const catalogo = new CatalogoLibros(books);

// Arreglo unidimensional para guardar los libros seleccionados.
const basket = [];

const catalogGrid = document.getElementById("catalogGrid");
const bookSearch = document.getElementById("bookSearch");
const categoryFilter = document.getElementById("categoryFilter");
const resultMessage = document.getElementById("resultMessage");
const basketItems = document.getElementById("basketItems");
const basketTotal = document.getElementById("basketTotal");
const bookModal = document.getElementById("bookModal");

let selectedBookId = null;

// Mostrar los libros del catálogo.
function showBooks(bookList) {
    catalogGrid.textContent = "";

    for (let i = 0; i < bookList.length; i++) {
        const book = bookList[i];
        const card = document.createElement("article");

        card.className = "catalogBook";

        card.innerHTML = `
            <div class="bookCover">
                <img src="${imagePaths.catalogo[book[0]] || imagePaths.catalogo[1]}" alt="Portada de ${book[1]}">
            </div>
            <span class="bookCategory">${book[2].toUpperCase()}</span>
            <h3>${book[1]}</h3>
            <p class="bookAuthor">Autor: ${book[5]}</p>
            <p>${book[4]}</p>
            <small>${getPriceLevel(book[3])}</small>
            <strong>S/ ${book[3].toFixed(2)}</strong>
            <div class="bookActions">
                <button class="secondaryButton" type="button" data-detail="${book[0]}">Ver detalle</button>
                <button class="mainButton" type="button" data-add="${book[0]}">Agregar</button>
            </div>
        `;

        catalogGrid.appendChild(card);
    }

    resultMessage.textContent = bookList.length > 0
        ? `Se encontraron ${bookList.length} libro(s).`
        : "No se encontraron libros con esos criterios.";
}

// Buscar y filtrar libros.
function filterBooks() {
    const searchText = bookSearch.value.toLowerCase().trim();
    const category = categoryFilter.value;

    const filteredBooks = catalogo.buscar(searchText).filter(function (book) {
        return category === "todos" || book[2] === category;
    });

    showBooks(filteredBooks);
}

// Contar libros destacados.
function showFeaturedCount() {
    let featuredCount = 0;

    books.forEach(function (book) {
        if (book[3] >= 50) {
            featuredCount++;
        }
    });

    const featuredText = document.createElement("p");
    featuredText.className = "resultMessage";
    featuredText.textContent =
        `${featuredCount} títulos tienen un precio de S/ 50 o más.`;

    document.querySelector(".newReleases").appendChild(featuredText);
}

// Agregar libros a la lista.
function addToBasket(bookId) {
    const book = books.find(function (item) {
        return item[0] === Number(bookId);
    });

    if (book) {
        const existingBook = basket.find(function (item) {
            return item[0] === book[0];
        });

        if (existingBook) {
            existingBook[6]++;
        } else {
            basket.push([...book, 1]);
        }

        renderBasket();
        alert(`Agregaste "${book[1]}" a tu lista.`);
    }
}

// Mostrar la lista y calcular el total.
function renderBasket() {
    basketItems.textContent = "";
    let total = 0;

    if (basket.length === 0) {
        basketItems.innerHTML =
            '<p class="emptyBasket">Todavía no has agregado libros.</p>';
    }

    basket.forEach(function (item) {
        total += item[3] * item[6];

        const row = document.createElement("div");
        row.className = "basketRow";

        row.innerHTML = `
            <span>${item[1]} × ${item[6]}</span>
            <strong>S/ ${(item[3] * item[6]).toFixed(2)}</strong>
            <button type="button" data-remove="${item[0]}">Quitar</button>
        `;

        basketItems.appendChild(row);
    });

    basketTotal.textContent = `S/ ${total.toFixed(2)}`;
}

// Quitar libros de la lista.
function removeFromBasket(bookId) {
    const index = basket.findIndex(function (item) {
        return item[0] === Number(bookId);
    });

    if (index !== -1) {
        basket.splice(index, 1);
    }

    renderBasket();
}

// Ventana con los detalles del libro.
function openBookModal(bookId) {
    const book = books.find(function (item) {
        return item[0] === Number(bookId);
    });

    if (!book) return;

    selectedBookId = book[0];

    document.getElementById("modalTitle").textContent = book[1];
    document.getElementById("modalAuthor").textContent = `Autor: ${book[5]}`;
    document.getElementById("modalDescription").textContent = book[4];
    document.getElementById("modalPrice").textContent =
        `S/ ${book[3].toFixed(2)}`;

    bookModal.classList.add("isOpen");
    bookModal.setAttribute("aria-hidden", "false");
}

function closeBookModal() {
    bookModal.classList.remove("isOpen");
    bookModal.setAttribute("aria-hidden", "true");
}

// Clasificar los precios con switch.
function getPriceLevel(price) {
    switch (true) {
        case price < 40:
            return "Precio económico";

        case price <= 60:
            return "Precio regular";

        default:
            return "Edición de mayor precio";
    }
}

// Contar la cantidad de libros seleccionados.
function countBasketBooks() {
    let index = 0;
    let count = 0;

    while (index < basket.length) {
        count += basket[index][6];
        index++;
    }

    return count;
}

// Eventos de búsqueda y filtrado.
bookSearch.addEventListener("input", filterBooks);
categoryFilter.addEventListener("change", filterBooks);

document.getElementById("clearFilters").addEventListener("click", function () {
    bookSearch.value = "";
    categoryFilter.value = "todos";
    filterBooks();
});

// Eventos de los botones del catálogo.
catalogGrid.addEventListener("click", function (event) {
    const addButton = event.target.closest("[data-add]");
    const detailButton = event.target.closest("[data-detail]");

    if (addButton) {
        addToBasket(addButton.dataset.add);
    }

    if (detailButton) {
        openBookModal(detailButton.dataset.detail);
    }
});

// Evento para quitar libros.
basketItems.addEventListener("click", function (event) {
    const removeButton = event.target.closest("[data-remove]");

    if (removeButton) {
        removeFromBasket(removeButton.dataset.remove);
    }
});

// Eventos de la ventana emergente.
document.getElementById("closeBookModal")
    .addEventListener("click", closeBookModal);

bookModal.addEventListener("click", function (event) {
    if (event.target === bookModal) {
        closeBookModal();
    }
});

document.getElementById("modalAddButton")
    .addEventListener("click", function () {
        if (selectedBookId !== null) {
            addToBasket(selectedBookId);
        }

        closeBookModal();
    });

// Confirmar la selección.
document.getElementById("finishSelection")
    .addEventListener("click", function () {
        const quantity = countBasketBooks();

        if (quantity === 0) {
            alert("Primero agrega al menos un libro a tu lista.");
        } else if (
            confirm(`Tienes ${quantity} libro(s) en tu selección. ¿Deseas confirmar?`)
        ) {
            alert("Tu selección quedó registrada como demostración. Esta página no procesa pagos reales.");
        }
    });

// NUEVO: funciones de administración del catálogo.
const bookAdminForm = document.getElementById("bookAdminForm");
const adminBookList = document.getElementById("adminBookList");
const adminFeedback = document.getElementById("adminFeedback");
const adminBookId = document.getElementById("adminBookId");
const adminSort = document.getElementById("adminSort");

function renderAdminBooks() {
    adminBookList.textContent = "";

    catalogo.mostrar().forEach(function (book) {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${book[0]}</td>
            <td>${book[1]}</td>
            <td>${book[5]}</td>
            <td>${book[2]}</td>
            <td>S/ ${Number(book[3]).toFixed(2)}</td>
            <td class="adminActions">
                <button type="button" class="secondaryButton" data-edit-book="${book[0]}">Editar</button>
                <button type="button" class="adminDeleteButton" data-delete-book="${book[0]}">Eliminar</button>
            </td>`;
        adminBookList.appendChild(row);
    });

    if (catalogo.mostrar().length === 0) {
        adminBookList.innerHTML = '<tr><td colspan="6">No hay libros registrados.</td></tr>';
    }
}

function resetAdminForm() {
    bookAdminForm.reset();
    adminBookId.value = "";
    document.getElementById("saveBookButton").textContent = "Agregar libro";
    document.getElementById("cancelEditButton").hidden = true;
}

bookAdminForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const datos = {
        titulo: document.getElementById("adminTitle").value.trim(),
        autor: document.getElementById("adminAuthor").value.trim(),
        categoria: document.getElementById("adminCategory").value,
        precio: Number(document.getElementById("adminPrice").value),
        descripcion: document.getElementById("adminDescription").value.trim()
    };

    if (!datos.titulo || !datos.autor || !datos.descripcion ||
        !Number.isFinite(datos.precio) || datos.precio <= 0) {
        adminFeedback.textContent = "Completa todos los campos con datos válidos.";
        return;
    }

    if (adminBookId.value) {
        catalogo.editar(adminBookId.value, datos);
        adminFeedback.textContent = "Libro actualizado correctamente.";
    } else {
        const nuevoId = books.length
            ? Math.max(...books.map(function (book) { return Number(book[0]); })) + 1
            : 1;
        catalogo.insertar([nuevoId, datos.titulo, datos.categoria,
            datos.precio, datos.descripcion, datos.autor]);
        adminFeedback.textContent = "Libro agregado correctamente.";
    }

    resetAdminForm();
    filterBooks();
    renderAdminBooks();
});

adminBookList.addEventListener("click", function (event) {
    const editButton = event.target.closest("[data-edit-book]");
    const deleteButton = event.target.closest("[data-delete-book]");

    if (editButton) {
        const book = books.find(function (item) {
            return item[0] === Number(editButton.dataset.editBook);
        });
        if (!book) return;

        adminBookId.value = book[0];
        document.getElementById("adminTitle").value = book[1];
        document.getElementById("adminCategory").value = book[2];
        document.getElementById("adminPrice").value = book[3];
        document.getElementById("adminDescription").value = book[4];
        document.getElementById("adminAuthor").value = book[5];
        document.getElementById("saveBookButton").textContent = "Guardar cambios";
        document.getElementById("cancelEditButton").hidden = false;
        document.getElementById("adminTitle").focus();
    }

    if (deleteButton) {
        const id = Number(deleteButton.dataset.deleteBook);
        const book = books.find(function (item) { return item[0] === id; });
        if (book && confirm(`¿Deseas eliminar "${book[1]}" del catálogo?`)) {
            catalogo.eliminar(id);
            const basketIndex = basket.findIndex(function (item) { return item[0] === id; });
            if (basketIndex !== -1) basket.splice(basketIndex, 1);
            renderBasket();
            filterBooks();
            renderAdminBooks();
            adminFeedback.textContent = "Libro eliminado del catálogo.";
            if (Number(adminBookId.value) === id) resetAdminForm();
        }
    }
});

document.getElementById("cancelEditButton").addEventListener("click", resetAdminForm);

adminSort.addEventListener("change", function () {
    if (adminSort.value === "original") {
        // El orden original corresponde al ID de registro.
        books.sort(function (a, b) { return a[0] - b[0]; });
        catalogo.guardar();
    } else {
        catalogo.ordenar(adminSort.value);
    }
    filterBooks();
    renderAdminBooks();
});

// Iniciar la página.
showBooks(books);
showFeaturedCount();
renderBasket();
renderAdminBooks();
