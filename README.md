# Hà Tùng Xe Hợp Đồng

Ứng dụng tra giá và đặt xe riêng cho Phan Rang, sân bay Cam Ranh và các tỉnh lân cận.

- [Trang chủ](https://hatungxehopdong.com/) và [bảng giá](https://hatungxehopdong.com/bang-gia) là nguồn nội dung hiện hành cho hệ sinh thái Hà Tùng, có sẵn HTML và dữ liệu có cấu trúc ngay khi tải.
- `fares.json` lưu từng chiều riêng theo thứ tự điểm đón, điểm trả, giá tham khảo 5 chỗ, giá tham khảo 7 chỗ bằng VND. Danh mục cập nhật từ 12/12/2026 gồm 74 tuyến và 148 mức giá. API tính lại giá từ danh mục; không khôi phục mốc 85/170 cũ. Khứ hồi và tuyến ngoài danh mục cần điều hành báo giá.
- `/quan-tri` quản lý đơn, phân xe, tài xế, doanh thu và cấu hình VietQR. Kích hoạt một lần qua mã riêng, sau đó đăng nhập bằng mật khẩu. Mã kích hoạt, mật khẩu, tài khoản ngân hàng và dữ liệu khách không thuộc mã nguồn.
- Tra cứu qua mã chuyến và điện thoại hoặc mã thiết bị. Trang quản trị và API không lưu trong bộ nhớ đệm ngoại tuyến. Khi dùng chung máy, chọn Quên lịch sử trên máy.
- Google Maps mở lộ trình giữa hai địa danh. Thông tin hẹn riêng nằm trong đơn của bộ phận điều xe.
- VietQR tạo tại trình duyệt sau khi chốt giá và bật tài khoản. Người quản lý kiểm tra sao kê trước khi đánh dấu đã thu. Mã thử chỉ dùng để xem thông tin, không chuyển tiền.

## Kiểm thử và triển khai

Dùng Node.js 22.13+ hoặc 24. Cài bằng `npm ci`, chạy `npm test` rồi `npm run build`. Bộ thử dùng SQLite bộ nhớ và dịch vụ Telegram giả lập. Đầu ra `dist/worker.mjs` đóng gói tài nguyên, giao diện và API thành một Worker.

Cơ sở dữ liệu Cloudflare D1 mới cần áp dụng `schema.sql` một lần. Để khởi tạo quản trị, chỉ lưu SHA-256 dạng hex của một mã ngẫu nhiên đủ dài vào hàng `setup` trong bảng `config`. Mã chỉ cấp riêng cho chủ sở hữu. Không ghi mã vào nhật ký, tệp triển khai hoặc kho Git.

Với Cloudflare Workers Builds, chọn nhánh main, đặt lệnh build `npm run build` và lệnh deploy `npm run deploy`. Biến môi trường triển khai gồm `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN` và `D1_DATABASE_ID`. Chỉ cung cấp bí mật cho nhánh triển khai tin cậy. Lệnh deploy không thay đổi DNS hay tạo lại dữ liệu. Đặt `SITE_ORIGIN` khi đổi địa chỉ công khai và kiểm tra lại canonical, sitemap và tệp robots.

## Vận hành

Theo dõi các đơn chờ xác nhận trong trang quản trị kể cả khi Telegram chậm. Mỗi yêu cầu dùng một UUID. Kiểm tra mã trên kênh nhận trước khi thử lại. Đơn thử có cờ riêng để loại khỏi doanh thu. Không đưa dữ liệu hành khách vào URL hoặc công cụ đo lường.

Mã biểu tượng từ Lucide, kiểu chữ Plus Jakarta Sans và thư viện qrcode có thông tin giấy phép trong NOTICES.txt. Logo và hình ảnh nhận diện thuộc bộ tài sản của dự án Hà Tùng. Ảnh xe chỉ để minh họa.

## Thông báo Telegram

Đặt `TELEGRAM_BOT_TOKEN` và `TELEGRAM_CHAT_ID` dưới dạng Secrets của Worker, lưu chung một lần. Khi cả hai chưa có, Worker chuyển tiếp tới dịch vụ đặt xe Hà Tùng trên Pages. Nếu chỉ có một biến, hệ thống báo thiếu cấu hình. Khi gửi trực tiếp gặp sự cố, hệ thống giữ đơn để điều hành kiểm tra và không tự động chuyển kênh gây trùng. Không đưa giá trị bí mật vào mã nguồn.
