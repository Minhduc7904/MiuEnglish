import { useEffect } from 'react'
import { Art } from '../components/Art'
import { Btn, Coach, Confetti, Icon } from '../components/ui'
import type { Island, Item, Level } from '../content/types'
import { play, sfx, vi } from '../lib/audio'
import { useStore } from '../lib/store'
import { E } from './shared'

/* The level's star flies in: one star per finished level, three stars = the whole island. */
type Props = { island: Island; level: Level; items: Item[]; fresh: Item[]; perfect: boolean; onNext: () => void; onAlbum: () => void; onAgain: () => void }
export function Reward({ island, level, items, fresh, perfect, onNext, onAlbum, onAgain }: Props) {
  useEffect(() => {
    sfx.win()
    setTimeout(sfx.star, 900)
    play('e_hooray', vi('star'), perfect && vi('perfect'), fresh.length > 0 && vi('sticker'))
  }, []) // eslint-disable-line
  const { done } = useStore()
  const show = (fresh.length ? fresh : items).slice(0, 8)
  return (
    <>
      <Confetti />
      <div className="reward">
        <h2 className="title big">You did it!</h2>
        <div className={`level-stars ${perfect ? 'perfect' : ''}`} aria-label={`Sao thứ ${level.stars} của đảo ${island.title}`}>
          {[1, 2, 3].map((n) => (
            <span key={n} className={n === level.stars ? 'on new' : done[island.levels[n - 1].id] ? 'on' : ''}><Icon name="star" size={72} /></span>
          ))}
        </div>
        <p className="sub">
          {island.title} · sao thứ {level.stars}
          {perfect && <span className="perfect-chip"><Icon name="sparkle" size={18} /> Hoàn hảo!</span>}
        </p>
        <div className={`sticker-row ${show.length > 6 ? 'many' : ''}`}>
          {show.map((it) => (
            <div key={it.id} className="sticker pop">
              <Art art={it.art} action={it.topic === 'animals' ? 'cheer' : undefined} />
              <span className={it.en.length > 9 ? 'long' : ''}>{it.en}</span>
            </div>
          ))}
        </div>
        <div className="row">
          <Btn size="lg" icon="right" pulse onClick={onNext}>Tiếp tục</Btn>
          <Btn tone="paper" icon="book" onClick={onAlbum}>Album</Btn>
          <Btn tone="paper" icon="replay" onClick={onAgain}>Chơi lại</Btn>
        </div>
      </div>
      <Coach mood="cheer">
        {perfect ? <>Không sai lần nào: <E>hoàn hảo!</E> Bé nhận ngôi sao thứ {level.stars} rồi!</> : <>Bé nhận được <E>ngôi sao thứ {level.stars}</E> của đảo! Ngày mai Foxy sẽ nhắc bé ôn lại nhé.</>}
      </Coach>
    </>
  )
}
