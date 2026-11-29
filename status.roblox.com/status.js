
/* ========================================
   ROBLOX STATUS API
======================================== */

const API =
"https://4277980205320394.hostedstatus.com/1.0/status/59db90dbcdeb2f04dadcf16d";

const overallStatus = document.getElementById("overallStatus");
const componentsList = document.getElementById("componentsList");
const activeIncidents = document.getElementById("activeIncidents");
const maintenanceList = document.getElementById("maintenanceList");
const incidentHistory = document.getElementById("incidentHistory");

const lastUpdated = document.getElementById("lastUpdated");
const connectionStatus = document.getElementById("connectionStatus");
const refreshButton = document.getElementById("refreshStatus");


/* ========================================
   TERJEMAHAN
======================================== */

const translations = {
    "Operational": "Beroperasi Normal",
    "Degraded Performance": "Performa Menurun",
    "Partial Outage": "Gangguan Sebagian",
    "Major Outage": "Gangguan Besar",
    "Under Maintenance": "Dalam Pemeliharaan",
    "Investigating": "Sedang Diselidiki",
    "Identified": "Masalah Ditemukan",
    "Monitoring": "Sedang Dipantau",
    "Resolved": "Telah Diselesaikan",
    "Completed": "Selesai"
};

function translate(value) {
    return translations[value] || value || "Tidak Diketahui";
}


/* ========================================
   STATUS CLASS
======================================== */

function getStatusClass(status) {

    switch (status) {

        case "Operational":
        case "Resolved":
        case "Completed":
            return "status-operational";

        case "Degraded Performance":
        case "Partial Outage":
            return "status-degraded";

        case "Major Outage":
            return "status-major";

        case "Under Maintenance":
            return "status-maintenance";

        default:
            return "status-unknown";
    }
}


/* ========================================
   ESCAPE HTML
======================================== */

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);

}


/* ========================================
   FORMAT TANGGAL
======================================== */

function formatDate(date) {

    if (!date) return "Tidak tersedia";

    const parsed = new Date(date);

    if (isNaN(parsed.getTime())) {
        return "Tidak tersedia";
    }

    return parsed.toLocaleString("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Jakarta"
    });

}


/* ========================================
   AMBIL DATA
======================================== */

async function getAPI() {

    const response = await fetch(API, {
        cache: "no-store"
    });

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }

    return response.json();
}


/* ========================================
   STATUS KESELURUHAN
======================================== */

function renderOverall(data) {

    const status = data.status || "Unknown";
    const statusClass = getStatusClass(status);

    let title = "Status Roblox Tidak Diketahui";

    if (status === "Operational") {
        title = "Semua Sistem Beroperasi";
    } else {
        title = translate(status);
    }

    overallStatus.innerHTML = `
        <div class="overall-content">

            <span class="overall-indicator ${statusClass}"
                style="background:currentColor">
            </span>

            <div>
                <div class="overall-title">
                    ${escapeHTML(title)}
                </div>

                <div class="overall-description">
                    Status keseluruhan Roblox
                </div>
            </div>

        </div>
    `;

}


/* ========================================
   DAFTAR KOMPONEN
======================================== */

function renderComponents(groups = []) {

    if (!groups.length) {
        componentsList.innerHTML = `
            <div class="status-empty">
                Informasi layanan tidak tersedia.
            </div>
        `;
        return;
    }

    componentsList.innerHTML = groups.map(group => {

        const children = group.containers || [];

        return `
            <section class="component-group">

                <h3>${escapeHTML(group.name)}</h3>

                ${children.map(item => {

                    const statusClass =
                        getStatusClass(item.status);

                    return `
                        <div class="component-item">

                            <div class="component-name">
                                ${escapeHTML(item.name)}
                            </div>

                            <div class="status-label ${statusClass}">
                                ${escapeHTML(translate(item.status))}
                            </div>

                        </div>
                    `;

                }).join("")}

            </section>
        `;

    }).join("");

}


/* ========================================
   INSIDEN
======================================== */


/* ========================================
   GANGGUAN AKTIF
======================================== */

