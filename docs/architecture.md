# Kiến trúc

Tất cả đường dẫn tính từ `app/`.

## Nội dung tách khỏi giao diện (`src/content/`)

- `types.ts`: `Item` (một từ: `id`, `topic`, `en`, `art`, `clip`; không còn trường tiếng Việt), `ArtRef` (hình của từ: animal / kid / prop / number / hands / part), `Activity` (một bước: `type`, `from`, `n`…), `Level`, `Island`, và bảng `GAME` (tên tiếng Anh `name` + icon của từng loại trò).
- `topics/*.ts`: từ vựng từng chủ đề (`actions`, `animals`, `numbers`, `body`, `colors`, `food`, `toys`, `weather`). Ngoài danh sách từ, mỗi file còn xuất dữ liệu cho trò chơi (ví dụ `MIXES`, `WHAT_COLOR`, `COUNT_FOOD`, `HIDERS`, `WEAR_FOR`). `Item` có thêm `plural`, `color`, `home`, `wear`, `more` (clip phụ).
- `topics/noodle.ts`: các đảo video (2026-12-30): 3 câu lịch sự (`MANNERS`), danh sách phim `FILMS`, hàng của sạp `SHOP_FOOD`.
- `islands.ts`: 16 đảo × 3 cấp (3 đảo video `NOODLE` đứng đầu). Mỗi cấp = `newItems` + danh sách `steps`. `from: 'all'` lấy mọi từ đã dạy tới cấp đó. Đảo kiểu mới (từ 2026-12-18) dựng bằng `same(island, words, [steps★, steps★★, steps★★★])`: cả 3 cấp cùng bộ từ. `wordsOf(island)` / `TEACHABLE` trả mỗi từ một lần; `sameWords(level)` cho biết cấp chỉ đổi trò.
- `songCues.ts`: **file sinh tự động** (`tools/song_cues.mjs`), mốc `[giây, action]` để bạn nhỏ làm động tác khớp lời của bản thu YouTube; `VideoSong` trong `activities/Song.tsx` đọc nó theo `currentTime` của khung phát. Action dạng `bed:<số khỉ>:<động tác>[:fallen]` dành cho Five Little Monkeys.
- `songs.ts`: bài hát dưới dạng dữ liệu. Mỗi câu có `words` (dấu `-` tách âm tiết), `notes` (`[midi, số phách]`), `chords`. **Số âm tiết phải bằng số nốt**, `layout()` sẽ ném lỗi nếu lệch. `layout()` cũng trả về mốc thời gian của từng âm tiết và từng động tác. Mỗi bài có `video` (id YouTube bản có lời): `activities/Song.tsx` khi có mạng phát tiếng của bản đó qua khung YouTube ẩn dưới hoạt hình của app (`VideoSong` + `SongSound`), còn `Karaoke` là bản dự phòng không lời. `components/YouTube.tsx` là khung phát dùng chung: gửi lệnh play/pause và nhận trạng thái qua postMessage, không tải script của YouTube. Nó nhận thêm `start` / `end` (giây) và `onTime` (thời điểm đang phát, khoảng 4 lần/giây): `activities/Flashcards.tsx` (thẻ biết nói) dùng để đổi cảnh đúng lúc video đổi thẻ; bộ thẻ của từng cấp / đảo nằm ở `content/topics/verbs.ts` (`DECKS`, `deckOf(levelId)`: video nào, đoạn nào, thẻ nào ở giây nào). `activities/FreezeDance.tsx` dùng nó để tạm dừng bài hát (`VideoFreeze`), dự phòng là `TuneFreeze`. Bài chỉ có video có `lines: []` (`videoOnly()`): không có karaoke, mất mạng thì hiện thẻ `NeedNet`. `SONG_LIST` / `SONG_TOPICS` là kệ bài hát của Góc hát; `cast` chọn cảnh và nhóm nhân vật nhảy.

## Bài học (`src/screens/Lesson.tsx`)

`LevelScreen` đọc `level.steps`, dựng từng bước bằng bảng `GAMES` (loại trò → component trong `src/activities/`). Mỗi trò nhận `StepProps { items, pool, act, level, onDone, miss }`:

- `items`: từ của bước này (`base` = từ mới; `from: 'mix'` = từ mới + vài từ cũ).
- `pool`: mọi từ dùng làm phương án nhiễu.
- `miss()`: gọi mỗi lần bé sai (để tính viền "Hoàn hảo").
- `onDone()`: xong bước.

Bé có thể bấm thanh bước trên header để nhảy tới bước bất kỳ; `fin` giữ danh sách bước đã chơi, xong một bước thì sang bước chưa chơi kế tiếp, đủ hết mới tới màn `Reward`.

Kéo thả: `activities/drag.ts` – `{...drag({ onDrop, part, off })}` gắn vào vật kéo được; vùng thả là phần tử có `data-drop="<tên>"`; `onDrop` trả `'keep'` (để yên chỗ thả), `'glide'` hoặc không trả gì (vật bật về chỗ cũ). Vị trí kéo ghi vào thuộc tính CSS `translate`, nên CSS của trò đừng đặt `translate` cho chính phần tử đó (hoặc dùng `!important` như `.ss-tile.right .ss-piece`).

Trong dev, phương án đúng mang `data-correct` (hàm `mark()` trong `activities/shared.tsx`) để `flow.mjs` tự chơi được.

## Nhân vật có khớp (`src/rig/`, `src/characters/`)

