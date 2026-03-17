# BÁO CÁO BÀI TẬP LỚN MÔN LẬP TRÌNH BACKEND

# HỆ THỐNG QUẢN LÝ TÀI SẢN CNTT DOANH NGHIỆP

## (IT Asset Management System)

------------------------------------------------------------------------

## THÔNG TIN NHÓM

  STT   Họ và tên          MSSV         Nhiệm vụ
  ----- ------------------ ------------ ----------------------------------
  1     Lê Văn Hoàng Lân   1771020414   Thiết kế Backend, Authentication
  2     Vũ Văn Đạt         1771020142   Thiết kế Database, Testing

------------------------------------------------------------------------

# PHẦN I. GIỚI THIỆU ĐỀ TÀI

## 1.1 Bối cảnh

Trong các doanh nghiệp hiện đại, hệ thống CNTT đóng vai trò quan trọng
trong việc vận hành và quản lý dữ liệu. Các doanh nghiệp thường sở hữu
nhiều tài sản CNTT như:

-   Máy tính
-   Laptop
-   Server
-   Switch
-   Router
-   Phần mềm bản quyền

Việc quản lý các tài sản này bằng Excel hoặc sổ sách gây nhiều khó khăn
như:

-   thất lạc thiết bị
-   không theo dõi được người đang sử dụng
-   khó kiểm soát sửa chữa
-   khó thống kê

Do đó việc xây dựng hệ thống **IT Asset Management** là cần thiết.

------------------------------------------------------------------------

## 1.2 Mục tiêu hệ thống

Hệ thống được xây dựng nhằm:

-   Quản lý toàn bộ tài sản CNTT trong doanh nghiệp
-   Theo dõi việc cấp phát thiết bị
-   Theo dõi sửa chữa thiết bị
-   Tạo báo cáo thống kê tài sản

------------------------------------------------------------------------

## 1.3 Công nghệ sử dụng

  Thành phần        Công nghệ
  ----------------- --------------
  Backend           Node.js
  Framework         Express.js
  Database          MySQL
  ORM               Sequelize
  Authentication    JWT
  Upload            Multer
  QR Code           qrcode
  Testing           Postman
  Version Control   Git + Github

------------------------------------------------------------------------

# PHẦN II. PHÂN TÍCH HỆ THỐNG

## 2.1 Các loại người dùng

  Role       Mô tả
  ---------- ---------------------------
  Admin      quản trị toàn bộ hệ thống
  IT Staff   quản lý thiết bị
  Employee   sử dụng thiết bị

------------------------------------------------------------------------

## 2.2 Use Case chính

1.  Quản lý người dùng
2.  Quản lý phòng ban
3.  Quản lý nhân viên
4.  Quản lý tài sản
5.  Cấp phát tài sản
6.  Sửa chữa thiết bị
7.  Dashboard thống kê

------------------------------------------------------------------------

# PHẦN III. THIẾT KẾ CƠ SỞ DỮ LIỆU

## 3.1 Danh sách bảng

  Bảng                   Chức năng
  ---------------------- --------------------
  users                  tài khoản hệ thống
  departments            phòng ban
  employees              nhân viên
  asset_categories       loại tài sản
  assets                 thông tin tài sản
  asset_images           ảnh tài sản
  asset_assignments      lịch sử cấp phát
  maintenance_requests   sửa chữa
  asset_audit_logs       lịch sử thay đổi

------------------------------------------------------------------------

## 3.2 Sơ đồ ERD (gợi ý chèn hình)

Trong báo cáo nên thêm hình sơ đồ ERD gồm các bảng:

users departments employees assets asset_assignments
maintenance_requests

(Có thể vẽ bằng draw.io)

------------------------------------------------------------------------

## 3.3 SQL CREATE TABLE

``` sql
CREATE TABLE users (
 id INT AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(255),
 email VARCHAR(255),
 password VARCHAR(255),
 role VARCHAR(50),
 created_at TIMESTAMP
);
```

``` sql
CREATE TABLE departments (
 id INT AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(255)
);
```

