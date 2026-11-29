# Online Classroom - MERN Stack

Dự án hệ thống lớp học trực tuyến sử dụng MERN (MongoDB, Express.js, React và Node.js). Hệ thống hỗ trợ sinh viên đăng ký khóa học, học viên theo dõi tiến độ và nộp bài tập; giảng viên quản lý khóa học, tài liệu, bài tập và chấm điểm; quản trị viên quản lý tài khoản, quyền truy cập và danh mục.

## Tính năng

### Sinh viên
- Đăng ký và đăng nhập tài khoản.
- Xem danh sách khóa học và chi tiết khóa học.
- Đăng ký khóa học và cập nhật tiến độ học tập.
- Nộp bài tập bằng văn bản hoặc tệp đính kèm.
- Xem điểm bài tập sau khi giảng viên chấm.

### Giảng viên
- Tạo, cập nhật và xóa khóa học.
- Quản lý tài liệu học tập.
- Tạo bài tập với hạn nộp.
- Xem học viên trong khóa học.
- Chấm điểm bài nộp của sinh viên.

### Quản trị viên
- Xem danh sách người dùng.
- Khóa hoặc mở khóa tài khoản.
- Quản lý danh mục khóa học.

## Công nghệ sử dụng

### Frontend
- React 19
- Vite
- React Router
- Axios

### Backend
- Node.js
- Express.js
- MongoDB và Mongoose
- JSON Web Token (JWT)
- bcryptjs
- Multer

## Cấu trúc thư mục

```text
online-classroom-mern/
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       └── services/
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── uploads/
└── README.md
```

## Yêu cầu hệ thống

- Node.js 18 trở lên
- npm
- MongoDB Community Server hoặc MongoDB Atlas

## Cài đặt

### 1. Clone dự án

```bash
git clone <repository-url>
cd online-classroom-mern
```

### 2. Cài đặt frontend

```bash
cd client
npm install
```

### 3. Cài đặt backend

```bash
cd ../server
npm install
```

## Cấu hình môi trường

Tạo file `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/online-classroom
MONGO_DB_NAME=online-classroom
JWT_SECRET=your_jwt_secret
ADMIN_BOOTSTRAP_KEY=your_admin_bootstrap_key
```

Tùy chọn, tạo file `client/.env` nếu frontend không kết nối tới `http://localhost:5000/api`:

```env
VITE_API_URL=http://localhost:5000/api
```

### Giải thích biến môi trường

| Biến | Bắt buộc | Mô tả |
|---|---:|---|
| `PORT` | Không | Cổng backend, mặc định là `5000` |
| `MONGO_URI` | Có | Chuỗi kết nối MongoDB |
| `MONGO_DB_NAME` | Không | Tên cơ sở dữ liệu MongoDB |
| `JWT_SECRET` | Có | Khóa ký và xác thực JWT |
| `ADMIN_BOOTSTRAP_KEY` | Khi đăng ký admin | Khóa dùng khi bootstrap tài khoản quản trị |
| `VITE_API_URL` | Không | URL gốc của API, mặc định là `http://localhost:5000/api` |

## Chạy ứng dụng

Mở hai terminal.

Terminal backend:

```bash
cd server
npm run dev
```

Terminal frontend:

```bash
cd client
npm run dev
```

Sau khi khởi động:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`
- API: `http://localhost:5000/api`

## Phân quyền

| Vai trò | Quyền chính |
|---|---|
| `student` | Xem khóa học, đăng ký, cập nhật tiến độ và nộp bài |
| `teacher` | Quản lý khóa học, tài liệu, bài tập, học viên và điểm |
| `admin` | Quản lý người dùng, danh mục và có toàn quyền quản trị |

API được bảo vệ bằng JWT. Token được gửi qua header:

```http
Authorization: Bearer <token>
```

## API chính

| Nhóm | Endpoint | Mô tả |
|---|---|---|
| Auth | `POST /api/auth/register` | Đăng ký tài khoản |
| Auth | `POST /api/auth/login` | Đăng nhập |
| Auth | `GET /api/auth/me` | Lấy thông tin người dùng hiện tại |
| Courses | `GET /api/courses` | Lấy danh sách khóa học |
| Courses | `GET /api/courses/:id` | Lấy chi tiết khóa học |
| Courses | `POST /api/courses` | Tạo khóa học |
| Courses | `PUT /api/courses/:id` | Cập nhật khóa học |
| Courses | `DELETE /api/courses/:id` | Xóa khóa học |
| Courses | `POST /api/courses/:id/materials` | Thêm tài liệu |
| Enrollments | `POST /api/enrollments` | Đăng ký khóa học |
| Enrollments | `PATCH /api/enrollments/course/:courseId/progress` | Cập nhật tiến độ |
| Assignments | `POST /api/assignments` | Tạo bài tập |
| Assignments | `GET /api/assignments/course/:courseId` | Lấy bài tập theo khóa học |
| Assignments | `POST /api/assignments/:id/submit` | Nộp bài tập |
| Assignments | `PATCH /api/assignments/submissions/:submissionId/grade` | Chấm bài |
| Admin | `GET /api/admin/users` | Lấy danh sách người dùng |
| Admin | `PATCH /api/admin/users/:userId/lock` | Khóa hoặc mở khóa người dùng |
| Admin | `GET /api/admin/categories` | Lấy danh mục |
| Admin | `POST /api/admin/categories` | Tạo danh mục |
| Admin | `DELETE /api/admin/categories/:categoryId` | Xóa danh mục |

## Upload tệp

Tệp bài nộp được lưu trong thư mục `server/uploads` và truy cập qua:

```text
http://localhost:5000/uploads/<ten-tep>
```

Định dạng được hỗ trợ:

- PDF
- PNG
- JPEG
- TXT
- DOC
- DOCX

Dung lượng tối đa cho mỗi tệp là 10 MB.

## Build và kiểm tra frontend

```bash
cd client
npm run lint
npm run build
npm run preview
```

## Gợi ý triển khai

- Triển khai backend trên Render, Railway hoặc VPS.
- Triển khai frontend trên Vercel hoặc Netlify.
- Sử dụng MongoDB Atlas thay vì MongoDB local.
- Cấu hình `VITE_API_URL` trỏ tới domain API công khai.
- Không đưa `.env` hoặc khóa JWT lên Git.
- Với lưu trữ tệp sản phẩm, nên thay thư mục local bằng dịch vụ object storage.

## Định hướng phát triển

- Đăng tải video và tài liệu học tập.
- Tạo trò chuyện/lớp thảo luận trực tuyến.
- Thêm thông báo qua email.
- Tạo thống kê tiến độ học tập.
- Viết test tự động cho frontend và backend.
