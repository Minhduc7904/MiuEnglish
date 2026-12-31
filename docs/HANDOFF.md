# Bàn giao

Cập nhật lần cuối: 2026-12-30. Ai làm phiên sau thì sửa file này trước khi kết thúc.

## Đợt 2026-12-30 (v12): đảo nhỏ theo video Noodle & Pals

Miu không học nổi đảo quá 10 từ; người dùng đổi hướng sang **đảo nhỏ dựa trên video, cuối đảo xem video**, và chốt **video nằm trong app, không phát qua YouTube** (agent đã nêu rủi ro bản quyền, người dùng vẫn chọn vậy). Kế hoạch 10 đảo: [dao-video-noodle.md](dao-video-noodle.md). Đã làm đợt 1:

- **3 đảo mới đứng đầu bản đồ**, mỗi đảo một bộ từ cho cả 3 cấp (`NOODLE` trong `content/islands.ts`): `fruit` Fruit Stand (apple, banana, grapes, watermelon), `lunch` Lunch Time (rice, egg, cheese, pizza), `here` Here You Are (3 câu `say_here / say_thanks / say_welcome`, chủ đề mới `manners` trong `content/topics/noodle.ts`). Từ mới duy nhất về đồ ăn: `food_cheese`.
- **Mở khóa**: hai chuỗi cùng mở sẵn, chuỗi đảo video (fruit → lunch → here) và chuỗi đảo cũ bắt đầu từ `move` (`OLD_FIRST`, `levelOpen()` trong `store.ts`). Tiến độ cũ của Miu không bị khóa.
- **4 loại bước mới**:
  - `shop` (`activities/Shop.tsx`, "My shop"): khách là con vật **đi bộ thật** tới sạp (thân dịch đúng bằng tốc độ bàn chân, `CHARS[who].speed`), xin món bằng clip `feed_*` có sẵn; bé kéo món cho khách (chạm cũng được), khách ăn, trả 1–3 xu, bé kéo hoặc chạm xu vào hũ, khách chạy về. `hard: true`: 6 món trên quầy, bong bóng chỉ hiện "?" cho tới khi bé chạm vào khách hoặc đưa nhầm. Xu lưu ở `state.coins`; đủ 5 / 12 / 20 / 30 / 45 xu thì sạp tự có thêm cờ, đèn lồng, chậu hoa, chuông, ngôi sao (`SHOP_GIFTS`). Có trong Góc chơi. Cấp không có từ đồ ăn (đảo `here`) thì bán 8 món của hai đảo trước (`SHOP_FOOD`).
  - `waiter` (`Waiter.tsx`, "Little waiter"): 3 bạn lần lượt gọi món, hình món biến mất, bé kéo từng món tới đúng bạn (hoặc chạm món rồi chạm bạn); chạm vào bạn để nghe lại. Xong thì "I'm full!".
  - `givePresent` (`GivePresent.tsx`, "Presents"): bạn nhỏ và một con vật tặng quà cho nhau; lượt chẵn bé kéo quà cho bạn, lượt lẻ bạn tặng bé; tới lượt bạn nhỏ nói thì bé chọn đúng câu trong 2 (★) hoặc 3 thẻ. `hard: true`: bé chọn cả câu "Here you are". Quà mở ra một món đồ chơi.
  - `cinema` (`Cinema.tsx`, "Movie time"): thẻ `<video>` phát file `public/video/<tên>.mp4` (ảnh chờ `<tên>.jpg`), rèm mở khi phát, có nút phóng to và nút Done. Danh sách phim: `FILMS` trong `noodle.ts`.
- **Video**: 3 file trong `public/video/` (`fruit`, `lunch`, `here`, tổng 17 MB, đã đưa `moov` lên đầu file để phát ngay). 10 file gốc ở `../videos/noodle-pals/` (ngoài repo). Service worker không lưu sẵn mp4, nên **bước xem phim cần mạng**; lỗi thì hiện lời nhắn và vẫn bấm Done được.
- 29 clip giọng mới, gói `noodle-*.mp3` (`pal_*` = lời của khách và bạn, giọng Ana; `w_say_*` = lời bạn nhỏ, giọng Ava).
- Hình mới trong `characters/things/noodle.tsx`: phô mai, đồng xu, hũ tiền, hộp quà đóng và mở, 3 bong bóng cho 3 câu lịch sự.

