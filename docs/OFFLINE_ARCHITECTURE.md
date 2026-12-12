# Ngoại tuyến và riêng tư

Vite Plugin PWA tạo Workbox Service Worker ở /sw.js và manifest. Lần đầu cần kết nối tới máy chủ tĩnh. Trong Cài đặt, ứng dụng lấy danh sách required.json của bản build, đối chiếu các đường dẫn precache và kiểm tra trang đã được điều khiển. 93 đường dẫn gồm JS chính, worker, CSS, WOFF2, 78 ảnh, phông và biểu tượng. Workbox có thể ghi nhiều mục manifest trùng URL. Trạng thái dựa vào tên đường dẫn, chưa kiểm tra lại hash từng byte của cache. Ước lượng khoảng 11 MB. Có yêu cầu lưu bền vững tùy chọn.

IndexedDB arcana phiên bản 2 tạo sessions, sessionContexts, messages, dailyReadings, journalEntries, preferences, contentPacks, contentMetadata nếu thiếu. Ghi phiên theo giao dịch. Lịch sử không nằm trong Cache Storage. Bài ngày dùng khóa day-YYYY-MM-DD theo giờ máy và lưu khi chọn. Phiên riêng tư không ghi nhật ký, nhưng tùy chọn và dữ liệu công khai vẫn có thể lưu. Import kiểm tra schema và bỏ qua ID đã tồn tại. Xóa dữ liệu cá nhân giữ nguyên bộ nhớ đệm ứng dụng.

Không cam kết trình duyệt giữ dữ liệu vĩnh viễn. Không mã hóa IndexedDB. Bản sao JSON có thể chứa câu hỏi, ghi chú và câu trả lời. Ảnh xuất chỉ chứa lá, ngày và kiểu trải. CSP hạn chế kết nối về cùng nguồn. Không có analytics hoặc gửi nội dung ra ngoài. Cần kiểm thử nâng cấp thật giữa hai bản phát hành và trường hợp mất một phần cache.
