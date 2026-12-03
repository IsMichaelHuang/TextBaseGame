import '@fontsource-variable/pixelify-sans'
import './style.css'
import './screens.css'
import { startApp } from './ui/app.ts'

const app = document.querySelector<HTMLElement>('#app')
if (app) startApp(app)
