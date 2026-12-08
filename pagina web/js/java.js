document.addEventListener("DOMContentLoaded", () => {
    // 1. MENÚ HAMBURGUESA RESPONSIVE
    const menuToggle = document.getElementById("menu-toggle");
    const navMenu = document.getElementById("nav-menu");


    // Función reutilizable para cerrar el menú y restaurar su estado inicial
    function cerrarMenu() {
        if (!navMenu || !menuToggle) return;
        navMenu.classList.remove("abierto");
        menuToggle.innerHTML = "&#9776;";
        menuToggle.setAttribute("aria-expanded", "false");
    }

    // Configura el evento de apertura/cierre al hacer clic en el botón hamburguesa
    if (menuToggle && navMenu) {
        menuToggle.setAttribute("aria-expanded", "false");

        menuToggle.addEventListener("click", (e) => {
            e.stopPropagation();
            const estaAbierto = navMenu.classList.toggle("abierto");
            menuToggle.innerHTML = estaAbierto ? "&#10005;" : "&#9776;";
            menuToggle.setAttribute("aria-expanded", estaAbierto);
        });
    }

    // Cierra el menú si el usuario hace clic en cualquier parte fuera del menú o del botón
    document.addEventListener("click", (e) => {
        if (!navMenu || !menuToggle) return;
        const clicDentro = navMenu.contains(e.target) || menuToggle.contains(e.target);
        if (!clicDentro && navMenu.classList.contains("abierto")) {
            cerrarMenu();
        }
    });

    // Restablece el menú móvil si la ventana se agranda a tamaño de escritorio
    window.addEventListener("resize", () => {
        if (window.innerWidth > 768) {
            cerrarMenu();
        }
    });

    // 2. FILTRO DE PRODUCTOS POR CATEGORÍA

    // Selecciona todos los botones de filtro y todas las tarjetas de productos
    const botonesFiltro = document.querySelectorAll(".btn-filtro");
    const tarjetasProductos = document.querySelectorAll(".producto-card");

    // Asigna un evento click a cada botón de categoría
    botonesFiltro.forEach((boton) => {
        boton.addEventListener("click", () => {

            // Quita la clase "activo" de todos los botones y la aplica solo al seleccionado
            botonesFiltro.forEach((b) => b.classList.remove("activo"));
            boton.classList.add("activo");

            // Obtiene la categoría elegida desde el atributo data-categoria
            const categoria = boton.getAttribute("data-categoria");

            // Muestra u oculta cada tarjeta según coincida con la categoría
            tarjetasProductos.forEach((tarjeta) => {
                const coincide =
                    categoria === "todos" || tarjeta.getAttribute("data-categoria") === categoria;
                tarjeta.style.display = coincide ? "block" : "none";
            });
        });
    });

    // 3. SIMULADOR DE COTIZACIÓN / CARRITO

    // Recupera el pedido guardado en localStorage o inicia un arreglo vacío
    let pedido = JSON.parse(localStorage.getItem("pedidoDMar")) || [];
    
    // Referencias a los elementos visuales del carrito/cotización
    const contadorCarrito = document.getElementById("contador-carrito");
    const listaPedido = document.getElementById("lista-pedido");
    const totalPedido = document.getElementById("total-pedido");
    const panelPedido = document.getElementById("panel-pedido");
    const btnVerPedido = document.getElementById("btn-ver-pedido");
    const btnVaciar = document.getElementById("btn-vaciar");

    // Guarda el estado actual del pedido en localStorage en formato texto JSON
    function guardarPedido() {
        localStorage.setItem("pedidoDMar", JSON.stringify(pedido));
    }

    // Actualiza el contador, la lista de productos cotizados y el total estimado
    function actualizarVistaCarrito() {
        if (contadorCarrito) {
            contadorCarrito.textContent = pedido.length;
        }

        if (listaPedido && totalPedido) {
            listaPedido.innerHTML = "";
            let suma = 0;

            if (pedido.length === 0) {
                const vacio = document.createElement("li");
                vacio.textContent = "Aún no agregaste productos a tu cotización.";
                listaPedido.appendChild(vacio);
            } else {

                // Recorre cada producto y crea su elemento en la lista con botón para quitarlo
                pedido.forEach((item, index) => {
                    suma += item.precio;

                    const li = document.createElement("li");
                    li.textContent = `${item.nombre} - ${item.precio} Bs `;

                    // Botón individual para eliminar un producto específico del pedido
                    const btnQuitar = document.createElement("button");
                    btnQuitar.type = "button";
                    btnQuitar.textContent = "Quitar";
                    btnQuitar.style.marginLeft = "10px";
                    btnQuitar.style.cursor = "pointer";
                    btnQuitar.addEventListener("click", () => {
                        pedido.splice(index, 1); // Elimina el elemento en la posición index
                        guardarPedido();
                        actualizarVistaCarrito();
                    });

                    li.appendChild(btnQuitar);
                    listaPedido.appendChild(li);
                });
            }

            // Muestra la suma total en Bolivianos (Bs)
            totalPedido.textContent = suma;
        }
    }

    // Agrega productos al pedido al hacer clic en "Agregar al pedido"
    document.querySelectorAll(".agregar-carrito").forEach((boton) => {
        boton.addEventListener("click", () => {
            const nombre = boton.getAttribute("data-nombre");
            const precio = parseFloat(boton.getAttribute("data-precio"));

            // Valida que existan nombre y precio numérico antes de guardar
            if (!nombre || Number.isNaN(precio)) return;

            pedido.push({ nombre, precio });
            guardarPedido();
            actualizarVistaCarrito();
            alert(`Se agregó "${nombre}" a tu cotización.`);
        });
    });

    // Muestra u oculta el panel desplegable con el resumen de cotización
    if (btnVerPedido && panelPedido) {
        btnVerPedido.addEventListener("click", () => {
            panelPedido.classList.toggle("mostrar");
        });
    }

    // Vacía por completo la cotización y borra los datos guardados en localStorage
    if (btnVaciar) {
        btnVaciar.addEventListener("click", () => {
            pedido = [];
            localStorage.removeItem("pedidoDMar");
            actualizarVistaCarrito();
        });
    }

    // Dibuja la vista inicial del carrito al cargar la página
    actualizarVistaCarrito();

    // 4. FORMULARIO DE CONTACTO

    // Referencias al formulario, campo de mensaje y texto de confirmación
    const formContacto = document.getElementById("form-contacto");
    const campoMensaje = document.getElementById("mensaje");
    const respuestaForm = document.getElementById("respuesta-form");

    // Si hay productos en el pedido y el mensaje está vacío, rellena automáticamente el detalle
    if (campoMensaje && pedido.length > 0 && campoMensaje.value.trim() === "") {
        const resumen = pedido.map((p) => `- ${p.nombre} (${p.precio} Bs)`).join("\n");
        campoMensaje.value = `Hola D' MAR S.R.L., quisiera cotizar los siguientes productos:\n${resumen}`;
    }

    // Maneja el envío del formulario sin recargar la página
    if (formContacto) {
        formContacto.addEventListener("submit", (e) => {
            e.preventDefault(); // Evita el envío tradicional y la recarga del navegador
            const nombreInput = document.getElementById("nombre");
            const nombre = nombreInput ? nombreInput.value.trim() : "Cliente";

            // Muestra mensaje de confirmación en pantalla
            if (respuestaForm) {
                respuestaForm.textContent = `¡Gracias ${nombre}! Tu solicitud ha sido enviada a D' MAR S.R.L. Nos comunicaremos contigo pronto.`;
            }

            // Limpia el pedido guardado, actualiza la vista y resetea los campos del formulario
            pedido = [];
            localStorage.removeItem("pedidoDMar");
            actualizarVistaCarrito();
            formContacto.reset();
        });
    }
});