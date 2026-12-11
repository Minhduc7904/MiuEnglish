# Bàn giao

Cập nhật lần cuối: 2026-12-11. Ai làm phiên sau thì sửa file này trước khi kết thúc.

## Trạng thái

Cả 9 đảo × 3 cấp (27 cấp) đều chơi được; không còn cấp `soon`. Thêm hai màn ngoài bản đồ: **Góc chơi** (`screens/Play.tsx`) và **Góc hát** (`screens/Songs.tsx`, 45 bài).

| Đảo | ★ | ★★ | ★★★ |
|---|---|---|---|
| 1. Move Your Body | xong | xong | xong |
| 2. Numbers | xong | xong | xong |
| 3. Animals | xong | xong (+ peekaboo) | xong: 8 con mới, peekaboo, sort (nơi sống), puzzle, Old MacDonald |
| 4. My Body & Feelings | xong | xong | xong |
| 5. Colors | learn, find, balloonPop, paint | learn, catch, whatColor, balloonPop, hát | learn, mixColor, sort (màu), readPick, find |
| 6. Yummy Food | learn, feed, howMany, balloonPop | learn, catch, find, feed, hát | learn, bingo, readPick, balloonPop |
| 7. Toys & Shapes | learn, find, peekaboo, balloonPop | learn, shapeSorter, catch, find, hát | learn, hideSeek (in/on/under), puzzle, readPick |
| 8. Weather & Clothes | learn, weatherWheel, find, hát | learn, dressUp, balloonPop, find | learn, dressUp theo thời tiết, sort (nóng–lạnh), readPick, hát |
| 9. Treasure Review | find, balloonPop | bingo, oddOne, balloonPop | quickfire, yesNo, readPick |

Nội dung từng cấp nằm trong `src/content/islands.ts`.

Bản đang publish: artifact `dedcb13d-c0e8-4b01-8899-372695d05c5c`, <https://claude.ai/artifact/UXA9NifxhzhSoKVvMfKArF> (riêng tư, chỉ chủ sở hữu xem được).

## Đợt 2026-12-11 (làm một mạch, người dùng cho phép)

Người dùng chốt: mở hết các đảo còn lại trong một đợt (không chờ duyệt từng đảo), thêm Góc chơi, thêm nhiều bài hát YouTube, Miu đang tập đọc (nên cấp ★★★ có `readPick`). Phần việc được chia cho 7 subagent chạy song song rồi phiên chính ghép; quy ước chung của đợt nằm ở các file `src/styles/<đảo>.css` và trò mẫu `activities/Peekaboo.tsx`.

- 17 loại trò mới: `peekaboo, paint, whatColor, mixColor, catch, feed, sort, puzzle, shapeSorter, hideSeek, weatherWheel, dressUp, readPick, yesNo, bingo, oddOne, quickfire`. Tất cả chỉ dùng **chạm**, thiết kế cho điện thoại dọc trước.
- Từ mới: 11 màu, 14 món ăn, 10 đồ chơi, 6 hình, 3 vị trí (in/on/under), 7 từ thời tiết, 10 món quần áo, 8 con vật. Khoảng 470 clip giọng đọc mới.
- Hình đồ vật: thư viện clay `src/characters/things/` (`THING[id]`). 8 con vật mới là rig có khớp thật (`characters/more.tsx`). Bạn nhỏ mặc được quần áo (`<Wearing>` trong `Biped.tsx`/`Kid.tsx`, đồ gắn vào xương).
- Sửa lỗi gốc của các lần robot treo ngẫu nhiên: trong `lib/audio.ts`, clip bị một lệnh `play()` mới ngắt thì không bao giờ resolve, nên `await play()` treo. Giờ `cut()` resolve clip đang phát dở.

## Kéo thả (2026-12-11, sau v8)

Người dùng muốn thao tác kéo thay cho bấm chọn. Đã đổi: `puzzle` (kéo mảnh từ khay vào ô trên bảng có hình mờ), `feed` (kéo món vào con vật), `catch` (kéo giỏ qua lại để hứng, né thứ khác), `shapeSorter` (kéo khối vào hộp), `sort` (kéo vật vào giỏ/nhà), `dressUp` (kéo đồ lên người bạn nhỏ), `hideSeek` (kéo đồ chơi tới chỗ in/on/under). Trừ `catch`, chạm vẫn dùng được như cách dự phòng. Phần kéo dùng chung nằm ở `activities/drag.ts`. Lời hướng dẫn tiếng Việt của 10 trò này đã thu lại (nói "kéo"), chạm vào Foxy thì nghe lại lời hướng dẫn. **Chưa thử kéo bằng ngón tay trên iPhone thật**, mới thử bằng chuột trong Chromium; 10 clip mới chưa ai nghe. Chưa đổi: `paint`, `mixColor` (vẫn bấm chọn hũ sơn).

