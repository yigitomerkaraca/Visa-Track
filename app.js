// Translations Dictionary
const translations = {
    tr: {
        title: "Türkiye Vize Takip",
        header_title: "Türkiye Vize Takip",
        header_desc: "Sırp vatandaşları için 180 günlük periyotta 90 gün kalış hakkı hesaplayıcı.",
        days_spent: "Geçirilen Gün",
        in_last_180: "son 180 gün içinde",
        days_remaining: "Kalan Hak",
        out_of_90: "90 gün üzerinden",
        add_record_btn: "Giriş-Çıkış Kaydı Ekle",
        past_records: "Geçmiş Kayıtlar",
        modal_title: "Yeni Kayıt Ekle",
        entry_date: "Giriş Tarihi",
        exit_date: "Çıkış Tarihi",
        cancel: "İptal",
        save: "Kaydet",
        error_date: "Çıkış tarihi giriş tarihinden önce olamaz!",
        days_word: "Gün",
        no_records: "Henüz kayıt bulunmamaktadır.",
        predict_text: "Bugün Türkiye'ye giriş yapıp hiç çıkmazsanız, yasal limitinizin (90 gün) dolacağı ve çıkış yapmanız gereken son tarih:",
        period_start_text: "180 Günlük Periyodun Başlangıcı (Bugünden Geriye):",
        months: ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"],
        days_short: ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"]
    },
    en: {
        title: "Turkey Visa Tracker",
        header_title: "Turkey Visa Tracker",
        header_desc: "90-day stay limit calculator in a 180-day period for Serbian citizens.",
        days_spent: "Days Spent",
        in_last_180: "in the last 180 days",
        days_remaining: "Days Remaining",
        out_of_90: "out of 90 days",
        add_record_btn: "Add Entry/Exit Record",
        past_records: "Past Records",
        modal_title: "Add New Record",
        entry_date: "Entry Date",
        exit_date: "Exit Date",
        cancel: "Cancel",
        save: "Save",
        error_date: "Exit date cannot be before entry date!",
        days_word: "Days",
        no_records: "No records found yet.",
        predict_text: "If you enter Turkey today and do not leave, the last date you must exit before your 90-day limit expires is:",
        period_start_text: "Start of the 180-Day Period (From Today):",
        months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
        days_short: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    },
    sr: {
        title: "Turska Viza Praćenje",
        header_title: "Turska Viza Praćenje",
        header_desc: "Kalkulator ograničenja boravka od 90 dana u periodu od 180 dana za državljane Srbije.",
        days_spent: "Provedeni Dani",
        in_last_180: "u poslednjih 180 dana",
        days_remaining: "Preostali Dani",
        out_of_90: "od 90 dana",
        add_record_btn: "Dodaj Zapis o Ulasku/Izlasku",
        past_records: "Prošli Zapisi",
        modal_title: "Dodaj Novi Zapis",
        entry_date: "Datum Ulaska",
        exit_date: "Datum Izlaska",
        cancel: "Otkaži",
        save: "Sačuvaj",
        error_date: "Datum izlaska ne može biti pre datuma ulaska!",
        days_word: "Dana",
        no_records: "Još uvek nema zapisa.",
        predict_text: "Ako danas uđete u Tursku i ne izađete, poslednji datum za izlazak pre isteka ograničenja od 90 dana je:",
        period_start_text: "Početak 180-dnevnog perioda (Od danas):",
        months: ["Januar", "Februar", "Mart", "April", "Maj", "Jun", "Jul", "Avgust", "Septembar", "Oktobar", "Novembar", "Decembar"],
        days_short: ["Pon", "Uto", "Sre", "Čet", "Pet", "Sub", "Ned"]
    }
};

let currentLang = localStorage.getItem('vize_lang') || 'tr';
let records = JSON.parse(localStorage.getItem('vize_records')) || [];
let currentTheme = localStorage.getItem('vize_theme') || 'light';
let globalPredictionDate = null;

// Calendar State
let currentDate = new Date();
let currentMonth = currentDate.getMonth();
let currentYear = currentDate.getFullYear();

