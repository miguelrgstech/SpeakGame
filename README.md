# Speak Right: jogo fonético em inglês

Um jogo em Python que mostra uma palavra em **português**. Você precisa **falar a tradução em inglês** no microfone. O programa escuta, transforma sua fala em texto e confere se você acertou.

> Python Pro · Módulo 4 · Aula 4 (M4L4)

---

## Como o jogo funciona

1. Você escolhe o nível: `fácil`, `médio` ou `difícil`.
2. O jogo sorteia a ordem das palavras e mostra uma em português.
3. Você fala a tradução em inglês.
4. Acertou: **+1 ponto**. Errou ou não foi entendido: **+1 erro**.
5. O jogo termina com **3 erros** ou quando as palavras acabam.

---

## 1. Instalação

### Passo 1: abra o terminal

- **Na sua IDE** (mais fácil): PyCharm → aba **Terminal** · VS Code → menu Terminal → New Terminal
- **Windows:** tecla Windows → digite `cmd` → Enter
- **Mac:** Cmd + Espaço → digite `Terminal` → Enter

### Passo 2: instale tudo com um comando

```bash
pip install sounddevice scipy SpeechRecognition googletrans==4.0.0rc1
```

Se aparecer que o `pip` não é reconhecido, use:

```bash
python -m pip install sounddevice scipy SpeechRecognition googletrans==4.0.0rc1
```

(Windows: `py -m pip ...` · Mac/Linux: `python3 -m pip ...`)

### Passo 3: teste

```python
import sounddevice, scipy, speech_recognition, googletrans
print("OK! Tudo instalado.")
```

Se imprimir `OK! Tudo instalado.`, está pronto.

> **Precisa de internet:** o reconhecimento de voz e a tradução usam serviços online do Google.

### O que cada biblioteca faz

| Biblioteca (`pip`) | Como importamos | Para que serve |
|---|---|---|
| `sounddevice` | `import sounddevice as sd` | Grava o som do microfone |
| `scipy` | `import scipy.io.wavfile as wav` | Salva a gravação em um arquivo `.wav` |
| `SpeechRecognition` | `import speech_recognition as sr` | Transforma áudio em texto |
| `googletrans` | `from googletrans import Translator` | Traduz texto para outro idioma |

O nome no `pip` é `SpeechRecognition`, mas no código escrevemos `speech_recognition`.

---

## 2. Revisão da aula anterior (L3)

**Transcrição** é transformar **áudio (fala)** em **texto**. É o que acontece nas legendas automáticas do YouTube e no ditado por voz do WhatsApp.

```
Você fala  →  sounddevice grava  →  scipy salva em .wav  →  speech_recognition vira texto  →  googletrans traduz
```

```python
import sounddevice as sd
import scipy.io.wavfile as wav
import speech_recognition as sr
from googletrans import Translator

duration = 5        # segundos de gravação
sample_rate = 44100

print("Fale agora...")
recording = sd.rec(int(duration * sample_rate),
                   samplerate=sample_rate, channels=1, dtype="int16")
sd.wait()                                        # espera terminar de gravar
wav.write("output.wav", sample_rate, recording)  # salva o arquivo

recognizer = sr.Recognizer()
with sr.AudioFile("output.wav") as source:
    audio = recognizer.record(source)

try:
    text = recognizer.recognize_google(audio, language="pt-BR")  # áudio -> texto
    print("Você disse:", text)

    translator = Translator()
    translated = translator.translate(text, dest="en")           # texto -> inglês
    print("Tradução:", translated.text)
except sr.UnknownValueError:
    print("A fala não pôde ser reconhecida.")
except sr.RequestError as e:
    print(f"Service error: {e}")
```

---

## 3. O que é novo no jogo

| Ideia | Exemplo no jogo | Para que serve |
|---|---|---|
| Dicionário de listas | `words_by_level` | Guardar as palavras de cada nível |
| `input()` + `while` | escolha do nível | Repetir a pergunta até digitar um nível válido |
| `random.shuffle()` | `random.shuffle(word_list)` | Embaralhar as palavras |
| Loop `for` | `for word in word_list:` | Repetir a rodada para cada palavra |
| Contadores | `score` e `errors` | Guardar pontos e erros (`+= 1`) |
| Função com `in` | `acertou(options, correct)` | Ver se você falou a palavra certa |
| `break` / `continue` | Game over / pular palavra | Sair do loop ou ir para a próxima palavra |

---

## 4. O código explicado

O jogo completo, com comentários, está no arquivo [`main.py`](main.py). Resumo por partes:

**Parte 1: importações e configurações.** As 4 primeiras bibliotecas são as da L3. `random` embaralha as palavras e `time` faz pausas. `duration` é o tempo para falar e `max_errors` é o limite de erros.

**Parte 2: palavras e nível.** O dicionário tem *chave* = nível e *valor* = lista de palavras. `.strip().lower()` limpa o que foi digitado, e o `while` repete a pergunta enquanto o nível não existir.

**Parte 3: loop e gravação.** `for word in word_list` repete tudo que está recuado abaixo, uma vez por palavra. A gravação é igual à da L3.

**Parte 4: reconhecer.** O Google agora espera **inglês** (`language="en-US"`). Com `show_all=True` ele devolve todas as opções que achou (por exemplo `"dog"`, `"Doug"`), e não só a primeira.

