# Yêu cầu riêng của cháu Miu

Foxy English được làm cho **cháu Miu** của người dùng. Mọi quyết định về nội dung, độ khó và giao diện ưu tiên việc Miu dùng được và thích dùng, trước cả kế hoạch chung.

File này chỉ ghi những điều **người dùng đã nói**. Agent không tự suy đoán về Miu (tuổi, sở thích, trình độ…) rồi ghi vào đây. Khi người dùng nhắc thêm điều gì về Miu, ghi lại ngay kèm ngày.

## Thích và không thích (người dùng kể, 2026-12-09)

**Thích**
- Trò **bắn bóng bay** ("Pop number …!", `balloonPop`).
- Trò **"Show me one!"**: nghe rồi chọn đúng ô số trong 3 ô (`find` với ô số).
- Bài hát **"Walking Walking"** của Noodle & Pals: <https://www.youtube.com/watch?v=P-uznC3AmaE>. Người dùng yêu cầu thêm bài này vào app.

**Không thích**
- Trò **lật thẻ ghép cặp** ("Match the pairs!", `match`).
- Trò **hứng đồ** (`catch`): người dùng bảo bỏ, 2026-12-18.
- **Tiếng Việt** trong app (giọng và chữ): người dùng bảo bỏ hết, 2026-12-18.

**Bắt buộc với bài hát**
- Bài hát **phải có lời hát** (có người hát), vì chỉ có nhạc không lời thì Miu không biết hát theo. Ví dụ bị chê: "Five Little Monkeys" bản chỉ có giai điệu. Nhạc nền thì không cần lời.
- Điều này thay cho ghi chú cũ "không cần lồng tiếng": ý người dùng là không muốn giọng **đọc** đè lên nhạc, chứ vẫn cần giọng **hát**.

**Đã làm theo (2026-12-09)**
- Bước hát phát video bản hát chính thức (nhúng YouTube, kênh Super Simple Songs / Noodle & Pals): Walking Walking `P-uznC3AmaE`, Five Little Monkeys `ZhODBFQ2-bQ`, Head Shoulders Knees And Toes (Noodle & Pals) `RuqvGiZi0qg`, If You're Happy `l4WNrvVjiTw`. Ba bài sau do agent chọn, người dùng chưa duyệt.
- "Walking Walking" là bước cuối của Move ★★.
- Freeze dance (Move ★★★) cũng dùng video có lời (người dùng đồng ý đổi, 2026-12-09): phát "Walking Walking", app tự tạm dừng video ở lúc bất ngờ để bé đứng im, rồi phát tiếp. Bài do agent chọn vì là bài Miu thích; đổi bài bằng hằng `SUNG` trong `src/activities/FreezeDance.tsx`.
- Gỡ `match` khỏi mọi cấp. Numbers ★, Animals ★ và ★★, Review ★ thay bằng bắn bóng bay; bóng bay giờ chở được cả hình con vật, động tác, bộ phận cơ thể.

**Chỉ lấy tiếng, hình là hoạt hình của app (người dùng yêu cầu, 2026-12-09)**
- Không hiện video YouTube. Khung phát được nhúng ẩn để lấy tiếng hát; trên màn hình là bạn nhỏ nhảy / đàn khỉ nhảy trên giường của app.
- Áp dụng cho cả bước hát lẫn Freeze dance.

**Hệ quả khi thiết kế**
- Ưu tiên các trò kiểu nghe rồi chạm chọn nhanh, có hiệu ứng vui (bóng bay, ô số). Khi cần thêm một bước ôn, chọn `balloonPop` hoặc `find`, không chọn `match`.
- Không đưa `match` vào cấp mới; gỡ dần khỏi các cấp đã có.
- Mọi bước hát phải phát được bản có lời.

## Người dùng nói thêm (2026-12-11)

- Miu **đang tập đọc** chữ tiếng Anh (người dùng chọn giữa "chưa đọc được / đang tập đọc / đọc được rồi"). Vì vậy trò mới chủ yếu nghe + hình + chạm; cấp ★★★ có trò chọn chữ có đọc to (`readPick`).
- Muốn có **"Góc chơi"** trên bản đồ để Miu vào thẳng các trò yêu thích với từ đã học.
- Muốn **thêm nhiều bài hát, nhiều bài từ YouTube** → có "Góc hát" và bài hát ở các đảo mới (vẫn chỉ lấy tiếng, hình là hoạt hình của app).
- Yêu cầu chung của đợt này: thêm nhiều đảo, nhiều kiến thức, nhiều trò chơi, thiết kế **đẹp, vui nhộn**; cho phép làm hết các đảo một mạch (không chờ duyệt từng đảo) và dùng subagent làm song song.

## Người dùng chuyển lời Miu (2026-12-18, sau khi Miu dùng bản v10)

Các luật dưới đây **thay** cho những điều cũ trái với chúng ở phần trên và ở cuối file.

