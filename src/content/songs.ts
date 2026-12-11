import type { AnimalId, SceneId } from '../characters'
import type { ArtRef } from './types'

/* Songs. Each one names the official sung upload on YouTube (`video`): with a connection the app plays its SOUND
   through a hidden player while its own rigged friends dance (`cast`). A few traditional, public-domain tunes
   also carry note data (`lines`): the app plays those itself (melody, bass, strummed chords, shaker) and lights the
   words up syllable by syllable when there is no connection. A song whose `lines` is empty needs the network.
   Every video id below was checked against YouTube's oEmbed endpoint (title + channel) and the embed page
   (playableInEmbed) on 2026-12-11; never add an id without that check. */
export type SongLine = {
  /** the words; a hyphen splits a word into sung syllables: one syllable per note of the melody */
  words: string[]
  /** melody: [midi note or null for a rest, length in beats] */
  notes: [number | null, number][]
  /** one chord per `bar` beats, counted from the first full bar of the line */
  chords: string[]
  /** rig one-shots fired on these beats */
  hits?: { beat: number; action: string }[]
  /** what the companion does while the line is sung */
  during?: string
  /** Five Little Monkeys: how many are on the bed, and whether one has just fallen off */
  count?: number
  fallen?: boolean
}
/** where a song is filed in the Song corner */
export type SongTopic = 'move' | 'hello' | 'numbers' | 'animals' | 'body' | 'colors' | 'food' | 'toys' | 'weather' | 'classics'
/** The app's own little scene while the sound plays: 'monkeys' = five monkeys on the bed; otherwise a place, the
    friends who join in (`who`), and what the companion does (`action`, a rig action). `kid: false` leaves the
    companion out, so the first of `who` leads (a fish swimming through the sea). */
export type Cast = 'monkeys' | { scene: SceneId; who?: AnimalId[]; action?: string; kid?: boolean }
export type Song = {
  id: string; title: string; vi: string; bpm: number; cast?: Cast
  /** the karaoke fallback; empty = this song only exists as the sung video */
  lines: SongLine[]
  topic?: SongTopic
  /** the little picture on its card in the Song corner */
  art?: ArtRef
  /** YouTube id of the real, sung version (official Super Simple Songs upload). Played when the device is online,
      because Miu needs to hear the words to sing along; the built-in tune is only the offline fallback. */
  video?: string
  /** beats per chord */
  bar: number
  /** every line starts this many beats before its first bar line ("If you're | happy…") */
  pickup?: number
  /** where the off-beat eighth falls inside the beat: 0.5 straight, about 0.6 a skipping lilt */
  swing?: number
}

