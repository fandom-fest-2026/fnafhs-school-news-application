import { createApp } from 'vue'
import App from './app/App.vue'
import router from './app/router'
import './shared/interfaces/palette.css'
import './shared/interfaces/theme.css'
import './shared/interfaces/responsive.css'
createApp(App).use(router).mount('#app')