**Parte 5: comparar e pontuar.** A resposta certa vem do próprio dicionário: cada palavra em português tem uma lista de respostas aceitas em inglês. A função `acertou()` tira maiúsculas e pontuação e aceita a palavra sozinha ou numa frase curta (`"the cat"`). Acertou: soma ponto. Errou: soma erro e mostra a resposta. Com `errors >= max_errors`, o `break` encerra o loop.

**Parte 6: tratamento de erros.** `UnknownValueError` significa que a fala não foi entendida (conta como erro). `RequestError` indica problema de internet ou do serviço.

**Por que não usamos o `googletrans` aqui?** Para descobrir a resposta certa ele não é confiável: não aceita `src="pt-BR"` (dá erro e o jogo pulava todas as palavras, ficando com 0 pontos) e traduz "cachorro" como "puppy". Com as respostas no dicionário, a correção é sempre a mesma.

---

## 5. Como fazer o seu: passo a passo

Construa em etapas e **teste cada uma** antes de seguir.

| Etapa | O que fazer | Como testar |
|---|---|---|
| 1 | Importações e configurações | Rode: não deve dar erro |
| 2 | Dicionário e escolha do nível | Digite um nível errado: ele pergunta de novo? |
| 3 | Loop que mostra a palavra e grava | Fale e veja a mensagem "Gravação concluída" |
| 4 | Reconhecimento e tradução | Imprima "Você disse" e "Tradução" |
| 5 | Pontos, erros e game over | Erre 3 vezes de propósito: o jogo acaba? |

**Dicas:**
- Leia o erro no terminal: a **última linha** diz o que deu errado e em qual linha.
- Cuidado com o **recuo** (indentação): o código dentro do `for` e do `try` precisa estar alinhado.
- Use o exemplo como guia, mas coloque **suas palavras e suas mensagens**.

---

## 6. Problemas comuns

| Problema | Solução |
|---|---|
| Erro de áudio ou o script trava | Feche programas que usam o microfone (Zoom, Meet) e rode de novo |
| A fala quase nunca é reconhecida | Fale perto do microfone, em ambiente silencioso, logo após "Fale agora..." |
| `ModuleNotFoundError` | A biblioteca não foi instalada nesse Python: rode o `pip install` no terminal da própria IDE |
| Fala certo e mesmo assim não pontua | Confira se a resposta está na lista da palavra em `words_by_level` |
| Nada é reconhecido | Veja qual microfone é o padrão do Windows (Configurações → Sistema → Som → Entrada). O `sounddevice` usa esse |
| `Service error` | Confira sua internet e tente de novo |
| Mac: nada é gravado | Ajustes do Sistema → Privacidade e Segurança → Microfone → permita o Terminal/IDE |
| Linux: erro de PortAudio | `sudo apt install libportaudio2` |

---

## 7. Ideias para personalizar

- Trocar as palavras ou criar um **novo nível** (ex.: `"animais"`) no dicionário `words_by_level`, sempre com a lista de respostas em inglês.
- Mudar a quantidade de **vidas** com `max_errors`.
- Dar **mais tempo** para falar aumentando `duration`.
- Ignorar pontuação na comparação com `.strip(".,!? ")` em `recognised`.
- Mostrar a **porcentagem de acertos** no final: `score / len(word_list)`.
- Praticar **outro idioma**: troque `dest="en"` e `language="en"` por `"es"` (espanhol).
- Deixar as mensagens mais divertidas, com emojis.

> Primeiro faça o jogo funcionar igual ao exemplo. Depois comece a personalizar.

---

## 8. Versão animada no navegador: Monstro do Gelo

Além do `main.py`, o projeto tem uma versão com tela: você escolhe um herói (Pira, Kai ou Bip) e ataca o **Glacius, o Monstro do Gelo**, falando as palavras em inglês. Acertos seguidos fazem **combo** e o golpe fica mais forte. Com 3 erros, o herói congela.

| Arquivo | O que é |
|---|---|
| `index.html` | As telas do jogo |
| `style.css` | O visual: cenário, luzes e animações |
| `script.js` | A lógica: palavras, correção, ataques e microfone |
| `servidor.py` | Reconhece a fala pelo Python (o mesmo Google do `main.py`) |

**Como jogar (recomendado):** no terminal do VS Code, rode o comando abaixo. O jogo abre no navegador em `http://127.0.0.1:5050`.

```bash
python servidor.py
```

O navegador grava a sua fala e manda para o `servidor.py`, que reconhece igual ao `main.py`. Assim funciona em qualquer navegador e usa o microfone escolhido no botão **🎤 Testar microfone**.

**Pelo Live Server:** clique com o botão direito no `index.html` → **Open with Live Server**. Se o `servidor.py` estiver rodando, o jogo usa ele. Se não estiver, usa o reconhecimento de voz do próprio navegador (Chrome ou Edge), que nem sempre entende.

**Sem microfone:** use "Digitar a resposta".

---

## Checklist final

- [ ] O jogo roda do começo ao fim sem erros
- [ ] Valida o nível digitado
- [ ] Grava, reconhece e traduz a palavra
- [ ] Conta pontos e erros corretamente
- [ ] Termina com **Game over** ao atingir o limite de erros
- [ ] Mostra a pontuação no final
