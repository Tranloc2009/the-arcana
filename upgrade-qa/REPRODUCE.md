# Chạy lại kiểm thử

Bắt đầu tại thư mục có package.json trong gói mã nguồn. Môi trường đã thử dùng Node 24, Playwright và Chromium headless trên Windows. Lệnh sau yêu cầu các gói npm và Chromium đã có hoặc có mạng để cài công cụ. Việc đọc bài khi ứng dụng đã được cache không phụ thuộc các dịch vụ đó.

```powershell
npm ci
npx playwright install chromium
npm run build
npm test
npx tsx tests/holdout.ts
npx tsx tests/deep.ts
npx tsx tests/corpus.ts
npx tsx tests/transfer.ts
npm run preview -- --port 4173 --strictPort
```

Khi đã có máy chủ tại cổng 4173, giữ nguyên máy chủ và bỏ qua lệnh cuối. Chạy phần dưới trong cửa sổ khác tại thư mục dự án. Nên dùng bản sao vì script ghi đè bằng chứng cùng tên. Mỗi nhóm có hồ sơ trình duyệt tách biệt, xóa dữ liệu và giả lập mất cache chỉ tác động lên hồ sơ thử.

```powershell
Set-Location upgrade-qa
node tests/run.cjs reload mobile matrix privacy pack regression desktop controls touch edge sound perf
node tests/index.cjs
node tests/review-smoke.cjs
```

Kiểm tra từng JSON có complete bằng true, xem problem, errors, fail và console. Mã thoát của trình chạy chung không đủ kết luận. Khi chạy lâu, không build giữa chừng vì worker cũ có thể biến mất. tests/baseline.cjs chỉ dành cho lúc phục vụ bản gốc. tests/review.cjs tạo lại phiếu chấm và khóa đáp án cùng lúc. Không chạy lại nếu đang chấm dở.

tests/deep.ts đọc ba tệp tại before/engine trích từ commit gốc. So sánh cố định bộ bài trong bộ thử, không đặt seed cho bộ bài thực. Các bài test PWA chờ cache đầy đủ trước khi cắt mạng, riêng mobile thử cả khởi động không có cache. Chrome DevTools Protocol ghi hiệu năng, khung hình, Web Audio và thao tác chạm. Các mốc thời gian ở JSON có thể ở UTC. Chỉ dùng kết quả của cùng một build để đối chiếu. Các tệp trước nâng cấp, log thử nghiệm trung gian và lỗi công cụ đã giữ riêng trong before.

Hồ sơ hiện tại ở upgrade-qa. Các báo cáo cũ trong docs và qa-report mô tả bản trước nâng cấp.

