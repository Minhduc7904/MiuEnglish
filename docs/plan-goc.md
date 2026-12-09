# Kế hoạch: bộ kiến thức đa dạng + nhiều dạng câu hỏi cho Foxy English

## Context
App hiện tại ([app/](app/)) chỉ có chủ đề Animals (11 từ), và luồng bài học bị viết cứng cho con vật trong [app/src/screens/Lesson.tsx](app/src/screens/Lesson.tsx) với 5 bước: Learn → Find → Move → Match → Reward.

Người dùng muốn mở rộng theo hai hướng:
- **Nhiều chủ đề kiến thức:** hoạt động cơ thể (đứng lên, ngồi xuống, nhảy…), số đếm, con vật, bộ phận cơ thể, màu sắc, và các chủ đề khác.
- **Nhiều dạng câu hỏi:** How many…?, What is this?, Where is the nose?…

Kế hoạch này được viết để Fable 5.2 thực thi. Phần A là **nội dung kiến thức** cần nhập vào dữ liệu. Phần B là **kiến trúc + các bước triển khai**.

**Giả định:**
- Bé 4–8 tuổi, bám khung Cambridge Pre A1 Starters, phần nâng cao lấy từ A1 Movers.
- Số đếm 1–10 trước, 11–20 sau.
- Thứ tự ưu tiên theo lời người dùng: hoạt động → số → con vật → bộ phận cơ thể → màu sắc → các chủ đề khác.

**Yêu cầu bất biến (người dùng đã chốt từ trước):**
- Mọi nhân vật đều là SVG rig cùng phong cách clay. Chuyển động phải đến từ **xoay khớp thật**, không lấy hình tĩnh rồi cho trượt hay nảy.
- Giọng đọc được thu sẵn thành mp3:
  - tiếng Anh: edge-tts, giọng Ava dạy từ, giọng Ana là giọng của Foxy;
  - tiếng Việt: skill VieNeu-TTS, giọng "Ngọc Huyền".
- Không dùng emoji làm icon.
- Giữ nguyên tiến độ đã lưu: key `foxy.app.v1` và các id từ cũ.

---

## PHẦN A0 — Cấu trúc 3 sao = 3 độ khó (áp dụng cho MỌI đảo)

Mỗi đảo có 3 cấp ★ / ★★ / ★★★. **Mỗi cấp mở thêm từ mới và ít nhất một trò chơi mới.** Ba ngôi sao của đảo nghĩa là bé đã qua 3 cấp, không phải điểm thành tích.

**Mỗi cấp là một bài khoảng 6–8 phút:**
1. Làm quen với 4–8 từ mới (`learn`).
2. Chơi 2 trò với từ mới, trong đó có 1 trò **mới lần đầu xuất hiện** ở cấp này.
3. Một bước vận động hoặc bài hát.
4. Ôn trộn: từ mới cùng từ của các cấp trước (học xoắn ốc, từ cũ cũng được dùng làm phương án nhiễu).
5. Nhận sao của cấp.

**Mở khóa:**
- ★ của đảo kế tiếp mở khi xong ★ của đảo trước, để bé đi rộng qua nhiều chủ đề trước.
- ★★ mở khi xong ★ của cùng đảo; ★★★ mở khi xong ★★.
- Phụ huynh có thể mở tất cả.

**Hiển thị:**
- Trên bản đồ, mỗi đảo có 3 sao rỗng hoặc đầy.
- Bấm vào đảo sẽ mở một con đường 3 chặng; mỗi chặng ghi tên các từ mới và hình nhỏ của trò chơi mới.
- Nếu bé hoàn thành một cấp mà không sai lần nào, chặng đó có thêm viền "hoàn hảo" lấp lánh.

| Đảo | ★ Cấp 1 — từ mới · trò mới | ★★ Cấp 2 — từ mới · trò mới | ★★★ Cấp 3 — từ mới · trò mới |
|---|---|---|---|
| **1. Move your body** | stand up, sit down, jump, clap, wave, hands up, hands down · `copyMe`, `find` (thẻ động tác) | turn around, touch your toes, stomp, nod, shake your head, run, walk · `simonSays`, `rhythm` ("Clap three times!") | hop, dance, stretch, sleep, wake up, march, wiggle, freeze; "What is he doing? He is jumping." · `whatDoing`, Freeze-dance (nhạc tắt thì đứng im), "If You're Happy" |
| **2. Numbers** | 1–5 · `howMany` (≤5), `find` ô số | 6–10, "Show me … fingers" · `balloonPop` đếm, `connectDots` 1–10, "Five Little Monkeys" | 11–20, more / less, "How old are you? I'm five." · `follow` đường số, "Which has more?", `rhythm` đếm |
| **3. Animals** | cat, dog, duck, cow, pig (bài "Pets & Farm" cũ) · `learn`, `find`, `copyMe`, `match`, `sound` | bird, fish, frog, monkey, lion, elephant (bài "Wild Friends" cũ) · `peekaboo`, `yesNo` ("Is it a…?") | rabbit, horse, sheep, chicken, tiger, bear, mouse, giraffe; "Can it fly?", "Where does it live?" · `sort` (nơi sống), `puzzle`, "Old MacDonald" |
| **4. My Body & Feelings** | head, hair, eyes, ears, nose, mouth · `whereIs`, "Touch your…!" | face, teeth, neck, shoulders, arms, hands, fingers, tummy · "Head, Shoulders…", `howMany` (eyes, fingers) | legs, knees, feet, toes + happy, sad, angry, scared, tired, hungry, surprised · "How do you feel?", `build` (rô-bốt) |
| **5. Colors** | red, blue, yellow, green · `find` màu, `whatIs` màu, `balloonPop` màu | orange, purple, pink, brown; "What color is the frog?" · `paint`, `catch` | black, white, grey; trộn màu (red + yellow = orange) · pha màu trong hũ sơn, tô theo số, `sort` theo màu |
| **6. Yummy Food** | apple, banana, orange, grapes, carrot · `feed`, `howMany` táo | bread, egg, milk, juice, rice, watermelon; "I like / I don't like" · `catch`, `sort` (giỏ picnic) | cake, ice cream, pizza; "Do you like…? Yes, I do." "I'm hungry!" · `story` picnic, `bingo` |
| **7. Toys & Shapes** | ball, doll, teddy bear, car, kite · `find`, `peekaboo` (đồ chơi có rig: xe lăn bánh, diều bay) | circle, square, triangle, rectangle, star, heart; big, small · `shapeSorter`, `build` | train, robot, blocks, puzzle, balloon; in, on, under · `hideSeek`, "Row Your Boat" |
| **8. Weather & Clothes** | sunny, rainy, windy, snowy · Weather wheel, "Rain Rain Go Away" | hat, coat, T-shirt, shorts, shoes, socks · `dressUp` | dress, boots, umbrella, scarf; cloudy, hot, cold; "It's cold. Put on your coat!" · `dressUp` theo thời tiết, `sort` theo mùa, "Twinkle Twinkle" |
| **9. Treasure Review** | ôn các từ đến hạn SRS · trộn các dạng hỏi | `bingo` trên toàn bộ từ đã học | `quickfire` 60 giây + `story` |

