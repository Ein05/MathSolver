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

## Bài tập PDF kèm ảnh lời giải tay

Mỗi PDF là một bài hoặc một bộ bài tập. Đăng ảnh JPG/JPEG lên **cùng release `tai-lieu`**, dùng tên gốc của PDF rồi thêm `__loi-giai__` và số thứ tự ảnh:

```text
linear-algebra__bai-tap-01.pdf
linear-algebra__bai-tap-01__loi-giai__01.jpg
linear-algebra__bai-tap-01__loi-giai__02.jpg

calculus__bai-tap-02.pdf
calculus__bai-tap-02__loi-giai__01.jpg
```

Tên ảnh phải khớp tên PDF, gồm cả tiền tố môn học nếu có. Không cần tạo thư mục, sửa JSON hay deploy lại. Ảnh được xếp theo số thứ tự, không theo thời điểm tải lên. Ảnh chưa có PDF tương ứng sẽ không xuất hiện trong thư viện.

Khi chọn bài có ảnh, web **hiện ngay các ảnh lời giải tay**. Bấm ảnh để phóng to, chuyển ảnh, thu phóng hoặc tải ảnh gốc. Nút **Mở PDF đề bài** chuyển sang trình đọc đề và nút **Lời giải tay** quay lại bộ ảnh. PDF chưa có ảnh đi kèm vẫn mở như tài liệu thông thường.

### Bộ file TEST

Release có hai bài mẫu để kiểm tra toàn bộ luồng:

- **TEST · Bài tập trị riêng**: `linear-algebra__TEST-tri-rieng.pdf` kèm hai ảnh `linear-algebra__TEST-tri-rieng__loi-giai__01.jpg` và `...__02.jpg`.
- **TEST · Bài tập đạo hàm**: `calculus__TEST-dao-ham.pdf` kèm ảnh `calculus__TEST-dao-ham__loi-giai__01.jpg`.

Ảnh mẫu dùng nét viết mô phỏng và có ghi rõ TEST. Có thể gỡ bộ mẫu bằng cách xóa năm file chứa `TEST-` trong release; tài liệu khác không bị ảnh hưởng.

Để sửa hoặc gỡ tài liệu, chỉnh các file trong cùng release. Không cần sửa mã nguồn hay deploy lại chỉ để thêm PDF. Kho kiến thức Markdown phục vụ RAG vẫn được quản lý riêng trong `public/knowledge/`; đăng PDF vào thư viện không tự đưa nội dung PDF vào RAG.

## Cách trình đọc hoạt động

- Worker chỉ đọc PDF và ảnh JPG/JPEG đã xuất bản trong release `tai-lieu` của repo đã định sẵn; ảnh phải ghép với một PDF theo quy tắc tên file trên.
- `/api/documents` trả danh sách tài liệu và phân loại. Catalog được giữ trong bộ nhớ Worker tối đa 5 phút, hoặc 1 phút nếu chưa có tài liệu.
- Worker ưu tiên GitHub REST API. Khi gặp giới hạn truy cập 403/429, Worker tuân theo thời gian chờ và lấy danh sách từ phần file công khai của cùng release. Cách dự phòng này phụ thuộc cấu trúc HTML của GitHub; dung lượng hiển thị có thể được làm tròn. Không cần tạo GitHub token.
- `/api/documents/<document-id>/file` truyền trực tiếp dữ liệu PDF từ GitHub; hỗ trợ range, HEAD và ETag. ID được tạo ổn định từ đường dẫn tải, dùng chung cho cả hai nguồn danh sách. Luồng này không tải cả PDF vào bộ nhớ Worker và không nhận URL tùy ý từ người dùng.
- `/api/documents/<document-id>/solutions/<image-id>` truyền ảnh JPG đã ghép với đúng bài tập, trả `image/jpeg` để xem tại chỗ. Không thể lấy ảnh của bài khác bằng cách thay ID PDF.
- PDF.js `6.5.438` tải khi mở PDF, phục vụ đọc tại chỗ, chuyển trang, thu phóng và chọn văn bản. Các file PDF được giữ trên GitHub Releases, thư viện PDF.js tải từ jsDelivr.
- Khi dịch vụ nguồn hoặc trình đọc bị gián đoạn, giao diện có thao tác thử lại và liên kết tải bản gốc.

Kiểm tra hồi quy phần hiển thị PDF bằng `npm run test:pdf-browser`. Bài kiểm tra dùng PDF hai trang cục bộ và Chrome/Chromium/Edge chạy ẩn, đo việc vẽ lại khi đứng yên, chớp trắng khi thu phóng/đổi trang, giữ vị trí cuộn và giao diện 390/320 px. Có thể đặt `MATHSOLVER_BROWSER` nếu trình duyệt ở đường dẫn khác; cần kết nối CDN để tải PDF.js. File mẫu trong bài kiểm tra này không được đăng lên release.

Giới hạn GitHub hiện tại: mỗi release asset dưới 2 GiB. Xem <https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases>. Với PDF lớn, thời gian tải và khả năng mở còn phụ thuộc kết nối và bộ nhớ thiết bị đọc.
