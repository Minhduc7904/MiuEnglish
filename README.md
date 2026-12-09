# Foxy English

Ứng dụng học tiếng Anh cho bé 4–8 tuổi (React + TypeScript + Vite, cài được như PWA).

Tài liệu cho người (và agent) làm tiếp: [AGENTS.md](AGENTS.md) và thư mục [docs/](docs/), bắt đầu từ [docs/HANDOFF.md](docs/HANDOFF.md). Yêu cầu riêng của cháu Miu: [docs/miu.md](docs/miu.md).

```bash
npm install
npm run dev      # chạy thử khi phát triển
npm run build    # bản phát hành trong dist/
npm run preview  # xem bản dist/
```

## Cấu trúc

- `src/content/` – **nội dung, tách khỏi giao diện**: `types.ts` (Item, Activity, Level, Island), `topics/*.ts` (từ vựng từng chủ đề), `islands.ts` (9 đảo × 3 cấp sao), `songs.ts` (bài hát: nốt nhạc, hợp âm, lời tách âm tiết; app tự chơi nhạc bằng WebAudio và tô chữ theo đồng hồ âm thanh, không lồng tiếng). Thêm chủ đề mới ở đây.
- `src/activities/` – mỗi trò chơi một file: Learn, Find, CopyMe, Match, SimonSays, Rhythm, WhatDoing, FreezeDance, Song, Reward.
- `src/rig/` – bộ khung xương: `Rig.tsx` (bone `<B>`), `core.ts` (toán chuyển động), `ik.ts` (với tay 2 khớp), `animators.ts` (đi, chạy, nhảy, bay, bơi… và 22 động tác cơ thể).
- `src/characters/` – nhân vật SVG có khớp: 11 con vật, Foxy, bạn trai và bạn gái đồng hành (`Kid.tsx`).
- `src/scenes/` – cảnh nền cuộn nhiều lớp và `Stage.tsx`.
- `src/screens/` – tiêu đề, bản đồ quần đảo, màn đảo 3 chặng, bài học, album, góc ba mẹ.
- `src/lib/` – `store.ts` (tiến độ, mở khóa 3 sao, ôn tập giãn cách), `audio.ts` (giọng đọc), `music.ts` (nhạc nền tự soạn bằng WebAudio + hiệu ứng).
- `audio-src/` – giọng đọc thu sẵn, mỗi clip một mp3; `tools/pack_audio.mjs` (tự chạy khi `npm run dev` / `build`) gộp thành 5 gói `public/audio/*.mp3` + `src/lib/audioIndex.json` để app chỉ phải tải vài file (`w_` từ, `s_` câu, `n_` tiếng kêu, `f_` tìm, `y_` khen, `m_` vận động, `act_` lệnh, `ss_` Simon says, `x_` đếm nhịp, `ing_` đang làm gì, `num_` số, `e_`/`q_` Foxy tiếng Anh, `vi_` Foxy tiếng Việt).

## Ba sao = ba độ khó

Mỗi đảo có 3 cấp. Mỗi cấp thêm từ mới và ít nhất một trò chơi mới. Sao ★ của đảo kế tiếp mở khi xong ★ của đảo trước; ★★ mở sau ★, ★★★ mở sau ★★. Chơi không sai lần nào thì chặng có viền "Hoàn hảo".

## Giọng đọc

```bash
npm run audio:gen    # liệt kê câu thoại (tools/lines.ts) rồi chỉ sinh những mp3 còn thiếu
npm run audio:check  # báo lỗi nếu code dùng một clip chưa có file
```

Tiếng Anh dùng edge-tts (Python toàn cục), tiếng Việt dùng VieNeu-TTS trong virtualenv riêng.

## Công cụ kiểm tra (cần Playwright Chromium đã cài trên máy)

- `node shot.mjs <url> <out.png> [w] [h] [waitMs] [selector...]` – chụp màn hình.
- `node flow.mjs <url> <levelId> [outDir] [savedJson]` – tự chơi trọn một cấp (ví dụ `move-2`) trên dev server và báo lỗi. Ảnh chụp vào `.shots/`.
- `node icon.mjs <url>` – tạo lại icon ứng dụng.
- `#gallery` và `#gallery-kid`: xem mọi nhân vật / mọi động tác ở nhiều khung hình. `#dev-<cấp>-<bước>` nhảy thẳng tới một bước (ví dụ `#dev-move-2-1`), `#dev-island-move`, `#dev-home`.
