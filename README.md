# MathSolver

Trợ giảng toán học theo các lĩnh vực dùng RAG: truy xuất đúng phần tài liệu Markdown trước, sau đó yêu cầu Workers AI giải thích dựa trên phần đã truy xuất.

## Kiến trúc

```text
Câu hỏi + lịch sử gần nhất → truy xuất Markdown → Workers AI → streaming lời giải + nguồn
```

- `public/knowledge/`: tài liệu nguồn theo từng môn học.
- `src/index.ts`: API, truy xuất và prompt gia sư.
- `public/`: giao diện tĩnh.
- `public/stream.js`: bộ đọc SSE dùng chung cho trình duyệt và Worker.
- `public/reader.js`: liên kết đến bài đọc và mục được trích dẫn trong ứng dụng.
- Tài liệu được tổ chức theo môn học, có thể đọc trực tiếp và dùng làm ngữ cảnh cho AI.
- Nguồn trong chat mở đúng bài đọc tại `/#subjects/<module>/<file>.md`; tải lại trang vẫn giữ bài đang đọc. URL `/knowledge/*.md` cũ tự chuyển vào bài đọc khi mở bằng trình duyệt, còn các yêu cầu tải nội dung vẫn nhận Markdown UTF-8.

## Hội thoại và phản hồi nhanh

- Câu hỏi, lời giải và nguồn nằm trong một khung chat; chỉ vùng tin nhắn cuộn, ô nhập luôn ở đáy.
- Trình duyệt gửi `Accept: text/event-stream` đến `POST /api/ask` để nhận các sự kiện `status`, `sources`, `delta`, `done` hoặc `error`. Client cũ vẫn nhận JSON khi không yêu cầu SSE.
- Sáu tin nhắn gần nhất được gửi làm ngữ cảnh. Lịch sử chỉ giữ trong bộ nhớ của trang; nút **Chat mới** xóa lịch sử và dừng phản hồi đang chạy.
- Worker chuẩn hóa tài liệu một lần, đọc ảnh song song với tải kho kiến thức và lưu tối đa 32 câu trả lời thành công trong bộ nhớ. Tệp đính kèm và hội thoại có lịch sử không dùng bộ đệm câu trả lời.
- Markdown và công thức được xử lý sau khi nhận đủ phản hồi; MathJax chỉ tải khi thực sự có công thức. Tốc độ sinh nội dung thực tế vẫn phụ thuộc Workers AI và mạng.

## Chạy local

```bash
npm install
npm run dev
```

Wrangler sẽ mô phỏng phần lớn Worker; lời gọi Workers AI cần đăng nhập Cloudflare bằng `npx wrangler login`.

## Deploy miễn phí lên Cloudflare

```bash
npx wrangler login
npm run deploy
```

Không cần API key trong mã nguồn. Binding `AI` và static assets đã được khai báo trong `wrangler.jsonc`. Gói Free có hạn mức Workers AI theo ngày; khi hết hạn mức, hệ thống trả thông báo an toàn thay vì tạo nội dung không có nguồn.

## Thêm tài liệu

1. Viết file Markdown theo các mục `##` trong thư mục lĩnh vực tương ứng ở `public/knowledge/`.
2. Thêm module, tên hiển thị và tên file vào mảng `documents` trong `src/index.ts`.
3. Thêm tài liệu vào module tương ứng trong `public/app.js` để xuất hiện ở thư viện.
4. Deploy lại. Mỗi mục `##` tự động trở thành một đoạn để truy xuất.
