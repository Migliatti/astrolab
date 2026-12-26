// A tela de carregamento vive no index.html, para aparecer antes do JavaScript.
// A cena chama isto quando o primeiro quadro já está na tela.
export function finishLoading(root = document) {
  root.getElementById('loading')?.remove()
}
