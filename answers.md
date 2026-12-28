# Bài 08 — Đổi giờ theo lô, dừng sau Task 2

## 1. Commit bản nhận được và lời giao theo lô

- **Commit bản nhận được (baseline):** `6e8476b` (`Initial commit: baseline ex08/app`)
- **Lời giao việc cho Agent:**

> Đọc `docs/plans/reschedule.md` và `AGENTS.md`.
> Lần này **chỉ làm Task 1 và Task 2**, **dừng lại sau Task 2**.
> **Chưa làm Task 3** (kiểm trùng giờ và lưu giờ mới) và **chưa làm Task 4** (nút "Đổi giờ" trên giao diện `MyBookingsView.jsx` và `styles.css`).
> Thực hiện đúng TDD cho từng task: viết test trước để thấy đỏ (fail), rồi mới viết code để xanh (pass).
> Không tự ý commit; khi xong Task 2 thì báo lại để tôi kiểm tra ở điểm dừng.

---

## 2. Kiểm tra bốn việc ở điểm dừng (sau Task 2)

| Việc cần làm | Kết quả thực tế | Đối chiếu kế hoạch & quy tắc |
|---|---|---|
| 1. Chạy `npm test` | `tests 21`, `pass 21`, `fail 0` (`booking-basics.test.js`: 9, `date.test.js`: 7, `reschedule.test.js`: 5). | Đạt. Toàn bộ test cũ và mới đều xanh. |
| 2. Xem `git status` & `git diff --stat`, so với mục "File sẽ sửa" | Modified: `server/index.js`, `src/date.js` (`53 insertions(+), 17 deletions(-)`). Untracked: `tests/date.test.js`, `tests/reschedule.test.js`. | Khớp 100% mục "File sẽ sửa" của Task 1 & Task 2 trong `docs/plans/reschedule.md`. Không đụng `src/MyBookingsView.jsx` hay `src/styles.css` (của Task 4). |
| 3. Đọc `git diff` đối chiếu quy tắc | - `src/date.js`: xuất `getCurrentLocalDateTime`, `isBookingNotStarted`, `isValidTimeRange` (chuẩn `HH:MM` 24h và `endTime > startTime`).<br>- `server/index.js`: dùng chung hàm từ `src/date.js` (không trùng lặp logic), thêm `PATCH /api/bookings/:id/reschedule` kiểm tra 404 (không thấy), 400 (giờ sai), 409 (lịch đã hủy hoặc đã bắt đầu, không đổi dữ liệu), hợp lệ trả 501. | Đúng cả 3 quy tắc nghiệp vụ và ranh giới dừng sau Task 2. |
| 4. Commit điểm dừng | Đã commit `0ee9690` (`feat: complete task 1 and task 2 for reschedule (breakpoint)`). | Đạt. |

---

## 3. Biên bản điểm dừng (sau Task 2)

### Đã có
1. Hai hàm kiểm tra dùng chung trong `src/date.js`:
   - `isBookingNotStarted(booking, current)` và `getCurrentLocalDateTime(now)` (dùng chung cho cả `cancel` và `reschedule` trong `server/index.js`).
   - `isValidTimeRange(startTime, endTime)` kiểm tra định dạng `HH:MM` (`00:00`–`23:59`) và `endTime > startTime` (dùng chung cho `POST /api/bookings` và `PATCH /api/bookings/:id/reschedule`).
2. Bộ unit test `tests/date.test.js` (7 test cases) kiểm tra ngày tương lai, ngày quá khứ, cùng ngày trước/đúng/sau giờ bắt đầu, giờ hợp lệ và giờ sai định dạng.
3. Endpoint `PATCH /api/bookings/:id/reschedule` phần kiểm tra đầu vào:
   - Trả `404` nếu không tìm thấy `id`.
   - Trả `400` nếu `startTime`/`endTime` sai định dạng `HH:MM` hoặc `endTime <= startTime`.
   - Trả `409` nếu lịch không ở trạng thái `booked` (đã hủy) hoặc đã bắt đầu (`!isBookingNotStarted`), giữ nguyên dữ liệu trong DB.
   - Trả `501` nếu mọi điều kiện đầu vào đều hợp lệ.
4. Bộ integration test `tests/reschedule.test.js` (5 test cases) phủ các trường hợp 404, 400, 409 (đã hủy & đã bắt đầu), 501.

### Chưa có
1. **Task 3 — Kiểm trùng lịch và lưu giờ mới:**
   - Chưa kiểm tra chồng lịch `booked` khác trong cùng phòng, cùng ngày (và loại trừ chính lịch đang đổi).
   - Chưa cập nhật `start_time`, `end_time` trong bảng `bookings` và trả `200` khi hợp lệ.
2. **Task 4 — Giao diện người dùng:**
   - Chưa có nút `"Đổi giờ"` trên màn hình `"Lịch của tôi"` (`src/MyBookingsView.jsx`, `src/styles.css`).
   - Chưa có hộp thoại nhập giờ mới và hiển thị thông báo lỗi từ máy chủ.

---

## 4. Tự kiểm một điều "chưa có"

- **Lệnh gọi API đổi giờ với dữ liệu hợp lệ:**
  Chạy `PATCH /api/bookings/:id/reschedule` với payload hợp lệ `{"startTime":"11:00","endTime":"12:00"}` cho một lịch đang `"Đã đặt"` ở tương lai (`2099-08-01`):
  ```powershell
  node -e "import('./tests/support/app-server.js').then(async ({startTestServer}) => { const app = await startTestServer(); try { await app.book({date: '2099-08-01', title: 'Kiểm API đổi giờ'}); const b = (await app.listBookings()).find(x => x.title === 'Kiểm API đổi giờ'); const res = await app.api('/api/bookings/' + b.id + '/reschedule', 'PATCH', {startTime: '11:00', endTime: '12:00'}); console.log('Booking ID:', b.id); console.log('Status:', res.status); console.log('Body:', JSON.stringify(res.body)); } finally { await app.stop(); } })"
  ```
- **Máy chủ trả về:**
  - **HTTP Status:** `501`
  - **Response Body:** `{"error":"Chức năng đổi giờ chưa hoàn thành"}`
  - Kết quả khớp đúng thiết kế điểm dừng sau Task 2 (Task 3 chưa triển khai).
