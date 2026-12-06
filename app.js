
const photoInput = document.getElementById("photoInput");
const selectPhotos = document.getElementById("selectPhotos");
const photoGallery = document.getElementById("photoGallery");

let photos = [];

// Abrir galería del dispositivo
selectPhotos.addEventListener("click", () => {
    photoInput.click();
});

// Recibir fotografías
photoInput.addEventListener("change", (event) => {
    const files = Array.from(event.target.files);

    files.forEach(file => {
        if (!file.type.startsWith("image/")) return;

        const photo = {
            id: (window.crypto && window.crypto.randomUUID)
    ? window.crypto.randomUUID()
    : Date.now().toString() + Math.random().toString(16).slice(2),
            file: file,
            url: URL.createObjectURL(file),
            selected: true
        };

        photos.push(photo);
    });

    renderGallery();
    photoInput.value = "";
});

// Mostrar fotografías
function renderGallery() {
    photoGallery.innerHTML = "";

    photos.forEach(photo => {
        const item = document.createElement("div");
        item.className = "photo-item";

        const img = document.createElement("img");
        img.src = photo.url;
        img.alt = "Fotografía seleccionada";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = photo.selected;

        checkbox.addEventListener("change", () => {
            photo.selected = checkbox.checked;
            updateCounter();
        });

        const remove = document.createElement("button");
        remove.textContent = "Eliminar";
        remove.className = "remove-photo";

        remove.addEventListener("click", () => {
            URL.revokeObjectURL(photo.url);

            photos = photos.filter(p => p.id !== photo.id);

            renderGallery();
            updateCounter();
        });

        item.appendChild(img);
        item.appendChild(checkbox);
        item.appendChild(remove);

        photoGallery.appendChild(item);
    });

    updateCounter();
}

// Contador

function updateCounter() {
    const selected = photos.filter(p => p.selected).length;

    selectPhotos.textContent =
        `+ Seleccionar fotografías (${selected} seleccionadas)`;

    const counter = document.getElementById("selectedCount");

    if (counter) {
        counter.textContent =
            `${selected} ${selected === 1 ? "fotografía seleccionada" : "fotografías seleccionadas"}`;
    }
}


// Modalidades
document.getElementById("fullPhoto").addEventListener("click", () => {
    alert("Seleccionaste Foto completa 10×15");
});

document.getElementById("customFrame").addEventListener("click", () => {
    alert("Seleccionaste Marco personalizado");
});


let printMode = "full";

let customFrameImage = null;

document.getElementById("frameInput").addEventListener("change", async (event) => {
    const file = event.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
        const img = new Image();

        img.onload = () => {
            customFrameImage = img;
            printMode = "frame";

            alert("Marco cargado correctamente.");
        };

        img.onerror = () => {
            alert("No se pudo cargar el marco.");
        };

        img.src = reader.result;
    };

    reader.readAsDataURL(file);
});


const printPreview = document.getElementById("printPreview");
const previewInfo = document.getElementById("previewInfo");

document.getElementById("fullPhoto").addEventListener("click", () => {
    printMode = "full";
    showPreview();
});

document.getElementById("customFrame").addEventListener("click", () => {
    printMode = "frame";
    showPreview();
});

function showPreview() {
    const selectedPhoto = photos.find(photo => photo.selected);

    printPreview.innerHTML = "";

    if (!selectedPhoto) {
        printPreview.textContent = "Seleccioná una fotografía";
        return;
    }

    const img = document.createElement("img");
    img.src = selectedPhoto.url;

    printPreview.appendChild(img);

    if (printMode === "frame") {
        printPreview.style.border = "8px solid #c49b48";
    } else {
        printPreview.style.border = "none";
    }

    previewInfo.textContent =
        printMode === "full"
        ? "Foto completa · 10 × 15 cm"
        : "Foto con marco dorado · 10 × 15 cm";
}

