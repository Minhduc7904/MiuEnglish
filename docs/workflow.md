# Quy trình làm việc

Máy Windows; chạy lệnh trong `app/`. Shell là Git Bash hoặc PowerShell.

## Chạy và build

```bash
npm install
npm run dev      # đóng gói giọng đọc rồi chạy Vite
npm run build    # đóng gói giọng đọc, tsc -b, vite build → dist/ (khoảng 41 file)
npx tsc -b       # chỉ kiểm tra kiểu (strict, noUnusedLocals)
```

Khi kiểm tra tự động, chạy dev server ở cổng cố định: `npx vite --port 5199`. Lệnh này không tự đóng gói giọng đọc: nếu vừa thêm clip thì chạy `npm run audio:pack` trước. Vite không cho chạy server thứ hai trong cùng thư mục; khi cần (ví dụ nhiều agent) thêm `--bypass-lock`.

## Kiểm tra

Cần Playwright Chromium đã cài trên máy (`playwright-core` dùng bản trong `%LOCALAPPDATA%\ms-playwright`).

- `node flow.mjs http://localhost:5199/ <levelId> [outDir] [savedJson]`: tự chơi trọn một cấp (ví dụ `numbers-2`), cố ý sai một lần ở mỗi trò, in tiến độ đã lưu và lỗi console. Ảnh chụp vào `.shots/`. Chỉ chạy được trên dev server vì cần `data-correct`. Trò không có handler trong object `play` sẽ dùng `flow/<type>.mjs` nếu có, robot trong đó có `drag(from, to)` để kéo thả bằng chuột; nếu không thì dùng kiểu mặc định (mỗi vòng bấm `[data-wrong]` một lần rồi `[data-correct]`).
- `node shot.mjs <url> <out.png> [w] [h] [waitMs] [selector…]`: chụp một màn hình; các selector được bấm lần lượt **sau** khi chờ. Ghi ảnh vào `.shots/` hoặc thư mục tạm, không ghi vào gốc dự án.
- Deep link dev: `#dev-<levelId>-<bước>` (bước tính từ 0, ví dụ `#dev-numbers-3-1`), `#dev-island-<id>`, `#dev-album`, `#dev-home`, `#dev-play`, `#dev-songs`, `#gallery`, `#gallery-kid`, `#gallery-body`. Thêm `fast` vào hash để bài hát và freeze dance chạy nhanh, không tiếng.
- Kiểm tra dữ liệu cũ: truyền `savedJson` dạng `{"done":{"pets":3},"stickers":[…]}` cho `flow.mjs`.
- Luôn xem ảnh ở ít nhất hai cỡ: 1180×820 (tablet) và 390×800 (điện thoại). Màn hình rộng và thấp (ví dụ 1831×1097) từng làm lộ lỗi cắt hình.

Agent không nghe được âm thanh. Có thể kiểm tra clip giải mã được và mốc thời gian đúng, nhưng phải nói rõ với người dùng là chưa nghe.

## Giọng đọc

1. Khai báo câu thoại trong `tools/lines.ts` (`teach()` = giọng Ava, `foxy()` = giọng Ana, `vi()` = tiếng Việt).
2. `npm run audio:gen`: chỉ sinh các clip còn thiếu vào `audio-src/`. Tiếng Anh dùng edge-tts của Python toàn cục; tiếng Việt dùng VieNeu-TTS trong `~/.local/vieneu/venv` qua skill `vieneu-tts`. **Không nối đầu ra lệnh này vào `head`/`tail`**: từng làm lệnh bị ngắt giữa chừng.
3. `npm run audio:check`: báo lỗi nếu code dùng clip chưa có file.
4. `npm run audio:pack` (tự chạy trong `dev` và `build`): gộp `audio-src/*.mp3` thành 9 gói trong `public/audio/` và ghi `src/lib/audioIndex.json`. Clip thuộc nhóm nào do các regex trong `tools/pack_audio.mjs` quyết định; thêm tiền tố clip mới thì thêm vào đó, nếu không clip rơi vào gói `core`.

Bài hát không có clip giọng: chúng là dữ liệu nốt nhạc trong `src/content/songs.ts`.

## Publish

Bản dùng thử nằm trên một artifact claude.ai riêng tư, slug `e091ae62-eb82-4cac-a2ec-81eedb5b36a4` (tạo 2026-12-13; artifact cũ `dedcb13d-…` không còn truy cập được). Publish bằng công cụ `publish_files` của MCP server `claude-artifacts`:

1. `npm run build`.
2. `get_artifact` để lấy `version` hiện tại làm `base_version`.
3. Gửi các file trong `dist/` trừ `.woff` (đã có `.woff2`). Lần đầu hoặc khi nghi ngờ: `mode: "replace"` với toàn bộ file. Thường ngày chỉ cần gửi file đổi (`index.html`, `sw.js`, `assets/index-*.js|css`, gói audio đổi hash) và liệt kê file hash cũ trong `remove`.

Giới hạn đã gặp: tối đa 512 file mỗi bản, 256 file mỗi lần gọi, và chỉ nhận các đuôi quen thuộc (không nhận `.bin`). Đó là lý do giọng đọc được gộp thành gói `.mp3`.

App là PWA: người dùng có thể phải tải lại một hai lần mới thấy bản mới.
