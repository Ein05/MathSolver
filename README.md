# MathSolver

Trợ giảng toán học theo các lĩnh vực dùng RAG: truy xuất đúng phần tài liệu Markdown, gợi ý để người học tự làm và tăng mức hỗ trợ khi họ gặp khó.

## Kiến trúc

```text
Câu hỏi + lịch sử gần nhất → truy xuất Markdown → Workers AI → streaming gợi ý + nguồn → hướng dẫn thêm khi cần
```

- `public/knowledge/`: tài liệu nguồn theo từng môn học.
- `src/index.ts`: API, truy xuất và prompt gia sư.
- `public/`: giao diện tĩnh.
- `public/stream.js`: bộ đọc SSE dùng chung cho trình duyệt và Worker.
- `public/reader.js`: liên kết đến bài đọc và mục được trích dẫn trong ứng dụng.
- `public/documents.js`: trình đọc PDF trong trang **Tài liệu**; lấy file từ GitHub Releases qua `src/release-library.ts`.
- [Cách đăng tài liệu PDF](docs/document-library.md): tải PDF vào release `tai-lieu`; thư viện tự đồng bộ, người học đọc tại chỗ hoặc tải về.
- Tài liệu được tổ chức theo môn học, có thể đọc trực tiếp và dùng làm ngữ cảnh cho AI.
- Truy xuất theo từ khóa và cụm từ toán học, ưu tiên tên bài/mục và các cụm đặc trưng trong kho; chọn tối đa bốn đoạn làm ngữ cảnh cho mỗi phản hồi.
- Nguồn trong chat mở đúng bài đọc tại `/#subjects/<module>/<file>.md`; tải lại trang vẫn giữ bài đang đọc. URL `/knowledge/*.md` cũ tự chuyển vào bài đọc khi mở bằng trình duyệt, còn các yêu cầu tải nội dung vẫn nhận Markdown UTF-8.

## Hội thoại và phản hồi nhanh

- Mỗi bài mới bắt đầu bằng kiến thức cần dùng, một gợi ý nhỏ, mục tài liệu nên đọc và một câu hỏi để người học tự thử. Chưa đưa ngay lời giải đầy đủ, kể cả với đề bài từ ảnh hoặc tệp.
- Khi người học chưa hiểu, AI hướng dẫn cụ thể hơn ở bước đang mắc. Chỉ đưa lời giải đầy đủ khi đã hướng dẫn chính bài đó mà họ vẫn bế tắc hoặc đã thử nhưng không làm tiếp được. Bài mới bắt đầu lại từ gợi ý; số lượt chat tự nó không quyết định việc đưa đáp án. Mức hỗ trợ được model lựa chọn theo chỉ dẫn hệ thống và nội dung hội thoại.
- Khi AI không hoạt động, app vẫn chỉ tài liệu nên đọc và gợi ý cách tiếp cận, không chép nguyên đoạn tài liệu có thể chứa lời giải.
- Có thể viết `> Gợi ý bắt đầu: ...` trong một mục Markdown để chuẩn bị gợi ý ngắn đã biên soạn cho mục đó. Khi AI gián đoạn, app dùng gợi ý này và ghi rõ nguồn; hội thoại vẫn giữ đề bài để hỏi tiếp.
- Câu hỏi, hướng dẫn và nguồn nằm trong một khung chat; chỉ vùng tin nhắn cuộn, ô nhập luôn ở đáy.
- Trình duyệt gửi `Accept: text/event-stream` đến `POST /api/ask` để nhận các sự kiện `status`, `sources`, `delta`, `done` hoặc `error`. Client cũ vẫn nhận JSON khi không yêu cầu SSE.
- Sáu tin nhắn gần nhất được gửi làm ngữ cảnh. Lịch sử chỉ giữ trong bộ nhớ của trang; nút **Chat mới** xóa lịch sử và dừng phản hồi đang chạy.
- Nội dung đề bài đã đọc từ ảnh hoặc tệp được giữ trong lịch sử để người học có thể hỏi tiếp mà không cần tải lại tệp. Câu hỏi tiếp nối ngắn hoặc báo mắc kẹt dùng các câu hỏi trước đó để truy xuất đúng chủ đề.
- Worker chuẩn hóa tài liệu một lần, đọc ảnh song song với tải kho kiến thức và lưu tối đa 32 câu trả lời thành công trong bộ nhớ. Tệp đính kèm và hội thoại có lịch sử không dùng bộ đệm câu trả lời.
- GLM được cấu hình `chat_template_kwargs.enable_thinking: false` và giới hạn 1.200 token để ưu tiên nội dung hướng dẫn hiển thị. Phản hồi lỗi có `limitedReason`; log `mathsolver.ai_failure` chỉ ghi loại lỗi/model/mã nhà cung cấp, không ghi câu hỏi hay tệp.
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