const G3 = 55, B3 = 59, C4 = 60, D4 = 62, E4 = 64, F4 = 65, G4 = 67, A4 = 69, B4 = 71, C5 = 72, D5 = 74, E5 = 76, F5 = 77
const q = (...m: number[]): [number | null, number][] => m.map((x) => [x, 0.5])
const two = (a: string) => [{ beat: 6, action: a }, { beat: 7, action: a }]
const HAPPY = ['If', "you're", 'hap-py', 'and', 'you', 'know', 'it,']
const verse = (tail: string[], action: string): SongLine[] => {
  const words = [...HAPPY, ...tail]
  return [
    { words, hits: two(action), chords: ['C', 'G'], notes: [...q(G4, G4, C5, C5, C5, C5, C5, C5, B4, C5), [D5, 1], [null, 2]] },
    { words, hits: two(action), chords: ['G', 'C'], notes: [...q(G4, G4, D5, D5, D5, D5, D5, D5, C5, D5), [E5, 1], [null, 2]] },
    { words: [...HAPPY, 'then', 'your', 'face', 'will', 'sure-ly', 'show', 'it!'], during: 'wave', chords: ['F', 'C'], notes: q(E5, E5, F5, F5, F5, F5, A4, A4, F5, F5, E5, E5, E5, D5, C5, C5) },
    { words, hits: two(action), chords: ['G', 'C'], notes: [...q(E5, E5, D5, D5, D5, C5, B4, B4, A4, B4), [C5, 1], [null, 2]] },
  ]
}
const NUMW = ['No', 'One', 'Two', 'Three', 'Four', 'Five']
/* the tune most children know: C E E G E | F F E E D | B D F D | E D C … */
const qn = (...m: number[]): [number | null, number][] => m.map((x) => [x, 1])
const monkeys = (n: number): SongLine[] => [
  { words: [NUMW[n], 'lit-tle', n === 1 ? 'mon-key' : 'mon-keys', 'jump-ing', 'on', 'the', 'bed,'], during: 'jump', count: n, chords: ['C', 'C', 'G', 'G'], notes: [[C4, 1], ...q(E4, E4), [G4, 1], [E4, 1], ...q(F4, F4, E4, E4), [D4, 2]] },
  { words: [n === 1 ? 'He' : 'One', 'fell', 'off', 'and', 'bumped', 'his', 'head.'], during: 'idle', count: n - 1, fallen: true, chords: ['G', 'G', 'C', 'C'], notes: [...qn(B3, D4, F4, D4, E4, D4), [C4, 2]] },
  { words: ['Ma-ma', 'called', 'the', 'doc-tor', 'and', 'the', 'doc-tor', 'said:'], during: 'talk', count: n - 1, fallen: true, chords: ['C', 'C', 'F', 'F'], notes: [...q(C4, C4, E4, E4, G4, G4, E4, E4), ...qn(F4, G4), [A4, 2]] },
  n === 1
    ? { words: ['Put', 'those', 'mon-keys', 'straight', 'to', 'bed!'], during: 'sleep', count: 5, chords: ['G', 'G', 'G', 'C'], notes: [...qn(G4, G4, G4, G4, E4, D4), [C4, 2]] }
    : { words: ['No', 'more', 'mon-keys', 'jump-ing', 'on', 'the', 'bed!'], during: 'shake', count: n - 1, fallen: true, chords: ['G', 'G', 'G', 'C'], notes: [...qn(G4, G4, G4, G4), ...q(G4, F4, E4, D4), [C4, 2]] },
]
/* "Head and shoulders, knees and toes" as it is sung to the tune of London Bridge */
const touch = (...parts: string[]) => parts.map((p, i) => ({ beat: i * 2, action: `touch:${p}` }))
const HS = ['Head', 'and', 'shoul-ders,', 'knees', 'and', 'toes,']
const HS_NOTES: [number | null, number][] = [[G4, 1.5], [A4, 0.5], [G4, 1], [F4, 1], [E4, 1], [F4, 1], [G4, 2]]
const hskt: SongLine[] = [
  { words: [...HS, 'knees', 'and', 'toes,', 'knees', 'and', 'toes.'], during: 'idle', chords: ['C', 'C', 'G', 'C'], hits: touch('head', 'shoulders', 'knees', 'toes', 'knees', 'toes', 'knees', 'toes'), notes: [...HS_NOTES, [D4, 1], [E4, 1], [F4, 2], [E4, 1], [F4, 1], [G4, 2]] },
  { words: [...HS, 'eyes,', 'ears,', 'mouth', 'and', 'nose.'], during: 'idle', chords: ['C', 'C', 'G', 'C'], hits: touch('head', 'shoulders', 'knees', 'toes', 'eyes', 'ears', 'mouth', 'nose'), notes: [...HS_NOTES, [D4, 2], [G4, 2], [E4, 1], [D4, 1], [C4, 2]] },
]
/* the dance tune (freeze dance): Skip to My Lou */
const LOU = ['Lou,', 'Lou,', 'skip', 'to', 'my', 'Lou.']
const skip: SongLine[] = [
  { words: LOU, chords: ['C', 'C'], notes: [[E4, 2], [C4, 2], [E4, 1], [E4, 0.5], [E4, 0.5], [G4, 2]] },
  { words: LOU, chords: ['G', 'G'], notes: [[D4, 2], [B3, 2], [D4, 1], [D4, 0.5], [D4, 0.5], [F4, 2]] },
  { words: LOU, chords: ['C', 'C'], notes: [[E4, 2], [C4, 2], [E4, 1], [E4, 0.5], [E4, 0.5], [G4, 2]] },
  { words: ['Skip', 'to', 'my', 'Lou,', 'my', 'dar-ling.'], chords: ['G', 'C'], notes: [[D4, 1], [E4, 0.5], [F4, 0.5], [E4, 1], [D4, 1], [C4, 2], [C4, 2]] },
]
/* "Walking, Walking", to the tune of Frère Jacques: Miu's favourite */
const twice = <T,>(x: T[]) => [...x, ...x]
const walking: SongLine[] = [
  { words: ['Walk-ing,', 'walk-ing,', 'walk-ing,', 'walk-ing,'], during: 'walk', chords: ['C', 'C'], notes: twice(qn(C4, D4, E4, C4)) },
  { words: ['hop,', 'hop,', 'hop,', 'hop,', 'hop,', 'hop,'], during: 'hop', chords: ['C', 'C'], notes: twice<[number | null, number]>([[E4, 1], [F4, 1], [G4, 2]]) },
  { words: ['run-ning,', 'run-ning,', 'run-ning,', 'run-ning,', 'run-ning,', 'run-ning,'], during: 'run', chords: ['C', 'C'], notes: twice([...q(G4, A4, G4, F4), ...qn(E4, C4)]) },
  { words: ['now', 'we', 'stop,', 'now', 'we', 'stop.'], during: 'freeze', chords: ['G', 'C'], notes: twice<[number | null, number]>([[C4, 1], [G3, 1], [C4, 2]]) },
]
/* "Twinkle, Twinkle, Little Star". Melody copied note for note from the score on
   https://en.wikipedia.org/wiki/Twinkle,_Twinkle,_Little_Star (LilyPond source of the article, fetched 2026-12-11):
   c c g' g a a g2 | f f e e d d c2 | g' g f f e e d2 (twice) | first two lines again. The chords are the usual
   I–IV–V accompaniment, not part of that score. */
