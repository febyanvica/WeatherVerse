let chart;
let map;

/* =========================
   SAAT HALAMAN DIBUKA
========================= */

window.onload = function(){

    document.getElementById(
        "mapSection"
    ).style.display = "none";

    document.getElementById(
        "chartSection"
    ).style.display = "none";

};

/* =========================
   DARK MODE
========================= */

function toggleTheme(){

    document.body.classList.toggle("dark");

    const btn =
    document.getElementById("themeBtn");

    if(document.body.classList.contains("dark")){
        btn.innerHTML = "☀️ Light Mode";
    }else{
        btn.innerHTML = "🌙 Dark Mode";
    }
}

/* =========================
   CLOCK
========================= */

function startClock(){

    setInterval(()=>{

        const now = new Date();

        document.getElementById(
            "clock"
        ).innerHTML =
        "🕒 " +
        now.toLocaleTimeString("id-ID");

    },1000);
}

startClock();

/* =========================
   HISTORY
========================= */

/* =========================
   HISTORY
========================= */

loadHistory();

function saveHistory(city){

    let history =
    JSON.parse(
        localStorage.getItem("history")
    ) || [];

    if(!history.includes(city)){

        history.unshift(city);
    }

    history =
    history.slice(0,10);

    localStorage.setItem(
        "history",
        JSON.stringify(history)
    );

    loadHistory();
}

function loadHistory(){

    let history =
    JSON.parse(
        localStorage.getItem("history")
    ) || [];

    let html = "";

    history.forEach((city,index)=>{

        html += `
        <li>

            <span onclick="searchFromHistory('${city}')">

                📍 ${city}

            </span>

            <button
            class="delete-btn"
            onclick="deleteHistory(${index})">

            ❌

            </button>

        </li>
        `;

    });

    document.getElementById(
        "historyList"
    ).innerHTML = html;
}

/* Cari ulang saat klik history */

function searchFromHistory(city){

    document.getElementById(
        "cityInput"
    ).value = city;

    searchWeather();
}

/* Hapus satu item */

function deleteHistory(index){

    let history =
    JSON.parse(
        localStorage.getItem("history")
    ) || [];

    history.splice(index,1);

    localStorage.setItem(
        "history",
        JSON.stringify(history)
    );

    loadHistory();
}

/* Hapus semua */

function clearHistory(){

    if(
        confirm(
            "Hapus seluruh riwayat pencarian?"
        )
    ){

        localStorage.removeItem(
            "history"
        );

        loadHistory();
    }
}

/* =========================
   SEARCH WEATHER
========================= */