**Đã kiểm tra**: `tsc -b` sạch, `audio:check` ổn, robot chơi hết `fruit-1..3`, `lunch-1..3`, `here-1..3` không lỗi console (video báo đang phát, 1280 px), thêm `food-2` và `move-1` với dữ liệu trống để soát đảo cũ. Đã xem ảnh 390×800 và 1180×820.

**Chưa kiểm chứng**
- Agent không nghe được: 29 clip mới và tiếng của video trong app chưa ai nghe.
- Chưa thử trên iPhone thật: kéo món, kéo xu, kéo quà bằng ngón tay; phát mp4 trong trình duyệt của Messenger; nút phóng to (`webkitEnterFullscreen`).
- Dáng đi của khách chỉ được kiểm bằng phép tính và ảnh tĩnh, chưa ai xem chuyển động. Khi về, khách được lật gương ngay lập tức rồi chạy ngược lại.
- Chưa làm so với đề xuất: khách gọi số lượng ("Two apples, please!"), khách có tính riêng, cửa hàng chọn đồ trang trí (hiện tự nhận theo mốc xu), sạp đổi kiểu theo đảo.
- Chưa publish lên artifact claude.ai (bản này có video của bên thứ ba).

## Đợt 2026-12-30 (v13): Miu chê chậm và nhàm

Phản ánh ghi ở [miu.md](miu.md). Đã làm:

- **Sạp hàng dựng lại theo góc nhìn người bán** (`Shop.tsx`): sạp chiếm cả thẻ, mái che ở trên, khách chạy tới sát quầy, hàng bày ngay trước mặt bé. Hoa quả nằm trong **thùng gỗ** trên quầy gỗ ngoài đồng cỏ (`th-fruit`); đồ ăn nằm trên **đĩa** trên khăn ca-rô trong nhà hàng (`th-food`). ★★: mỗi khách 1 món. `hard: true` (★★★): **mỗi khách 2 món**, bong bóng hiện 2 hình, đưa món nào thì món đó được đánh dấu. Chế độ bong bóng "?" cũ đã bỏ.
- **Nhanh hơn**: khách **chạy** vào và chạy về (vẫn đúng tốc độ bàn chân, `speed('run')`), không còn câu "Hello!" trước khi gọi món, ăn 2 miếng thay vì 3, xu cuối bỏ vào hũ là khách đi luôn (lời chào nói trong lúc khách chạy). Bồi bàn nhí, Tặng quà, find, bắn bóng rút bớt quãng nghỉ sau mỗi lượt.
- **2 trò mới**, dùng chung quầy hàng `activities/stock.tsx` (`Stock` = hàng trên quầy kéo được, `Guest` = bạn gọi món kèm phiếu gọi):
  - `tongs` "Fill the plate" (`Tongs.tsx`): bé đứng quầy buffet, bạn gọi lần lượt 3 món, bé **gắp bằng kẹp** (kẹp hiện khi đang kéo) bỏ lên đĩa; đủ 3 món thì đĩa trượt sang cho bạn.
  - `juice` "Juice bar" (`Juice.tsx`): bạn gọi nước quả, bé thả quả vào máy xay, **bấm nút to**, máy rung và đầy nước đúng màu quả, ly nước chạy tới bạn. `hard: true`: 2 loại quả một ly. Chỉ dùng với từ hoa quả (`isFruit`).
- **Find và bắn bóng có giao diện riêng theo đảo** (`skinOf(level)` trong `shared.tsx`, CSS cuối `noodle.css`): Fruit Stand = thùng gỗ dưới mái xanh / bong bóng xà phòng; Lunch Time = đĩa trên bàn nhà hàng / khinh khí cầu; Here You Are = hộp quà buổi tiệc / hộp quà có cánh. Cơ chế chơi không đổi. 13 đảo cũ giữ giao diện cũ.
- Các cấp bây giờ: Fruit ★★ ú òa, sạp hàng, nước ép · ★★★ nước ép 2 quả, sạp hàng 2 món, video. Lunch ★★ gắp thức ăn, sạp hàng, bồi bàn · ★★★ đọc chọn, sạp hàng 2 món, video. Here ★★★ giữ nguyên (sạp hàng 1 món).
- Góc chơi: thêm Juice bar và Fill the plate, 6 trò đầu là trò nổi bật.

