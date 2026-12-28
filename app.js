/* Unidesk Campus Helpdesk - Enterprise Architecture & Production Optimization */
const App = (() => {
  if (!window.lucide) window.lucide = { createIcons() {} };
  const KEY = 'unidesk_tickets_v2';
  const TOKEN_KEY = 'unidesk_staff_token';
  const SALT = 'unidesk_2026_salt_';
  // Salted SHA-256 hash of 'unidesk_2026_salt_1234'
  const PIN_HASH = 'a3807912ae50bac23ed29e4053be177c74bcf98a30d1235d59efa88005431962';

  const SUPA_URL_KEY = 'unidesk_supabase_url';
  const SUPA_KEY_KEY = 'unidesk_supabase_anon_key';
  const AUTH_USER_KEY = 'unidesk_auth_user';

  const DEFAULT_SUPA_URL = 'https://xfvpoqfzcsvxfnhrfilf.supabase.co';
  const DEFAULT_SUPA_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhmdnBvcWZ6Y3N2eGZuaHJmaWxmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI4MTg1MDMsImV4cCI6MjEwODM5NDUwM30.8_LgC2pjevNIRaSZOd8hFZbkqemc1OPgakN8RXAgG4w';

  const STATUSES = ['Open', 'In Progress', 'Resolved'];
  const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
  const CATEGORIES = [
    { name: 'IT & Wi-Fi', icon: 'wifi', desc: 'Network, accounts, lab PCs' },
    { name: 'Facilities', icon: 'wrench', desc: 'Repairs, plumbing, electrical' },
    { name: 'Hostel & Mess', icon: 'bed-double', desc: 'Rooms, laundry, food' },
    { name: 'Classroom AV', icon: 'projector', desc: 'Projectors, mics, screens' },
    { name: 'Safety', icon: 'shield-alert', desc: 'Hazards, security, lighting' },
    { name: 'Other', icon: 'circle-help', desc: 'Anything else' },
  ];
  const catIcon = n => (CATEGORIES.find(c => c.name === n) || CATEGORIES[5]).icon;

  const TECHNICIANS = [
    'Unassigned',
    'Rajesh Kumar (Senior Network Lead)',
    'Anjali Sharma (AV & Smart Systems)',
    'Suresh Rao (Estate & Plumbing)',
    'Vikram Singh (HVAC & Electrical)',
    'Pooja Nair (Safety & Security Officer)'
  ];

  const CAMPUS_ZONES = [
    { id: 'lib', name: 'Central Library', icon: 'book-open', match: 'library', floor: 'Floors 1-3' },
    { id: 'sci', name: 'Science & Aryabhatta', icon: 'flask-conical', match: 'aryabhatta', floor: 'Labs & Lecture Halls' },
    { id: 'tech', name: 'Tech Building & AI Lab', icon: 'cpu', match: 'tech', floor: 'Computer Labs 1-6' },
    { id: 'hostel', name: 'Hostel Blocks A-C', icon: 'home', match: 'hostel', floor: 'Residential & Dining' },
    { id: 'aud', name: 'Auditorium & Cafeteria', icon: 'sparkles', match: 'auditorium', floor: 'Student Activity Hub' },
    { id: 'path', name: 'Campus Perimeter', icon: 'compass', match: 'gate', floor: 'North / South Gates' },
  ];

  const SLA_HOURS = { Urgent: 2, High: 8, Medium: 24, Low: 48 };

  const DEPARTMENTS = [
    'IT & Network Support',
    'Estate & Facilities',
    'Hostel & Residential Life',
    'Classroom AV & Smart Labs',
    'Campus Safety & Security',
    'Student Welfare & Counselling',
    'Transport & Fleet Services',
    'Academic Affairs & Records',
    'General Administration'
  ];
  const DEPT_MAP = {
    'IT & Wi-Fi': 'IT & Network Support',
    'Facilities': 'Estate & Facilities',
    'Hostel & Mess': 'Hostel & Residential Life',
    'Classroom AV': 'Classroom AV & Smart Labs',
    'Safety': 'Campus Safety & Security',
    'Other': 'General Administration'
  };

  const FAQ = {
    'IT & Wi-Fi': [
      ['How do I connect to campus Wi-Fi?', 'Select "Eduroam" and sign in with your student email and password. Guests can use "Campus-Guest" with a daily code from the front desk.'],
      ['I forgot my student portal password.', 'Use "Forgot password" on the portal login page, or visit the IT desk in the Library ground floor with your ID card.'],
    ],
    'Facilities': [
      ['How fast are repair requests handled?', 'Urgent safety issues are attended within 2 hours. Standard repairs are typically completed in 1-3 working days.'],
      ['Can I request a room change for repairs?', 'Yes. Mention it in your request description and the facilities team will coordinate with the warden.'],
    ],
    'Hostel & Mess': [
      ['Who do I contact for mess complaints?', 'Raise a "Hostel & Mess" request. The mess committee reviews all open requests every morning.'],
      ['Laundry machine is not working.', 'Report it with the block and floor. Technicians visit hostels every afternoon.'],
    ],
    'General': [
      ['How do I track my request?', 'Open "Track" and search by ticket ID (for example CC-101), or find it in the requests list.'],
      ['What do the statuses mean?', 'Open = received, In Progress = staff are working on it, Resolved = fixed and closed with a note from staff.'],
      ['What does "+1 Affected" do?', 'It tells staff that more people are impacted by the same issue, helping them prioritise.'],
    ],
  };

  const CONTACTS = [
    { name: 'IT Help Desk', place: 'Library, Ground Floor', phone: '+91 1800 100 2001', hours: '8 AM - 8 PM', icon: 'monitor' },
    { name: 'Facilities Control Room', place: 'Admin Block, Room 12', phone: '+91 1800 100 2002', hours: '24 x 7', icon: 'wrench' },
    { name: 'Hostel Warden Office', place: 'Hostel Block A', phone: '+91 1800 100 2003', hours: '24 x 7', icon: 'building' },
    { name: 'Student Counselling', place: 'Wellness Centre', phone: '+91 1800 100 2004', hours: '9 AM - 6 PM', icon: 'heart-handshake' },
    { name: 'Academic Office', place: 'Main Building, Floor 1', phone: '+91 1800 100 2005', hours: '9 AM - 5 PM', icon: 'graduation-cap' },
    { name: 'Transport Desk', place: 'Main Gate', phone: '+91 1800 100 2006', hours: '7 AM - 7 PM', icon: 'bus' },
  ];
  const EMERGENCY = [
    { name: 'Campus Security', phone: '1800 100 0100' },
    { name: 'Medical Centre', phone: '1800 100 0102' },
    { name: 'Fire & Rescue', phone: '101' },
    { name: 'Ambulance', phone: '102' },
  ];

  /* ---------- state ---------- */
  let tickets = [];
  const ui = {
    filterStatus: 'ALL',
    filterCat: 'ALL',
    filterDept: 'ALL',
    filterZone: 'ALL',
    q: '',
    sort: 'new',
    faqCat: 'General',
    draftCat: '',
    draftPrio: 'Medium',
    draftImage: null,
    staffFilter: 'ALL',
    authTab: 'signin',
    authRole: 'student'
  };

  /* ============ THEME MANAGEMENT (DARK / LIGHT MODE) ============ */
  const THEME_STORAGE_KEY = 'unidesk_theme_v2';
  let currentTheme = 'light';
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      currentTheme = saved;
    }
  } catch (e) {}

  function applyTheme(theme) {
    currentTheme = theme === 'light' ? 'light' : 'dark';
    try {
      localStorage.setItem(THEME_STORAGE_KEY, currentTheme);
    } catch (e) {}

    const isLight = currentTheme === 'light';
    document.body.classList.toggle('light-mode', isLight);
    document.documentElement.classList.toggle('light-mode', isLight);

    const icon = $('theme-icon');
    if (icon) {
      icon.setAttribute('data-lucide', isLight ? 'moon' : 'sun');
    }

    const toggleBtn = $('theme-toggle-btn');
    if (toggleBtn) {
      toggleBtn.setAttribute('title', isLight ? 'Switch to Dark mode' : 'Switch to Light mode');
      toggleBtn.setAttribute('aria-label', isLight ? 'Switch to Dark mode' : 'Switch to Light mode');
    }

    const hLogo = $('header-logo');
    const fLogo = $('footer-logo');
    if (hLogo) hLogo.src = isLight ? 'logo.svg' : 'logo-white.svg';
    if (fLogo) fLogo.src = isLight ? 'logo.svg' : 'logo-white.svg';

    if (window.lucide && typeof lucide.createIcons === 'function') {
      lucide.createIcons();
    }
  }

  function toggleTheme() {
    const next = currentTheme === 'light' ? 'dark' : 'light';
    applyTheme(next);
    playTone('click');
    toast(`Switched to ${next === 'light' ? 'Light' : 'Dark'} mode`);
  }

  try {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: light)');
    if (mediaQuery && mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', e => {
        try {
          if (!localStorage.getItem(THEME_STORAGE_KEY)) {
            applyTheme(e.matches ? 'light' : 'dark');
          }
        } catch (err) {}
      });
    }
  } catch (e) {}

  const ago = mins => new Date(Date.now() - mins * 60000).toISOString();

  /* ============ SINGLETON AUDIO SYNTHESIZER ============ */
  let sharedAudioCtx = null;
  function getAudioContext() {
    if (!sharedAudioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  }

  function playTone(type) {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      if (type === 'click' || type === 'pop') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.setValueAtTime(type === 'pop' ? 620 : 800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(type === 'pop' ? 880 : 400, ctx.currentTime + 0.04);
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.04);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.04);
      } else if (type === 'success') {
        [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.07);
          gain.gain.setValueAtTime(0.06, ctx.currentTime + i * 0.07);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.07 + 0.22);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(ctx.currentTime + i * 0.07);
          osc.stop(ctx.currentTime + i * 0.07 + 0.23);
        });
      }
    } catch (e) { }
  }

  /* ============ CONFETTI WITH ACTIVE RAF CLEANUP ============ */
  let confettiRafId = null;
  function launchConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    if (confettiRafId) {
      cancelAnimationFrame(confettiRafId);
      confettiRafId = null;
    }
    canvas.classList.remove('hidden');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const ctx = canvas.getContext('2d');
    const particles = Array.from({ length: 65 }, () => ({
      x: canvas.width / 2,
      y: canvas.height * 0.45,
      vx: (Math.random() - 0.5) * 18,
      vy: (Math.random() - 0.7) * 16,
      size: Math.random() * 8 + 4,
      color: ['#a3ff12', '#d6ff63', '#ffffff', '#ffd700', '#4ade80'][Math.floor(Math.random() * 5)],
      rot: Math.random() * 360,
      vrot: (Math.random() - 0.5) * 12,
      life: 1
    }));
    let frame = 0;
    function step() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.38;
        p.rot += p.vrot;
        p.life -= 0.018;
        if (p.life > 0) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rot * Math.PI) / 180);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
          ctx.restore();
        }
      });
      frame++;
      if (alive && frame < 80) {
        confettiRafId = requestAnimationFrame(step);
      } else {
        canvas.classList.add('hidden');
        confettiRafId = null;
      }
    }
    confettiRafId = requestAnimationFrame(step);
  }

  function getSlaInfo(t) {
    const limit = (SLA_HOURS[t.priority] || 24) * 60;
    const elapsed = Math.round((Date.now() - new Date(t.createdAt)) / 60000);
    if (t.status === 'Resolved') {
      const end = new Date(t.timeline[t.timeline.length - 1].at);
      const duration = Math.max(1, Math.round((end - new Date(t.createdAt)) / 60000));
      const met = duration <= limit;
      return {
        text: met ? `SLA Met (${duration >= 60 ? Math.round(duration / 60) + 'h' : duration + 'm'})` : 'SLA Exceeded',
        cls: met ? 'sla-normal' : 'sla-breached',
        icon: met ? 'check-circle' : 'alert-circle'
      };
    }
    const remaining = limit - elapsed;
    if (remaining < 0) {
      const overdueM = Math.abs(remaining);
      return {
        text: `Overdue by ${overdueM >= 60 ? Math.round(overdueM / 60) + 'h' : overdueM + 'm'}`,
        cls: 'sla-breached',
        icon: 'clock'
      };
    }
    if (remaining < 60) {
      return { text: `SLA: ${remaining}m left`, cls: 'sla-warning', icon: 'clock' };
    }
    return { text: `SLA: ${Math.round(remaining / 60)}h target`, cls: 'sla-normal', icon: 'shield-check' };
  }

  /* Optimized image compression with canvas */
  function compressImage(file, callback) {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 640; // optimized max dimension
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) { h = Math.round((h * maxDim) / w); w = maxDim; }
          else { w = Math.round((w * maxDim) / h); h = maxDim; }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.65);
        callback(dataUrl);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  /* Client-side duplicate detection */
  function checkDuplicates(query, loc) {
    const cleanQ = (query || '').toLowerCase().trim();
    const cleanLoc = (loc || '').toLowerCase().trim();
    if (cleanQ.length < 3 && cleanLoc.length < 3) return [];
    const words = [...cleanQ.split(/\s+/), ...cleanLoc.split(/\s+/)].filter(w => w.length >= 4);
    if (!words.length) return [];
    return tickets.filter(t => {
      if (t.status === 'Resolved') return false;
      const target = (t.title + ' ' + t.location + ' ' + t.description).toLowerCase();
      return words.some(w => target.includes(w));
    }).slice(0, 2);
  }

  /* ============ INDEXEDDB STORAGE SUBSYSTEM ============ */
  const DB = {
    dbName: 'UnideskDB',
    storeName: 'tickets',
    version: 1,
    dbPromise: null,

    init() {
      if (this.dbPromise) return this.dbPromise;
      this.dbPromise = new Promise((resolve) => {
        if (!window.indexedDB) {
          resolve(null);
          return;
        }
        const req = indexedDB.open(this.dbName, this.version);
        req.onupgradeneeded = e => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(this.storeName)) {
            db.createObjectStore(this.storeName, { keyPath: 'id' });
          }
        };
        req.onsuccess = e => resolve(e.target.result);
        req.onerror = e => {
          console.warn('IndexedDB failed to initialize:', e);
          resolve(null);
        };
      });
      return this.dbPromise;
    },

    async getAll() {
      try {
        const db = await this.init();
        if (!db) return null;
        return new Promise(resolve => {
          const tx = db.transaction(this.storeName, 'readonly');
          const store = tx.objectStore(this.storeName);
          const req = store.getAll();
          req.onsuccess = () => resolve(req.result || []);
          req.onerror = () => resolve(null);
        });
      } catch (e) {
        return null;
      }
    },

    async setAll(items) {
      try {
        const db = await this.init();
        if (!db) return false;
        return new Promise(resolve => {
          const tx = db.transaction(this.storeName, 'readwrite');
          const store = tx.objectStore(this.storeName);
          store.clear();
          items.forEach(item => store.put(item));
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        });
      } catch (e) {
        return false;
      }
    }
  };

  function seed() {
    return [
      mk('CC-101', 'Wi-Fi keeps dropping on 2nd floor', 'IT & Wi-Fi', 'High', 'Central Library, 2nd Floor', 'Rohit Sharma', 'Eduroam and Campus-Guest disconnect every 5 minutes. Around 30 students cannot access journals.', 14, [['Open', 25, 'Request received']], 'IT & Network Support', 'Rajesh Kumar (Senior Network Lead)', [
        { author: 'Rohit Sharma', role: 'student', text: 'Still disconnecting as of 10 minutes ago, mostly on the north side near study carrels.', at: ago(15) }
      ]),
      mk('CC-102', 'Projector HDMI port damaged', 'Classroom AV', 'Urgent', 'Aryabhatta Block, LH-3', 'Prof. Anjali Mehta', 'Screen flickers green. Needed for the 11:30 AM Data Structures lecture.', 6, [['Open', 120, 'Request received'], ['In Progress', 90, 'AV technician dispatched with replacement adapter']], 'Classroom AV & Smart Labs', 'Anjali Sharma (AV & Smart Systems)', [
        { author: 'Anjali Sharma', role: 'staff', text: 'On my way with spare DP-to-HDMI adapter and tester cable.', at: ago(85) }
      ]),
      mk('CC-103', 'Water cooler leaking onto corridor', 'Facilities', 'Medium', 'Hostel Block B, Ground Floor', 'Kunal Patel', 'Drain pipe is cracked and spilling water, creating a slipping hazard.', 3, [['Open', 300, 'Request received'], ['In Progress', 260, 'Plumber assigned'], ['Resolved', 200, 'Replaced drain piping and cleaned the corridor']], 'Estate & Facilities', 'Suresh Rao (Estate & Plumbing)', [
        { author: 'Suresh Rao', role: 'staff', text: 'New PVC pipe welded and tested. Floor wiped dry.', at: ago(200) }
      ], 5, ['⚡ Fast turnaround', '🧹 Cleaned area']),
      mk('CC-104', 'AC thermostat unresponsive', 'Facilities', 'Low', 'Computer Lab 4, Tech Building', 'Samir Verma', 'Thermostat stuck at 18°C and buttons do not respond. Remote is missing.', 2, [['Open', 480, 'Request received']], 'Estate & Facilities', 'Vikram Singh (HVAC & Electrical)'),
      mk('CC-105', 'Street light out near north gate', 'Safety', 'High', 'North Gate Pathway', 'Meera Iyer', 'Three lamps are off, the path is very dark after 7 PM.', 21, [['Open', 700, 'Request received'], ['In Progress', 600, 'Electrician scheduled for tonight']], 'Campus Safety & Security', 'Pooja Nair (Safety & Security Officer)'),
      mk('CC-106', 'Mess serving cold food', 'Hostel & Mess', 'Medium', 'Hostel Block C Mess', 'Aarav Singh', 'Dinner has been served cold for three days. Heating counters appear off.', 9, [['Open', 1500, 'Request received'], ['Resolved', 1200, 'Heating element replaced and tested']], 'Hostel & Residential Life', 'Unassigned', [], 4, ['🔧 High quality fix']),
      mk('CC-107', 'GPU cluster node kernel panic during model training', 'IT & Wi-Fi', 'High', 'AI & Robotics Lab, Room 204', 'Damon Vance', 'Workstation node-04 crashes with CUDA out-of-memory kernel lock during deep learning lab. Needs reboot and driver reinstallation.', 8, [['Open', 180, 'Request received'], ['In Progress', 45, 'System admin remoted into cluster node to inspect GPU logs']], 'IT & Network Support', 'Rajesh Kumar (Senior Network Lead)', [
        { author: 'Rajesh Kumar', role: 'staff', text: 'NVIDIA 550.78 driver reload finished. Testing synthetic benchmark load.', at: ago(30) }
      ]),
      mk('CC-108', 'Fire extinguisher inspection seal expired', 'Safety', 'Urgent', 'Ramanujan Science Block, 3rd Floor', 'Damon Salvatore', 'The CO2 extinguisher outside Chemistry Lab 302 has an inspection seal that expired last month. Needs immediate servicing and recertification.', 15, [['Open', 60, 'Safety officer notified for immediate audit']], 'Campus Safety & Security', 'Pooja Nair (Safety & Security Officer)'),
      mk('CC-109', 'Wireless mic screeching feedback & low battery', 'Classroom AV', 'Medium', 'Main Auditorium', 'Damon Miller', 'Handheld wireless mic #2 keeps cutting out and generating severe RF screeching during morning guest lectures.', 5, [['Open', 720, 'Request received'], ['In Progress', 500, 'AV crew testing receiver frequencies'], ['Resolved', 180, 'Replaced rechargeable lithium cell and recalibrated channel frequency']], 'Classroom AV & Smart Labs', 'Anjali Sharma (AV & Smart Systems)', [], 5, ['👍 Clear updates']),
      mk('CC-110', 'Lost student ID card and RFID bus pass', 'Other', 'Low', 'Campus Cafeteria, Lost & Found', 'Damon Clark', 'Found a blue lanyard with student ID #2024-CS-089 near cafeteria table 14 around 1:30 PM. Handed to security desk.', 4, [['Open', 95, 'Lost item logged in security register']], 'Campus Safety & Security', 'Unassigned'),
      mk('CC-111', 'Hostel washing machine #3 drainage pump failure', 'Hostel & Mess', 'Medium', 'Hostel Block A, Laundry Wing', 'Neha Gupta', 'Washing machine drum filled with soapy water and will not drain or unlock. Clothes currently trapped inside.', 11, [['Open', 360, 'Request received'], ['In Progress', 110, 'Technician dispatched with replacement drainage pump']], 'Hostel & Residential Life', 'Suresh Rao (Estate & Plumbing)', [
        { author: 'Neha Gupta', role: 'student', text: 'Is the technician arriving before 4 PM? Need laundry for evening lab.', at: ago(100) },
        { author: 'Suresh Rao', role: 'staff', text: 'Arriving in 15 mins with replacement motor.', at: ago(70) }
      ]),
      mk('CC-112', 'Pavement paver loose causing bicycle trip hazard', 'Facilities', 'Low', 'Walkway between Cafeteria & Sports Complex', 'Vikram Sen', 'Two concrete pavers near the bicycle stand have cracked and tilt when stepped on or ridden over.', 3, [['Open', 2800, 'Request received'], ['In Progress', 2100, 'Facilities inspection completed'], ['Resolved', 900, 'Pavers re-mortared and leveled']], 'Estate & Facilities', 'Suresh Rao (Estate & Plumbing)', [], 5, ['🔧 High quality fix']),
    ];
  }

  function mk(id, title, category, priority, location, contactName, description, upvotes, steps, department, assignee, comments = [], rating, feedback, image) {
    const timeline = steps.map(([status, m, note]) => ({ status, at: ago(m), note }));
    const dept = department || DEPT_MAP[category] || 'General Administration';
    return {
      id,
      title,
      category,
      department: dept,
      priority,
      location,
      contactName,
      description,
      upvotes,
      status: timeline[timeline.length - 1].status,
      createdAt: timeline[0].at,
      timeline,
      assignee: assignee || 'Unassigned',
      comments: comments || [],
      rating: rating || undefined,
      feedback: feedback || undefined,
      image: image || undefined
    };
  }

  async function load() {
    let loaded = await DB.getAll();
    if (Array.isArray(loaded) && loaded.length >= 10) {
      tickets = loaded;
    } else {
      try {
        tickets = JSON.parse(localStorage.getItem(KEY)) || JSON.parse(localStorage.getItem('unidesk_tickets_v1')) || null;
      } catch {
        tickets = null;
      }
    }

    if (!Array.isArray(tickets) || tickets.length < 10) {
      tickets = seed();
      save();
    } else {
      let changed = false;
      tickets.forEach(t => {
        if (!t.department) {
          t.department = DEPT_MAP[t.category] || 'General Administration';
          changed = true;
        }
        if (!t.assignee) { t.assignee = 'Unassigned'; changed = true; }
        if (!Array.isArray(t.comments)) { t.comments = []; changed = true; }
      });
      if (changed) save();
    }

    // Cloud Database Sync: non-blocking background query so initial UI renders instantly
    const sb = getSupabase();
    if (sb) {
      sb.from('tickets').select('*').order('created_at', { ascending: false }).then(({ data, error }) => {
        if (!error && Array.isArray(data) && data.length > 0) {
          tickets = data.map(row => ({
            id: row.id,
            title: row.title,
            category: row.category,
            department: row.department || DEPT_MAP[row.category] || 'General Administration',
            priority: row.priority || 'Medium',
            location: row.location || 'Campus',
            contactName: row.contact_name || row.contactName || 'Anonymous',
            description: row.description || '',
            upvotes: Number(row.upvotes) || 0,
            status: row.status || 'Open',
            createdAt: row.created_at || row.createdAt || new Date().toISOString(),
            timeline: Array.isArray(row.timeline) ? row.timeline : (typeof row.timeline === 'string' ? JSON.parse(row.timeline) : [{ status: row.status || 'Open', at: row.created_at || new Date().toISOString(), note: 'Synced from Supabase' }]),
            assignee: row.assignee || 'Unassigned',
            comments: Array.isArray(row.comments) ? row.comments : (typeof row.comments === 'string' ? JSON.parse(row.comments) : []),
            rating: row.rating || undefined,
            feedback: row.feedback || undefined,
            image: row.image || undefined
          }));
          save();
          const path = (location.hash.slice(1) || '/').split('?')[0];
          if (path === '/requests') renderRequestList();
        }
      }).catch(err => {
        console.debug('Supabase initial fetch skipped:', err);
      });
    }
  }

  function save() {
    // 1. Asynchronous high-capacity IndexedDB write (safely handles high-res photo proofs)
    DB.setAll(tickets);

    // 2. Defensive LocalStorage backup (strips multi-MB base64 if needed to avoid QuotaExceededError)
    try {
      const lightCopy = tickets.map(t => {
        if (t.image && t.image.length > 50000) {
          const { image, ...rest } = t;
          return { ...rest, hasImageOffline: true };
        }
        return t;
      });
      localStorage.setItem(KEY, JSON.stringify(lightCopy));
    } catch (err) {
      console.warn('LocalStorage quota limit reached, data safely retained in IndexedDB.', err);
      if (err && (err.name === 'QuotaExceededError' || err.code === 22)) {
        toast('Saved in high-capacity offline database.');
      }
    }
  }

  /* ============ AUTHENTICATION SUBSYSTEM ============ */
  async function sha256(str) {
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    // Fallback simple hash if subtle crypto not available
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash |= 0;
    }
    return String(hash);
  }

  /* ============ SUPABASE CLIENT & AUTH SUBSYSTEM ============ */
  let supaClient = null;

  function syncSessionToUser(session) {
    if (!session || !session.user) return;
    const u = session.user;
    const meta = u.user_metadata || {};
    const name = meta.full_name || meta.name || u.email?.split('@')[0].replace(/[._]/g, ' ') || 'Campus User';
    const email = u.email || '';
    const avatar = meta.avatar_url || meta.picture || '';
    const role = meta.role || (email.endsWith('@unidesk.edu') ? 'staff' : 'student');
    const dept = meta.department || (role === 'staff' ? 'Campus IT Support' : 'Aryabhatta Hostel');
    const provider = u.app_metadata?.provider || 'google';

    const cur = getAuthUser();
    if (!cur || cur.id !== u.id || cur.email !== email || cur.avatar !== avatar) {
      setAuthUser({
        id: u.id,
        name,
        email,
        role,
        department: dept,
        avatar,
        provider
      }, true);
      render();
    }
  }

  function getSupabase() {
    if (supaClient) return supaClient;
    const url = localStorage.getItem(SUPA_URL_KEY) || DEFAULT_SUPA_URL;
    const key = localStorage.getItem(SUPA_KEY_KEY) || DEFAULT_SUPA_KEY;
    if (url && key && window.supabase && typeof window.supabase.createClient === 'function') {
      try {
        supaClient = window.supabase.createClient(url, key, {
          auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true
          }
        });
        supaClient.auth.onAuthStateChange((event, session) => {
          if (session && session.user) {
            syncSessionToUser(session);
          } else if (event === 'SIGNED_OUT') {
            clearAuthSession();
            render();
          }
        });
        return supaClient;
      } catch (err) {
        console.warn('Supabase client initialization skipped:', err);
        return null;
      }
    }
    return null;
  }

  function isSupabaseConfigured() {
    return Boolean((localStorage.getItem(SUPA_URL_KEY) || DEFAULT_SUPA_URL) && (localStorage.getItem(SUPA_KEY_KEY) || DEFAULT_SUPA_KEY));
  }

  function getAuthUser() {
    try {
      const raw = localStorage.getItem(AUTH_USER_KEY) || sessionStorage.getItem(AUTH_USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function setAuthUser(user, persist = true) {
    try {
      if (user) {
        const str = JSON.stringify(user);
        if (persist) {
          localStorage.setItem(AUTH_USER_KEY, str);
        } else {
          sessionStorage.setItem(AUTH_USER_KEY, str);
        }
        if (user.role === 'staff') {
          const sessionData = {
            role: 'staff',
            token: 'supa_' + (user.id || 'token_' + Date.now()),
            expiresAt: Date.now() + 8 * 3600 * 1000
          };
          sessionStorage.setItem(TOKEN_KEY, JSON.stringify(sessionData));
        }
      } else {
        localStorage.removeItem(AUTH_USER_KEY);
        sessionStorage.removeItem(AUTH_USER_KEY);
      }
    } catch (e) {
      console.warn('Failed to update auth user storage', e);
    }
  }

  function clearAuthSession() {
    setAuthUser(null);
    sessionStorage.removeItem(TOKEN_KEY);
    const sb = getSupabase();
    if (sb && sb.auth) {
      sb.auth.signOut().catch(() => {});
    }
  }

  function renderAuthNav() {
    const slot = $('auth-nav-slot');
    if (!slot) return;
    const user = getAuthUser();
    if (user) {
      const shortName = esc(user.name ? user.name.split(' ')[0] : 'User');
      const isStaffRole = user.role === 'staff';
      slot.innerHTML = `
        <a href="#/login" class="ud-auth-pill inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors" title="View Account (${esc(user.email)})">
          ${user.avatar ? `
            <img src="${esc(user.avatar)}" alt="${esc(user.name)}" class="w-4 h-4 rounded-full object-cover flex-shrink-0" referrerpolicy="no-referrer">
          ` : `
            <span class="w-2 h-2 rounded-full ${isStaffRole ? 'bg-[#fa875a]' : 'bg-[#c5f135]'}"></span>
          `}
          <span class="truncate max-w-[84px]">${shortName}</span>
        </a>
      `;
    } else {
      slot.innerHTML = `
        <a href="#/login" class="nav-link !px-2.5 text-xs font-medium whitespace-nowrap shrink-0">Sign in</a>
      `;
    }
    lucide.createIcons();
  }

  function syncTicketToSupabase(ticket, fieldsOnly) {
    const sb = getSupabase();
    if (!sb || !ticket) return;
    try {
      if (fieldsOnly) {
        sb.from('tickets').update(fieldsOnly).eq('id', ticket.id).then(({ error }) => {
          if (error) console.debug('Supabase sync update notice:', error.message);
        }).catch(() => {});
      } else {
        const payload = {
          id: ticket.id,
          title: ticket.title,
          category: ticket.category,
          department: ticket.department,
          priority: ticket.priority,
          location: ticket.location,
          contact_name: ticket.contactName,
          description: ticket.description,
          upvotes: ticket.upvotes || 0,
          status: ticket.status,
          created_at: ticket.createdAt,
          timeline: ticket.timeline,
          assignee: ticket.assignee,
          comments: ticket.comments,
          rating: ticket.rating || null,
          feedback: ticket.feedback || null,
          image: ticket.image || null
        };
        sb.from('tickets').upsert(payload).then(({ error }) => {
          if (error) console.debug('Supabase sync upsert notice:', error.message);
        }).catch(() => {});
      }
    } catch (e) {
      console.debug('Supabase sync error:', e);
    }
  }

  function isStaff() {
    const supaUser = getAuthUser();
    if (supaUser && supaUser.role === 'staff') return true;
    try {
      const raw = sessionStorage.getItem(TOKEN_KEY);
      if (!raw) return false;
      const session = JSON.parse(raw);
      if (!session || !session.expiresAt || !session.token) return false;
      if (Date.now() > session.expiresAt) {
        sessionStorage.removeItem(TOKEN_KEY);
        return false;
      }
      return session.role === 'staff';
    } catch {
      return false;
    }
  }

  /* ---------- helpers ---------- */
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  
  function sanitize(str) {
    if (window.DOMPurify && typeof window.DOMPurify.sanitize === 'function') {
      return window.DOMPurify.sanitize(String(str ?? ''));
    }
    return esc(str);
  }

  function timeAgo(iso) {
    const m = Math.max(0, Math.round((Date.now() - new Date(iso)) / 60000));
    if (m < 1) return 'just now';
    if (m < 60) return m + 'm ago';
    if (m < 1440) return Math.round(m / 60) + 'h ago';
    return Math.round(m / 1440) + 'd ago';
  }
  const fmt = iso => new Date(iso).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const counts = () => ({ total: tickets.length, open: tickets.filter(t => t.status === 'Open').length, prog: tickets.filter(t => t.status === 'In Progress').length, done: tickets.filter(t => t.status === 'Resolved').length });
  const $ = id => document.getElementById(id);

  const CAT_PASTEL = {
    'IT & Wi-Fi': '#bce6fb',
    'Facilities': '#a4bba3',
    'Hostel & Mess': '#c5f135',
    'Classroom AV': '#fa875a',
    'Safety': '#f0be78',
    'Other': '#dff458'
  };

  const loopArrowSvg = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 11.5L11.5 4.5"/><path d="M5.5 4.5H11.5V10.5"/></svg>`;
  const loopCta = (label, href = '#/report', lg = false) => `<a href="${href}" class="ud-loop-btn ${lg ? 'ud-loop-btn-lg' : ''}"><span class="ud-loop-oval" aria-hidden="true">${loopArrowSvg}</span><span class="ud-loop-pill">${label}</span></a>`;
  const loopSubmit = (label, idAttr = '') => `<button type="submit" ${idAttr ? `id="${idAttr}"` : ''} class="ud-loop-btn ud-loop-btn-lg"><span class="ud-loop-oval" aria-hidden="true">${loopArrowSvg}</span><span class="ud-loop-pill">${label}</span></button>`;

  function statusChip(s) {
    const map = {
      'Open': 'bg-[#f0be78] text-[#0a0a0a]',
      'In Progress': 'bg-[#c5f135] text-[#0a0a0a]',
      'Resolved': 'bg-[#a4bba3] text-[#0a0a0a]'
    };
    return `<span class="chip ${map[s] || 'bg-[var(--ud-canvas)] text-[var(--ud-ink)]'}"><span class="w-1.5 h-1.5 rounded-full bg-current"></span>${s}</span>`;
  }

  function prioChip(p) {
    const map = {
      Low: 'bg-[#e4e4e0] text-[#2d2d2b]',
      Medium: 'bg-[#bce6fb] text-[#0a0a0a]',
      High: 'bg-[#f0be78] text-[#0a0a0a]',
      Urgent: 'bg-[#fa875a] text-[#0a0a0a]'
    };
    return `<span class="chip ${map[p] || 'bg-[#efefed] text-[#0a0a0a]'}">${p}</span>`;
  }

  function toast(msg) {
    const msgEl = $('toast-msg');
    if (msgEl) msgEl.textContent = msg;
    const t = $('toast');
    if (t) {
      t.classList.remove('opacity-0', '-translate-y-2');
      clearTimeout(toast._t);
      toast._t = setTimeout(() => t.classList.add('opacity-0', '-translate-y-2'), 2400);
    }
  }

  const heading = (title, sub, extra = '', eyebrow = 'campus workflow') => `<div class="flex flex-wrap items-end justify-between gap-6 mb-10 pb-7 border-b border-[var(--ud-line)]">
    <div>
      <p class="ud-handwritten text-2xl text-[var(--ud-muted)] mb-1">${eyebrow}</p>
      <h1 class="text-3xl sm:text-5xl font-semibold tracking-[-0.04em] leading-[1.04]">${title}</h1>
      <p class="text-[var(--ud-muted)] mt-2.5 text-base sm:text-lg max-w-2xl leading-relaxed">${sub}</p>
    </div>
    ${extra}
  </div>`;

  /* ---------- navigation ---------- */
  const NAV = [
    ['#/', 'Home', 'house'],
    ['#/report', 'Report', 'square-pen'],
    ['#/requests', 'Track', 'list-checks'],
    ['#/help', 'Help', 'book-open'],
    ['#/directory', 'Directory', 'phone'],
    ['#/staff', 'Staff', 'shield-check'],
    ['#/login', 'Account', 'user']
  ];
  function renderNav(path) {
    const active = h => (h === '#/' ? path === '/' : ('#' + path).startsWith(h));
    const navEl = $('nav');
    const tabEl = $('tabbar');
    if (navEl) navEl.innerHTML = NAV.slice(0, 6).map(([h, l]) => `<a href="${h}" class="nav-link ${active(h) ? 'active' : ''}">${l}</a>`).join('');
    if (tabEl) tabEl.innerHTML = NAV.slice(0, 6).map(([h, l, i]) => `<a href="${h}" class="tab-link ${active(h) ? 'active' : ''}"><i data-lucide="${i}" class="w-4 h-4"></i>${l}</a>`).join('');
    renderAuthNav();
  }

  /* ---------- PAGE 1: HOME (#/) ---------- */
  function pageHome() {
    const c = counts();
    const recent = [...tickets].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 4);
    const painPoints = [
      ['Eduroam Wi-Fi down again?', 'Where do I report LH-3 projector?'],
      ['How long until power is back?', 'Did facilities read my email?'],
      ['What changed since yesterday?', 'Following up at Admin Block. Again.'],
      ['Is hostel AC fixed yet?', '"Someone will check tomorrow"'],
      ['Who owns corridor lighting?', 'Chasing updates'],
      ['Did anyone log my complaint?']
    ];

    const checkerCards = [
      { cat: 'IT & Wi-Fi', sub: 'Eduroam, accounts & lab PCs', sla: '2h SLA', color: '#a4bba3', icon: 'wifi' },
      { cat: 'Classroom AV', sub: 'Projectors, mics & smart boards', sla: '2h SLA', color: '#9ac3d6', icon: 'projector' },
      { cat: 'Hostel & Mess', sub: 'Rooms, laundry & dining care', sla: '8h SLA', color: '#c5f135', icon: 'bed-double' },
      { cat: 'Safety', sub: 'Hazards, lighting & 24/7 security', sla: '1h SLA', color: '#fa875a', icon: 'shield-alert' },
      { cat: 'Facilities', sub: 'Plumbing, electrical & HVAC', sla: '4h SLA', color: '#bce6fb', icon: 'wrench' },
      { cat: 'Other', sub: 'Lost & found and general admin', sla: '24h SLA', color: '#f0be78', icon: 'circle-help' }
    ];

    const renderCheckerCard = (item) => `
      <a href="#/report?cat=${encodeURIComponent(item.cat)}" class="ud-checker-card group">
        <div>
          <span class="ud-pastel-badge mb-3.5" style="background:${item.color}">
            <i data-lucide="${item.icon}" class="w-4 h-4"></i>
          </span>
          <div class="font-semibold text-[15px] tracking-tight">${esc(item.cat)}</div>
          <div class="text-xs text-[var(--ud-muted)] mt-0.5">${esc(item.sub)}</div>
        </div>
        <div class="text-2xl sm:text-[28px] font-semibold tracking-[-0.04em] pt-4">${item.sla}</div>
      </a>`;

    const dotMatrix = Array.from({ length: 28 }, (_, i) => {
      const shade = i % 5 === 0 ? 'bg-[#0a0a0a]' : i % 3 === 0 ? 'bg-[#0a0a0a]/45' : i % 2 === 0 ? 'bg-[#0a0a0a]/18' : 'border border-black/15';
      return `<span class="w-3.5 h-3.5 rounded-full ${shade} inline-block"></span>`;
    }).join('');

    const orbitalSatellites = [
      { shape: 'diamond', color: '#f0be78', icon: 'wifi', label: 'IT & Wi-Fi', href: '#/report?cat=IT%20%26%20Wi-Fi', deg: -98 },
      { shape: 'circle', color: '#c5f135', icon: 'message-circle', label: 'Staff Thread', href: '#/requests', deg: -54 },
      { shape: 'tilt', color: '#a4bba3', icon: 'hourglass', label: '2h SLA Timer', href: '#/requests', deg: -10 },
      { shape: 'square', color: '#bce6fb', icon: 'wrench', label: 'Facilities', href: '#/report?cat=Facilities', deg: 32 },
      { shape: 'diamond', color: '#f0be78', icon: 'bed-double', label: 'Hostel & Mess', href: '#/report?cat=Hostel%20%26%20Mess', deg: 76 },
      { shape: 'circle', color: '#dff458', icon: 'shield-check', label: 'Campus Safety', href: '#/report?cat=Safety', deg: 120 },
      { shape: 'circle', color: '#9ac3d6', icon: 'projector', label: 'Classroom AV', href: '#/report?cat=Classroom%20AV', deg: 164 },
      { shape: 'square', color: '#bce6fb', icon: 'camera', label: 'Photo Proof', href: '#/report', deg: 210 }
    ];

    return `
    <!-- UNIFIED SCROLL STAGE 1 -> 2: Hero 3D Mosaic + Traveling Campus Hub -> Blooming Orbital Ring -->
    <div class="ud-hero-to-orbital relative">
      <!-- Single Scroll-Traveling Coral Campus Hub (Detaches from Hero center & rides scroll down into Orbital Ring) -->
      <a href="#/report" id="ud-travel-hub" class="ud-travel-hub" aria-label="Unidesk Campus Operations Hub — Click to report">
        <svg class="ud-hub-emblem" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M48 27A17 17 0 1 0 43.5 44.5" stroke="#0a0a0a" stroke-width="5.2" stroke-linecap="round"/>
          <path d="M41.5 24.5L49 28.5L51.5 20.5" stroke="#0a0a0a" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="32" cy="32" r="4.5" fill="#0a0a0a"/>
        </svg>
      </a>

      <!-- 1. HERO: Split Grotesk Headline + Full-Bleed Architectural Crosshair 3D Mosaic -->
      <section class="ud-hero-section">
        <div class="ud-hero-top grid lg:grid-cols-12 gap-8 items-end">
          <div class="lg:col-span-7">
            <h1 class="ud-hero-h1">
              One desk for<br>
              <span id="ud-cycle-phrase" class="transition-opacity duration-200">your campus Wi-Fi</span>
            </h1>
          </div>
          <div class="lg:col-span-5 lg:pb-2">
            <p class="ud-hero-lead max-w-md lg:ml-auto">
              The all-in-one helpdesk for campus life. Like a personal operations manager, it keeps your Wi-Fi, repairs, hostel and safety connected.
            </p>
          </div>
        </div>

        <!-- Upper Architectural Hairline Spacer -->
        <div class="ud-crosshair-band">
          <div class="ud-crosshair-spacer"></div>
        </div>

        <!-- Flush 11x3 3D Bauhaus & Campus Symbol Mosaic with 4 Intersection Pins -->
        <div class="ud-mosaic-band">
          <div class="ud-mosaic-stage">
            <span class="ud-pin tl"></span>
            <span class="ud-pin tr"></span>
            <span class="ud-pin bl"></span>
            <span class="ud-pin br"></span>

            <a href="#/report?cat=IT%20%26%20Wi-Fi" class="ud-margin-label tl">IT &amp; WI-FI</a>
            <a href="#/report?cat=Facilities" class="ud-margin-label tr">FACILITIES</a>
            <a href="#/report?cat=Hostel%20%26%20Mess" class="ud-margin-label bl">HOSTEL &amp; MESS</a>
            <a href="#/report?cat=Safety" class="ud-margin-label br">CAMPUS SAFETY</a>

            <!-- Exact Center Anchor for the Traveling Coral Hub -->
            <div id="ud-hero-hub-anchor" class="ud-hub-anchor" aria-hidden="true"></div>

            <canvas id="ud-hero-3d" class="ud-hero-canvas" aria-label="Interactive 3D campus mosaic"></canvas>
          </div>
        </div>
      </section>

      <!-- 2. ROSE GRAPH-PAPER GRID: What is Unidesk + Scroll-Blooming Campus Satellites -->
      <section class="ud-rose-grid ud-orbital-section py-24 sm:py-32 px-4 sm:px-8">
        <div class="ud-rose-inner max-w-6xl mx-auto">
          <div class="grid lg:grid-cols-12 gap-8 items-start">
            <div class="lg:col-span-3">
              <span class="ud-handwritten text-2xl sm:text-[26px]">What is Unidesk</span>
            </div>
            <div class="lg:col-span-9">
              <h2 class="ud-rose-statement text-2xl sm:text-4xl lg:text-[44px] font-medium tracking-[-0.038em] leading-[1.12]">
                Unidesk helps students and campus teams resolve every facility issue in one place. There&rsquo;s less chasing offices and more time for campus life.
              </h2>
            </div>
          </div>

          <div class="grid lg:grid-cols-12 gap-8 items-center mt-14 sm:mt-20">
            <div class="lg:col-span-7 flex justify-center">
              <div id="ud-orbital-stage" class="ud-orbital-stage" aria-label="Campus operations interactive orbital ring">
                <!-- Landing Anchor where the Traveling Coral Hub docks and stops -->
                <div id="ud-orbital-hub-anchor" class="ud-hub-anchor" aria-hidden="true"></div>

                <!-- 8 Custom Campus Satellites that bloom radially & rotate with your scroll wheel -->
                <div id="ud-orbital-ring" class="ud-orbital-ring">
                  ${orbitalSatellites.map((s) => `
                    <a href="${s.href}" class="ud-sat ud-sat-${s.shape}" data-deg="${s.deg}" style="--sat-bg:${s.color}" title="${s.label}" aria-label="${s.label}">
                      <span class="ud-sat-inner">
                        <i data-lucide="${s.icon}" class="w-5 h-5 stroke-[2.1]"></i>
                        <span class="ud-sat-tip">${s.label}</span>
                      </span>
                    </a>
                  `).join('')}
                </div>
              </div>
            </div>

            <div class="lg:col-span-5 ud-orbital-copy space-y-6">
              <p class="text-lg sm:text-xl font-medium tracking-[-0.02em] leading-[1.42] max-w-sm">
                Every request follows a familiar loop. Unidesk routes it automatically, so you don&rsquo;t have to wonder which department comes next.
              </p>

              <!-- Instant Ticket ID Quick Lookup -->
              <form id="track-form" data-submit="track-submit" class="max-w-sm flex items-center gap-2 bg-[var(--ud-surface)] border border-[var(--ud-line)] rounded-full p-1.5 pl-4 shadow-sm">
                <input id="track-id" class="bg-transparent border-none outline-none text-sm font-mono text-[var(--ud-ink)] placeholder:text-[var(--ud-muted)] w-full" placeholder="Have a ticket ID? e.g. CC-101" aria-label="Ticket ID" autocomplete="off">
                <button type="submit" class="px-4 py-2 rounded-full ud-on text-xs font-semibold hover:bg-[#c5f135] hover:text-[#0a0a0a] transition-colors cursor-pointer">Track</button>
              </form>
              <p id="track-err" role="alert" aria-live="polite" class="hidden ud-err-text text-xs font-semibold">No ticket found with that ID.</p>
            </div>
          </div>
        </div>
      </section>
    </div>

    <!-- 3. FULL-SCREEN DARK CHARCOAL SECTION: Pinned Scroll-Driven Pain-Points Conveyor -->
    <section class="ud-charcoal-section" aria-label="Campus pain points">
      <div class="ud-charcoal-stage">
        <!-- Full-bleed edge-to-edge white 1px crosshair lines -->
        <div class="ud-ch-line-h top" aria-hidden="true"></div>
        <div class="ud-ch-line-h bottom" aria-hidden="true"></div>
        <div class="ud-ch-line-v left" aria-hidden="true"></div>
        <div class="ud-ch-line-v right" aria-hidden="true"></div>

        <!-- Framed inner viewport with 4 white intersection pins -->
        <div class="ud-ch-frame">
          <span class="ud-white-pin tl"></span>
          <span class="ud-white-pin tr"></span>
          <span class="ud-white-pin bl"></span>
          <span class="ud-white-pin br"></span>

          <div class="ud-ch-headline-tl">
            <h2 class="text-3xl sm:text-5xl lg:text-[52px] font-medium tracking-[-0.042em] leading-[1.03] text-white">
              Too many<br>broken things<br>pulling you<br class="hidden sm:inline"> away
            </h2>
          </div>

          <!-- Closed "( )" Center Mark (Visible in zoomed-out state, morphs into pill cloud on zoom-in) -->
          <div class="ud-ch-closed-parens" aria-hidden="true">( )</div>

          <!-- Zoom-In / Zoom-Out Full Pill Cloud (Brackets hug Row 1 left & Row 6 right) -->
          <div class="ud-ch-pill-cloud" id="ud-pill-cloud">
            ${painPoints.map((row, idx) => `
              <div class="ud-pill-row flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                ${idx === 0 ? `<span class="ud-cloud-paren" aria-hidden="true">(</span>` : ''}
                ${row.map(txt => `<a href="#/report" class="ud-thought-pill no-underline">${esc(txt)}</a>`).join('')}
                ${idx === painPoints.length - 1 ? `<span class="ud-cloud-paren" aria-hidden="true">)</span>` : ''}
              </div>
            `).join('')}
          </div>

          <div class="ud-ch-headline-br">
            <h2 class="text-3xl sm:text-5xl lg:text-[52px] font-medium tracking-[-0.042em] leading-[1.03] text-white text-right">
              from the campus<br>life that actually<br>matters
            </h2>
          </div>
        </div>
      </div>
    </section>

    <!-- 4. FULL-BLEED ACID LIME MOSAIC: "That's why Unidesk exists" + Framed Live App Window -->
    <section class="ud-lime-mosaic pt-24 sm:pt-32 pb-0 px-3 sm:px-6">
      <div class="max-w-5xl mx-auto text-center mb-16 sm:mb-20">
        <h2 class="text-4xl sm:text-6xl lg:text-[68px] font-semibold tracking-[-0.045em] leading-none text-[#0a0a0a]">
          That&rsquo;s why Unidesk exists
        </h2>
      </div>

      <div class="ud-app-frame-stage">
        <!-- Peeking Pastel Color Tabs Behind App Frame -->
        <div class="ud-peek-tab bg-[#bce6fb] w-64 h-36 -top-3 left-2 hidden sm:block" aria-hidden="true"></div>
        <div class="ud-peek-tab bg-[#b7e82c] w-72 h-36 -top-3 left-1/2 -translate-x-1/2 hidden sm:block" aria-hidden="true"></div>
        <div class="ud-peek-tab bg-[#fa875a] w-64 h-36 -top-3 right-2 hidden sm:block" aria-hidden="true"></div>

        <!-- Live Interactive Unidesk Workspace Preview Window -->
        <div class="ud-app-window p-5 sm:p-8">
          <!-- Window Top Bar & Floating Resolution Callout -->
          <div class="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-black/10">
            <div class="flex items-center gap-3">
              <span class="font-bold text-sm tracking-tight">Unidesk Workspace</span>
              <span class="text-xs text-[#575754]">Live Campus Overview</span>
            </div>
            <div class="flex items-center gap-2">
              <a href="#/report" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#c5f135] text-[#0a0a0a] text-xs font-semibold no-underline">
                <span>&#9654; Quick Report</span>
              </a>
              <a href="#/requests" class="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-white border border-black/15 text-[#0a0a0a] text-xs font-medium no-underline">
                <span>All Tickets (${c.total})</span>
              </a>
            </div>
          </div>

          <div class="text-center my-7">
            <h3 class="text-2xl sm:text-3xl font-semibold tracking-[-0.035em]">Live on campus today</h3>
          </div>

          <!-- 3 Interior Bento Widgets -->
          <div class="grid md:grid-cols-3 gap-4 mb-8">
            <a href="#/report" class="bg-white rounded-2xl p-5 border border-black/5 flex flex-col justify-between min-h-[160px] no-underline text-[#0a0a0a] hover:border-black/25 transition">
              <div class="flex items-center justify-between text-xs text-[#575754]">
                <span>Instant dispatch</span>
                <span>6 categories &rarr;</span>
              </div>
              <div class="mt-6">
                <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#dff458] text-sm font-semibold">
                  <span>&#9654; Start request</span>
                </span>
              </div>
            </a>

            <a href="#/requests" class="bg-white rounded-2xl p-5 border border-black/5 flex flex-col justify-between min-h-[160px] no-underline text-[#0a0a0a] hover:border-black/25 transition">
              <div class="text-xs text-[#575754]">Active SLA Queue</div>
              <div class="flex items-start gap-4 my-2">
                <div>
                  <div class="text-3xl font-bold tracking-tight">${c.open}</div>
                  <div class="text-[11px] text-[#575754]">Open now</div>
                </div>
                <div class="border-l-2 border-[#c5f135] pl-3 space-y-1.5 text-xs">
                  <div class="font-medium">${c.prog} in progress by staff</div>
                  <div class="text-[#575754]">${c.done} resolved on campus</div>
                </div>
              </div>
            </a>

            <a href="#/staff" class="bg-white rounded-2xl p-5 border border-black/5 flex items-end justify-between gap-3 min-h-[160px] no-underline text-[#0a0a0a] hover:border-black/25 transition">
              <div>
                <div class="text-xs text-[#575754] mb-6">Campus health</div>
                <div class="text-3xl font-bold tracking-tight">${c.total}</div>
                <div class="text-xs text-[#575754]">tracked tickets</div>
              </div>
              <div class="grid grid-cols-7 gap-1.5 pb-1" aria-hidden="true">
                ${dotMatrix}
              </div>
            </a>
          </div>

          <!-- Recent Campus Tickets Cards Inside Window -->
          <div>
            <div class="flex items-center justify-between mb-3.5">
              <h4 class="font-semibold text-base tracking-tight">Recent campus requests</h4>
              <a href="#/requests" class="text-xs font-medium text-[#575754] hover:text-[#0a0a0a]">View all &rarr;</a>
            </div>
            <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              ${recent.map((t, idx) => `
                <a href="#/ticket/${t.id}" class="group no-underline">
                  <div class="rounded-2xl p-4 min-h-[124px] flex flex-col justify-between ${idx < 2 ? 'bg-[#141413] text-white' : 'bg-white border border-black/10 text-[#0a0a0a]'} transition group-hover:-translate-y-0.5">
                    <div class="text-sm font-medium leading-snug line-clamp-2">${esc(t.title)}</div>
                    <div class="flex items-center justify-between text-[11px] opacity-75 font-mono pt-3">
                      <span>${t.id}</span>
                      <span>${esc(t.status)}</span>
                    </div>
                  </div>
                  <div class="mt-2.5">
                    <span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-medium" style="background:${CAT_PASTEL[t.category] || '#efefed'};color:#0a0a0a">${esc(t.category)}</span>
                    <div class="text-xs font-semibold text-[#0a0a0a] mt-1 truncate">${esc(t.location)}</div>
                    <div class="text-[11px] text-[#575754]">${timeAgo(t.createdAt)} &middot; ${t.upvotes} affected</div>
                  </div>
                </a>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Floating Double-Ringed CTA Dock Below App Window -->
    <div class="flex justify-center -mt-6 relative z-10 px-4">
      <div class="ud-cta-dock">
        ${loopCta('Report an issue', '#/report')}
      </div>
    </div>

    <!-- 5. STAGGERED ARCHITECTURAL CHECKERBOARD GRID (Screenshot 12) -->
    <section class="pt-20 pb-24">
      <div class="text-center max-w-2xl mx-auto px-4 mb-14">
        <p class="ud-handwritten text-2xl text-[var(--ud-muted)] mb-2">the runaround tax</p>
        <h2 class="text-3xl sm:text-5xl font-semibold tracking-[-0.042em] leading-[1.06]">
          Campus issues shouldn&rsquo;t<br>take this much chasing
        </h2>
      </div>

      <div class="max-w-[1360px] mx-auto">
        <div class="ud-checker-grid">
          <!-- Row 1 -->
          <div class="ud-checker-cell">${renderCheckerCard(checkerCards[0])}</div>
          <div class="ud-checker-cell hidden lg:flex"></div>
          <div class="ud-checker-cell">${renderCheckerCard(checkerCards[1])}</div>
          <div class="ud-checker-cell hidden lg:flex"></div>
          <div class="ud-checker-cell hidden lg:flex"></div>
          <div class="ud-checker-cell hidden lg:flex"></div>

          <!-- Row 2 -->
          <div class="ud-checker-cell hidden lg:flex"></div>
          <div class="ud-checker-cell">${renderCheckerCard(checkerCards[2])}</div>
          <div class="ud-checker-cell hidden lg:flex"></div>
          <div class="ud-checker-cell">${renderCheckerCard(checkerCards[3])}</div>
          <div class="ud-checker-cell p-5">
            <span class="ud-pin br"></span>
            <div class="text-4xl sm:text-5xl font-semibold tracking-[-0.04em]">${c.total}<sup class="text-2xl">+</sup></div>
            <div class="text-base font-medium mt-1">live requests</div>
          </div>
          <div class="ud-checker-cell p-5">
            <span class="ud-pin bl"></span>
            <div class="text-4xl sm:text-5xl font-semibold tracking-[-0.04em]">6</div>
            <div class="text-base font-medium mt-1">departments</div>
          </div>

          <!-- Row 3 -->
          <div class="ud-checker-cell">${renderCheckerCard(checkerCards[4])}</div>
          <div class="ud-checker-cell hidden lg:flex"></div>
          <div class="ud-checker-cell">${renderCheckerCard(checkerCards[5])}</div>
          <div class="ud-checker-cell hidden lg:flex"></div>
          <div class="ud-checker-cell hidden lg:flex"></div>
          <div class="ud-checker-cell p-5">
            <span class="ud-pin tl"></span>
            <span class="ud-pin bl"></span>
            <div class="text-xl sm:text-2xl font-semibold tracking-[-0.03em] leading-snug">
              one desk<br>keeps them<br>in sync
            </div>
          </div>
        </div>
      </div>
    </section>`;
  }

  const CAT_GEO = {
    'IT & Wi-Fi': 'circle',
    'Facilities': 'notch',
    'Hostel & Mess': 'dome',
    'Classroom AV': 'pill',
    'Safety': 'diamond',
    'Other': 'leaf'
  };

  function geoBadge(cat, iconName, sizeCls = '') {
    const shape = CAT_GEO[cat] || 'circle';
    const bg = CAT_PASTEL[cat] || '#bce6fb';
    return `<span class="ud-geo ud-geo-${shape} ${sizeCls}" style="background:${bg}"><i data-lucide="${iconName || catIcon(cat)}" class="w-4 h-4"></i></span>`;
  }

  /* ---------- SHARED ARCHITECTURAL TICKET DOSSIER CARD ---------- */
  function ticketRow(t, idx = 0) {
    const sla = getSlaInfo(t);
    const hasImg = !!t.image;
    const commentCount = (t.comments || []).length;
    const mod = idx % 4;
    const spanCls = (mod === 0 || mod === 3) ? 'ud-ledger-span-7' : 'ud-ledger-span-5';
    const isSpotlight = (t.priority === 'Urgent' && t.status !== 'Resolved');

    return `<a href="#/ticket/${t.id}" data-ticket-card="${t.id}" data-ud-list-card class="ud-ticket-card ${spanCls} ${isSpotlight ? 'ud-ticket-featured' : ''} group">
      <div>
        <div class="flex items-start justify-between gap-3 mb-5">
          <div class="flex items-center gap-3 flex-wrap">
            ${geoBadge(t.category, catIcon(t.category))}
            <div>
              <div class="flex items-center gap-2">
                <span class="font-mono text-sm font-bold tracking-tight">${t.id}</span>
                <span class="ud-coord">// ${esc(t.category)}</span>
              </div>
              <div class="ud-coord !text-[10px] mt-0.5">${esc(t.department || DEPT_MAP[t.category] || 'General Admin')}</div>
            </div>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            ${statusChip(t.status)}
            <span class="ud-arrow-disc" aria-hidden="true">
              <i data-lucide="arrow-up-right" class="w-4 h-4"></i>
            </span>
          </div>
        </div>

        <h3 class="font-semibold text-xl sm:text-2xl tracking-[-0.032em] leading-[1.16] group-hover:underline decoration-1 underline-offset-4">${esc(t.title)}</h3>
        <p class="ud-ticket-desc text-sm text-[var(--ud-muted)] mt-2 line-clamp-2 leading-relaxed">${esc(t.description)}</p>
      </div>

      <div class="space-y-3">
        <div class="flex flex-wrap items-center gap-1.5">
          ${prioChip(t.priority)}
          <span class="sla-pill ${sla.cls}"><i data-lucide="${sla.icon}" class="w-3 h-3"></i>${sla.text}</span>
          ${hasImg ? `<span class="chip bg-[#dff458] text-[#0a0a0a]"><i data-lucide="image" class="w-3 h-3"></i>Photo</span>` : ''}
          ${t.rating ? `<span class="chip bg-[#f0be78] text-[#0a0a0a]">★ ${t.rating}.0</span>` : ''}
        </div>

        <div class="ud-ticket-foot flex flex-wrap items-center justify-between gap-2 text-xs pt-3 border-t border-[var(--ud-line-soft)]">
          <span class="inline-flex items-center gap-1.5 font-medium"><i data-lucide="map-pin" class="w-3.5 h-3.5 opacity-75"></i>${esc(t.location)}</span>
          <span class="inline-flex items-center gap-3 opacity-80 font-mono text-[11px]">
            ${commentCount > 0 ? `<span class="inline-flex items-center gap-1"><i data-lucide="message-square" class="w-3 h-3"></i>${commentCount}</span>` : ''}
            <span class="inline-flex items-center gap-1"><i data-lucide="users" class="w-3 h-3"></i><span class="vote-count">${t.upvotes} affected</span></span>
            <span>${timeAgo(t.createdAt)}</span>
          </span>
        </div>
      </div>
    </a>`;
  }

  /* ---------- PAGE 2: REPORT ISSUE (#/report) — 3-Stage Architectural Dispatch Studio ---------- */
  function pageReport(params) {
    if (params.get('cat') && CATEGORIES.some(c => c.name === params.get('cat'))) ui.draftCat = params.get('cat');
    const authUser = getAuthUser();
    const savedName = (authUser && authUser.name) || localStorage.getItem('unidesk_name') || localStorage.getItem('campuscare_name') || '';
    const currentDept = DEPT_MAP[ui.draftCat] || DEPARTMENTS[0];
    const slaHrs = SLA_HOURS[ui.draftPrio] || 24;

    return `
    <section class="ud-arch-band">
      <div class="ud-arch-rail px-5 sm:px-10 pt-10 pb-12 relative">
        <span class="ud-pin bl"></span>
        <span class="ud-pin br"></span>

        <div class="hidden lg:flex items-center gap-3 absolute top-8 right-10 ud-sculpture" data-ud-float="-28">
          <span class="w-10 h-10 rounded-full bg-[#bce6fb] inline-block"></span>
          <span class="w-9 h-9 bg-[#c5f135] rotate-45 rounded-md inline-block" data-ud-spin="140"></span>
          <span class="w-10 h-10 bg-[#fa875a] inline-block" style="border-radius:999px 999px 6px 6px"></span>
        </div>

        <div class="grid lg:grid-cols-12 gap-8 items-end">
          <div class="lg:col-span-8">
            <div class="flex items-center gap-3 mb-3">
              <span class="ud-coord">DISPATCH STUDIO // 03 STAGES</span>
              <span class="ud-handwritten text-2xl text-[var(--ud-muted)]">takes under 60 seconds</span>
            </div>
            <h1 class="ud-sub-h1">Log once.<br>Routed in seconds.</h1>
          </div>
          <div class="lg:col-span-4 lg:pb-1">
            <p class="text-[var(--ud-muted)] text-base leading-relaxed">
              Select a domain, set urgency, and pin the room. Unidesk dispatches the exact campus unit with a live SLA clock.
            </p>
          </div>
        </div>
      </div>
    </section>

    <section class="ud-rose-grid ud-arch-band py-12 sm:py-16">
      <div class="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div id="duplicate-alert" role="alert" aria-live="polite" class="hidden mb-8 bg-[#c5f135] text-[#0a0a0a] rounded-3xl p-5 border border-[#0a0a0a]"></div>

        <div class="grid lg:grid-cols-12 gap-7 items-start">
          <form id="report-form" data-submit="report-submit" novalidate class="lg:col-span-8 space-y-7">

            <div class="ud-chapter-card" data-ud-zoom>
              <span class="ud-pin tl"></span>
              <span class="ud-pin tr"></span>
              <div class="flex items-start justify-between gap-4 mb-6 pb-4 border-b border-[var(--ud-line-soft)]">
                <div>
                  <span class="ud-coord">STAGE 01 // DOMAIN</span>
                  <h2 class="text-xl sm:text-2xl font-semibold tracking-[-0.03em] mt-1">What needs fixing?</h2>
                </div>
                <span class="ud-chapter-num">01</span>
              </div>
              <div id="cat-grid" class="grid grid-cols-2 sm:grid-cols-3 gap-3.5">${CATEGORIES.map((k, i) => catBtn(k, i)).join('')}</div>
              <p id="e-cat" role="alert" aria-live="polite" class="hidden ud-err-text text-sm mt-3 font-medium">Please choose a category.</p>
            </div>

            <div class="ud-chapter-card" data-ud-zoom>
              <div class="flex items-start justify-between gap-4 mb-6 pb-4 border-b border-[var(--ud-line-soft)]">
                <div>
                  <span class="ud-coord">STAGE 02 // RESPONSE WINDOW</span>
                  <h2 class="text-xl sm:text-2xl font-semibold tracking-[-0.03em] mt-1">How urgent is it?</h2>
                </div>
                <span class="ud-chapter-num">02</span>
              </div>
              <div id="prio-grid" class="grid grid-cols-2 sm:grid-cols-4 gap-3">${PRIORITIES.map(prioBtn).join('')}</div>
            </div>

            <div class="ud-chapter-card space-y-5" data-ud-zoom>
              <span class="ud-pin bl"></span>
              <span class="ud-pin br"></span>
              <div class="flex items-start justify-between gap-4 pb-4 border-b border-[var(--ud-line-soft)]">
                <div>
                  <span class="ud-coord">STAGE 03 // COORDINATES &amp; PROOF</span>
                  <h2 class="text-xl sm:text-2xl font-semibold tracking-[-0.03em] mt-1">Where &amp; what happened?</h2>
                </div>
                <span class="ud-chapter-num">03</span>
              </div>

              <div>
                <label for="f-title" class="block ud-coord mb-1.5">Issue Summary</label>
                <input id="f-title" data-input="report-typing" aria-describedby="e-title" class="field" maxlength="80" placeholder="e.g. Eduroam Wi-Fi dropping in Library Floor 2">
                <p id="e-title" role="alert" aria-live="polite" class="hidden ud-err-text text-xs mt-1.5 font-medium">Title needs at least 5 characters.</p>
              </div>

              <div class="grid sm:grid-cols-2 gap-4">
                <div>
                  <label for="f-dept" class="block ud-coord mb-1.5">Assigned Department</label>
                  <select id="f-dept" class="field cursor-pointer">
                    ${DEPARTMENTS.map(d => `<option value="${d}" ${currentDept === d ? 'selected' : ''}>${d}</option>`).join('')}
                  </select>
                </div>
                <div>
                  <label for="f-loc" class="block ud-coord mb-1.5">Building &amp; Room</label>
                  <input id="f-loc" data-input="report-typing" aria-describedby="e-loc" class="field" placeholder="e.g. Aryabhatta Block, LH-3">
                  <p id="e-loc" role="alert" aria-live="polite" class="hidden ud-err-text text-xs mt-1.5 font-medium">Location is required.</p>
                </div>
              </div>

              <div class="grid sm:grid-cols-2 gap-4">
                <div>
                  <label for="f-name" class="block ud-coord mb-1.5">Your Name</label>
                  <input id="f-name" aria-describedby="e-name" class="field" placeholder="Full name" value="${esc(savedName)}">
                  <p id="e-name" role="alert" aria-live="polite" class="hidden ud-err-text text-xs mt-1.5 font-medium">Contact name is required.</p>
                </div>
                <div>
                  <label for="f-sid" class="block ud-coord mb-1.5">Student / Staff ID (optional)</label>
                  <input id="f-sid" class="field" placeholder="e.g. 2024-CS-089">
                </div>
              </div>

              <div>
                <label for="f-desc" class="block ud-coord mb-1.5">Details</label>
                <textarea id="f-desc" rows="4" maxlength="500" data-input="report-typing" aria-describedby="e-desc" class="field resize-none leading-relaxed" placeholder="Describe what happened, since when, and how many students are impacted..."></textarea>
                <div class="flex justify-between mt-1.5">
                  <p id="e-desc" role="alert" aria-live="polite" class="hidden ud-err-text text-xs font-medium">Description needs at least 10 characters.</p>
                  <span class="text-xs text-[var(--ud-muted)] font-mono ml-auto"><span id="desc-count">0</span>/500</span>
                </div>
              </div>

              <div>
                <label class="block ud-coord mb-1.5">Photo Proof (optional)</label>
                <input type="file" id="f-image-input" accept="image/*" class="hidden" data-change="image-upload">
                <div id="image-dropzone" class="file-dropzone flex flex-col items-center justify-center gap-2.5" data-action="trigger-upload" tabindex="0" role="button" aria-label="Upload photo proof">
                  <span class="ud-geo ud-geo-dome bg-[#c5f135]"><i data-lucide="camera" class="w-4 h-4"></i></span>
                  <p class="text-sm font-semibold">Attach photo or snap from camera</p>
                  <p class="text-xs text-[var(--ud-muted)]">Client-side compressed &middot; Works offline</p>
                </div>
                <div id="image-preview-wrap" class="hidden mt-3 relative inline-block">
                  <img id="image-preview" src="" alt="Photo preview" class="w-48 h-32 object-cover rounded-2xl border border-[var(--ud-line)]">
                  <button type="button" data-action="remove-image" aria-label="Remove image" class="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[#0a0a0a] text-white flex items-center justify-center cursor-pointer">
                    <i data-lucide="x" class="w-3.5 h-3.5"></i>
                  </button>
                </div>
              </div>

              <div class="pt-6 border-t border-[var(--ud-line-soft)] flex flex-wrap items-center justify-between gap-4">
                <span class="ud-coord">AUTO-DISPATCH + LIVE SLA LOOP</span>
                ${loopSubmit('Submit request')}
              </div>
            </div>
          </form>

          <aside class="lg:col-span-4 space-y-4 lg:sticky lg:top-24" data-ud-zoom>
            <div class="rounded-[26px] overflow-hidden border border-[var(--ud-line)] shadow-sm">
              <div class="bg-[#c5f135] text-[#0a0a0a] p-7 min-h-[224px] flex flex-col justify-between relative overflow-hidden">
                <div class="flex items-center justify-between">
                  <span class="font-mono text-[11px] font-bold uppercase tracking-wider">SLA TELEGRAPH</span>
                  <span class="w-2.5 h-2.5 rounded-full bg-[#0a0a0a]"></span>
                </div>
                <div class="my-4">
                  <span id="report-sla-hrs" class="ud-big-num text-7xl">${slaHrs}h</span>
                  <div class="text-xs font-semibold mt-1 opacity-80">target resolution window</div>
                </div>
                <div class="ud-handwritten text-xl">instant department ping</div>
              </div>

              <div class="bg-[var(--ud-surface)] text-[var(--ud-ink)] p-6 border-t border-[var(--ud-line)]">
                <div class="ud-coord mb-3">LIVE ROUTING TICKET</div>
                <ul class="space-y-2.5 text-xs">
                  <li class="flex items-center justify-between py-1.5 border-b border-[var(--ud-line-soft)]"><span class="text-[var(--ud-muted)]">Domain</span><strong id="report-cat-label">${esc(ui.draftCat || 'Select stage 01')}</strong></li>
                  <li class="flex items-center justify-between py-1.5 border-b border-[var(--ud-line-soft)]"><span class="text-[var(--ud-muted)]">Unit</span><strong id="report-dept-label" class="truncate max-w-[170px]">${esc(currentDept)}</strong></li>
                  <li class="flex items-center justify-between py-1.5 border-b border-[var(--ud-line-soft)]"><span class="text-[var(--ud-muted)]">Priority</span><strong id="report-prio-label" class="px-2.5 py-0.5 rounded-full bg-[#c5f135] text-[#0a0a0a] font-semibold">${esc(ui.draftPrio)}</strong></li>
                  <li class="flex items-center justify-between pt-1"><span class="text-[var(--ud-muted)]">Feedback</span><strong>Thread + CSAT</strong></li>
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>`;
  }

  function catBtn(k, idx = 0) {
    const on = ui.draftCat === k.name;
    const num = String(idx + 1).padStart(2, '0');
    return `<button type="button" data-action="pick-cat" data-cat="${k.name}" class="text-left rounded-2xl p-4 border transition-all cursor-pointer ${on ? 'ud-cat-active' : 'bg-[var(--ud-canvas)] border-[var(--ud-line)] text-[var(--ud-ink)] hover:border-[var(--ud-ink)]'} flex flex-col justify-between min-h-[126px] group">
      <div class="flex items-start justify-between gap-2 w-full">
        ${geoBadge(k.name, k.icon)}
        <span class="inline-flex items-center gap-1.5">${on ? '<span class="px-2 py-0.5 rounded-full bg-[#c5f135] text-[#0a0a0a] font-mono text-[9.5px] font-bold">SELECTED</span>' : ''}<span class="font-mono text-[11px] opacity-55">${num}</span></span>
      </div>
      <div class="mt-4">
        <div class="text-sm font-semibold tracking-tight">${k.name}</div>
        <div class="text-[11px] text-[var(--ud-muted)] mt-0.5 line-clamp-1">${k.desc}</div>
      </div>
    </button>`;
  }

  function prioBtn(p) {
    const on = ui.draftPrio === p;
    const hrs = SLA_HOURS[p] || 24;
    return `<button type="button" data-action="pick-prio" data-prio="${p}" class="rounded-2xl py-3.5 px-4 text-left border transition-all cursor-pointer flex flex-col justify-between min-h-[82px] ${on ? 'bg-[#c5f135] text-[#0a0a0a] border-[#0a0a0a] shadow-sm' : 'bg-[var(--ud-canvas)] border-[var(--ud-line)] text-[var(--ud-ink)] hover:border-[var(--ud-ink)]'}">
      <span class="font-mono text-[10.5px] uppercase opacity-65">${hrs}h SLA</span>
      <span class="text-base font-semibold tracking-tight">${p}</span>
    </button>`;
  }

  /* ---------- PAGE 3: TRACK REQUESTS (#/requests) — Asymmetric Blueprint & Live Radar ---------- */
  function pageRequests() {
    const c = counts();
    const zoneSpecs = [
      { span: 'lg:col-span-5 sm:col-span-3 col-span-2', shape: 'dome', color: '#bce6fb', code: 'Z-01' },
      { span: 'lg:col-span-4 sm:col-span-3 col-span-2', shape: 'diamond', color: '#a4bba3', code: 'Z-02' },
      { span: 'lg:col-span-3 sm:col-span-2 col-span-2', shape: 'circle', color: '#c5f135', code: 'Z-03' },
      { span: 'lg:col-span-4 sm:col-span-2 col-span-2', shape: 'notch', color: '#f0be78', code: 'Z-04' },
      { span: 'lg:col-span-3 sm:col-span-2 col-span-2', shape: 'pill', color: '#fa875a', code: 'Z-05' },
      { span: 'lg:col-span-3 sm:col-span-3 col-span-2', shape: 'leaf', color: '#dff458', code: 'Z-06' }
    ];

    const renderZoneCell = (idx) => {
      const z = CAMPUS_ZONES[idx];
      const spec = zoneSpecs[idx];
      const zoneTickets = tickets.filter(t => t.location.toLowerCase().includes(z.match));
      const urgent = zoneTickets.filter(t => t.priority === 'Urgent' && t.status !== 'Resolved').length;
      const open = zoneTickets.filter(t => t.status !== 'Resolved').length;
      const isSel = ui.filterZone === z.id;
      const dot = urgent > 0 ? 'bg-[#fa875a]' : open > 0 ? 'bg-[#f0be78]' : 'bg-[#a4bba3]';
      const statusTxt = urgent > 0 ? `${urgent} urgent` : open > 0 ? 'active queue' : 'all clear';

      return `<div class="ud-zone-cell ${spec.span}">
        <button type="button" data-action="set-zone" data-zone="${z.id}" class="ud-zone-tile building-card ${isSel ? 'active' : ''}">
          <div class="flex items-start justify-between gap-2 w-full">
            <span class="ud-geo ud-geo-${spec.shape}" style="background:${spec.color}">
              <i data-lucide="${z.icon}" class="w-4 h-4"></i>
            </span>
            <div class="flex items-center gap-2">
              <span class="ud-coord">${spec.code}</span>
              <span class="w-2.5 h-2.5 rounded-full ${dot} border border-black/20"></span>
            </div>
          </div>

          <div class="pt-5 flex items-end justify-between gap-3 w-full">
            <div class="min-w-0">
              <div class="font-semibold text-sm sm:text-[15px] tracking-tight truncate">${z.name}</div>
              <div class="ud-zone-sub text-[11px] text-[var(--ud-muted)] font-mono mt-0.5">${statusTxt}</div>
            </div>
            <div class="text-right shrink-0">
              <span class="ud-big-num text-3xl sm:text-4xl">${open}</span>
              <span class="block text-[10px] font-mono uppercase opacity-65">open</span>
            </div>
          </div>
        </button>
      </div>`;
    };

    return `
    <section class="ud-arch-band">
      <div class="ud-arch-rail px-5 sm:px-10 pt-10 pb-12 relative">
        <span class="ud-pin bl"></span>
        <span class="ud-pin br"></span>

        <div class="grid lg:grid-cols-12 gap-8 items-end">
          <div class="lg:col-span-7">
            <div class="flex items-center gap-3 mb-3">
              <span class="ud-coord">CAMPUS TELEMETRY // 06 ZONES</span>
              <span class="ud-handwritten text-2xl text-[var(--ud-muted)]">live campus loop</span>
            </div>
            <h1 class="ud-sub-h1">Every request,<br>mapped in motion.</h1>
          </div>

          <div class="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-start sm:items-end lg:items-end justify-between gap-5">
            <div class="flex items-center gap-6">
              <div>
                <div class="ud-big-num text-4xl sm:text-5xl">${c.open}</div>
                <div class="ud-coord mt-1">OPEN NOW</div>
              </div>
              <div class="h-10 w-px bg-[var(--ud-line)]"></div>
              <div>
                <div class="ud-big-num text-4xl sm:text-5xl">${c.prog}</div>
                <div class="ud-coord mt-1">DISPATCHED</div>
              </div>
              <div class="h-10 w-px bg-[var(--ud-line)]"></div>
              <div>
                <div class="ud-big-num text-4xl sm:text-5xl">${c.done}</div>
                <div class="ud-coord mt-1">RESOLVED</div>
              </div>
            </div>
            <div>${loopCta('New request', '#/report')}</div>
          </div>
        </div>
      </div>
    </section>

    <section class="ud-rose-grid ud-arch-band py-12 sm:py-16">
      <div class="max-w-[1240px] mx-auto px-3 sm:px-6">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4 px-1">
          <div class="flex items-center gap-2.5">
            <span class="w-2 h-2 bg-[var(--ud-ink)] inline-block"></span>
            <span class="ud-coord">ARCHITECTURAL FACILITY MATRIX — SELECT A SECTOR</span>
          </div>
          ${ui.filterZone !== 'ALL'
            ? `<button type="button" data-action="clear-zone" class="px-3.5 py-1.5 rounded-full bg-[#c5f135] text-[#0a0a0a] border border-[#0a0a0a] text-xs font-semibold cursor-pointer">Active sector filter &times; Reset</button>`
            : `<span class="ud-handwritten text-xl text-[var(--ud-muted)]">click any sculptural tile to isolate</span>`}
        </div>

        <div class="relative border-t border-l border-[var(--ud-line)] bg-[var(--ud-surface)]" data-ud-zoom>
          <span class="ud-pin tl"></span>
          <span class="ud-pin tr"></span>
          <span class="ud-pin bl"></span>
          <span class="ud-pin br"></span>

          <div class="ud-zone-bento">
            ${renderZoneCell(0)}
            ${renderZoneCell(1)}
            ${renderZoneCell(2)}

            <div class="ud-zone-cell ud-radar-cell lg:col-span-2 sm:col-span-6 col-span-2 hidden lg:flex flex-col justify-between p-5">
              <span class="ud-coord">RADAR SYNC</span>
              <div class="my-auto flex items-center justify-center py-2">
                <svg class="w-14 h-14 text-[var(--ud-ink)]" data-ud-spin="220" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                  <circle cx="32" cy="32" r="24" stroke="currentColor" stroke-width="2" stroke-dasharray="5 5"/>
                  <circle cx="32" cy="32" r="9" fill="#fa875a"/>
                </svg>
              </div>
              <span class="font-mono text-[11px] font-semibold">${c.total} TRACKED</span>
            </div>
            ${renderZoneCell(3)}
            ${renderZoneCell(4)}
            ${renderZoneCell(5)}
          </div>
        </div>
      </div>
    </section>

    <section class="py-12 sm:py-16 px-4 sm:px-6 max-w-[1240px] mx-auto">
      <div class="ud-command-dock mb-8" data-ud-zoom>
        <div class="grid gap-2.5 lg:grid-cols-[1fr_auto_auto_auto] items-center">
          <div class="relative flex items-center">
            <i data-lucide="search" class="w-4 h-4 text-[var(--ud-muted)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"></i>
            <input id="q" data-input="search-requests" class="ud-pill-field w-full !pl-11" placeholder="Search ticket ID (CC-101), room, title, or unit... (Press /)" value="${esc(ui.q)}">
          </div>
          <select class="ud-pill-field lg:w-44 cursor-pointer" data-change="filter-cat"><option value="ALL">All categories</option>${CATEGORIES.map(k => `<option ${ui.filterCat === k.name ? 'selected' : ''}>${k.name}</option>`).join('')}</select>
          <select class="ud-pill-field lg:w-52 cursor-pointer" data-change="filter-dept"><option value="ALL">All departments</option>${DEPARTMENTS.map(d => `<option ${ui.filterDept === d ? 'selected' : ''}>${d}</option>`).join('')}</select>
          <select class="ud-pill-field lg:w-40 cursor-pointer" data-change="sort-requests"><option value="new" ${ui.sort === 'new' ? 'selected' : ''}>Newest first</option><option value="votes" ${ui.sort === 'votes' ? 'selected' : ''}>Most affected</option><option value="prio" ${ui.sort === 'prio' ? 'selected' : ''}>Highest priority</option></select>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-3 mt-3 pt-3 border-t border-[var(--ud-line-soft)]">
          <div id="status-tabs" class="flex gap-2 overflow-x-auto pb-0.5"></div>
          <span class="ud-coord hidden sm:inline pr-2">SCROLL TO ZOOM DOSSIERS</span>
        </div>
      </div>

      <div id="req-list" class="ud-ledger-grid"></div>
    </section>`;
  }

  function renderRequestList() {
    const q = ui.q.toLowerCase();
    const zoneMatch = ui.filterZone !== 'ALL' ? (CAMPUS_ZONES.find(z => z.id === ui.filterZone) || {}).match : null;
    let list = tickets.filter(t => (ui.filterStatus === 'ALL' || t.status === ui.filterStatus) &&
      (ui.filterCat === 'ALL' || t.category === ui.filterCat) &&
      (ui.filterDept === 'ALL' || t.department === ui.filterDept) &&
      (!zoneMatch || t.location.toLowerCase().includes(zoneMatch)) &&
      (!q || [t.title, t.id, t.location, t.contactName, t.description, t.department || ''].some(v => v.toLowerCase().includes(q))));
    const rank = { Urgent: 0, High: 1, Medium: 2, Low: 3 };
    list.sort(ui.sort === 'votes' ? (a, b) => b.upvotes - a.upvotes : ui.sort === 'prio' ? (a, b) => rank[a.priority] - rank[b.priority] : (a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const c = counts();
    const tabs = [['ALL', 'All', c.total], ['Open', 'Open', c.open], ['In Progress', 'In Progress', c.prog], ['Resolved', 'Resolved', c.done]];
    const tabsEl = $('status-tabs');
    if (tabsEl) {
      tabsEl.innerHTML = tabs.map(([v, l, n]) => `<button type="button" data-action="set-status" data-status="${v}" class="shrink-0 rounded-full px-4 py-2 text-xs font-semibold border transition-all cursor-pointer ${ui.filterStatus === v ? 'bg-[#c5f135] text-[#0a0a0a] border-[#0a0a0a]' : 'bg-[var(--ud-surface)] border-[var(--ud-line)] text-[var(--ud-ink)] hover:border-[var(--ud-ink)]'}">${l} <span class="ml-1 px-1.5 py-0.5 rounded-full text-[11px] font-mono ${ui.filterStatus === v ? 'bg-[#0a0a0a]/12 text-[#0a0a0a]' : 'bg-[var(--ud-canvas)] text-[var(--ud-ink)]'}">${n}</span></button>`).join('');
    }
    const listEl = $('req-list');
    if (listEl) {
      listEl.innerHTML = list.length
        ? list.map((t, idx) => ticketRow(t, idx)).join('')
        : `<div class="ud-ledger-span-12 ud-chapter-card p-14 text-center"><span class="ud-geo ud-geo-circle bg-[#c5f135] mx-auto mb-4"><i data-lucide="inbox" class="w-4 h-4"></i></span><div class="font-semibold text-2xl tracking-tight">No matching requests in this sector</div><p class="text-sm text-[var(--ud-muted)] mt-1.5 max-w-sm mx-auto">Reset your active filters or open a fresh campus dispatch.</p><div class="mt-6 flex justify-center">${loopCta('Report an issue', '#/report')}</div></div>`;
    }
    lucide.createIcons();
    if (window.UnideskMotion) {
      if (window.UnideskMotion.mountList) window.UnideskMotion.mountList();
      else window.UnideskMotion.refresh();
    }
  }

  function renderTicketStepperInner(idx) {
    const labels = ['01 // LOGGED', '02 // DISPATCHED', '03 // RESOLVED'];
    return `<div class="grid sm:grid-cols-3 gap-4 relative">
      ${[0, 1, 2].map(i => `
        <div class="rounded-2xl p-4 border transition-all ${i <= idx ? 'ud-step-done' : 'ud-step-pending'} flex items-center gap-3.5">
          <div class="w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${i <= idx ? 'bg-[#c5f135] text-[#0a0a0a] border border-[#0a0a0a]' : 'bg-[var(--ud-surface)] border border-[var(--ud-line)] text-[var(--ud-muted)]'}">
            <i data-lucide="${i <= idx ? 'check' : 'circle'}" class="w-4 h-4"></i>
          </div>
          <div>
            <div class="ud-coord">${labels[i]}</div>
            <div class="font-semibold text-sm mt-0.5">${STATUSES[i]}</div>
          </div>
        </div>
      `).join('')}
    </div>`;
  }

  /* ---------- PAGE 4: TICKET DETAIL (#/ticket/:id) — Architectural Dossier & Dark Runway ---------- */
  function pageTicket(id) {
    const t = tickets.find(x => x.id === id);
    if (!t) return `<div class="max-w-3xl mx-auto py-20 px-4"><div class="ud-chapter-card p-12 text-center"><div class="font-semibold text-2xl mb-2">Ticket not found</div><p class="text-[var(--ud-muted)] mb-6 text-sm">Could not find ticket ID ${esc(id)}.</p><a href="#/requests" class="btn-primary">Back to requests</a></div></div>`;
    const idx = STATUSES.indexOf(t.status);
    const sla = getSlaInfo(t);
    const comments = t.comments || [];

    const staffActions = isStaff() ? `<div id="staff-action-box" class="ud-chapter-card mt-6 space-y-4 border-2 border-[#c5f135]" data-ud-zoom>
      <div class="flex items-center justify-between text-xs font-mono uppercase font-semibold">
        <span>▪ Staff Dispatch Console</span>
        <span class="px-2.5 py-0.5 rounded-full bg-[#c5f135] text-[#0a0a0a]">Staff Active</span>
      </div>
      <div>
        <label class="block ud-coord mb-2">Progression Status</label>
        <div class="flex flex-wrap gap-2">${STATUSES.map(s => `<button type="button" data-action="set-ticket-status" data-id="${t.id}" data-status="${s}" class="rounded-full px-4 py-2 text-xs font-semibold border cursor-pointer transition-all ${t.status === s ? 'bg-[#c5f135] text-[#0a0a0a] border-[#0a0a0a]' : 'bg-[var(--ud-canvas)] border-[var(--ud-line)] text-[var(--ud-ink)]'}">${s}</button>`).join('')}</div>
      </div>
      <div class="grid sm:grid-cols-2 gap-4 pt-1">
        <div>
          <label for="assign-select-${t.id}" class="block ud-coord mb-1.5">Lead Technician</label>
          <select id="assign-select-${t.id}" class="field !py-2.5 text-sm" data-change="assign-ticket" data-id="${t.id}">
            ${TECHNICIANS.map(tech => `<option value="${tech}" ${t.assignee === tech ? 'selected' : ''}>${tech}</option>`).join('')}
          </select>
        </div>
        <div>
          <label for="staff-note" class="block ud-coord mb-1.5">Dispatch Note</label>
          <input id="staff-note" class="field !py-2.5 text-sm" placeholder="e.g. Dispatched technician to room">
        </div>
      </div>
    </div>` : `<p class="text-xs text-[var(--ud-muted)] mt-5">Campus operations team? <a href="#/staff" class="font-semibold text-[var(--ud-ink)] underline">Open Staff Portal</a> to update status or assign technicians.</p>`;

    let csatHtml = '';
    if (t.status === 'Resolved') {
      const currentRating = t.rating || 0;
      const feedbackTags = ['Fast turnaround', 'High quality fix', 'Clear updates', 'Cleaned area'];
      csatHtml = `<div class="rounded-[26px] bg-[#c5f135] text-[#0a0a0a] p-7 mt-6 border border-[#0a0a0a]" data-ud-zoom>
        <div class="flex items-center justify-between mb-2">
          <span class="ud-handwritten text-2xl">resolution feedback</span>
          <span id="csat-rated-badge" class="${currentRating > 0 ? '' : 'hidden'} text-xs font-mono font-bold bg-[#0a0a0a] text-white px-2.5 py-0.5 rounded-full">Rated ${currentRating}.0 / 5.0</span>
        </div>
        <h3 class="text-xl font-semibold tracking-tight mb-1">How was this campus fix?</h3>
        <div id="csat-stars" class="flex items-center gap-2.5 my-3">
          ${[1, 2, 3, 4, 5].map(star => `<button type="button" data-action="rate-ticket" data-id="${t.id}" data-stars="${star}" class="star-btn text-3xl ${currentRating >= star ? 'active' : ''}" title="Rate ${star}">★</button>`).join('')}
        </div>
        <div class="flex flex-wrap gap-2 pt-3 border-t border-black/15">
          ${feedbackTags.map(tag => {
        const hasTag = Array.isArray(t.feedback) && t.feedback.includes(tag);
        return `<button type="button" data-action="toggle-tag" data-id="${t.id}" data-tag="${tag}" class="text-xs px-3.5 py-1.5 rounded-full border cursor-pointer transition-all ${hasTag ? 'bg-[#0a0a0a] border-[#0a0a0a] text-white font-semibold' : 'bg-white/75 border-black/15 text-[#0a0a0a]'}">${tag}</button>`;
      }).join('')}
        </div>
      </div>`;
    }

    return `
    <section class="ud-arch-band">
      <div class="ud-arch-rail px-5 sm:px-10 pt-8 pb-10">
        <span class="ud-pin bl"></span>
        <span class="ud-pin br"></span>

        <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
          <a href="#/requests" class="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--ud-muted)] hover:text-[var(--ud-ink)] no-underline"><i data-lucide="arrow-left" class="w-4 h-4"></i>Back to radar</a>
          <div class="flex flex-wrap items-center gap-2">
            ${prioChip(t.priority)}
            <span id="ticket-sla" class="sla-pill ${sla.cls}"><i data-lucide="${sla.icon}" class="w-3 h-3"></i>${sla.text}</span>
            <span id="ticket-status-chip">${statusChip(t.status)}</span>
          </div>
        </div>

        <div class="grid lg:grid-cols-12 gap-6 items-end">
          <div class="lg:col-span-8">
            <div class="flex items-center gap-3 mb-3">
              ${geoBadge(t.category, catIcon(t.category), 'ud-geo-lg')}
              <div>
                <div class="ud-big-num text-3xl sm:text-4xl">${t.id}</div>
                <div class="ud-coord">${esc(t.category)} // ${esc(t.department || DEPT_MAP[t.category] || 'General Admin')}</div>
              </div>
            </div>
            <h1 class="text-3xl sm:text-5xl font-semibold tracking-[-0.04em] leading-[1.05] mt-2">${esc(t.title)}</h1>
          </div>

          <div class="lg:col-span-4 grid grid-cols-2 gap-3 text-xs border-t lg:border-t-0 lg:border-l border-[var(--ud-line)] pt-4 lg:pt-0 lg:pl-6">
            <div><div class="ud-coord mb-1">LOCATION</div><div class="font-semibold text-sm">${esc(t.location)}</div></div>
            <div><div class="ud-coord mb-1">REPORTER</div><div class="font-semibold text-sm">${esc(t.contactName)}${t.studentId ? ` (${esc(t.studentId)})` : ''}</div></div>
            <div class="col-span-2 pt-2 border-t border-[var(--ud-line-soft)]"><div class="ud-coord mb-0.5">LOGGED TIMESTAMP</div><div class="font-mono text-xs">${fmt(t.createdAt)}</div></div>
          </div>
        </div>
      </div>
    </section>

    <section class="max-w-[1240px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div class="ud-portal-stage" data-ud-portal>
        <div class="ud-portal-frame">
          <span class="ud-pin tl"></span>
          <span class="ud-pin tr"></span>
          <span class="ud-pin bl"></span>
          <span class="ud-pin br"></span>
          <div class="flex items-center justify-between mb-4">
            <span class="ud-coord">RESOLUTION RUNWAY // LIVE STATE</span>
            <span class="ud-handwritten text-xl text-[var(--ud-muted)]">real-time loop</span>
          </div>
          <div id="ticket-stepper">${renderTicketStepperInner(idx)}</div>
        </div>
      </div>

      <div class="grid lg:grid-cols-12 gap-7 items-start">
        <div class="lg:col-span-7">
          <div class="ud-chapter-card" data-ud-zoom>
            <span class="ud-coord">FIELD REPORT // DESCRIPTION</span>
            <p class="text-[var(--ud-ink)] mt-3 leading-relaxed whitespace-pre-line text-base sm:text-lg">${esc(t.description)}</p>

            ${t.image ? `<div class="mt-6 pt-6 border-t border-[var(--ud-line-soft)]">
              <div class="ud-coord mb-3">ATTACHED PHOTO PROOF — CLICK TO ENLARGE</div>
              <div class="relative group max-w-md rounded-2xl overflow-hidden border border-[var(--ud-line)] cursor-pointer" data-action="zoom-ticket" data-id="${t.id}" tabindex="0" role="button" aria-label="Enlarge image attachment">
                <img src="${t.image}" alt="Attachment for ${t.id}" class="w-full h-56 object-cover transition duration-300 group-hover:scale-105">
              </div>
            </div>` : ''}
          </div>

          ${staffActions}
          ${csatHtml}

          <div class="ud-chapter-card mt-6" data-ud-zoom>
            <div class="flex items-center justify-between mb-5 pb-3 border-b border-[var(--ud-line-soft)]">
              <div>
                <span class="ud-coord">LIVE CHANNEL</span>
                <h3 class="font-semibold text-lg tracking-tight">Clarifications &amp; updates</h3>
              </div>
              <span id="comments-count" class="text-xs text-[var(--ud-muted)] font-mono">${comments.length} message${comments.length === 1 ? '' : 's'}</span>
            </div>

            <div id="comments-list" class="space-y-3 mb-5">
              ${comments.length ? comments.map(c => `
                <div class="rounded-2xl p-4 border ${c.role === 'staff' ? 'ud-comment-staff ml-4' : 'bg-[var(--ud-canvas)] border-[var(--ud-line-soft)] mr-4'}">
                  <div class="flex items-center justify-between gap-2 mb-1.5">
                    <div class="flex items-center gap-2">
                      <span class="font-semibold text-xs">${esc(c.author)}</span>
                      <span class="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full ${c.role === 'staff' ? 'ud-on' : 'bg-[var(--ud-surface)] border border-[var(--ud-line)] text-[var(--ud-ink)]'}">${c.role === 'staff' ? 'Staff' : 'Student'}</span>
                    </div>
                    <span class="text-[11px] text-[var(--ud-muted)] font-mono">${timeAgo(c.at)}</span>
                  </div>
                  <p class="text-sm leading-relaxed">${esc(c.text)}</p>
                </div>
              `).join('') : `<p class="comments-empty text-sm text-[var(--ud-muted)] py-2">No notes yet. Add room access details or ask for an ETA below.</p>`}
            </div>

            <form id="comment-form" data-submit="comment-submit" data-id="${t.id}" class="flex flex-col sm:flex-row gap-2.5 pt-2">
              <input id="c-author" class="field sm:!w-44 !py-2.5 text-sm shrink-0" placeholder="Your name" value="${esc(localStorage.getItem('unidesk_name') || (isStaff() ? 'Campus Staff' : ''))}">
              <input id="c-text" class="field !py-2.5 text-sm flex-1" placeholder="Write an update or question..." required>
              <button type="submit" class="btn-primary !py-2.5 !px-5 text-sm shrink-0">Post</button>
            </form>
          </div>
        </div>

        <aside class="lg:col-span-5 space-y-5">
          <div class="rounded-[26px] bg-[#bce6fb] text-[#0a0a0a] p-7 border border-black/10 relative overflow-hidden" data-ud-zoom>
            <div class="flex items-center justify-between mb-3">
              <span class="font-mono text-[10.5px] font-bold uppercase tracking-widest">CAMPUS IMPACT SIGNAL</span>
              <span class="ud-handwritten text-xl">boost priority</span>
            </div>
            <div class="text-xl font-semibold tracking-tight mb-1">Impacted by this issue too?</div>
            <p class="text-xs text-[#0a0a0a]/75 mb-5 leading-relaxed">Co-sign this report so dispatchers see real-time student headcount.</p>
            <button type="button" data-action="upvote" data-id="${t.id}" class="w-full py-3 px-5 rounded-full bg-[#0a0a0a] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer hover:bg-[#c5f135] hover:text-[#0a0a0a] transition-colors"><i data-lucide="thumbs-up" class="w-3.5 h-3.5"></i>+1 Affected &middot; ${t.upvotes}</button>
          </div>

          <div class="ud-chapter-card" data-ud-zoom>
            <div class="ud-coord mb-3">ASSIGNED SPECIALIST</div>
            <div class="flex items-center gap-3.5">
              <span class="ud-geo ud-geo-dome bg-[#c5f135]"><i data-lucide="user-check" class="w-4 h-4"></i></span>
              <div>
                <div id="ticket-assignee" class="font-semibold text-base">${esc(t.assignee || 'Unassigned')}</div>
                <div class="text-xs text-[var(--ud-muted)]">${esc(t.department || 'Campus Operations')}</div>
              </div>
            </div>
          </div>

          <div class="ud-chapter-card" data-ud-zoom>
            <div class="ud-coord mb-4">CHRONOLOGICAL ACTIVITY LOOP</div>
            <ol id="ticket-timeline" class="space-y-4 relative border-l border-[var(--ud-line)] ml-1.5 pl-5">
              ${[...t.timeline].reverse().map(e => `<li class="relative"><span class="absolute -left-[24.5px] top-1.5 w-2 h-2 bg-[var(--ud-ink)]"></span><div class="flex items-center gap-2 text-xs font-semibold">${e.status}<span class="text-[11px] text-[var(--ud-muted)] font-normal font-mono">${fmt(e.at)}</span></div><p class="text-xs text-[var(--ud-muted)] mt-0.5 leading-relaxed">${esc(e.note || '')}</p></li>`).join('')}
            </ol>
          </div>
        </aside>
      </div>
    </section>`;
  }

  /* ---------- PAGE 5: KNOWLEDGE BASE (#/help) — Alternating Scroll-Zoom Editorial Spreads ---------- */
  function pageHelp() {
    const cats = Object.keys(FAQ);
    const frameColors = ['#bce6fb', '#c5f135', '#a4bba3', '#f0be78'];
    const shapes = ['dome', 'circle', 'notch', 'diamond'];
    const catIcons = { 'IT & Wi-Fi': 'wifi', 'Facilities': 'wrench', 'Hostel & Mess': 'bed-double', 'General': 'sparkles' };

    return `
    <section class="ud-arch-band">
      <div class="ud-arch-rail px-5 sm:px-10 pt-10 pb-12 relative">
        <span class="ud-pin bl"></span>
        <span class="ud-pin br"></span>
        <div class="grid lg:grid-cols-12 gap-8 items-end">
          <div class="lg:col-span-8">
            <div class="flex items-center gap-3 mb-3">
              <span class="ud-coord">SELF-SERVICE ARCHIVE // 04 VOLUMES</span>
              <span class="ud-handwritten text-2xl text-[var(--ud-muted)]">campus knowledge base</span>
            </div>
            <h1 class="ud-sub-h1">Instant answers,<br>zero office queues.</h1>
          </div>
          <div class="lg:col-span-4 lg:pb-1">
            <p class="text-[var(--ud-muted)] text-base leading-relaxed">
              Sixty-second fixes for campus Wi-Fi, room maintenance, hostel protocols, and SLA escalations.
            </p>
          </div>
        </div>
      </div>
    </section>

    <section class="ud-rose-grid ud-arch-band py-14 sm:py-20">
      <div class="max-w-[1240px] mx-auto px-4 sm:px-6 space-y-10">
        ${cats.map((catName, idx) => {
          const flip = idx % 2 === 1;
          const num = String(idx + 1).padStart(2, '0');
          return `
          <div class="ud-split-feature relative" data-ud-chapter>
            <div class="p-7 sm:p-11 flex flex-col justify-between ${flip ? 'lg:order-2' : ''}">
              <div>
                <div class="flex items-center justify-between">
                  <span class="ud-coord">VOLUME ${num} // 0${cats.length}</span>
                  <span class="ud-geo ud-geo-${shapes[idx % shapes.length]}" style="background:${frameColors[idx % frameColors.length]}">
                    <i data-lucide="${catIcons[catName] || 'circle-help'}" class="w-4 h-4"></i>
                  </span>
                </div>
                <div class="ud-big-num text-6xl sm:text-7xl opacity-15 mt-4">${num}</div>
                <h2 class="text-3xl sm:text-4xl font-semibold tracking-[-0.036em] -mt-3">${esc(catName)}</h2>
                <p class="text-sm text-[var(--ud-muted)] mt-2 max-w-sm">Verified step-by-step campus protocol before opening a live technician ticket.</p>
              </div>
              <ul class="ud-sq-list mt-7">
                ${FAQ[catName].map(([q]) => `<li><span class="ud-sq-bullet"></span><span>${esc(q)}</span></li>`).join('')}
              </ul>
            </div>

            <div class="p-6 sm:p-10 flex flex-col justify-center gap-3.5 ${flip ? 'lg:order-1' : ''}" style="background:${frameColors[idx % frameColors.length]}">
              ${FAQ[catName].map(([q, a]) => `
                <details class="ud-faq-card rounded-2xl p-5 shadow-sm group" open>
                  <summary class="flex items-center justify-between gap-3 font-semibold text-sm sm:text-base cursor-pointer">
                    <span class="flex items-center gap-2.5"><i data-lucide="${catIcons[catName] || 'circle-help'}" class="w-4 h-4 shrink-0"></i>${esc(q)}</span>
                    <i data-lucide="chevron-down" class="chev w-4 h-4 shrink-0 transition-transform"></i>
                  </summary>
                  <p class="ud-faq-ans text-xs sm:text-sm mt-3 pt-3 border-t leading-relaxed">${esc(a)}</p>
                </details>
              `).join('')}
            </div>
          </div>`;
        }).join('')}
      </div>
    </section>

    <section class="max-w-[1240px] mx-auto px-4 sm:px-6 py-14">
      <div class="ud-portal-stage ud-portal-lime" data-ud-portal>
        <div class="ud-portal-frame grid md:grid-cols-12 gap-6 items-center">
          <span class="ud-pin tl"></span>
          <span class="ud-pin tr"></span>
          <span class="ud-pin bl"></span>
          <span class="ud-pin br"></span>
          <div class="md:col-span-7">
            <span class="ud-coord">STILL NEED ON-SITE DISPATCH?</span>
            <h2 class="text-2xl sm:text-4xl font-semibold tracking-[-0.036em] mt-1.5 text-[var(--ud-ink)]">Route a specialist straight to your room.</h2>
          </div>
          <div class="md:col-span-5 flex flex-wrap items-center md:justify-end gap-4">
            <div class="px-4 py-2 rounded-2xl bg-[#c5f135] text-[#0a0a0a] text-right border border-black/10">
              <span class="ud-big-num text-2xl">2h</span>
              <span class="block font-mono text-[10px] font-bold opacity-75">URGENT SLA</span>
            </div>
            ${loopCta('Report an issue', '#/report', true)}
          </div>
        </div>
      </div>
    </section>`;
  }

  /* ---------- PAGE 6: DIRECTORY & EMERGENCY (#/directory) — Dark Switchboard + Staggered Checkerboard ---------- */
  function pageDirectory() {
    const pastelCycle = ['#bce6fb', '#a4bba3', '#c5f135', '#f0be78', '#fa875a', '#dff458'];
    const shapeCycle = ['circle', 'dome', 'diamond', 'notch', 'pill', 'leaf'];

    const renderDirCard = (c, i) => `
      <div class="ud-checker-card group" data-ud-zoom>
        <div>
          <div class="flex items-center justify-between mb-4">
            <span class="ud-geo ud-geo-sm ud-geo-${shapeCycle[i % shapeCycle.length]}" style="background:${pastelCycle[i % pastelCycle.length]}">
              <i data-lucide="${c.icon}" class="w-4 h-4"></i>
            </span>
            <span class="ud-coord">0${i + 1}</span>
          </div>
          <div class="font-semibold text-base tracking-tight">${esc(c.name)}</div>
          <div class="text-xs text-[var(--ud-muted)] mt-1">${esc(c.place)}</div>
          <div class="font-mono text-[10.5px] text-[var(--ud-muted)] mt-0.5">${esc(c.hours)}</div>
        </div>
        <div class="pt-5 mt-4 border-t border-[var(--ud-line-soft)] flex items-center justify-between gap-2">
          <span class="ud-big-num text-lg sm:text-xl">${esc(c.phone)}</span>
          <a href="tel:${c.phone.replace(/\s/g, '')}" class="ud-arrow-disc !w-9 !h-9" aria-label="Call ${esc(c.name)}">
            <i data-lucide="phone-call" class="w-3.5 h-3.5"></i>
          </a>
        </div>
      </div>`;

    return `
    <section class="ud-arch-band">
      <div class="ud-arch-rail px-5 sm:px-10 pt-10 pb-12">
        <span class="ud-pin bl"></span>
        <span class="ud-pin br"></span>
        <div class="grid lg:grid-cols-12 gap-8 items-end">
          <div class="lg:col-span-8">
            <div class="flex items-center gap-3 mb-3">
              <span class="ud-coord">24/7 SWITCHBOARD // HOTLINES</span>
              <span class="ud-handwritten text-2xl text-[var(--ud-muted)]">direct campus lines</span>
            </div>
            <h1 class="ud-sub-h1">Every control room,<br>one tap away.</h1>
          </div>
          <div class="lg:col-span-4 lg:pb-1">
            <p class="text-[var(--ud-muted)] text-base leading-relaxed">
              Verified 24/7 emergency response beacons and direct extensions for every campus operations unit.
            </p>
          </div>
        </div>
      </div>
    </section>

    <section class="max-w-[1240px] mx-auto px-4 sm:px-6 pt-12 pb-6">
      <div class="ud-portal-stage ud-portal-coral" data-ud-portal>
        <div class="ud-portal-frame">
          <span class="ud-pin tl"></span>
          <span class="ud-pin tr"></span>
          <span class="ud-pin bl"></span>
          <span class="ud-pin br"></span>

          <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
            <span class="font-mono text-xs uppercase tracking-widest font-bold text-[var(--ud-ink)] flex items-center gap-2">
              <span class="w-2.5 h-2.5 rounded-full bg-[#fa875a] inline-block"></span>
              PRIORITY 01 // IMMEDIATE 24/7 EMERGENCY RESPONSE
            </span>
            <span class="ud-handwritten text-2xl text-[var(--ud-muted)]">tap any beacon to dial</span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            ${EMERGENCY.map((e, idx) => `<a href="tel:${e.phone.replace(/\s/g, '')}" class="rounded-2xl p-5 no-underline transition hover:-translate-y-1 flex flex-col justify-between min-h-[140px] ${idx === 0 ? 'bg-[#fa875a] text-[#0a0a0a] border border-black/10' : 'ud-beacon-card'} group">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <span class="font-mono text-[10.5px] uppercase font-bold opacity-65">LINE 0${idx + 1}</span>
                  <div class="text-sm font-semibold mt-1">${esc(e.name)}</div>
                </div>
                <i data-lucide="phone-forwarded" class="w-4 h-4 opacity-70 group-hover:translate-x-0.5 transition-transform shrink-0 mt-0.5"></i>
              </div>
              <div class="ud-big-num text-2xl xl:text-[28px] whitespace-nowrap pt-4">${esc(e.phone)}</div>
            </a>`).join('')}
          </div>
        </div>
      </div>
    </section>

    <section class="py-12 sm:py-16">
      <div class="max-w-[1240px] mx-auto px-4 sm:px-6 mb-6 flex items-center justify-between">
        <span class="ud-coord">DEPARTMENT EXTENSIONS // STAGGERED INDEX</span>
        <span class="ud-handwritten text-xl text-[var(--ud-muted)]">scroll to zoom directory</span>
      </div>

      <div class="max-w-[1320px] mx-auto">
        <div class="ud-checker-grid">
          <div class="ud-checker-cell">${CONTACTS[0] ? renderDirCard(CONTACTS[0], 0) : ''}</div>
          <div class="ud-checker-cell hidden lg:flex p-5"><span class="ud-pin br"></span><div class="ud-big-num text-4xl">${CONTACTS.length}</div><div class="text-xs text-[var(--ud-muted)] mt-1">verified desks</div></div>
          <div class="ud-checker-cell">${CONTACTS[1] ? renderDirCard(CONTACTS[1], 1) : ''}</div>
          <div class="ud-checker-cell hidden lg:flex"></div>
          <div class="ud-checker-cell">${CONTACTS[2] ? renderDirCard(CONTACTS[2], 2) : ''}</div>
          <div class="ud-checker-cell hidden lg:flex p-5"><span class="ud-pin bl"></span><div class="ud-handwritten text-2xl">mon &ndash; sat</div><div class="text-xs text-[var(--ud-muted)]">on-campus desks</div></div>

          <div class="ud-checker-cell hidden lg:flex"></div>
          <div class="ud-checker-cell">${CONTACTS[3] ? renderDirCard(CONTACTS[3], 3) : ''}</div>
          <div class="ud-checker-cell hidden lg:flex p-5"><span class="ud-pin tl"></span><div class="ud-big-num text-4xl">24/7</div><div class="text-xs text-[var(--ud-muted)] mt-1">security &amp; medical</div></div>
          <div class="ud-checker-cell">${CONTACTS[4] ? renderDirCard(CONTACTS[4], 4) : ''}</div>
          <div class="ud-checker-cell hidden lg:flex"></div>
          <div class="ud-checker-cell">${CONTACTS[5] ? renderDirCard(CONTACTS[5], 5) : ''}</div>
        </div>
      </div>
    </section>`;
  }

  /* ---------- PAGE 8: STAFF PORTAL (#/staff) — Executive Telemetry Stage & Dispatch ---------- */
  function pageStaff() {
    if (!isStaff()) {
      return `
      <section class="ud-rose-grid ud-arch-band py-16 sm:py-24 px-4 relative overflow-hidden">
        <div class="max-w-xl mx-auto relative">
          <div class="hidden sm:block w-14 h-14 rounded-full bg-[#c5f135] absolute -top-6 -left-8 ud-sculpture" data-ud-float="-24"></div>
          <div class="hidden sm:block w-12 h-12 bg-[#bce6fb] rotate-45 rounded-lg absolute -bottom-5 -right-6 ud-sculpture" data-ud-spin="160"></div>

          <div class="ud-pinned-cta-card !max-w-none relative z-10">
            <div class="ud-pinned-cta-grid">
              <span class="ud-pin tl"></span>
              <span class="ud-pin tr"></span>
              <span class="ud-pin bl"></span>
              <span class="ud-pin br"></span>

              <span class="ud-coord">RESTRICTED // OPERATIONS VAULT</span>
              <h1 class="ud-pinned-cta-title mt-2">Staff portal access</h1>
              <p class="ud-handwritten text-2xl mt-2 text-[var(--ud-muted)]">Enter your 4-digit operations PIN (Demo PIN: 1234)</p>

              <form id="staff-login-form" data-submit="staff-login-submit" class="max-w-xs mx-auto mt-7 space-y-4">
                <input id="pin" type="password" inputmode="numeric" aria-describedby="pin-err" class="field text-center tracking-[0.35em] text-lg font-mono" placeholder="••••" autocomplete="off">
                <p id="pin-err" role="alert" aria-live="polite" class="hidden ud-err-text text-xs font-semibold">Incorrect PIN.</p>
                <div class="flex justify-center pt-1">
                  ${loopSubmit('Unlock dashboard')}
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>`;
    }

    const c = counts();
    const max = Math.max(1, ...CATEGORIES.map(k => tickets.filter(t => t.category === k.name).length));
    const resolvedT = tickets.filter(t => t.status === 'Resolved');
    const avgMins = resolvedT.length ? Math.round(resolvedT.reduce((s, t) => s + (new Date(t.timeline[t.timeline.length - 1].at) - new Date(t.createdAt)), 0) / resolvedT.length / 60000) : 0;
    const ratedT = tickets.filter(t => typeof t.rating === 'number' && t.rating > 0);
    const avgCsat = ratedT.length ? (ratedT.reduce((acc, t) => acc + t.rating, 0) / ratedT.length).toFixed(1) : '5.0';
    const resolvedPct = c.total ? Math.round((c.done / c.total) * 100) : 0;
    const gaugeOffset = 251.2 - (251.2 * resolvedPct) / 100;
    const queue = tickets.filter(t => ui.staffFilter === 'ALL' || t.status === ui.staffFilter).sort((a, b) => ({ Urgent: 0, High: 1, Medium: 2, Low: 3 }[a.priority]) - ({ Urgent: 0, High: 1, Medium: 2, Low: 3 }[b.priority]));

    return `
    <section class="ud-arch-band">
      <div class="ud-arch-rail px-5 sm:px-10 pt-10 pb-10">
        <span class="ud-pin bl"></span>
        <span class="ud-pin br"></span>
        <div class="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div class="flex items-center gap-3 mb-3">
              <span class="ud-coord">OPERATIONS COMMAND // LIVE DISPATCH</span>
              <span class="px-2.5 py-0.5 rounded-full bg-[#c5f135] text-[#0a0a0a] font-mono text-[10px] font-bold">STAFF ACTIVE</span>
            </div>
            <h1 class="ud-sub-h1">Campus command.</h1>
          </div>
          <div class="flex gap-2.5 flex-wrap">
            <button type="button" data-action="export-csv" class="btn-ghost"><i data-lucide="download" class="w-4 h-4"></i>Export CSV</button>
            <button type="button" data-action="staff-logout" class="btn-ghost"><i data-lucide="log-out" class="w-4 h-4"></i>Sign out</button>
          </div>
        </div>
      </div>
    </section>

    <section class="max-w-[1240px] mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div class="grid lg:grid-cols-12 gap-5 items-stretch">
        <div class="lg:col-span-5 ud-portal-stage flex flex-col justify-between" data-ud-portal>
          <div class="ud-portal-frame h-full flex flex-col justify-between">
            <span class="ud-pin tl"></span>
            <span class="ud-pin tr"></span>
            <span class="ud-pin bl"></span>
            <span class="ud-pin br"></span>
            <div>
              <span class="ud-coord">TELEMETRY PULSE</span>
              <h2 class="text-2xl font-semibold tracking-tight mt-1 text-[var(--ud-ink)]">Live campus standing</h2>
            </div>
            <div class="grid grid-cols-2 gap-4 pt-6 mt-6 border-t border-[var(--ud-line-soft)]">
              <div><div class="flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full bg-[#f0be78]"></span><span class="ud-big-num text-4xl">${c.open}</span></div><div class="ud-coord mt-1">NEEDS ACTION</div></div>
              <div><div class="flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full bg-[#c5f135]"></span><span class="ud-big-num text-4xl">${c.prog}</span></div><div class="ud-coord mt-1">IN PROGRESS</div></div>
              <div><div class="flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full bg-[#a4bba3]"></span><span class="ud-big-num text-3xl">${avgMins >= 60 ? Math.round(avgMins / 60) + 'h' : avgMins + 'm'}</span></div><div class="ud-coord mt-1">AVG TURNAROUND</div></div>
              <div><div class="flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full bg-[#bce6fb]"></span><span class="ud-big-num text-3xl">${avgCsat} ★</span></div><div class="ud-coord mt-1">STUDENT CSAT</div></div>
            </div>
          </div>
        </div>

        <div class="lg:col-span-3 rounded-[28px] bg-[#bce6fb] text-[#0a0a0a] p-6 flex flex-col justify-between" data-ud-zoom>
          <div class="font-mono text-[10.5px] font-bold uppercase tracking-widest">CLOSURE RATIO</div>
          <div class="ud-faq-card rounded-2xl p-5 my-3 text-center shadow-sm">
            <svg viewBox="0 0 180 102" class="w-40 h-24 mx-auto" aria-hidden="true">
              <path d="M 12 90 A 78 78 0 0 1 168 90" fill="none" stroke="currentColor" class="opacity-15" stroke-width="18" stroke-linecap="round"/>
              <path d="M 12 90 A 78 78 0 0 1 168 90" fill="none" stroke="#c5f135" stroke-width="18" stroke-linecap="round" stroke-dasharray="251.2" stroke-dashoffset="${gaugeOffset}"/>
            </svg>
            <div class="ud-big-num text-4xl -mt-3">${resolvedPct}%</div>
            <div class="text-[11px] opacity-70 mt-1">${c.done} of ${c.total} resolved</div>
          </div>
          <div class="ud-handwritten text-xl text-center">campus SLA health</div>
        </div>

        <div class="lg:col-span-4 rounded-[28px] bg-[#c5f135] text-[#0a0a0a] p-6 flex flex-col items-center justify-between" data-ud-zoom>
          <div class="w-full flex items-center justify-between">
            <span class="font-mono text-[10.5px] font-bold uppercase tracking-widest">LIVE SLA CLOCK</span>
            <span class="ud-handwritten text-xl">click to shake</span>
          </div>
          <canvas id="ud-sla-clock" class="ud-clock-canvas cursor-pointer my-1" aria-label="Live SLA clock"></canvas>
        </div>
      </div>

      <div class="grid lg:grid-cols-12 gap-7 items-start">
        <div class="lg:col-span-4 ud-chapter-card" data-ud-zoom>
          <span class="ud-coord">DOMAIN LOAD</span>
          <div class="font-semibold text-lg tracking-tight mt-0.5 mb-5">Volume by category</div>
          <div class="space-y-4">${CATEGORIES.map(k => { const n = tickets.filter(t => t.category === k.name).length; return `<div><div class="flex justify-between text-xs font-medium mb-1.5"><span class="inline-flex items-center gap-2">${geoBadge(k.name, k.icon, '!w-6 !h-6')}${k.name}</span><span class="font-mono font-semibold">${n}</span></div><div class="h-2 rounded-full bg-[var(--ud-canvas)] overflow-hidden"><div class="h-2 rounded-full" style="width:${(n / max) * 100}%;background:${CAT_PASTEL[k.name] || '#c5f135'}"></div></div></div>`; }).join('')}</div>
        </div>

        <div class="lg:col-span-8">
          <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div class="flex gap-2 overflow-x-auto pb-1">${['ALL', ...STATUSES].map(s => `<button type="button" data-action="set-staff-filter" data-status="${s}" class="shrink-0 rounded-full px-4 py-2 text-xs font-semibold border cursor-pointer transition-all ${ui.staffFilter === s ? 'bg-[#c5f135] text-[#0a0a0a] border-[#0a0a0a]' : 'bg-[var(--ud-surface)] border-[var(--ud-line)] text-[var(--ud-ink)]'}">${s === 'ALL' ? 'All tickets' : s}</button>`).join('')}</div>
            <span class="ud-coord">${queue.length} IN QUEUE</span>
          </div>

          <div class="grid gap-3.5">${queue.map(t => {
            const sla = getSlaInfo(t);
            return `<div class="ud-chapter-card !p-5 flex flex-col sm:flex-row sm:items-center gap-4 justify-between" data-ud-zoom>
              <a href="#/ticket/${t.id}" class="min-w-0 flex-1 no-underline text-[var(--ud-ink)] group flex items-start gap-3.5">
                ${geoBadge(t.category, catIcon(t.category))}
                <div class="min-w-0">
                  <div class="flex items-center gap-2 mb-1 flex-wrap">
                    <span class="font-mono text-xs font-bold">${t.id}</span>
                    ${prioChip(t.priority)}
                    <span class="sla-pill ${sla.cls}"><i data-lucide="${sla.icon}" class="w-3 h-3"></i>${sla.text}</span>
                    ${t.rating ? `<span class="text-xs font-semibold">★ ${t.rating}.0</span>` : ''}
                  </div>
                  <div class="font-semibold text-base group-hover:underline truncate">${esc(t.title)}</div>
                  <div class="text-xs text-[var(--ud-muted)] mt-0.5 truncate">${esc(t.location)} &middot; ${esc(t.contactName)}</div>
                </div>
              </a>
              <div class="flex flex-col sm:flex-row gap-2 shrink-0">
                <select class="ud-pill-field !w-full sm:!w-40 !py-2 text-xs cursor-pointer" data-change="assign-ticket" data-id="${t.id}" title="Assign Technician">
                  ${TECHNICIANS.map(tech => `<option value="${tech}" ${t.assignee === tech ? 'selected' : ''}>${tech.split(' ')[0]}</option>`).join('')}
                </select>
                <select class="ud-pill-field !w-full sm:!w-36 !py-2 text-xs cursor-pointer" data-change="set-ticket-status" data-id="${t.id}">
                  ${STATUSES.map(s => `<option ${t.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                </select>
              </div>
            </div>`;
          }).join('') || '<div class="ud-chapter-card p-10 text-center text-[var(--ud-muted)]">No tickets in this queue.</div>'}</div>
        </div>
      </div>
    </section>`;
  }

  /* ============ PAGE 7: LOGIN & ACCOUNT (#/login) — Two-Tone Split Card ============ */
  const GOOGLE_ICON_SVG = `<svg class="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
  </svg>`;

  function renderSignInForm() {
    const defaultEmail = ui.authRole === 'staff' ? 'staff@unidesk.edu' : 'student@campus.edu';
    return `
      <button type="button" data-action="google-login"
        class="w-full py-3 px-4 rounded-full bg-[var(--ud-canvas)] hover:bg-[#c5f135] hover:text-[#0a0a0a] hover:border-[#0a0a0a] border border-[var(--ud-line)] text-[var(--ud-ink)] text-sm font-semibold transition-colors flex items-center justify-center gap-2.5 cursor-pointer">
        ${GOOGLE_ICON_SVG}
        <span>Continue with Google</span>
      </button>

      <div class="text-center mt-2">
        <button type="button" data-action="open-google-modal" class="text-[11px] font-mono text-[var(--ud-muted)] hover:underline inline-flex items-center gap-1 cursor-pointer bg-transparent border-none">
          <i data-lucide="settings" class="w-3 h-3"></i>
          <span>OAuth Callback Setup</span>
        </button>
      </div>

      <div class="my-5 border-t border-[var(--ud-line-soft)]"></div>

      <form id="signin-form" data-submit="signin-submit" class="space-y-3.5">
        <div>
          <label for="auth-email" class="block text-xs font-semibold text-[var(--ud-muted)] mb-1">Campus Email</label>
          <input id="auth-email" type="email" required class="field !py-2.5" placeholder="${defaultEmail}" autocomplete="email">
        </div>
        <div>
          <label for="auth-password" class="block text-xs font-semibold text-[var(--ud-muted)] mb-1">Password</label>
          <div class="relative">
            <input id="auth-password" type="password" required class="field !py-2.5 !pr-10" placeholder="••••••••" autocomplete="current-password">
            <button type="button" data-action="toggle-pass-vis" data-target="auth-password" class="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ud-muted)] bg-transparent border-none cursor-pointer" aria-label="Toggle password visibility">
              <i data-lucide="eye" class="w-4 h-4"></i>
            </button>
          </div>
        </div>
        <label class="flex items-center gap-2 cursor-pointer text-xs text-[var(--ud-muted)] select-none">
          <input id="auth-remember" type="checkbox" checked class="w-3.5 h-3.5">
          <span>Keep me signed in</span>
        </label>
        <p id="auth-err" role="alert" aria-live="polite" class="hidden ud-err-box text-xs font-semibold rounded-xl p-2.5"></p>
        <button type="submit" id="auth-submit-btn" class="btn-primary w-full !py-3 mt-1">
          <span>Sign in as ${ui.authRole === 'staff' ? 'Campus Staff' : 'Student'}</span>
        </button>
      </form>
    `;
  }

  function renderSignUpForm() {
    const isStaffMode = ui.authRole === 'staff';
    return `
      <button type="button" data-action="google-login"
        class="w-full py-3 px-4 rounded-full bg-[var(--ud-canvas)] hover:bg-[#c5f135] hover:text-[#0a0a0a] hover:border-[#0a0a0a] border border-[var(--ud-line)] text-[var(--ud-ink)] text-sm font-semibold transition-colors flex items-center justify-center gap-2.5 cursor-pointer">
        ${GOOGLE_ICON_SVG}
        <span>Sign up with Google</span>
      </button>

      <div class="my-5 border-t border-[var(--ud-line-soft)]"></div>

      <form id="signup-form" data-submit="signup-submit" class="space-y-3">
        <div>
          <label for="reg-name" class="block text-xs font-semibold text-[var(--ud-muted)] mb-1">Full Name</label>
          <input id="reg-name" type="text" required class="field !py-2.5" placeholder="${isStaffMode ? 'Vikram Singh' : 'Ananya Sen'}" autocomplete="name">
        </div>
        <div>
          <label for="reg-email" class="block text-xs font-semibold text-[var(--ud-muted)] mb-1">Campus Email</label>
          <input id="reg-email" type="email" required class="field !py-2.5" placeholder="${isStaffMode ? 'v.singh@unidesk.edu' : 'ananya.s@campus.edu'}" autocomplete="email">
        </div>
        <div>
          <label for="reg-dept" class="block text-xs font-semibold text-[var(--ud-muted)] mb-1">${isStaffMode ? 'Department' : 'Hostel / Block'}</label>
          <input id="reg-dept" type="text" class="field !py-2.5" placeholder="${isStaffMode ? 'IT & Network Support' : 'Hostel Block A, Room 304'}">
        </div>
        <div>
          <label for="reg-password" class="block text-xs font-semibold text-[var(--ud-muted)] mb-1">Password (min. 6 chars)</label>
          <div class="relative">
            <input id="reg-password" type="password" required minlength="6" class="field !py-2.5 !pr-10" placeholder="••••••••" autocomplete="new-password">
            <button type="button" data-action="toggle-pass-vis" data-target="reg-password" class="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ud-muted)] bg-transparent border-none cursor-pointer" aria-label="Toggle password visibility">
              <i data-lucide="eye" class="w-4 h-4"></i>
            </button>
          </div>
        </div>
        <p id="reg-err" role="alert" aria-live="polite" class="hidden ud-err-box text-xs font-semibold rounded-xl p-2.5"></p>
        <button type="submit" id="reg-submit-btn" class="btn-primary w-full !py-3 mt-1">
          <span>Create ${isStaffMode ? 'Staff' : 'Student'} Account</span>
        </button>
      </form>
    `;
  }

  function pageLogin() {
    const user = getAuthUser();
    const isStaffRole = user && user.role === 'staff';

    if (user) {
      const userTickets = tickets.filter(t => (t.contactName && t.contactName.toLowerCase() === user.name.toLowerCase()));
      const openUserTickets = userTickets.filter(t => t.status !== 'Resolved').length;
      const initials = (user.name || 'U').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();

      return `
        <section class="ud-arch-band">
          <div class="ud-arch-rail px-5 sm:px-10 pt-10 pb-10">
            <span class="ud-pin bl"></span>
            <span class="ud-pin br"></span>
            <div class="flex flex-wrap items-end justify-between gap-6">
              <div>
                <span class="ud-coord">VERIFIED CAMPUS PASSPORT // CONNECTED</span>
                <h1 class="ud-sub-h1 mt-2">Campus account.</h1>
              </div>
              <button type="button" data-action="auth-logout" class="btn-ghost">Sign out</button>
            </div>
          </div>
        </section>

        <section class="ud-rose-grid ud-arch-band py-14 px-4 sm:px-6">
          <div class="max-w-4xl mx-auto grid md:grid-cols-12 rounded-[28px] overflow-hidden border border-[var(--ud-line)] shadow-sm" data-ud-zoom>
            <div class="md:col-span-6 bg-[#c5f135] text-[#0a0a0a] p-8 sm:p-10 flex flex-col justify-between min-h-[290px]">
              <div class="flex items-center gap-4">
                ${user.avatar ? `<img src="${sanitize(user.avatar)}" alt="${sanitize(user.name)}" class="w-16 h-16 rounded-2xl object-cover border border-black/15" referrerpolicy="no-referrer">` : `<div class="w-16 h-16 rounded-2xl bg-[#0a0a0a] text-white flex items-center justify-center font-bold text-2xl">${initials}</div>`}
                <div>
                  <div class="font-bold text-2xl tracking-tight">${sanitize(user.name)}</div>
                  <div class="text-xs opacity-75 font-mono">${sanitize(user.email)}</div>
                </div>
              </div>
              <div>
                <div class="ud-big-num text-6xl">${userTickets.length} <span class="text-sm font-semibold tracking-normal">/ my tickets</span></div>
                <div class="text-xs mt-1.5 font-medium">${openUserTickets} currently open &middot; ${isStaffRole ? 'Campus Staff' : 'Student'}</div>
              </div>
            </div>
            <div class="md:col-span-6 bg-[var(--ud-surface)] p-8 sm:p-10 flex flex-col justify-between">
              <ul class="ud-sq-list text-sm">
                <li><span class="ud-sq-bullet"></span><span>Unit: <strong>${sanitize(user.department || 'Campus Member')}</strong></span></li>
                <li><span class="ud-sq-bullet"></span><span>Cloud Sync: <strong>Supabase Connected</strong></span></li>
                <li><span class="ud-sq-bullet"></span><span>Campus Total: <strong>${tickets.length} requests</strong></span></li>
              </ul>
              <div class="pt-6 flex flex-wrap gap-2.5">
                ${isStaffRole ? loopCta('Staff Portal', '#/staff') : loopCta('Report an issue', '#/report')}
                <a href="#/requests" class="btn-ghost">Track all</a>
              </div>
            </div>
          </div>
        </section>
      `;
    }

    return `
      <section class="ud-arch-band">
        <div class="ud-arch-rail px-5 sm:px-10 pt-10 pb-10 relative">
          <span class="ud-pin bl"></span>
          <span class="ud-pin br"></span>
          <div class="flex flex-wrap items-end justify-between gap-6">
            <div>
              <div class="flex items-center gap-3 mb-2">
                <span class="ud-coord">CAMPUS IDENTITY // SSO &amp; SANDBOX</span>
                <span class="ud-handwritten text-2xl text-[var(--ud-muted)]">free for campus</span>
              </div>
              <h1 class="ud-sub-h1">One desk.<br>Every campus role.</h1>
            </div>

            <div class="inline-flex items-center gap-3 px-5 py-3 rounded-full bg-[var(--ud-surface)] border border-[var(--ud-line)]">
              <button type="button" data-action="set-auth-role" data-role="student" class="text-sm font-semibold cursor-pointer bg-transparent border-none ${ui.authRole === 'student' ? 'text-[var(--ud-ink)]' : 'text-[var(--ud-muted)]'}">Student</button>
              <button type="button" data-action="set-auth-role" data-role="${ui.authRole === 'student' ? 'staff' : 'student'}" class="w-12 h-7 rounded-full border border-[var(--ud-ink)] bg-[var(--ud-canvas)] p-0.5 flex items-center cursor-pointer ${ui.authRole === 'staff' ? 'justify-end' : 'justify-start'}" aria-label="Switch Student or Staff role">
                <span class="w-5 h-5 rounded-full bg-[var(--ud-ink)] inline-block"></span>
              </button>
              <button type="button" data-action="set-auth-role" data-role="staff" class="text-sm font-semibold cursor-pointer bg-transparent border-none ${ui.authRole === 'staff' ? 'text-[var(--ud-ink)]' : 'text-[var(--ud-muted)]'}">Staff</button>
            </div>
          </div>
        </div>
      </section>

      <section class="ud-rose-grid ud-arch-band py-14 sm:py-16 px-4 sm:px-6 relative overflow-hidden">
        <div class="max-w-4xl mx-auto relative">
          <div class="grid md:grid-cols-12 rounded-[28px] overflow-hidden border border-[var(--ud-line)] shadow-sm" data-ud-zoom>
            <div class="md:col-span-5 bg-[#c5f135] text-[#0a0a0a] p-8 sm:p-9 flex flex-col justify-between min-h-[380px] relative">
              <div>
                <span class="font-mono text-[10.5px] font-bold uppercase tracking-widest">${ui.authRole === 'staff' ? 'ROLE // OPERATIONS' : 'ROLE // STUDENT'}</span>
                <div class="font-semibold text-2xl tracking-tight mt-1">${ui.authRole === 'staff' ? 'Staff & Dispatch' : 'Student Portal'}</div>
                <p class="text-xs text-[#0a0a0a]/75 mt-1.5 leading-relaxed">Sign in with campus SSO or test immediately with a 1-click demo profile.</p>
              </div>

              <div class="my-6">
                <span class="ud-big-num text-7xl">24/7</span>
                <span class="block text-xs font-semibold mt-1 opacity-80">live SLA campus desk</span>
              </div>

              <div class="space-y-2">
                <div class="text-[10.5px] font-mono uppercase font-bold opacity-70">1-CLICK SANDBOX DEMO</div>
                <div class="grid grid-cols-2 gap-2">
                  <button type="button" data-action="demo-login" data-role="student" class="py-2.5 px-3 rounded-xl bg-white/90 hover:bg-white text-[#0a0a0a] text-xs font-semibold border border-black/10 cursor-pointer text-left">
                    <div>Demo Student</div>
                    <div class="text-[10px] opacity-70">Rohan Verma</div>
                  </button>
                  <button type="button" data-action="demo-login" data-role="staff" class="py-2.5 px-3 rounded-xl bg-white/90 hover:bg-white text-[#0a0a0a] text-xs font-semibold border border-black/10 cursor-pointer text-left">
                    <div>Demo Staff</div>
                    <div class="text-[10px] opacity-70">Rajesh Kumar</div>
                  </button>
                </div>
              </div>
            </div>

            <div class="md:col-span-7 bg-[var(--ud-surface)] p-8 sm:p-10">
              <div class="flex items-center gap-5 pb-3 mb-6 border-b border-[var(--ud-line-soft)]">
                <button type="button" data-action="set-auth-tab" data-tab="signin" class="text-sm font-semibold pb-1 cursor-pointer bg-transparent border-none ${ui.authTab === 'signin' ? 'text-[var(--ud-ink)] underline underline-offset-8' : 'text-[var(--ud-muted)]'}">Sign in</button>
                <button type="button" data-action="set-auth-tab" data-tab="signup" class="text-sm font-semibold pb-1 cursor-pointer bg-transparent border-none ${ui.authTab === 'signup' ? 'text-[var(--ud-ink)] underline underline-offset-8' : 'text-[var(--ud-muted)]'}">Create account</button>
              </div>
              ${ui.authTab === 'signin' ? renderSignInForm() : renderSignUpForm()}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  /* ---------- router ---------- */
  function render() {
    if (window.UnideskMotion && window.UnideskMotion.teardown) window.UnideskMotion.teardown();
    let raw = location.hash.slice(1) || '/';
    if (raw.startsWith('access_token=') || raw.startsWith('refresh_token=') || raw.includes('error=')) {
      if (raw.includes('error=')) {
        toast('Google sign-in was cancelled or returned an error.');
      }
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', window.location.pathname + '#/login');
      }
      raw = '/login';
    }
    const [path, qs] = raw.split('?');
    const params = new URLSearchParams(qs || '');
    renderNav(path);
    document.body.classList.add('zen');
    document.body.classList.toggle('light-mode', currentTheme === 'light');
    document.documentElement.classList.toggle('light-mode', currentTheme === 'light');
    let html;
    if (path === '/') html = pageHome();
    else if (path === '/report') html = pageReport(params);
    else if (path === '/requests') html = pageRequests();
    else if (path.startsWith('/ticket/')) html = pageTicket(decodeURIComponent(path.split('/')[2]));
    else if (path === '/help') html = pageHelp();
    else if (path === '/directory') html = pageDirectory();
    else if (path === '/staff') html = pageStaff();
    else if (path === '/login') html = pageLogin(params);
    else html = `<div class="zen-page-wrap text-center py-24"><p class="ud-handwritten text-2xl text-[var(--ud-muted)]">404</p><h1 class="text-4xl font-semibold mt-1">Page not found</h1><div class="mt-6 flex justify-center">${loopCta('Back home', '#/')}</div></div>`;

    const appEl = $('app');
    if (appEl) appEl.innerHTML = `<div class="page">${html}</div>`;
    if (path === '/requests') renderRequestList();
    window.scrollTo(0, 0);
    lucide.createIcons();
    if (window.Unidesk3D) window.Unidesk3D.mountRoute();
    if (window.UnideskMotion) window.UnideskMotion.mountRoute(path);
  }
  const refresh = () => { const y = scrollY; render(); scrollTo(0, y); };

  /* ============ LIGHTBOX FOCUS TRAP ============ */
  let lastFocusedElement = null;

  function openImageModal(src) {
    const modal = $('img-modal');
    const img = $('img-modal-src');
    const closeBtn = $('img-modal-close');
    if (modal && img) {
      lastFocusedElement = document.activeElement;
      img.src = src;
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      if (closeBtn) closeBtn.focus();
      lucide.createIcons();
    }
  }

  function closeImageModal() {
    const modal = $('img-modal');
    if (modal && !modal.classList.contains('hidden')) {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus();
      }
    }
  }

  function openGoogleModal() {
    const modal = $('google-setup-modal');
    const closeBtn = $('google-setup-modal-close');
    if (modal) {
      lastFocusedElement = document.activeElement;
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      if (closeBtn) closeBtn.focus();
      lucide.createIcons();
    }
  }

  function closeGoogleModal() {
    const modal = $('google-setup-modal');
    if (modal && !modal.classList.contains('hidden')) {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus();
      }
    }
  }

  /* ============ ACTIONS & PUBLIC API ============ */
  const api = {
    pickCat(n) {
      ui.draftCat = n;
      playTone('click');
      const grid = $('cat-grid');
      if (grid) grid.innerHTML = CATEGORIES.map((k, i) => catBtn(k, i)).join('');
      const err = $('e-cat');
      if (err) err.classList.add('hidden');
      const d = $('f-dept');
      if (d && DEPT_MAP[n]) d.value = DEPT_MAP[n];
      const catLbl = $('report-cat-label');
      if (catLbl) catLbl.textContent = n;
      const deptLbl = $('report-dept-label');
      if (deptLbl && DEPT_MAP[n]) deptLbl.textContent = DEPT_MAP[n];
      lucide.createIcons();
    },
    pickPrio(p) {
      ui.draftPrio = p;
      playTone('click');
      const grid = $('prio-grid');
      if (grid) grid.innerHTML = PRIORITIES.map(prioBtn).join('');
      const hrsEl = $('report-sla-hrs');
      if (hrsEl) hrsEl.textContent = (SLA_HOURS[p] || 24) + 'h';
      const prioLbl = $('report-prio-label');
      if (prioLbl) prioLbl.textContent = p;
    },
    handleImageUpload(e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      compressImage(file, base64 => {
        ui.draftImage = base64;
        const img = $('image-preview');
        if (img) img.src = base64;
        const wrap = $('image-preview-wrap');
        if (wrap) wrap.classList.remove('hidden');
        const drop = $('image-dropzone');
        if (drop) drop.classList.add('hidden');
        playTone('click');
        lucide.createIcons();
      });
    },
    removeImage() {
      ui.draftImage = null;
      const inp = $('f-image-input');
      if (inp) inp.value = '';
      const wrap = $('image-preview-wrap');
      if (wrap) wrap.classList.add('hidden');
      const drop = $('image-dropzone');
      if (drop) drop.classList.remove('hidden');
      playTone('click');
    },
    zoomImage(src) {
      openImageModal(src);
    },
    onReportTyping() {
      const title = $('f-title') ? $('f-title').value : '';
      const loc = $('f-loc') ? $('f-loc').value : '';
      const duplicates = checkDuplicates(title, loc);
      const alertBox = $('duplicate-alert');
      if (!alertBox) return;
      if (duplicates.length) {
        const d = duplicates[0];
        alertBox.innerHTML = `
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div class="flex items-start gap-3">
              <span class="ud-pastel-badge bg-white shrink-0 mt-0.5">
                <i data-lucide="alert-triangle" class="w-4 h-4"></i>
              </span>
              <div>
                <div class="text-xs font-mono uppercase tracking-wider font-bold">Similar active ticket detected</div>
                <div class="font-semibold text-sm mt-0.5">${esc(d.title)}</div>
                <div class="text-xs opacity-80 mt-0.5">${esc(d.location)} &middot; <strong>${d.upvotes} students already affected</strong></div>
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <a href="#/ticket/${d.id}" class="px-3.5 py-2 rounded-full bg-white text-[#0a0a0a] border border-black/15 text-xs font-semibold no-underline hover:bg-[#efefed] transition-colors">View ticket</a>
              <button type="button" data-action="upvote" data-id="${d.id}" class="px-4 py-2 rounded-full bg-[#0a0a0a] text-white hover:bg-white hover:text-[#0a0a0a] border border-[#0a0a0a] text-xs font-semibold cursor-pointer transition-colors">+1 Upvote instead</button>
            </div>
          </div>`;
        alertBox.classList.remove('hidden');
        lucide.createIcons();
      } else {
        alertBox.classList.add('hidden');
      }
    },
    setZone(z) {
      ui.filterZone = z;
      playTone('click');
      render();
    },
    assignTicket(id, assignee) {
      const t = tickets.find(x => x.id === id);
      if (!t) return;
      t.assignee = assignee;
      t.timeline.push({ status: t.status, at: new Date().toISOString(), note: `Assigned to ${assignee}` });
      save();
      syncTicketToSupabase(t, { assignee, timeline: t.timeline });
      playTone('click');
      toast(`Assigned ${id} to ${assignee.split(' ')[0]}`);

      // In-place update if on ticket page
      const assigneeEl = $('ticket-assignee');
      if (assigneeEl) {
        assigneeEl.textContent = assignee;
        const timelineEl = $('ticket-timeline');
        if (timelineEl) {
          const lastEvent = t.timeline[t.timeline.length - 1];
          const li = document.createElement('li');
          li.className = 'relative';
          li.innerHTML = `<span class="absolute -left-[24.5px] top-1.5 w-2 h-2 bg-[var(--ud-ink)]"></span><div class="flex items-center gap-2 text-xs font-semibold">${lastEvent.status}<span class="text-[11px] text-[var(--ud-muted)] font-normal font-mono">${fmt(lastEvent.at)}</span></div><p class="text-xs text-[var(--ud-muted)] mt-0.5 leading-relaxed">${esc(lastEvent.note || '')}</p>`;
          timelineEl.prepend(li);
        }
        return;
      }
      refresh();
    },
    addComment(id) {
      const t = tickets.find(x => x.id === id);
      if (!t) return;
      const textEl = $('c-text');
      const authorEl = $('c-author');
      const text = textEl ? textEl.value.trim() : '';
      if (!text) return;
      const authUser = getAuthUser();
      const author = (authorEl && authorEl.value.trim()) || (authUser && authUser.name) || (isStaff() ? 'Campus Staff' : 'Student');
      const role = isStaff() ? 'staff' : 'student';
      const newComment = { author: sanitize(author), role, text: sanitize(text), at: new Date().toISOString() };
      if (!Array.isArray(t.comments)) t.comments = [];
      t.comments.push(newComment);
      save();
      syncTicketToSupabase(t, { comments: t.comments });
      localStorage.setItem('unidesk_name', author);
      playTone('pop');
      toast('Clarification posted');

      // In-place targeted DOM update
      const listEl = $('comments-list');
      const countEl = $('comments-count');
      if (listEl) {
        const emptyNotice = listEl.querySelector('.comments-empty');
        if (emptyNotice) emptyNotice.remove();

        const msgDiv = document.createElement('div');
        msgDiv.className = `rounded-2xl p-4 border ${role === 'staff' ? 'ud-comment-staff ml-4' : 'bg-[var(--ud-canvas)] border-[var(--ud-line-soft)] mr-4'}`;
        msgDiv.innerHTML = `
          <div class="flex items-center justify-between gap-2 mb-1.5">
            <div class="flex items-center gap-2">
              <span class="font-semibold text-xs">${esc(newComment.author)}</span>
              <span class="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full ${role === 'staff' ? 'ud-on' : 'bg-[var(--ud-surface)] border border-[var(--ud-line)] text-[var(--ud-ink)]'}">${role === 'staff' ? 'Staff' : 'Student'}</span>
            </div>
            <span class="text-[11px] text-[var(--ud-muted)] font-mono">just now</span>
          </div>
          <p class="text-sm leading-relaxed">${esc(newComment.text)}</p>
        `;
        listEl.appendChild(msgDiv);
        if (countEl) countEl.textContent = `${t.comments.length} message${t.comments.length === 1 ? '' : 's'}`;
        if (textEl) textEl.value = '';
        return;
      }
      refresh();
    },
    rateTicket(id, stars) {
      const t = tickets.find(x => x.id === id);
      if (!t) return;
      t.rating = stars;
      save();
      playTone('success');
      launchConfetti();
      toast(`Thank you! Rated ${stars} star${stars > 1 ? 's' : ''}`);

      // In-place targeted DOM update
      const starsBox = $('csat-stars');
      if (starsBox) {
        const btns = starsBox.querySelectorAll('[data-action="rate-ticket"]');
        btns.forEach(b => {
          const s = parseInt(b.dataset.stars, 10);
          b.classList.toggle('active', s <= stars);
        });
        const badge = $('csat-rated-badge');
        if (badge) {
          badge.textContent = `Rated ${stars}.0 / 5.0`;
          badge.classList.remove('hidden');
        }
        return;
      }
      refresh();
    },
    toggleFeedbackTag(id, tag) {
      const t = tickets.find(x => x.id === id);
      if (!t) return;
      if (!Array.isArray(t.feedback)) t.feedback = [];
      const idx = t.feedback.indexOf(tag);
      const added = idx === -1;
      if (added) t.feedback.push(tag);
      else t.feedback.splice(idx, 1);
      save();
      playTone('click');

      // In-place targeted DOM update
      const tagBtn = document.querySelector(`[data-action="toggle-tag"][data-id="${id}"][data-tag="${tag}"]`);
      if (tagBtn) {
        tagBtn.className = `text-xs px-3 py-1.5 rounded-full border cursor-pointer transition-all ${added ? 'bg-[#0a0a0a] border-[#0a0a0a] text-white font-semibold' : 'bg-white/70 border-black/15 text-[#0a0a0a]'}`;
        return;
      }
      refresh();
    },
    submitReport(e) {
      e.preventDefault();
      const v = id => ($(id) ? $(id).value.trim() : '');
      const checks = [
        ['e-cat', !!ui.draftCat],
        ['e-title', v('f-title').length >= 5, 'f-title'],
        ['e-loc', v('f-loc').length >= 2, 'f-loc'],
        ['e-name', v('f-name').length >= 2, 'f-name'],
        ['e-desc', v('f-desc').length >= 10, 'f-desc']
      ];
      let ok = true;
      checks.forEach(([err, pass, inp]) => {
        const errEl = $(err);
        if (errEl) errEl.classList.toggle('hidden', pass);
        if (inp && $(inp)) {
          $(inp).classList.toggle('err', !pass);
          $(inp).setAttribute('aria-invalid', !pass ? 'true' : 'false');
        }
        if (!pass) ok = false;
      });
      if (!ok) {
        const first = document.querySelector('.err, #e-cat:not(.hidden)');
        first && first.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      const next = Math.max(100, ...tickets.map(t => parseInt(t.id.split('-')[1], 10) || 0)) + 1;
      const now = new Date().toISOString();
      const dept = v('f-dept') || DEPT_MAP[ui.draftCat] || 'General Administration';
      const sid = v('f-sid');
      const t = {
        id: 'CC-' + next,
        title: sanitize(v('f-title')),
        category: ui.draftCat,
        department: dept,
        priority: ui.draftPrio,
        location: sanitize(v('f-loc')),
        contactName: sanitize(v('f-name')),
        studentId: sid ? sanitize(sid) : undefined,
        description: sanitize(v('f-desc')),
        upvotes: 1,
        status: 'Open',
        createdAt: now,
        timeline: [{ status: 'Open', at: now, note: `Request routed to ${dept}` }],
        assignee: 'Unassigned',
        comments: [],
        image: ui.draftImage || undefined
      };
      tickets.unshift(t);
      save();
      syncTicketToSupabase(t);
      localStorage.setItem('unidesk_name', t.contactName);
      ui.draftCat = ''; ui.draftPrio = 'Medium'; ui.draftImage = null;
      playTone('success');
      launchConfetti();
      $('app').innerHTML = `<div class="zen-page-wrap"><div class="page max-w-xl mx-auto">
        <div class="ud-pinned-cta-card !max-w-none">
          <div class="ud-pinned-cta-grid">
            <span class="ud-pin tl"></span>
            <span class="ud-pin tr"></span>
            <span class="ud-pin bl"></span>
            <span class="ud-pin br"></span>

            <p class="ud-handwritten text-2xl text-[var(--ud-muted)]">request logged</p>
            <h1 class="ud-pinned-cta-title mt-1">Ticket ${t.id} created</h1>
            <p class="text-sm text-[var(--ud-muted)] mt-3 max-w-sm mx-auto leading-relaxed">Routed directly to <strong class="text-[var(--ud-ink)]">${esc(t.department)}</strong> with live SLA tracking.</p>

            <div class="mt-7 flex flex-wrap gap-3 justify-center">
              ${loopCta('Open ticket', '#/ticket/' + t.id)}
              <a href="#/report" class="btn-ghost">Report another</a>
            </div>
          </div>
        </div>
      </div></div>`;
      window.scrollTo(0, 0);
      lucide.createIcons();
    },
    trackById(e) {
      e.preventDefault();
      const inp = $('track-id');
      const id = inp ? inp.value.trim().toUpperCase() : '';
      const found = tickets.find(t => t.id === id);
      if (found) {
        playTone('click');
        location.hash = '#/ticket/' + id;
      } else {
        const err = $('track-err');
        if (err) err.classList.remove('hidden');
      }
    },
    setQ(v) { ui.q = v; renderRequestList(); },
    setCat(v) { ui.filterCat = v; playTone('click'); renderRequestList(); },
    setDept(v) { ui.filterDept = v; playTone('click'); renderRequestList(); },
    setSort(v) { ui.sort = v; playTone('click'); renderRequestList(); },
    setStatus(v) { ui.filterStatus = v; playTone('click'); renderRequestList(); },
    setFaq(v) { ui.faqCat = v; playTone('click'); render(); },
    setStaffFilter(v) { ui.staffFilter = v; playTone('click'); refresh(); },
    upvote(id) {
      const t = tickets.find(x => x.id === id);
      if (!t) return;
      t.upvotes++;
      save();
      syncTicketToSupabase(t, { upvotes: t.upvotes });
      playTone('pop');
      toast('Thanks! Marked as affected');

      // 1. In-place update on ticket detail page
      const detailBtn = document.querySelector(`[data-action="upvote"][data-id="${id}"]`);
      if (detailBtn) {
        detailBtn.innerHTML = `<i data-lucide="thumbs-up" class="w-3.5 h-3.5"></i>+1 Affected &middot; ${t.upvotes}`;
        lucide.createIcons();
        detailBtn.classList.add('scale-105');
        setTimeout(() => detailBtn.classList.remove('scale-105'), 180);
        return;
      }

      // 2. In-place update on requests page list card
      const cardEl = document.querySelector(`[data-ticket-card="${id}"] .vote-count`);
      if (cardEl) {
        cardEl.textContent = `${t.upvotes} affected`;
        return;
      }

      refresh();
    },
    setTicketStatus(id, status) {
      const t = tickets.find(x => x.id === id);
      if (!t || t.status === status) return;
      const noteEl = $('staff-note');
      const note = (noteEl && noteEl.value.trim()) || { 'Open': 'Re-opened by staff', 'In Progress': 'Staff started working on this', 'Resolved': 'Marked as resolved by staff' }[status];
      t.status = status;
      t.timeline.push({ status, at: new Date().toISOString(), note });
      save();
      syncTicketToSupabase(t, { status, timeline: t.timeline });
      if (status === 'Resolved') {
        playTone('success');
        launchConfetti();
      } else {
        playTone('click');
      }
      toast(`${id} is now ${status}`);

      // In-place update if on detail page
      const statusChipEl = $('ticket-status-chip');
      const stepperEl = $('ticket-stepper');
      if (statusChipEl && stepperEl) {
        statusChipEl.innerHTML = statusChip(status);
        const idx = STATUSES.indexOf(status);
        stepperEl.innerHTML = renderTicketStepperInner(idx);
        const staffBox = $('staff-action-box');
        if (staffBox) {
          const btns = staffBox.querySelectorAll('[data-action="set-ticket-status"]');
          btns.forEach(b => {
            const isCur = b.dataset.status === status;
            b.className = `rounded-full px-4 py-2 text-xs font-semibold border cursor-pointer transition-all ${isCur ? 'bg-[#c5f135] text-[#0a0a0a] border-[#0a0a0a]' : 'bg-[var(--ud-canvas)] border-[var(--ud-line)] text-[var(--ud-ink)]'}`;
          });
        }
        const timelineEl = $('ticket-timeline');
        if (timelineEl) {
          const lastEvent = t.timeline[t.timeline.length - 1];
          const li = document.createElement('li');
          li.className = 'relative';
          li.innerHTML = `<span class="absolute -left-[24.5px] top-1.5 w-2 h-2 bg-[var(--ud-ink)]"></span><div class="flex items-center gap-2 text-xs font-semibold">${lastEvent.status}<span class="text-[11px] text-[var(--ud-muted)] font-normal font-mono">${fmt(lastEvent.at)}</span></div><p class="text-xs text-[var(--ud-muted)] mt-0.5 leading-relaxed">${esc(lastEvent.note || '')}</p>`;
          timelineEl.prepend(li);
        }
        lucide.createIcons();
        return;
      }

      refresh();
    },
    async staffLogin(e) {
      e.preventDefault();
      const pinVal = $('pin') ? $('pin').value : '';
      const pinErr = $('pin-err');

      // Rate limit / Lockout check
      const lockout = parseInt(sessionStorage.getItem('unidesk_lockout') || '0', 10);
      if (Date.now() < lockout) {
        const secs = Math.ceil((lockout - Date.now()) / 1000);
        if (pinErr) {
          pinErr.textContent = `Security lockout active. Please wait ${secs}s.`;
          pinErr.classList.remove('hidden');
        }
        return;
      }

      const inputHash = await sha256(SALT + pinVal);
      if (inputHash === PIN_HASH) {
        sessionStorage.removeItem('unidesk_lockout');
        sessionStorage.removeItem('unidesk_attempts');
        const token = Array.from(crypto.getRandomValues(new Uint8Array(16))).map(b => b.toString(16).padStart(2, '0')).join('');
        const sessionData = {
          role: 'staff',
          token,
          expiresAt: Date.now() + 8 * 3600 * 1000 // 8 hours
        };
        sessionStorage.setItem(TOKEN_KEY, JSON.stringify(sessionData));
        playTone('success');
        toast('Signed in as staff');
        render();
      } else {
        let attempts = parseInt(sessionStorage.getItem('unidesk_attempts') || '0', 10) + 1;
        sessionStorage.setItem('unidesk_attempts', String(attempts));
        if (pinErr) {
          if (attempts >= 5) {
            sessionStorage.setItem('unidesk_lockout', String(Date.now() + 30000));
            pinErr.textContent = 'Too many failed attempts. Locked for 30s.';
          } else {
            pinErr.textContent = `Incorrect PIN. (${5 - attempts} attempts left)`;
          }
          pinErr.classList.remove('hidden');
        }
      }
    },
    staffLogout() {
      sessionStorage.removeItem(TOKEN_KEY);
      playTone('click');
      toast('Signed out');
      render();
    },
    exportCsv() {
      const rows = [['ID', 'Title', 'Category', 'Department', 'Priority', 'Status', 'Assignee', 'CSAT', 'Location', 'Contact', 'Created', 'Affected', 'HasAttachment']];
      tickets.forEach(t => rows.push([
        t.id,
        t.title,
        t.category,
        t.department || DEPT_MAP[t.category] || 'General Admin',
        t.priority,
        t.status,
        t.assignee || 'Unassigned',
        t.rating || 'Unrated',
        t.location,
        t.contactName,
        t.createdAt,
        t.upvotes,
        t.image ? 'Yes' : 'No'
      ]));
      const csv = rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
      a.download = 'unidesk-requests.csv';
      a.click();
      playTone('click');
    },
    resetData() {
      if (confirm('Reset all data to demo tickets?')) {
        tickets = seed();
        save();
        playTone('click');
        toast('Demo data restored');
        render();
      }
    },
    addDemoData() {
      const demoBatch = seed();
      let added = 0;
      demoBatch.forEach(item => {
        if (!tickets.some(t => t.id === item.id)) {
          tickets.push(JSON.parse(JSON.stringify(item)));
          added++;
        }
      });
      if (added === 0) {
        const next = Math.max(100, ...tickets.map(t => parseInt(t.id.split('-')[1], 10) || 0)) + 1;
        const now = new Date().toISOString();
        tickets.unshift({
          id: 'CC-' + next,
          title: 'Campus shuttle GPS tracker signal delay',
          category: 'Other',
          department: 'Transport & Fleet Services',
          priority: 'Medium',
          location: 'Main Gate Shuttle Stop',
          contactName: 'Damon Salvatore',
          description: 'Live bus tracking app shows 15-minute delay on bus route 3, but the bus was already at the gate.',
          upvotes: 7,
          status: 'Open',
          createdAt: now,
          timeline: [{ status: 'Open', at: now, note: 'Transport department notified' }],
          assignee: 'Unassigned',
          comments: []
        });
        added = 1;
      }
      save();
      playTone('click');
      toast(`Added ${added} demo ticket${added > 1 ? 's' : ''}`);
      render();
    },
    async googleLogin() {
      playTone('click');
      const sb = getSupabase();
      if (sb && sb.auth) {
        try {
          const redirectTo = window.location.origin + window.location.pathname;

          // Pre-flight check if Google OAuth provider is enabled on Supabase backend
          const checkRes = await fetch(`${DEFAULT_SUPA_URL}/auth/v1/authorize?provider=google`, {
            method: 'GET',
            headers: { 'apikey': DEFAULT_SUPA_KEY }
          }).catch(() => null);

          if (checkRes && checkRes.status === 400) {
            const errData = await checkRes.json().catch(() => ({}));
            if (errData && errData.msg && errData.msg.includes('not enabled')) {
              openGoogleModal();
              return;
            }
          }

          const { data, error } = await sb.auth.signInWithOAuth({
            provider: 'google',
            options: {
              redirectTo,
              queryParams: {
                access_type: 'offline',
                prompt: 'consent'
              }
            }
          });
          if (error) throw error;
          if (data?.url) {
            window.location.href = data.url;
            return;
          }
        } catch (err) {
          console.warn('Supabase Google OAuth notice:', err);
          if (err.message && err.message.includes('not enabled')) {
            openGoogleModal();
            return;
          }
        }
      }

      api.quickGoogleDemo();
    },

    quickGoogleDemo() {
      closeGoogleModal();
      const role = ui.authRole || 'student';
      const isStaff = role === 'staff';
      const user = {
        id: 'google_' + Date.now().toString(36),
        name: isStaff ? 'Rajesh Kumar' : 'Aditya Kumar',
        email: isStaff ? 'rajesh.kumar@unidesk.edu' : 'aditya.kumar@campus.edu',
        role: role,
        department: isStaff ? 'Senior Network Lead, IT Support' : 'School of Computer Science',
        provider: 'google'
      };
      setAuthUser(user, true);
      playTone('success');
      launchConfetti();
      toast(`Signed in with Google (${user.name})`);
      render();
    },
    async signInUser(e) {
      e.preventDefault();
      const email = $('auth-email') ? $('auth-email').value.trim() : '';
      const password = $('auth-password') ? $('auth-password').value : '';
      const remember = $('auth-remember') ? $('auth-remember').checked : true;
      const errEl = $('auth-err');
      const btn = $('auth-submit-btn');

      if (!email || !password) {
        if (errEl) {
          errEl.textContent = 'Please enter both email and password.';
          errEl.classList.remove('hidden');
        }
        return;
      }

      const sb = getSupabase();
      if (sb) {
        if (btn) btn.disabled = true;
        try {
          const { data, error } = await sb.auth.signInWithPassword({ email, password });
          if (error) throw error;
          const userMeta = data.user?.user_metadata || {};
          const name = userMeta.name || email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
          const role = userMeta.role || ui.authRole;
          const dept = userMeta.department || (role === 'staff' ? 'Campus IT Support' : 'Aryabhatta Block');

          setAuthUser({
            id: data.user.id,
            name,
            email: data.user.email,
            role,
            department: dept
          }, remember);

          playTone('success');
          toast(`Welcome back, ${name}!`);
          render();
          return;
        } catch (err) {
          if (errEl) {
            errEl.textContent = err.message || 'Invalid email or password.';
            errEl.classList.remove('hidden');
          }
          if (btn) btn.disabled = false;
          return;
        }
      }

      // Local sandbox auth fallback
      const name = email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      const role = ui.authRole;
      const dept = role === 'staff' ? 'Campus IT Operations' : 'Aryabhatta Hostel';

      setAuthUser({
        id: 'local_' + Date.now(),
        name,
        email,
        role,
        department: dept
      }, remember);

      playTone('success');
      toast(`Signed in as ${name} (Local Mode)`);
      render();
    },

    async signUpUser(e) {
      e.preventDefault();
      const name = $('reg-name') ? $('reg-name').value.trim() : '';
      const email = $('reg-email') ? $('reg-email').value.trim() : '';
      const dept = $('reg-dept') ? $('reg-dept').value.trim() : '';
      const password = $('reg-password') ? $('reg-password').value : '';
      const errEl = $('reg-err');
      const btn = $('reg-submit-btn');

      if (!name || !email || !password) {
        if (errEl) {
          errEl.textContent = 'Please fill out all required fields.';
          errEl.classList.remove('hidden');
        }
        return;
      }
      if (password.length < 6) {
        if (errEl) {
          errEl.textContent = 'Password must be at least 6 characters.';
          errEl.classList.remove('hidden');
        }
        return;
      }

      const role = ui.authRole;
      const finalDept = dept || (role === 'staff' ? 'Campus Facilities & IT' : 'Residential Hostels');

      const sb = getSupabase();
      if (sb) {
        if (btn) btn.disabled = true;
        try {
          const { data, error } = await sb.auth.signUp({
            email,
            password,
            options: {
              data: {
                name,
                role,
                department: finalDept
              }
            }
          });
          if (error) throw error;

          if (data.session) {
            setAuthUser({
              id: data.user.id,
              name,
              email,
              role,
              department: finalDept
            }, true);
            playTone('success');
            toast('Account created and signed in via Supabase!');
            render();
          } else {
            playTone('success');
            toast('Account created! Please check your email to verify.');
            ui.authTab = 'signin';
            render();
          }
          return;
        } catch (err) {
          if (errEl) {
            errEl.textContent = err.message || 'Unable to create account.';
            errEl.classList.remove('hidden');
          }
          if (btn) btn.disabled = false;
          return;
        }
      }

      // Local sandbox registration fallback
      setAuthUser({
        id: 'local_' + Date.now(),
        name,
        email,
        role,
        department: finalDept
      }, true);

      playTone('success');
      toast('Account created successfully (Local Mode)!');
      render();
    },

    authLogout() {
      clearAuthSession();
      playTone('click');
      toast('Signed out successfully');
      render();
    },

    quickDemoLogin(role) {
      const isStaff = role === 'staff';
      const demoUser = isStaff ? {
        id: 'demo_staff_lead',
        name: 'Rajesh Kumar',
        email: 'rajesh.kumar@unidesk.edu',
        role: 'staff',
        department: 'Senior Network Lead, IT Support'
      } : {
        id: 'demo_student_rohan',
        name: 'Rohan Verma',
        email: 'rohan.verma@campus.edu',
        role: 'student',
        department: 'Aryabhatta Hostel, Room 214'
      };

      setAuthUser(demoUser, true);
      playTone('success');
      toast(`Signed in as ${demoUser.name} (${isStaff ? 'Staff Lead' : 'Student'})`);
      render();
    },

    setAuthTab(tab) {
      ui.authTab = tab;
      playTone('click');
      render();
    },

    setAuthRole(role) {
      ui.authRole = role;
      playTone('click');
      render();
    },

    togglePasswordVisibility(targetId) {
      const inp = $(targetId);
      if (!inp) return;
      const isPassword = inp.type === 'password';
      inp.type = isPassword ? 'text' : 'password';
      const btn = document.querySelector(`[data-action="toggle-pass-vis"][data-target="${targetId}"]`);
      if (btn) {
        btn.innerHTML = `<i data-lucide="${isPassword ? 'eye-off' : 'eye'}" class="w-4 h-4"></i>`;
        lucide.createIcons();
      }
    },

    async saveSupabaseConfig(e) {
      e.preventDefault();
      const urlInput = $('supa-url');
      const keyInput = $('supa-key');
      const url = urlInput ? urlInput.value.trim().replace(/\/+$/, '') : '';
      const key = keyInput ? keyInput.value.trim() : '';

      if (!url || !key) {
        toast('Please enter both Supabase URL and Anon Key');
        return;
      }

      localStorage.setItem(SUPA_URL_KEY, url);
      localStorage.setItem(SUPA_KEY_KEY, key);
      supaClient = null;

      playTone('success');
      toast('Supabase configuration saved & connected!');
      render();
    },

    async testSupabase() {
      const msgEl = $('supa-msg');
      const urlInput = $('supa-url');
      const keyInput = $('supa-key');
      const url = urlInput ? urlInput.value.trim().replace(/\/+$/, '') : (localStorage.getItem(SUPA_URL_KEY) || '');
      const key = keyInput ? keyInput.value.trim() : (localStorage.getItem(SUPA_KEY_KEY) || '');

      if (!url || !key) {
        if (msgEl) {
          msgEl.className = 'text-sm p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300';
          msgEl.innerHTML = '<i data-lucide="alert-circle" class="w-4 h-4 inline mr-1.5"></i>Please enter both Supabase Project URL and Public Anon Key.';
          msgEl.classList.remove('hidden');
          lucide.createIcons();
        }
        return;
      }

      if (msgEl) {
        msgEl.className = 'text-sm p-3 rounded-xl bg-white/5 border border-white/10 text-gray-300';
        msgEl.innerHTML = '<i data-lucide="loader" class="w-4 h-4 inline mr-1.5 animate-spin"></i>Testing connection to Supabase cloud...';
        msgEl.classList.remove('hidden');
        lucide.createIcons();
      }

      try {
        if (!window.supabase || typeof window.supabase.createClient !== 'function') {
          throw new Error('Supabase client library not ready. Check network.');
        }
        const tempClient = window.supabase.createClient(url, key);
        const { data, error } = await tempClient.from('tickets').select('id').limit(1);

        if (error) {
          if (error.code === 'PGRST116' || error.message?.includes('relation "public.tickets" does not exist') || error.code === '42P01') {
            msgEl.className = 'text-sm p-3 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300';
            msgEl.innerHTML = '<i data-lucide="check" class="w-4 h-4 inline mr-1.5 text-emerald-400"></i>Supabase connection valid! Table <code>tickets</code> is not created yet. Use the SQL Schema below in your SQL Editor.';
          } else {
            msgEl.className = 'text-sm p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300';
            msgEl.innerHTML = `<i data-lucide="alert-triangle" class="w-4 h-4 inline mr-1.5"></i>Supabase returned an error: ${esc(error.message || error)}`;
          }
        } else {
          msgEl.className = 'text-sm p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300';
          msgEl.innerHTML = '<i data-lucide="check-circle-2" class="w-4 h-4 inline mr-1.5 text-emerald-400"></i>Connected successfully! Supabase Cloud backend and <code>tickets</code> table are ready.';
        }
        lucide.createIcons();
      } catch (err) {
        if (msgEl) {
          msgEl.className = 'text-sm p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300';
          msgEl.innerHTML = `<i data-lucide="alert-triangle" class="w-4 h-4 inline mr-1.5"></i>Connection failed: ${esc(err.message || err)}`;
          msgEl.classList.remove('hidden');
          lucide.createIcons();
        }
      }
    },

    clearSupabaseConfig() {
      localStorage.removeItem(SUPA_URL_KEY);
      localStorage.removeItem(SUPA_KEY_KEY);
      supaClient = null;
      playTone('click');
      toast('Supabase disconnected. Switched to local mode.');
      render();
    },

    copySqlSchema() {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(SQL_SCHEMA_SNIPPET).then(() => {
          toast('Supabase SQL schema copied to clipboard!');
        }).catch(() => {
          toast('Select and copy the SQL code above.');
        });
      } else {
        toast('Select and copy the SQL code above.');
      }
    },
    toggleTheme,
    applyTheme,
    getTheme: () => currentTheme,
  };

  /* ============ GLOBAL EVENT DELEGATION ============ */
  document.addEventListener('click', e => {
    // Image modal close handling
    const closeEl = e.target.closest('[data-action="close-modal"]');
    if (closeEl) {
      if (e.target.closest('[data-modal-content="true"]') && !e.target.closest('#img-modal-close')) {
        return; // Click within modal body, don't dismiss
      }
      closeImageModal();
      return;
    }

    // Google setup modal close handling
    const closeGoogleEl = e.target.closest('[data-action="close-google-modal"], [data-action="close-google-modal-backdrop"]');
    if (closeGoogleEl) {
      if (e.target.closest('[data-modal-content="true"]') && !e.target.closest('#google-setup-modal-close')) {
        return;
      }
      closeGoogleModal();
      return;
    }

    const actionEl = e.target.closest('[data-action]');
    if (!actionEl) return;

    const action = actionEl.dataset.action;
    const id = actionEl.dataset.id;

    if (action === 'toggle-theme') {
      api.toggleTheme();
    } else if (action === 'zoom-ticket') {
      const t = tickets.find(x => x.id === id);
      if (t && t.image) openImageModal(t.image);
    } else if (action === 'upvote') {
      api.upvote(id);
    } else if (action === 'rate-ticket') {
      const stars = parseInt(actionEl.dataset.stars, 10);
      api.rateTicket(id, stars);
    } else if (action === 'toggle-tag') {
      const tag = actionEl.dataset.tag;
      api.toggleFeedbackTag(id, tag);
    } else if (action === 'pick-cat') {
      api.pickCat(actionEl.dataset.cat);
    } else if (action === 'pick-prio') {
      api.pickPrio(actionEl.dataset.prio);
    } else if (action === 'set-zone') {
      api.setZone(actionEl.dataset.zone);
    } else if (action === 'clear-zone') {
      api.setZone('ALL');
    } else if (action === 'set-status') {
      api.setStatus(actionEl.dataset.status);
    } else if (action === 'set-ticket-status') {
      api.setTicketStatus(id, actionEl.dataset.status);
    } else if (action === 'set-faq') {
      api.setFaq(actionEl.dataset.cat);
    } else if (action === 'set-staff-filter') {
      api.setStaffFilter(actionEl.dataset.status);
    } else if (action === 'export-csv') {
      api.exportCsv();
    } else if (action === 'staff-logout') {
      api.staffLogout();
    } else if (action === 'trigger-upload') {
      const inp = $('f-image-input');
      if (inp) inp.click();
    } else if (action === 'remove-image') {
      api.removeImage();
    } else if (action === 'add-demo') {
      api.addDemoData();
    } else if (action === 'reset-demo') {
      api.resetData();
    } else if (action === 'auth-logout') {
      api.authLogout();
    } else if (action === 'google-login') {
      api.googleLogin();
    } else if (action === 'demo-google-login') {
      api.quickGoogleDemo();
    } else if (action === 'open-google-modal') {
      openGoogleModal();
    } else if (action === 'close-google-modal') {
      closeGoogleModal();
    } else if (action === 'copy-google-callback') {
      const urlText = 'https://xfvpoqfzcsvxfnhrfilf.supabase.co/auth/v1/callback';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(urlText).then(() => {
          playTone('click');
          toast('Copied Callback URL to clipboard!');
        }).catch(() => {
          toast('Callback URL: ' + urlText);
        });
      } else {
        toast('Callback URL: ' + urlText);
      }
    } else if (action === 'demo-login') {
      api.quickDemoLogin(actionEl.dataset.role || 'student');
    } else if (action === 'set-auth-tab') {
      api.setAuthTab(actionEl.dataset.tab);
    } else if (action === 'set-auth-role') {
      api.setAuthRole(actionEl.dataset.role);
    } else if (action === 'toggle-pass-vis') {
      api.togglePasswordVisibility(actionEl.dataset.target);
    } else if (action === 'test-supa') {
      api.testSupabase();
    } else if (action === 'clear-supa') {
      api.clearSupabaseConfig();
    } else if (action === 'copy-schema') {
      api.copySqlSchema();
    }
  });

  document.addEventListener('change', e => {
    const el = e.target.closest('[data-change]');
    if (!el) return;
    const type = el.dataset.change;
    const id = el.dataset.id;

    if (type === 'image-upload') {
      api.handleImageUpload(e);
    } else if (type === 'assign-ticket') {
      api.assignTicket(id, el.value);
    } else if (type === 'set-ticket-status') {
      api.setTicketStatus(id, el.value);
    } else if (type === 'filter-cat') {
      api.setCat(el.value);
    } else if (type === 'filter-dept') {
      api.setDept(el.value);
    } else if (type === 'sort-requests') {
      api.setSort(el.value);
    }
  });

  document.addEventListener('submit', e => {
    const form = e.target.closest('[data-submit]');
    if (!form) return;
    const type = form.dataset.submit;
    const id = form.dataset.id;

    if (type === 'report-submit') {
      api.submitReport(e);
    } else if (type === 'track-submit') {
      api.trackById(e);
    } else if (type === 'comment-submit') {
      e.preventDefault();
      api.addComment(id);
    } else if (type === 'staff-login-submit') {
      api.staffLogin(e);
    } else if (type === 'signin-submit') {
      api.signInUser(e);
    } else if (type === 'signup-submit') {
      api.signUpUser(e);
    } else if (type === 'supa-config-submit') {
      api.saveSupabaseConfig(e);
    }
  });

  /* 250ms Debounced input listener */
  function debounce(fn, wait = 250) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), wait);
    };
  }

  const debouncedReportTyping = debounce(() => {
    api.onReportTyping();
  }, 250);

  document.addEventListener('input', e => {
    const el = e.target.closest('[data-input]');
    if (!el) return;
    const type = el.dataset.input;

    if (type === 'report-typing') {
      const descCount = $('desc-count');
      const fDesc = $('f-desc');
      if (descCount && fDesc) descCount.textContent = fDesc.value.length;
      debouncedReportTyping();
    } else if (type === 'search-requests') {
      api.setQ(el.value);
    }
  });

  /* ============ THROTTLED POINTERMOVE LISTENER ============ */
  let pointerRafId = null;
  window.addEventListener('pointermove', e => {
    if (pointerRafId) return;
    pointerRafId = requestAnimationFrame(() => {
      const h = document.querySelector('.zen-hero');
      if (h) {
        h.style.setProperty('--mx', (e.clientX / innerWidth - 0.5).toFixed(3));
        h.style.setProperty('--my', (e.clientY / innerHeight - 0.5).toFixed(3));
      }
      pointerRafId = null;
    });
  }, { passive: true });

  /* ============ GLOBAL KEYBOARD SHORTCUTS & FOCUS TRAP ============ */
  window.addEventListener('keydown', e => {
    const modal = $('img-modal');
    const isModalOpen = modal && !modal.classList.contains('hidden');
    const gModal = $('google-setup-modal');
    const isGModalOpen = gModal && !gModal.classList.contains('hidden');

    if (isGModalOpen) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeGoogleModal();
        return;
      }
    }

    if (isModalOpen) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeImageModal();
        return;
      } else if (e.key === 'Tab') {
        const focusable = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (focusable.length > 0) {
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
        return;
      }
    }

    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement && document.activeElement.tagName)) return;
    if (e.key === '/') {
      e.preventDefault();
      location.hash = '#/requests';
      setTimeout(() => { const q = $('q'); if (q) { q.focus(); q.select(); } }, 120);
    } else if (e.key === 'n' || e.key === 'N') {
      e.preventDefault();
      location.hash = '#/report';
    }
  });

  /* Service Worker Registration */
  if ('serviceWorker' in navigator && (window.location.protocol === 'http:' || window.location.protocol === 'https:')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').then(reg => {
        reg.update().catch(() => {});
      }).catch(err => {
        console.debug('ServiceWorker registration skipped:', err);
      });
    });
  }

  /* Initialization */
  window.addEventListener('hashchange', () => {
    if (confettiRafId) {
      cancelAnimationFrame(confettiRafId);
      confettiRafId = null;
      $('confetti-canvas')?.classList.add('hidden');
    }
    closeImageModal();
    render();
  });

  window.addEventListener('DOMContentLoaded', async () => {
    applyTheme(currentTheme);
    await load();
    render();
    const sb = getSupabase();
    if (sb && sb.auth) {
      sb.auth.getSession().then(({ data: { session } }) => {
        if (session && session.user && !getAuthUser()) {
          syncSessionToUser(session);
        }
      }).catch(err => {
        console.debug('Session check notice:', err);
      });
    }
  });

  return api;
})();
