==========================================================================
BÁO CÁO ĐỒ ÁN: REAL-TIME CHAT & VIDEO CALL PLATFORM
Môn học: Phát triển phần mềm Full-Stack
Giảng viên: ThS.NCS. Vũ Đình Hồng
==========================================================================

1. THÔNG TIN NHÓM
--------------------------------------------------------------------------
| STT | Họ và Tên                 | MSSV     |
| 1   | Dương Nguyễn Minh Hoàng   | 52300025 |
| 2   | Bùi Duy Kha               | 52300032 |
| 3   | Nguyễn Thanh Tú           | 52300076 |

2. VIDEO DEMO DỰ ÁN
--------------------------------------------------------------------------
Mời thầy xem qua quá trình demo trực tiếp các tính năng của nhóm:
* Link Youtube: https://youtu.be/ECgBV6sbhHM
* Link Google Drive (Dự phòng): https://drive.google.com/file/d/1CT4VyQ3w_UM5JmQsRvhqBeORvD2lAS9p/view?usp=sharing

3. CÔNG NGHỆ CHÍNH (TECH STACK)
--------------------------------------------------------------------------
* Frontend: React 18, Vite, TailwindCSS, Socket.io, Simple-peer (WebRTC).
* Backend: Node.js, Express, Mongoose (MongoDB).
* Kiến trúc Server (Dockerized): Nginx (Load Balancer), Redis (Pub/Sub & Cache), RabbitMQ (Message Queue).

4. HƯỚNG DẪN KHỞI CHẠY
--------------------------------------------------------------------------
Dự án đã được đóng gói cấu trúc vào Docker. Thầy chỉ cần thực hiện 1 lệnh duy nhất.
Yêu cầu: Máy tính đã bật Docker Desktop. Không cần cài NodeJS.

CÁC BƯỚC KHỞI CHẠY:
Bước 1: Giải nén mã nguồn. Mở Terminal (CMD / PowerShell) tại thư mục Gốc 
        của đồ án (Thư mục ngoài cùng có chứa file docker-compose.yml).

Bước 2: Cấu hình biến môi trường. Thầy vào thư mục "source/backend/", 
        copy file ".env.example" và đổi tên thành ".env".

        MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>?appName=<app>
        EMAIL_USER=your_email@gmail.com
        EMAIL_PASS=your_app_password

        ACCESS_TOKEN_SECRET=your_access_token_secret_here
        REFRESH_TOKEN_SECRET=your_refresh_token_secret_here

        ACCESS_TOKEN_EXPIRE=15m
        REFRESH_TOKEN_EXPIRE=7d

Bước 3: Quay lại Terminal ở thư mục gốc, chạy lệnh sau:
        docker-compose up --build -d

Bước 4: Ngay sau khi Terminal báo chạy xong, thầy mở trình duyệt truy cập:
        * Giao diện Ứng dụng: http://localhost:8080
        * Tài liệu API (Swagger): http://localhost:8080/api-docs

(Lưu ý: Để tắt toàn bộ server, thầy dùng lệnh: docker-compose down).

5. TÀI KHOẢN ĐĂNG NHẬP MẪU
--------------------------------------------------------------------------
Hệ thống có cơ chế Seed dữ liệu tự động. Thầy dùng các tài khoản sau để test:

[Tài khoản Quản trị hệ thống - Admin]
Dùng để vào trang Dashboard Quản trị, khóa/tạo user và xem biểu đồ hệ thống.
* Email: admin@chatapp.com
* Mật khẩu: admin

[Tài khoản Người dùng]
Nhóm tạo sẵn 4 tài khoản để thầy có thể test tính năng Nhắn tin, Gọi video song song:
1. Email: test1@gmail.com | Mật khẩu: 123456
2. Email: test2@gmail.com | Mật khẩu: 123456
3. Email: test3@gmail.com | Mật khẩu: 123456
4. Email: test4@gmail.com | Mật khẩu: 123456

==========================================================================
CẢM ƠN THẦY ĐÃ THEO DÕI DỰ ÁN CỦA CHÚNG EM!
==========================================================================
