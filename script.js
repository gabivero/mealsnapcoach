/*
 * script.js
 *
 * Código de la aplicación MealSnap Coach. Se encarga de inicializar la
 * base de datos local (IndexedDB), gestionar el guardado de comidas con
 * fotografía, tipo y nota, renderizar la lista de comidas registradas
 * agrupadas por día y exportar las comidas de un día específico a una
 * imagen PNG combinada. Todo se ejecuta localmente en el navegador,
 * sin subir nada a servidores externos.
 */

(function () {
  let db;

  // Inicializa la base de datos
  function initDB() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open("MealSnapCoachDB", 1);
      request.onupgradeneeded = (e) => {
        const database = e.target.result;
        // Creamos un almacén para las comidas con autoincremento
        if (!database.objectStoreNames.contains("meals")) {
          const store = database.createObjectStore("meals", {
            keyPath: "id",
            autoIncrement: true,
          });
          store.createIndex("date", "date", { unique: false });
        }
      };
      request.onsuccess = () => {
        db = request.result;
        resolve();
      };
      request.onerror = (e) => {
        console.error("Error al abrir IndexedDB", e);
        reject(e);
      };
    });
  }

  // Comprime la imagen cargada para que no ocupe demasiado espacio
  function compressImage(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          // Escalamos la imagen manteniendo el aspecto
          const maxWidth = 600;
          const scale = Math.min(1, maxWidth / img.width);
          const canvas = document.createElement("canvas");
          canvas.width = img.width * scale;
          canvas.height = img.height * scale;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
          resolve(dataUrl);
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // Guarda una comida en la base de datos
  async function saveMeal() {
    const fileInput = document.getElementById("photo-input");
    const file = fileInput.files[0];
    if (!file) {
      alert("Por favor selecciona una foto de tu comida.");
      return;
    }
    const mealType = document.getElementById("meal-type").value;
    const note = document
      .getElementById("meal-note")
      .value.trim();
    const now = new Date();
    const date = now.toISOString().split("T")[0];
    // Hora en formato HH:MM
    const time = now
      .toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      .padStart(5, "0");
    const imageData = await compressImage(file);
    return new Promise((resolve, reject) => {
      const transaction = db.transaction("meals", "readwrite");
      transaction.objectStore("meals").add({
        date,
        time,
        mealType,
        note,
        imageData,
      });
      transaction.oncomplete = () => resolve();
      transaction.onerror = (e) => reject(e);
    });
  }

  // Obtiene todas las comidas de la base de datos
  function getAllMeals() {
    return new Promise((resolve, reject) => {
      const transaction = db.transaction("meals", "readonly");
      const store = transaction.objectStore("meals");
      const meals = [];
      store.openCursor().onsuccess = (e) => {
        const cursor = e.target.result;
        if (cursor) {
          meals.push(cursor.value);
          cursor.continue();
        } else {
          resolve(meals);
        }
      };
      transaction.onerror = (e) => reject(e);
    });
  }

  // Muestra las comidas agrupadas por fecha
  async function loadMeals() {
    const container = document.getElementById("meals-container");
    container.innerHTML = "";
    const meals = await getAllMeals();
    // Agrupamos por fecha
    const groups = {};
    meals.forEach((meal) => {
      if (!groups[meal.date]) groups[meal.date] = [];
      groups[meal.date].push(meal);
    });
    // Ordenamos las fechas descendentes
    const dates = Object.keys(groups).sort().reverse();
    dates.forEach((date) => {
      const section = document.createElement("div");
      section.className = "day-section";
      const heading = document.createElement("h3");
      heading.textContent = date;
      section.appendChild(heading);
      groups[date].forEach((meal) => {
        const card = document.createElement("div");
        card.className = "meal-card";
        const img = document.createElement("img");
        img.src = meal.imageData;
        img.alt = `${meal.mealType} ${meal.time}`;
        const info = document.createElement("div");
        info.className = "meal-info";
        const typeTime = document.createElement("p");
        typeTime.innerHTML = `<strong>${meal.mealType}</strong> — ${meal.time}`;
        info.appendChild(typeTime);
        if (meal.note) {
          const noteP = document.createElement("p");
          noteP.textContent = meal.note;
          info.appendChild(noteP);
        }
        card.appendChild(img);
        card.appendChild(info);
        section.appendChild(card);
      });
      container.appendChild(section);
    });
  }

  // Carga una imagen desde un data URL y devuelve un objeto HTMLImageElement
  function loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.src = src;
    });
  }

  // Envuelve texto en líneas para canvas
  function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(/\s+/);
    let line = "";
    words.forEach((word, index) => {
      const testLine = line + word + " ";
      const metrics = ctx.measureText(testLine);
      const testWidth = metrics.width;
      if (testWidth > maxWidth && index > 0) {
        ctx.fillText(line, x, y);
        line = word + " ";
        y += lineHeight;
      } else {
        line = testLine;
      }
    });
    ctx.fillText(line, x, y);
  }

  // Exporta todas las comidas de un día en una sola imagen
  async function exportDay() {
    const date = document.getElementById("export-date").value;
    if (!date) {
      alert("Selecciona una fecha para exportar.");
      return;
    }
    const meals = await getAllMeals();
    const dayMeals = meals.filter((meal) => meal.date === date);
    if (dayMeals.length === 0) {
      alert("No hay comidas registradas para esa fecha.");
      return;
    }
    // Cargamos todas las imágenes
    const images = await Promise.all(
      dayMeals.map((meal) => loadImage(meal.imageData))
    );
    const exportWidth = 600;
    let totalHeight = 0;
    // Calculamos la altura total de la imagen exportada
    images.forEach((img) => {
      const ratio = exportWidth / img.width;
      const imgHeight = img.height * ratio;
      totalHeight += imgHeight + 80; // margen para texto
    });
    const canvas = document.createElement("canvas");
    canvas.width = exportWidth;
    canvas.height = totalHeight;
    const ctx = canvas.getContext("2d");
    let y = 0;
    for (let i = 0; i < dayMeals.length; i++) {
      const meal = dayMeals[i];
      const img = images[i];
      const ratio = exportWidth / img.width;
      const imgHeight = img.height * ratio;
      ctx.drawImage(img, 0, y, exportWidth, imgHeight);
      y += imgHeight + 4;
      // Texto: tipo y hora
      ctx.font = "bold 16px sans-serif";
      ctx.fillStyle = "#333";
      ctx.fillText(`${meal.mealType} — ${meal.time}`, 10, y + 20);
      // Texto: nota
      ctx.font = "14px sans-serif";
      ctx.fillStyle = "#666";
      wrapText(ctx, meal.note || "", 10, y + 40, exportWidth - 20, 18);
      y += 60;
    }
    // Generamos la URL de descarga
    const dataUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `meals-${date}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // Evento DOMContentLoaded: iniciar DB y asociar eventos
  document.addEventListener("DOMContentLoaded", async () => {
    await initDB();
    await loadMeals();
    document
      .getElementById("save-meal")
      .addEventListener("click", async () => {
        try {
          await saveMeal();
          // Limpiamos los campos del formulario después de guardar
          document.getElementById("photo-input").value = "";
          document.getElementById("meal-note").value = "";
          await loadMeals();
        } catch (e) {
          console.error("Error al guardar la comida", e);
        }
      });
    document
      .getElementById("export-day")
      .addEventListener("click", exportDay);
  });
})();