// DOM Elements
const modalOverlay = document.getElementById('modalOverlay');
const openModalBtn = document.getElementById('openModalBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const closeIconBtn = document.getElementById('closeIconBtn');
const recordForm = document.getElementById('recordForm');
const recordsListList = document.getElementById('recordsList');
const emptyState = document.getElementById('emptyState');
const spentCount = document.getElementById('spentCount');
const remainCount = document.getElementById('remainCount');
const progressBar = document.getElementById('progressBar');
const progressText = document.getElementById('progressText');
const errorMsg = document.getElementById('errorMsg');

// Calendar DOM
// Calendar DOM
const currentMonthYearEl = document.getElementById('currentMonthYear');
const calDaysHeaderEl = document.getElementById('calDaysHeader');
const calendarGridEl = document.getElementById('calendarGrid');
const prevMonthBtn = document.getElementById('prevMonthBtn');
const nextMonthBtn = document.getElementById('nextMonthBtn');
const periodStartDateEl = document.getElementById('periodStartDate');
const darkModeBtn = document.getElementById('darkModeBtn');

// Initialize
function init() {
    changeLang(currentLang);
    applyTheme(currentTheme);
    renderRecords();
    calculateStats();
    renderCalendar();

    // Register Service Worker for PWA
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('service-worker.js')
            .then(reg => console.log('Service Worker registered', reg))
            .catch(err => console.error('Service Worker not registered', err));
    }
}

// Theme Handling
function applyTheme(theme) {
    if (theme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        if (darkModeBtn) darkModeBtn.textContent = '☀️';
    } else {
        document.documentElement.removeAttribute('data-theme');
        if (darkModeBtn) darkModeBtn.textContent = '🌙';
    }
}

if (darkModeBtn) {
    darkModeBtn.addEventListener('click', () => {
        currentTheme = currentTheme === 'light' ? 'dark' : 'light';
        localStorage.setItem('vize_theme', currentTheme);
        applyTheme(currentTheme);
    });
}

// Language Handling
function changeLang(lang) {
    currentLang = lang;
    localStorage.setItem('vize_lang', lang);

    // Update buttons
    document.querySelectorAll('.lang-selector button').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`btn-${lang}`).classList.add('active');

    // Update flag icon
    const logoIcon = document.getElementById('logoIcon');
    if (logoIcon) {
        if (lang === 'tr') logoIcon.textContent = '🇹🇷';
        else if (lang === 'en') logoIcon.textContent = '🇬🇧';
        else if (lang === 'sr') logoIcon.textContent = '🇷🇸';
    }

    // Update texts
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[lang][key]) {
            el.textContent = translations[lang][key];
        }
    });

    // Re-render to update dynamic texts
    renderRecords();
    calculateStats();
    renderCalendar();
}

// Global scope
window.changeLang = changeLang;

// Modal Logic
openModalBtn.addEventListener('click', () => {
    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
});

function closeModal() {
    modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
    recordForm.reset();
    errorMsg.style.display = 'none';
}

closeModalBtn.addEventListener('click', closeModal);
closeIconBtn.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
});

// Form Submit
recordForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const entryDate = document.getElementById('entryDate').value;
    const exitDate = document.getElementById('exitDate').value;

    if (new Date(exitDate) < new Date(entryDate)) {
        errorMsg.style.display = 'block';
        return;
    }
    errorMsg.style.display = 'none';

    const newRecord = {
        id: Date.now().toString(),
        entry: entryDate,
        exit: exitDate
    };

    records.push(newRecord);
    // Sort records descending by entry date
    records.sort((a, b) => new Date(b.entry) - new Date(a.entry));

    saveData();
    renderRecords();
    calculateStats();
    renderCalendar();
    closeModal();
});

function deleteRecord(id) {
    records = records.filter(r => r.id !== id);
    saveData();
    renderRecords();
    calculateStats();
    renderCalendar();
}
window.deleteRecord = deleteRecord;

function saveData() {
    localStorage.setItem('vize_records', JSON.stringify(records));
}

