let selectedFlight = null;
let passengers = [];
let appliedPromo = null; 

const flights = [
    { id: "5J560", from: "Manila", to: "Cebu", time: "10:00 AM", price: 2500, type: "oneway", duration: "1h 15m", seats: 25, fare: "Promo Fare", terminal: "T3" },
    { id: "PR401", from: "Manila", to: "Davao", time: "12:30 PM", price: 3200, type: "oneway", duration: "1h 45m", seats: 18, fare: "Regular", terminal: "T2" },
    { id: "5J123", from: "Cebu", to: "Manila", time: "4:00 PM", price: 2400, type: "roundtrip", duration: "1h 10m", seats: 30, fare: "Promo Fare", terminal: "T3" },
    { id: "PR220", from: "Manila", to: "Bacolod", time: "6:45 AM", price: 2800, type: "roundtrip", duration: "1h 25m", seats: 20, fare: "Regular", terminal: "T1" }
];

const promos = {
    "CEBUPROMO": { route: ["Manila", "Cebu"], discount: 0.20 },
    "DAVAOFLY": { route: ["Manila", "Davao"], discount: 0.25 }
};

function showSection(id, step) {
    document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
    document.getElementById(id).classList.add("active");
    updateProgress(step);
}

function updateProgress(step) {
    const steps = document.querySelectorAll(".step");
    const lines = document.querySelectorAll(".line");
    steps.forEach((s, index) => s.classList.toggle("active", index < step));
    lines.forEach((l, index) => l.classList.toggle("active", index < step - 1));
}

function toggleReturn() {
    const type = document.getElementById("type").value;
    document.getElementById("returnDiv").classList.toggle("hidden", type === "oneway");
}

function searchFlights() {
    const from = document.getElementById("from").value.trim();
    const to = document.getElementById("to").value.trim();
    const departDateValue = document.getElementById("depart").value;
    const type = document.getElementById("type").value;
    const passengersValue = document.getElementById("passengers").value.trim();
    const passengersCount = parseInt(passengersValue);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (!from) return alert("Please enter a departure city.");
    if (!to) return alert("Please enter a destination city.");
    if (from.toLowerCase() === to.toLowerCase()) return alert("'From' and 'To' cannot be the same city.");

    const matchingFlights = flights.filter(f => f.type === type && f.from.toLowerCase() === from.toLowerCase() && f.to.toLowerCase() === to.toLowerCase());
    if (matchingFlights.length === 0) {
        const availableFrom = [...new Set(flights.filter(f => f.type === type).map(f => f.from))];
        const availableTo = [...new Set(flights.filter(f => f.type === type).map(f => f.to))];
        return alert(`No flights available.\n\nDeparture Cities: ${availableFrom.join(", ")}\nDestination Cities: ${availableTo.join(", ")}`);
    }
    if (!departDateValue) return alert("Please select a departure date.");
    const departDate = new Date(departDateValue);
    if (departDate < today) return alert("Please select a future date.");
    if (type === "roundtrip") {
        const returnDateValue = document.getElementById("return").value;
        if (!returnDateValue) return alert("Please select a return date.");
        const returnDate = new Date(returnDateValue);
        if (returnDate <= departDate) return alert("Return date must be after departure.");
    }
    if (!passengersValue) return alert("Please enter passenger count.");
    if (passengersCount < 1 || passengersCount > 50) return alert("Passengers must be between 1 and 50.");

    const list = document.getElementById("flightList");
    list.innerHTML = "";
    const available = flights.filter(f => f.type === type);

    if (available.length === 0) {
        list.innerHTML = "<p>No flights available for the selected type.</p>";
    } else {
        available.forEach(f => {
            const div = document.createElement("div");
            div.className = "flight-card";
            div.innerHTML = `
        <strong>${f.id}</strong> - ${f.from} → ${f.to}<br>
        Time: ${f.time} | ₱${f.price} | ${f.duration}<br>
        Seats: ${f.seats} | Fare Type: ${f.fare} | Terminal: ${f.terminal}<br>
        <button onclick="selectFlight('${f.id}')">Select</button>
      `;
            list.appendChild(div);
        });
    }

    
    const promoDiv = document.createElement("div");
    promoDiv.id = "promoSection";
    promoDiv.style.display = (passengersCount % 2 === 0 && passengersCount > 0) ? "block" : "none";
    promoDiv.innerHTML = `
        <label for="promo">Promo Code:</label>
        <input type="text" id="promo" placeholder="Enter promo code (optional)">
        <button onclick="applyPromo()">Apply Promo</button>
    `;
    list.appendChild(promoDiv);

    showSection("flights", 2);
}

