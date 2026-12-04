# Đăng PDF lên thư viện MathSolver

PDF được lưu trong GitHub Releases của `Ein05/MathSolver`. Trang **Tài liệu** tự đọc release có tag **`tai-lieu`** và hiển thị PDF ngay trong ứng dụng.

## Lần đầu đăng tài liệu

1. Đăng nhập tài khoản GitHub có quyền ghi vào repo.
2. Mở <https://github.com/Ein05/MathSolver/releases>. Nếu đã có release **Tài liệu MathSolver**, chọn **Edit**. Nếu chưa có, chọn **Draft a new release**.
3. Với release mới: tạo tag `tai-lieu`, chọn nhánh `main`, đặt tên **Tài liệu MathSolver**.
4. Kéo các file PDF vào phần **Attach binaries by dropping them here or selecting them**.
5. Chọn **Publish release** hoặc **Update release**. File trong draft chưa hiển thị trên web.
6. Mở mục **Tài liệu** trong MathSolver. Thư viện đồng bộ trong khoảng 1–5 phút; tải lại trang để lấy danh sách mới.

GitHub quản lý quyền đăng và sửa release; người dùng MathSolver chỉ có chức năng đọc và tải về. Không có khóa GitHub hay nút đăng tài liệu trong giao diện công khai.

## Đặt tên để phân loại theo môn

Tên tự do vẫn dùng được và sẽ thuộc **Tài liệu chung**. Có thể dùng tiền tố sau để tự phân loại:

| Tên file ví dụ | Môn học |
| --- | --- |
| `linear-algebra__giao-trinh.pdf` | Đại số tuyến tính |
| `probability__bai-tap.pdf` | Xác suất thống kê |
| `optimization__de-cuong.pdf` | Tối ưu hóa |
| `calculus__giai-tich.pdf` | Giải tích |

Nhãn **Label** của release asset, nếu được đặt, sẽ là tên hiển thị. Nếu không có nhãn, ứng dụng lấy tên file, bỏ phần mở rộng, tiền tố môn học và đổi dấu gạch thành khoảng trắng. Hỗ trợ tên file tiếng Việt.

Để sửa hoặc gỡ tài liệu, chỉnh các file trong cùng release. Không cần sửa mã nguồn hay deploy lại chỉ để thêm PDF. Kho kiến thức Markdown phục vụ RAG vẫn được quản lý riêng trong `public/knowledge/`; đăng PDF vào thư viện không tự đưa nội dung PDF vào RAG.

## Cách trình đọc hoạt động

- Worker chỉ đọc PDF đã xuất bản trong release `tai-lieu` của repo đã định sẵn.
- `/api/documents` trả danh sách tài liệu và phân loại. Catalog được giữ trong bộ nhớ Worker tối đa 5 phút, hoặc 1 phút nếu chưa có tài liệu.
- Worker ưu tiên GitHub REST API. Khi gặp giới hạn truy cập 403/429, Worker tuân theo thời gian chờ và lấy danh sách từ phần file công khai của cùng release. Cách dự phòng này phụ thuộc cấu trúc HTML của GitHub; dung lượng hiển thị có thể được làm tròn. Không cần tạo GitHub token.
- `/api/documents/<document-id>/file` truyền trực tiếp dữ liệu PDF từ GitHub; hỗ trợ range, HEAD và ETag. ID được tạo ổn định từ đường dẫn tải, dùng chung cho cả hai nguồn danh sách. Luồng này không tải cả PDF vào bộ nhớ Worker và không nhận URL tùy ý từ người dùng.
- PDF.js `6.5.438` tải khi mở PDF, phục vụ đọc tại chỗ, chuyển trang, thu phóng và chọn văn bản. Các file PDF được giữ trên GitHub Releases, thư viện PDF.js tải từ jsDelivr.
- Khi dịch vụ nguồn hoặc trình đọc bị gián đoạn, giao diện có thao tác thử lại và liên kết tải bản gốc.

Giới hạn GitHub hiện tại: mỗi release asset dưới 2 GiB. Xem <https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases>. Với PDF lớn, thời gian tải và khả năng mở còn phụ thuộc kết nối và bộ nhớ thiết bị đọc.