1. **Bài hát: "sao bạn không làm theo?"** (ảnh chụp bước hát "Head, Shoulders, Knees and Toes": bạn nhỏ chỉ vẫy tay nhảy chung chung). Bạn nhỏ phải **làm động tác khớp với lời đang hát** (chạm đầu, vai, gối, chân…). Người dùng chốt: làm cho **mọi bài hát**, làm dần.
2. **Một đảo = một bộ từ cố định.** 3 cấp của đảo không thêm từ mới nữa, chỉ khác **trò chơi**. Chủ đề nhiều từ thì chia thành nhiều đảo nhỏ (ví dụ người dùng nêu: số đếm thành 3 đảo, 9 cấp). Người dùng chốt: **chỉ áp dụng cho đảo mới**; 10 đảo đã có (kể cả Numbers) giữ nguyên.
3. **Không cần tiếng Việt, bỏ hết.** Người dùng chốt: bỏ cả giọng lẫn chữ tiếng Việt, thay bằng tiếng Anh đơn giản; lời hướng dẫn cách chơi do Foxy nói bằng tiếng Anh.
4. **Bỏ trò hứng đồ (`catch`)**, thay bằng một trò mới tương tác tốt. Không đưa `catch` vào cấp nào nữa.
5. **Nội dung mới đi theo playlist YouTube "FED Tháng 1"** (`PLktmJ6kwxfOCWpvkEZcAD7JgeRk6XexVF`, kênh English For Kids). Bài 1 (Learn Verbs 1) đã là đảo Action Words. Làm tiếp từ **bài 2**: <https://www.youtube.com/watch?v=HFNRMmG3tgY> ("Learn Verbs #2"). Người dùng chốt: **mỗi nhóm từ của video = một đảo × 3 cấp**.
6. Cách làm việc đợt này: làm xong thì tự chơi thử, giao subagent review kĩ, rồi commit và push thẳng lên `main`.

## Người dùng chuyển lời Miu (2026-12-30)

1. **Một đảo có quá nhiều từ** ("1 đảo nhiều từ quá 10 từ cháu miu không học nổi"). Người dùng giao agent đề xuất số đảo và số từ mỗi đảo, thấy hợp lý thì duyệt.
2. **Đổi cách tiếp cận: làm đảo dựa trên video.** Playlist mới (10 video Noodle & Pals): <https://www.youtube.com/playlist?list=PL5DjNoB_EgfQIKzY-PhOo_yZJ73rmMzaL>. Người dùng bảo tải hết về.
3. **Cuối đảo bật video cho Miu xem** (hiện hình thật, khác các bước hát chỉ lấy tiếng).
4. Muốn các **trò chơi sáng tạo**. Người dùng nêu một trò: **sạp bán hàng**. Miu đóng vai người bán cùng nhân vật; nhân vật hoặc con vật tới nói muốn quả này, muốn ăn món kia; Miu chọn đúng và đưa cho họ, rồi nhận tiền. Trò này lặp lại được nhiều lần.

Đề xuất của agent: [dao-video-noodle.md](dao-video-noodle.md).

Người dùng trả lời cùng ngày: **"tải video lên app đi không phát qua youtube"** và cho làm đảo 1, 2, 3. Đã làm (xem HANDOFF, đợt v12).

## Người dùng chuyển lời Miu (2026-12-30, sau khi có 3 đảo video)

- **Phải chờ lâu**: "một số trò phải chờ khá lâu như là trò bán hàng thì mấy con vật di chuyển hơi chậm". Muốn đẩy tốc độ lên.
- **Chơi nhiều thì nhàm**: "có vài trò chơi nhiều rồi nhàm chán quá", muốn thêm trò mới; gợi ý của người dùng: "nhân viên gắp thức ăn ra đĩa hay như nào đó".
- **"Listen and find" và bắn bóng chơi nhiều rồi**: giữ cơ chế cũng được nhưng đổi giao diện, **mỗi đảo một phong cách giao diện**.
- **Trò bán hàng làm lại**: sạp hàng to chiếm chính màn hình, đồ bày trước mặt, kiểu góc nhìn của người bán (POV). Hoa quả thì thiết kế kiểu sạp hoa quả, đồ ăn thì kiểu nhà hàng. Ở cấp ★★ mỗi khách một món; ở cấp ★★★ khó hơn, một khách gọi 2 món. "Làm đẹp, tương tác tốt."

Đã làm cùng ngày (xem HANDOFF, đợt v13). Cách hiểu của agent, chưa được người dùng xác nhận: "một số trò" phải chờ lâu gồm cả Bồi bàn nhí, Tặng quà, find, bắn bóng (đã rút bớt các quãng nghỉ); "mỗi đảo một phong cách" mới áp cho 3 đảo video, 13 đảo cũ chưa đổi.

