import { useEffect, useState } from 'react'
import { Animal } from '../characters'
import { Btn, Coach, Icon, Sea, TopBar } from '../components/ui'
import { ALL_WORDS, VI, type WordId, sentence } from '../data/lessons'
import { play, useClip, vi } from '../lib/audio'
import { GAPS, actions, useStore } from '../lib/store'
import { Stage } from '../scenes/Stage'

/* ───────────── title ───────────── */
export function Title({ onPlay }: { onPlay: () => void }) {
  return (
    <div className="screen title-screen">
      <Stage animal="fox" action="wave" scene="meadow" k={1.3} className="title-stage" label="Foxy vẫy tay chào" />
      <div className="title-card">
        <p className="kicker">Học tiếng Anh cùng các bạn thú</p>
        <h1 className="logo">Foxy <span>English</span></h1>
        <Btn size="lg" icon="play" pulse onClick={onPlay}>Bắt đầu</Btn>
      </div>
    </div>
  )
}

/* ───────────── sticker album ───────────── */
export function Album({ onHome }: { onHome: () => void }) {
  const { stickers } = useStore()
  const [sel, setSel] = useState<WordId | null>(null)
  const clip = useClip()
  useEffect(() => { play(vi(stickers.length ? 'album' : 'album_empty')) }, []) // eslint-disable-line
  return (
    <div className="screen album">
      <Sea />
      <TopBar onHome={onHome} title={`Album sticker ${stickers.length}/${ALL_WORDS.length}`} />
      <main className="content">
        <ul className="album-grid">
          {ALL_WORDS.map((w) => {
            const has = stickers.includes(w)
            return (
              <li key={w}>
                <button type="button" className={`sticker ${has ? '' : 'missing'} ${sel === w ? 'sel' : ''}`} disabled={!has} onClick={() => { setSel(w); play(`n_${w}`, `s_${w}`) }} aria-label={has ? w : 'Chưa mở'}>
                  <Animal id={w} action={sel === w && clip === `n_${w}` ? 'talk' : sel === w ? 'cheer' : 'idle'} still={has ? undefined : 0.5} />
                  <span>{has ? w : '?'}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </main>
      <Coach>{stickers.length ? <>Chạm vào sticker để nghe {sel ? <em>{sentence(sel)}</em> : 'tên các bạn nhé!'}</> : <>Album còn trống. Bé học bài để nhận sticker nhé!</>}</Coach>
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
    fetch(`${import.meta.env.BASE_URL}photos/credits.json`).then((r) => r.json()).then(setCredits).catch(() => {})
  }, [])
  const learned = ALL_WORDS.filter((w) => s.srs[w])
  return (
    <div className="screen parent">
      <TopBar onHome={onHome} title="Góc ba mẹ" />
      <main className="content scroll">
        <section className="panel">
          <h2>Tiến độ từ vựng</h2>
          <p className="muted">{learned.length}/{ALL_WORDS.length} từ đã học. Mỗi lần bé trả lời đúng ngay, từ lên một bậc và được hẹn ôn lại sau {GAPS.slice(1).join(', ')} ngày.</p>
          <table className="words">
            <thead><tr><th>Từ</th><th>Nghĩa</th><th>Mức nhớ</th><th>Ôn lại</th></tr></thead>
            <tbody>
              {ALL_WORDS.map((w) => {
                const r = s.srs[w]
                return (
                  <tr key={w}>
                    <td><b>{w}</b></td>
                    <td>{VI[w]}</td>
                    <td><span className="boxes" aria-label={r ? `Bậc ${r.box} trên 4` : 'Chưa học'}>{[1, 2, 3, 4].map((b) => <i key={b} className={r && r.box >= b ? 'on' : ''} />)}</span></td>
                    <td className="num">{r ? (r.due <= Date.now() ? 'Hôm nay' : fmt(r.due)) : '—'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </section>
        <section className="panel">
          <h2>Cài đặt</h2>
          <label className="switch"><input type="checkbox" checked={s.viVoice} onChange={(e) => actions.setVi(e.target.checked)} /> <span>Foxy hướng dẫn bằng tiếng Việt</span></label>
          <label className="switch"><input type="checkbox" checked={s.unlockAll} onChange={(e) => actions.setUnlock(e.target.checked)} /> <span>Mở khóa tất cả bài học</span></label>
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
          <p className="muted">Nhân vật và cảnh nền: vẽ riêng cho ứng dụng này. Giọng tiếng Anh: Microsoft Edge neural TTS. Giọng tiếng Việt: VieNeu-TTS. Ảnh thật: Wikimedia Commons, theo giấy phép ghi bên dưới.</p>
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

export { Icon }
