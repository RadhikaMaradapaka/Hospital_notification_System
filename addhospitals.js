// =========================
// addhospitals.js
// Auto-fetch nearby hospitals using Geoapify API
// =========================

// Your Geoapify API key
const GEOAPIFY_API_KEY = "9c4f900caf3347b0b111e74294de52ed";

// This function initializes the hospital fetching and table/map population
async function loadNearbyHospitals(map, userLocation) {
  const { latitude, longitude } = userLocation;
  const apiUrl = `https://api.geoapify.com/v2/places?categories=healthcare.hospital&filter=circle:${longitude},${latitude},5000&bias=proximity:${longitude},${latitude}&limit=10&apiKey=${GEOAPIFY_API_KEY}`;

  try {
    const response = await fetch(apiUrl);
    const data = await response.json();

    const hospitals = data.features;
    const tableBody = document.querySelector("#hospitalTable tbody");

    // Clear previous entries
    tableBody.innerHTML = "";

    hospitals.forEach(hospital => {
      const name = hospital.properties.name || "Unnamed Hospital";
      const address = hospital.properties.formatted || "Address not available";
      const distance = (hospital.properties.distance / 1000).toFixed(2);

      // Create row
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${name}</td>
        <td>${distance}</td>
        <td>${address}</td>
        <td>Yes ✅</td>
        <td>
          <button class="btn btn-danger" onclick="showConfirmation('${name}', '${address}', ${latitude}, ${longitude})">
            Send Alert
          </button>
        </td>
      `;
      tableBody.appendChild(row);

      // Add hospital marker to map
      const [lng, lat] = hospital.geometry.coordinates;
      L.marker([lat, lng], {
        icon: L.icon({
          iconUrl: 'https://cdn-icons-png.flaticon.com/512/2965/2965567.png',
          iconSize: [25, 25],
          iconAnchor: [12, 25],
          popupAnchor: [0, -20]
        })
      })
        .addTo(map)
        .bindPopup(`<strong>${name}</strong><br>${address}`);
    });

  } catch (error) {
    console.error("Error fetching hospitals:", error);
    alert("⚠️ Unable to load nearby hospitals. Please check your internet or API key.");
  }
}

// =========================
// Location detection + initialization
// =========================
if (navigator.geolocation) {
  navigator.geolocation.getCurrentPosition(async position => {
    const userLocation = {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude
    };

    // Initialize map
    const map = L.map('map').setView([userLocation.latitude, userLocation.longitude], 14);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    // Add user marker
    L.marker([userLocation.latitude, userLocation.longitude])
      .addTo(map)
      .bindPopup("You are here")
      .openPopup();

    // Fetch hospitals
    await loadNearbyHospitals(map, userLocation);

  }, () => {
    alert("Unable to retrieve your location. Please enable GPS.");
  });
} else {
  alert("Geolocation is not supported by your browser.");
}