// Rendering
function renderRecords() {
    recordsListList.innerHTML = '';

    if (records.length === 0) {
        emptyState.style.display = 'block';
    } else {
        emptyState.style.display = 'none';

        records.forEach(record => {
            const el = document.createElement('div');
            el.className = 'record-item';

            const eDate = new Date(record.entry).toLocaleDateString();
            const xDate = new Date(record.exit).toLocaleDateString();

            const diffTime = Math.abs(new Date(record.exit) - new Date(record.entry));
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

            el.innerHTML = `
                <div class="record-dates">
                    <strong>${eDate} - ${xDate}</strong>
                    <span>${diffDays} ${translations[currentLang].days_word}</span>
                </div>
                <button class="btn-delete" onclick="deleteRecord('${record.id}')" title="Sil">
                    🗑️
                </button>
            `;
            recordsListList.appendChild(el);
        });
    }
}

// Calculation Algorithm
function calculateStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const periodStart = new Date(today);
    periodStart.setDate(periodStart.getDate() - 179); // 180 days period including today
    const startTs = periodStart.getTime();

    if (periodStartDateEl) {
        periodStartDateEl.textContent = periodStart.toLocaleDateString();
    }

    const parsedRecords = records.map(r => {
        let e = new Date(r.entry); e.setHours(0, 0, 0, 0);
        let x = new Date(r.exit); x.setHours(0, 0, 0, 0);
        return { entry: e.getTime(), exit: x.getTime() };
    });

    let totalSpent = 0;

    // Day by day checking for the exact 180-day window ending today
    let iter = new Date(startTs);
    while (iter <= today) {
        let t = iter.getTime();
        let isSpent = false;
        for (let r of parsedRecords) {
            if (t >= r.entry && t <= r.exit) {
                isSpent = true;
                break;
            }
        }
        if (isSpent) {
            totalSpent++;
        }
        iter.setDate(iter.getDate() + 1);
    }

    const remainDays = Math.max(0, 90 - totalSpent);

    // UI Update
    spentCount.textContent = totalSpent;
    remainCount.textContent = remainDays;

    if (totalSpent > 90) {
        spentCount.classList.add('danger-text');
        remainCount.textContent = 0;
    } else {
        spentCount.classList.remove('danger-text');
    }

    if (remainDays <= 10) {
        remainCount.classList.add('danger-text');
    } else {
        remainCount.classList.remove('danger-text');
    }

    // Progress bar calculate
    let percentage = (Math.min(totalSpent, 90) / 90) * 100;
    progressBar.style.width = percentage + '%';

    if (totalSpent > 80) {
        progressBar.classList.add('danger');
    } else {
        progressBar.classList.remove('danger');
    }

    progressText.textContent = `${totalSpent} / 90 ${translations[currentLang].days_word}`;

    // Predictor logic
    calculatePrediction(remainDays);
}

