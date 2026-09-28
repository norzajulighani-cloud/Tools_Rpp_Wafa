document.addEventListener('DOMContentLoaded', () => {
    
    // Default logo SVG
    const defaultLogo = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 50'><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='14' fill='%23ccc'>LOGO WAFA</text></svg>";

    // Default template data
    const createDefaultData = (title = "Dokumen Baru") => ({
        title: title,
        "judul-rpp": "Rencana Pelaksanaan Pembelajaran (RPP) Wafa Buku Tilawah 3",
        logo: defaultLogo,
        buku: "Tilawah Wafa ...",
        pertemuan: "1",
        aspek: "Membaca",
        kelas: "4",
        materi: "...",
        semester: "1",
        indikator: "Siswa mampu mengenal, memahami, dan membaca ... (biar pengguna yang menambahkan)",
        "waktu-total": "50",
        
        "p1-keg": "a. Guru mengucapkan salam pembuka\nb. Guru mengajak murid untuk berdo'a bersama",
        "p1-sarana": "-",
        "p1-waktu": "-",
        
        "p2-keg": "-",
        "p2-sarana": "-",
        "p2-waktu": "-",

        "p3-keg": "Penanaman Konsep\na. Penjelasan : Setiap ... (biar pengguna yang menambahkan) membacanya ditekan, bukan ditahan atau didengungkan\nb. Pengulangan : Guru memberikan contoh bacaan ... 3x, kemudian murid diminta membaca bacaan yang ditunjuk satu kali.\nLatihan:\n- Baca Tiru 2 baris (guru ke murid) diulang diacak dan murid secara acak diberikan kesempatan membaca 1 baris\n- Baca Tiru 2 baris berikutnya (murid ke murid) diulang diacak 4 baris dan setiap murid diberikan kesempatan membaca 2 baris\n- Baca Tiru 3 baris berikutnya (murid ke murid dan guru menyimak) diulang diacak 7 baris dan setiap murid diberikan kesempatan membaca 4 baris",
        "p3-sarana": "Wafa BT-3 / BT-4 / BT-5\n\nKartu peraga",
        "p3-waktu": "10'",

        "p4-keg": "Baca Simak Klasikal (BSK)\n- Murid membaca 4 baris acak, murid lain menyimak, Guru menilai bacaan murid di kartu Prestasi.\n- Pada saat murid membaca ada kesalahan, maka murid lain langsung memberikan kode kesalahannya dengan onomatope.",
        "p4-sarana": "Wafa BT-3 / BT-4 / BT-5",
        "p4-waktu": "30'",

        "p5-keg": "Guru mengajak murid kembali mengangkat tangan dan berdoa bersama, lalu menutup pembelajaran dengan salam.",
        "p5-sarana": "-",
        "p5-waktu": "5'",

        tempat: "Sungai Sandung",
        tanggal_raw: "2026-07-20",
        tanggal: "Sungai Sandung, 20 Juli 2026",
        "jabatan-1": "Mengetahui,\nKepala SDIT Ihsanul Amal",
        "jabatan-2": "Guru Wafa",
        "nama-1": "Aisatu Marhamah, S.Pd.I., Gr.",
        "nama-2": "Nor Zajuli Ghani, S.Pd."
    });

    // Keys of fields to bind
    const syncKeys = [
        "judul-rpp", "buku", "pertemuan", "aspek", "kelas", "materi", "semester", "indikator", "waktu-total",
        "p1-keg", "p1-sarana", "p1-waktu",
        "p2-keg", "p2-sarana", "p2-waktu",
        "p3-keg", "p3-sarana", "p3-waktu",
        "p4-keg", "p4-sarana", "p4-waktu",
        "p5-keg", "p5-sarana", "p5-waktu",
        "jabatan-1", "jabatan-2", "nama-1", "nama-2"
    ];

    // State Variables
    let projects = JSON.parse(localStorage.getItem('rpp_projects'));
    let activeProjectId = localStorage.getItem('rpp_active_project_id');
    let currentZoom = 1;

    // Migration from old version (rpp_docs)
    if (!projects) {
        projects = {};
        const oldDocs = JSON.parse(localStorage.getItem('rpp_docs'));
        if (oldDocs && Object.keys(oldDocs).length > 0) {
            const oldCurrentDoc = localStorage.getItem('rpp_current_doc') || Object.keys(oldDocs)[0];
            const pId = 'proj_' + Date.now();
            projects[pId] = {
                title: "Proyek Pertama (Migrasi)",
                docs: oldDocs,
                currentDocId: oldCurrentDoc
            };
            activeProjectId = pId;
        }
    }

    // Default Initialization if completely empty
    if (Object.keys(projects).length === 0) {
        const pId = 'proj_' + Date.now();
        const dId = 'doc_' + Date.now();
        const initialDocs = {};
        initialDocs[dId] = createDefaultData("Kelas 4 Pertemuan 1");
        projects[pId] = {
            title: "Proyek RPP Baru",
            docs: initialDocs,
            currentDocId: dId
        };
        activeProjectId = pId;
    }

    if (!projects[activeProjectId]) {
        activeProjectId = Object.keys(projects)[0];
    }

    // Bind current workspace
    let docs = projects[activeProjectId].docs;
    let currentDocId = projects[activeProjectId].currentDocId;

    // UI Elements
    const projectSelector = document.getElementById('project-selector');
    const docSelector = document.getElementById('doc-selector');
    const inputDocName = document.getElementById('input-doc-name');
    const logoInput = document.getElementById('logo-input');
    const previewContainer = document.getElementById('preview-container');
    const paperTemplate = document.getElementById('paper-template');
    const zoomLevelEl = document.getElementById('zoom-level');

    // --- Storage Functions ---
    function saveState() {
        projects[activeProjectId].docs = docs;
        projects[activeProjectId].currentDocId = currentDocId;
        localStorage.setItem('rpp_projects', JSON.stringify(projects));
        localStorage.setItem('rpp_active_project_id', activeProjectId);
    }

    // --- Migration: Ensure 'judul-rpp' exists for backward compatibility ---
    let needsSave = false;
    Object.values(docs).forEach(doc => {
        if (!doc['judul-rpp']) {
            doc['judul-rpp'] = "Rencana Pelaksanaan Pembelajaran (RPP) Wafa Buku Tilawah 3";
            needsSave = true;
        }
    });
    if (needsSave) saveState();

    // --- Auto Resize Textarea ---
    function resizeTextarea(el) {
        if (!el.classList.contains('auto-resize')) return;
        el.style.height = 'auto';
        el.style.height = (el.scrollHeight) + 'px';
    }

    function initAutoResize() {
        const textareas = document.querySelectorAll('textarea.auto-resize');
        textareas.forEach(ta => {
            ta.addEventListener('input', () => resizeTextarea(ta));
        });
    }

    // --- Zoom Functions ---
    function setZoom(level) {
        if (level < 0.3) level = 0.3;
        if (level > 2) level = 2;
        currentZoom = level;
        zoomLevelEl.textContent = Math.round(currentZoom * 100) + '%';
        
        document.querySelectorAll('.preview-area .paper').forEach(paper => {
            paper.style.zoom = currentZoom;
        });
    }

    // --- Date Formatting Helper ---
    function formatIndonesianDate(dateStr) {
        if (!dateStr) return "";
        const parts = dateStr.split('-');
        if (parts.length !== 3) return dateStr;
        const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
        return `${parseInt(parts[2], 10)} ${months[parseInt(parts[1], 10) - 1]} ${parts[0]}`;
    }

    // --- Date Calculation Helper (Mon-Thu only) ---
    function getNextClassDate(dateString) {
        if (!dateString) return "";
        let d = new Date(dateString);
        if (isNaN(d.getTime())) return dateString;
        
        let currentDay = d.getDay();
        if (currentDay === 4) { // Kamis -> Senin (+4 hari)
            d.setDate(d.getDate() + 4);
        } else if (currentDay === 5) { // Jumat -> Senin (+3 hari)
            d.setDate(d.getDate() + 3);
        } else if (currentDay === 6) { // Sabtu -> Senin (+2 hari)
            d.setDate(d.getDate() + 2);
        } else {
            // Minggu, Senin, Selasa, Rabu -> Besoknya (+1 hari)
            d.setDate(d.getDate() + 1);
        }
        
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }

    // --- Render Multi-Page Preview ---
    function renderAllPages() {
        previewContainer.innerHTML = '';
        
        Object.keys(docs).forEach(id => {
            const docData = docs[id];
            
            // Clone template
            const clone = paperTemplate.content.cloneNode(true);
            const paperEl = clone.querySelector('.paper');
            paperEl.dataset.docId = id;
            
            // Populate logo
            paperEl.querySelector('.logo-preview').src = docData.logo || defaultLogo;
            
            // Populate text content
            syncKeys.forEach(key => {
                const el = paperEl.querySelector(`.out-${key}`);
                if (el) {
                    el.textContent = docData[key] || "";
                    
                    // Bind contenteditable editing back to state
                    el.addEventListener('input', (e) => {
                        const val = e.target.textContent;
                        docs[id][key] = val;
                        saveState();
                        
                        // If this happens to be the active document, also update the sidebar input
                        if (id === currentDocId) {
                            const inputEl = document.getElementById(`input-${key}`);
                            if (inputEl) {
                                inputEl.value = val;
                                if (inputEl.tagName === 'TEXTAREA') resizeTextarea(inputEl);
                            }
                        }
                    });

                    // Prevent rich text pasting
                    el.addEventListener('paste', (e) => {
                        e.preventDefault();
                        const text = (e.originalEvent || e).clipboardData.getData('text/plain');
                        document.execCommand('insertText', false, text);
                    });
                }
            });

            // Custom handler for Combined Date
            const outTanggal = paperEl.querySelector('.out-tanggal');
            if (outTanggal) {
                // Ensure legacy compatibility
                if (docData.tanggal && !docData.tempat) {
                    outTanggal.textContent = docData.tanggal;
                } else {
                    const formatted = formatIndonesianDate(docData.tanggal_raw);
                    outTanggal.textContent = `${docData.tempat || ''}, ${formatted}`.replace(/^, |^,$/, ''); 
                }
                
                // Allow direct edit to legacy date
                outTanggal.addEventListener('input', (e) => {
                    docs[id].tanggal = e.target.textContent;
                    saveState();
                });
                outTanggal.addEventListener('paste', (e) => {
                    e.preventDefault();
                    document.execCommand('insertText', false, (e.originalEvent || e).clipboardData.getData('text/plain'));
                });
            }

            // Click anywhere on paper to make it active
            paperEl.addEventListener('click', () => {
                if (currentDocId !== id) {
                    currentDocId = id;
                    saveState();
                    updateSelectorUI();
                    loadSidebarFromActiveDoc();
                    updateActivePageState();
                }
            });
            
            // Apply current zoom
            paperEl.style.zoom = currentZoom;

            previewContainer.appendChild(clone);
        });

        updateActivePageState();
    }

    // Update active visual state
    function updateActivePageState(scrollTo = false) {
        document.querySelectorAll('.preview-area .paper').forEach(paper => {
            if (paper.dataset.docId === currentDocId) {
                paper.classList.add('active');
                if (scrollTo) {
                    paper.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            } else {
                paper.classList.remove('active');
            }
        });
    }

    // --- UI Update Functions (Sidebar) ---
    function updateSelectorUI() {
        docSelector.innerHTML = '';
        Object.keys(docs).forEach(id => {
            const option = document.createElement('option');
            option.value = id;
            option.textContent = docs[id].title || 'Dokumen Tanpa Nama';
            if (id === currentDocId) {
                option.selected = true;
            }
            docSelector.appendChild(option);
        });
    }

    function loadSidebarFromActiveDoc() {
        const doc = docs[currentDocId];
        
        // Update Title
        inputDocName.value = doc.title;
        
        // Update Sidebar Inputs
        syncKeys.forEach(key => {
            const inputEl = document.getElementById(`input-${key}`);
            if (inputEl) {
                inputEl.value = doc[key] || "";
                if (inputEl.tagName === 'TEXTAREA') {
                    resizeTextarea(inputEl);
                }
            }
        });

        // Custom Date Inputs
        const inputTempat = document.getElementById('input-tempat');
        const inputTanggalRaw = document.getElementById('input-tanggal_raw');
        
        if (doc.tempat === undefined && doc.tanggal) {
            // Legacy parsing fallback
            const parts = doc.tanggal.split(', ');
            inputTempat.value = parts.length > 1 ? parts[0] : doc.tanggal;
            inputTanggalRaw.value = '';
        } else {
            inputTempat.value = doc.tempat || '';
            inputTanggalRaw.value = doc.tanggal_raw || '';
        }
    }

    // --- Sidebar Input Binding Setup ---
    function setupSidebarBinding() {
        // Document Title
        inputDocName.addEventListener('input', (e) => {
            docs[currentDocId].title = e.target.value;
            saveState();
            
            const option = docSelector.querySelector(`option[value="${currentDocId}"]`);
            if (option) option.textContent = e.target.value;
        });

        // Logo Upload
        logoInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    const dataUrl = event.target.result;
                    docs[currentDocId].logo = dataUrl;
                    saveState();
                    
                    // Update active paper logo
                    const activePaper = document.querySelector(`.preview-area .paper[data-doc-id="${currentDocId}"]`);
                    if (activePaper) {
                        activePaper.querySelector('.logo-preview').src = dataUrl;
                    }
                };
                reader.readAsDataURL(file);
            }
        });

        // Sync Keys (Form -> Active Preview & Storage)
        syncKeys.forEach(key => {
            const inputEl = document.getElementById(`input-${key}`);
            if (inputEl) {
                inputEl.addEventListener('input', (e) => {
                    const val = e.target.value;
                    docs[currentDocId][key] = val;
                    saveState();
                    
                    // Update the active paper's DOM directly
                    const activePaper = document.querySelector(`.preview-area .paper[data-doc-id="${currentDocId}"]`);
                    if (activePaper) {
                        const outputEl = activePaper.querySelector(`.out-${key}`);
                        if (outputEl) outputEl.textContent = val;
                    }
                });
            }
        });

        // Custom binding for Date
        const inputTempat = document.getElementById('input-tempat');
        const inputTanggalRaw = document.getElementById('input-tanggal_raw');
        
        function updateCombinedDate() {
            docs[currentDocId].tempat = inputTempat.value;
            docs[currentDocId].tanggal_raw = inputTanggalRaw.value;
            
            const formatted = formatIndonesianDate(inputTanggalRaw.value);
            let combined = `${inputTempat.value}, ${formatted}`;
            if (!inputTempat.value) combined = formatted;
            if (!formatted) combined = inputTempat.value;
            
            docs[currentDocId].tanggal = combined;
            saveState();
            
            const activePaper = document.querySelector(`.preview-area .paper[data-doc-id="${currentDocId}"]`);
            if (activePaper) {
                const outTanggal = activePaper.querySelector('.out-tanggal');
                if (outTanggal) outTanggal.textContent = combined;
            }
        }
        
        inputTempat.addEventListener('input', updateCombinedDate);
        inputTanggalRaw.addEventListener('input', updateCombinedDate);

        // --- Bulk Sync (Apply to All) UI Injection ---
        document.querySelectorAll('.form-group').forEach(group => {
            const label = group.querySelector('label');
            if (!label) return;
            
            let key = null;
            let inputEl = group.querySelector('input, textarea, select');
            if (!inputEl) return;
            
            if (inputEl.id === 'logo-input') key = 'logo';
            else if (inputEl.id === 'input-tempat') key = 'tempat';
            else if (inputEl.id === 'input-tanggal_raw') key = 'tanggal_raw';
            else if (inputEl.id.startsWith('input-')) key = inputEl.id.replace('input-', '');
            
            if (!key || key === 'doc-name') return; 
            
            label.classList.add('label-with-action');
            const text = label.textContent;
            label.innerHTML = `<span>${text}</span>`;
            
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn-sync-field';
            btn.title = `Terapkan isian ${text} ke SEMUA halaman`;
            btn.innerHTML = `<svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`;
            
            btn.addEventListener('click', () => {
                if (confirm(`Terapkan isian "${text}" ini ke SEMUA dokumen?`)) {
                    let val = inputEl.value;
                    if (key === 'logo') val = docs[currentDocId].logo;
                    
                    Object.keys(docs).forEach(id => {
                        if (key === 'logo') {
                            docs[id].logo = val;
                            const paper = document.querySelector(`.preview-area .paper[data-doc-id="${id}"]`);
                            if (paper) paper.querySelector('.logo-preview').src = val;
                        } else if (key === 'tempat' || key === 'tanggal_raw') {
                            docs[id][key] = val;
                            const formatted = formatIndonesianDate(docs[id].tanggal_raw);
                            let combined = `${docs[id].tempat || ''}, ${formatted}`;
                            if (!docs[id].tempat) combined = formatted;
                            if (!formatted) combined = docs[id].tempat || '';
                            docs[id].tanggal = combined;
                            
                            const paper = document.querySelector(`.preview-area .paper[data-doc-id="${id}"]`);
                            if (paper) {
                                const out = paper.querySelector('.out-tanggal');
                                if (out) out.textContent = combined;
                            }
                        } else {
                            docs[id][key] = val;
                            const paper = document.querySelector(`.preview-area .paper[data-doc-id="${id}"]`);
                            if (paper) {
                                const outEl = paper.querySelector(`.out-${key}`);
                                if (outEl) outEl.textContent = val;
                            }
                        }
                    });
                    saveState();
                    
                    // Flash success icon
                    const origHtml = btn.innerHTML;
                    btn.innerHTML = `<svg viewBox="0 0 24 24" width="14" height="14" stroke="#10b981" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
                    setTimeout(() => { btn.innerHTML = origHtml; }, 2000);
                }
            });
            
            label.appendChild(btn);
        });
    }

    // --- Document Actions Setup ---
    function setupActions() {
        // Selector change
        docSelector.addEventListener('change', (e) => {
            currentDocId = e.target.value;
            saveState();
            loadSidebarFromActiveDoc();
            updateActivePageState(true); // Scroll to it
        });

        // P4 Templates (BSK / BSP)
        document.getElementById('btn-p4-bsk').addEventListener('click', () => {
            const bskP3Keg = "Penanaman Konsep\na. Penjelasan : Setiap ... (biar pengguna yang menambahkan) membacanya ditekan, bukan ditahan atau didengungkan\nb. Pengulangan : Guru memberikan contoh bacaan ... 3x, kemudian murid diminta membaca bacaan yang ditunjuk satu kali.\nLatihan:\n- Baca Tiru 2 baris (guru ke murid) diulang diacak dan murid secara acak diberikan kesempatan membaca 1 baris\n- Baca Tiru 2 baris berikutnya (murid ke murid) diulang diacak 4 baris dan setiap murid diberikan kesempatan membaca 2 baris\n- Baca Tiru 3 baris berikutnya (murid ke murid dan guru menyimak) diulang diacak 7 baris dan setiap murid diberikan kesempatan membaca 4 baris";
            const bskP4Keg = "Baca Simak Klasikal (BSK)\n- Murid membaca 4 baris acak, murid lain menyimak, Guru menilai bacaan murid di kartu Prestasi.\n- Pada saat murid membaca ada kesalahan, maka murid lain langsung memberikan kode kesalahannya dengan onomatope.";

            const updates = {
                'input-p3-keg': bskP3Keg,
                'input-p3-sarana': "Wafa BT-3 / BT-4 / BT-5\n\nKartu peraga",
                'input-p3-waktu': "10'",
                'input-p4-keg': bskP4Keg,
                'input-p4-waktu': "30'"
            };

            for (const [id, val] of Object.entries(updates)) {
                const el = document.getElementById(id);
                if (el) {
                    el.value = val;
                    el.dispatchEvent(new Event('input'));
                }
            }
        });

        document.getElementById('btn-p4-bsp').addEventListener('click', () => {
            const bspP3Keg = "Penanaman Konsep\na. Penjelasan : Setiap ... membacanya ditekan, bukan ditahan atau didengungkan \nb. Pengulangan : Guru memberikan pengulangan materi sebentar tentang cara baca ... dan contoh-contohnya.";
            const bspP4Keg = "Baca Simak Privat (BSP)\n- Guru memanggil murid satu per satu untuk membaca secara privat di hadapan guru.\n- Murid yang tidak dipanggil mengerjakan tugas mandiri (menulis, mewarnai, atau latihan lainnya).\n- Guru menilai bacaan masing-masing murid di buku Prestasi dan memberikan umpan balik langsung.";

            const updates = {
                'input-p3-keg': bspP3Keg,
                'input-p3-sarana': "Wafa BT-3 / BT-4 / BT-5",
                'input-p3-waktu': "5'",
                'input-p4-keg': bspP4Keg,
                'input-p4-waktu': "35'"
            };

            for (const [id, val] of Object.entries(updates)) {
                const el = document.getElementById(id);
                if (el) {
                    el.value = val;
                    el.dispatchEvent(new Event('input'));
                }
            }
        });

        // New Document
        document.getElementById('btn-new-doc').addEventListener('click', () => {
            const id = 'doc_' + Date.now();
            const newCount = Object.keys(docs).length + 1;
            const newData = createDefaultData(`Dokumen Baru ${newCount}`);
            
            // Auto-increment pertemuan & date based on the highest existing pertemuan
            let maxPertemuan = 0;
            let latestDateRaw = "";
            Object.values(docs).forEach(doc => {
                const val = parseInt(doc.pertemuan);
                if (!isNaN(val) && val > maxPertemuan) {
                    maxPertemuan = val;
                    if (doc.tanggal_raw) latestDateRaw = doc.tanggal_raw;
                }
            });
            if (maxPertemuan > 0) {
                newData.pertemuan = (maxPertemuan + 1).toString();
                if (latestDateRaw) {
                    newData.tanggal_raw = getNextClassDate(latestDateRaw);
                    const formatted = formatIndonesianDate(newData.tanggal_raw);
                    newData.tanggal = newData.tempat ? `${newData.tempat}, ${formatted}` : formatted;
                }
            }
            
            docs[id] = newData;
            currentDocId = id;
            saveState();
            
            // Re-render all to show the new page, then select it
            renderAllPages();
            updateSelectorUI();
            loadSidebarFromActiveDoc();
            updateActivePageState(true);
        });

        // Copy Document
        document.getElementById('btn-copy-doc').addEventListener('click', () => {
            const id = 'doc_' + Date.now();
            const copiedDoc = JSON.parse(JSON.stringify(docs[currentDocId]));
            copiedDoc.title = copiedDoc.title + ' (Salinan)';
            
            // Auto-increment pertemuan & date
            const currentVal = parseInt(copiedDoc.pertemuan);
            if (!isNaN(currentVal)) {
                copiedDoc.pertemuan = (currentVal + 1).toString();
            }
            if (copiedDoc.tanggal_raw) {
                copiedDoc.tanggal_raw = getNextClassDate(copiedDoc.tanggal_raw);
                const formatted = formatIndonesianDate(copiedDoc.tanggal_raw);
                copiedDoc.tanggal = copiedDoc.tempat ? `${copiedDoc.tempat}, ${formatted}` : formatted;
            }
            
            docs[id] = copiedDoc;
            currentDocId = id;
            saveState();
            
            renderAllPages();
            updateSelectorUI();
            loadSidebarFromActiveDoc();
            updateActivePageState(true);
        });

        // Delete Document
        document.getElementById('btn-delete-doc').addEventListener('click', () => {
            if (Object.keys(docs).length <= 1) {
                alert('Tidak bisa menghapus dokumen terakhir. Buat dokumen baru terlebih dahulu.');
                return;
            }
            if (confirm(`Yakin ingin menghapus "${docs[currentDocId].title}"?`)) {
                delete docs[currentDocId];
                currentDocId = Object.keys(docs)[0];
                saveState();
                
                renderAllPages();
                updateSelectorUI();
                loadSidebarFromActiveDoc();
                updateActivePageState(true);
            }
        });

        // Print Logic
        document.getElementById('btn-print-current').addEventListener('click', () => {
            document.body.classList.add('print-only-active');
            window.print();
        });

        document.getElementById('btn-print-all').addEventListener('click', () => {
            // Because preview-area has all papers natively, just print normally
            window.print();
        });

        window.addEventListener('afterprint', () => {
            document.body.classList.remove('print-only-active');
        });
        
        // Zoom Logic
        document.getElementById('btn-zoom-in').addEventListener('click', () => setZoom(currentZoom + 0.1));
        document.getElementById('btn-zoom-out').addEventListener('click', () => setZoom(currentZoom - 0.1));

        // Find & Replace Logic
        const findForm = document.getElementById('find-replace-form');
        document.getElementById('toggle-find-replace').addEventListener('click', () => {
            findForm.style.display = findForm.style.display === 'none' ? 'block' : 'none';
        });

        document.getElementById('btn-replace-all').addEventListener('click', () => {
            const findStr = document.getElementById('input-find').value;
            const replaceStr = document.getElementById('input-replace').value;
            
            if (!findStr) {
                alert("Masukkan kata yang ingin dicari!");
                return;
            }
            
            if (!confirm(`PERINGATAN: Mengganti semua kata "${findStr}" menjadi "${replaceStr}" di SEMUA dokumen RPP?\n\nTindakan ini tidak bisa dibatalkan.`)) {
                return;
            }
            
            let count = 0;
            const escapeRegExp = (string) => string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const regex = new RegExp(escapeRegExp(findStr), 'g');
            
            Object.keys(docs).forEach(id => {
                Object.keys(docs[id]).forEach(key => {
                    if (typeof docs[id][key] === 'string' && key !== 'logo') {
                        const orig = docs[id][key];
                        if (orig.includes(findStr)) {
                            docs[id][key] = orig.replace(regex, replaceStr);
                            count++;
                        }
                    }
                });
            });
            
            if (count > 0) {
                saveState();
                renderAllPages();
                loadSidebarFromActiveDoc();
                alert(`Luar biasa! Berhasil mengganti kata pada ${count} tempat yang berbeda di seluruh dokumen.`);
            } else {
                alert(`Tidak ditemukan kata "${findStr}" di dokumen manapun.`);
            }
        });
    }

    // --- Project Manager Logic ---
    function updateProjectUI() {
        projectSelector.innerHTML = '';
        Object.keys(projects).forEach(pId => {
            const option = document.createElement('option');
            option.value = pId;
            option.textContent = projects[pId].title || "Proyek Tanpa Nama";
            if (pId === activeProjectId) option.selected = true;
            projectSelector.appendChild(option);
        });
    }

    function switchProject(pId) {
        activeProjectId = pId;
        docs = projects[activeProjectId].docs;
        currentDocId = projects[activeProjectId].currentDocId;
        
        if (!docs[currentDocId]) currentDocId = Object.keys(docs)[0];
        
        saveState();
        renderAllPages();
        updateSelectorUI();
        loadSidebarFromActiveDoc();
        updateActivePageState(true);
    }

    function setupProjectActions() {
        projectSelector.addEventListener('change', (e) => switchProject(e.target.value));
        
        document.getElementById('btn-new-proj').addEventListener('click', () => {
            const title = prompt("Masukkan nama proyek baru:");
            if (title) {
                const pId = 'proj_' + Date.now();
                const dId = 'doc_' + Date.now();
                const initialDocs = {};
                initialDocs[dId] = createDefaultData("Kelas 4 Pertemuan 1");
                projects[pId] = {
                    title: title,
                    docs: initialDocs,
                    currentDocId: dId
                };
                
                updateProjectUI();
                switchProject(pId);
            }
        });

        document.getElementById('btn-rename-proj').addEventListener('click', () => {
            const title = prompt("Ganti nama proyek:", projects[activeProjectId].title);
            if (title) {
                projects[activeProjectId].title = title;
                saveState();
                updateProjectUI();
            }
        });

        document.getElementById('btn-delete-proj').addEventListener('click', () => {
            if (Object.keys(projects).length <= 1) {
                alert("Tidak bisa menghapus proyek terakhir. Buat proyek baru terlebih dahulu.");
                return;
            }
            if (confirm(`Yakin ingin menghapus proyek "${projects[activeProjectId].title}" beserta SEMUA halamannya?\n\nTindakan ini tidak bisa dibatalkan.`)) {
                delete projects[activeProjectId];
                activeProjectId = Object.keys(projects)[0];
                updateProjectUI();
                switchProject(activeProjectId);
            }
        });
    }

    // --- Initialization ---
    initAutoResize();
    updateProjectUI();
    renderAllPages();
    updateSelectorUI();
    loadSidebarFromActiveDoc();
    setupSidebarBinding();
    setupActions();
    setupProjectActions();
    
    // Ensure initial textareas are sized correctly after a tiny delay to allow DOM to paint
    setTimeout(() => {
        document.querySelectorAll('textarea.auto-resize').forEach(ta => resizeTextarea(ta));
        updateActivePageState(true);
    }, 100);
});
