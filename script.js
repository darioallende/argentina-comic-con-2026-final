
/* ==========================================
   ARGENTINA COMIC CON 2026
   SISTEMA GENERAL DE COMPRA
   ENTRADAS + MERCH
========================================== */


/* ENTRADAS DISPONIBLES */

const entradas = {

    daypass: {
        nombre: "DAY PASS",
        precio: 46000
    },

    goldpass: {
        nombre: "GOLD PASS",
        precio: 99000
    }

};


/* INICIAR CUANDO CARGUE EL HTML */

document.addEventListener("DOMContentLoaded", function () {


    /* ==========================================
       FUNCIONES GENERALES
    ========================================== */

    function formatoPrecio(valor) {

        return "$" + Number(valor).toLocaleString("es-AR");

    }


    function recuperarDatos(clave) {

        try {

            const datos = JSON.parse(localStorage.getItem(clave));

            return Array.isArray(datos) ? datos : [];

        } catch (error) {

            return [];

        }

    }


    /* ==========================================
       RECUPERAR Y UNIFICAR EL CARRITO
    ========================================== */

    let carrito = recuperarDatos("carritoComicCon");


    carrito = carrito.filter(function (item) {

        return item && (
            entradas[item.tipo] ||
            item.tipo === "merch"
        );

    });


    /* NORMALIZAR PRODUCTOS DE MERCH */

    carrito.forEach(function (item) {

        if (item.tipo === "merch") {

            item.cantidad = Math.max(1, Number(item.cantidad) || 1);

            item.precio = Number(item.precio) || 0;

        }

    });


    function guardarCarrito() {

        localStorage.setItem(
            "carritoComicCon",
            JSON.stringify(carrito)
        );

    }


    function calcularTotal() {

        return carrito.reduce(function (total, item) {

            if (item.tipo === "merch") {

                return total + (
                    Number(item.precio) * Number(item.cantidad)
                );

            }

            return total + entradas[item.tipo].precio;

        }, 0);

    }


    function hayEntradas() {

        return carrito.some(function (item) {

            return entradas[item.tipo];

        });

    }


    /* ==========================================
       MOSTRAR EL CARRITO
       COMPATIBLE CON INICIO, FECHAS Y MERCH
    ========================================== */

    function mostrarCarrito() {

        const contenedor =
            document.getElementById("carrito-items") ||
            document.getElementById("carrito-lista");

        const total = document.getElementById("carrito-total");

        const carritoVacio = document.getElementById("carrito-vacio");

        const botonCompra = document.getElementById("btn-ir-compra");

        const botonVaciar = document.getElementById("vaciar-carrito");


        if (total) {

            total.textContent = formatoPrecio(calcularTotal());

        }


        if (carritoVacio) {

            carritoVacio.style.display =
                carrito.length === 0 ? "block" : "none";

        }


        if (botonVaciar) {

            botonVaciar.disabled = carrito.length === 0;

        }


        if (botonCompra) {

            botonCompra.disabled = carrito.length === 0;

        }


        if (!contenedor) {

            return;

        }


        contenedor.innerHTML = "";


        if (carrito.length === 0) {

            contenedor.innerHTML =
                "<p>Tu carrito está vacío.</p>";

            return;

        }


        carrito.forEach(function (item) {

            const fila = document.createElement("div");

            fila.className = "carrito-item";


            const nombre = document.createElement("span");


            if (item.tipo === "merch") {

                nombre.textContent =
                    item.nombre + " x " + item.cantidad;

            } else {

                const producto = entradas[item.tipo];

                nombre.textContent = producto.nombre;

                if (item.dia) {

                    nombre.textContent += " - " + item.dia;

                }

            }


            const precio = document.createElement("strong");


            if (item.tipo === "merch") {

                precio.textContent = formatoPrecio(
                    item.precio * item.cantidad
                );

            } else {

                precio.textContent = formatoPrecio(
                    entradas[item.tipo].precio
                );

            }


            const botonEliminar = document.createElement("button");

            botonEliminar.type = "button";

            botonEliminar.textContent = "QUITAR";


            botonEliminar.addEventListener("click", function () {

                carrito = carrito.filter(function (producto) {

                    return producto.id !== item.id;

                });

                guardarCarrito();

                mostrarCarrito();

                mostrarResumenCompra();

            });


            fila.appendChild(nombre);

            fila.appendChild(precio);

            fila.appendChild(botonEliminar);


            /* CONTROLES DE CANTIDAD PARA MERCH */

            if (item.tipo === "merch") {

                const botonMenos = document.createElement("button");

                botonMenos.type = "button";

                botonMenos.textContent = "−";

                botonMenos.setAttribute("aria-label", "Restar unidad");


                botonMenos.addEventListener("click", function () {

                    item.cantidad--;

                    if (item.cantidad <= 0) {

                        carrito = carrito.filter(function (producto) {

                            return producto.id !== item.id;

                        });

                    }

                    guardarCarrito();

                    mostrarCarrito();

                    mostrarResumenCompra();

                });


                const botonMas = document.createElement("button");

                botonMas.type = "button";

                botonMas.textContent = "+";

                botonMas.setAttribute("aria-label", "Agregar unidad");


                botonMas.addEventListener("click", function () {

                    item.cantidad++;

                    guardarCarrito();

                    mostrarCarrito();

                    mostrarResumenCompra();

                });


                fila.appendChild(botonMenos);

                fila.appendChild(botonMas);

            }


            contenedor.appendChild(fila);

        });

    }


    /* ==========================================
       AGREGAR ENTRADAS Y PRODUCTOS DE MERCH
    ========================================== */

    const botonesAgregar = document.querySelectorAll(
        "[data-agregar], .agregar-carrito"
    );


    botonesAgregar.forEach(function (boton) {

        boton.addEventListener("click", function () {

            const tipo = boton.dataset.agregar ||
    (entradas[boton.dataset.id] ? boton.dataset.id : "");


            /* AGREGAR ENTRADAS */

            if (tipo && entradas[tipo]) {

                const nuevaEntrada = {

                    id: Date.now() + Math.random(),

                    tipo: tipo,

                    dia: ""

                };

                carrito.push(nuevaEntrada);

            }


            /* AGREGAR PRODUCTOS DE MERCH */

            else if (
                boton.dataset.nombre &&
                boton.dataset.precio
            ) {

                const nombre = boton.dataset.nombre;

                const precio = Number(boton.dataset.precio);

                const id = boton.dataset.id || nombre;


                if (!Number.isFinite(precio) || precio <= 0) {

                    return;

                }


                const productoExistente = carrito.find(function (item) {

                    return (
                        item.tipo === "merch" &&
                        item.id === id
                    );

                });


                if (productoExistente) {

                    productoExistente.cantidad++;

                } else {

                    carrito.push({

                        id: id,

                        tipo: "merch",

                        nombre: nombre,

                        precio: precio,

                        cantidad: 1

                    });

                }

            }


            else {

                return;

            }


            guardarCarrito();

            mostrarCarrito();

            mostrarResumenCompra();


            const textoOriginal =
                boton.dataset.textoOriginal || boton.textContent.trim();

            boton.dataset.textoOriginal = textoOriginal;

            boton.textContent = "¡AGREGADO!";


            setTimeout(function () {

                boton.textContent = textoOriginal;

            }, 1200);

        });

    });


    /* ==========================================
       VACIAR EL CARRITO
    ========================================== */

    const botonVaciar = document.getElementById("vaciar-carrito");


    if (botonVaciar) {

        botonVaciar.addEventListener("click", function () {

            carrito = [];

            guardarCarrito();

            mostrarCarrito();

            mostrarResumenCompra();


            const selectorDia = document.getElementById("dia-pass");

            if (selectorDia) {

                selectorDia.value = "";

            }

        });

    }


    /* ==========================================
       IR A FINALIZAR LA COMPRA
    ========================================== */

    const botonIrCompra = document.getElementById("btn-ir-compra");


    if (botonIrCompra) {

        botonIrCompra.addEventListener("click", function () {

            if (carrito.length === 0) {

                alert("Primero agregá una entrada o un producto al carrito.");

                return;

            }

            window.location.href = "finalizar-compra.html";

        });

    }


    /* ==========================================
       SELECTOR DE DÍA EN LA PÁGINA FECHAS
    ========================================== */

    const selectorDia = document.getElementById("dia-pass");


    if (selectorDia) {

        selectorDia.addEventListener("change", function () {

            carrito.forEach(function (item) {

                if (item.tipo === "daypass") {

                    item.dia = selectorDia.value;

                }

            });

            guardarCarrito();

            mostrarCarrito();

            mostrarResumenCompra();

        });

    }


    /* ==========================================
       ELEMENTOS DE FINALIZAR COMPRA
    ========================================== */

    const formulario = document.getElementById("form-compra");

    const entradaSeleccionada = document.getElementById(
        "entrada-seleccionada"
    );

    const medioPago = document.getElementById("medio-pago");

    const cuotas = document.getElementById("cuotas");

    const mensajeCuotas = document.getElementById("mensaje-cuotas");

    const numeroTarjeta = document.getElementById("numero-tarjeta");

    const totalPago = document.getElementById("total-pago");

    const totalCompra = document.getElementById("total-compra");

    const mensajeCompra = document.getElementById("mensaje-compra");

    const historialLista = document.getElementById("historial-lista");


    /* ==========================================
       HISTORIAL: UNIFICAR COMPRAS ANTERIORES
    ========================================== */

    let historial = recuperarDatos("comprasComicCon");

    const historialMerchAnterior = recuperarDatos("historialComicCon");


    historialMerchAnterior.forEach(function (compra) {

        const identificador =
            compra.numero || compra.numeroCompra;


        const yaExiste = historial.some(function (anterior) {

            return (
                anterior.numero === identificador ||
                anterior.numeroCompra === identificador
            );

        });


        if (!yaExiste) {

            historial.push({

                numero: identificador || (
                    "ACC-2026-" + Date.now().toString().slice(-6)
                ),

                fecha: compra.fecha || "",

                nombre: compra.nombre || "",

                email: compra.email || "",

                dni: compra.dni || "",

                titular: compra.nombre || "",

                entrada: "",

                productos: Array.isArray(compra.productos)
                    ? compra.productos
                    : [],

                total: Number(compra.total) || 0,

                tarjeta: compra.tarjeta || "",

                ultimosDigitos: compra.ultimosDigitos || "",

                cuotas: Number(compra.cuotas) || 1,

                estado: "Compra de demostración registrada"

            });

        }

    });


    function guardarHistorial() {

        localStorage.setItem(
            "comprasComicCon",
            JSON.stringify(historial)
        );

    }


    /* GUARDAR LA MIGRACIÓN UNA SOLA VEZ */

    if (historialMerchAnterior.length > 0) {

        guardarHistorial();

    }


    function mostrarCompras() {

        if (!historialLista) {

            return;

        }


        historialLista.innerHTML = "";


        if (historial.length === 0) {

            historialLista.textContent =
                "Todavía no tenés compras realizadas.";

            return;

        }


        historial.forEach(function (compra) {

            const tarjetaCompra = document.createElement("article");

            tarjetaCompra.className = "historial-item";


            const informacion = document.createElement("div");

            const codigo = document.createElement("strong");

            codigo.textContent = compra.numero || "Compra registrada";


            const detalle = document.createElement("p");


            const partes = [];


            if (compra.entrada) {

                partes.push(compra.entrada);

            }


            if (Array.isArray(compra.productos)) {

                compra.productos.forEach(function (producto) {

                    partes.push(
                        producto.nombre +
                        " x " +
                        (Number(producto.cantidad) || 1)
                    );

                });

            }


            detalle.textContent =
                (compra.fecha ? compra.fecha + " · " : "") +
                (partes.join(" / ") || "Detalle de compra");


            const pago = document.createElement("small");

            pago.textContent =
                (compra.tarjeta || "Medio de pago") +
                " · " +
                (Number(compra.cuotas) || 1) +
                " cuota(s)";


            informacion.appendChild(codigo);

            informacion.appendChild(detalle);

            informacion.appendChild(pago);


            const importe = document.createElement("div");

            const precio = document.createElement("strong");

            precio.textContent = formatoPrecio(compra.total);


            const estado = document.createElement("small");

            estado.textContent =
                compra.estado || "Compra de demostración registrada";


            importe.appendChild(precio);

            importe.appendChild(estado);


            tarjetaCompra.appendChild(informacion);

            tarjetaCompra.appendChild(importe);

            historialLista.appendChild(tarjetaCompra);

        });

    }


    /* ==========================================
       RESUMEN DE LA COMPRA
       ENTRADAS + MERCH
    ========================================== */

    function mostrarResumenCompra() {

        if (totalPago) {

            totalPago.textContent = formatoPrecio(calcularTotal());

        }


        if (totalCompra) {

            totalCompra.textContent = formatoPrecio(calcularTotal());

        }


        if (!entradaSeleccionada) {

            return;

        }


        entradaSeleccionada.innerHTML = "";


        if (carrito.length === 0) {

            entradaSeleccionada.textContent =
                "Tu carrito está vacío.";

            return;

        }


        carrito.forEach(function (item) {

            const fila = document.createElement("div");

            fila.className = "resumen-entrada";


            const nombre = document.createElement("h4");

            const precio = document.createElement("strong");


            /* RESUMEN DE MERCH */

            if (item.tipo === "merch") {

                nombre.textContent =
                    item.nombre + " x " + item.cantidad;

                precio.textContent = formatoPrecio(
                    item.precio * item.cantidad
                );

            }


            /* RESUMEN DE ENTRADAS */

            else {

                const producto = entradas[item.tipo];

                nombre.textContent = producto.nombre;

                precio.textContent = formatoPrecio(producto.precio);

            }


            fila.appendChild(nombre);

            fila.appendChild(precio);


            /* SELECTOR INDIVIDUAL PARA CADA DAY PASS */

            if (item.tipo === "daypass") {

                const selector = document.createElement("select");

                selector.className = "dia-pass-individual";

                selector.dataset.id = item.id;

                selector.required = true;


                selector.innerHTML = `
                    <option value="">Elegí el día</option>
                    <option value="Viernes 4 de diciembre">Viernes 4 de diciembre</option>
                    <option value="Sábado 5 de diciembre">Sábado 5 de diciembre</option>
                    <option value="Domingo 6 de diciembre">Domingo 6 de diciembre</option>
                `;


                selector.value = item.dia || "";


                selector.addEventListener("change", function () {

                    item.dia = selector.value;

                    guardarCarrito();

                    mostrarCarrito();

                });


                fila.appendChild(selector);

            }


            entradaSeleccionada.appendChild(fila);

        });

    }


    /* ==========================================
       TARJETAS Y PROMOCIONES
    ========================================== */

    function actualizarPromocion() {

        if (!medioPago || !cuotas || !mensajeCuotas) {

            return;

        }


        const tarjeta = medioPago.value;


        if (tarjeta === "American Express") {

            cuotas.innerHTML = `
                <option value="1">1 pago sin promoción</option>
            `;

            mensajeCuotas.textContent =
                "American Express: un solo pago.";

        } else {

            cuotas.innerHTML = `
                <option value="1">1 pago</option>
                <option value="2">2 cuotas</option>
                <option value="3">3 cuotas sin interés</option>
            `;


            mensajeCuotas.textContent =
                "Visa y Mastercard: hasta 3 cuotas sin interés. American Express: un solo pago.";

        }

    }


    if (medioPago) {

        medioPago.addEventListener("change", function () {

            actualizarPromocion();

            if (numeroTarjeta) {

                numeroTarjeta.value = "";

            }

        });

    }


    /* ==========================================
       FORMATO DEL NÚMERO DE TARJETA
    ========================================== */

    if (numeroTarjeta) {

        numeroTarjeta.addEventListener("input", function () {

            let numeros = numeroTarjeta.value.replace(/\D/g, "");

            const esAmex =
                medioPago && medioPago.value === "American Express";

            const maximo = esAmex ? 15 : 16;

            numeros = numeros.slice(0, maximo);


            if (esAmex) {

                numeroTarjeta.value = numeros.replace(
                    /^(\d{4})(\d{0,6})(\d{0,5})$/,
                    function (coincidencia, grupo1, grupo2, grupo3) {

                        return [grupo1, grupo2, grupo3]
                            .filter(Boolean)
                            .join(" ");

                    }
                );

            } else {

                numeroTarjeta.value = numeros.replace(
                    /(\d{4})(?=\d)/g,
                    "$1 "
                );

            }

        });

    }


    /* ==========================================
       FINALIZAR COMPRA
    ========================================== */

    if (formulario) {

        formulario.addEventListener("submit", function (evento) {

            evento.preventDefault();


            if (carrito.length === 0) {

                alert("Primero agregá una entrada o un producto al carrito.");

                return;

            }


            /* VALIDAR LOS DÍAS DE LOS DAY PASS */

            const selectoresIndividuales = document.querySelectorAll(
                ".dia-pass-individual"
            );


            let faltaDia = false;


            carrito.forEach(function (item) {

                if (item.tipo === "daypass" && !item.dia) {

                    faltaDia = true;

                }

            });


            if (faltaDia) {

                alert("Elegí el día correspondiente a cada DAY PASS.");

                return;

            }


            /* VALIDAR EL MEDIO DE PAGO */

            const tarjeta = medioPago ? medioPago.value : "";


            if (!tarjeta) {

                alert("Seleccioná un medio de pago.");

                return;

            }


            /* VALIDAR EL NÚMERO DE TARJETA */

            const numero = numeroTarjeta
                ? numeroTarjeta.value.replace(/\D/g, "")
                : "";

            const longitudCorrecta =
                tarjeta === "American Express" ? 15 : 16;


            if (numero.length !== longitudCorrecta) {

                alert("Revisá el número de tarjeta ingresado.");

                return;

            }


            /* RECUPERAR LOS DATOS DEL FORMULARIO */

            const datos = new FormData(formulario);

            const nombre = datos.get("nombre");

            const email = datos.get("email");

            const dni = datos.get("dni");

            const titular = datos.get("titular");

            const cantidadCuotas = cuotas
                ? Number(cuotas.value)
                : 1;


            /* DETALLE DE ENTRADAS */

            const detalleEntrada = carrito
                .filter(function (item) {

                    return entradas[item.tipo];

                })
                .map(function (item) {

                    const producto = entradas[item.tipo];

                    if (item.tipo === "daypass") {

                        return producto.nombre + " - " + item.dia;

                    }

                    return producto.nombre;

                })
                .join(" / ");


            /* DETALLE DE PRODUCTOS */

            const detalleProductos = carrito
                .filter(function (item) {

                    return item.tipo === "merch";

                })
                .map(function (item) {

                    return {

                        nombre: item.nombre,

                        cantidad: item.cantidad,

                        precio: item.precio

                    };

                });


            /* GENERAR CÓDIGO */

            const codigo =
                "ACC-2026-" + Date.now().toString().slice(-6);


            /* REGISTRAR LA COMPRA */

            const nuevaCompra = {

                numero: codigo,

                fecha: new Date().toLocaleDateString("es-AR"),

                nombre: nombre,

                email: email,

                dni: dni,

                titular: titular,

                entrada: detalleEntrada,

                productos: detalleProductos,

                total: calcularTotal(),

                tarjeta: tarjeta,

                ultimosDigitos: numero.slice(-4),

                cuotas: cantidadCuotas,

                estado: "Compra de demostración registrada"

            };


            historial.unshift(nuevaCompra);

            guardarHistorial();

            mostrarCompras();


            /* CONFIRMACIÓN */

            if (mensajeCompra) {

                mensajeCompra.textContent =
                    "¡Felicitaciones, " + nombre +
                    "! Tu compra de demostración fue registrada. Código: " +
                    codigo + ". No se realizó ningún cobro real.";

            }


            /* VACIAR EL CARRITO */

            carrito = [];

            guardarCarrito();

            mostrarCarrito();

            mostrarResumenCompra();


            /* LIMPIAR SELECTOR DE DÍA */

            if (selectorDia) {

                selectorDia.value = "";

            }


            /* IR A MIS COMPRAS */

            const seccionHistorial = document.getElementById("mis-compras");

            if (seccionHistorial) {

                seccionHistorial.scrollIntoView({

                    behavior: "smooth"

                });

            }

        });

    }


    /* ==========================================
       INICIAR LA PÁGINA
    ========================================== */

    guardarCarrito();

    mostrarCarrito();

    mostrarResumenCompra();

    actualizarPromocion();

    mostrarCompras();

});