Bốn con vật zebra, hippo, snake, crocodile để dành làm **đảo bonus** sau này, vì cần rig mới.

## PHẦN A — Bộ kiến thức (nhập vào `app/src/content/topics/*.ts`)

Mỗi mục có các trường `id`, `en`, `vi`, (`plural`), `art`, (`tags`).

### A1. Actions / TPR — "Move your body!"

Trong bảng: **Rig action** là tên động tác viết cho Kid / Foxy trong `bipedAnim`.

| id | en (lệnh) | vi | Rig action |
|---|---|---|---|
| stand | Stand up! | Đứng lên | standUp (từ ngồi → đứng) |
| sit | Sit down! | Ngồi xuống | sitDown (gập hông và gối, mông chạm đất) |
| jump | Jump! | Nhảy lên | jump (đã có) |
| clap | Clap your hands! | Vỗ tay | clap (2 tay chụm trước ngực, lặp lại) |
| wave | Wave your hand! | Vẫy tay | wave (đã có) |
| turn | Turn around! | Xoay một vòng | turn (thân lật scaleX qua 0, có nhìn lưng) |
| toes | Touch your toes! | Chạm ngón chân | touchToes (cúi gập, tay chạm bàn chân) |
| up | Hands up! | Giơ tay lên | handsUp |
| down | Hands down! | Bỏ tay xuống | handsDown |
| stomp | Stomp your feet! | Dậm chân | stomp (nhấc từng chân, dậm, có bụi) |
| nod | Nod your head! | Gật đầu | nod |
| shake | Shake your head! | Lắc đầu | shakeHead |
| *Level 2* | | | |
| run | Run! | Chạy | runInPlace |
| walk | Walk! | Đi bộ | walkInPlace |
| hop | Hop on one foot! | Nhảy lò cò | hop (co 1 chân) |
| dance | Dance! | Nhảy múa | dance (có rồi trong cheer, làm riêng) |
| stretch | Stretch! | Vươn vai | stretch |
| sleep | Go to sleep! | Đi ngủ | sleep (nghiêng đầu, nhắm mắt, "Zzz") |
| wake | Wake up! | Thức dậy | wakeUp |
| march | March! | Đi đều | march |
| wiggle | Wiggle! | Lắc lư | wiggle |
| freeze | Freeze! | Đứng im | freeze (dừng hẳn) |

**Mẫu câu:**
- Lệnh: "Stand up!".
- Level 2, hỏi đáp: "What is he doing?" → "He is jumping."
- Kết hợp với số: "Clap three times!"

### A2. Numbers — "Count with me!"

- **1–10:** one, two, three, four, five, six, seven, eight, nine, ten (một … mười).
- **11–20 (level 2):** eleven … twenty.
- **Đồ vật để đếm** (đã có hoặc làm thêm ở phần Props): con vật, táo, bóng, sao, bóng bay, ngón tay.
- **Mẫu câu:**
  - "How many cats?" → "Three cats!"
  - "Show me five!"
  - "What number is this?"
  - "Count with me: one, two, three…"
  - "Which has more?"
  - "Clap two times!"
  - "I am five." (tuổi)

### A3. Animals (mở rộng từ 11 → 23)

- **Đã có (11):** cat, dog, duck, cow, pig, bird, fish, frog, monkey, lion, elephant.
- **Thêm, ưu tiên các con tái dùng rig có sẵn:**

| id | vi | rig dùng lại | tiếng kêu / đặc điểm |
|---|---|---|---|
| rabbit | con thỏ | quad + nhảy kiểu ếch | hop |
| horse | con ngựa | quad (cow body, chân dài) | Neigh!, gallop |
| sheep | con cừu | quad + thân lông xù (dùng `fluff()`) | Baa! |
| chicken | con gà | Bird rig | Cluck cluck! |
| tiger | con hổ | lion spec, không bờm, có sọc | Roar! |
| bear | con gấu | quad to, tai tròn | Grr! |
| mouse | con chuột | quad nhỏ, đuôi dài | Squeak! |
| zebra | ngựa vằn | horse + sọc (clipPath) | — |
| giraffe | hươu cao cổ | quad + thêm xương cổ `neck1..3` | — |
| hippo | hà mã | elephant spec, bỏ vòi | — |
| snake | con rắn | rig mới: chuỗi đốt uốn sóng như cá | Hiss! |
| crocodile | cá sấu | rig mới: quad thấp + hàm dài mở được | Snap! |

