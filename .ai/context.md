# Manga Blog — Project Context

> Cập nhật lần cuối: 13/12/2026

## 1. Tổng quan sản phẩm

Manga Blog là hệ thống đọc truyện tranh gồm hai module:

### Module quản trị

- Quản lý danh sách đầu truyện.
- Quản lý nguồn truyện và cấu hình crawler.
- Crawl dữ liệu truyện theo từng đầu truyện.
- Cấu hình lịch crawl/cập nhật định kỳ.
- Quản lý bài viết bằng trình soạn thảo WYSIWYG.
- Gắn merchandise liên kết affiliate cho từng truyện.
- Gọi API các sàn thương mại điện tử để lấy link tiếp thị liên kết.
- Đăng nhập và phân quyền quản trị.
- Định nghĩa quyền truy cập theo từng màn hình.
- Gán quyền cho từng người dùng; tài khoản Super Admin có toàn quyền.

### Module client

- Cho phép người đọc truy cập và đọc truyện.
- Hỗ trợ đăng nhập để lưu lịch sử đọc.
- Mỗi truyện được phát triển như một website độc lập.
- Header, logo, màu sắc, tham số và layout có thể riêng cho từng truyện.
- Ví dụ: One Piece có thể có thương hiệu/header/layout riêng thay vì dùng chung giao diện nhiều truyện.

## 2. Tech stack dự kiến

### Administration

- Backend: Node.js
- Frontend: Vue.js
- Database: MongoDB
- Crawling: công cụ/crawler riêng cho từng nguồn
- Editor: WYSIWYG
- Affiliate: tích hợp API sàn thương mại điện tử
- Authentication: đăng nhập, vai trò và phân quyền

### Client

- Backend: Node.js
- Frontend: Vue.js
- Database: MongoDB

## 3. Trạng thái hiện tại

Hiện tại project đã có một giao diện frontend Vue cho màn hình Dashboard quản trị.

### Đã hoàn thành

- Khởi tạo project Vue 3 bằng Vite và TypeScript.
- Cấu hình Vue Router.
- Thiết kế layout admin với sidebar, topbar và trang dashboard.
- Tạo nút thu gọn/mở rộng sidebar.
- Tạo responsive cho desktop, tablet và mobile.
- Tạo dữ liệu giả cho thống kê, truyện cập nhật và crawl jobs.
- Cài đặt Lucide icons.
- Build production thành công.

### Chưa triển khai

- Backend Node.js.
- MongoDB.
- API đăng nhập và xác thực.
- Phân quyền người dùng.
- CRUD truyện, chương và nguồn truyện.
- Crawler thực tế.
- Scheduler/crawl định kỳ.
- WYSIWYG viết blog.
- Tích hợp affiliate thương mại điện tử.
- Trang client đọc truyện.
- Giao diện website độc lập cho từng truyện.
- Lịch sử đọc của người dùng.

## 4. Cấu trúc thư mục hiện tại

```text
manga_blog/
├── .ai/
│   └── context.md
├── src/
│   ├── assets/
│   ├── components/
│   ├── router/
│   │   └── index.ts
│   ├── views/
│   │   └── Dashboard.vue
│   ├── App.vue
│   ├── main.ts
│   └── style.css
├── dist/
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── tsconfig.tsbuildinfo
└── vite.config.ts
```

## 5. Các file chính

### `package.json`

Project frontend quản trị MangaFlow.

- Name: `manga-blog-admin`
- Version: `0.1.0`
- Vue: `3.5.13`
- Vue Router: `4.5.0`
- Lucide Vue Next: `0.468.0`
- Vite: `5.4.11`
- TypeScript: `5.7.2`
- Vue TSC: `2.2.0`

Scripts:

- `npm run dev`: chạy development server.
- `npm run build`: type-check và build production.
- `npm run preview`: chạy bản build production nội bộ.

### `vite.config.ts`

Cấu hình Vite và plugin Vue.

### `tsconfig.json`

Cấu hình TypeScript strict, ES2020, module resolution kiểu bundler và kiểm tra file `.ts`/`.vue`.

### `index.html`

- Ngôn ngữ HTML: tiếng Việt.
- Theme color: `#121212`.
- Title: `MangaFlow — Quản trị`.
- Mount ứng dụng tại `#app`.

### `src/main.ts`

- Tạo Vue app.
- Kết nối Vue Router.
- Import global stylesheet.
- Mount app vào `#app`.

### `src/App.vue`

Thành phần layout chính của trang admin.

Chứa:

