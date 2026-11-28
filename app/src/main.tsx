import { createRoot } from 'react-dom/client'
import './ui/fonts.css'
import './ui/tokens.css'
import './ui/base.css'
import { App } from './App'

createRoot(document.getElementById('root')!).render(<App />)
