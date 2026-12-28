/* ==========================================================================
   GeoAtlas — Kho dữ liệu Quản trị viên (AdminStore) — Đạt (SV3)
   Cơ chế 2 tầng: ưu tiên Mock API (http://localhost:3000), fallback localStorage
   ========================================================================== */

(function () {
  'use strict';

  const ADMIN_STORAGE_KEY = 'geoatlas_admin_store_v2';
  const API_BASE = 'http://localhost:3000';
  let apiStatus = { checked: false, online: false };

  const DEFAULT_USERS = [
    { id: 1, name: 'Vũ Thành Đạt', email: 'admin@geoatlas.edu.vn', role: 'admin', className: 'Ban quản trị', status: 'Active', createdAt: '2026-09-01' },
    { id: 2, name: 'Trần Minh Quyền', email: 'quyen.gv@geoatlas.edu.vn', role: 'teacher', className: 'Tổ Địa lý', status: 'Active', createdAt: '2026-09-03' },
    { id: 3, name: 'Lê Hoàng Lan', email: 'lan.gv@geoatlas.edu.vn', role: 'teacher', className: 'Tổ Địa lý', status: 'Pending', createdAt: '2026-12-18' },
    { id: 4, name: 'Vũ Đức Lợi', email: 'loi.12a3@geoatlas.edu.vn', role: 'student', className: '12A3', status: 'Active', createdAt: '2026-09-05' },
    { id: 5, name: 'Ngô Thị Minh Anh', email: 'anh.12a3@geoatlas.edu.vn', role: 'student', className: '12A3', status: 'Active', createdAt: '2026-09-06' },
    { id: 6, name: 'Đỗ Quốc Bảo', email: 'bao.12a1@geoatlas.edu.vn', role: 'student', className: '12A1', status: 'Active', createdAt: '2026-09-10' },
    { id: 7, name: 'Vũ Ngọc Hân', email: 'han.11b2@geoatlas.edu.vn', role: 'student', className: '11B2', status: 'Pending', createdAt: '2026-12-20' },
    { id: 8, name: 'Bùi Đức Thắng', email: 'thang.12a1@geoatlas.edu.vn', role: 'student', className: '12A1', status: 'Locked', createdAt: '2026-09-12' }
  ];

  const DEFAULT_MODERATION = [
    {
      id: 1,
      type: 'lesson',
      title: 'Bài 4: Thế mạnh kinh tế biển Duyên hải Nam Trung Bộ',
      regionName: 'Duyên hải Nam Trung Bộ',
      author: 'Trần Minh Quyền (GV)',
      summary: 'Phân tích cảng nước sâu, nghề cá và du lịch biển đảo gắn với bản đồ vùng.',
      status: 'Pending',
      rejectReason: '',
      updatedAt: '2026-12-27'
    },
    {
      id: 2,
      type: 'quiz',
      title: 'Câu hỏi: Gió mùa Tây Nam và mưa tiểu mãn ở Tây Nguyên',
      regionName: 'Tây Nguyên',
      author: 'Lê Hoàng Lan (GV)',
      summary: 'Câu hỏi trắc nghiệm 4 lựa chọn kèm giải thích cơ chế phơn và mùa mưa.',
      status: 'Pending',
      rejectReason: '',
      updatedAt: '2026-12-26'
    },
    {
      id: 3,
      type: 'region',
      title: 'Vùng Đông Nam Bộ — Trung tâm công nghiệp & dịch vụ',
      regionName: 'Đông Nam Bộ',
      author: 'Trần Minh Quyền (GV)',
      summary: 'Cập nhật ranh giới hành chính mới và các khu công nghiệp trọng điểm.',
      status: 'Approved',
      rejectReason: '',
      updatedAt: '2026-12-22'
    },
    {
      id: 4,
      type: 'lesson',
      title: 'Bài 1: Tự nhiên & Thế mạnh cây công nghiệp Tây Nguyên',
      regionName: 'Tây Nguyên',
      author: 'Trần Minh Quyền (GV)',
      summary: 'Nội dung địa hình cao nguyên xếp tầng, đất đỏ bazan và cây công nghiệp lâu năm.',
      status: 'Approved',
      rejectReason: '',
      updatedAt: '2026-12-18'
    },
    {
      id: 5,
      type: 'quiz',
      title: 'Câu hỏi: Số lượng tỉnh thành vùng ĐBSCL (số liệu cũ)',
      regionName: 'Đồng bằng sông Cửu Long',
      author: 'Lê Hoàng Lan (GV)',
      summary: 'Câu hỏi dùng bảng số liệu cũ trước khi gộp tỉnh/thành năm 2025.',
      status: 'Rejected',
      rejectReason: 'Cần cập nhật số liệu hành chính năm 2025–2026 trước khi công khai.',
      updatedAt: '2026-12-20'
    }
  ];

  const DEFAULT_NOTIFICATIONS = [
    { id: 1, title: 'Có 2 tài khoản mới đang chờ Quản trị viên phê duyệt', date: '2026-12-28', read: false },
    { id: 2, title: 'Giáo viên gửi 2 học liệu mới vào hàng đợi kiểm duyệt', date: '2026-12-27', read: false },
    { id: 3, title: 'Đã đồng bộ danh mục 7 vùng địa lí Việt Nam', date: '2026-12-22', read: true }
  ];

  const DEFAULT_CONFIG = {
    siteName: 'GeoAtlas — Bản đồ Địa lý THPT',
    academicYear: '2026–2027',
    allowSelfRegister: true,
    requireTeacherApproval: false,
    maxUploadMb: 10,
    maintenanceMode: false
  };

  const DEFAULT_LOGS = [
    { id: 1, time: '2026-12-28 14:20', actor: 'Vũ Thành Đạt (Admin)', action: 'Cập nhật cấu hình lớp bản đồ Khí hậu', target: 'mapLayers / climate', level: 'info' },
    { id: 2, time: '2026-12-27 11:05', actor: 'Trần Minh Quyền (GV)', action: 'Gửi bài học mới chờ kiểm duyệt công khai', target: 'Bài 4: Kinh tế biển', level: 'warning' },
    { id: 3, time: '2026-12-26 19:40', actor: 'Vũ Ngọc Hân', action: 'Đăng ký tài khoản mới chờ duyệt', target: 'han.11b2@geoatlas.edu.vn', level: 'warning' },
    { id: 4, time: '2026-12-21 09:15', actor: 'Vũ Thành Đạt (Admin)', action: 'Khóa tài khoản vi phạm quy chế', target: 'thang.12a1@geoatlas.edu.vn', level: 'danger' }
  ];

  function normalizeVi(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .trim();
  }

  function normalizeUser(u) {
    const rawRole = String(u.role || 'student').toLowerCase();
    const role = rawRole === 'admin' || rawRole === 'teacher' ? rawRole : 'student';
    let status = u.status || 'Active';
    if (status === 'Disabled') status = 'Locked';
    return {
      id: u.id,
      name: u.name || u.fullName || 'Người dùng',
      email: u.email || '',
      role: role,
      className: u.className || 'Chưa phân lớp',
      status: status,
      createdAt: u.createdAt || '2026-12-28'
    };
  }

  function getSharedGeoStore() {
    if (window.GeoStore && typeof window.GeoStore.getStore === 'function') {
      return window.GeoStore.getStore();
    }
    return {
      regions: [
        { id: 1, name: 'Tây Nguyên', code: 'tay-nguyen', desc: 'Cao nguyên xếp tầng đất đỏ bazan, khí hậu cận xích đạo mát mẻ, chuyên canh cà phê, hồ tiêu.' },
        { id: 2, name: 'Đồng bằng sông Hồng', code: 'dbsh', desc: 'Đồng bằng châu thổ màu mỡ, thâm canh lúa nước, mật độ dân số cao nhất cả nước.' },
        { id: 3, name: 'Đồng bằng sông Cửu Long', code: 'dbscl', desc: 'Vùng trọng điểm lương thực, cây ăn quả và thủy sản với mạng lưới sông ngòi chằng chịt.' }
      ],
      places: [],
      mapLayers: [
        { id: 1, code: 'climate', name: 'Khí hậu', color: '#f59e0b', summary: 'Phân hóa theo độ cao (Tây Nguyên) và mùa đông lạnh (ĐBSH).' },
        { id: 2, code: 'terrain', name: 'Địa hình', color: '#65a30d', summary: 'Cao nguyên bazan xếp tầng vs đồng bằng châu thổ phù sa.' },
        { id: 3, code: 'population', name: 'Dân cư', color: '#e11d48', summary: 'Mật độ dân số cao ở ĐBSH, thưa hơn ở vùng núi và Tây Nguyên.' },
        { id: 4, code: 'economy', name: 'Kinh tế', color: '#2563eb', summary: 'Cây công nghiệp lâu năm, lúa gạo và công nghiệp cảng biển.' }
      ],
      quizQuestions: [],
      assignments: [],
      quizResults: [],
      registeredUsers: []
    };
  }

  function buildSeed() {
    const geo = getSharedGeoStore();
    const users = DEFAULT_USERS.map(normalizeUser);
    const regUsers = Array.isArray(geo.registeredUsers) ? geo.registeredUsers : [];
    regUsers.forEach(function (u, idx) {
      if (u && u.email && !users.some(function (x) { return x.email === u.email; })) {
        users.push(normalizeUser({
          id: 100 + idx,
          name: u.name || u.fullName || 'Người dùng mới',
          email: u.email,
          role: u.role,
          className: u.className || 'Chưa phân lớp',
          status: 'Pending',
          createdAt: '2026-12-28'
        }));
      }
    });

    return {
      users: users,
      regions: (geo.regions || []).map(function (r) {
        return { id: r.id, name: r.name, code: r.code, desc: r.desc || '', status: r.status || 'Active' };
      }),
      mapLayers: (geo.mapLayers || []).map(function (l) {
        return { id: l.id, code: l.code, name: l.name, color: l.color || '#15803d', summary: l.summary || '', enabled: l.enabled !== false };
      }),
      moderationItems: JSON.parse(JSON.stringify(DEFAULT_MODERATION)),
      notifications: JSON.parse(JSON.stringify(DEFAULT_NOTIFICATIONS)),
      systemConfig: JSON.parse(JSON.stringify(DEFAULT_CONFIG)),
      activityLogs: JSON.parse(JSON.stringify(DEFAULT_LOGS))
    };
  }

  function getStore() {
    try {
      const raw = localStorage.getItem(ADMIN_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.users)) {
          parsed.users = parsed.users.map(normalizeUser);
          if (!Array.isArray(parsed.moderationItems)) parsed.moderationItems = JSON.parse(JSON.stringify(DEFAULT_MODERATION));
          if (!Array.isArray(parsed.notifications)) parsed.notifications = JSON.parse(JSON.stringify(DEFAULT_NOTIFICATIONS));
          return parsed;
        }
      }
    } catch (err) {
      console.error('Lỗi đọc admin store:', err);
    }
    const seed = buildSeed();
    saveStore(seed);
    return seed;
  }

  function saveStore(data) {
    try {
      localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(data));
      if (window.GeoStore && typeof window.GeoStore.getStore === 'function') {
        const geo = window.GeoStore.getStore();
        geo.regions = (data.regions || []).filter(function (r) { return r.status !== 'Archived'; });
        geo.mapLayers = (data.mapLayers || []).filter(function (l) { return l.enabled !== false; });
        window.GeoStore.saveStore(geo);
      }
    } catch (err) {
      console.error('Lỗi ghi admin store:', err);
    }
  }

  async function syncFromMockApi() {
    const store = getStore();
    if (window.GeoAuth && typeof window.GeoAuth.loadUsers === 'function') {
      try {
        const geoUsers = await window.GeoAuth.loadUsers();
        if (Array.isArray(geoUsers) && geoUsers.length > 0) {
          store.users = geoUsers.map(normalizeUser);
          saveStore(store);
          apiStatus = { checked: true, online: true };
          return { store: store, apiOnline: true };
        }
      } catch (e) {
        // Tiếp tục thử Mock API hoặc fallback localStorage
      }
    }
    try {
      const res = await fetch(API_BASE + '/users', { method: 'GET' });
      if (!res.ok) throw new Error('API ' + res.status);
      const remoteUsers = await res.json();
      apiStatus = { checked: true, online: true };
      if (Array.isArray(remoteUsers) && remoteUsers.length > 0) {
        store.users = remoteUsers.map(normalizeUser);
        saveStore(store);
      }
      const notifRes = await fetch(API_BASE + '/notifications');
      if (notifRes.ok) {
        const remoteNotifs = await notifRes.json();
        if (Array.isArray(remoteNotifs) && remoteNotifs.length > 0) {
          store.notifications = remoteNotifs;
          saveStore(store);
        }
      }
    } catch (e) {
      apiStatus = { checked: true, online: false };
    }
    return { store: store, apiOnline: apiStatus.online };
  }

  async function pushResource(resource, method, id, payload) {
    if (!apiStatus.online) return;
    try {
      const url = id ? API_BASE + '/' + resource + '/' + id : API_BASE + '/' + resource;
      await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: payload ? JSON.stringify(payload) : undefined
      });
    } catch (e) {
      // Fallback âm thầm về localStorage
    }
  }

  function formatNow() {
    const d = new Date();
    const pad = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) +
      ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function logActivity(actor, action, target, level) {
    const store = getStore();
    const nextId = store.activityLogs.reduce(function (m, l) { return Math.max(m, l.id || 0); }, 0) + 1;
    store.activityLogs.unshift({
      id: nextId,
      time: formatNow(),
      actor: actor || 'Quản trị viên',
      action: action,
      target: target || '—',
      level: level || 'info'
    });
    if (store.activityLogs.length > 30) {
      store.activityLogs = store.activityLogs.slice(0, 30);
    }
    saveStore(store);
    return store;
  }

  function resetStore() {
    localStorage.removeItem(ADMIN_STORAGE_KEY);
    return getStore();
  }

  function getContentStats() {
    const geo = getSharedGeoStore();
    const admin = getStore();
    return {
      regionsCount: admin.regions.filter(function (r) { return r.status !== 'Archived'; }).length,
      placesCount: (geo.places || []).length,
      layersCount: admin.mapLayers.filter(function (l) { return l.enabled !== false; }).length,
      quizzesCount: (geo.quizQuestions || []).length,
      assignmentsCount: (geo.assignments || []).length,
      pendingModerationCount: (admin.moderationItems || []).filter(function (m) { return m.status === 'Pending'; }).length
    };
  }

  window.AdminStore = {
    getStore: getStore,
    saveStore: saveStore,
    syncFromMockApi: syncFromMockApi,
    pushResource: pushResource,
    logActivity: logActivity,
    resetStore: resetStore,
    getContentStats: getContentStats,
    normalizeVi: normalizeVi,
    getApiStatus: function () { return apiStatus; }
  };
})();