const half = (...m: number[]): [number | null, number][] => m.map((x, i) => [x, i === m.length - 1 ? 2 : 1])
const TW_A: SongLine[] = [
  { words: ['Twin-kle,', 'twin-kle,', 'lit-tle', 'star,'], during: 'handsUp', chords: ['C', 'C', 'F', 'C'], notes: half(C4, C4, G4, G4, A4, A4, G4) },
  { words: ['how', 'I', 'won-der', 'what', 'you', 'are!'], during: 'wave', chords: ['F', 'C', 'G', 'C'], notes: half(F4, F4, E4, E4, D4, D4, C4) },
]
const twinkle: SongLine[] = [
  ...TW_A,
  { words: ['Up', 'a-bove', 'the', 'world', 'so', 'high,'], during: 'handsUp', chords: ['C', 'F', 'C', 'G'], notes: half(G4, G4, F4, F4, E4, E4, D4) },
  { words: ['like', 'a', 'dia-mond', 'in', 'the', 'sky.'], during: 'stretch', chords: ['C', 'F', 'C', 'G'], notes: half(G4, G4, F4, F4, E4, E4, D4) },
  ...TW_A,
]
/* "Row, Row, Row Your Boat". Melody copied from the score on https://en.wikipedia.org/wiki/Row,_Row,_Row_Your_Boat
   (LilyPond source, fetched 2026-12-11), 6/8 written here with an eighth note = half a beat, three beats to the bar:
   c4. c4. | c4 d8 e4. | e4 d8 e4 f8 | g2. | c'8 c c g g g e e e c c c | g'4 f8 e4 d8 | c2.
   The chords (C, with G under "life is but a") are the usual accompaniment, not part of that score. */
