"""
Tradutor de áudio com escolha de idioma (desafio)

Fluxo: você fala em português -> o programa grava, transforma sua fala em texto,
pergunta PARA QUAL IDIOMA traduzir e mostra a tradução.

Extras do desafio:
- Digite "lista" na pergunta do idioma para ver os idiomas compatíveis com o Google Tradutor.
- Depois de traduzir, dá para gravar outra frase sem reiniciar o programa.

Para rodar:  python tradutor_audio.py
"""

# ============================================================
# 1) IMPORTAÇÕES
# ============================================================
import sys
import sounddevice as sd             # grava o áudio do microfone
import scipy.io.wavfile as wav       # salva a gravação em um arquivo .wav
import speech_recognition as sr      # transforma áudio em texto
from googletrans import Translator, LANGUAGES   # traduz texto; LANGUAGES = idiomas compatíveis

# Garante que os emojis apareçam bem no terminal
try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

# ============================================================
# 2) CONFIGURAÇÕES
# ============================================================
duration = 5          # segundos de gravação
sample_rate = 44100   # qualidade da gravação

# Nomes em português dos idiomas mais usados (os outros aparecem com o nome em inglês)
nomes_pt = {
    "en": "Inglês", "es": "Espanhol", "fr": "Francês", "de": "Alemão",
    "it": "Italiano", "pt": "Português", "ja": "Japonês", "ko": "Coreano",
    "zh-cn": "Chinês (simplificado)", "zh-tw": "Chinês (tradicional)",
    "ru": "Russo", "ar": "Árabe", "hi": "Hindi", "nl": "Holandês",
    "pl": "Polonês", "tr": "Turco", "sv": "Sueco", "el": "Grego",
    "he": "Hebraico", "la": "Latim",
}

# Permite digitar o nome do idioma em vez do código: "espanhol", "spanish"...
codigo_pelo_nome = {}
for codigo, nome in LANGUAGES.items():
    codigo_pelo_nome[nome.lower()] = codigo
for codigo, nome in nomes_pt.items():
    codigo_pelo_nome[nome.lower()] = codigo


# ============================================================
# 3) ESCOLHA DO IDIOMA
# ============================================================
def mostrar_idiomas():
    """Mostra a lista de idiomas compatíveis com o Google Tradutor."""
    print("\n📋 Idiomas compatíveis com o Google Tradutor:")
    itens = sorted(LANGUAGES.items(), key=lambda item: nomes_pt.get(item[0], item[1]).lower())
    for i in range(0, len(itens), 3):
        linha = ""
        for codigo, nome in itens[i:i + 3]:
            linha += f"{codigo:<7}{nomes_pt.get(codigo, nome.title()):<24}"
        print("  " + linha)
    print()


def pedir_idioma(atual=None):
    """Pergunta o idioma até o usuário digitar um válido. Devolve o código (ex.: 'es')."""
    while True:
        if atual:
            # nas próximas frases, Enter mantém o idioma que já estava escolhido
            texto = input(f"Para qual idioma devo traduzir? (Enter = '{atual}', 'lista' = ver idiomas): ")
        else:
            texto = input("Para qual idioma devo traduzir? "
                          "(por exemplo, 'en' - inglês, 'es' - espanhol): ")

        lang = texto.strip().lower()

        if lang == "" and atual:
            return atual
        if lang in ("lista", "?"):
            mostrar_idiomas()
            continue
        if lang in LANGUAGES:                 # digitou o código: 'es'
            return lang
        if lang in codigo_pelo_nome:          # digitou o nome: 'espanhol'
            return codigo_pelo_nome[lang]

        print(f"Idioma '{lang}' não encontrado. Digite 'lista' para ver os idiomas compatíveis.")


# ============================================================
# 4) GRAVAR, RECONHECER E TRADUZIR
# ============================================================
def gravar():
    print("\n🎙 Fale agora...")
    recording = sd.rec(int(duration * sample_rate),
                       samplerate=sample_rate, channels=1, dtype="int16")
    sd.wait()                                        # espera terminar de gravar
    wav.write("output.wav", sample_rate, recording)  # salva o arquivo
    print("✅ Gravação concluída, estou reconhecendo...")


def reconhecer():
    """Transforma o áudio gravado em texto (português). Devolve None se não entendeu."""
    recognizer = sr.Recognizer()
    with sr.AudioFile("output.wav") as source:
        audio = recognizer.record(source)

    try:
        text = recognizer.recognize_google(audio, language="pt-BR")   # áudio -> texto
        print("📝 Você disse:", text)
        return text
    except sr.UnknownValueError:
        print("A fala não pôde ser reconhecida.")
    except sr.RequestError as e:
        print(f"Erro no serviço de reconhecimento: {e}")
    return None


def traduzir(text, lang):
    """Traduz o texto para o idioma escolhido (o desafio: dest=lang, e não mais fixo)."""
    try:
        translated = Translator().translate(text, src="pt", dest=lang)
        print(f"🌍 Tradução para {lang}: {translated.text}")
    except Exception as e:
        print(f"Não consegui traduzir agora (serviço do Google Tradutor): {e}")


# ============================================================
# 5) PROGRAMA PRINCIPAL
# ============================================================
def main():
    print("Tradutor de áudio: fale em português e escolha o idioma da tradução.")
    lang = None   # idioma escolhido (guardado para as próximas frases)

    while True:
        gravar()
        text = reconhecer()

        if text:
            lang = pedir_idioma(lang)
            traduzir(text, lang)

        # Extra: gravar várias frases sem reiniciar o aplicativo
        outra = input("\nAperte Enter para gravar outra frase (ou digite 's' para sair): ")
        if outra.strip().lower() in ("s", "sair"):
            break

    print("Até a próxima! 👋")


if __name__ == "__main__":
    main()