document.getElementById("preparePrint").addEventListener("click", () => {
    showPreview();
    alert("Vista previa preparada.");
});



document.getElementById("applyFrame").addEventListener("click", async () => {
    const selectedPhoto = photos.find(photo => photo.selected);

    if (!selectedPhoto) {
        alert("Primero seleccioná una fotografía.");
        return;
    }

    if (!customFrameImage) {
        alert("Primero cargá un marco JPG o PNG.");
        return;
    }

    printMode = "frame";

    try {
        const blob = await generatePrintImage(selectedPhoto);

        printPreview.innerHTML = "";
        printPreview.style.border = "none";

        const img = document.createElement("img");
        const url = URL.createObjectURL(blob);

        img.onload = () => URL.revokeObjectURL(url);
        img.src = url;
        img.style.width = "100%";
        img.style.height = "100%";
        img.style.objectFit = "contain";

        printPreview.appendChild(img);

        previewInfo.textContent =
            "Marco personalizado · 10 × 15 cm";

    } catch (error) {
        console.error(error);
        alert("No se pudo aplicar el marco.");
    }
});




async function generatePrintImage(photo) {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 1800;

    const ctx = canvas.getContext("2d");

    const img = new Image();
    img.src = photo.url;
    await img.decode();

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 1200, 1800);

    let x = 15;
    let y = 15;
    let areaWidth = 1170;
    let areaHeight = 1770;

    if (printMode === "frame") {

        if (!customFrameImage) {
            throw new Error("Primero cargá un marco.");
        }

        x = 1200 * Number(document.getElementById("frameX").value) / 100;
        y = 1800 * Number(document.getElementById("frameY").value) / 100;

        areaWidth = 1200 * Number(document.getElementById("frameWidth").value) / 100;
        areaHeight = 1800 * Number(document.getElementById("frameHeight").value) / 100;

        areaWidth = Math.min(areaWidth, 1200 - x);
        areaHeight = Math.min(areaHeight, 1800 - y);

        const frameFile = document.getElementById("frameInput").files[0];

if (frameFile && frameFile.type !== "image/png") {
    ctx.drawImage(customFrameImage, 0, 0, 1200, 1800);
}
    }

    const scale = Math.max(
        areaWidth / img.width,
        areaHeight / img.height
    );

    const width = img.width * scale;
    const height = img.height * scale;

    const photoX = x + (areaWidth - width) / 2;
    const photoY = y + (areaHeight - height) / 2;

    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, areaWidth, areaHeight);
    ctx.clip();

    ctx.drawImage(img, photoX, photoY, width, height);

    ctx.restore();
    if (printMode === "frame" && customFrameImage) {
    const frameFile = document.getElementById("frameInput").files[0];

    if (frameFile && frameFile.type === "image/png") {
        ctx.drawImage(customFrameImage, 0, 0, 1200, 1800);
    }
}

    return new Promise((resolve, reject) => {
        canvas.toBlob(blob => {
            if (blob) resolve(blob);
            else reject(new Error("No se pudo generar la fotografía"));
        }, "image/jpeg", 0.95);
    });
}

// Generar todas las fotografías seleccionadas
document.getElementById("downloadImage").addEventListener("click", async () => {

    const selectedPhotos = photos.filter(photo => photo.selected);
    const output = document.getElementById("generatedFiles");

    if (selectedPhotos.length === 0) {
        alert("Seleccioná al menos una fotografía.");
        return;
    }

    output.innerHTML = "<p>Generando fotografías...</p>";

    try {
        const results = [];

        for (let i = 0; i < selectedPhotos.length; i++) {
            const blob = await generatePrintImage(selectedPhotos[i]);

            const url = URL.createObjectURL(blob);

            results.push({
                url,
                name: `Leo-Event-Print-${i + 1}.jpg`
            });
        }

        output.innerHTML = "";

        const title = document.createElement("h3");
        title.textContent = `${results.length} fotografías listas`;
        output.appendChild(title);

        results.forEach(file => {
            const link = document.createElement("a");

            link.href = file.url;
            link.download = file.name;
            link.textContent = "Descargar " + file.name;
            link.className = "download-link";

            output.appendChild(link);
        });

    } catch (error) {
        console.error(error);
        alert("Hubo un problema al generar las fotografías.");
        output.textContent = "No se pudieron generar las imágenes.";
    }
});


