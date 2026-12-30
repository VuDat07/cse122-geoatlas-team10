/* ==========================================================================
   GeoAtlas — Dữ liệu Địa lý THPT cho phần Khách & Học sinh (Vũ Đức Lợi - 2551271177)
   Ưu tiên Mock API (json-server tại http://localhost:3000), fallback sang ../db.json
   và localStorage để lưu bền vững khi F5.
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'geoatlas_sv1_store_v1';
  const CURRENT_USER_KEY = 'geoatlas_current_user';
  const API_BASE = 'http://localhost:3000';

  const SEED_USERS = [
    {
      id: 1,
      name: 'Học sinh 12A3',
      mssv: 'HS001',
      email: 'hocsinh@geoatlas.edu.vn',
      password: '123456',
      role: 'student',
      className: '12A3',
      status: 'Active',
      createdAt: '2026-12-20T08:00:00.000Z'
    },
    {
      id: 2,
      name: 'Giáo viên Địa lí',
      mssv: 'GV001',
      email: 'giaovien@geoatlas.edu.vn',
      password: '123456',
      role: 'teacher',
      className: '12A3',
      status: 'Active',
      createdAt: '2026-12-20T08:00:00.000Z'
    },
    {
      id: 3,
      name: 'Quản trị viên',
      mssv: 'AD001',
      email: 'admin@geoatlas.edu.vn',
      password: '123456',
      role: 'admin',
      className: 'Quản trị',
      status: 'Active',
      createdAt: '2026-12-20T08:00:00.000Z'
    }
  ];

  const ALL_REGIONS_META = [
    { code: 'tdmnpb', name: 'Trung du và miền núi phía Bắc', tone: 'var(--r-tdmnpb)', desc: null },
    { code: 'dbsh', name: 'Đồng bằng sông Hồng', tone: 'var(--r-dbsh)', desc: 'Đồng bằng châu thổ màu mỡ, thâm canh lúa nước, mật độ dân số cao nhất cả nước.' },
    { code: 'btb', name: 'Bắc Trung Bộ', tone: 'var(--r-btb)', desc: null },
    { code: 'dhntb', name: 'Duyên hải Nam Trung Bộ', tone: 'var(--r-dhntb)', desc: null },
    { code: 'tay-nguyen', name: 'Tây Nguyên', tone: 'var(--r-tn)', desc: 'Cao nguyên xếp tầng đất đỏ bazan, khí hậu cận xích đạo mát mẻ, chuyên canh cà phê, hồ tiêu.' },
    { code: 'dnb', name: 'Đông Nam Bộ', tone: 'var(--r-dnb)', desc: null },
    { code: 'dbscl', name: 'Đồng bằng sông Cửu Long', tone: 'var(--r-dbscl)', desc: 'Vùng trọng điểm lương thực, cây ăn quả và thủy sản với mạng lưới sông ngòi chằng chịt.' }
  ];

  const SEED_DATA = {
    profile: {
      id: 1,
      name: 'Vũ Đức Lợi',
      mssv: '2551271177',
      email: 'vuducloi@geoatlas.edu.vn',
      role: 'student',
      className: '12A3'
    },
    regions: [
      { id: 1, name: 'Tây Nguyên', code: 'tay-nguyen', desc: 'Cao nguyên xếp tầng đất đỏ bazan, khí hậu cận xích đạo mát mẻ, chuyên canh cà phê, hồ tiêu.' },
      { id: 2, name: 'Đồng bằng sông Hồng', code: 'dbsh', desc: 'Đồng bằng châu thổ màu mỡ, thâm canh lúa nước, mật độ dân số cao nhất cả nước.' },
      { id: 3, name: 'Đồng bằng sông Cửu Long', code: 'dbscl', desc: 'Vùng trọng điểm lương thực, cây ăn quả và thủy sản với mạng lưới sông ngòi chằng chịt.' }
    ],
    places: [
      { id: 1, regionId: 1, regionCode: 'tay-nguyen', name: 'Đà Lạt', lat: '11.94°N', lng: '108.44°E', climate: 'Ôn hòa quanh năm (~18°C)', terrain: 'Cao nguyên Lâm Viên (~1500m)', economy: 'Hoa, rau ôn đới, du lịch sinh thái', photo: '../assets/images/regions/nui-lua-co-dai-o-tay-nguyen.jpg', photoAlt: 'Địa hình cao nguyên Tây Nguyên', lessonTitle: 'Bài 1: Tự nhiên & Thế mạnh cây công nghiệp Tây Nguyên' },
      { id: 2, regionId: 1, regionCode: 'tay-nguyen', name: 'Buôn Ma Thuột', lat: '12.66°N', lng: '108.03°E', climate: 'Hai mùa mưa khô rõ rệt', terrain: 'Cao nguyên Đắk Lắk đất bazan', economy: 'Thủ phủ cà phê Việt Nam', photo: '../assets/images/regions/cay-ca-phe-trong-tren-dat-do-bazan.jpg', photoAlt: 'Cây cà phê trồng trên đất đỏ bazan ở Tây Nguyên', lessonTitle: 'Bài 1: Tự nhiên & Thế mạnh cây công nghiệp Tây Nguyên' },
      { id: 3, regionId: 2, regionCode: 'dbsh', name: 'Hà Nội', lat: '21.02°N', lng: '105.85°E', climate: 'Nhiệt đới ẩm gió mùa có mùa đông lạnh', terrain: 'Đồng bằng phù sa sông Hồng', economy: 'Trung tâm kinh tế, dịch vụ, công nghiệp', photo: '../assets/images/regions/dong-bang-bac-bo-1536x102420250313101227.jpg', photoAlt: 'Quang cảnh đồng bằng sông Hồng', lessonTitle: 'Bài 2: Chuyển dịch cơ cấu kinh tế Đồng bằng sông Hồng' },
      { id: 4, regionId: 2, regionCode: 'dbsh', name: 'Hải Phòng', lat: '20.84°N', lng: '106.68°E', climate: 'Ven biển nhiệt đới ẩm', terrain: 'Đồng bằng duyên hải', economy: 'Cảng biển quốc tế, công nghiệp chế biến', photo: '../assets/images/regions/xahadongthanhphohaiphong.jpg', photoAlt: 'Cảnh quan vùng đồng bằng duyên hải Hải Phòng', lessonTitle: 'Bài 2: Chuyển dịch cơ cấu kinh tế Đồng bằng sông Hồng' },
      { id: 5, regionId: 3, regionCode: 'dbscl', name: 'Cần Thơ', lat: '10.04°N', lng: '105.74°E', climate: 'Cận xích đạo nóng ẩm', terrain: 'Đồng bằng sông Hậu phù sa', economy: 'Lúa gạo, thủy sản, trung tâm ĐBSCL', photo: '../assets/images/regions/canh-dong-lua-tom-1780029866771703231720.webp', photoAlt: 'Mô hình cánh đồng lúa tôm ở đồng bằng sông Cửu Long', lessonTitle: 'Bài 3: Sử dụng hợp lý tự nhiên Đồng bằng sông Cửu Long' }
    ],
    mapLayers: [
      { id: 1, code: 'climate', name: 'Khí hậu', color: '#f59e0b', summary: 'Phân hóa theo độ cao (Tây Nguyên) và mùa đông lạnh (ĐBSH).' },
      { id: 2, code: 'terrain', name: 'Địa hình', color: '#65a30d', summary: 'Cao nguyên bazan xếp tầng vs đồng bằng châu thổ phù sa.' },
      { id: 3, code: 'population', name: 'Dân cư', color: '#e11d48', summary: 'Mật độ dân số cao ở ĐBSH, thưa hơn ở vùng núi và Tây Nguyên.' },
      { id: 4, code: 'economy', name: 'Kinh tế', color: '#2563eb', summary: 'Cây công nghiệp lâu năm, lúa gạo và công nghiệp cảng biển.' }
    ],
    lessons: [
      { id: 1, regionCode: 'tay-nguyen', title: 'Bài 1: Tự nhiên & Thế mạnh cây công nghiệp Tây Nguyên', summary: 'Cao nguyên xếp tầng đất đỏ bazan, khí hậu cận xích đạo mát mẻ, chuyên canh cà phê, hồ tiêu.', places: ['Đà Lạt', 'Buôn Ma Thuột'], completed: true },
      { id: 2, regionCode: 'dbsh', title: 'Bài 2: Chuyển dịch cơ cấu kinh tế Đồng bằng sông Hồng', summary: 'Đồng bằng châu thổ màu mỡ, thâm canh lúa nước, mật độ dân số cao nhất cả nước, trung tâm kinh tế và cảng biển.', places: ['Hà Nội', 'Hải Phòng'], completed: true },
      { id: 3, regionCode: 'dbscl', title: 'Bài 3: Sử dụng hợp lý tự nhiên Đồng bằng sông Cửu Long', summary: 'Vùng trọng điểm lương thực, cây ăn quả và thủy sản với mạng lưới sông ngòi chằng chịt.', places: ['Cần Thơ'], completed: false }
    ],
    quizQuestions: [
      {
        id: 1,
        regionId: 1,
        regionCode: 'tay-nguyen',
        question: 'Loại đất nào chiếm diện tích lớn nhất ở Tây Nguyên, rất thuận lợi trồng cà phê và hồ tiêu?',
        diagramLabel: 'Lược đồ Tây Nguyên — Vùng cao nguyên miền Trung',
        options: ['Đất phù sa ngọt', 'Đất đỏ bazan', 'Đất mặn ven biển', 'Đất cát pha'],
        correctIndex: 1,
        explanation: 'Tây Nguyên có các cao nguyên xếp tầng phủ đất đỏ bazan màu mỡ, tầng phong hóa sâu, giàu dinh dưỡng.'
      },
      {
        id: 2,
        regionId: 2,
        regionCode: 'dbsh',
        question: 'Điểm khác biệt nổi bật nhất về khí hậu của Đồng bằng sông Hồng so với ĐBSCL là gì?',
        diagramLabel: 'Lược đồ Đồng bằng sông Hồng — Châu thổ Bắc Bộ',
        options: ['Có mùa đông lạnh', 'Nóng ẩm quanh năm', 'Không có mùa mưa', 'Khí hậu hoang mạc'],
        correctIndex: 0,
        explanation: 'Đồng bằng sông Hồng chịu ảnh hưởng trực tiếp của gió mùa Đông Bắc nên có một mùa đông lạnh rõ rệt.'
      },
      {
        id: 3,
        regionId: 3,
        regionCode: 'dbscl',
        question: 'Thế mạnh nông nghiệp hàng đầu của Đồng bằng sông Cửu Long là gì?',
        diagramLabel: 'Lược đồ Đồng bằng sông Cửu Long — Tây Nam Bộ',
        options: ['Cây công nghiệp ôn đới', 'Trồng lúa gạo và nuôi trồng thủy sản', 'Khai thác than đá', 'Chăn nuôi gia súc lớn'],
        correctIndex: 1,
        explanation: 'ĐBSCL là vùng trọng điểm sản xuất lương thực lớn nhất cả nước và dẫn đầu về thủy sản.'
      }
    ],
    assignments: [
      { id: 1, title: 'Phân tích thế mạnh cây công nghiệp Tây Nguyên', dueDate: '2026-12-28', status: 'Pending', score: null, feedback: '' },
      { id: 2, title: 'So sánh đặc điểm tự nhiên ĐBSH và ĐBSCL', dueDate: '2026-12-20', status: 'Completed', score: 9.0, feedback: 'Trình bày rõ ràng, liên hệ tốt giữa địa hình và khí hậu.' }
    ],
    submissions: [],
    notifications: [
      { id: 1, title: 'Thông báo từ giáo viên: Hạn nộp bài phân tích Tây Nguyên là 28/12/2026', date: '2026-12-28', read: false }
    ],
    quizResults: [],
    favorites: [],
    notes: [],
    users: SEED_USERS.slice(),
    registeredUsers: []
  };

  function hydrateStore(raw) {
    const base = JSON.parse(JSON.stringify(SEED_DATA));
    if (!raw || typeof raw !== 'object') return base;

    const merged = Object.assign({}, base, raw);
    if (!merged.profile || !merged.profile.name) merged.profile = base.profile;
    if (!Array.isArray(merged.favorites)) merged.favorites = [];
    if (!Array.isArray(merged.notes)) merged.notes = [];
    if (!Array.isArray(merged.submissions)) merged.submissions = [];
    if (!Array.isArray(merged.notifications) || merged.notifications.length === 0) merged.notifications = base.notifications;
    if (!Array.isArray(merged.lessons) || merged.lessons.length === 0) merged.lessons = base.lessons;
    if (!Array.isArray(merged.quizResults)) merged.quizResults = [];
    if (!Array.isArray(merged.registeredUsers)) merged.registeredUsers = [];
    if (!Array.isArray(merged.users) || merged.users.length === 0) {
      merged.users = JSON.parse(JSON.stringify(SEED_USERS));
    } else {
      // Ensure seed accounts exist if upgrading from older localStorage
      SEED_USERS.forEach(function (su) {
        const exists = merged.users.some(function (u) {
          return u.email && u.email.toLowerCase() === su.email.toLowerCase();
        });
        if (!exists) merged.users.push(Object.assign({}, su));
      });
    }

    // Ensure places always have regionCode & photo fields from seed when upgraded from v1
    if (Array.isArray(merged.places)) {
      const seedById = {};
      base.places.forEach(function (p) { seedById[p.id] = p; });
      merged.places = merged.places.map(function (p) {
        const s = seedById[p.id];
        if (!s) return p;
        return Object.assign({}, s, p, {
          regionCode: p.regionCode || s.regionCode,
          photo: p.photo || s.photo,
          photoAlt: p.photoAlt || s.photoAlt
        });
      });
    }
    return merged;
  }

  function getStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const hydrated = hydrateStore(JSON.parse(raw));
        return hydrated;
      }
    } catch (err) {
      console.error('Lỗi đọc localStorage:', err);
    }
    const fresh = hydrateStore(null);
    saveStore(fresh);
    return fresh;
  }

  function saveStore(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (err) {
      console.error('Lỗi ghi localStorage:', err);
    }
  }

  async function fetchWithTimeout(url, options, timeoutMs) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(function () { controller.abort(); }, timeoutMs || 800) : null;
    try {
      const opts = Object.assign({}, options || {});
      if (controller) opts.signal = controller.signal;
      return await fetch(url, opts);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  let mockApiOnline = null;

  async function trySyncFromMockApi(current) {
    try {
      const res = await fetchWithTimeout(API_BASE + '/regions', {}, 700);
      if (!res.ok) {
        mockApiOnline = false;
        return false;
      }
      mockApiOnline = true;
      const [regions, places, assignments, lessons, notifications] = await Promise.all([
        res.json(),
        fetchWithTimeout(API_BASE + '/places', {}, 700).then(function (r) { return r.ok ? r.json() : null; }),
        fetchWithTimeout(API_BASE + '/assignments', {}, 700).then(function (r) { return r.ok ? r.json() : null; }),
        fetchWithTimeout(API_BASE + '/lessons', {}, 700).then(function (r) { return r.ok ? r.json() : null; }),
        fetchWithTimeout(API_BASE + '/notifications', {}, 700).then(function (r) { return r.ok ? r.json() : null; })
      ]);
      if (Array.isArray(regions) && regions.length > 0) current.regions = regions;
      if (Array.isArray(places) && places.length > 0) current.places = places;
      if (Array.isArray(assignments) && assignments.length > 0) current.assignments = assignments;
      if (Array.isArray(lessons) && lessons.length > 0) current.lessons = lessons;
      if (Array.isArray(notifications) && notifications.length > 0) current.notifications = notifications;
      saveStore(hydrateStore(current));
      return true;
    } catch (e) {
      mockApiOnline = false;
      return false;
    }
  }

  async function syncToApi(resource, method, payload, id) {
    if (mockApiOnline === false) return false;
    try {
      const url = API_BASE + '/' + resource + (id !== undefined && id !== null ? '/' + id : '');
      const res = await fetchWithTimeout(url, {
        method: method || 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload ? JSON.stringify(payload) : undefined
      }, 900);
      mockApiOnline = res.ok;
      return res.ok;
    } catch (e) {
      mockApiOnline = false;
      return false;
    }
  }

  async function loadInitialData(simulateError) {
    if (simulateError) {
      throw new Error('Không thể kết nối Mock API (mô phỏng lỗi mạng).');
    }
    const current = getStore();
    const apiOk = await trySyncFromMockApi(current);
    if (apiOk) return getStore();

    try {
      const res = await fetch('../db.json');
      if (res.ok) {
        const json = await res.json();
        if (json && Array.isArray(json.regions) && json.regions.length > 0) {
          current.regions = json.regions;
          if (Array.isArray(json.places) && json.places.length > 0) current.places = json.places;
          if (Array.isArray(json.lessons) && json.lessons.length > 0) current.lessons = json.lessons;
          if (Array.isArray(json.notifications) && json.notifications.length > 0 && current.notifications.length === 0) {
            current.notifications = json.notifications;
          }
          saveStore(hydrateStore(current));
          return getStore();
        }
      }
    } catch (e) {
      // Fallback sang dữ liệu hạt giống trong localStorage
    }
    return current;
  }

  function getDefaultRedirect(role) {
    if (role === 'teacher') return 'teacher-dashboard.html';
    if (role === 'admin') return 'admin-dashboard.html';
    return 'student-dashboard.html';
  }

  function getAuthenticatedUser() {
    try {
      const raw = localStorage.getItem(CURRENT_USER_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.email) return parsed;
      }
    } catch (e) {}
    return null;
  }

  function getCurrentUser() {
    const authUser = getAuthenticatedUser();
    if (authUser) return authUser;
    const store = getStore();
    return store.profile || SEED_USERS[0];
  }

  function setCurrentUser(user) {
    if (!user) return;
    const safeUser = {
      id: user.id,
      name: user.name,
      mssv: user.mssv || '',
      email: user.email,
      role: user.role || 'student',
      className: user.className || '12A3',
      status: user.status || 'Active'
    };
    try {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safeUser));
    } catch (e) {}
    const store = getStore();
    store.profile = safeUser;
    saveStore(store);
  }

  async function loadUsers() {
    const store = getStore();
    try {
      const res = await fetchWithTimeout(API_BASE + '/users', {}, 700);
      if (res.ok) {
        const remote = await res.json();
        if (Array.isArray(remote) && remote.length > 0) {
          mockApiOnline = true;
          store.users = remote;
          saveStore(store);
          return remote;
        }
      }
    } catch (e) {}
    return store.users || SEED_USERS.slice();
  }

  async function login(email, password) {
    const normEmail = String(email || '').trim().toLowerCase();
    const pass = String(password || '');
    const users = await loadUsers();
    const found = users.find(function (u) {
      return u.email && u.email.toLowerCase() === normEmail;
    });

    if (!found) {
      return { ok: false, message: 'Không tìm thấy tài khoản với email này.' };
    }
    if ((found.password || '123456') !== pass) {
      return { ok: false, message: 'Mật khẩu không chính xác.' };
    }
    if (found.status === 'Locked') {
      return { ok: false, message: 'Tài khoản này đã bị quản trị viên khóa. Liên hệ Admin để mở khóa.' };
    }
    if (found.status === 'Pending') {
      return { ok: false, message: 'Tài khoản đang chờ quản trị viên phê duyệt.' };
    }

    setCurrentUser(found);
    return {
      ok: true,
      user: getCurrentUser(),
      redirectUrl: getDefaultRedirect(found.role)
    };
  }

  async function register(payload) {
    const normEmail = String(payload.email || '').trim().toLowerCase();
    const users = await loadUsers();
    const dup = users.some(function (u) {
      return u.email && u.email.toLowerCase() === normEmail;
    });
    if (dup) {
      return { ok: false, message: 'Email này đã được đăng ký. Vui lòng chuyển sang tab Đăng nhập.' };
    }

    const newUser = {
      id: Date.now(),
      name: String(payload.name || '').trim(),
      mssv: String(payload.mssv || '').trim() || ('HS' + String(Date.now()).slice(-6)),
      email: normEmail,
      password: String(payload.password || ''),
      role: payload.role || 'student',
      className: String(payload.className || '').trim() || '12A3',
      status: 'Active',
      createdAt: new Date().toISOString()
    };

    const store = getStore();
    store.users = store.users || [];
    store.users.push(newUser);
    store.registeredUsers = store.registeredUsers || [];
    store.registeredUsers.push({
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      className: newUser.className
    });
    saveStore(store);
    setCurrentUser(newUser);
    syncToApi('users', 'POST', newUser);

    return {
      ok: true,
      user: getCurrentUser(),
      redirectUrl: getDefaultRedirect(newUser.role)
    };
  }

  function logout(redirectUrl) {
    try {
      localStorage.removeItem(CURRENT_USER_KEY);
    } catch (e) {}
    if (redirectUrl !== false) {
      window.location.href = redirectUrl || 'register.html?tab=login';
    }
  }

  async function setUserStatus(userId, newStatus) {
    const store = getStore();
    const idx = (store.users || []).findIndex(function (u) { return String(u.id) === String(userId); });
    if (idx !== -1) {
      store.users[idx].status = newStatus;
      saveStore(store);
    }
    await syncToApi('users', 'PATCH', { status: newStatus }, userId);
    return true;
  }

  window.GeoStore = {
    getStore: getStore,
    saveStore: saveStore,
    loadInitialData: loadInitialData,
    syncToApi: syncToApi,
    getAllRegionsMeta: function () {
      return ALL_REGIONS_META.slice();
    },
    isMockApiOnline: function () {
      return mockApiOnline === true;
    }
  };

  window.GeoAuth = {
    getAuthenticatedUser: getAuthenticatedUser,
    getCurrentUser: getCurrentUser,
    setCurrentUser: setCurrentUser,
    loadUsers: loadUsers,
    login: login,
    register: register,
    logout: logout,
    setUserStatus: setUserStatus,
    getDefaultRedirect: getDefaultRedirect
  };
})();