- **Mẫu câu:**
  - "What is this?" → "It's a cat."
  - "Is it a dog?" → "Yes / No."
  - "What does the cow say?" → chọn con vật theo tiếng kêu.
  - "Which animal can fly / swim / jump?" (cấu trúc *can*)
  - "Where does it live?" (farm / jungle / sea / pond)
  - "Is it big or small?"

### A4. Body parts — "Where is your nose?"

- **Phần mặt:** head, hair, face, eyes, ears, nose, mouth, teeth.
- **Phần thân:** neck, shoulders, arms, hands, fingers, tummy, legs, knees, feet, toes.
- **Tiếng Việt:** đầu, tóc, mặt, mắt, tai, mũi, miệng, răng, cổ, vai, cánh tay, bàn tay, ngón tay, bụng, chân, đầu gối, bàn chân, ngón chân.
- Ghi rõ số ít và số nhiều (eye/eyes, foot/feet, tooth/teeth).
- **Mẫu câu:**
  - "Where is the nose?" → bé chạm đúng chỗ trên nhân vật Kid.
  - "Touch your nose!" → Kid dùng tay chạm mũi mình (IK cánh tay), bé làm theo.
  - "What is this?" → một bộ phận phát sáng, bé chọn từ.
  - "How many eyes / fingers?" (kết hợp với số)
  - Bài hát "Head, shoulders, knees and toes": bài dân gian, không vướng bản quyền, Kid chạm lần lượt từng bộ phận theo nhạc.

### A5. Colors — "What color is it?"

- **Màu:** red, blue, yellow, green, orange, purple, pink, brown, black, white (+ grey ở level 2).
- **Tiếng Việt:** đỏ, xanh dương, vàng, xanh lá, cam, tím, hồng, nâu, đen, trắng (xám).
- **Liên tưởng màu với vật thật** (dùng cho câu hỏi kết hợp):
  - apple → red, banana → yellow, leaf / frog → green, sky / sea → blue
  - orange → orange, grapes → purple, pig → pink, bear → brown
  - zebra → black and white, elephant → grey
- **Mẫu câu:**
  - "What color is it?" → "It's red."
  - "Show me red!" / "Find something blue!"
  - "What color is the frog?"
  - "Color the cat orange!" (tô màu)
  - "Pop the red balloons!" → "How many red balloons?"

### A6. Ba đảo mở thêm (chơi được đầy đủ, không chỉ là "sắp ra mắt")

**Đảo 6 — Yummy Food** (cảnh: chợ/bếp ngoài trời)
- **Từ:** apple, banana, orange, grapes, watermelon, carrot, bread, egg, milk, juice, cake, ice cream, rice, pizza.
- **Tiếng Việt:** táo, chuối, cam, nho, dưa hấu, cà rốt, bánh mì, trứng, sữa, nước ép, bánh ngọt, kem, cơm, pizza.
- **Mẫu câu:**
  - "I like apples." / "I don't like carrots."
  - "Do you like cake?" → "Yes, I do / No, I don't."
  - "Feed the monkey a banana!"
  - "What color is the banana?" (kết hợp với Colors)
  - "How many apples?" (kết hợp với Numbers)
  - "I'm hungry!"
- **Trò chơi chính:** Feed the animal (kéo thả) và Picnic basket (sắp xếp đồ ăn).

**Đảo 7 — Toys & Shapes** (cảnh: phòng đồ chơi)
- **Đồ chơi:** ball, doll, teddy bear, car, train, kite, robot, blocks, balloon, puzzle.
- **Hình khối:** circle, square, triangle, rectangle, star, heart.
- **Kích cỡ:** big, small, long, short.
- **Vị trí:** in, on, under (Starters).
- **Tiếng Việt:** bóng, búp bê, gấu bông, ô tô, tàu hoả, diều, rô-bốt, khối xếp hình, bóng bay, xếp hình; tròn, vuông, tam giác, chữ nhật, ngôi sao, trái tim; to, nhỏ, dài, ngắn; trong, trên, dưới.
- **Mẫu câu:**
  - "Where is the ball?" → "It's under the table."
  - "Put the teddy in the box!"
  - "Find the big circle!"
  - "This is my robot."
- **Trò chơi chính:** Hide & Seek (in/on/under), Shape sorter (thả hình đúng lỗ), Build a robot (ghép hình khối).

**Đảo 8 — Weather & Clothes** (cảnh: trời đổi nắng/mưa/gió/tuyết, bốn mùa)
- **Thời tiết:** sunny, rainy, windy, snowy, cloudy, hot, cold.
- **Quần áo:** hat, coat, T-shirt, shorts, dress, shoes, socks, boots, umbrella, scarf.
- **Tiếng Việt:** nắng, mưa, gió, tuyết, nhiều mây, nóng, lạnh; mũ, áo khoác, áo phông, quần đùi, váy, giày, tất, ủng, ô, khăn quàng.
- **Mẫu câu:**
  - "What's the weather like?" → "It's rainy!"
  - "Put on your hat!"
  - "It's cold. Put on your coat!"
  - "Is it sunny?"
- **Trò chơi chính:** Dress up Kid (mặc đồ hợp thời tiết, trên rig Kid có các lớp quần áo) và Weather wheel (quay vòng, cảnh nền đổi theo thời tiết).

### A6b. Nội dung lồng vào các đảo có sẵn

- **Feelings** (đưa vào đảo My Body, làm bằng biểu cảm của Kid):
  - từ: happy, sad, angry, scared, tired, hungry, surprised;
  - mẫu câu: "How do you feel?" → "I'm happy!", "Is he sad?"
- **Greetings** (mở đầu mỗi buổi bằng "Hello song" và kết thúc bằng "Goodbye song"):
  - hello, goodbye, good morning, thank you, please, "My name is…", "How are you?" → "I'm fine, thank you!"

### A6c. Âm nhạc nhẹ nhàng & bài hát