- `rig/Rig.tsx`: `<B id x y r>` là một xương; `Rig` mỗi khung hình gọi `animator(t, at, action)` lấy `Pose` (`r, x, y, sx, sy, o`, cộng thêm vào tư thế gốc) rồi đặt transform cho từng xương. Góc 0 = chỉ xuống, dương = theo chiều kim đồng hồ.
- `rig/animators.ts`: các animator (`quadAnim`, `bipedAnim`, `frogAnim`, `birdAnim`, `duckAnim`, `fishAnim`) và mọi động tác. Hành động có dạng tên (`jump`), một lần (`clap!`), hoặc có tham số (`touch:nose`, `feel:happy`, `show:teeth`).
- `rig/ik.ts`: `reach()` – với tay hai khớp tới một điểm. `armTo()` trong animators dùng nó, có giãn tay kiểu hoạt hình.
- `characters/`: `Quadruped.tsx` (thú bốn chân theo `QSpec`), `Biped.tsx` (Foxy, khỉ, bạn nhỏ theo `BSpec`), `Kid.tsx`, `Others.tsx` (ếch, chim, vịt, cá), `parts.tsx` (mắt, miệng, capsule…), `props.tsx` (ô số, bàn tay, đồ vật đếm, bánh, rô-bốt), `kidParts.ts` (vùng chạm và điểm chạm của từng bộ phận cơ thể), `index.tsx` (bảng `CHARS`), `more.tsx` (8 con vật của Animals ★★★), `things/` (thư viện hình đồ vật clay: `THING[id]`, vẽ trong hộp −48…48, dùng qua `<Thing>` / `<ThingSvg>`; mỗi đảo một file). Quần áo của bạn nhỏ: bọc nhân vật trong `<Wearing items={[…]}>` (xuất từ `Biped.tsx`), đồ được vẽ trong từng xương nên cử động theo khớp. Đồ cầm tay / gắn chân: `<Holding hold={{ L, R, feet }}>` (xuất từ `Kid.tsx`), vẽ trong xương `heldL` / `heldR` ở bàn tay. `verbs.tsx`: 35 cảnh động từ (Learn Verbs 1 và 2) (`VERBS[id]`: nền, tư thế từng khung qua bộ IK `kit()`, đồ vật là xương cùng rig, `poster` là khung đẹp làm ảnh tĩnh); `VerbStage` (cảnh to có nền cuộn), `VerbArt` (ảnh nhỏ), `VerbFigure` (trong SVG khác). ArtRef `{ k: 'verb', id }` được `Art` / `ItemStage` chuyển sang các component này.
- `components/Art.tsx` vẽ một `ArtRef`; `components/KidFigure.tsx` là bạn nhỏ có vùng chạm bộ phận; `scenes/Stage.tsx` đặt nhân vật lên cảnh nền cuộn.

## Âm thanh (`src/lib/`)

- `audio.ts`: `play(...clips)` phát lần lượt các clip giọng đọc, lệnh `play` mới sẽ ngắt lệnh cũ (`cut()` cũng resolve clip đang phát dở, nếu không `await play()` sẽ treo). Clip nằm trong 9 gói `public/audio/<nhóm>-<hash>.mp3`; `audioIndex.json` ghi vị trí từng clip trong gói. `warmAudio()` tải trước các gói. `how(name)` trả về clip `how_<name>`: lời hướng dẫn cách chơi của Foxy, tiếng Anh.
- `music.ts`: nhạc nền tự soạn bằng WebAudio theo từng đảo (`music.start/hold/duck`), hiệu ứng `sfx`, và `startSong(song, {loop, fromLine, speed})` chơi một bài hát (giai điệu + bass + đệm + shaker) trên đồng hồ âm thanh. `SongRun.pos()` là số giây đã chơi: chữ karaoke và động tác đều đọc đồng hồ này nên không lệch nhịp.
- `ac.ts`: một `AudioContext` dùng chung, chỉ chạy sau lần chạm đầu tiên.

## Tiến độ (`src/lib/store.ts`)

Lưu ở localStorage key `foxy.app.v1`: `stars`, `stickers`, `srs` (ôn giãn cách), `done[levelId] = {at, perfect}`, cài đặt (`unlockAll`, `musicOn`, `musicVol`, `kid`; `viVoice` còn trong kiểu cho dữ liệu cũ nhưng không dùng). `levelOpen()` quyết định mở khóa. Có đoạn chuyển dữ liệu định dạng cũ (`done: {pets: 3}`) sang id cấp mới: đừng xóa.

## Màn hình (`src/screens/`)

`Home.tsx` (bản đồ quần đảo, có nút Góc chơi và Góc hát), `Play.tsx` (Góc chơi: lưới trò, dựng thẳng component trò với từ bé đã có sticker, không ghi `done`), `Songs.tsx` (Góc hát: kệ bài theo chủ đề), `Island.tsx` (con đường 3 chặng), `Lesson.tsx`, `Other.tsx` (tiêu đề, album sticker, góc ba mẹ), `Gallery.tsx` (trang dev xem nhân vật). Điều hướng bằng state trong `App.tsx`, có deep link dev (xem workflow).

## Giao diện

`src/styles/app.css` là nền chung; mỗi nhóm trò có file riêng (`games.css`, `colors.css`, `food.css`, `animals.css`, `toys.css`, `weather.css`, `play.css`, `songs.css`, `train.css`), nạp trong `main.tsx`. Font Baloo 2 (tiêu đề) và Nunito (chữ thường) từ `@fontsource`. Bố cục ưu tiên tablet ngang, có quy tắc riêng cho điện thoại dọc (`max-width: 560px` và các khối `portrait`).