- Sidebar dark nền tối.
- Logo MangaFlow.
- Menu quản lý nội dung.
- Menu thương mại.
- Menu hệ thống.
- Hồ sơ Super Admin.
- Topbar tìm kiếm.
- Thông báo.
- Nút đăng xuất.
- Nút thu gọn/mở rộng sidebar.
- Router outlet.

Menu hiện tại:

- Tổng quan
- Quản lý truyện
- Nguồn truyện
- Crawl & lịch cập nhật
- Bài viết
- Sản phẩm affiliate
- Người dùng
- Phân quyền
- Cài đặt

### `src/router/index.ts`

Route hiện tại:

- `/` redirect sang `/dashboard`.
- `/dashboard` render `Dashboard.vue`.

### `src/views/Dashboard.vue`

Dashboard quản trị hiện tại.

Dữ liệu hiển thị:

- Tổng đầu truyện: 128.
- Lượt đọc hôm nay: 24.8K.
- Người dùng: 3,842.
- Doanh thu affiliate: 18.4M.
- Danh sách truyện gần đây.
- Trạng thái nguồn và crawl jobs.
- Thông báo tình trạng hệ thống.

Hành động giao diện:

- Crawl thủ công.
- Thêm truyện.
- Xem tất cả truyện.
- Quản lý lịch cập nhật.
- Xem nhật ký hệ thống.

### `src/style.css`

Toàn bộ styling global của giao diện admin.

Điểm nổi bật:

- Font: DM Sans và Manrope.
- Bố cục sidebar 248px, thu gọn còn 82px.
- Topbar sticky.
- Nền dashboard xám nhạt `#f5f6f8`.
- Sidebar tối `#17181c`.
- Màu accent cam `#ff6250`.
- Card thống kê, bảng truyện và panel crawl jobs.
- Breakpoint 1100px, 760px và 520px.
- Ẩn sidebar và điều chỉnh bảng dữ liệu trên mobile.

## 6. Trạng thái dữ liệu

Toàn bộ dữ liệu đang là mock data trong Vue components:

- Không gọi API.
- Không lưu database.
- Không thực hiện crawl.
- Không đăng nhập thực.
- Không phân quyền thực.
- Không lưu lịch sử đọc.

## 7. Cách chạy project

### Cài dependencies

```powershell
npm install
```

### Chạy development server

```powershell
npm run dev
```

Hoặc:

```powershell
npm run dev -- --host 127.0.0.1
```

Mở:

```text
http://localhost:5173
```

Nếu cổng 5173 đang được sử dụng, Vite có thể chuyển sang 5174.

### Build production

```powershell
npm run build
```

Kết quả build hiện tại nằm trong thư mục `dist/`.

### Preview bản build

```powershell
npm run preview
```

## 8. Hướng phát triển tiếp theo

Thứ tự đề xuất:

1. Xây dựng backend Node.js/Express.
2. Kết nối MongoDB.
3. Xây dựng đăng nhập và phân quyền.
4. Tạo các màn hình CRUD cho truyện, chương và nguồn truyện.
5. Tạo engine crawler theo từng nguồn.
6. Thêm scheduler crawl/cập nhật định kỳ.
7. Tích hợp WYSIWYG cho bài viết.
8. Tích hợp affiliate và lưu link sản phẩm theo từng truyện.
9. Xây dựng module client đọc truyện.
10. Hỗ trợ trang/brand độc lập cho từng truyện.
11. Thêm lịch sử đọc và tài khoản người dùng client.

## 9. Quy ước phát triển

- Ưu tiên triển khai module admin trước module client.
- Tiếp tục dùng Vue 3 Composition API.
- Dùng TypeScript cho source mới.
- Tách layout và các màn hình thành components/views riêng.
- Dùng MongoDB làm nguồn dữ liệu chính.
- Màn hình chưa có API thì tiếp tục dùng mock data có kiểm soát.
- Màn hình quản trị cần responsive và hỗ trợ sidebar thu gọn.

## 10. MongoDB và Sign-in

Dự án đã bổ sung backend Express/Mongoose và xác thực cookie JWT.

### Cấu trúc backend

- `server/index.js`: khởi động API, kết nối MongoDB và middleware.
- `server/models/User.js`: model người dùng, hash mật khẩu bằng bcrypt.
- `server/routes/auth.js`: API login, logout và kiểm tra phiên.
- `server/middleware/auth.js`: middleware xác thực và phân quyền.
- `server/seedAdmin.js`: tạo tài khoản Super Admin mặc định.

### API xác thực

- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

Token được lưu trong HTTP-only cookie. Mật khẩu được hash bằng bcrypt và không trả về trong response.

