# Kiến trúc

- React điều phối trạng thái ở src/main.tsx. Luồng home → shuffle → over hoặc riffle → cut → gather → fan → flip → read. Rút thêm quay về fan với chính phần bài còn lại.
- src/deck.ts dùng crypto.getRandomValues và lấy mẫu loại bỏ để tránh thiên lệch modulo. Fisher–Yates xáo bản sao, cắt bằng xoay cụm. Trước khi chọn, mỗi ID nằm ở deck. Chọn chuyển nguyên đối tượng sang picked. Mảng revealed điều khiển hình học độc lập với thứ tự picked. Chiều đã được chọn trước. Schema xác thực tổng và tập ID của phiên.
- src/Scene.tsx dùng Three.js trực tiếp, hình khối bo góc có cạnh, hai bề mặt PBR và hạt giấy thủ tục, dùng chung geometry. Đổi tiêu cự theo bước, dừng render khi tĩnh, nạp mặt trước khi lật, giải phóng tài nguyên khi unmount. Phông ảnh độc lập. Pointer events và nút tương đương cho bàn phím. Chế độ nhẹ dùng ảnh HTML.
- src/services.ts quản lý IndexedDB, âm thanh Web Audio và xuất Canvas PNG. src/worker.ts tách xử lý diễn giải khỏi React. Các quy tắc cũng chạy được ở Node. Không có backend ứng dụng.
- Trình duyệt chỉ cần thư mục dist. Thư mục nguồn và kiểm thử không cần đưa lên máy chủ công khai.
