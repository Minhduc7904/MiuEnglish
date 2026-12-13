# Bàn giao

Cập nhật lần cuối: 2026-12-13. Ai làm phiên sau thì sửa file này trước khi kết thúc.

## Trạng thái

Cả 10 đảo × 3 cấp (30 cấp) đều chơi được; không còn cấp `soon`. Thêm hai màn ngoài bản đồ: **Góc chơi** (`screens/Play.tsx`) và **Góc hát** (`screens/Songs.tsx`, 45 bài).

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
| 9. Action Words (mới 2026-12-13) | thẻ biết nói, find, copyMe, balloonPop | thẻ biết nói, peekaboo, whatDoing, balloonPop | thẻ biết nói, readPick, bingo, find |
| 10. Treasure Review | find, balloonPop | bingo, oddOne, balloonPop | quickfire, yesNo, readPick |

Nội dung từng cấp nằm trong `src/content/islands.ts`.

Bản đang publish: artifact `e091ae62-eb82-4cac-a2ec-81eedb5b36a4`, <https://claude.ai/artifact/UjPEGyEfhMBuGJvSggV7Dd> (riêng tư, chỉ chủ sở hữu xem được). Tạo mới ngày 2026-12-13 vì artifact cũ `dedcb13d-…` (<https://claude.ai/artifact/UXA9NifxhzhSoKVvMfKArF>) không còn thấy qua công cụ publish của phiên này (báo "not found").

## Đợt 2026-12-11 (làm một mạch, người dùng cho phép)

Người dùng chốt: mở hết các đảo còn lại trong một đợt (không chờ duyệt từng đảo), thêm Góc chơi, thêm nhiều bài hát YouTube, Miu đang tập đọc (nên cấp ★★★ có `readPick`). Phần việc được chia cho 7 subagent chạy song song rồi phiên chính ghép; quy ước chung của đợt nằm ở các file `src/styles/<đảo>.css` và trò mẫu `activities/Peekaboo.tsx`.

- 17 loại trò mới: `peekaboo, paint, whatColor, mixColor, catch, feed, sort, puzzle, shapeSorter, hideSeek, weatherWheel, dressUp, readPick, yesNo, bingo, oddOne, quickfire`. Tất cả chỉ dùng **chạm**, thiết kế cho điện thoại dọc trước.
- Từ mới: 11 màu, 14 món ăn, 10 đồ chơi, 6 hình, 3 vị trí (in/on/under), 7 từ thời tiết, 10 món quần áo, 8 con vật. Khoảng 470 clip giọng đọc mới.
- Hình đồ vật: thư viện clay `src/characters/things/` (`THING[id]`). 8 con vật mới là rig có khớp thật (`characters/more.tsx`). Bạn nhỏ mặc được quần áo (`<Wearing>` trong `Biped.tsx`/`Kid.tsx`, đồ gắn vào xương).
- Sửa lỗi gốc của các lần robot treo ngẫu nhiên: trong `lib/audio.ts`, clip bị một lệnh `play()` mới ngắt thì không bao giờ resolve, nên `await play()` treo. Giờ `cut()` resolve clip đang phát dở.

## Kéo thả (2026-12-11, sau v8)

Người dùng muốn thao tác kéo thay cho bấm chọn. Đã đổi: `puzzle` (kéo mảnh từ khay vào ô trên bảng có hình mờ), `feed` (kéo món vào con vật), `catch` (kéo giỏ qua lại để hứng, né thứ khác), `shapeSorter` (kéo khối vào hộp), `sort` (kéo vật vào giỏ/nhà), `dressUp` (kéo đồ lên người bạn nhỏ), `hideSeek` (kéo đồ chơi tới chỗ in/on/under). Trừ `catch`, chạm vẫn dùng được như cách dự phòng. Phần kéo dùng chung nằm ở `activities/drag.ts`. Lời hướng dẫn tiếng Việt của 10 trò này đã thu lại (nói "kéo"), chạm vào Foxy thì nghe lại lời hướng dẫn. **Chưa thử kéo bằng ngón tay trên iPhone thật**, mới thử bằng chuột trong Chromium; 10 clip mới chưa ai nghe. Chưa đổi: `paint`, `mixColor` (vẫn bấm chọn hũ sơn).

## Đảo Action Words: thẻ biết nói (2026-12-13)

Người dùng đưa video flashcard "Learn Verbs 1" (YouTube `_yBjectyNmI`, của Maple Leaf Learning) và muốn một đảo học các từ trong đó: 3 cấp theo 3 nhóm của video, học kiểu flashcard nhưng **chỉ lấy tiếng của video, hình là hoạt hình của app tự vẽ, khớp với tiếng**; các bước sau là trò chơi như đảo khác. Người dùng nhấn mạnh hoạt hình phải đẹp như các đảo cũ.