// Calendar Logic
function renderCalendar() {
    if (!currentMonthYearEl) return;

    calendarGridEl.innerHTML = '';
    calDaysHeaderEl.innerHTML = '';

    // Render Days of Week
    translations[currentLang].days_short.forEach(day => {
        const d = document.createElement('div');
        d.textContent = day;
        calDaysHeaderEl.appendChild(d);
    });

    // Render Month Year
    currentMonthYearEl.textContent = `${translations[currentLang].months[currentMonth]} ${currentYear}`;

    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    // Adjust first day (Monday = 0, Sunday = 6)
    let startDay = firstDay === 0 ? 6 : firstDay - 1;

    // Build Set of spent days in current month based on records
    let spentDays = new Set();
    records.forEach(r => {
        let entry = new Date(r.entry);
        entry.setHours(0, 0, 0, 0);
        let exit = new Date(r.exit);
        exit.setHours(0, 0, 0, 0);

        // Loop through record range
        let iter = new Date(entry);
        while (iter <= exit) {
            if (iter.getMonth() === currentMonth && iter.getFullYear() === currentYear) {
                spentDays.add(iter.getDate());
            }
            iter.setDate(iter.getDate() + 1);
        }
    });

    // Build Set of predicted future days if prediction exists
    let predictedDays = new Set();
    if (globalPredictionDate) {
        let iter = new Date();
        iter.setHours(0, 0, 0, 0);
        let maxExit = new Date(globalPredictionDate);
        maxExit.setHours(0, 0, 0, 0);

        while (iter <= maxExit) {
            if (iter.getMonth() === currentMonth && iter.getFullYear() === currentYear) {
                predictedDays.add(iter.getDate());
            }
            iter.setDate(iter.getDate() + 1);
        }
    }

    // Empty cells before start
    for (let i = 0; i < startDay; i++) {
        const cell = document.createElement('div');
        cell.className = 'cal-day empty';
        calendarGridEl.appendChild(cell);
    }

    // Days cells
    const realToday = new Date();
    const isCurrentMonthYear = realToday.getMonth() === currentMonth && realToday.getFullYear() === currentYear;
    const todayDate = realToday.getDate();

    for (let i = 1; i <= daysInMonth; i++) {
        const cell = document.createElement('div');
        cell.textContent = i;
        cell.className = 'cal-day';

        if (isCurrentMonthYear && i === todayDate) {
            cell.classList.add('today');
        }

        if (spentDays.has(i)) {
            cell.classList.add('spent');
        } else if (predictedDays.has(i)) {
            // Overlapping spent and predicted shouldn't happen, but spent takes priority
            cell.classList.add('predicted');
        }

        calendarGridEl.appendChild(cell);
    }
}

prevMonthBtn?.addEventListener('click', () => {
    currentMonth--;
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }
    renderCalendar();
});

nextMonthBtn?.addEventListener('click', () => {
    currentMonth++;
    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    renderCalendar();
});

function calculatePrediction(remainDaysCurrently) {
    const predictionBox = document.getElementById('predictionBox');
    const predictionDateEl = document.getElementById('predictionDate');

    if (remainDaysCurrently === 0) {
        predictionBox.style.display = 'none';
        globalPredictionDate = null;
        return;
    }

    let testDate = new Date();
    testDate.setHours(0, 0, 0, 0);
    const todayTime = testDate.getTime();

    const parsedRecords = records.map(r => {
        let e = new Date(r.entry); e.setHours(0, 0, 0, 0);
        let x = new Date(r.exit); x.setHours(0, 0, 0, 0);
        return { entry: e.getTime(), exit: x.getTime() };
    });

    let continuousDays = 0;

    while (true) {
        const periodStart = new Date(testDate);
        periodStart.setDate(periodStart.getDate() - 179);
        const startTs = periodStart.getTime();
        const testTs = testDate.getTime();

        let totalSpent = 0;

        // Day by day checking for the exact 180-day window ending on testDate
        let iter = new Date(startTs);
        while (iter <= testDate) {
            let t = iter.getTime();
            let isSpent = false;

            // Check if day is in past/present records
            for (let r of parsedRecords) {
                if (t >= r.entry && t <= r.exit) {
                    isSpent = true;
                    break;
                }
            }

            // Check if day is in simulated continuous stay (today -> testDate)
            if (!isSpent && t >= todayTime && t <= testTs) {
                isSpent = true;
            }

            if (isSpent) {
                totalSpent++;
            }
            iter.setDate(iter.getDate() + 1);
        }

        if (totalSpent > 90) {
            let exitDate = new Date(testDate);
            exitDate.setDate(exitDate.getDate() - 1); // Last allowed day

            globalPredictionDate = new Date(exitDate);
            predictionDateEl.textContent = exitDate.toLocaleDateString();
            predictionBox.style.display = 'flex';
            break;
        }

        testDate.setDate(testDate.getDate() + 1);
        continuousDays++;
        if (continuousDays > 730) { // Safety break (2 years)
            predictionBox.style.display = 'flex';
            predictionDateEl.textContent = "+ (Limit Aşılmıyor)";
            globalPredictionDate = null;
            break;
        }
    }
}

// Start
init();