**Chưa kiểm chứng (v13)**: 7 clip giọng mới chưa ai nghe; câu gọi 2 món được ghép từ 2 clip có sẵn nối bằng "And..." ("I want an apple, please! And... I want a banana, please!"), chưa biết nghe có tự nhiên không; chưa thử trên iPhone; chuyển động (khách chạy, máy xay rung) chỉ xem qua ảnh tĩnh.

## Đợt 2026-12-31 (v14): chờ duyệt đề xuất đảo 12 từ

- Miu chơi v13 trên iPhone (ảnh người dùng gửi: sạp nhà hàng hiển thị đúng trong Messenger). Phản ánh mới ở [miu.md](miu.md): 4 từ hơi dễ, sạp hàng lộ đáp án, muốn đảo 12 từ chia phần, thêm nhân vật, chuyển động mượt.
- **Đã sửa, chưa commit / chưa đẩy**: `shop`, `tongs`, `juice` không hiện hình món nữa (bong bóng và phiếu gọi hiện "?", ô lời thoại hiện "Listen! What do I want?"); đưa nhầm một lần thì hình và chữ mới hiện. Robot chơi lại `fruit-2/3`, `lunch-2/3` không lỗi.
- **Đề xuất 2** (5 đảo lớn, mỗi đảo 12 từ, 3 phần; từ không bắt buộc theo video) nằm đầu [dao-video-noodle.md](dao-video-noodle.md). **Chưa duyệt thì chưa làm đảo mới.**

## Đợt 2026-12-31 (v15): 5 đảo lớn, làm một mạch

Người dùng: "triển khai từ A->Z chơi thử review xong ổn thì public lên luôn không cần tôi vào cuộc". Làm bằng 6 agent song song, mỗi agent một đảo (file riêng, xem [dao-lon.md](dao-lon.md)).

- **5 đảo 12 từ × 3 phần** (`src/content/big/`): Market Day, Sweet Bakery, Clean Hands, Five Senses, Who Took The Cookie?. 22 trò mới ở `src/activities/big/` (nạp lười). 7 video còn lại đã vào `public/video/`.
- **Nhân vật mới**: panda, penguin, koala, hippo (`characters/zoo.tsx`), 8 người theo nghề trên rig Biped (`characters/people.tsx`).
- **Sạp hàng**: 21 loại khách, mỗi con vào bằng dáng đi và tốc độ thật của nó, con chậm xếp hàng sớm; đổi tư thế hòa trộn 0,2 s (`rig/zooBlend.ts`). Khỉ bị bỏ vì rig không có tốc độ.
- Giọng: `bash tools/audio_locked.sh` (có khóa). Câu thoại riêng của đảo nằm trong `<ĐẢO>_LINES`.

Chưa kiểm chứng / còn yếu:
- Chưa ai nghe âm thanh nào của 5 đảo. Chuyển động chỉ xem qua ảnh tĩnh và 2 video sạp hàng (`.shots/zoo/video/`).
- Chưa thử trên iPhone thật / Messenger: kéo, chà, giữ đều mới chạy bằng chuột của robot. Một số trò dùng CSS container query và mask (cần iOS 16+).
- "loud"/"quiet" phát cùng âm lượng (iOS không cho web chỉnh volume từng clip).
- Find, BalloonPop, ReadPick dùng chung vẫn hiện chữ của đáp án trong ô lời nhắc (hình thì không lộ).
- Bước learn của Clean Hands hiện đồ trên nền sân chơi (chưa có SceneId phòng tắm). Hình "dry" dễ nhìn nhầm thành cái giỏ.
- Các look `skin-cakeshop`, `skin-orchard`, `skin-veg` của find đã viết nhưng chưa bước nào dùng.
- Thú bốn chân cũ vẫn trượt chân 4–5 đơn vị khi chạy do `×1.15` trong `quadSpeed`.