function applyPromo() {
    const promoInput = document.getElementById("promo").value.trim().toUpperCase();
    const promo = promos[promoInput];
    if (!promo) {
        alert("Invalid promo code.");
        appliedPromo = null;
        return;
    }
    if (!selectedFlight) {
        alert("Select a flight first before applying promo.");
        return;
    }
    
    if (selectedFlight.from === promo.route[0] && selectedFlight.to === promo.route[1]) {
        appliedPromo = promo;
        alert(`✅ Promo applied! ${promo.discount * 100}% discount for ${promo.route[0]} → ${promo.route[1]} flights.`);
    } else {
        alert("❌ Promo does not apply to this route.");
        appliedPromo = null;
    }
}

function selectFlight(id) {
    selectedFlight = flights.find(f => f.id === id);
    if (!selectedFlight) return alert("Flight not found.");
    if (selectedFlight.seats <= 0) return alert("No seats available.");
    generatePassengerForms();
    showSection("passenger", 3);
}

function generatePassengerForms() {
    const count = parseInt(document.getElementById("passengers").value);
    const form = document.getElementById("passengerForm");
    form.innerHTML = "";

    for (let i = 1; i <= count; i++) {
        const div = document.createElement("div");
        div.className = "passenger-card";
        div.innerHTML = `
      <h4>Passenger ${i}</h4>
      <div class="form-group">
        <label>Full Name:</label><input type="text" id="pname${i}" required>
      </div>
      <div class="form-group">
        <label>Age:</label><input type="number" id="page${i}" min="1" max="120" required>
      </div>
      <div class="form-group">
        <label>Gender:</label>
        <select id="pgender${i}" required>
          <option value="">Select Gender</option>
          <option>Male</option>
          <option>Female</option>
        </select>
      </div>
      <div class="form-group">
        <label>Contact Number:</label><input type="tel" id="pcontact${i}" pattern="[0-9]{10,15}" required>
      </div>
    `;
        form.appendChild(div);
    }
}

function submitPassenger() {
    passengers = [];
    const count = parseInt(document.getElementById("passengers").value);

    for (let i = 1; i <= count; i++) {
        const name = document.getElementById(`pname${i}`).value.trim();
        const age = parseInt(document.getElementById(`page${i}`).value);
        const gender = document.getElementById(`pgender${i}`).value;
        const contact = document.getElementById(`pcontact${i}`).value.trim();

        if (!name || name.length < 2) return alert(`Invalid name for Passenger ${i}`);
        if (!age || age < 1 || age > 120) return alert(`Invalid age for Passenger ${i}`);
        if (!gender) return alert(`Select gender for Passenger ${i}`);
        const phoneRegex = /^[0-9]{10,15}$/;
        if (!phoneRegex.test(contact)) return alert(`Invalid contact number for Passenger ${i}`);

        passengers.push({ name, age, gender, contact });
    }

    if (!selectedFlight) return alert("Please select a flight first.");

    let total = selectedFlight.price * passengers.length;

    // 🔹 Apply promo discount if applicable
    if (appliedPromo && selectedFlight.from === appliedPromo.route[0] && selectedFlight.to === appliedPromo.route[1]) {
        const discountAmount = total * appliedPromo.discount;
        total -= discountAmount;
    }

    let passengerList = passengers.map((p, index) => `
        <p><strong>Passenger ${index + 1}:</strong> ${p.name}, ${p.age} years old, ${p.gender} - ${p.contact}</p>
    `).join("");

    const summary = `
        <h3>Flight: ${selectedFlight.id}</h3>
        <p>${selectedFlight.from} → ${selectedFlight.to}</p>
        <p>Time: ${selectedFlight.time} | ₱${selectedFlight.price}</p>
        <p>Fare Type: ${selectedFlight.fare} | Duration: ${selectedFlight.duration}</p>
        <p>Seats Available: ${selectedFlight.seats} | Terminal: ${selectedFlight.terminal}</p>
        <hr>
        <h3>Passenger(s) (${passengers.length}):</h3>
        ${passengerList}
        <hr>
        <h3>Total Price: ₱${total}</h3>
        ${appliedPromo ? `<p style="color:green;">Promo Applied: ${appliedPromo.discount * 100}% OFF</p>` : ""}
    `;
    document.getElementById("summaryDetails").innerHTML = summary;
    showSection("summary", 4);
}

function bookNow() {
    if (!selectedFlight || passengers.length === 0) {
        alert("Please complete all steps before booking.");
        return;
    }
    alert("✅ Booking Successful! Thank you for flying with DeiPaparon Airlines.");
    location.reload();
}


document.addEventListener("DOMContentLoaded", () => {
    const passengerInput = document.getElementById("passengers");
    if (!passengerInput) return;

    passengerInput.addEventListener("input", () => {
        const passengerCount = parseInt(passengerInput.value);
        const promoSection = document.getElementById("promoSection");

        if (promoSection) {
            promoSection.style.display = (passengerCount > 0 && passengerCount % 2 === 0)
                ? "block"
                : "none";ss
        }
   });
});