**1. Nhạc nền mỗi đảo** (tự sinh bằng WebAudio, không lo bản quyền, file rất nhẹ)
- Một "music box" chơi giai điệu ngũ cung chậm (70–90 BPM). Mỗi đảo có tiếng nhạc cụ riêng:
  - Animals: marimba;
  - Numbers: xylophone;
  - Body: ukulele pluck;
  - Colors: celesta;
  - Food: steel-drum mềm;
  - Toys: hộp nhạc;
  - Weather: tiếng chuông kèm mưa/gió nền;
  - bản đồ: pad + sóng biển nhẹ.
- Tự giảm còn khoảng 25% âm lượng khi Foxy hoặc từ vựng đang phát (ducking), và giảm hẳn ở màn đếm ngược vận động.
- Âm lượng mặc định thấp. Có nút loa bật/tắt nhạc trên TopBar, thanh âm lượng trong Góc ba mẹ, và lưu lựa chọn vào store.
- Tuỳ chọn thay bằng file nhạc CC0 (OpenGameArt hoặc Pixabay Music, kèm ghi nguồn trong credits) nếu người dùng thích nhạc thật hơn. Kiến trúc `music.ts` hỗ trợ cả hai nguồn.

**2. Bài hát thiếu nhi (đều là bài dân gian, public domain)** — chạy trong activity `song` dạng karaoke:
- giai điệu chơi bằng music box;
- lời hiện từng chữ và sáng lên theo nhịp;
- giọng Ana đọc lời theo nhịp (TTS không hát được, nên dùng nhịp đọc kiểu chant);
- Kid và các con vật làm động tác theo lời.

| Bài | Đảo | Động tác |
|---|---|---|
| Hello / Goodbye song | mở đầu / kết thúc mọi buổi | wave |
| If You're Happy and You Know It | Move / Body | clap, stomp, nod |
| Head, Shoulders, Knees and Toes | Body | touch:* (IK) |
| Old MacDonald Had a Farm | Animals | con vật kêu và nhảy theo từng đoạn |
| Five Little Monkeys | Numbers | khỉ nhảy trên giường, đếm lùi 5→1 |
| Ten Little Fingers (đếm 1–10) | Numbers | hand n |
| Twinkle Twinkle Little Star | Shapes / Weather | ngôi sao lấp lánh |
| Rain Rain Go Away | Weather | cảnh mưa → nắng |
| Row, Row, Row Your Boat | Toys | thuyền lắc nhẹ |

- **Hiệu ứng âm thanh mềm hơn:** thay các tiếng sfx "bíp" hiện tại bằng tiếng chuông, marimba, pop êm, sinh bằng WebAudio với envelope mềm, cùng giọng (key) với nhạc nền.

### A7. Danh mục dạng câu hỏi (dùng chung cho mọi chủ đề)

