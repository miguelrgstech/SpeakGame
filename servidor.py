"""
Servidor do Speak Right (versão animada do navegador).

O navegador grava a sua fala e manda para cá. Aqui o áudio passa pelo
MESMO reconhecimento do main.py (speech_recognition + Google), que é
mais confiável que o reconhecimento de voz do próprio navegador.

Como usar:
    python servidor.py
e abra http://127.0.0.1:5050 no navegador.
(Se preferir o Live Server, deixe este servidor rodando junto: o jogo
 percebe sozinho e usa o reconhecimento do Python.)
"""
import io
import json
import sys
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import speech_recognition as sr

PASTA = Path(__file__).resolve().parent
PORTA = 5050
reconhecedor = sr.Recognizer()


class Servidor(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(PASTA), **kwargs)

    # Deixa a página do Live Server (outra porta) conversar com este servidor
    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def do_GET(self):
        if self.path == "/status":
            return self.responder({"ok": True})
        super().do_GET()

    def do_POST(self):
        if self.path != "/reconhecer":
            return self.send_error(404)
        tamanho = int(self.headers.get("Content-Length", 0))
        wav = self.rfile.read(tamanho)
        try:
            with sr.AudioFile(io.BytesIO(wav)) as fonte:
                audio = reconhecedor.record(fonte)
            resultado = reconhecedor.recognize_google(audio, language="en-US", show_all=True)
            opcoes = [alt["transcript"] for alt in resultado["alternative"]] if resultado else []
            print("Ouvi:", opcoes[:3] if opcoes else "(nada)", flush=True)
            self.responder({"alternativas": opcoes})
        except sr.UnknownValueError:
            # O Google não entendeu nada (silêncio ou fala embolada)
            print("Ouvi: (nada que desse para entender)", flush=True)
            self.responder({"alternativas": []})
        except sr.RequestError as e:
            print("Erro no Google:", e, flush=True)
            self.responder({"erro": "network", "detalhe": str(e)})
        except Exception as e:
            print("Erro:", repr(e), flush=True)
            self.responder({"erro": "servidor", "detalhe": repr(e)})

    def responder(self, dados):
        corpo = json.dumps(dados).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(corpo)))
        self.end_headers()
        self.wfile.write(corpo)

    def log_message(self, formato, *args):
        pass  # não enche o terminal com cada arquivo pedido


if __name__ == "__main__":
    endereco = f"http://127.0.0.1:{PORTA}"
    print(f"Speak Right rodando em {endereco}  (Ctrl+C para parar)", flush=True)
    if "--sem-abrir" not in sys.argv:
        webbrowser.open(endereco)
    ThreadingHTTPServer(("127.0.0.1", PORTA), Servidor).serve_forever()