const row: SongLine[] = [
  { words: ['Row,', 'row,', 'row', 'your', 'boat'], during: 'sit', chords: ['C', 'C'], notes: [[C4, 1.5], [C4, 1.5], [C4, 1], [D4, 0.5], [E4, 1.5]] },
  { words: ['gent-ly', 'down', 'the', 'stream;'], during: 'sit', chords: ['C', 'C'], notes: [[E4, 1], [D4, 0.5], [E4, 1], [F4, 0.5], [G4, 3]] },
  { words: ['mer-ri-ly,', 'mer-ri-ly,', 'mer-ri-ly,', 'mer-ri-ly,'], during: 'wiggle', chords: ['C', 'C'], notes: q(C5, C5, C5, G4, G4, G4, E4, E4, E4, C4, C4, C4) },
  { words: ['life', 'is', 'but', 'a', 'dream!'], during: 'wave', chords: ['G', 'C'], notes: [[G4, 1], [F4, 0.5], [E4, 1], [D4, 0.5], [C4, 3]] },
]
/** a song that exists only as the sung video: no note data, so no karaoke fallback */
const sung = (id: string, title: string, vi: string, video: string, topic: SongTopic, art: ArtRef, cast?: Cast): Song => ({ id, title, vi, video, topic, art, cast, bpm: 120, bar: 4, lines: [] })
const animal = (id: AnimalId): ArtRef => ({ k: 'animal', id })
const kid = (action: string): ArtRef => ({ k: 'kid', action })
const thing = (id: string, color?: string): ArtRef => ({ k: 'prop', id, color })
const num = (n: number): ArtRef => ({ k: 'number', n })
const hands = (n: number): ArtRef => ({ k: 'hands', n })
const VIDEO_SONGS: Song[] = [
  // ── move ──
  sung('circle', 'Make A Circle', 'Nắm tay làm vòng tròn', 'ALcL3MuU4xQ', 'move', thing('shape_circle'), { scene: 'meadow', who: ['cat', 'dog'], action: 'turn' }),
  sung('jungle', 'Walking In The Jungle', 'Đi trong rừng, gặp ai thế?', 'GoSq-yZcJ-4', 'move', animal('frog'), { scene: 'jungle', who: ['frog', 'monkey', 'tiger'], action: 'march' }),
  sung('seven', 'Seven Steps', 'Đếm bảy bước chân', 'kz_EQSfFx0g', 'numbers', num(7), { scene: 'playground', action: 'march' }),
  sung('countmove', 'Count And Move', 'Vừa đếm vừa nhảy', 'Aq4UAss33qA', 'numbers', num(3), { scene: 'playground', action: 'jump' }),
  // ── hello and goodbye ──
  sung('hello', 'Hello!', 'Xin chào! Bạn khỏe không?', 'tVlcKp3bWH8', 'hello', kid('wave'), { scene: 'meadow', who: ['fox'], action: 'wave' }),
  sung('byebye', 'Bye Bye Goodbye', 'Tạm biệt nhé!', 'PraN5ZoSjiY', 'hello', animal('fox'), { scene: 'playground', who: ['cat', 'dog'], action: 'wave' }),
  sung('alligator', 'See You Later, Alligator', 'Hẹn gặp lại nhé!', 'UQfvAlmr5g0', 'hello', animal('frog'), { scene: 'pond', who: ['frog', 'duck'], action: 'wave' }),
  // ── numbers ──
  sung('tenbed', 'Ten In The Bed', 'Mười bạn trên giường', 'TdDypyS_5zE', 'numbers', num(10), { scene: 'playground', who: ['bear', 'rabbit'], action: 'turn' }),
  sung('ducks', 'Five Little Ducks', 'Năm chú vịt con', 'pZw9veQ76fo', 'numbers', animal('duck'), { scene: 'pond', who: ['duck', 'duck', 'duck', 'duck', 'duck'], kid: false }),
  sung('frogs', 'Five Little Speckled Frogs', 'Năm chú ếch đốm', 'TtX8yVEF0-w', 'numbers', num(5), { scene: 'pond', who: ['frog', 'frog', 'frog', 'frog', 'frog'], kid: false }),
  // ── animals ──
  sung('macdonald', 'Old MacDonald Had A Farm', 'Trang trại của bác MacDonald', '_6HzoUcx3eo', 'animals', animal('cow'), { scene: 'farm', who: ['cow', 'pig', 'duck', 'horse'], action: 'clap' }),
  sung('farm', 'The Animals On The Farm', 'Các con vật kêu thế nào?', 'zXEq-QO3xTg', 'animals', animal('pig'), { scene: 'farm', who: ['duck', 'pig', 'cow', 'sheep'], action: 'dance' }),
  sung('zoo', "Let's Go To The Zoo", 'Đi sở thú, làm giống con vật', 'OwRmivbNgQk', 'animals', animal('elephant'), { scene: 'savanna', who: ['elephant', 'lion'], action: 'stomp' }),
  sung('babyshark', 'Baby Shark', 'Cá mập con', 'GR2o6k8aPlI', 'animals', animal('fish'), { scene: 'sea', who: ['fish'], kid: false }),
  sung('pet', 'I Have A Pet', 'Tớ có một bạn thú cưng', 'pWepfJ-8XU0', 'animals', animal('dog'), { scene: 'meadow', who: ['dog', 'cat', 'rabbit'], action: 'clap' }),
  sung('lamb', 'Mary Had A Little Lamb', 'Mary có một chú cừu con', 'YE7PiTwhTQk', 'animals', animal('sheep'), { scene: 'farm', who: ['sheep'], action: 'walk' }),
  sung('bingo', 'BINGO', 'Chú chó tên là Bingo', '9mmF8zOlh_g', 'animals', animal('cat'), { scene: 'farm', who: ['dog'], action: 'clap' }),
  // ── body ──
  sung('finger', 'One Little Finger', 'Một ngón tay nhỏ xinh', 'eBVqcTEC3zQ', 'body', hands(1), { scene: 'playground', action: 'handsUp' }),
  sung('openshut', 'Open Shut Them', 'Mở ra, nắm lại', 'RNUZBHlRH4Y', 'body', hands(5), { scene: 'playground', action: 'clap' }),
  sung('rsp', 'Rock Scissors Paper', 'Búa, kéo, bao', 'P65yE_EXLd8', 'body', hands(2), { scene: 'playground', action: 'clap' }),
  sung('thisway', 'This Is The Way', 'Buổi sáng bé làm gì?', '4XLQpRI_wOQ', 'body', kid('stretch'), { scene: 'playground', action: 'stretch' }),
  // ── colours ──
  sung('colors', 'I See Something Blue', 'Tớ thấy thứ gì màu xanh', 'jYAWf8Y91hA', 'colors', thing('splat', '#2f8fe8'), { scene: 'meadow', who: ['bird', 'frog'], action: 'walk' }),
  sung('favcolor', "What's Your Favorite Color?", 'Bé thích màu gì nhất?', 'zxIpA5nF_LY', 'colors', thing('pot', '#ef4a4a'), { scene: 'playground', who: ['fox'], action: 'dance' }),
  // ── food ──
  sung('food', 'Do You Like Broccoli Ice Cream?', 'Kem bông cải, bé có thích không?', 'frN3nvhIHUk', 'food', thing('food_icecream'), { scene: 'playground', who: ['monkey'], action: 'shake' }),
  sung('hungry', 'Are You Hungry?', 'Bé đói bụng chưa?', 'ykTR0uFGwE0', 'food', thing('food_banana'), { scene: 'jungle', who: ['monkey', 'elephant'], action: 'nod' }),
  sung('hungry2', 'Are You Hungry? Part 2', 'Cơm, trứng, pizza', '34P24YLCRhM', 'food', thing('food_pizza'), { scene: 'playground', who: ['cat'], action: 'nod' }),
  sung('apples', 'Apples & Bananas', 'Táo và chuối', 'r5WLXZspD1M', 'food', thing('food_apple'), { scene: 'meadow', who: ['monkey'], action: 'dance' }),
  // ── toys, shapes, clothes ──
  sung('shapes', 'The Shape Song #1', 'Tròn, vuông, tam giác', 'TJhfl5vdxp4', 'toys', thing('shape_star'), { scene: 'playground', action: 'handsUp' }),
  sung('teddy', 'My Teddy Bear', 'Gấu bông của tớ', '666UZRBO5q8', 'toys', thing('toy_teddy'), { scene: 'playground', who: ['bear'], action: 'dance' }),
  sung('cleanup', 'Clean Up!', 'Cất đồ chơi gọn gàng', 'SFE0mMWbA-Y', 'toys', thing('toy_blocks'), { scene: 'playground', who: ['dog'], action: 'march' }),
  sung('shoes', 'Put On Your Shoes', 'Đi giày, mặc áo, ra ngoài chơi', '-jBfb33_KHU', 'toys', thing('toy_ball'), { scene: 'playground', action: 'stomp' }),
  // ── weather ──
  sung('weather', "How's The Weather?", 'Thời tiết hôm nay thế nào?', 'rD6FRDd9Hew', 'weather', thing('wx_sunny'), { scene: 'meadow', who: ['bird'], action: 'handsUp' }),
  sung('rain', 'Rain Rain Go Away', 'Mưa ơi, tạnh đi nào', 'LFrKYjrIDs8', 'weather', thing('wx_rainy'), { scene: 'pond', who: ['duck', 'frog'], action: 'shake' }),
  sung('snowflake', 'Little Snowflake', 'Bông tuyết nhỏ', 'tbbKjDjMDok', 'weather', thing('wx_snowy'), { scene: 'meadow', who: ['rabbit'], action: 'handsUp' }),
  sung('sun', 'Mr. Golden Sun', 'Ông mặt trời vàng', 'hlzvrEfyL2Y', 'weather', thing('sky'), { scene: 'meadow', who: ['bird', 'cat'], action: 'wave' }),
  // ── classics ──
  sung('wheels', 'The Wheels On The Bus', 'Bánh xe buýt quay tròn', 'yWirdnSDsV4', 'classics', thing('toy_car'), { scene: 'playground', who: ['cat', 'dog'], action: 'turn' }),
  sung('spider', 'The Eensy Weensy Spider', 'Chú nhện tí hon', 'bne3Ix_tJL8', 'classics', kid('handsUp'), { scene: 'meadow', who: ['bird'], action: 'handsUp' }),
  sung('skidamarink', 'Skidamarink', 'Tớ yêu bạn', '6916kVhbEZw', 'classics', thing('shape_heart'), { scene: 'meadow', who: ['fox'], action: 'wave' }),
  sung('uhuh', 'Uh-huh!', 'Có và không', 'XgTNWZMpzFo', 'classics', kid('nod'), { scene: 'playground', who: ['monkey'], action: 'nod' }),
]
export const SONGS: Record<string, Song> = {
  walking: { id: 'walking', title: 'Walking, Walking', vi: 'Đi bộ, đi bộ', bpm: 126, bar: 4, video: 'P-uznC3AmaE', topic: 'move', art: kid('walk'), lines: [...walking, ...walking] },
  monkeys: { id: 'monkeys', title: 'Five Little Monkeys', vi: 'Năm chú khỉ con', bpm: 120, bar: 2, cast: 'monkeys', video: 'ZhODBFQ2-bQ', topic: 'numbers', art: animal('monkey'), lines: [5, 4, 3, 2, 1].flatMap(monkeys) },
  hskt: { id: 'hskt', title: 'Head, Shoulders, Knees and Toes', vi: 'Đầu, vai, gối, chân', bpm: 116, bar: 4, video: 'RuqvGiZi0qg', topic: 'body', art: kid('toes'), lines: [...hskt, ...hskt] },
  happy: {
    id: 'happy', title: "If You're Happy and You Know It", vi: 'Nếu bạn vui', bpm: 100, bar: 4, pickup: 1, swing: 0.6, video: 'l4WNrvVjiTw', topic: 'move', art: kid('clap'),
    lines: [...verse(['clap', 'your', 'hands!'], 'clap'), ...verse(['stomp', 'your', 'feet!'], 'stomp'), ...verse(['nod', 'your', 'head!'], 'nod')],
  },
  /* the freeze-dance tune (built-in, no sung version): not listed in the Song corner */
  skip: { id: 'skip', title: 'Skip to My Lou', vi: 'Nhảy chân sáo', bpm: 138, bar: 4, lines: skip },
  twinkle: { id: 'twinkle', title: 'Twinkle Twinkle Little Star', vi: 'Lấp lánh ngôi sao nhỏ', bpm: 96, bar: 2, video: 'yCjJyiqpAuU', topic: 'classics', art: thing('shape_star', '#ffc93c'), cast: { scene: 'meadow', who: ['cat'], action: 'handsUp' }, lines: twinkle },
  row: { id: 'row', title: 'Row Row Row Your Boat', vi: 'Chèo thuyền nhẹ nhàng', bpm: 132, bar: 3, video: '8RPGN_w5zno', topic: 'classics', art: animal('duck'), cast: { scene: 'pond', who: ['duck', 'frog'], action: 'wiggle' }, lines: [...row, ...row] },
  ...Object.fromEntries(VIDEO_SONGS.map((s) => [s.id, s])),
}
/** the Song corner, in shelf order; Miu's favourite first */
export const SONG_TOPICS: { id: SongTopic; vi: string }[] = [
  { id: 'move', vi: 'Vận động' }, { id: 'hello', vi: 'Chào hỏi' }, { id: 'numbers', vi: 'Số đếm' }, { id: 'animals', vi: 'Con vật' }, { id: 'body', vi: 'Cơ thể' },
  { id: 'colors', vi: 'Màu sắc' }, { id: 'food', vi: 'Đồ ăn' }, { id: 'toys', vi: 'Đồ chơi' }, { id: 'weather', vi: 'Thời tiết' }, { id: 'classics', vi: 'Quen thuộc' },
]
export const SONG_LIST: Song[] = [SONGS.walking, ...Object.values(SONGS).filter((s) => s.video && s.topic && s.id !== 'walking')]
/** true when the song can only be heard with a connection */
export const videoOnly = (s: Song) => s.lines.length === 0

