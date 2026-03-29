const pastEventsGrid = document.getElementById("past-events-grid");
let pastEvents = [];

const getText = (key, fallback) => {
  if (typeof window.getI18n === "function") {
    return window.getI18n(key, fallback);
  }
  return fallback;
};

const renderEmptyState = (message) => {
  pastEventsGrid.innerHTML = `<article class="past-empty">${message}</article>`;
};

const renderPastEvents = (events) => {
  if (!Array.isArray(events) || events.length === 0) {
    renderEmptyState(getText("events.pastEmpty", "Henüz geçmiş etkinlik eklenmedi."));
    return;
  }

  const activeLang = document.documentElement.lang === "en" ? "en" : "tr";

  pastEventsGrid.innerHTML = events
    .map(
      (event) => {
        const title = activeLang === "en" ? event.title_en || event.title : event.title;
        const description =
          activeLang === "en" ? event.description_en || event.description : event.description;
        const location = activeLang === "en" ? event.location_en || event.location : event.location;
        const date = activeLang === "en" ? event.date_en || event.date : event.date;

        return `
        <article class="past-card">
          <img src="${event.image}" alt="${title}">
          <div class="past-card-body">
            <span class="past-date">${date}</span>
            <h3>${title}</h3>
            <p>${description}</p>
            <span class="past-location">${location}</span>
          </div>
        </article>
      `;
      }
    )
    .join("");
};

const loadPastEvents = async () => {
  try {
    const response = await fetch(`data/past-events/events.json?cacheBust=${Date.now()}`);
    if (!response.ok) {
      throw new Error("Etkinlik verisi bulunamadı.");
    }
    const payload = await response.json();
    pastEvents = payload.events || [];
    renderPastEvents(pastEvents);
  } catch (error) {
    renderEmptyState(getText("events.pastLoadError", "Geçmiş etkinlik verisi yüklenemedi."));
  }
};

loadPastEvents();

window.addEventListener("site-language-changed", () => {
  renderPastEvents(pastEvents);
});