- 24 từ (`content/topics/verbs.ts`, id `vb_<key>`, art `{ k: 'verb', id }`): ★ swim … hug (10), ★★ ride a bike … rollerblade (7), ★★★ take a bath … comb my hair (7). Mỗi từ có `at` = giây hình của thẻ hiện ra trong video (đo bằng dò cảnh + xem từng khung); chữ hiện sau 2,72 s (`LABEL_AFTER`). Đoạn video của mỗi cấp: `FLASH_SEG`.
- 24 cảnh hoạt hình (`characters/verbs.tsx`): bạn nhỏ làm động tác bằng khớp thật (IK cho tay chân bám pedal, tay lái, lược…), đồ vật chuyển động là xương của cùng rig, có cảnh nền riêng cuộn theo (hồ bơi, tuyết, đường phố, sân khấu, phòng ngủ, phòng tắm…). Xem tất cả ở `#gallery-verbs`, một cảnh 12 khung: `#gallery-verbs-swim`.
- Bước mới `flashcards` ("Thẻ biết nói", `activities/Flashcards.tsx`): có mạng thì khung YouTube ẩn phát tiếng (như bài hát), app nghe `currentTime` của khung (~4 lần/giây) và đổi cảnh, hiện chữ đúng lúc. Không mạng, hoặc khung không trả lời sau 9 s: chạy theo đồng hồ của app, giọng Ava đọc từ. Đã thử trên Chromium máy tính: khung phát thật, báo thời gian đều, thẻ đổi đúng mốc.
- `Kid.tsx` thêm `<Holding hold={{ L, R, feet }}>` để bạn nhỏ cầm đồ (micro, gậy trượt tuyết, bàn chải…) bằng xương `heldL/heldR` trong bàn tay.
- `whatDoing` giờ đọc clip từ `item.more.he/she` và thay `{my}` bằng his/her.
- 106 clip mới (từ, nghĩa tiếng Việt, "He/She is …ing", "Let's swim!") + 2 lời hướng dẫn (`vi_flash`, `vi_flash_done`), gói `verbs-*.mp3`. **Chưa ai nghe.**
- Rủi ro: như bài hát, giấu khung YouTube có thể trái điều khoản YouTube; artifact claude.ai có thể chặn khung YouTube, khi đó thẻ tự chạy bằng giọng của app sau 9 s.
- **Sửa sau khi người dùng báo "chữ không khớp ảnh, không khớp tiếng" (2026-12-13):**
  1. Biển chữ `.flash-word` và khung `SongSound` cùng `key={0}` → React giữ biển chữ cũ ("swim") mãi và có thể dựng lại khung YouTube. Giờ key là `w${idx}` / `yt${take}`.
  2. Khung YouTube có thể chết giữa chừng (Chromium headless: luôn chết ở giây ~45–49, state -1) mà app vẫn chạy thẻ không tiếng. Giờ đồng hồ chỉ chạy tối đa 1 s sau lần báo thời gian cuối; state -1 hoặc 6 s không báo → `takeOver()`: chuyển sang giọng của app từ đúng thẻ đang dở.
  3. Cấp 2, 3 (video bắt đầu ở giây 65/103): trên Chromium headless bé bấm nhưng video không bao giờ phát (kẹt buffering) → bé bị kẹt ở "Bắt đầu!". Giờ bắt được cú bấm vào khung (window blur sang IFRAME, hoặc state 3); 6 s không phát → tự chạy bằng giọng app.
  - **Sửa hoạt cảnh sau khi người dùng chê "không đẹp, không hợp lý" (2026-12-13):** walk/run viết lại (`stride()` trong `verbs.tsx`): bé đi sang phải, cảnh công viên trôi đúng tốc độ bàn chân chạm đất (`gaitSpeed`), hông dời vào giữa (`kit.leg` có `hip`) để chân bước như nhìn nghiêng thay vì bắt chéo hình chữ X, hông tự hạ cho chân chạm đất; run có nghiêng người, khuỷu tay gập, có lúc hai chân rời đất, bụi. catch: dang tay đón bóng, tung bằng một tay sang bên (trước đây hai tay che mặt). comb: lược luôn nằm trên tóc (trước giơ lên không trung). ski: bớt ngồi xổm, gậy chống ra hai bên. tv: ngồi mép ghế, chân buông thõng đung đưa (trước trông như quỳ). Bóng đổ của kite/clean dời theo bé, tv tắt bóng. Xem cận cảnh: `node .shots/vb.mjs <hàng 0-2> <id…>` (cần dev server cổng 5199).
  - Cách đo: `window.__clips` (chỉ dev, `lib/audio.ts`) ghi giờ mỗi clip phát; script lấy mẫu aria-label của cảnh + `.flash-word` + `currentTime` mỗi 100 ms rồi so với bảng `at`. Kết quả: cấp 1 (video rồi takeOver), cấp 2 (fallback), cấp 3 (giọng app): 0 lệch, clip phát cách lúc đổi cảnh/chữ ~0,1 s. Chưa thử được trên iPhone/máy thật xem YouTube có chết giữa chừng như headless không.

## Việc kế tiếp

1. **Người dùng nghe và duyệt**: thẻ biết nói của đảo Action Words (tiếng video có khớp với cảnh không, nhất là trên iPhone), 106 clip mới của đảo này, toàn bộ giọng đọc mới, danh sách 45 bài hát (do agent chọn, chưa ai duyệt), thử tiếng hát trên iPhone.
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