## Người dùng chuyển lời Miu (2026-12-31, sau khi Miu chơi bản v13 trên iPhone)

Kèm ảnh chụp sạp hàng nhà hàng trên iPhone (Messenger), Miu đang có 1632 sao.

- **"1 đảo có 4 từ hơi dễ."** Muốn **1 đảo 12 từ, hoặc nhiều hơn, nhưng chia ra các phần**.
- **Trò bán hàng "hiện đáp án luôn rồi, dễ quá"** (bong bóng của khách hiện hình món).
- "Vẫn phải sáng tạo phong cách mới, **thêm nhiều nhân vật nữa**, **chuyển động mượt mà**."
- Cách làm: **đề xuất trước**, rồi áp dụng chỉnh sửa **ở các đảo mới**.

Lưu ý cho agent: hai lời phản ánh 2026-12-30 ("hơn 10 từ không học nổi") và 2026-12-31 ("4 từ hơi dễ") không trái nhau nếu hiểu là **mỗi lần học chỉ vài từ mới, nhưng cả đảo có nhiều từ**. Đây là cách hiểu của agent, chờ người dùng xác nhận qua đề xuất ở [dao-video-noodle.md](dao-video-noodle.md).

Người dùng nói thêm cùng ngày, sau khi xem đề xuất 3 đảo: **"làm 5 đảo đi"**, **"đề xuất trước"**, **"có thể thêm từ mới cũng được, không cần phải theo video"**. Sau khi xem đề xuất 5 đảo: **"sáng tạo thêm các trò tương tác mới"**.

Đã sửa ngay (v14, chưa đẩy lên): sạp hàng, gắp thức ăn và nước ép **không hiện hình món nữa**, chỉ nghe; đưa nhầm một lần thì hình mới hiện.

## Quan sát được (từ ảnh chụp người dùng gửi, không phải lời người dùng)

- App được mở trên **iPhone, màn hình dọc**, trong trình duyệt nhúng của Messenger, tại địa chỉ người dùng tự triển khai `miuenglish.vercel.app`. Vì vậy bố cục điện thoại dọc là bố cục chính cần chăm, không phải tablet.
- Trên màn hình đó, vùng chơi nằm giữa và còn nhiều khoảng trống phía trên và dưới.

## Yêu cầu đã nói trước đó

| Ngày | Yêu cầu | Đã làm thế nào |
|---|---|---|
| 2026-12-09 | Bài hát phải là bài thật, đúng giai điệu, chữ chạy đúng nhịp (sau đó nói rõ thêm: phải có lời hát, xem trên). | Bài hát là dữ liệu nốt nhạc trong `src/content/songs.ts`, app tự chơi và tô chữ theo đồng hồ âm thanh. |
| 2026-12-09 | Không bắt bé học tuần tự từng bước; muốn cho bé hát luôn thì bấm vào bước đó trên header. | Thanh bước trên header bấm được, vào thẳng bước bất kỳ. |

Các luật chung của dự án (nhân vật tự vẽ có khớp, không emoji, giọng đọc thu sẵn…) nằm trong [../AGENTS.md](../AGENTS.md).

## Chưa biết, cần hỏi người dùng

- Miu mấy tuổi (đã biết: đang tập đọc).
- Có người lớn ngồi cùng khi Miu học không.
- Miu thích gì (con vật, nhân vật, màu, bài hát) và sợ hay không thích gì.
- Miu đã biết những từ tiếng Anh nào; chủ đề nào nên làm trước.
- Mỗi lần học nên dài bao lâu.
- Bạn nhỏ đồng hành trong app nên là bạn gái hay bạn trai, có nên đặt tên là Miu không.

## Riêng tư

Tên và thông tin của Miu chỉ nằm trong tài liệu nội bộ này. Không đưa vào bản publish, câu thoại, hay yêu cầu gửi tới dịch vụ bên ngoài, trừ khi người dùng bảo làm vậy.

Đã làm trong đợt 2026-12-11: mở hết 9 đảo, Góc chơi, Góc hát 45 bài, trò chọn chữ `readPick` ở các cấp ★★★. Chờ người dùng nghe thử và duyệt danh sách bài hát (xem HANDOFF).

## Người dùng nói thêm (2026-12-11, sau khi xem bản v8)

- Trò nào kéo thả được thì cho **kéo thả**, bấm để chọn "không hay": ghép hình phải kéo mảnh từ ngoài vào bảng, cho ăn thì kéo đồ ăn vào miệng, hứng đồ thì kéo cái giỏ đi hứng, thả hình thì kéo hình vào hộp. Điều này thay cho quy ước "chỉ dùng chạm" của đợt trước.
- Mỗi trò phải có **giọng hướng dẫn** để bé hiểu cách chơi (lời của Foxy khi vào trò; chạm vào Foxy thì nghe lại). Từ 2026-12-18 lời này bằng **tiếng Anh**, không còn tiếng Việt.
