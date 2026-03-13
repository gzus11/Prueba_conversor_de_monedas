const apiURL = "https://mindicador.cl/api";
const btnBuscar = document.querySelector("#btnBuscar");
const resultado = document.querySelector("#resultado");
const errorMsg = document.querySelector("#error-msg");
let myChart = null; // Variable para controlar la instancia del gráfico

// Función principal de búsqueda
btnBuscar.addEventListener("click", async () => {
    const monto = document.querySelector("#inputMonto").value;
    const moneda = document.querySelector("#selectMoneda").value;

    if (!monto || !moneda) {
        alert("Por favor, ingresa el monto y selecciona una moneda.");
        return;
    }

    try {
        const data = await getMonedas(apiURL);
        const valorMoneda = data[moneda].valor;
        const conversion = (monto / valorMoneda).toFixed(2);
        
        resultado.innerHTML = `Resultado: $${conversion}`;
        errorMsg.innerHTML = ""; // Limpiar errores previos

        // Después de convertir, se crea  el gráfico
        renderGrafico(moneda);
        
    } catch (error) {
        errorMsg.innerHTML = `Error al obtener los datos: ${error.message}`;
    }
});

// Obtener datos generales 
async function getMonedas(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error("No se pudo conectar con la API");
    return await res.json();
}

// Lógica para el gráfico 
async function renderGrafico(moneda) {
    try {
        const res = await fetch(`${apiURL}/${moneda}`);
        const data = await res.json();
        
        // Se toma los últimos 10 días 
        const ultimosDiez = data.serie.slice(0, 10).reverse();
        
        const labels = ultimosDiez.map(dia => dia.fecha.split("T")[0]);
        const valores = ultimosDiez.map(dia => dia.valor);

        const ctx = document.getElementById('myChart').getContext('2d');

        // Si ya existe un gráfico, se destruye para crear uno nuevo
        if (myChart) {
            myChart.destroy();
        }

        myChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: `Historial últimos 10 días (${moneda.toUpperCase()})`,
                    data: valores,
                    borderColor: '#ff4d4d',
                    borderWidth: 2
                }]
            }
        });
    } catch (error) {
        errorMsg.innerHTML = "Error al generar el gráfico.";
    }
}