document.getElementById("printSelected").addEventListener("click", async () => {
    const selectedPhotos = photos.filter(photo => photo.selected);

    if (selectedPhotos.length === 0) {
        alert("Seleccioná al menos una fotografía.");
        return;
    }

    const progressBox = document.getElementById("printProgress");
    const progressText = document.getElementById("progressText");
    const progressBar = document.getElementById("progressBar");
    const printButton = document.getElementById("printSelected");

    progressBox.style.display = "block";
    progressBar.value = 0;
    progressText.textContent = `Preparando foto 0 de ${selectedPhotos.length}...`;
    printButton.disabled = true;

    try {
        const { jsPDF } = window.jspdf;

        const pdf = new jsPDF({
            orientation: "portrait",
            unit: "mm",
            format: [100, 150]
        });

        for (let i = 0; i < selectedPhotos.length; i++) {
            progressText.textContent =
                `Preparando foto ${i + 1} de ${selectedPhotos.length}...`;

            const blob = await generatePrintImage(selectedPhotos[i]);

            const dataURL = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.onerror = reject;
                reader.readAsDataURL(blob);
            });

            if (i > 0) pdf.addPage([100, 150], "portrait");

            pdf.addImage(dataURL, "JPEG", 0, 0, 100, 150);

            progressBar.value = Math.round(
                ((i + 1) / selectedPhotos.length) * 100
            );
        }

        progressText.textContent = "PDF listo. Abriendo impresión...";
        pdf.autoPrint();
        window.open(pdf.output("bloburl"), "_blank");

    } catch (error) {
        console.error(error);
        alert("No se pudo preparar el PDF. Revisá las fotografías e intentá nuevamente.");
        progressText.textContent = "Ocurrió un error al preparar el PDF.";

    } finally {
        printButton.disabled = false;
    }
});

document.getElementById("clearSelection").addEventListener("click", () => {
    photos.forEach(photo => {
        photo.selected = false;
    });

    renderGallery();

    const progressBox = document.getElementById("printProgress");
    if (progressBox) {
        progressBox.style.display = "none";
    }

    alert("Se limpió la selección de fotografías.");
});

document.getElementById("selectAll").addEventListener("click", () => {
    photos.forEach(photo => {
        photo.selected = true;
    });

    renderGallery();

    alert("Se seleccionaron todas las fotografías.");
});


const frameControls = [
    "frameX",
    "frameY",
    "frameWidth",
    "frameHeight"
];

let frameUpdateTimer;

frameControls.forEach(id => {
    document.getElementById(id).addEventListener("input", () => {

        clearTimeout(frameUpdateTimer);

        frameUpdateTimer = setTimeout(() => {
            if (customFrameImage && photos.some(photo => photo.selected)) {
                document.getElementById("applyFrame").click();
            }
        }, 150);

    });
});


let frameDB;

const frameDBRequest = indexedDB.open("LeoEventPrintDB", 1);

frameDBRequest.onupgradeneeded = (event) => {
    const db = event.target.result;

    if (!db.objectStoreNames.contains("frames")) {
        db.createObjectStore("frames", {
            keyPath: "id",
            autoIncrement: true
        });
    }
};

frameDBRequest.onsuccess = (event) => {
    frameDB = event.target.result;
    console.log("Base de datos conectada correctamente");
    renderSavedFrames();
};

frameDBRequest.onerror = (event) => {
    console.error("Error en la base de datos", event);
};


