// Menú responsivo: despliega y oculta los enlaces en pantallas pequeñas.
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
menuToggle.addEventListener("click", function () {
    const isOpen = navLinks.classList.toggle("isOpen");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
});
const imagenes={
    imagen: "../Img/Categorias/LibreriaCervantes.jpg"
};
document.getElementById("img").src = imagenes.imagen;
// Arreglo bidimensional de solicitudes de ejemplo: [código, tipo, estado].
const requests = [
    ["LR-1001", "Consulta", "En revisión"],
    ["LR-1002", "Reclamo", "Recibido"],
    ["LR-1003", "Sugerencia", "Atendido"]
];

const attentionForm = document.getElementById("attentionForm");
const formFeedback = document.getElementById("formFeedback");
const requestType = document.getElementById("requestType");
const successOverlay = document.getElementById("successOverlay");
let requestCounter = 1004;

// IF / ELSE: validación de campos y operadores lógicos.
function validateForm() {
    const name = document.getElementById("readerName").value.trim();
    const email = document.getElementById("readerEmail").value.trim();
    const subject = document.getElementById("requestSubject").value.trim();
    const message = document.getElementById("requestMessage").value.trim();
    const accepted = document.getElementById("acceptData").checked;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (name === "" || email === "" || subject === "" || message === "" || requestType.value === "") {
        return "Completa todos los campos obligatorios.";
    } else if (!emailPattern.test(email)) {
        return "Escribe un correo electrónico válido.";
    } else if (message.length < 10) {
        return "La descripción debe tener al menos 10 caracteres.";
    } else if (accepted === false) {
        return "Debes confirmar que tus datos son correctos.";
    } else {
        return "";
    }
}

// SWITCH - CASE: respuestas orientativas según el tipo de solicitud.
function getResponseMessage(type) {
    let response;
    switch (type) {
        case "Consulta":
            response = "Tu consulta será revisada por el equipo de atención.";
            break;
        case "Reclamo":
            response = "Tu reclamo quedó registrado para su revisión.";
            break;
        case "Sugerencia":
            response = "Gracias por compartir una idea para mejorar.";
            break;
        default:
            response = "Tu mensaje fue registrado.";
    }
    return response;
}

// Función para mostrar y ocultar la ventana flotante mediante DOM.
function openSuccessDialog(code, type) {
    document.getElementById("successMessage").textContent = `${getResponseMessage(type)} Tu código de seguimiento es ${code}.`;
    successOverlay.classList.add("isOpen");
    successOverlay.setAttribute("aria-hidden", "false");
}

function closeSuccessDialog() {
    successOverlay.classList.remove("isOpen");
    successOverlay.setAttribute("aria-hidden", "true");
}

// Registro demostrativo: se agrega la solicitud al arreglo mientras la página está abierta.
function registerRequest() {
    const error = validateForm();
    if (error !== "") {
        formFeedback.textContent = error;
        formFeedback.classList.remove("success");
        alert(error);
        return;
    }

    if (confirm("¿Confirmas el envío de esta solicitud?")) {
        const code = `LR-${requestCounter}`;
        const type = requestType.value;
        requests.push([code, type, "Recibido"]);
        requestCounter++;
        formFeedback.textContent = "Solicitud registrada correctamente.";
        formFeedback.classList.add("success");
        openSuccessDialog(code, type);
        attentionForm.reset();
    }
}

// FOREACH: recorre las opciones de atención y carga el tipo elegido en el formulario.
document.querySelectorAll("[data-topic]").forEach(function (link) {
    link.addEventListener("click", function () {
        requestType.value = link.dataset.topic;
    });
});

// Seguimiento con FOR: busca el código en el arreglo bidimensional.
function findRequest(code) {
    let foundRequest = null;
    for (let i = 0; i < requests.length; i++) {
        if (requests[i][0].toLowerCase() === code.toLowerCase()) {
            foundRequest = requests[i];
            break;
        }
    }
    return foundRequest;
}

document.getElementById("checkTracking").addEventListener("click", function () {
    const code = document.getElementById("trackingCode").value.trim();
    const trackingResult = document.getElementById("trackingResult");
    if (code === "") {
        trackingResult.textContent = "Ingresa un código para realizar la consulta.";
    } else {
        const request = findRequest(code);
        if (request !== null) {
            trackingResult.textContent = `Código ${request[0]} | Tipo: ${request[1]} | Estado: ${request[2]}.`;
        } else {
            trackingResult.textContent = "No encontramos ese código. Revisa que esté escrito correctamente.";
        }
    }
});

// WHILE: cuenta solicitudes que todavía no figuran como atendidas.
function countPendingRequests() {
    let index = 0;
    let pending = 0;
    while (index < requests.length) {
        if (requests[index][2] !== "Atendido") pending++;
        index++;
    }
    return pending;
}

// Acordeón de preguntas frecuentes: manipulación del DOM y eventos.
document.querySelectorAll(".faqQuestion").forEach(function (button) {
    button.addEventListener("click", function () {
        const item = button.parentElement;
        item.classList.toggle("isOpen");
        const symbol = button.querySelector("span");
        symbol.textContent = item.classList.contains("isOpen") ? "−" : "+";
    });
});

attentionForm.addEventListener("submit", function (event) {
    event.preventDefault();
    registerRequest();
});

document.getElementById("closeSuccess").addEventListener("click", closeSuccessDialog);
document.getElementById("acceptSuccess").addEventListener("click", closeSuccessDialog);
successOverlay.addEventListener("click", function (event) {
    if (event.target === successOverlay) closeSuccessDialog();
});

// Propiedades de navegación: back, forward, reload y lectura de la ruta actual.
document.getElementById("goBack").addEventListener("click", function () {
    window.history.back();
});
document.getElementById("goForward").addEventListener("click", function () {
    window.history.forward();
});
document.getElementById("reloadPage").addEventListener("click", function () {
    window.location.reload();
});

// Propiedad pathname: permite identificar la página en la que se encuentra el usuario.
const currentPath = window.location.pathname;
console.log(`Página actual: ${currentPath}`);
console.log(`Solicitudes pendientes de ejemplo: ${countPendingRequests()}`);

// PROMPT: solicita un tema y muestra una orientación mediante ALERT.
document.getElementById("askTopic").addEventListener("click", function () {
    const topic = prompt("¿Sobre qué tema deseas recibir orientación?");
    if (topic !== null && topic.trim() !== "") {
        alert(`Puedes escribirnos una consulta sobre: ${topic.trim()}.`);
    } else if (topic !== null) {
        alert("No ingresaste un tema.");
    }
});

// Ejemplo de navegación programática hacia la página de librerías virtuales.
function goToVirtualLibrary() {
    window.location.href = "libreriasVirtuales.html";
}