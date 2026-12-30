# Thêm nội dung

## Thêm từ vào một chủ đề có sẵn

1. Thêm `Item` vào `src/content/topics/<chủ đề>.ts`. Id đã phát hành thì không đổi. `art` trỏ tới hình (`ArtRef`), `clip` là tên các clip giọng đọc.
2. Nếu cần hình mới: vẽ trong `src/characters/` (con vật: thêm spec vào `Quadruped.tsx`/`Biped.tsx`/`Others.tsx` và đăng ký trong `index.tsx`; đồ vật: thêm hàm vẽ vào `characters/things/<đảo>.tsx`, id trùng với `art: { k: 'prop', id }`; `Art.tsx` tự vẽ qua `ThingSvg`).
3. Khai báo câu thoại trong `tools/lines.ts`, chạy `npm run audio:gen`.
4. Đưa id vào `newItems` của một cấp trong `src/content/islands.ts`.

## Mở một cấp / một đảo

**Luật từ 2026-12-18 (Miu yêu cầu): đảo mới chỉ có một bộ từ cố định.** Cả 3 cấp khai báo cùng `newItems`, chỉ khác danh sách trò chơi; chủ đề nhiều từ thì chia thành nhiều đảo nhỏ (mỗi nhóm từ của một video = một đảo). 10 đảo cũ giữ cách cũ (mỗi cấp thêm từ). Một từ có thể xuất hiện ở nhiều đảo (ví dụ `vb_run` ở Action Words và ở đảo của Learn Verbs 2): dùng lại đúng id cũ, sticker chỉ tính một lần.

Trong `islands.ts`, mỗi cấp là `lv(island, stars, newItems, steps, newGames)`. Thêm đảo mới thì kiểm tra `levelOpen()` trong `store.ts`: đảo mới chen vào chuỗi mở khóa theo thứ tự trong `ISLANDS`, nên người chơi cũ có thể bị ảnh hưởng.

Nhạc nền của đảo là một mục trong `THEMES` (`src/lib/music.ts`).

## Thêm một đảo video (kiểu 2026-12-30)

1. Chọn 3–6 từ của video; từ đã có thì dùng lại id cũ.
2. Chép video vào `public/video/<tên>.mp4` với `ffmpeg -i gốc.mp4 -c copy -movflags +faststart` và một ảnh chờ `<tên>.jpg`; thêm vào `FILMS` trong `src/content/topics/noodle.ts`.
3. Thêm đảo vào `NOODLE` trong `islands.ts` bằng `same()`; bước cuối của ★★★ là `{ type: 'cinema', video: '<tên>' }`.
4. Bước `shop` và `tongs` dùng được với mọi từ đồ ăn có clip `feed_*`; `juice` chỉ với hoa quả; bảng `bingo` cần 9 từ nên không hợp với đảo nhỏ.
5. Cho đảo một giao diện riêng của find và bắn bóng: thêm id đảo vào `SKINS` trong `activities/shared.tsx`, viết CSS `.find.skin-<id>` và `.sky-card.sky-<id>` trong `styles/noodle.css`, và hình vật bay trong `BalloonPop.tsx`.

## Thêm một loại trò chơi

1. Thêm tên vào `ActivityType` và bảng `GAME` trong `src/content/types.ts`.
2. Viết component trong `src/activities/` nhận `StepProps`. Gọi `miss()` khi sai, `reward(item, firstTry)` khi đúng, `onDone()` khi xong. Đánh dấu phương án đúng bằng `{...mark(true)}`. Dùng `useAlive()` trước khi đổi state sau `await`.
3. Đăng ký trong `GAMES` ở `src/screens/Lesson.tsx`.
4. Robot: nếu trò có dạng "mỗi vòng một đáp án", chỉ cần đánh dấu bằng `{...tag(ok)}` (`data-correct` / `data-wrong`) là `flow.mjs` tự chơi; trò khác dạng thì viết `flow/<type>.mjs`.
4b. Muốn trò có trong Góc chơi: thêm vào danh sách trong `src/screens/Play.tsx`.
5. Lời hướng dẫn cách chơi (giọng Foxy, tiếng Anh ngắn): thêm `foxy('how_<tên>', '…')` vào `tools/lines.ts`, trong trò gọi `how('<tên>')`. Không viết chữ hay thu giọng tiếng Việt.

Trò `match` (lật thẻ) vẫn còn trong code nhưng không dùng trong cấp nào vì Miu không thích; đừng thêm lại. Trò `catch` (hứng đồ) đã bị xóa hẳn theo yêu cầu của Miu (2026-12-18), thay bằng `train` (kéo đồ lên toa tàu).

Quy ước: thao tác nào tự nhiên là kéo (đưa vật vào chỗ) thì dùng `drag()` trong `activities/drag.ts` và giữ chạm làm dự phòng; robot kéo bằng `tools.drag(from, to)`. Thiết kế cho 390×800 trước, vùng chạm ≥ 56 px với trò mới (tối thiểu 44 px), sai thì đọc tên thứ bé vừa chọn và cho thử lại, không trừ điểm, không ép thời gian ở cấp 1.

## Thêm một bài hát

0. Tìm video bản hát chính thức trên YouTube (ưu tiên kênh Super Simple Songs / Noodle & Pals mà Miu quen), kiểm tra tên và kênh qua `https://www.youtube.com/oembed?url=…&format=json`, rồi ghi id vào `video`. Đây là bản bé thực sự nghe. Bài chỉ cần video: thêm một dòng `sung(id, tên, nghĩa, video, chủ đề, hình, cast)` vào `VIDEO_SONGS`; bài tự có trong Góc hát. Các bước dưới chỉ cần khi muốn có karaoke dự phòng.
1. Cho bản karaoke dự phòng: tìm bản nhạc có nguồn (bài dân gian, public domain). Ghi nguồn vào `docs/HANDOFF.md`. Không tự đặt giai điệu.
2. Thêm vào `SONGS` trong `src/content/songs.ts`: `bpm`, `bar` (số phách mỗi hợp âm), `pickup` nếu câu bắt đầu trước vạch nhịp, `swing` nếu có nhịp nảy. Mỗi câu: `words` (tách âm tiết bằng `-`), `notes`, `chords` (C, F, G, Am…), tùy chọn `hits` (động tác theo phách) và `during`.
3. Kiểm tra số âm tiết = số nốt: `layout()` ném lỗi nếu lệch (chạy thử bằng `npx tsx` hoặc mở bước hát trên dev).
4. Dùng trong cấp: `{ type: 'song', song: '<id>' }`.
5. Để bạn nhỏ làm động tác khớp lời: tải phụ đề của video rồi chạy `node tools/song_cues.mjs` (xem workflow.md, mục "Mốc động tác của bài hát").

## Thêm động tác cho nhân vật

Viết trong `src/rig/animators.ts` bằng cách xoay xương (`r`), tránh trượt chân. Xem động tác ở `#gallery-kid` và chụp vài khung hình để soát khớp hở.