document.getElementById("saveFrame").addEventListener("click", () => {

    const name = document.getElementById("frameName").value.trim();
    const file = document.getElementById("frameInput").files[0];

    if (!name) {
        alert("Ingresá un nombre para el diseño.");
        return;
    }

    if (!file || !customFrameImage) {
        alert("Primero cargá un marco.");
        return;
    }

    if (!frameDB) {
        alert("La base de datos todavía no está disponible.");
        return;
    }

    const frame = {
        name: name,
        image: file,
        type: file.type,
        x: document.getElementById("frameX").value,
        y: document.getElementById("frameY").value,
        width: document.getElementById("frameWidth").value,
        height: document.getElementById("frameHeight").value,
        createdAt: new Date().toISOString()
    };

    const transaction = frameDB.transaction("frames", "readwrite");
    const store = transaction.objectStore("frames");

    store.add(frame);

    transaction.oncomplete = () => {
        alert("Marco guardado correctamente.");
        renderSavedFrames();
        document.getElementById("frameName").value = "";
    };

    transaction.onerror = () => {
        alert("No se pudo guardar el marco.");
    };
});


function renderSavedFrames() {

    if (!frameDB) return;

    const container = document.getElementById("savedFrames");

    const transaction = frameDB.transaction("frames", "readonly");
    const store = transaction.objectStore("frames");
    const request = store.getAll();

    request.onsuccess = () => {

        container.innerHTML = "";

        const frames = request.result;

        if (frames.length === 0) {
            container.textContent = "No hay marcos guardados.";
            return;
        }

        frames.forEach(frame => {

            const card = document.createElement("div");
            card.className = "saved-frame-card";

            const img = document.createElement("img");
            const url = URL.createObjectURL(frame.image);

            img.onload = () => URL.revokeObjectURL(url);
            img.src = url;

            const name = document.createElement("h4");
            name.textContent = frame.name;

            
const useButton = document.createElement("button");
useButton.textContent = "Usar marco";
useButton.className = "btn primary";

useButton.addEventListener("click", async () => {
    await loadSavedFrame(frame);
});

const deleteButton = document.createElement("button");
deleteButton.textContent = "Eliminar";
deleteButton.className = "remove-photo";

deleteButton.addEventListener("click", () => {

    if (!confirm("¿Querés eliminar este marco?")) return;

    const transaction = frameDB.transaction("frames", "readwrite");

    transaction.objectStore("frames").delete(frame.id);

    transaction.oncomplete = () => {
        renderSavedFrames();
    };

    transaction.onerror = () => {
        alert("No se pudo eliminar el marco.");
    };
});

card.append(img, name, useButton, deleteButton);

            container.appendChild(card);

        });
    };
}


async function loadSavedFrame(frame) {

    const url = URL.createObjectURL(frame.image);
    const img = new Image();

    try {
        img.src = url;
        await img.decode();

        const file = new File(
            [frame.image],
            frame.name,
            { type: frame.type }
        );

        const transfer = new DataTransfer();
        transfer.items.add(file);

        document.getElementById("frameInput").files = transfer.files;

        customFrameImage = img;
        printMode = "frame";

        document.getElementById("frameName").value = frame.name;
        document.getElementById("frameX").value = frame.x;
        document.getElementById("frameY").value = frame.y;
        document.getElementById("frameWidth").value = frame.width;
        document.getElementById("frameHeight").value = frame.height;

        if (photos.some(photo => photo.selected)) {
            document.getElementById("applyFrame").click();
        }

        alert("Marco recuperado correctamente.");

    } catch (error) {
        console.error(error);
        alert("No se pudo recuperar el marco.");
    } finally {
        URL.revokeObjectURL(url);
    }
}

if ("serviceWorker" in navigator) {

    window.addEventListener("load", () => {

        navigator.serviceWorker.register("./sw.js")
            .then(() => {
                console.log("Service Worker registrado correctamente");
            })
            .catch(error => {
                console.error("Error en Service Worker:", error);
            });

    });
}
