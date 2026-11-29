import { ref } from 'vue'

export type FatalErrorKind = 'server' | 'crash'

// Estado global: quando preenchido, o App troca a página atual pela tela de erro.
const fatalError = ref<FatalErrorKind | null>(null)

export function useFatalError() {
  function setFatalError(kind: FatalErrorKind) {
    fatalError.value = kind
  }

  return { fatalError, setFatalError }
}