## Trạng thái

16 đảo × 3 cấp (48 cấp) đều chơi được: 3 đảo video mới ở đầu bản đồ (xem mục trên) và 13 đảo cũ trong bảng dưới. Thêm hai màn ngoài bản đồ: **Góc chơi** (`screens/Play.tsx`) và **Góc hát** (`screens/Songs.tsx`, 45 bài). **App không còn tiếng Việt** (giọng lẫn chữ) từ v11.

| Đảo | ★ | ★★ | ★★★ |
|---|---|---|---|
| 1. Move Your Body | xong | xong | xong |
| 2. Numbers | xong | xong | xong |
| 3. Animals | xong | xong (+ peekaboo) | xong: 8 con mới, peekaboo, sort (nơi sống), puzzle, Old MacDonald |
| 4. My Body & Feelings | xong | xong | xong |
| 5. Colors | learn, find, balloonPop, paint | learn, train, whatColor, balloonPop, hát | learn, mixColor, sort (màu), readPick, find |
| 6. Yummy Food | learn, feed, howMany, balloonPop | learn, train, find, feed, hát | learn, bingo, readPick, balloonPop |
| 7. Toys & Shapes | learn, find, peekaboo, balloonPop | learn, shapeSorter, train, find, hát | learn, hideSeek (in/on/under), puzzle, readPick |
| 8. Weather & Clothes | learn, weatherWheel, find, hát | learn, dressUp, balloonPop, find | learn, dressUp theo thời tiết, sort (nóng–lạnh), readPick, hát |
| 9. Action Words (Learn Verbs 1) | thẻ biết nói, find, copyMe, balloonPop | thẻ biết nói, peekaboo, whatDoing, balloonPop | thẻ biết nói, readPick, bingo, find |
| 10–12. Run & Play / Play & Ride / My Day (Learn Verbs 2, **kiểu đảo mới: 10 từ cố định, 3 cấp khác trò**) | thẻ biết nói, find, balloonPop | peekaboo, copyMe, whatDoing | readPick, bingo, quickfire |
| 13. Treasure Review | find, balloonPop | bingo, oddOne, balloonPop | quickfire, yesNo, readPick |

Nội dung từng cấp nằm trong `src/content/islands.ts`.

Bản đang publish: artifact `a6d8711d-ff5d-4d15-a48e-d8fcfb50523d`, <https://claude.ai/artifact/MbxnhL1jPk9YzH7ukjwNiG> (riêng tư, chỉ chủ sở hữu xem được). Người dùng tự triển khai ở `miuenglish.vercel.app` từ nhánh `main` trên GitHub: push lên `main` là bản Miu dùng.

## Đợt 2026-12-18 (v11): feedback của Miu sau khi dùng v10

Chi tiết lời người dùng trong [miu.md](miu.md). Đã làm:

1. **Bỏ hết tiếng Việt.** Xóa 256 clip `vi_*`, mọi chữ trên màn hình là tiếng Anh ngắn. `vi()` trong `lib/audio.ts` thành `how(name)` → clip `how_<name>` (lời hướng dẫn cách chơi, giọng Foxy tiếng Anh, 81 clip). Trường `vi` bị gỡ khỏi `Item`, `Island`, `Song`, `GAME` (giờ là `name`). `State.viVoice` còn trong kiểu để dữ liệu cũ nạp được nhưng không dùng. 16 clip hướng dẫn cũ không có lời gốc trong `tools/lines.ts` (title, pick, locked, wrong, sticker, learn, learn_all, find, review, go, move_done, memory, mem_ok, mem_wrong, album, album_empty): lời tiếng Anh do agent đoán theo ngữ cảnh.
2. **Bỏ `catch`, thêm `train` ("Load the train!", `activities/Train.tsx`).** Tàu vào ga, mỗi vòng một toa trống; bé kéo đúng món Foxy gọi ("Put the banana on the train!") vào toa (chạm cũng được), tàu lăn tới toa kế, đủ toa thì chạy đi. Cả đoàn tàu là một rig: bánh quay đúng quãng đường lăn, thanh truyền bám chốt quay của hai bánh lớn. Dùng ở Colors ★★, Food ★★, Toys ★★ và Góc chơi; chơi được với màu (ngôi sao màu), đồ ăn, hình khối, đồ chơi. Clip `train_<id>`.
3. **Bạn nhỏ làm động tác khớp lời hát.** `src/content/songCues.ts` (sinh bởi `tools/song_cues.mjs` từ phụ đề YouTube, xem workflow.md) có mốc `[giây, action]` cho 21 bài; `VideoSong` trong `activities/Song.tsx` nghe `currentTime` của khung phát và đổi động tác. "Head, Shoulders, Knees and Toes" đếm theo từng phách (đầu, vai, gối, chân, mắt, tai, miệng, mũi), dòng chữ trên cảnh hiện tên bộ phận đang chạm; "Five Little Monkeys" đổi số khỉ trên giường và khỉ ngã theo lời; "Walking Walking" đi / nhảy / chạy / đứng im / bơi / ngủ theo lời; "If You're Happy" vỗ tay, giậm chân, sợ, ngủ. Bạn nhỏ có thêm hai động tác cho bài hát: `swim`, `fly` (`bipedAnim`). Script báo lỗi nếu sinh ra action mà rig không có. Các bài còn lại chưa có mốc (lời không có từ khóa động tác, cảnh không có bạn nhỏ như ducks / frogs / babyshark, hoặc `skidamarink` không có phụ đề) vẫn nhảy điệu chung; trong đó có các bài dùng trong cấp: macdonald, colors, weather, rain. Danh sách bài có mốc: chạy `node tools/song_cues.mjs`. Làm dần: thêm luật riêng trong `SPECIAL` của `tools/song_cues.mjs`.
4. **Ba đảo mới từ bài 2 của playlist "FED Tháng 1"** (video `HFNRMmG3tgY`, "Learn Verbs 2" của Maple Leaf Learning, 30 thẻ, mỗi thẻ 5,46 s). Video không chia nhóm, nên agent chia theo thứ tự thẻ thành 3 đảo × 10 từ: `verbs2a` Run & Play (run … play the piano), `verbs2b` Play & Ride (play the guitar … catch a ball), `verbs2c` My Day (fly a kite … take medicine). 19 từ trùng với đảo Action Words và dùng lại đúng id cũ; 11 từ mới (`vb_piano, guitar, baseball, golf, speak, draw, photo, jumprope, pizza, milk, medicine`) có cảnh hoạt hình mới trong `characters/verbs.tsx` (nền mới `kitchen`, `class`). Mốc thẻ nằm trong `DECKS` ở `content/topics/verbs.ts` (thay cho `at` trên từng từ và `FLASH_SEG`); `Flashcards.tsx` lấy bộ thẻ theo cấp bằng `deckOf(level.id)`.
5. **Luật đảo kiểu mới** (`same()` trong `islands.ts`): 3 cấp cùng `newItems`. `earlier()`, `TEACHABLE`, `wordsOf()` đã khử trùng lặp; màn đảo ghi "The same 10 words, new games". Deep link dev giờ nhận id có chữ số (`#dev-verbs2a-1-0`).

**Chưa kiểm chứng của đợt này**
- Agent không nghe được: 81 clip `how_*`, các clip `train_*`, `e_allaboard`, 77 clip của từ mới (từ, "He/She is …", "Let's …!") chưa ai nghe.
- Độ khớp động tác với tiếng hát: mốc tính từ phụ đề (chỉ có mốc cả dòng) và nhịp đếm; trên Chromium máy tính động tác đổi đúng mốc đã tính, nhưng chưa ai nghe để xác nhận mốc trùng với tiếng. Trên iPhone chưa thử.
- Thẻ biết nói của đảo mới: `verbs2a-1` phát video thật trên Chromium, thẻ đổi đúng mốc. `verbs2b-1`, `verbs2c-1` (video bắt đầu ở giây 65 / 120) trên Chromium không màn hình bị kẹt buffering như Action Words ★★/★★★, app tự chuyển sang giọng của mình sau 6 s; chưa thử trên iPhone.
- Video bài 2 là bản đăng lại của kênh "English For Kids" (người dùng đưa link này); nếu kênh gỡ video thì đổi `VERBS2` trong `verbs.ts` sang bản khác cùng nội dung (mốc có thể lệch).
- Trò `train` mới thử kéo bằng chuột trên Chromium, chưa thử ngón tay trên iPhone.
- 11 cảnh động từ mới do subagent vẽ; điểm yếu nó tự nêu: gậy bóng chày co ngắn 0,1 s khi vung qua trước mặt, bóng golf mới tự hiện, miếng pizza bị cắn tự lành khi tay chạm đĩa, mực nước trong cốc thuốc không đổi.