| type | Câu mẫu | Bé làm gì | Chủ đề áp dụng |
|---|---|---|---|
| `learn` | (giới thiệu) | chạm để nghe từ, câu mẫu, nghĩa tiếng Việt | tất cả |
| `find` | Find the ___! / Show me ___! | nghe rồi chọn 1 trong 3–4 hình | tất cả |
| `whatIs` | What is this? / What color is it? | nhìn hình rồi chọn **chữ** (có đọc to) | tất cả |
| `yesNo` | Is it a dog? / Is it red? | bấm Yes hoặc No | animals, colors, numbers |
| `howMany` | How many ___? | chạm từng vật (đọc to one, two…) rồi chọn số | numbers × animals/food/colors/body |
| `whereIs` | Where is the nose? | chạm đúng vùng trên Kid hoặc con vật | body, animals (Where is the elephant's trunk?) |
| `copyMe` | Touch your nose! / Jump like a frog! | Kid hoặc con vật làm mẫu, bé làm theo, đếm ngược | actions, body, animals |
| `simonSays` | Simon says jump! / Jump! | có "Simon says" thì bé làm rồi bấm Done, không có thì bấm Freeze | actions, body |
| `whatDoing` | What is she doing? | Kid làm động tác, bé chọn cụm từ | actions (level 2) |
| `sound` | What does the cow say? | nghe tiếng kêu rồi chọn con vật | animals |
| `paint` | Color the cat orange! | chọn hũ màu rồi chạm vào nhân vật để tô | colors |
| `match` | Match the pairs! | lật thẻ ghép hình với chữ (đã có) | tất cả |
| `oddOne` | Which one is different? | chọn vật khác loại | level 2 |
| `song` | Head, shoulders… | xem và làm theo chuỗi động tác | body, numbers |
| `reward` | You did it! | sao + sticker | — |

### A8. Trò chơi tương tác nâng cao (ngoài các dạng hỏi đáp ở A7)

Mỗi trò là một activity dùng chung cho nhiều chủ đề. Mọi vật thể đều là rig hoặc prop, phản ứng bằng cử động thật.

| type | Trò chơi | Cách chơi | Chủ đề |
|---|---|---|---|
| `balloonPop` | Bắn bóng bay | bóng bay trôi lên với tốc độ khác nhau, nghe "Pop the red / three / cat balloons!" rồi chạm đúng bóng; nổ bóng thì con vật rơi xuống bằng dù | colors, numbers, animals |
| `feed` | Cho thú ăn | kéo đồ ăn vào miệng con vật; con vật há miệng nhai (xương `mouth`), xoa bụng; "The monkey likes bananas!" | food, animals, colors |
| `catch` | Hứng đồ | kéo giỏ qua lại để hứng đúng loại vật đang rơi ("Catch the apples!"), sai thì vật nảy đi | food, colors, numbers |
| `sort` | Phân loại | kéo con vật về nhà (farm / sea / jungle), đồ ăn vào giỏ đúng màu, quần áo vào đúng mùa | animals, colors, clothes |
| `hideSeek` | Trốn tìm | con vật trốn sau bụi cây, hộp, bàn; nghe "Where is the cat?", chạm chỗ trốn thì con vật ló ra; level 2 trả lời in / on / under | animals, toys |
| `peekaboo` | Chú chuột chũi | con vật thò lên từ các lỗ (đập chuột chũi nhưng nhẹ nhàng), chạm đúng con được gọi tên | animals, body, colors |
| `dressUp` | Mặc đồ | kéo quần áo lên Kid; quần áo bám theo khớp xương nên Kid cử động vẫn mặc đúng | clothes, weather, colors |
| `paint` | Tô màu | (đã có ở A7) thêm bản "tô theo số": 1 = red, 2 = blue… | colors, numbers |
| `connectDots` | Nối điểm | nối 1 → 10 đọc to từng số, hiện ra hình con vật rồi con vật sống dậy chạy đi | numbers, animals |
| `puzzle` | Ghép hình | kéo 3–6 mảnh khớp lại thành con vật, ghép xong thì con vật nhảy ra | animals, toys |
| `shapeSorter` | Thả hình | kéo hình vào đúng lỗ, nghe tên hình | shapes |
| `build` | Lắp rô-bốt | chọn hình theo lệnh "Use a circle for the head!" rồi rô-bốt vẫy tay | shapes, body, colors |
| `rhythm` | Gõ trống theo nhịp | gõ trống đúng số lần ("Beat the drum four times!") theo nhạc nền, có đếm | numbers, music |
| `follow` | Đường đi | dẫn con vật đi theo đường số (1,2,3…) hoặc theo màu tới đích | numbers, colors |
| `story` | Truyện tranh ngắn | 4–6 khung hình có thoại (ví dụ "Foxy goes to the farm"), mỗi khung có 1 câu hỏi nhanh | trộn |
| `bingo` | Bingo nhỏ | bảng 3×3 hình, nghe từ rồi đánh dấu, đủ hàng thì thắng | ôn tập |
| `quickfire` | Thử thách 60 giây | trộn các câu hỏi nhanh, thanh thời gian mềm, không có thua | ôn tập |

**Nguyên tắc tương tác:**
- Kéo thả dùng Pointer Events và có "nam châm" hút về đích gần nhất.
- Vùng chạm lớn (≥ 56px với bé).
- Không có đồng hồ ép thời gian ở level 1.
- Mỗi bài trộn khoảng 50% trò "học" và 50% trò "chơi/vận động", không có 2 bước tĩnh liên tiếp.

**Phản hồi chung cho mọi dạng câu hỏi:**
- Trả lời đúng: con vật hoặc Kid nhảy `cheer`, đọc câu trả lời đầy đủ ("Yes! Three cats!"), cộng sao, ghi SRS.
- Trả lời sai: đọc tên vật bé đã chọn, Foxy làm `oops`, cho thử lại, không trừ điểm.

---

## PHẦN B — Kiến trúc & các bước triển khai

### B0. Hiện trạng cần biết (đọc trước khi sửa)

- Bộ khung rig:
  - [app/src/rig/Rig.tsx](app/src/rig/Rig.tsx): component `<B>` cho từng xương và `Rig`;
  - [app/src/rig/core.ts](app/src/rig/core.ts): các hàm chuyển động `legCycle`, `arc`, `bell`, `blink`, `strideSpeed`, `ease`;
  - [app/src/rig/animators.ts](app/src/rig/animators.ts): `quadAnim`, `bipedAnim`, `frogAnim`, `birdAnim`, `duckAnim`, `fishAnim`.
- Nhân vật:
  - [app/src/characters/Quadruped.tsx](app/src/characters/Quadruped.tsx): spec `QSpec` cho thú bốn chân;
  - [app/src/characters/Biped.tsx](app/src/characters/Biped.tsx): spec `BSpec` cho fox và monkey;
  - [app/src/characters/Others.tsx](app/src/characters/Others.tsx): frog, bird, duck, fish;
  - [app/src/characters/parts.tsx](app/src/characters/parts.tsx): các mảnh dùng chung `Eyes`, `Mouth`, `Capsule`, `CapO/CapF`, `Tube`, `blob`, `fluff`, `Dust`, `Rings`;
  - [app/src/characters/index.tsx](app/src/characters/index.tsx): bảng `CHARS`, component `<Animal>`, khung `BOX`.
- Cảnh nền:
  - [app/src/scenes/scenes.tsx](app/src/scenes/scenes.tsx): 6 cảnh;
  - [app/src/scenes/Stage.tsx](app/src/scenes/Stage.tsx): cuộn nền theo tốc độ bước chân.
- Dữ liệu và trạng thái:
  - [app/src/data/lessons.ts](app/src/data/lessons.ts): `VI`, `MOVES`, `LESSONS`, `COMING`;
  - [app/src/lib/store.ts](app/src/lib/store.ts): `srs` / `done` / `stickers`, key `foxy.app.v1`;
  - [app/src/lib/audio.ts](app/src/lib/audio.ts): `play(...clips)`, `vi()`, `sfx`, `useClip`, `isFoxy`.
- Giao diện:
  - [app/src/screens/Lesson.tsx](app/src/screens/Lesson.tsx): `Learn`, `Find`, `Move`, `Match`, `Reward`, `LessonScreen`;
  - [app/src/screens/Home.tsx](app/src/screens/Home.tsx): bản đồ đảo;
  - [app/src/components/ui.tsx](app/src/components/ui.tsx): `Btn`, `Icon`, `TopBar`, `Coach`, `Stars`, `Confetti`, `Sea`;
  - [app/src/styles/app.css](app/src/styles/app.css).
- Công cụ kiểm tra:
  - [app/shot.mjs](app/shot.mjs), [app/flow.mjs](app/flow.mjs), [app/icon.mjs](app/icon.mjs);
  - trang `#gallery`;
  - deep link `#dev-<lesson>-<step>` trong [app/src/App.tsx](app/src/App.tsx).

### B1. Bước 0 — Chuyển sang "content engine" (chưa thêm nội dung mới)

Mục tiêu: Animals vẫn chạy y như cũ, nhưng bài học được dựng từ dữ liệu.

1. **`src/content/types.ts`:**
   - `ArtRef = {k:'animal',id} | {k:'kid',part?,mood?} | {k:'prop',id,color?} | {k:'number',n} | {k:'swatch',color}`.
   - `Item = {id, topic, en, plural?, vi, art: ArtRef, sound?, tags?: {color?, can?: string[], home?, count?}}`.
   - `Activity = {type, items: string[], n?, opts?}`.
   - `Level = {id: '<island>-<1|2|3>', stars: 1|2|3, newItems: string[], reviewFrom: 'prev' | 'all', steps: Activity[], newGame: ActivityType}`.
   - `Island = {id, title, vi, tone, host: ArtRef, scene, music, levels: [Level, Level, Level]}`. Toàn bộ nội dung lấy theo bảng A0.
   - Bước ôn trộn trong mỗi cấp lấy `newItems` của cấp này cộng 3–4 item ngẫu nhiên từ các cấp trước.
2. **`src/content/topics/animals.ts`:** chuyển `VI` và `MOVES` sang đây. **Giữ nguyên id** cat, dog… để tiến độ cũ vẫn dùng được.
3. **`src/content/islands.ts`:** thay `LESSONS` / `COMING`. Thứ tự đảo:
   1. Move your body
   2. Numbers
   3. Animals (gồm 2 bài cũ)
   4. My Body & Feelings
   5. Colors
   6. Yummy Food
   7. Toys & Shapes
   8. Weather & Clothes
   9. Treasure Review

   Bản đồ 9 đảo: dùng bố cục quần đảo cuộn ngang, có thuyền của Foxy đi giữa các đảo. Trên điện thoại thì cuộn dọc.
4. **`src/components/Art.tsx`:** `<Art art={ArtRef} action? still?/>` dẫn tới `Animal`, `Kid`, `Prop`, `NumberTile` hoặc `Swatch`.
5. **Tách activity:**
   - Chuyển `Learn`, `Find`, `Move`, `Match`, `Reward` từ `Lesson.tsx` sang `src/activities/*.tsx`.
   - Đổi `WordId` thành `Item`, render bằng `<Art>`.
   - `LessonScreen` đọc `lesson.steps` và đặt nhãn bước theo `type`.
6. **`store.ts`:**
   - `srs` / `stickers` đổi kiểu sang `string` id, dữ liệu cũ vẫn đọc được;
   - `done` dùng key là level id, giá trị `{at, perfect}`;
   - **chuyển dữ liệu cũ:** `done.pets` thành `animals-1`, `done.wild` thành `animals-2`;
   - hàm `islandStars(id)` trả về số cấp đã xong (0–3), `levelOpen(levelId)` áp đúng quy tắc mở khóa ở A0;
   - album nhóm theo chủ đề.
   - Màn Reward hiện **sao của cấp vừa xong** (sao thứ 1/2/3 bay vào bảng tên đảo), cộng thêm viền "hoàn hảo" nếu bé không sai lần nào. Bỏ cách tính 1–3 sao theo số lần sai như hiện nay.
7. **Thêm `data-correct` khi `import.meta.env.DEV`** trên lựa chọn đúng, để `flow.mjs` tự chơi được mọi dạng câu hỏi.

**Xong khi:** `npx tsc -b` sạch, và `node flow.mjs` chơi hết Animals mà không có lỗi console.

### B2. Bước 1 — Nhân vật Kid + hoạt động cơ thể (A1)

1. **Kid** (`src/characters/Kid.tsx`) dùng `Biped`:
   - mở rộng `BSpec` thêm tóc, áo, quần, giày;
   - 2 bảng màu: bé trai và bé gái; Parent có tuỳ chọn chọn bạn đồng hành.
2. **Thêm xương** vào `Biped` cho các động tác cần đến (sitDown, touchToes, turn, sleep…):
   - `spine` (cúi gập);
   - `back` (mặt lưng, dùng khi xoay người);
   - `handL` / `handR`.
3. **Thêm các action của bảng A1 vào `bipedAnim`** (dùng chung cho Foxy và monkey):
   - Mỗi action là xoay khớp, có `crouchAngle` để chân không trượt.
   - `turn` dùng scaleX của `root` qua 0, đổi sang nhóm `back` khi |sx|<0.
4. **Activities mới:**
   - `copyMe`: tổng quát hoá `Move`, dùng được cả Kid lẫn con vật;
   - `simonSays`: 6 lượt, khoảng 1/3 số lượt không có "Simon says";
   - `whatDoing`: level 2.
5. **Cảnh mới `playground`** trong `scenes.tsx`.
6. **Audio:**
   - `act_<id>` (lệnh, giọng Ana);
   - `ss_<id>` ("Simon says jump!");
   - `ing_<id>` ("He is jumping." / "She is jumping.");
   - `vi_act_<id>` (giải thích tiếng Việt);
   - `e_freeze`, `e_done`.

### B3. Bước 2 — Số đếm (A2)

1. **Props** (`src/characters/props.tsx`, cùng phong cách clay, có prop `color`):
   - ô số 1–20 (`NumberTile`);
   - bàn tay giơ 0–5 ngón (`Hand n`);
   - ball, star, balloon, apple.
2. **`howMany`:**
   - cảnh có N vật xếp ngẫu nhiên, không chồng lên nhau;
   - bé chạm vào một vật thì vật đó nảy (`cheer`) và đọc `num_k`;
   - sau đó chọn đáp án trong 3 ô số;
   - level 1: N ≤ 5, level 2: N ≤ 10.
3. **`find` với số:** "Show me four!" → chọn ô số hoặc bàn tay.
4. **Ghép số với vận động:** "Clap three times!" (Kid vỗ đúng 3 lần, có đếm).
5. **Audio:**
   - `num_1..20`;
   - `hm_<plural>` ("How many cats?");
   - `cnt_<n>_<plural>` (chỉ tạo các cặp thực sự dùng; tool sinh audio tự liệt kê);
   - `show_<n>`, `clap_<n>`.

### B4. Bước 3 — Thêm con vật (A3)

1. Làm theo thứ tự rẻ nhất trước:
   - tái dùng spec có sẵn: chicken, tiger, bear, mouse, horse, zebra, hippo, sheep, rabbit;
   - cần thêm xương: giraffe (cổ);
   - rig mới hoàn toàn: snake, crocodile.
2. Mỗi con mới cần:
   - một spec;
   - một `move`;
   - một cảnh nền;
   - ảnh thật (tải từ Wikimedia bằng script đã có trong lịch sử dự án);
   - ghi nguồn vào `credits.json`.
3. **Activities mới:**
   - `sound`;
   - `yesNo` ("Is it a…?");
   - `whatIs` (chọn chữ);
   - bản level 2 của `yesNo` cho "can" và "where does it live".

### B5. Bước 4 — Bộ phận cơ thể (A4)

1. **Kid có vùng chạm (hotspot):**
   - mỗi bộ phận là một `<path data-part="nose">` trong suốt, có vùng chạm ≥ 44px;
   - khi chọn sai, bộ phận bé chạm phát sáng và đọc tên của nó.
2. **IK hai đoạn cho cánh tay** (`src/rig/ik.ts`, hàm `reach(shoulder, len1, len2, target)`). Action `touch:<part>` đặt bàn tay lên đúng toạ độ bộ phận.
3. **Activities:**
   - `whereIs`;
   - `copyMe` với "Touch your ___!";
   - `whatIs` với bộ phận phát sáng;
   - `howMany` với eyes, ears, fingers;
   - `song` "Head, shoulders, knees and toes": chuỗi `touch:*` theo nhịp, có 2 tốc độ.
4. **Audio:**
   - `part_<id>`;
   - `where_<id>` ("Where is the nose?" / "Where are the eyes?");
   - `touch_<id>`;
   - `song_hskt` (giọng Ana đọc theo nhịp, không cần nhạc bản quyền).

### B6. Bước 5 — Màu sắc (A5)

1. **Cho phép đổi màu nhân vật:**
   - `QSpec` / `BSpec` / props nhận `palette` override;
   - màu áo của Kid đổi được.
2. **Props:**
   - hũ sơn, bút sáp, vệt màu (splat), bóng bay theo màu;
   - đồ vật có màu thật (apple, banana, leaf, sun, sky).
3. **Activities:**
   - `whatIs` dạng màu ("What color is it?");
   - `find` ("Show me red!");
   - `yesNo` ("Is it blue?");
   - `paint` ("Color the cat orange!", tô theo từng vùng body, head, tail);
   - `howMany` với bóng bay theo màu ("How many red balloons?").
4. **Audio:**
   - `col_<id>`;
   - `show_<color>`;
   - `wc_<item>` ("What color is the frog?");
   - `its_<color>` ("It's green!");
   - `paint_<item>_<color>` (chỉ các cặp dùng thật).

### B6b. Âm nhạc (làm ngay sau Bước 0 vì mọi đảo đều dùng)

1. **`src/lib/music.ts`:**
   - Bộ sinh nhạc WebAudio: `startMusic(theme)`, `stopMusic()`, `setMusicVolume()`, `duck(on)`.
   - Mỗi theme gồm thang âm, nhạc cụ (sóng + envelope + lọc, ví dụ marimba = sine + tắt nhanh; music box = triangle + delay) và mẫu giai điệu/hợp âm.
   - Lặp vô hạn, có biến tấu ngẫu nhiên nhẹ để không nhàm.
   - Chỉ khởi động sau lần chạm đầu tiên (chính sách autoplay của trình duyệt).
2. **Ducking:** `play()` trong [app/src/lib/audio.ts](app/src/lib/audio.ts) gọi `duck(true)` khi phát và `duck(false)` khi xong.
3. **`src/lib/songs.ts`:**
   - Mỗi bài hát gồm nốt + nhịp + lời, có timestamp theo phách;
   - activity `song` hiện chữ karaoke và gọi action cho rig đúng phách;
   - audio lời đọc kiểu chant được sinh theo từng câu (`song_<id>_<line>`).
4. **`sfx` mới:** chuông, marimba, pop êm, đồng bộ cùng key với theme đang chạy.
5. **Store:** thêm `musicOn` và `musicVol`. TopBar có nút loa, Góc ba mẹ có thanh trượt âm lượng.

### B7. Bước 6 — Ba đảo mới (A6) + Feelings/Greetings + ôn tập trộn

1. **Yummy Food:**
   - props cho 14 món ăn;
   - activity `feed` (con vật có xương hàm nhai), `catch`, `sort`.
2. **Toys & Shapes:**
   - props đồ chơi và hình khối;
   - activity `hideSeek` (vị trí in/on/under), `shapeSorter`, `build`;
   - đồ chơi có rig nhỏ: ô tô lăn bánh, diều bay, rô-bốt vẫy tay.
3. **Weather & Clothes:**
   - cảnh nền đổi thời tiết bằng hạt mưa/tuyết và mây trôi;
   - Kid có lớp quần áo gắn vào xương;
   - activity `dressUp`, Weather wheel.
4. **Biểu cảm** cho `Eyes` / `Mouth`: thêm `mood` (vui, buồn, giận, sợ, mệt, ngạc nhiên), dùng xương lông mày `brows` và kiểu miệng.
5. **Bài ôn "Treasure Review":**
   - lấy từ đến hạn SRS ở **mọi chủ đề**;
   - trộn nhiều dạng câu hỏi và các trò `bingo` / `quickfire` / `story`.

### B7b. Trò chơi nâng cao (A8) — phân bổ vào từng bước

| Bước | Trò làm cùng |
|---|---|
| 1 (Actions) | `simonSays`, `rhythm` |
| 2 (Numbers) | `balloonPop`, `connectDots`, `follow` |
| 3 (Animals) | `peekaboo`, `puzzle`, `sort` (nơi sống) |
| 4 (Body) | `song` Head-Shoulders, `build` |
| 5 (Colors) | `paint` (tô theo số), `catch` |
| 6 (Food / Toys / Weather) | `feed`, `hideSeek`, `shapeSorter`, `dressUp`, `bingo`, `quickfire`, `story` |

**Thư viện dùng chung** (làm ở bước đầu tiên cần đến):
- `src/lib/drag.ts` (Pointer Events, nam châm hút, trả về khi thả sai);
- `src/components/Floaters.tsx` (vật trôi hoặc rơi theo vật lý đơn giản).

### B8. Sinh audio tự động (làm ở Bước 0, dùng lại cho mọi bước)

1. **`app/tools/lines.ts`:**
   - đi qua toàn bộ content và các activity;
   - xuất `tools/lines.json` dạng `[{file, text, lang:'en'|'vi', voice:'teach'|'foxy'}]`;
   - chạy bằng `npx tsx`, thêm devDependency `tsx`.
2. **`app/tools/gen_audio.py`:**
   - đọc `lines.json`, chỉ sinh **file còn thiếu** trong `public/audio`;
   - tiếng Anh bằng edge-tts (Python global, chạy **không** có cờ `-I`): giọng Ava (rate −25% cho từ, −15% cho câu) và giọng Ana cho lệnh, câu hỏi, lời khen;
   - tiếng Việt bằng VieNeu: `~/.local/vieneu/venv/Scripts/python -I ~/.claude/skills/vieneu-tts/scripts/vo.py kich-ban.txt out/ "Ngọc Huyền"`, rồi chuyển 48 kHz WAV sang 24 kHz MP3 bằng soundfile + scipy trong venv đó (giống lệnh đã dùng trước đây).
3. **`npm run audio:check`:** báo lỗi nếu code tham chiếu tới một clip không tồn tại.

### B9. Màn hình & UX

- **Bản đồ:**
  - đọc danh sách đảo từ `islands.ts`, mỗi đảo hiện 3 sao;
  - bấm vào đảo thì mở màn **Island** (`src/screens/Island.tsx`): cảnh đảo với con đường 3 chặng ★ / ★★ / ★★★;
  - mỗi chặng ghi số từ mới, hình nhỏ của trò mới, và có khóa hoặc viền "hoàn hảo";
  - nút lớn "Chơi tiếp" luôn trỏ tới cấp kế tiếp chưa xong.
- **Thanh bước** (`TopBar steps`) lấy nhãn tiếng Việt theo `type`, tối đa 6 bước một bài.
- **Album sticker:** có tab theo chủ đề.
- **Góc ba mẹ:**
  - bảng tiến độ nhóm theo chủ đề;
  - chọn bạn Kid (trai/gái);
  - chọn mức độ (Level 1 / Level 2).

### B10. Kiểm tra (mỗi bước đều phải qua)

1. `cd app && npx tsc -b && npm run audio:check && npm run build`.
2. `npx vite --port 5199` (chạy ngầm), rồi:
   - mở `#gallery` (mở rộng gallery để có Kid, mọi action và props) và chụp bằng `shot.mjs`, rồi **xem ảnh** xem có khớp hở hay nét vẽ lỗi không;
   - `#dev-<lesson>-<step>` cho từng activity mới, chụp ở cỡ 1180×820 và 390×800.
3. Mở rộng `flow.mjs` thành `flow.mjs <lessonId>`:
   - tự chơi bằng cách chọn `[data-correct]` và cố ý sai 1 lần mỗi activity;
   - in tiến độ trong localStorage;
   - yêu cầu không có lỗi console;
   - chạy cho mọi bài.
4. Chơi lại bài Animals cũ với dữ liệu localStorage từ bản trước: sticker và sao cũ vẫn còn.
5. Build rồi publish `app/dist` lên artifact slug `dedcb13d-c0e8-4b01-8899-372695d05c5c`:
   - `publish_files` với `mode: "replace"`, bỏ các file `.woff` (đã có `.woff2`);
   - `base_version` lấy từ `get_artifact`.

6. **Âm nhạc:**
   - kiểm tra nhạc nền khởi động sau lần chạm đầu và giảm nhỏ khi Foxy nói;
   - nút tắt nhạc có tác dụng ngay và vẫn giữ sau khi tải lại trang;
   - log trạng thái `music.ts` trong `flow.mjs` vì headless không nghe được.
7. **Trò kéo thả:** mở rộng `flow.mjs` để kéo bằng `page.mouse` từ phần tử có `[data-drag]` tới `[data-drop-correct]`.

8. **Mở khóa 3 sao:**
   - chơi xong ★ của một đảo thì ★★ của đảo đó mở, ★ của đảo kế tiếp mở;
   - dữ liệu cũ có `done.pets` hiện thành Animals ★ đã xong.

### Thứ tự giao việc cho Fable 5.2

**Cách chia việc:** mỗi bước kỹ thuật (B2–B7) làm trọn **cả 3 cấp của đảo tương ứng** theo bảng A0, gồm từ mới, trò mới và audio của cả 3 cấp.
Bước 0 → **Âm nhạc (B6b)** → 1 → 2 → 3 → 4 → 5 → 6 (ba đảo mới). Mỗi bước là một lần giao việc riêng, và chỉ chuyển bước khi B10 đã qua và người dùng đã xem bản publish.