### Cấu hình MongoDB Atlas

1. Sao chép `.env.example` thành `.env`.
2. Điền MongoDB Atlas URI vào `MONGODB_URI`.
3. Đặt `JWT_SECRET` là chuỗi ngẫu nhiên dài.
4. Cấu hình username/password database trong URI.
5. Thêm địa chỉ IP máy local vào Atlas Network Access.

Ví dụ giá trị:

```text
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/manga_blog
JWT_SECRET=chuoi-ngau-nhien-rat-dai
```

### Tạo tài khoản Super Admin

Điền `ADMIN_EMAIL` và `ADMIN_PASSWORD` trong `.env`, sau đó chạy:

```powershell
npm run seed:admin
```

Tài khoản mặc định nếu chưa đặt trong `.env`:

- Email: `admin@mangaflow.local`
- Password: `ChangeMe123!`

### Chạy frontend và backend

```powershell
npm run dev:full
```

Hoặc chạy riêng:

```powershell
npm run dev:server
npm run dev
```

- Frontend: `http://localhost:5173`
- API: `http://127.0.0.1:3000`

### Trạng thái sign-in

- Đã có màn hình đăng nhập.
- Đã bảo vệ route `/dashboard` bằng `/api/auth/me`.
- Đã có nút đăng xuất.
- Chưa chạy được API cho đến khi điền URI Atlas thật và cấu hình Network Access.

## 11. Trang Quản lý truyện

Đã triển khai màn hình quản lý đầu truyện và API CRUD cơ bản.

### Giao diện

- Route: `/mangas`.
- Thống kê tổng truyện, truyện hoạt động, trạng thái crawl và trang hiện tại.
- Tìm kiếm theo tên truyện, tên gốc hoặc slug.
- Lọc theo tình trạng truyện và trạng thái crawl.
- Phân trang danh sách truyện.
- Modal thêm/sửa truyện.
- Menu thao tác chỉnh sửa, crawl lại và xóa truyện.
- Empty state, loading state và error state.
- Responsive cho desktop, tablet và mobile.

### Model Manga

File: `server/models/Manga.js`

Các trường chính:

- `title`, `alternativeTitle`, `slug`, `description`, `cover`, `author`.
- `genres`, `status`, `source`, `sourceUrl`.
- `crawlStatus`, `latestChapter`, `isActive`, `viewCount`, `lastCrawledAt`.
- Timestamps `createdAt`, `updatedAt`.

### API Manga

File: `server/routes/mangas.js`

- `GET /api/mangas`: tìm kiếm, lọc và phân trang.
- `POST /api/mangas`: tạo truyện.
- `GET /api/mangas/:id`: xem chi tiết truyện.
- `PUT /api/mangas/:id`: cập nhật truyện.
- `DELETE /api/mangas/:id`: xóa truyện.
- `POST /api/mangas/:id/crawl`: đánh dấu/gửi yêu cầu crawl lại.

Tất cả API manga yêu cầu đăng nhập. Nhóm `super_admin`, `admin` và `editor` được phép thay đổi dữ liệu; `viewer` chỉ được truy cập ở chế độ đọc.

### File đã thêm/sửa

- `src/views/MangaManagement.vue`: giao diện và tương tác quản lý truyện.
- `src/router/index.ts`: đăng ký route `/mangas`.
- `src/App.vue`: điều hướng sidebar đến `/dashboard` và `/mangas`.
- `src/style.css`: CSS thống kê, bảng, modal, filter và responsive.
- `server/models/Manga.js`: schema truyện MongoDB.
- `server/routes/mangas.js`: API CRUD và crawl truyện.
- `server/index.js`: đăng ký `/api/mangas`.

### Tình trạng kiểm tra

- `npm run build` đã chạy thành công.
- TypeScript và template Vue đã được kiểm tra qua `vue-tsc`.
- Vite production build đã chạy thành công.
- Runtime API cần MongoDB Atlas và các biến môi trường `.env` hợp lệ.

## 12. Việc tiếp theo

1. Thêm trang chi tiết truyện và danh sách chương.
2. Tách service API phía frontend thay vì gọi fetch trực tiếp trong view.
3. Bổ sung dữ liệu crawl job và lịch sử crawl thực tế.
4. Hoàn thiện CRUD nguồn truyện và chương truyện.
5. Thêm xác nhận modal thay cho `confirm()`/`window.confirm`.
6. Bổ sung toast notification và retry khi API lỗi.
7. Viết test cho API và luồng tạo/sửa/xóa truyện.