## Việc kế tiếp

1. Người dùng / Miu thử v11 trên iPhone: tiếng Anh hướng dẫn có dễ hiểu không, động tác bài hát có khớp không, trò tàu kéo có mượt không.
2. Người dùng / Miu thử 3 đảo video trên iPhone, rồi làm đợt 2 (đảo 4–6: Grocery Store, Apples On My Head, Sweet Treats) theo [dao-video-noodle.md](dao-video-noodle.md).
3. Thêm mốc động tác cho các bài hát còn thiếu (danh sách ở trên).
4. Việc cũ còn treo: cảnh riêng cho từ thời tiết, ảnh thật và tiếng kêu của con vật mới, `story`, "Can it fly?".

## Đợt 2026-12-11 (làm một mạch, người dùng cho phép)

Người dùng chốt: mở hết các đảo còn lại trong một đợt (không chờ duyệt từng đảo), thêm Góc chơi, thêm nhiều bài hát YouTube, Miu đang tập đọc (nên cấp ★★★ có `readPick`). Phần việc được chia cho 7 subagent chạy song song rồi phiên chính ghép; quy ước chung của đợt nằm ở các file `src/styles/<đảo>.css` và trò mẫu `activities/Peekaboo.tsx`.

- 17 loại trò mới: `peekaboo, paint, whatColor, mixColor, catch, feed, sort, puzzle, shapeSorter, hideSeek, weatherWheel, dressUp, readPick, yesNo, bingo, oddOne, quickfire`. Tất cả chỉ dùng **chạm**, thiết kế cho điện thoại dọc trước.
- Từ mới: 11 màu, 14 món ăn, 10 đồ chơi, 6 hình, 3 vị trí (in/on/under), 7 từ thời tiết, 10 món quần áo, 8 con vật. Khoảng 470 clip giọng đọc mới.
- Hình đồ vật: thư viện clay `src/characters/things/` (`THING[id]`). 8 con vật mới là rig có khớp thật (`characters/more.tsx`). Bạn nhỏ mặc được quần áo (`<Wearing>` trong `Biped.tsx`/`Kid.tsx`, đồ gắn vào xương).
- Sửa lỗi gốc của các lần robot treo ngẫu nhiên: trong `lib/audio.ts`, clip bị một lệnh `play()` mới ngắt thì không bao giờ resolve, nên `await play()` treo. Giờ `cut()` resolve clip đang phát dở.

## Kéo thả (2026-12-11, sau v8)

Người dùng muốn thao tác kéo thay cho bấm chọn. Đã đổi: `puzzle` (kéo mảnh từ khay vào ô trên bảng có hình mờ), `feed` (kéo món vào con vật), `catch` (kéo giỏ qua lại để hứng, né thứ khác), `shapeSorter` (kéo khối vào hộp), `sort` (kéo vật vào giỏ/nhà), `dressUp` (kéo đồ lên người bạn nhỏ), `hideSeek` (kéo đồ chơi tới chỗ in/on/under). Trừ `catch`, chạm vẫn dùng được như cách dự phòng. Phần kéo dùng chung nằm ở `activities/drag.ts`. Chạm vào Foxy thì nghe lại lời hướng dẫn (từ v11 là tiếng Anh; `catch` đã bị xóa). **Chưa thử kéo bằng ngón tay trên iPhone thật**, mới thử bằng chuột trong Chromium; 10 clip mới chưa ai nghe. Chưa đổi: `paint`, `mixColor` (vẫn bấm chọn hũ sơn).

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
