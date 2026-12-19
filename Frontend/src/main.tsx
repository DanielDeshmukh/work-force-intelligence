import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import './styles/owi-auth.css'
import './styles/owi-dash.css'
import './styles/owi-modal.css'
import './styles/owi-scrollbar.css'
import './styles/owi-tooltip.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)