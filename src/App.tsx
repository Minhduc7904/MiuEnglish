import { useState } from 'react'
import type { LessonId } from './data/lessons'
import { play, stop, vi } from './lib/audio'
import { AppIcon, Gallery } from './screens/Gallery'
import { Home } from './screens/Home'
import { LessonScreen } from './screens/Lesson'
import { Album, Parent, Title } from './screens/Other'

type Route = { name: 'title' | 'home' | 'album' | 'parent' } | { name: 'lesson'; id: LessonId | 'review' }

export default function App() {
  const [route, setRoute] = useState<Route>({ name: 'title' })
  const go = (r: Route) => { stop(); setRoute(r) }
  const home = () => go({ name: 'home' })
  if (location.hash === '#gallery') return <Gallery />
  if (location.hash === '#icon') return <AppIcon />
  /* dev deep link, e.g. #dev-wild-move or #dev-album */
  const dev = /^#dev-(\w+)(?:-(\w+))?$/.exec(location.hash)
  if (dev && route.name === 'title') {
    const [, a, b] = dev
    if (a === 'home' || a === 'album' || a === 'parent') return (setRoute({ name: a }), null)
    return <LessonScreen id={a as LessonId} startAt={b} onHome={home} onAlbum={() => go({ name: 'album' })} />
  }
  switch (route.name) {
    case 'title':
      return <Title onPlay={() => { setRoute({ name: 'home' }); play('e_hi', vi('title')) }} />
    case 'home':
      return <Home onLesson={(id) => go({ name: 'lesson', id })} onAlbum={() => go({ name: 'album' })} onParent={() => go({ name: 'parent' })} />
    case 'lesson':
      return <LessonScreen key={route.id} id={route.id} onHome={home} onAlbum={() => go({ name: 'album' })} />
    case 'album':
      return <Album onHome={home} />
    case 'parent':
      return <Parent onHome={home} />
  }
}
