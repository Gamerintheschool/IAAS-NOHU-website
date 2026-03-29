const listElement = document.getElementById("events-list");
const statusElement = document.getElementById("status");
const importFileInput = document.getElementById("import-file");
const addButton = document.getElementById("add-btn");
const updateButton = document.getElementById("update-btn");
const clearButton = document.getElementById("clear-btn");
const downloadButton = document.getElementById("download-btn");
const copyButton = document.getElementById("copy-btn");

const fieldTitle = document.getElementById("event-title");
const fieldDate = document.getElementById("event-date");
const fieldLocation = document.getElementById("event-location");
const fieldImage = document.getElementById("event-image");
const fieldDescription = document.getElementById("event-description");

let events = [];
let selectedIndex = -1;

const setStatus = (message, isError = false) => {
  statusElement.textContent = message;
  statusElement.style.color = isError ? "#b42318" : "#1d6a36";
};

const getPayload = () => ({
  events
});

const getFormValue = () => ({
  title: fieldTitle.value.trim(),
  date: fieldDate.value.trim(),
  location: fieldLocation.value.trim(),
  image: fieldImage.value.trim(),
  description: fieldDescription.value.trim()
});

const isValidEvent = (item) =>
  item.title && item.date && item.location && item.image && item.description;

const clearForm = () => {
  fieldTitle.value = "";
  fieldDate.value = "";
  fieldLocation.value = "";
  fieldImage.value = "";
  fieldDescription.value = "";
  selectedIndex = -1;
  updateButton.disabled = true;
};

const renderList = () => {
  if (events.length === 0) {
    listElement.innerHTML = `<div class="event-row">Henüz etkinlik eklenmedi.</div>`;
    return;
  }

  listElement.innerHTML = events
    .map(
      (event, index) => `
        <article class="event-row">
          <div class="event-head">
            <div>
              <div class="event-title">${event.title}</div>
              <div class="event-meta">${event.date} • ${event.location}</div>
            </div>
            <div class="row-actions">
              <button data-action="edit" data-index="${index}" type="button" class="secondary">Düzenle</button>
              <button data-action="delete" data-index="${index}" type="button" class="secondary">Sil</button>
            </div>
          </div>
        </article>
      `
    )
    .join("");
};

const fillFormWithEvent = (event) => {
  fieldTitle.value = event.title;
  fieldDate.value = event.date;
  fieldLocation.value = event.location;
  fieldImage.value = event.image;
  fieldDescription.value = event.description;
};

addButton.addEventListener("click", () => {
  const nextEvent = getFormValue();
  if (!isValidEvent(nextEvent)) {
    setStatus("Lütfen tüm alanları doldurun.", true);
    return;
  }
  events.push(nextEvent);
  renderList();
  clearForm();
  setStatus("Etkinlik eklendi.");
});

updateButton.addEventListener("click", () => {
  const nextEvent = getFormValue();
  if (selectedIndex < 0 || selectedIndex >= events.length) {
    setStatus("Güncellenecek etkinlik seçin.", true);
    return;
  }
  if (!isValidEvent(nextEvent)) {
    setStatus("Lütfen tüm alanları doldurun.", true);
    return;
  }
  events[selectedIndex] = nextEvent;
  renderList();
  clearForm();
  setStatus("Etkinlik güncellendi.");
});

clearButton.addEventListener("click", () => {
  clearForm();
  setStatus("Form temizlendi.");
});

listElement.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }
  const action = button.dataset.action;
  const index = Number(button.dataset.index);
  if (action === "edit") {
    selectedIndex = index;
    fillFormWithEvent(events[index]);
    updateButton.disabled = false;
    setStatus("Etkinlik düzenleme modunda.");
  }
  if (action === "delete") {
    events.splice(index, 1);
    if (selectedIndex === index) {
      clearForm();
    }
    renderList();
    setStatus("Etkinlik silindi.");
  }
});

downloadButton.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(getPayload(), null, 2)], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "events.json";
  link.click();
  URL.revokeObjectURL(url);
  setStatus("events.json indirildi.");
});

copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(JSON.stringify(getPayload(), null, 2));
    setStatus("JSON panoya kopyalandı.");
  } catch (error) {
    setStatus("Panoya kopyalanamadı.", true);
  }
});

importFileInput.addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  if (!file) {
    return;
  }
  try {
    const raw = await file.text();
    const parsed = JSON.parse(raw);
    if (!parsed.events || !Array.isArray(parsed.events)) {
      throw new Error("Geçersiz dosya");
    }
    events = parsed.events.filter(isValidEvent);
    renderList();
    clearForm();
    setStatus("JSON başarıyla yüklendi.");
  } catch (error) {
    setStatus("JSON yüklenemedi.", true);
  }
});

renderList();
