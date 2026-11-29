import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { ApiError } from './api/client'
import { useToast } from './composables/useToast'
import { useFatalError } from './composables/useFatalError'
import './assets/style.css'

const app = createApp(App)

// Erro de API que escapou de um try/catch vira toast; qualquer outro erro é uma falha real do front
app.config.errorHandler = (err) => {
  if (err instanceof ApiError) {
    useToast().showToast(err.message, 'error')
    return
  }
  if (err instanceof DOMException && err.name === 'AbortError') return
  console.error(err)
  useFatalError().setFatalError('crash')
}

router.onError((err) => {
  console.error(err)
  useFatalError().setFatalError('crash')
})

app.use(router)
app.mount('#app')