## Việc kế tiếp

1. **Người dùng nghe và duyệt**: toàn bộ giọng đọc mới, danh sách 45 bài hát (do agent chọn, chưa ai duyệt), thử tiếng hát trên iPhone.
2. Từ thời tiết ở bước Làm quen đều dùng cảnh `meadow`; có thể vẽ cảnh riêng (mưa, tuyết).
3. Con vật mới chưa có ảnh thật (`photo` trống) và 4 con (rabbit, giraffe, mouse, bear) không có tiếng kêu.
4. Chưa làm so với kế hoạch gốc: `story`, `build` theo chủ đề, tô màu theo số, "Can it fly?".
5. Lời chạy theo nhạc cho bản có tiếng hát (cần phụ đề có mốc thời gian).

## Thay đổi theo sở thích của Miu (2026-12-09)

Chi tiết trong [miu.md](miu.md). Tóm tắt: bước hát giờ phát video có lời (nhúng YouTube) khi có mạng, karaoke không lời chỉ là dự phòng; thêm bài "Walking Walking" vào Move ★★; gỡ trò `match` khỏi mọi cấp và thay bằng `balloonPop` ở Numbers ★, Animals ★/★★, Review ★. Move ★ và My Body ★ còn 3 bước.

Người dùng tự triển khai app ở `miuenglish.vercel.app` (agent không có quyền triển khai lên đó) và Miu dùng iPhone màn dọc.

## Chưa kiểm chứng
- **Đợt 2026-12-11, chưa ai nghe bằng tai**: khoảng 470 clip giọng đọc mới (tiếng Anh edge-tts, tiếng Việt VieNeu), mọi bài hát mới, hai bản karaoke dự phòng mới (`twinkle`, `row`).
- **Danh sách bài hát do agent chọn**: 45 bài trong Góc hát, id nào cũng đã kiểm qua oEmbed (kênh Super Simple Songs / Noodle & Pals) và 12 bài đã phát được trong Chromium không màn hình, nhưng người dùng chưa duyệt nội dung từng bài. 41 bài chỉ có video: mất mạng thì hiện thẻ "Bài hát này cần có mạng" (Thử lại / Bỏ qua). Chưa thêm vì không kiểm được id: The Bath Song, Yes Yes Vegetables, Who Took The Cookie, Hickory Dickory Dock.
- Karaoke dự phòng mới: `twinkle` chép từ bản LilyPond ở <https://en.wikipedia.org/wiki/Twinkle,_Twinkle,_Little_Star>, `row` từ <https://en.wikipedia.org/wiki/Row,_Row,_Row_Your_Boat> (lấy ngày 2026-12-11); hợp âm do agent thêm.
- Trò mới mới chỉ được robot chơi và xem ảnh chụp ở 390×800 và 1180×820; chưa có ai chơi bằng tay trên iPhone thật. Chưa xem ở màn ngang thấp.
- Góc chơi cho sticker và SRS cả với từ bé chưa học trong cấp nào (khi bé chưa có sticker thì trò dùng chủ đề mặc định). Người dùng chưa phản hồi về điểm này.
- **Tiếng hát lấy từ khung YouTube ẩn** (`SongSound` trong `components/YouTube.tsx`): khung phát trong suốt nằm đè lên nút "Hát nào!" / "Go!" để cú chạm của bé rơi vào chính khung phát (điện thoại chỉ cho phát khi chạm trực tiếp). Đã chạy được trên Chromium máy tính; **chưa thử trên iPhone**. Rủi ro đã báo người dùng: điều khoản của YouTube yêu cầu khung phát phải nhìn thấy được, nên cách này có thể bị YouTube chặn bất cứ lúc nào; khi đó còn nút Karaoke.
- **Lời không chạy theo nhạc ở bản có tiếng hát**: app không có mốc thời gian của bản thu, nên chỉ hiện "Sing along!" và hoạt hình nhảy chung, chưa khớp từng câu. Muốn khớp cần file phụ đề có mốc thời gian của từng video; lần thử tải phụ đề bằng yt-dlp đã bị hệ thống quyền chặn, cần người dùng cho phép hoặc tự cung cấp.
- Freeze dance bằng video: đã chạy đủ 3 vòng (phát, tự dừng, phát tiếp) trên Chromium máy tính. Trên iPhone, lệnh phát tiếp có thể bị chặn vì không phải cú chạm trực tiếp vào video; khi đó bé phải bấm lại vào video (app đang ở trạng thái chờ nên vẫn chơi tiếp được).
- Video nhúng: mới thấy khung video hiện đúng trên Chromium máy tính. Chưa thử phát trên iPhone trong trình duyệt Messenger, chưa thử việc tự nhận biết "hát xong". Video YouTube có thể hiện gợi ý hoặc quảng cáo ngoài tầm kiểm soát của app.
- Artifact claude.ai có thể chặn khung YouTube; nếu vậy ở đó chỉ dùng được nút Karaoke.