``` sql
CREATE TABLE employees (
 id INT AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(255),
 email VARCHAR(255),
 phone VARCHAR(20),
 department_id INT,
 position VARCHAR(255),
 status VARCHAR(50)
);
```

``` sql
CREATE TABLE assets (
 id INT AUTO_INCREMENT PRIMARY KEY,
 asset_name VARCHAR(255),
 asset_code VARCHAR(100),
 category VARCHAR(100),
 serial_number VARCHAR(100),
 purchase_date DATE,
 purchase_cost DECIMAL(12,2),
 warranty_expiry DATE,
 status VARCHAR(50),
 location VARCHAR(255)
);
```

``` sql
CREATE TABLE asset_assignments (
 id INT AUTO_INCREMENT PRIMARY KEY,
 asset_id INT,
 employee_id INT,
 assigned_date DATE,
 return_date DATE,
 status VARCHAR(50)
);
```

------------------------------------------------------------------------

# PHẦN IV. THIẾT KẾ BACKEND

## 4.1 Cấu trúc project

    project
     ├ src
     │ ├ config
     │ ├ controllers
     │ ├ routes
     │ ├ models
     │ ├ services
     │ ├ middleware
     │ ├ utils
     │ ├ uploads
     │ └ app.js

------------------------------------------------------------------------

## 4.2 Giải thích

config: cấu hình database\
controllers: xử lý request\
routes: định nghĩa API\
models: model database\
services: business logic\
middleware: JWT auth\
utils: helper function

------------------------------------------------------------------------

# PHẦN V. API THIẾT KẾ

## 5.1 Auth API

  Method   Endpoint         Description
  -------- ---------------- -------------
  POST     /auth/register   đăng ký
  POST     /auth/login      đăng nhập

------------------------------------------------------------------------

## 5.2 Asset API

  Method   Endpoint
  -------- -------------
  GET      /assets
  POST     /assets
  PUT      /assets/:id
  DELETE   /assets/:id

------------------------------------------------------------------------

## 5.3 Assignment API

  Method   Endpoint
  -------- --------------
  POST     /assignments
  POST     /return
  GET      /history

------------------------------------------------------------------------

# PHẦN VI. TÍNH NĂNG NÂNG CAO

## 6.1 QR Code

Khi tạo tài sản hệ thống tự động sinh QR Code.

Ví dụ:

    /assets/123/qrcode

------------------------------------------------------------------------

## 6.2 Upload ảnh

API:

    POST /assets/:id/images

------------------------------------------------------------------------

## 6.3 Asset Depreciation

Công thức:

Depreciation = (Purchase Cost - Residual Value) / Useful Life

Ví dụ:

Laptop 20,000,000\
5 năm

Mỗi năm = 4,000,000

------------------------------------------------------------------------

## 6.4 Audit Log

Lưu lịch sử:

-   tạo asset
-   assign asset
-   update asset

------------------------------------------------------------------------

# PHẦN VII. DASHBOARD

Dashboard hiển thị:

-   tổng tài sản
-   tài sản đang sử dụng
-   tài sản hỏng
-   tài sản chưa cấp phát

------------------------------------------------------------------------

# PHẦN VIII. TESTING

Sử dụng Postman để test API.

Các bước test:

1.  login
2.  create asset
3.  assign asset
4.  upload image
5.  get dashboard

------------------------------------------------------------------------

# PHẦN IX. TRIỂN KHAI

## 9.1 Cài đặt

``` bash
npm init -y
npm install express mysql2 sequelize jsonwebtoken multer qrcode
```

------------------------------------------------------------------------

## 9.2 Chạy server

``` bash
node app.js
```

------------------------------------------------------------------------

# PHẦN X. KẾT LUẬN

Hệ thống IT Asset Management giúp doanh nghiệp:

-   quản lý tài sản hiệu quả
-   giảm thất thoát thiết bị
-   theo dõi lịch sử sử dụng

Hệ thống có thể mở rộng thêm:

-   frontend dashboard
-   mobile app
-   tích hợp barcode scanner

------------------------------------------------------------------------

# PHỤ LỤC

## Link Github

(https://github.com/HoangLan99/Nhom6_13_LapTrinhBackEnd.git)

