/* ========================================
   1. CHECK LEAFLET
======================================== */

if (typeof L === "undefined") {
    document.getElementById("mymap").textContent =
        "Map failed to load. Please check your internet connection.";
    throw new Error("Leaflet library is not loaded.");
}


/* ========================================
   2. INITIALIZE THE MAP
======================================== */

const map = L.map("mymap");

// Esri World Street Map (Stable, free, no API key required)
L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
    {
        maxZoom: 19,
        attribution: 'Tiles &copy; Esri &mdash; Source: Esri, DeLorme, NAVTEQ, USGS, Intermap, iPC, NRCAN, Esri Japan, METI, Esri China (Hong Kong), Esri (Thailand), TomTom, 2012'
    }
).addTo(map);

// Default view (replaced by fitBounds below)
map.setView([8.3601644, 124.8683384], 13);


/* ========================================
   3. PINNED LOCATIONS
======================================== */

const locations = [
    {
        id: "1",
        name: "Northern Bukidnon State College",
        description: "Educational institution in Manolo Fortich, Bukidnon.",
        lat: 8.3601644,
        lng: 124.8683384,
        zoom: 18,
        type: "school"
    },
    {
        id: "2",
        name: "Jollibee Manolo Fortich",
        description: "Jollibee branch in Manolo Fortich, Bukidnon.",
        lat: 8.3674375,
        lng: 124.8654375,
        zoom: 18,
        type: "restaurant"
    },
    {
        id: "3",
        name: "Our Lady of Immaculate Conception Parish Church",
        description: "Roman Catholic church.",
        lat: 8.368593888447721,
        lng: 124.86579096119075,
        zoom: 18,
        type: "church"
    },
    {
        id: "4",
        name: "Montecillo Residence",
        description: "Store.",
        lat: 8.377133595110571,
        lng: 124.97273329702801,
        zoom: 18,
        type: "My House"
    },
];


/* ========================================
   4. CUSTOM MARKER ICONS
======================================== */

function makeIcon(cssClass) {
    return L.divIcon({
        className: "",
        html: '<div class="' + cssClass + '"></div>',
        iconSize: [25, 25],
        iconAnchor: [12, 12],
        popupAnchor: [0, -12]
    });
}

const icons = {
    school: makeIcon("nbsc-marker"),
    restaurant: makeIcon("jollibee-marker"),
    church: makeIcon("church-marker")
};


/* ========================================
   5. CREATE MAP MARKERS
======================================== */

const markers = [];
const locationDropdown = document.getElementById("locationDropdown");

locations.forEach(function (location) {

    const marker = L.marker(
        [location.lat, location.lng],
        { icon: icons[location.type] || icons.school }
    ).addTo(map);

    marker.bindPopup(`
        <div>
            <div class="popup-title">${location.name}</div>
            <p>${location.description}</p>
            <small>
                Latitude: ${location.lat}<br>
                Longitude: ${location.lng}
            </small>
        </div>
    `);

    markers.push({ marker: marker, location: location });

    const option = document.createElement("option");
    option.value = location.id;
    option.textContent = location.name;
    locationDropdown.appendChild(option);
});


/* ========================================
   6. DISPLAY ALL LOCATIONS
======================================== */

const locationBounds = L.latLngBounds(
    locations.map(function (location) {
        return [location.lat, location.lng];
    })
);

function showAll() {
    map.fitBounds(locationBounds, {
        padding: [60, 60],
        maxZoom: 15
    });
}

showAll();


/* ========================================
   7. FIND A LOCATION
======================================== */

function findLocation(locationId) {

    const selected = markers.find(function (item) {
        return item.location.id === locationId;
    });

    if (!selected) return;

    map.flyTo(
        [selected.location.lat, selected.location.lng],
        selected.location.zoom,
        { animate: true, duration: 1.5 }
    );

    selected.marker.openPopup();
}


/* ========================================
   8. LOCATION DROPDOWN
======================================== */

locationDropdown.addEventListener("change", function () {
    if (this.value !== "") {
        findLocation(this.value);
    }
});


/* ========================================
   9. SEARCH PINNED LOCATIONS
======================================== */

const searchInput = document.getElementById("locationSearch");
const searchResults = document.getElementById("searchResults");

searchInput.addEventListener("input", function () {

    const searchText = this.value.toLowerCase().trim();

    searchResults.innerHTML = "";

    if (searchText === "") {
        searchResults.style.display = "none";
        return;
    }

    const filtered = markers.filter(function (item) {
        return (
            item.location.name.toLowerCase().includes(searchText) ||
            item.location.description.toLowerCase().includes(searchText)
        );
    });

    if (filtered.length === 0) {
        const noResult = document.createElement("div");
        noResult.className = "no-results";
        noResult.textContent = "No pinned location found.";
        searchResults.appendChild(noResult);
        searchResults.style.display = "block";
        return;
    }

    filtered.forEach(function (item) {
        const result = document.createElement("div");
        result.className = "search-result-item";
        result.textContent = item.location.name;

        result.addEventListener("click", function () {
            findLocation(item.location.id);
            locationDropdown.value = item.location.id;
            searchInput.value = item.location.name;
            searchResults.style.display = "none";
        });

        searchResults.appendChild(result);
    });

    searchResults.style.display = "block";
});


/* ========================================
   10. CLEAR SEARCH
======================================== */

document.getElementById("clearSearch").addEventListener("click", function () {
    searchInput.value = "";
    locationDropdown.value = "";
    searchResults.innerHTML = "";
    searchResults.style.display = "none";
    searchInput.focus();
});


/* ========================================
   11. HIDE SEARCH RESULTS WHEN CLICKING OUTSIDE
======================================== */

document.addEventListener("click", function (event) {
    if (!event.target.closest(".search-container")) {
        searchResults.style.display = "none";
    }
});


/* ========================================
   12. ZOOM OUT BUTTON
======================================== */

document.getElementById("zoomOutBtn").addEventListener("click", function () {
    map.zoomOut();
});


/* ========================================
   13. SHOW ALL LOCATIONS BUTTON
======================================== */

document.getElementById("showAllBtn").addEventListener("click", function () {
    showAll();
    locationDropdown.value = "";
    searchInput.value = "";
    searchResults.innerHTML = "";
    searchResults.style.display = "none";
});


/* ========================================
   14. RESPONSIVE MAP
======================================== */

window.addEventListener("load", function () {
    map.invalidateSize();
});

window.addEventListener("resize", function () {
    map.invalidateSize();
});


/* ========================================
   15. DEBUG MESSAGES
======================================== */

console.log("Map initialized. Total pinned locations:", markers.length);