- **Chưa ai nghe bằng tai**: giọng đọc mới của Numbers và My Body, nhạc nền, phần hòa âm của bản karaoke dự phòng.
- Giai điệu các bài hát:
  - "Five Little Monkeys": chép từ bản nhạc Singing Bell (2nd version), khớp gần hết với bản Mother Goose Club. Câu kết "Put those monkeys straight to bed!" là tự đặt theo nét câu cuối.
  - "If You're Happy and You Know It", "Skip to My Lou" (nhạc lúc nhảy trong Freeze dance), "Walking, Walking" (điệu Frère Jacques): chép theo trí nhớ, chưa đối chiếu bản nhạc.
  - Freeze dance khi có mạng dùng video có lời "Walking Walking" (tạm dừng / phát tiếp bằng lệnh gửi vào khung YouTube); "Skip to My Lou" không lời chỉ còn là dự phòng khi mất mạng.
  - "Head, Shoulders, Knees and Toes": đang dùng dị bản hát theo điệu London Bridge, **không phải điệu gốc**. Nên tìm bản nhạc điệu gốc và thay, giống cách đã làm với Monkeys.
- ConnectDots: đoạn con cá "sống dậy" sau khi nối xong chưa được nhìn tận mắt.
- Trò Đường số (`Follow`) sau khi sửa lỗi cắt mất số: đã xem ở 1831×1097 và 900×1000, chưa mở ảnh cỡ điện thoại dọc.
- Thanh bước trên điện thoại là các chấm 28×34 px (vùng chạm mở rộng 34×52): hơi nhỏ với tay bé.

## Quyết định của người dùng trong các phiên trước

- Từ chối bộ Fluent Emoji 3D ("không đẹp") → tự vẽ rig SVG.
- Bài hát: phải có lời hát thật để Miu hát theo (nói rõ sau khi thử bản chỉ có giai điệu); không đè giọng đọc lên nhạc.
- Cho phép học nhảy cóc: bấm bước trên header để vào thẳng (ví dụ hát luôn). Ngôi sao của cấp vẫn chỉ nhận khi đã chơi đủ mọi bước; người dùng chưa phản hồi về điểm này.
- Không để ảnh chụp kiểm tra bừa trong thư mục dự án.

## Khác với kế hoạch gốc

- Đợt 2026-12-11: bỏ `story`; lúc đầu mọi trò chỉ dùng chạm, sau đó người dùng yêu cầu kéo thả (xem mục "Kéo thả"); Animals ★★★ dùng "Where does it live?" (chưa có "Can it fly?"); Review không còn `match`.

- "Which has **fewer**?" thay cho "less".
- Thứ tự mở khóa: Move → Numbers → Animals → My Body → Review. Bé mới phải xong Numbers ★ mới mở Animals ★; dữ liệu cũ (`done: {pets: 3}`) được chuyển thành `animals-1`, `animals-2` nên không bị khóa lại.
- Tay bạn nhỏ giãn dài kiểu hoạt hình khi chạm đầu, tóc, ngón chân (tay đúng tỉ lệ không với tới).
- Giọng đọc được gộp thành 9 gói mp3 vì artifact giới hạn 512 file mỗi bản và không nhận đuôi `.bin`.
