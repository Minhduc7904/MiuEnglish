# Foxy English – hướng dẫn cho agent

App học tiếng Anh cho bé 4–8 tuổi (gia đình người Việt). React 19 + TypeScript + Vite, cài được như PWA. Người dùng viết tiếng Việt: trả lời bằng tiếng Việt.

## Đọc trước khi làm

0. [docs/miu.md](docs/miu.md) – app này làm cho cháu Miu của người dùng; yêu cầu riêng của Miu đứng trên mọi thứ khác. Người dùng nói thêm gì về Miu thì ghi vào đó.
1. [docs/HANDOFF.md](docs/HANDOFF.md) – đang ở đâu, việc kế tiếp, những gì chưa kiểm chứng. **Đọc đầu tiên.**
2. [docs/architecture.md](docs/architecture.md) – code được tổ chức thế nào.
3. [docs/workflow.md](docs/workflow.md) – chạy, kiểm tra, sinh giọng đọc, publish.
4. [docs/them-noi-dung.md](docs/them-noi-dung.md) – thêm từ, đảo, trò chơi, bài hát.
5. [docs/plan-goc.md](docs/plan-goc.md) – kế hoạch gốc đã được duyệt (bảng 9 đảo × 3 cấp, danh sách từ). Chỉ đọc phần của đảo đang làm.

## Luật không được phá (người dùng đã chốt)

- Nhân vật là SVG rig tự vẽ, phong cách clay. Chuyển động phải đến từ **xoay khớp thật**, không lấy hình tĩnh rồi trượt hay nảy.
- Không dùng emoji làm icon.
- Giọng đọc thu sẵn thành mp3 bằng edge-tts (Ava dạy từ, Ana là Foxy). **App không còn tiếng Việt** (người dùng chốt 2026-12-18): không giọng Việt, không chữ Việt trên màn hình; mọi chữ và lời hướng dẫn là tiếng Anh đơn giản.
- Ở bước hát, bạn nhỏ phải **làm động tác khớp với lời đang hát** (mốc `cues` của từng bài), không nhảy chung chung.
- **Bài hát phải có lời hát thật** (Miu không hát theo được nếu chỉ có nhạc). Mỗi bài trong `songs.ts` có `video` = id YouTube bản hát chính thức; khi có mạng app nhúng nó **chỉ để lấy tiếng** (khung phát ẩn), còn hình vẫn là hoạt hình của app. Không hiện video YouTube. Bản karaoke không lời do app tự chơi chỉ là dự phòng khi mất mạng; giai điệu của nó phải chép từ bản nhạc có nguồn, không tự đặt. Không đè giọng đọc TTS lên nhạc.
- Không dùng trò lật thẻ (`match`) và trò hứng đồ (`catch`) trong các cấp: Miu không thích. Miu thích `balloonPop` và `find` ô số (xem docs/miu.md).
- Giữ tiến độ đã lưu: key localStorage `foxy.app.v1` và id của các từ, các cấp đã phát hành không được đổi.
- Mỗi đảo 3 sao = 3 cấp. **Đảo mới (từ 2026-12-18): một đảo chỉ có một bộ từ cố định, 3 cấp dùng cùng bộ từ đó và chỉ khác trò chơi**; chủ đề nhiều từ thì chia thành nhiều đảo nhỏ. 10 đảo cũ (Move … Action Words, Review) giữ cách cũ: mỗi cấp thêm từ mới và ít nhất một trò mới.
- **Từ 2026-12-30 (Miu yêu cầu): đảo mới phải ít từ, không quá 10** (đợt 1 làm 3–4 từ; 2026-12-31 Miu nói 4 từ hơi dễ, từ v15 đảo mới là **đảo lớn 12 từ chia 3 phần, mỗi phần 4 từ mới**, xem [docs/dao-lon.md](docs/dao-lon.md)), dựa trên video, và **bước cuối đảo cho xem video thật** (`cinema`). Người dùng chốt: video là **file nằm trong app** (`public/video/`), không phát qua YouTube. Kế hoạch 10 đảo và phần đã làm: [docs/dao-video-noodle.md](docs/dao-video-noodle.md).
- Trước 2026-12-30, nội dung mới đi theo playlist YouTube "FED Tháng 1" (xem docs/miu.md), mỗi nhóm từ của một video = một đảo.
- **Không trò nào hiện sẵn đáp án** (Miu, 2026-12-31): bé phải nghe; hình chỉ hiện sau khi chọn sai.
- Trò nào thao tác tự nhiên là kéo thả (ghép hình, cho ăn, hứng đồ, thả hình, phân loại, mặc đồ) thì phải kéo thả được, và mỗi trò có giọng hướng dẫn cách chơi (xem docs/miu.md).
- Trong một cấp, bé được bấm vào thanh bước ở header để nhảy thẳng tới bước bất kỳ.

## Cách làm việc

- Giao từng đảo một; người dùng xem bản publish rồi mới sang đảo kế. (Ngoại lệ đã qua: đợt 2026-12-11 người dùng cho làm hết các đảo còn lại một mạch.)
- Xong việc nghĩa là: `npx tsc -b` sạch, `npm run audio:check` ổn, `node flow.mjs` chơi hết các cấp bị ảnh hưởng không lỗi console, đã nhìn ảnh chụp ở cỡ tablet và điện thoại, `npm run build` được, đã publish.
- Agent không nghe được âm thanh. Luôn nói rõ với người dùng phần nào chưa nghe thử.
- Ảnh chụp kiểm tra để trong `.shots/` (đã git-ignore), không để ở gốc dự án.
- **Cuối mỗi phiên, cập nhật [docs/HANDOFF.md](docs/HANDOFF.md)**; nếu đổi kiến trúc hay quy trình thì sửa luôn file docs tương ứng.
