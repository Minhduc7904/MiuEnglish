import { useState } from 'react'
import { islandOf } from './content/islands'
import { play, stop, how } from './lib/audio'
import { AppIcon, Gallery } from './screens/Gallery'
import { Home } from './screens/Home'
import { IslandScreen } from './screens/Island'
import { LevelScreen } from './screens/Lesson'
import { Album, Parent, Title } from './screens/Other'
import { Play } from './screens/Play'
import { Songs } from './screens/Songs'

type Route = { name: 'title' | 'home' | 'album' | 'parent' | 'play' | 'songs' } | { name: 'island'; id: string } | { name: 'level'; id: string }

export default function App() {
  const [route, setRoute] = useState<Route>({ name: 'title' })
  const go = (r: Route) => { stop(); setRoute(r) }
  const home = () => go({ name: 'home' })
  const level = (id: string) => go({ name: 'level', id })
  if (location.hash.startsWith('#gallery')) return <Gallery />
  if (location.hash === '#icon') return <AppIcon />
  /* dev deep links: #dev-home, #dev-island-move, #dev-move-2-1 (level, step index or game name) */
  const dev = /^#dev-(home|album|parent|play|songs|island|[a-z0-9]+-\d)(?:-(\w+))?/.exec(location.hash)
  if (dev && route.name === 'title') {
    const [, a, b] = dev
    if (a === 'home' || a === 'album' || a === 'parent' || a === 'play' || a === 'songs') return (setRoute({ name: a }), null)
    if (a === 'island') return (setRoute({ name: 'island', id: b }), null)
    return <LevelScreen id={a} startAt={b} onExit={() => go({ name: 'island', id: islandOf(a).id })} onAlbum={() => go({ name: 'album' })} />
  }
  switch (route.name) {
    case 'title':
      return <Title onPlay={() => { setRoute({ name: 'home' }); play('e_hi', how('title')) }} />
    case 'home':
      return <Home onIsland={(id) => go({ name: 'island', id })} onLevel={level} onAlbum={() => go({ name: 'album' })} onParent={() => go({ name: 'parent' })} onPlay={() => go({ name: 'play' })} onSongs={() => go({ name: 'songs' })} />
    case 'island':
      return <IslandScreen key={route.id} id={route.id} onBack={home} onLevel={level} />
    case 'level': {
      const island = islandOf(route.id).id
      return <LevelScreen key={route.id} id={route.id} onExit={() => go({ name: 'island', id: island })} onAlbum={() => go({ name: 'album' })} />
    }
    case 'album':
      return <Album onHome={home} />
    case 'parent':
      return <Parent onHome={home} />
    case 'play':
      return <Play onHome={home} />
    case 'songs':
      return <Songs onHome={home} />
  }
}
