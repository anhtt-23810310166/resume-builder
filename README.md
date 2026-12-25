# ResumeBuilder · Trình tạo CV

[![NestJS](https://img.shields.io/badge/backend-NestJS%2011-E0234E?style=flat-square&logo=nestjs)](https://nestjs.com/)
[![Next.js](https://img.shields.io/badge/frontend-Next.js%2016-000000?style=flat-square&logo=nextdotjs)](https://nextjs.org/)
[![TypeORM](https://img.shields.io/badge/orm-TypeORM%200.3-2b3b4b?style=flat-square&logo=typeorm)](https://typeorm.io/)
[![PostgreSQL](https://img.shields.io/badge/database-PostgreSQL%2016-336791?style=flat-square&logo=postgresql)](https://www.postgresql.org/)
[![TypeScript](https://img.shields.io/badge/language-TypeScript%205-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Docker](https://img.shields.io/badge/deployment-Docker-2496ED?style=flat-square&logo=docker)](https://www.docker.com/)

### Dùng ngay trên máy

Chạy các lệnh sau từ thư mục gốc rồi mở [ResumeBuilder](http://localhost:3000). Chỉ cần chạy client để viết và xuất CV.

```sh
cd client
npm ci
npm run dev
```

- Lần đầu mở, bạn sẽ thấy thông tin minh họa và ảnh chân dung tạo bằng AI. Vào **Hồ sơ → Tạo CV mới** để bắt đầu từ trang trắng. Bản nháp từ phiên bản trước được đọc khi dùng cùng trình duyệt và địa chỉ web.
- Chọn **Nội dung** để sửa thông tin, thay ảnh và sắp xếp kinh nghiệm. Dùng Ctrl+Z để hoàn tác và Ctrl+Y để làm lại.
- Trong **Thiết kế**, chọn mẫu, màu, phông chữ, cỡ chữ và ngôn ngữ tiêu đề. Bạn tự viết nội dung bằng ngôn ngữ mong muốn.
- **Kiểm tra** rà 10 tiêu chí cơ bản. Bấm vào từng tiêu chí để tới phần cần chỉnh sửa.
- Chọn **Xuất PDF → Lưu dưới dạng PDF**, giữ khổ A4 và tắt đầu trang, chân trang của trình duyệt. Khung xem trước cuộn liên tục. Hộp thoại in hiển thị ngắt trang thực tế.
- Bản nháp tự lưu trong trình duyệt. Dùng **Hồ sơ → Tải JSON** trước khi xóa dữ liệu trình duyệt. Tệp chứa thông tin cá nhân và ảnh, hãy bảo quản riêng. Dùng **Nhập JSON** để mở bản sao trên máy khác.

---

## 🌟 Tính Năng Nổi Bật

### 🎨 Trải Nghiệm Người Dùng (Frontend)
- **Thiết kế trực quan**: Giao diện chỉnh sửa CV thời gian thực, dễ dàng nhập liệu thông tin cá nhân, học vấn, kinh nghiệm.
- **Đa dạng Template**: Hỗ trợ nhiều phong cách thiết kế chuyên nghiệp:
  - `ModernTemplate`: Phong cách hiện đại, tinh tế.
  - `ProfessionalTemplate`: Phù hợp cho các vị trí quản lý, senior.
  - `ClassicTemplate`: Thiết kế truyền thống, trang trọng.
  - `MinimalTemplate`: Tối giản, tập trung vào nội dung.
- **Xuất PDF** dùng trình in của trình duyệt để giữ văn bản và liên kết.
- **Responsive Design**: Hoạt động mượt mà trên cả máy tính và thiết bị di động.

### 🛡️ Hệ Thống Backend tùy chọn

Đặt `NEXT_PUBLIC_API_URL` trong `client/.env.local` trỏ tới máy chủ của bạn và khởi động lại client. **Hồ sơ → Lưu và mở trên máy chủ** chỉ gửi dữ liệu khi bấm lưu, cập nhật hoặc mở bằng mã. Bản backend này bỏ API liệt kê toàn bộ CV công khai. Người có mã hoặc UUID vẫn có thể xem, sửa và xóa hồ sơ. Chỉ dùng chế độ máy chủ cho dữ liệu thử nghiệm đến khi triển khai xác thực và phân quyền.
- **Kiến trúc Modular**: Xây dựng với NestJS giúp hệ thống dễ dàng mở rộng và bảo trì.
- **Quản lý dữ liệu**: Sử dụng TypeORM kết hợp PostgreSQL để lưu trữ thông tin CV an toàn và hiệu quả.
- **Swagger Documentation**: Tài liệu API tự động, giúp việc phát triển và tích hợp trở nên dễ dàng.
- **Validation**: Kiểm soát dữ liệu đầu vào nghiêm ngặt với `class-validator` và `class-transformer`.

---

## 🛠 Tech Stack

| Thành phần | Công nghệ sử dụng |
| :--- | :--- |
| **Backend Framework** | NestJS 11 |
| **Frontend Framework** | Next.js 16 (App Router) |
| **ORM** | TypeORM |
| **Database** | PostgreSQL |
| **PDF Export** | CSS @page + window.print |
| **Icons** | react-icons |
| **Deployment** | Docker, Docker Compose |
| **Documentation** | Swagger UI |

---

## 🏗️ Cấu Trúc Dự Án

```
resume-builder/
├── client/                 # Next.js Frontend
│   ├── src/
│   │   ├── app/            # App Router pages
│   │   ├── components/     # Reusable UI components
│   │   ├── templates/      # CV Templates (Modern, Professional...)
│   │   ├── constants/      # App constants
│   │   └── utils/          # Bản nháp, sao lưu và xử lý ảnh
├── server/                 # NestJS Backend
│   ├── src/
│   │   ├── resume/         # Module quản lý Resume (Controller, Service, Entity)
│   │   ├── app.module.ts   # Main module
│   │   └── main.ts         # Entry point & Swagger config
└── docker-compose.yml      # Docker configuration for Database
```

---

## 🚀 Hướng Dẫn Cài Đặt

### Chạy cả ba dịch vụ với Docker Compose

Dừng các tiến trình đang dùng cổng 3000 và 3002 trước khi chạy. Cấu hình Compose sử dụng PostgreSQL trong mạng nội bộ của Docker và không nạp tệp `server/.env`. Đặt `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME` ở thư mục gốc nếu cần tùy chỉnh.

```bash
# Tại thư mục gốc
docker compose up -d --build
```

### Hoặc chạy riêng backend bằng Node.js

Dùng PostgreSQL riêng và cấu hình `server/.env` theo `server/.env.example`. Dùng `DATABASE_URL` hoặc để trống biến này và đặt `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME`. Chỉ đặt `DB_SSL=false` cho PostgreSQL nội bộ không hỗ trợ TLS. Chọn cơ sở dữ liệu thử nghiệm vì ứng dụng có bật tự đồng bộ lược đồ.

```bash
cd server
npm ci
npm run start:dev
```
API mặc định chạy tại `http://localhost:3002/api`. Chạy giao diện theo hướng dẫn ở đầu trang.

---

## 📁 Lệnh CLI Hữu Ích

| Lệnh | Mô tả |
| :--- | :--- |
| `npm run build` | Build dự án cho production |
| `npm run lint` | Kiểm tra và sửa lỗi coding style |
| `npm run test` | Chạy unit tests (Backend) |
| `npm run start:prod` | Chạy ứng dụng trong môi trường production |

---

## 🔗 Liên Hệ & Hỗ Trợ

- **API Documentation** [http://localhost:3002/api/docs](http://localhost:3002/api/docs)
- **Demo Platform**: [https://resume-builder-z696.vercel.app](https://resume-builder-z696.vercel.app)

---
**Developed with ❤️ by Resume Builder Team**
