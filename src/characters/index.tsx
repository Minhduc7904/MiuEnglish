import type { FC } from 'react'
import { Rig } from '../rig/Rig'
import type { Animator } from '../rig/core'
import { type QOpt, bipedAnim, birdAnim, birdSpeed, duckAnim, duckSpeed, fishAnim, fishSpeed, frogAnim, frogSpeed, quadAnim, quadSpeed } from '../rig/animators'
import { Biped, bipedOpt, fox, monkey } from './Biped'
import { boy, girl } from './Kid'
import { TOUCH } from './kidParts'
import { Bird, Duck, Fish, Frog } from './Others'
import { type QSpec, Quadruped, cat, cow, dog, elephant, lion, pig } from './Quadruped'
import { MORE, type MoreId } from './more'
import { PEOPLE, type JobId } from './people'
import { ZOO, type ZooId } from './zoo'

export type AnimalId = 'cat' | 'dog' | 'bird' | 'fish' | 'duck' | 'cow' | 'pig' | 'lion' | 'monkey' | 'elephant' | 'frog' | 'fox' | 'boy' | 'girl' | MoreId | ZooId | JobId
export type SceneId = 'meadow' | 'farm' | 'savanna' | 'jungle' | 'pond' | 'sea' | 'playground'

export type CharDef = {
  Art: FC
  animate: Animator
  speed: (action: string, at: number) => number
  scene: SceneId
  /** the "real movement" this animal performs in the Move game */
  move: string
}

const quad = (s: QSpec, o: QOpt, scene: SceneId, move: string): CharDef => ({
  Art: () => <Quadruped s={s} />,
  animate: quadAnim(o),
  speed: quadSpeed(o),
  scene,
  move,
})
const still = () => 0

export const CHARS: Record<AnimalId, CharDef> = {
  cat: quad(cat, { seed: 1, len: 32, walk: [1.25, 24, 0.62], run: [2.6, 36, 0.34], gait: 'gallop', wag: 1 }, 'meadow', 'walk'),
  dog: quad(dog, { seed: 2, len: 36, walk: [1.4, 24, 0.62], run: [2.5, 38, 0.32], gait: 'gallop', wag: 2.2 }, 'meadow', 'run'),
  cow: quad(cow, { seed: 3, len: 38, walk: [0.95, 20, 0.66], run: [1.9, 28, 0.45], gait: 'trot', wag: 0.8 }, 'farm', 'walk'),
  pig: quad(pig, { seed: 4, len: 26, walk: [1.5, 22, 0.62], run: [3, 30, 0.45], gait: 'trot', wag: 0.5 }, 'farm', 'run'),
  lion: quad(lion, { seed: 5, len: 36, walk: [1.15, 24, 0.62], run: [2.4, 38, 0.32], gait: 'gallop', wag: 0.8 }, 'savanna', 'roar'),
  elephant: quad(elephant, { seed: 6, len: 34, walk: [0.8, 18, 0.68], run: [1.6, 24, 0.5], gait: 'trot', wag: 0.5 }, 'savanna', 'stomp'),
  monkey: { Art: () => <Biped s={monkey} />, animate: bipedAnim(bipedOpt(monkey, 7, 78)), speed: still, scene: 'jungle', move: 'jump' },
  fox: { Art: () => <Biped s={fox} />, animate: bipedAnim(bipedOpt(fox, 8, 60)), speed: still, scene: 'meadow', move: 'jump' },
  boy: { Art: () => <Biped s={boy} />, animate: bipedAnim(bipedOpt(boy, 9, 62, 128, TOUCH)), speed: still, scene: 'playground', move: 'jump' },
  girl: { Art: () => <Biped s={girl} />, animate: bipedAnim(bipedOpt(girl, 10, 62, 128, TOUCH)), speed: still, scene: 'playground', move: 'jump' },
  frog: { Art: Frog, animate: frogAnim, speed: frogSpeed, scene: 'pond', move: 'jump' },
  bird: { Art: Bird, animate: birdAnim, speed: birdSpeed, scene: 'meadow', move: 'fly' },
  duck: { Art: Duck, animate: duckAnim, speed: duckSpeed, scene: 'pond', move: 'walk' },
  fish: { Art: Fish, animate: fishAnim, speed: fishSpeed, scene: 'sea', move: 'swim' },
  ...MORE,
  ...ZOO,
  ...PEOPLE,
}

/** One shared frame so every character is drawn at the same scale. */
export const BOX = '-125 -200 250 215'

type Props = { id: AnimalId; action?: string; actionKey?: number; still?: number; className?: string; title?: string }
export function Animal({ id, action = 'idle', actionKey, still, className, title }: Props) {
  const d = CHARS[id]
  return (
    <svg viewBox={BOX} className={className} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true} style={{ overflow: 'visible' }}>
      <Rig animator={d.animate} action={action} actionKey={actionKey} fixedT={still}>
        <d.Art />
      </Rig>
    </svg>
  )
}
