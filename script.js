
/* =====================================
   AQUA DOLCE - SISTEMA DE PEDIDOS
===================================== */

// PRODUCTOS

const productos = [
    {
        id: 1,
        nombre: "Bidón de 20 litros",
        precio: 6,
    },
    {
        id: 2,
        nombre: "Bidón de 7 litros",
        precio: 3.50,
    }
];

// CONFIGURACIÓN DE LA PROMOCIÓN

const PRECIO_MAYOR = 4;
const CANTIDAD_PROMOCION = 10;
const REGALO_POR_CADA_PROMOCION = 1;

// CARRITO

let carrito = [];

// FORMATO DE PRECIOS

function formatoPrecio(precio) {
    return "S/ " + precio.toFixed(2);
}

// MOSTRAR PRODUCTOS

function mostrarProductos() {
    const contenedor = document.getElementById("productos");

    if (!contenedor) return;

    contenedor.innerHTML = "";

    productos.forEach(producto => {
        contenedor.innerHTML += `
            <div class="producto">

                <img src="${producto.imagen}" alt="${producto.nombre}">

                <h3>${producto.nombre}</h3>

                <p class="precio">
                    ${formatoPrecio(producto.precio)}
                </p>

                <button onclick="agregarAlCarrito(${producto.id})">
                    Agregar al carrito
                </button>

            </div>
        `;
    });
}

// BUSCAR PRODUCTO EN CARRITO

function buscarEnCarrito(id) {
    return carrito.find(producto => producto.id === id);
}

// AGREGAR PRODUCTOS

function agregarAlCarrito(id) {

    const producto = productos.find(p => p.id === id);

    if (!producto) return;

    const existente = buscarEnCarrito(id);

    if (existente) {
        existente.cantidad++;
    } else {
        carrito.push({
            ...producto,
            cantidad: 1
        });
    }

    actualizarCarrito();
}

// AUMENTAR CANTIDAD

function aumentarCantidad(id) {

    const producto = buscarEnCarrito(id);

    if (producto) {
        producto.cantidad++;
        actualizarCarrito();
    }
}

// DISMINUIR CANTIDAD

function disminuirCantidad(id) {

    const producto = buscarEnCarrito(id);

    if (!producto) return;

    producto.cantidad--;

    if (producto.cantidad <= 0) {
        carrito = carrito.filter(p => p.id !== id);
    }

    actualizarCarrito();
}

// ELIMINAR PRODUCTO

function eliminarProducto(id) {
    carrito = carrito.filter(p => p.id !== id);
    actualizarCarrito();
}

// CALCULAR PROMOCIÓN

function calcularPedido() {

    let total = 0;
    let regalos = 0;
    let totalBidones20 = 0;

    const detalles = carrito.map(producto => {

        let precio = producto.precio;
        let subtotal = precio * producto.cantidad;
        let regalo = 0;

        if (producto.id === 1) {

            totalBidones20 = producto.cantidad;

            if (producto.cantidad >= CANTIDAD_PROMOCION) {

                precio = PRECIO_MAYOR;
                subtotal = precio * producto.cantidad;

                regalo = Math.floor(
                    producto.cantidad / CANTIDAD_PROMOCION
                ) * REGALO_POR_CADA_PROMOCION;

                regalos += regalo;
            }
        }

        total += subtotal;

        return {
            ...producto,
            precioAplicado: precio,
            subtotal,
            regalo
        };
    });

    return {
        total,
        regalos,
        totalBidones20,
        cantidadEntregada: carrito.reduce(
            (suma, p) => suma + p.cantidad,
            0
        ) + regalos,
        detalles
    };
}

// ACTUALIZAR CARRITO

function actualizarCarrito() {

    const contenedor = document.getElementById("carrito");
    const totalElemento = document.getElementById("total");

    if (!contenedor || !totalElemento) return;

    contenedor.innerHTML = "";

    if (carrito.length === 0) {
        contenedor.innerHTML = "<p>Tu carrito está vacío.</p>";
    }

    const pedido = calcularPedido();

    pedido.detalles.forEach(producto => {

        contenedor.innerHTML += `
            <div class="producto-carrito">

                <h4>${producto.nombre}</h4>

                <p>Precio por unidad:
                    ${formatoPrecio(producto.precioAplicado)}
                </p>

                <div class="controles-cantidad">

                    <button onclick="disminuirCantidad(${producto.id})">
                        -
                    </button>

                    <span>${producto.cantidad}</span>

                    <button onclick="aumentarCantidad(${producto.id})">
                        +
                    </button>

                </div>

                <p>Subtotal: ${formatoPrecio(producto.subtotal)}</p>

                ${
                    producto.regalo > 0
                    ? `<p class="promo-carrito">
                        🎁 ${producto.regalo} bidón(es) de 20 litros gratis.
                       </p>`
                    : ""
                }

                <button class="eliminar"
                    onclick="eliminarProducto(${producto.id})">
                    Eliminar
                </button>

            </div>
        `;
    });

    if (pedido.totalBidones20 >= CANTIDAD_PROMOCION) {

        contenedor.innerHTML += `
            <div class="promo-carrito">
                ¡Promoción aplicada! Compraste
                ${pedido.totalBidones20} bidones de 20 litros.
                Recibes ${pedido.regalos} de regalo.
                Total de bidones de 20 litros entregados:
                ${pedido.totalBidones20 + pedido.regalos}.
            </div>
        `;
    }

    totalElemento.textContent = formatoPrecio(pedido.total);
}

// PEDIDO POR WHATSAPP

function pedirWhatsApp() {

    if (carrito.length === 0) {
        alert("Primero agrega productos al carrito.");
        return;
    }

    // CAMBIA ESTE NÚMERO POR EL WHATSAPP DE AQUA DOLCE
    // Perú: 51 + los 9 dígitos del número
    const telefono = "51951025708";

    const pedido = calcularPedido();

    let mensaje = "¡Hola! Quiero realizar un pedido en AQUA DOLCE:\n\n";

    pedido.detalles.forEach(producto => {

        mensaje += `${producto.nombre}\n`;
        mensaje += `Cantidad comprada: ${producto.cantidad}\n`;
        mensaje += `Precio por unidad: ${formatoPrecio(producto.precioAplicado)}\n`;
        mensaje += `Subtotal: ${formatoPrecio(producto.subtotal)}\n`;

        if (producto.regalo > 0) {
            mensaje += `Regalo: ${producto.regalo} bidón(es) gratis\n`;
        }

        mensaje += "\n";
    });

    mensaje += "--------------------------\n";
    mensaje += `TOTAL A PAGAR: ${formatoPrecio(pedido.total)}\n`;

    if (pedido.regalos > 0) {
        mensaje += `BIDONES DE REGALO: ${pedido.regalos}\n`;
        mensaje += `TOTAL DE BIDONES ENTREGADOS: ${pedido.cantidadEntregada}\n`;
    }

    mensaje += "\nGracias. Espero su confirmación.";

    const url = `https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`;

    window.open(url, "_blank");
}

// INICIAR PÁGINA

document.addEventListener("DOMContentLoaded", () => {
    mostrarProductos();
    actualizarCarrito();
});
