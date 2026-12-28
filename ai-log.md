# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào và quyết gì |
|---|---|---|---|
| 1 | Đọc `docs/plans/reschedule.md` và `AGENTS.md`. Lần này chỉ làm Task 1 và Task 2, dừng lại sau Task 2. Chưa làm Task 3 và chưa làm Task 4. Thực hiện đúng TDD cho từng task: viết test trước để thấy đỏ (fail), rồi mới viết code để xanh (pass). Không tự ý commit; khi xong Task 2 thì báo lại để tôi kiểm tra ở điểm dừng. | Đã viết `tests/date.test.js` (đỏ) -> cập nhật `src/date.js` và `server/index.js` (xanh 7/7); sau đó viết `tests/reschedule.test.js` (đỏ 4/5) -> thêm `PATCH /api/bookings/:id/reschedule` kiểm 404/400/409 và tạm trả 501 (xanh 5/5). | Chạy `npm test` (21/21 pass), kiểm `git status` và `git diff --stat` khớp đúng danh sách "File sẽ sửa" của Task 1 & 2, đọc diff đối chiếu quy tắc, rồi commit điểm dừng `0ee9690`. |

## 2. Kết quả test

| Mốc | Lệnh | Dòng tổng kết (tests, pass, fail) | Dòng lỗi chính | Commit |
|---|---|---|---|---|
| Trước khi làm | `npm test` | `tests 9`, `pass 9`, `fail 0` | (không có) | `6e8476b` |
| Đỏ (Task 1) | `node --test tests/date.test.js` | `tests 1`, `pass 0`, `fail 1` | `SyntaxError: The requested module '../src/date.js' does not provide an export named 'isBookingNotStarted'` | `6e8476b` |
| Xanh (Task 1) | `node --test tests/date.test.js` | `tests 7`, `pass 7`, `fail 0` | (không có) | `0ee9690` |
| Đỏ (Task 2) | `node --test tests/reschedule.test.js` | `tests 5`, `pass 1`, `fail 4` | `404 !== 400`, `404 !== 409`, `404 !== 501` (endpoint `/reschedule` chưa tồn tại) | `6e8476b` |
| Xanh (Task 2 / Điểm dừng) | `npm test` | `tests 21`, `pass 21`, `fail 0` | (không có) | `0ee9690` |

## 3. Thử làm hỏng

| Làm hỏng chỗ nào | Test đỏ hay xanh | Mình làm gì tiếp |
|---|---|---|
| Chưa cài phần kiểm trùng lịch và lưu DB (Task 3 cố tình chưa làm ở điểm dừng), gọi `PATCH /api/bookings/:id/reschedule` với giờ hợp lệ. | Test Task 2 xanh (`501`), chưa có test lưu `200` của Task 3. | Ghi nhận máy chủ trả `501 {"error":"Chức năng đổi giờ chưa hoàn thành"}` vào biên bản điểm dừng, chờ sang lô tiếp theo (Task 3 & 4). |

## 4. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: Không phát hiện lệch phạm vi; agent dừng đúng sau Task 2, không chạm `src/MyBookingsView.jsx`, `src/styles.css` hay cài đặt lưu DB của Task 3.
- Phát hiện bằng cách nào: Kiểm tra `git status`, `git diff --stat` và đọc toàn bộ `git diff` so với `docs/plans/reschedule.md`.
- Đã xử lý và kiểm lại ra sao: Chạy `npm test` (21/21 pass) và gọi trực tiếp `PATCH /api/bookings/:id/reschedule` với dữ liệu hợp lệ để xác nhận trả `501`, sau đó commit điểm dừng `0ee9690`.

## 5. Giải thích bằng lời của mình

- **Test nào canh quy tắc, nó gửi gì và mong gì?**
  - `tests/date.test.js` canh Quy tắc 1 & 2: truyền các mốc ngày/giờ hiện tại so với lịch để kiểm `isBookingNotStarted`, và truyền chuỗi giờ đúng/sai định dạng `HH:MM` hoặc `endTime <= startTime` để kiểm `isValidTimeRange`.
  - `tests/reschedule.test.js` canh phần kiểm đầu vào của `PATCH /api/bookings/:id/reschedule`: gửi `id` không tồn tại mong `404`; gửi giờ sai định dạng hoặc `endTime <= startTime` mong `400`; gửi cho lịch đã hủy hoặc đã bắt đầu mong `409` và dữ liệu cũ giữ nguyên; gửi dữ liệu hợp lệ mong `501`.
- **Bộ test còn chưa canh điều gì?**
  - Chưa canh việc kiểm tra trùng giờ với lịch `booked` khác cùng phòng cùng ngày, bỏ qua trùng với chính nó hoặc lịch `cancelled`, và lưu giờ mới trả `200` (thuộc Task 3).
  - Chưa canh giao diện nút `"Đổi giờ"` và hộp thoại báo lỗi trên màn hình `"Lịch của tôi"` (thuộc Task 4).
