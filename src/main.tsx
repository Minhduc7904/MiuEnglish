import '@fontsource/baloo-2/latin-700.css'
import '@fontsource/baloo-2/latin-ext-700.css'
import '@fontsource/baloo-2/vietnamese-700.css'
import '@fontsource/baloo-2/latin-800.css'
import '@fontsource/baloo-2/latin-ext-800.css'
import '@fontsource/baloo-2/vietnamese-800.css'
import '@fontsource/nunito/latin-600.css'
import '@fontsource/nunito/latin-ext-600.css'
import '@fontsource/nunito/vietnamese-600.css'
import '@fontsource/nunito/latin-700.css'
import '@fontsource/nunito/latin-ext-700.css'
import '@fontsource/nunito/vietnamese-700.css'
import '@fontsource/nunito/latin-800.css'
import '@fontsource/nunito/latin-ext-800.css'
import '@fontsource/nunito/vietnamese-800.css'
import './styles/app.css'
import './styles/games.css'
import './styles/colors.css'
import './styles/food.css'
import './styles/animals.css'
import './styles/toys.css'
import './styles/weather.css'
import './styles/play.css'
import './styles/songs.css'
import './styles/train.css'
import './styles/noodle.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { warmAudio } from './lib/audio'
import App from './App'

warmAudio()
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
