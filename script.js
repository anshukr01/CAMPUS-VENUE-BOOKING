const venues = [
  { name: "Auditorium", seats: 500, projector: "Laser 6000 lm", mic: "6 wireless mics", ac: "Central AC" },
  { name: "Mini Seminar Hall", seats: 80, projector: "Full HD DLP", mic: "2 handheld mics", ac: "Split AC" },
  { name: "Smart Classroom", seats: 40, projector: 'Smart board 75"', mic: "Lapel mic", ac: "Split AC" },
  { name: "Conference Room", seats: 20, projector: "4K display", mic: "Table mic array", ac: "Split AC" }
];

const times = [
  "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM"
];

const venueList = document.getElementById("venueList");
const details = document.getElementById("details");
const slotList = document.getElementById("slotList");
const dateInput = document.getElementById("date");
const form = document.getElementById("form");
const message = document.getElementById("message");

let selectedVenue = 0;
let selectedSlot = null;
const myBookings = new Set();

const today = new Date();
const month = String(today.getMonth() + 1).padStart(2, "0");
const day = String(today.getDate()).padStart(2, "0");
dateInput.value = `${today.getFullYear()}-${month}-${day}`;

function setMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle("error", isError);
}

function bookingKey(slotIndex) {
  return `${selectedVenue}|${dateInput.value}|${slotIndex}`;
}

function showVenues() {
  venueList.replaceChildren();

  venues.forEach((venue, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = venue.name;
    button.classList.toggle("active", index === selectedVenue);
    button.setAttribute("aria-pressed", String(index === selectedVenue));

    button.addEventListener("click", () => {
      selectedVenue = index;
      selectedSlot = null;
      setMessage("");
      refresh();
    });

    venueList.appendChild(button);
  });
}

function showDetails() {
  const venue = venues[selectedVenue];
  details.innerHTML = `
    <h2>${venue.name}</h2>
    <p><strong>Seating Capacity:</strong> ${venue.seats}</p>
    <p><strong>Projector:</strong> ${venue.projector}</p>
    <p><strong>Mic System:</strong> ${venue.mic}</p>
    <p><strong>AC:</strong> ${venue.ac}</p>
  `;
}

function getStatus(slotIndex) {
  if (myBookings.has(bookingKey(slotIndex))) return "pending";

  // Sample availability for this front-end demo.
  const dayOfMonth = Number(dateInput.value.slice(-2));
  const number = (dayOfMonth + selectedVenue + slotIndex) % 6;
  if (number === 0) return "reserved";
  if (number === 1) return "pending";
  return "available";
}

function showSlots() {
  slotList.replaceChildren();

  if (!dateInput.value) {
    slotList.textContent = "Choose a date to see the time slots.";
    return;
  }

  times.forEach((time, index) => {
    const status = getStatus(index);
    const isSelected = index === selectedSlot;
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = status === "available" ? time : `${time} (${status})`;
    button.className = isSelected ? "selected" : status;
    button.disabled = status !== "available";
    button.setAttribute("aria-pressed", String(isSelected));

    button.addEventListener("click", () => {
      selectedSlot = index;
      setMessage("");
      showSlots();
      slotList.children[index].focus();
    });

    slotList.appendChild(button);
  });
}

function refresh() {
  showVenues();
  showDetails();
  showSlots();
}

dateInput.addEventListener("change", () => {
  selectedSlot = null;
  setMessage("");
  showSlots();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!dateInput.value || selectedSlot === null) {
    setMessage("Please choose a date and an available time slot.", true);
    return;
  }

  const venue = venues[selectedVenue];
  const attendance = Number(document.getElementById("attendance").value);

  if (attendance > venue.seats) {
    setMessage(`This venue can seat up to ${venue.seats} people.`, true);
    return;
  }

  if (getStatus(selectedSlot) !== "available") {
    setMessage("This slot is no longer available. Please choose another.", true);
    return;
  }

  const eventName = document.getElementById("eventName").value.trim();
  const equipment = Array.from(
    form.querySelectorAll('input[name="av"]:checked'),
    (input) => input.value
  );

  myBookings.add(bookingKey(selectedSlot));
  setMessage(
    `Demo request marked Pending: ${eventName} at ${venue.name} on ` +
    `${dateInput.value} at ${times[selectedSlot]}. Attendance: ${attendance}. ` +
    `AV: ${equipment.join(", ") || "None"}.`
  );

  selectedSlot = null;
  form.reset();
  showSlots();
});

refresh();
