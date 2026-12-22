/* ==========================================================================
   GeoAtlas — Dữ liệu Địa lý THPT cho phần Khách & Học sinh (Lợi - SV1)
   Đọc từ ../db.json hoặc khởi tạo vào localStorage để lưu bền vững khi F5
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'geoatlas_sv1_store_v1';

  const SEED_DATA = {
    regions: [
      { id: 1, name: 'Tây Nguyên', code: 'tay-nguyen', desc: 'Cao nguyên xếp tầng đất đỏ bazan, khí hậu cận xích đạo mát mẻ, chuyên canh cà phê, hồ tiêu.' },
      { id: 2, name: 'Đồng bằng sông Hồng', code: 'dbsh', desc: 'Đồng bằng châu thổ màu mỡ, thâm canh lúa nước, mật độ dân số cao nhất cả nước.' },
      { id: 3, name: 'Đồng bằng sông Cửu Long', code: 'dbscl', desc: 'Vùng trọng điểm lương thực, cây ăn quả và thủy sản với mạng lưới sông ngòi chằng chịt.' }
    ],
    places: [
      { id: 1, regionId: 1, name: 'Đà Lạt', x: 250, y: 215, lat: '11.94°N', lng: '108.44°E', climate: 'Ôn hòa quanh năm (~18°C)', terrain: 'Cao nguyên Lâm Viên (~1500m)', economy: 'Hoa, rau ôn đới, du lịch sinh thái', lessonTitle: 'Bài 1: Tự nhiên & Thế mạnh cây công nghiệp Tây Nguyên' },
      { id: 2, regionId: 1, name: 'Buôn Ma Thuột', x: 235, y: 155, lat: '12.66°N', lng: '108.03°E', climate: 'Hai mùa mưa khô rõ rệt', terrain: 'Cao nguyên Đắk Lắk đất bazan', economy: 'Thủ phủ cà phê Việt Nam', lessonTitle: 'Bài 1: Tự nhiên & Thế mạnh cây công nghiệp Tây Nguyên' },
      { id: 3, regionId: 2, name: 'Hà Nội', x: 185, y: 55, lat: '21.02°N', lng: '105.85°E', climate: 'Nhiệt đới ẩm gió mùa có mùa đông lạnh', terrain: 'Đồng bằng phù sa sông Hồng', economy: 'Trung tâm kinh tế, dịch vụ, công nghiệp', lessonTitle: 'Bài 2: Chuyển dịch cơ cấu kinh tế Đồng bằng sông Hồng' },
      { id: 4, regionId: 2, name: 'Hải Phòng', x: 235, y: 65, lat: '20.84°N', lng: '106.68°E', climate: 'Ven biển nhiệt đới ẩm', terrain: 'Đồng bằng duyên hải', economy: 'Cảng biển quốc tế, công nghiệp chế biến', lessonTitle: 'Bài 2: Chuyển dịch cơ cấu kinh tế Đồng bằng sông Hồng' },
      { id: 5, regionId: 3, name: 'Cần Thơ', x: 155, y: 285, lat: '10.04°N', lng: '105.74°E', climate: 'Cận xích đạo nóng ẩm', terrain: 'Đồng bằng sông Hậu phù sa', economy: 'Lúa gạo, thủy sản, trung tâm ĐBSCL', lessonTitle: 'Bài 3: Sử dụng hợp lý tự nhiên Đồng bằng sông Cửu Long' }
    ],
    mapLayers: [
      { id: 1, code: 'climate', name: 'Khí hậu', color: '#f59e0b', summary: 'Phân hóa theo độ cao (Tây Nguyên) và mùa đông lạnh (ĐBSH).' },
      { id: 2, code: 'terrain', name: 'Địa hình', color: '#65a30d', summary: 'Cao nguyên bazan xếp tầng vs đồng bằng châu thổ phù sa.' },
      { id: 3, code: 'population', name: 'Dân cư', color: '#e11d48', summary: 'Mật độ dân số cao ở ĐBSH, thưa hơn ở vùng núi và Tây Nguyên.' },
      { id: 4, code: 'economy', name: 'Kinh tế', color: '#2563eb', summary: 'Cây công nghiệp lâu năm, lúa gạo và công nghiệp cảng biển.' }
    ],
    quizQuestions: [
      {
        id: 1,
        regionId: 1,
        question: 'Loại đất nào chiếm diện tích lớn nhất ở Tây Nguyên, rất thuận lợi trồng cà phê và hồ tiêu?',
        diagramLabel: 'Lược đồ Tây Nguyên — Cao nguyên đất đỏ bazan',
        options: ['Đất phù sa ngọt', 'Đất đỏ bazan', 'Đất mặn ven biển', 'Đất cát pha'],
        correctIndex: 1,
        explanation: 'Tây Nguyên có các cao nguyên xếp tầng phủ đất đỏ bazan màu mỡ, tầng phong hóa sâu, giàu dinh dưỡng.'
      },
      {
        id: 2,
        regionId: 2,
        question: 'Điểm khác biệt nổi bật nhất về khí hậu của Đồng bằng sông Hồng so với ĐBSCL là gì?',
        diagramLabel: 'Lược đồ Đồng bằng sông Hồng — Ảnh hưởng gió mùa Đông Bắc',
        options: ['Có mùa đông lạnh', 'Nóng ẩm quanh năm', 'Không có mùa mưa', 'Khí hậu hoang mạc'],
        correctIndex: 0,
        explanation: 'Đồng bằng sông Hồng chịu ảnh hưởng trực tiếp của gió mùa Đông Bắc nên có một mùa đông lạnh rõ rệt.'
      },
      {
        id: 3,
        regionId: 3,
        question: 'Thế mạnh nông nghiệp hàng đầu của Đồng bằng sông Cửu Long là gì?',
        diagramLabel: 'Lược đồ ĐBSCL — Hệ thống sông Tiền, sông Hậu',
        options: ['Cây công nghiệp ôn đới', 'Trồng lúa gạo và nuôi trồng thủy sản', 'Khai thác than đá', 'Chăn nuôi gia súc lớn'],
        correctIndex: 1,
        explanation: 'ĐBSCL là vùng trọng điểm sản xuất lương thực lớn nhất cả nước và dẫn đầu về thủy sản.'
      }
    ],
    assignments: [
      { id: 1, title: 'Phân tích thế mạnh cây công nghiệp Tây Nguyên', dueDate: '2026-12-28', status: 'Pending', score: null, feedback: '' },
      { id: 2, title: 'So sánh đặc điểm tự nhiên ĐBSH và ĐBSCL', dueDate: '2026-12-20', status: 'Completed', score: 9.0, feedback: 'Trình bày rõ ràng, liên hệ tốt giữa địa hình và khí hậu.' }
    ],
    quizResults: [],
    notes: [],
    registeredUsers: []
  };

  function getStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch (err) {
      console.error('Lỗi đọc localStorage:', err);
    }
    saveStore(SEED_DATA);
    return JSON.parse(JSON.stringify(SEED_DATA));
  }

  function saveStore(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (err) {
      console.error('Lỗi ghi localStorage:', err);
    }
  }

  async function loadInitialData(simulateError) {
    if (simulateError) {
      throw new Error('Không thể kết nối Mock API (mô phỏng lỗi mạng).');
    }
    try {
      const res = await fetch('../db.json');
      if (res.ok) {
        const json = await res.json();
        if (json && Array.isArray(json.regions) && json.regions.length > 0) {
          const current = getStore();
          current.regions = json.regions;
          if (Array.isArray(json.places) && json.places.length > 0) current.places = json.places;
          saveStore(current);
          return current;
        }
      }
    } catch (e) {
      // Fallback sang dữ liệu hạt giống trong localStorage
    }
    return getStore();
  }

  window.GeoStore = {
    getStore: getStore,
    saveStore: saveStore,
    loadInitialData: loadInitialData
  };
})();