/** the sung syllables of a line, in order; `word` is the index of the word each one belongs to */
export const syllables = (line: SongLine) => line.words.flatMap((w, word) => w.split('-').map((text) => ({ text, word })))
const beatsOf = (line: SongLine) => line.notes.reduce((s, n) => s + n[1], 0)

export type LineMap = { start: number; end: number; beat0: number; beats: number; syl: number[]; hits: { t: number; action: string }[] }
/** Where everything falls in time (seconds from the start of the song): the one clock the music, the words and the actions share. */
export function layout(song: Song) {
  const spb = 60 / song.bpm, sw = song.swing ?? 0.5
  const sec = (beat: number) => {
    const whole = Math.floor(beat + 1e-6), x = beat - whole
    return (whole + (x < 0.5 ? x * 2 * sw : sw + (x - 0.5) * 2 * (1 - sw))) * spb
  }
  let b = 0
  const lines: LineMap[] = song.lines.map((line) => {
    const beat0 = b, syl: number[] = []
    for (const [m, len] of line.notes) { if (m !== null) syl.push(sec(b)); b += len }
    if (syl.length !== syllables(line).length) throw new Error(`${song.id}: "${line.words.join(' ')}" has ${syllables(line).length} syllables for ${syl.length} notes`)
    return { start: sec(beat0), end: sec(b), beat0, beats: beatsOf(line), syl, hits: (line.hits ?? []).map((h) => ({ t: sec(beat0 + h.beat), action: h.action })) }
  })
  return { lines, total: sec(b), beats: b, sec }
}
