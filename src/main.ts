import '@fontsource/jersey-15'
import './style.css'
import './screens.css'
import './juice.css'
import './layout.css'
import { startApp } from './ui/app.ts'

const app = document.querySelector<HTMLElement>('#app')
if (app) startApp(app)
