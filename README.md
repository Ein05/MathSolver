# MathSolver

Trợ giảng toán học theo bốn lĩnh vực dùng RAG: truy xuất đúng phần tài liệu Markdown trước, sau đó yêu cầu Workers AI giải thích dựa trên phần đã truy xuất.

## Kiến trúc

```text
Câu hỏi → truy xuất Markdown → 4 đoạn phù hợp nhất → Workers AI → lời giải + nguồn
```

- `public/knowledge/`: tài liệu nguồn của bốn lĩnh vực.
- `src/index.ts`: API, truy xuất và prompt gia sư.
- `public/`: giao diện tĩnh.
- Mỗi lĩnh vực gồm 6 chuyên đề có thể đọc trực tiếp và được dùng làm ngữ cảnh cho AI.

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
