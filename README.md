# Real-time Chat & Video Call Platform

**Môn học:** Phát triển phần mềm Full-Stack  
**Giảng viên:** ThS.NCS. Vũ Đình Hồng  

## THÔNG TIN NHÓM

| STT | Họ và Tên | MSSV |
|:---:|---|---|
| 1 | **Dương Nguyễn Minh Hoàng** | 52300025 |
| 2 | **Bùi Duy Kha** | 52300032 |
| 3 | **Nguyễn Thanh Tú** | 52300076 |

Một nền tảng Chat & Gọi Video thời gian thực đáp ứng tiêu chuẩn **Level 4** của đồ án với thiết kế kiến trúc **High Performance & Scalability (Cân bằng tải & Xử lý bất đồng bộ)**, có khả năng mở rộng để đáp ứng hàng ngàn user kết nối cùng lúc.

---

## VIDEO DEMO DỰ ÁN
Mời thầy xem qua quá trình demo trực tiếp các tính năng của nhóm:
* **YouTube:** [https://youtu.be/ECgBV6sbhHM](https://youtu.be/ECgBV6sbhHM)
* **Google Drive (Dự phòng):** [https://drive.google.com/file/d/1CT4VyQ3w_UM5JmQsRvhqBeORvD2lAS9p/view?usp=sharing](https://drive.google.com/file/d/1CT4VyQ3w_UM5JmQsRvhqBeORvD2lAS9p/view?usp=sharing)

---

## CÔNG NGHỆ CHÍNH (TECH STACK)
* **Frontend:** React 18, Vite, TailwindCSS, Socket.io-client, Simple-peer (WebRTC).
* **Backend:** Node.js, Express, Mongoose (MongoDB).
* **Kiến trúc Server (Dockerized):**
  * **Nginx:** Load Balancer (Cân bằng tải chặn trước) điều phối traffic tới 2 Backend instances độc lập.
  * **Redis:** Caching dữ liệu tĩnh và làm Pub/Sub Adapter (đồng bộ hóa dữ liệu WebSocket realtime đa máy chủ).
  * **RabbitMQ:** Message Queue hỗ trợ xử lý việc ghi tin nhắn vào Database dưới dạng Background Worker (Không làm nghẹt luồng API chính).

---

## HƯỚNG DẪN KHỞI CHẠY
Dự án đã được đóng gói toàn bộ quy trình cấu trúc vào Docker. Thầy chỉ cần thực hiện đúng **1 lệnh duy nhất** theo chuẩn yêu cầu đồ án.

**Yêu cầu nền tảng:** Máy tính đã cài đặt và bật **Docker Desktop** (hoặc Docker Engine).  
*(Lưu ý: Không cần cài đặt NodeJS, không cần config Database, hệ thống sẽ tự động cấu hình toàn bộ).*

### Các bước chạy trên Terminal / CMD:
**Bước 1:** Giải nén mã nguồn, mở **Terminal** tại thư mục **Gốc** của dự án *(Thư mục có chứa file `docker-compose.yml`)*.

**Bước 2:** Cấu hình biến môi trường. Thầy mở thư mục `source/backend/`, copy file `.env.example` thành file `.env` và điền các thông số bảo mật của nhóm:

```
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>?appName=<app>
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

ACCESS_TOKEN_SECRET=your_access_token_secret_here
REFRESH_TOKEN_SECRET=your_refresh_token_secret_here

ACCESS_TOKEN_EXPIRE=15m
REFRESH_TOKEN_EXPIRE=7d
```

**Bước 3:** Quay lại Terminal ở thư mục gốc, copy và chạy lệnh duy nhất sau đây:
```bash
docker-compose up --build -d
```

**Bước 4: Khởi chạy**  
Ngay sau khi Terminal báo chạy xong, thầy mở trình duyệt và truy cập hệ thống qua cổng trung gian Nginx:
**Giao diện Ứng dụng:** [http://localhost:8080](http://localhost:8080)  
**Tài liệu API (Swagger UI):** [http://localhost:8080/api-docs](http://localhost:8080/api-docs)  

**Lưu ý:** Để tắt hoàn toàn cụm server này, thầy dùng lệnh: `docker-compose down`.

---

## TÀI KHOẢN ĐĂNG NHẬP MẪU
Hệ thống có cơ chế Seed dữ liệu tự động cho database hoàn toàn trống rỗng khi Docker khởi chạy. Thầy có thể copy thông tin sau để đăng nhập test hệ thống ngay lập tức:

### Tài khoản Quản trị hệ thống (Admin)
* **Email:** `admin@chatapp.com`
* **Mật khẩu:** `admin`
*(Tài khoản này dùng để vào trang Dashboard Quản trị, khóa mỏ/xóa user và xem biểu đồ hệ thống).*

### Tài khoản Người dùng test nhắn tin
Nhóm tạo sẵn 4 tài khoản để thầy có thể test tính năng Nhắn tin, Gọi video, Chặn bạn bè kết hợp dùng song song nhiều cửa sổ Ẩn danh (Incognito Web):
1. **Email:** `test1@gmail.com` | **Mật khẩu:** `123456`
2. **Email:** `test2@gmail.com` | **Mật khẩu:** `123456`
3. **Email:** `test3@gmail.com` | **Mật khẩu:** `123456`
4. **Email:** `test4@gmail.com` | **Mật khẩu:** `123456`

---