# Bàn giao

Cập nhật lần cuối: 2026-12-09. Ai làm phiên sau thì sửa file này trước khi kết thúc.

## Trạng thái

| Đảo | ★ | ★★ | ★★★ |
|---|---|---|---|
| 1. Move Your Body | xong | xong | xong |
| 2. Numbers | xong | xong | xong |
| 3. Animals | xong | xong | **chưa làm** |
| 4. My Body & Feelings | xong | xong | xong |
| 5. Colors | chưa làm | chưa làm | chưa làm |
| 6. Yummy Food | chưa làm | chưa làm | chưa làm |
| 7. Toys & Shapes | chưa làm | chưa làm | chưa làm |
| 8. Weather & Clothes | chưa làm | chưa làm | chưa làm |
| 9. Treasure Review | xong (find + match) | chưa làm | chưa làm |

Nội dung từng cấp nằm trong `src/content/islands.ts`. Cấp chưa làm có `soon: true`.

Bản đang publish: artifact `dedcb13d-c0e8-4b01-8899-372695d05c5c`, <https://claude.ai/artifact/UXA9NifxhzhSoKVvMfKArF> (riêng tư, chỉ chủ sở hữu xem được).

## Việc kế tiếp (theo kế hoạch gốc)

1. **Animals ★★★**: rabbit, horse, sheep, chicken, tiger, bear, mouse, giraffe; "Can it fly?", "Where does it live?"; trò mới `sort` (nơi sống), `puzzle`; bài "Old MacDonald". Xem B4 trong [plan-goc.md](plan-goc.md). Khi làm xong cũng nên xem lại ★ và ★★ của Animals: kế hoạch có `sound`, `peekaboo`, `yesNo` nhưng hiện mới chỉ có learn/find/copyMe/match.
2. Colors → Food → Toys & Shapes → Weather & Clothes → Review ★★, ★★★.

## Thay đổi theo sở thích của Miu (2026-12-09)

Chi tiết trong [miu.md](miu.md). Tóm tắt: bước hát giờ phát video có lời (nhúng YouTube) khi có mạng, karaoke không lời chỉ là dự phòng; thêm bài "Walking Walking" vào Move ★★; gỡ trò `match` khỏi mọi cấp và thay bằng `balloonPop` ở Numbers ★, Animals ★/★★, Review ★. Move ★ và My Body ★ còn 3 bước.

Người dùng tự triển khai app ở `miuenglish.vercel.app` (agent không có quyền triển khai lên đó) và Miu dùng iPhone màn dọc.

## Chưa kiểm chứng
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

- "Which has **fewer**?" thay cho "less".
- Thứ tự mở khóa: Move → Numbers → Animals → My Body → Review. Bé mới phải xong Numbers ★ mới mở Animals ★; dữ liệu cũ (`done: {pets: 3}`) được chuyển thành `animals-1`, `animals-2` nên không bị khóa lại.
- Tay bạn nhỏ giãn dài kiểu hoạt hình khi chạm đầu, tóc, ngón chân (tay đúng tỉ lệ không với tới).
- Giọng đọc được gộp thành 5 gói mp3 vì artifact giới hạn 512 file mỗi bản và không nhận đuôi `.bin`.