async function searchWeather(){

    const city =
    document.getElementById(
        "cityInput"
    ).value.trim();

    if(city === ""){

        alert(
        "Masukkan nama kota terlebih dahulu!"
        );

        return;
    }

    document.getElementById(
        "weatherCard"
    ).innerHTML =
    `
    <div class="loading">
        ⏳ Mengambil data cuaca...
    </div>
    `;

    try{

        /* GEO API */

        const geoResponse =
        await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`
        );

        const geoData =
        await geoResponse.json();

        if(!geoData.results){

            throw new Error(
            "Kota tidak ditemukan"
            );
        }

        const cityData =
        geoData.results[0];

        const lat =
        cityData.latitude;

        const lon =
        cityData.longitude;

        /* WEATHER API */

        const weatherResponse =
        await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2m`
        );

        const weatherData =
        await weatherResponse.json();

        const temp =
        weatherData.current_weather.temperature;

        const wind =
        weatherData.current_weather.windspeed;

        const code =
        weatherData.current_weather.weathercode;

        const time =
        weatherData.current_weather.time;

        /* ICON */

        let icon = "☀️";

        if(code >= 0 && code <= 2){
            icon = "☀️";
        }
        else if(code <= 48){
            icon = "☁️";
        }
        else if(code <= 67){
            icon = "🌧️";
        }
        else{
            icon = "⛈️";
        }

        /* COMFORT SCORE */

        let comfort = 100;

        if(temp > 32){
            comfort -= 20;
        }

        if(wind > 20){
            comfort -= 10;
        }

        /* AI INSIGHT */

        let insight = "";

        if(temp > 35){

            insight =
            "🔥 Cuaca sangat panas. Disarankan mengurangi aktivitas luar ruangan dan memperbanyak minum air.";

        }else if(temp > 28){

            insight =
            "🌤️ Cuaca hangat dan nyaman untuk aktivitas luar ruangan.";

        }else if(temp > 20){

            insight =
            "😊 Suhu cukup nyaman dan ideal untuk beraktivitas.";

        }else{

            insight =
            "❄️ Udara cukup dingin. Gunakan pakaian yang lebih hangat.";
        }

        /* WEATHER CARD */

        document.getElementById(
            "weatherCard"
        ).innerHTML =

        `
        <div class="weather-box">
            <h2>${icon} ${cityData.name}</h2>
            <p>🌍 ${cityData.country}</p>
        </div>

        <div class="weather-box">
            <h3>🌡️ Suhu</h3>
            <div class="big-temp">
                ${temp}°C
            </div>
        </div>

        <div class="weather-box">
            <h3>💨 Kecepatan Angin</h3>
            <h2>${wind} km/h</h2>
        </div>

        <div class="weather-box">
            <h3>⭐ Comfort Score</h3>
            <h2>${comfort}/100</h2>
        </div>

        <div class="weather-box">
            <h3>🧠 AI Insight</h3>
            <p>${insight}</p>
        </div>

        <div class="weather-box">
            <h3>📍 Koordinat</h3>
            <p>Lat : ${lat}</p>
            <p>Lon : ${lon}</p>
        </div>

        <div class="weather-box">
            <h3>🕒 Update Data</h3>
            <p>${time}</p>
        </div>
        `;

        /* TAMPILKAN MAP DAN CHART */

        document.getElementById(
            "mapSection"
        ).style.display = "block";

        document.getElementById(
            "chartSection"
        ).style.display = "block";

        /* MAP */

        showMap(
            lat,
            lon,
            cityData.name
        );

        /* CHART */

        drawChart(
            weatherData
        );

        /* BACKGROUND */

        changeBackground(code);

        /* HISTORY */

        saveHistory(
            cityData.name
        );

    }
    catch(error){

        document.getElementById(
            "mapSection"
        ).style.display = "none";

        document.getElementById(
            "chartSection"
        ).style.display = "none";

        document.getElementById(
            "weatherCard"
        ).innerHTML =

        `
        <div class="weather-box">
            <h2>❌ Kota Tidak Ditemukan</h2>
            <p>Periksa kembali nama kota.</p>
        </div>
        `;

        console.error(error);
    }
}

/* =========================
   MAP
========================= */

function showMap(lat, lon, city){

    if(map){
        map.remove();
    }

    map = L.map("map").setView(
        [lat, lon],
        10
    );

    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            attribution:
            "&copy; OpenStreetMap"
        }
    ).addTo(map);

    L.marker([lat, lon])
    .addTo(map)
    .bindPopup(`📍 ${city}`)
    .openPopup();
}

/* =========================
   CHART
========================= */

function drawChart(weatherData){

    const labels =
    weatherData.hourly.time.slice(0,24);

    const temps =
    weatherData.hourly.temperature_2m.slice(0,24);

    const ctx =
    document.getElementById(
        "tempChart"
    );

    if(chart){
        chart.destroy();
    }

    chart = new Chart(ctx,{

        type:"line",

        data:{
            labels:labels,
            datasets:[{
                label:"Suhu 24 Jam (°C)",
                data:temps,
                borderWidth:3,
                tension:.4
            }]
        }
    });
}

/* =========================
   BACKGROUND
========================= */

function changeBackground(code){

    if(code <= 2){

        document.body.style.background =
        "linear-gradient(135deg,#FFD54F,#4FC3F7)";

    }
    else if(code <= 48){

        document.body.style.background =
        "linear-gradient(135deg,#90A4AE,#CFD8DC)";

    }
    else{

        document.body.style.background =
        "linear-gradient(135deg,#37474F,#263238)";
    }
}