import { useEffect, useState } from 'react'
import { Animal } from '../characters'
import { Art } from '../components/Art'
import { Btn, Coach, Sea, Stars, TopBar } from '../components/ui'
import { ISLANDS, TEACHABLE, item } from '../content/islands'
import type { Item } from '../content/types'
import { play, useClip, vi } from '../lib/audio'
import { music } from '../lib/music'
import { GAPS, actions, islandStars, useStore } from '../lib/store'
import { Stage } from '../scenes/Stage'

/* ───────────── title ───────────── */
export function Title({ onPlay }: { onPlay: () => void }) {
  return (
    <div className="screen title-screen">
      <Stage animal="fox" action="wave" scene="meadow" k={1.3} className="title-stage" label="Foxy vẫy tay chào" />
      <div className="title-card">
        <p className="kicker">Học tiếng Anh, vừa chơi vừa vận động</p>
        <h1 className="logo">Foxy <span>English</span></h1>
        <Btn size="lg" icon="play" pulse onClick={onPlay}>Bắt đầu</Btn>
      </div>
    </div>
  )
}

/* ───────────── sticker album ───────────── */
const LIVE = ISLANDS.filter((i) => i.levels.some((l) => l.newItems.length))
export function Album({ onHome }: { onHome: () => void }) {
  const { stickers } = useStore()
  const [tab, setTab] = useState(() => LIVE.find((i) => i.levels.some((l) => l.newItems.some((w) => stickers.includes(w))))?.id ?? LIVE[0].id)
  const [sel, setSel] = useState<Item | null>(null)
  const clip = useClip()
  const have = stickers.filter((w) => TEACHABLE.some((t) => t.id === w)).length
  useEffect(() => { music.start('map'); play(vi(have ? 'album' : 'album_empty')) }, []) // eslint-disable-line
  const words = LIVE.find((i) => i.id === tab)!.levels.flatMap((l) => l.newItems.map(item))
  return (
    <div className="screen album">
      <Sea />
      <TopBar onHome={onHome} title={`Album sticker ${have}/${TEACHABLE.length}`} />
      <main className="content">
        <div className="tabs" role="tablist">
          {LIVE.map((i) => (
            <button key={i.id} type="button" role="tab" aria-selected={tab === i.id} className={tab === i.id ? 'on' : ''} onClick={() => { setTab(i.id); setSel(null) }}>
              {i.title} <small>{i.levels.flatMap((l) => l.newItems).filter((w) => stickers.includes(w)).length}/{i.levels.flatMap((l) => l.newItems).length}</small>
            </button>
          ))}
        </div>
        <ul className="album-grid">
          {words.map((w) => {
            const has = stickers.includes(w.id)
            const on = sel?.id === w.id
            const body = w.topic !== 'animals'
            return (
              <li key={w.id}>
                <button type="button" className={`sticker ${has ? '' : 'missing'} ${on ? 'sel' : ''}`} disabled={!has} onClick={() => { setSel(w); play(w.clip.n, w.clip.w, w.clip.s) }} aria-label={has ? w.en : 'Chưa mở'}>
                  <Art art={w.art} still={!has || (body && !on)} action={body ? undefined : on && clip === w.clip.n ? 'talk' : on ? 'cheer' : 'idle'} />
                  <span className={w.en.length > 9 ? 'long' : ''}>{has ? w.en : '?'}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </main>
      <Coach>{have ? <>Chạm vào sticker để nghe {sel ? <em>{sel.sentence ?? sel.en}</em> : 'lại từ đó nhé!'}</> : <>Album còn trống. Bé học bài để nhận sticker nhé!</>}</Coach>
    </div>
  )
}

/* ───────────── parents' corner ───────────── */
const fmt = (ms: number) => new Date(ms).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })
export function Parent({ onHome }: { onHome: () => void }) {
  const s = useStore()
  const [confirm, setConfirm] = useState(false)
  const [credits, setCredits] = useState<Record<string, { file: string; author: string; license: string; url: string }>>({})
  useEffect(() => {
    music.start('map')
    fetch(`${import.meta.env.BASE_URL}photos/credits.json`).then((r) => r.json()).then(setCredits).catch(() => {})
  }, [])
  const learned = TEACHABLE.filter((t) => s.srs[t.id])
  return (
    <div className="screen parent">
      <TopBar onHome={onHome} title="Góc ba mẹ" />
      <main className="content scroll">
        <section className="panel">
          <h2>Tiến độ</h2>
          <p className="muted">{learned.length}/{TEACHABLE.length} từ đã luyện. Mỗi đảo có 3 sao = 3 cấp độ khó; mỗi cấp thêm từ mới và trò chơi mới. Từ trả lời đúng ngay sẽ lên một bậc và được hẹn ôn lại sau {GAPS.slice(1).join(', ')} ngày.</p>
          {LIVE.map((i) => (
            <details key={i.id} className="topic" open={islandStars(s, i) > 0}>
              <summary><b>{i.title}</b> <span className="muted">{i.vi}</span> <Stars n={islandStars(s, i)} size={20} /></summary>
              <table className="words">
                <thead><tr><th>Từ</th><th>Nghĩa</th><th>Mức nhớ</th><th>Ôn lại</th></tr></thead>
                <tbody>
                  {i.levels.flatMap((l) => l.newItems.map((w) => {
                    const r = s.srs[w], it = item(w)
                    return (
                      <tr key={w}>
                        <td><b>{it.en}</b> <span className="lv">{'★'.repeat(l.stars)}</span></td>
                        <td>{it.vi}</td>
                        <td><span className="boxes" aria-label={r ? `Bậc ${r.box} trên 4` : 'Chưa học'}>{[1, 2, 3, 4].map((b) => <i key={b} className={r && r.box >= b ? 'on' : ''} />)}</span></td>
                        <td className="num">{r ? (r.due <= Date.now() ? 'Hôm nay' : fmt(r.due)) : '—'}</td>
                      </tr>
                    )
                  }))}
                </tbody>
              </table>
            </details>
          ))}
        </section>
        <section className="panel">
          <h2>Bạn đồng hành</h2>
          <p className="muted">Bạn nhỏ làm mẫu các động tác cho bé.</p>
          <div className="kid-pick">
            {(['girl', 'boy'] as const).map((k) => (
              <button key={k} type="button" className={s.kid === k ? 'on' : ''} aria-pressed={s.kid === k} onClick={() => actions.setKid(k)}>
                <Animal id={k} action={s.kid === k ? 'wave' : 'idle'} />
                <b>{k === 'girl' ? 'Bạn gái' : 'Bạn trai'}</b>
              </button>
            ))}
          </div>
        </section>
        <section className="panel">
          <h2>Cài đặt</h2>
          <label className="switch"><input type="checkbox" checked={s.viVoice} onChange={(e) => actions.setVi(e.target.checked)} /> <span>Foxy hướng dẫn bằng tiếng Việt</span></label>
          <label className="switch"><input type="checkbox" checked={s.musicOn} onChange={(e) => actions.setMusic(e.target.checked)} /> <span>Nhạc nền nhẹ nhàng</span></label>
          <label className="slider"><span>Âm lượng nhạc</span><input type="range" min={0} max={1} step={0.05} value={s.musicVol} disabled={!s.musicOn} onChange={(e) => actions.setMusicVol(+e.target.value)} /><b>{Math.round(s.musicVol * 100)}%</b></label>
          <label className="switch"><input type="checkbox" checked={s.unlockAll} onChange={(e) => actions.setUnlock(e.target.checked)} /> <span>Mở khóa tất cả các chặng</span></label>
          <div className="row left">
            {confirm ? (
              <>
                <Btn tone="pink" onClick={() => { actions.reset(); setConfirm(false) }}>Xóa thật</Btn>
                <Btn tone="paper" onClick={() => setConfirm(false)}>Giữ lại</Btn>
              </>
            ) : (
              <Btn tone="paper" icon="replay" onClick={() => setConfirm(true)}>Xóa toàn bộ tiến độ</Btn>
            )}
          </div>
        </section>
        <section className="panel">
          <h2>Nguồn tư liệu</h2>
          <p className="muted">Nhân vật và cảnh nền: vẽ riêng cho ứng dụng này. Nhạc nền: máy tự soạn khi chơi, không dùng bản thu nào. Bài hát: tiếng hát phát từ video chính thức trên YouTube (Super Simple Songs, Noodle & Pals) nên cần có mạng; khi mất mạng, vài bài dân ca thuộc phạm vi công cộng được máy tự chơi nhạc không lời. Giọng tiếng Anh: Microsoft Edge neural TTS. Giọng tiếng Việt: VieNeu-TTS. Ảnh thật: Wikimedia Commons, theo giấy phép ghi bên dưới.</p>
          <ul className="credits">
            {Object.entries(credits).map(([k, c]) => (
              <li key={k}><b>{k}</b>: <a href={c.url} target="_blank" rel="noopener noreferrer">{c.file}</a> · {c.author || 'không rõ'} · {c.license}</li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  )
}
