# Como rodar o Speak Right

O projeto tem duas versões do mesmo jogo: você vê uma palavra em português e fala a tradução em inglês no microfone.

- **`main.py`**: versão no terminal.
- **`servidor.py`**: versão animada no navegador (Monstro do Gelo).

## Antes de começar

- Python 3 instalado
- Internet (o reconhecimento de voz é do Google)
- Microfone
- Chrome ou Edge (para a versão animada)

## 1. Abrir e instalar

1. Abra a pasta do projeto no VS Code (**File → Open Folder**).
2. Abra o terminal: menu **Terminal → New Terminal**.
3. Instale as bibliotecas (só na primeira vez):

```bash
pip install sounddevice scipy SpeechRecognition
```

Se aparecer que o `pip` não é reconhecido, use `python -m pip install ...` (ou `py -m pip install ...` no Windows).

## 2. Versão no terminal

```bash
python main.py
```

1. Digite o nível: `fácil`, `médio` ou `difícil`.
2. Quando aparecer **"Fale agora..."**, fale a palavra em inglês (você tem 4 segundos).
3. Acertou: +1 ponto. Com 3 erros, o jogo acaba.

## 3. Versão animada (Monstro do Gelo)

```bash
python servidor.py
```

1. O jogo abre sozinho no navegador em `http://127.0.0.1:5050`. Se não abrir, copie esse endereço no Chrome ou no Edge.
2. **Deixe o terminal aberto** enquanto joga: é ele que reconhece a fala.
3. Quando o navegador pedir, **permita o microfone**.
4. Escolha um herói e um nível e clique em **Começar a batalha**.
5. Clique em **Falar** (ou aperte a barra de espaço) e diga a palavra em inglês.
6. Cada acerto é um golpe no monstro. Acertos seguidos fazem combo e o golpe fica mais forte. Com 3 erros, o herói congela.

Para parar o servidor: **Ctrl + C** no terminal.

> Use o `servidor.py` em vez do Live Server: sem ele, o jogo depende do reconhecimento de voz do navegador, que nem sempre funciona.

## Se algo não funcionar

| Problema | Solução |
|---|---|
| `ModuleNotFoundError` | Rode o `pip install` do passo 1 no terminal do próprio VS Code |
| `python` não é reconhecido | Troque `python` por `py` nos comandos |
| A fala não é reconhecida | No jogo, clique no ícone **🎤**, escolha o microfone certo e use **Testar reconhecimento** |
| No terminal, nada é reconhecido | Veja o microfone padrão do Windows em Configurações → Sistema → Som → Entrada |
| Sem microfone | Na versão animada, clique em **Digitar a resposta** |
| `Address already in use` | O servidor já está rodando em outro terminal: use aquele ou feche-o com Ctrl + C |
