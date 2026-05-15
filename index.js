
//Variaveis que comunicam com a tela 
const setupContainer = document.getElementById('setup-container')
const gameContainer = document.getElementById('game-container')
const wordDisplay = document.getElementById('word-display')
const gameMessage = document.getElementById('game-message')
const errorCount = document.getElementById('error-count')
const resetBtn = document.getElementById('reset-btn')

const URL_API = 'https://api-palavras-8ptt.onrender.com/'

const somAcerto = new Audio('sons/acerto.mp3')
const somErro = new Audio('sons/erro.mp3')



async function iniciarJogo(event) {
    if (event.key == "Enter") {
        const nickname = document.getElementById('nickname-input').value
        const dificuldade = document.getElementById('dificuldade').value

        if (!nickname) {
            alert('preencha o seu nome')
            return
        }

        const response = await fetch(`${URL_API}/iniciar`,
            {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nickname: nickname, nivel: dificuldade })

            }
        );

        const data = await response.json()

        if (data.erro) {
            alert(data.erro)
            return
        }

        setupContainer.classList.add('hidden')
        gameContainer.classList.remove('hidden')
        document.getElementById('player-display').innerText = data.mensagem
        document.getElementById('dificuldade-escolhida').innerText = (` dificuldade: ${data.nivel}`)


        buscarPalavra()
    }

}

async function buscarPalavra() {
    const response = await fetch(`${URL_API}/status`, {
        credentials: 'include',
        //não precisa colocar o GET, ele reconhece automaticamente

    })

    const data = await response.json()

    wordDisplay.innerHTML = ''

    //cria os espaços dos caracteres da palavra sorteada, os risquinhos embaixo para preencher as palavras
    for (let i = 0; i < data.qtde_caracteres; i++) {
        const span = document.createElement('span')
        span.className = 'letter-slot'
        span.id = `slot-${i}`
        wordDisplay.appendChild(span)//adiciona dentro da div
    }

    document.getElementById('dica').innerText = data.dica



}

async function tentarLetra() {
    if (event.key == "Enter") {
        const input = document.getElementById('letter-input')
        const caractere = input.value
        input.value = ''
        input.focus()


        if (!caractere) {
            alert('Digite um caractere para jogar!')
            return
        }

        const response = await fetch(`${URL_API}/tentativa`, {
            method: "POST",
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ caractere: caractere })
        })

        const data = await response.json()

        //atualiza as letras caso tenha atualizado
        //no retorno tem data.posicoes[2, 6, 7]
        data.posicoes.forEach(pos => {
            document.getElementById(`slot-${pos}`).innerText = caractere
        })
        // toca som de acerto ou erro
            if (data.posicoes.length > 0) {
                somAcerto.play()
            } else {
                somErro.play()
            }

            errorCount.innerText = data.erros_atuais
            gameMessage.innerText = data.mensagem



              if (data.status_jogo != 'Jogando!'){
                resetBtn.classList.remove('hidden')
              }

            //se terminar o jogo
            if (data.status_jogo == 'Derrota') {
                gameMessage.style.color = 'white'
                document.body.style.background = 'red'
                document.getElementById('palavra-derrota').innerText = `A palavra era: ${data.palavra}`


            } else {
                gameMessage.style.color = 'white'
                document.body.style.background = 'green'
            }


    }
}

function reiniciarJogo() {
    location.reload()

}