function renderIncidents(items = []) {

    if (!items.length) {

        activeIncidents.innerHTML = `
            <div class="status-empty">
                Tidak ada gangguan aktif saat ini.
            </div>
        `;

        return;
    }

    activeIncidents.innerHTML = items.map(item => {

        const messages = item.messages || [];
        const latest = messages[messages.length - 1];

        return `
            <article class="status-card">

                <h3>
                    ${escapeHTML(item.name)}
                </h3>

                <p>
                    ${escapeHTML(latest?.details || "Belum ada detail.")}
                </p>

                <small>
                    Pembaruan:
                    ${formatDate(latest?.datetime)}
                </small>

            </article>
        `;

    }).join("");

}


/* ========================================
   PEMELIHARAAN
======================================== */

function renderMaintenance(items = []) {

    if (!items.length) {

        maintenanceList.innerHTML = `
            <div class="status-empty">
                Tidak ada pemeliharaan terjadwal.
            </div>
        `;

        return;
    }

    maintenanceList.innerHTML = items.map(item => {

        return `
            <article class="status-card">

                <h3>${escapeHTML(item.name)}</h3>

                <p>
                    ${escapeHTML(item.message || item.description || "")}
                </p>

                <small>
                    Mulai: ${formatDate(item.scheduled_for)}
                    <br>
                    Selesai: ${formatDate(item.scheduled_until)}
                </small>

            </article>
        `;

    }).join("");

}


/* ========================================
   RIWAYAT
======================================== */


/* ========================================
   TIMELINE INSIDEN
======================================== */

function renderHistory(items = []) {

    const events = [];

    items.forEach(incident => {

        const messages = incident.messages || [];

        messages.forEach(message => {

            events.push({
                title: incident.name,
                date: message.datetime,
                description: message.details,
                status: message.status
            });

        });

    });

    // Urutkan dari kejadian terbaru

    events.sort((a, b) => {
        return new Date(b.date) - new Date(a.date);
    });

    if (!events.length) {

        incidentHistory.innerHTML = `
            <div class="status-empty">
                Belum ada pembaruan insiden yang tersedia
                dari API status saat ini.

                <br><br>

                Riwayat insiden lama dapat dilihat
                pada arsip resmi Roblox di bawah.
            </div>
        `;

        return;
    }

    incidentHistory.innerHTML = events.map(item => {

        const status = getStatusClass(
            item.status === 100 ? "Operational" :
            item.status === 200 ? "Under Maintenance" :
            item.status === 300 ? "Degraded Performance" :
            item.status === 400 ? "Partial Outage" :
            item.status === 500 ? "Major Outage" :
            "Unknown"
        );

        return `
            <div class="timeline-item">

                <span class="timeline-dot ${status}"></span>

                <div class="timeline-content">

                    <div class="timeline-title">
                        ${escapeHTML(item.title)}
                    </div>

                    <div class="timeline-date">
                        ${formatDate(item.date)}
                    </div>

                    <div class="timeline-description">
                        ${escapeHTML(item.description)}
                    </div>

                </div>

            </div>
        `;

    }).join("");

}


/* ========================================
   MUAT STATUS
======================================== */

async function loadRobloxStatus() {

    refreshButton.disabled = true;
    refreshButton.textContent = "Memuat...";

    connectionStatus.textContent = "Menghubungkan...";

    try {

        const response = await getAPI();

        if (!response.result) {
            throw new Error("Format API tidak valid.");
        }

        const data = response.result;

        console.log("Roblox Status Data:", data);

        renderOverall(data.status_overall);

        renderComponents(data.status);

        renderIncidents(data.incidents || []);

        renderMaintenance(
            data.maintenance?.upcoming || []
        );

        renderHistory(
            data.incidents || []
        );

        lastUpdated.textContent =
            "Diperbarui: " +
            formatDate(data.status_overall?.updated);

        connectionStatus.textContent = "● Terhubung";

    } catch (error) {

        console.error("Roblox Status Error:", error);

        connectionStatus.textContent = "● Koneksi gagal";

        overallStatus.innerHTML = `
            <div class="status-loading">
                Gagal mengambil informasi Roblox.
                <br>
                ${escapeHTML(error.message)}
            </div>
        `;

    } finally {

        refreshButton.disabled = false;
        refreshButton.textContent = "↻ Perbarui";

    }

}


/* ========================================
   EVENT
======================================== */

refreshButton.addEventListener("click", loadRobloxStatus);


/* ========================================
   OTOMATIS
======================================== */

loadRobloxStatus();

setInterval(loadRobloxStatus, 60000);
