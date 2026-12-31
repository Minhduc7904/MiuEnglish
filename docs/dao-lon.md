# Đảo lớn (12 từ, 3 phần): cách dựng

Viết 2026-12-31. Đọc kèm [AGENTS.md](../AGENTS.md), [miu.md](miu.md), [dao-video-noodle.md](dao-video-noodle.md) (đề xuất 5 đảo và 22 trò).

## Ý chính

Miu nói đảo 4 từ hơi dễ và trò chơi không được hiện sẵn đáp án. Đảo lớn có **12 từ chia 3 phần** (3 sao); mỗi phần 4 từ mới, một giao diện riêng, 1–2 trò tương tác mới, và trộn lại từ của các phần trước (`from: 'mix' | 'all'`).

## Mỗi đảo nằm ở đâu

| Thứ | File | Ghi chú |
|---|---|---|
| Từ, các phần, lời thoại | `src/content/big/<đảo>.ts` | `part()`, `word()`, `howTo()`, `foxy()`, `teach()` trong `kit.ts`. Từ đồ ăn nằm ở `content/topics/food.ts` (đã có sẵn dòng cho đảo market và bakery). |
| Trò chơi | `src/activities/big/<Trò>.tsx` | `export default function`, nhận `StepProps`. Đã đăng ký sẵn (nạp lười) trong `screens/Lesson.tsx` và `content/types.ts`. |
| Hình | `src/characters/things/big/<đảo>.tsx` | SVG tâm 0,0, vừa khung -48…48, nét viền dày kiểu đất sét như `things/food.tsx`. Id hình = id từ (`food_butter`, `clean_soap`…). |
| CSS | `src/styles/big/<đảo>.css` | Cả trò chơi lẫn giao diện find / bắn bóng của từng phần. |
| Robot thử | `flow/<loại trò>.mjs` | Xem `flow/shop.mjs`, `flow/tongs.mjs`. |

Các file trên là **của riêng từng đảo**. Những file dùng chung (`types.ts`, `Lesson.tsx`, `islands.ts`, `things/index.tsx`, `main.tsx`, `lines.ts`, `shared.tsx`, `stock.tsx`, `noodle.css`…) đã nối sẵn; nhiều agent làm song song trong cùng thư mục nên **không sửa file dùng chung**, cần gì thì ghi vào báo cáo.

## Giao diện từng phần

`part(island, sao, từ, { find, pop }, bước)`:
- `find`: tên giao diện. Trò find nhận class `.find.skinned.skin-<find>` (có sẵn `.find-top` 9 thẻ `<i>` làm mái che và `.opt-deco` trong mỗi ô); trò bắn bóng nhận `.sky-card.sky-<find>`. Viết CSS cho hai class đó trong file CSS của đảo. Mẫu: cuối `styles/noodle.css` (`skin-fruit`, `skin-lunch`, `skin-here`).
- `pop`: vật bay trong trò bắn bóng, một trong `balloon | bubble | hotair | gift`.

## Luật của mọi trò (Miu và người dùng đã chốt)

- **Nghe trước, không hiện sẵn đáp án.** Hình hoặc chữ của đáp án chỉ hiện sau khi bé chọn sai một lần. Chạm vào nhân vật / nút loa để nghe lại.
- **Nhanh.** Không có quãng chờ nào bé không làm gì quá khoảng 1,5 giây. Dùng `said(promise, min, max)` trong `activities/stock.tsx` để lời thoại không chặn trò chơi.
- **Tương tác thật**: kéo, chà, giữ, vuốt, rê… đúng như bảng đề xuất; chỗ nào hợp lý thì chạm cũng chơi được. Vùng chạm tối thiểu 56 px. `activities/drag.ts` lo việc kéo thả (`data-drop`).
- Chữ và giọng **chỉ tiếng Anh**, câu ngắn, đơn giản. Không emoji.
- Nhân vật là rig có sẵn (`<Animal id action />`, `CHARS`); chuyển động của nhân vật phải từ khớp, không trượt hình tĩnh. Đồ vật thì dùng CSS animation được. Tôn trọng `prefers-reduced-motion`.
- Mỗi trò có lời hướng dẫn `how('<tên>')` phát ở lượt đầu, có `<Coach>` ở dưới, `<RoundDots>` đếm lượt, gọi `reward(item, firstTry)` khi đúng, `miss()` khi sai, `onDone()` khi xong.
- Đánh dấu cho robot: `tag(ok)` / `mark(ok)` trong `activities/shared.tsx` (chỉ hiện ở bản dev).
- iPhone dọc (390×800) là máy chính; tablet ngang 1180×820 cũng phải đẹp.

## Giọng đọc

Thêm dòng vào mảng `<ĐẢO>_LINES` trong file content của đảo. Từ không phải đồ ăn tự có `w_<id>`, `s_<id>` (nếu có `sentence`), `f_<id>`; từ đồ ăn tự có thêm `feed_<x>` ("I want …, please!"), `train_food_<x>`, `isit_food_<x>`. Sinh giọng: `bash tools/audio_locked.sh` (có khóa, mỗi lần một agent), kiểm tra: `npm run audio:check`. Tên clip dạng `how('x')`, `'e_x'`, `'q_x'` được soát tự động.

## Thử

- `npx vite --port <cổng riêng> --strictPort` (chạy nền).
- `node flow.mjs http://localhost:<cổng>/ <đảo>-<sao> .shots/<đảo>`: robot chơi hết một phần, phải kết thúc bằng "no console errors".
- Mở thẳng một bước: `#dev-<đảo>-<sao>-<số bước từ 0>`, thêm `-fast` để chạy nhanh.
- Chụp ảnh: `node .shots/snap.mjs '<json>'` (xem đầu file) hoặc `node shot.mjs`. **Phải mở ảnh ra xem** ở cả hai cỡ rồi sửa.
- `npx tsc -b` phải sạch với file của mình (file của agent khác có thể đang dở).
