import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { profile } from './data/portfolio'
import 'lenis/dist/lenis.css'
import './index.css'

document.title = `${profile.name} — ${profile.role}`

// greeting for anyone who opens the developer tools
console.log(
  `%cHi, curious one 👋%c\nCode: ${profile.socials.github}\nTip: press \` on the page for a terminal.`,
  'color:#34d399;font-size:16px;font-weight:bold',
  ''
)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
