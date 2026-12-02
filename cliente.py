import requests

URL = "http://127.0.0.1:8000/api/artesanatos/"

resposta = requests.get(URL)
print("Status:", resposta.status_code)

dados = resposta.json()
for artesanato in dados["artesanatos"]:
    print(artesanato["id"], "-", artesanato["descricao"], "-", artesanato["classificacao"])

novo = {"descricao": "Linha Amigurumi Tifani", "classificacao": "Linha", "quant":
13}
resposta = requests.post(URL, json=novo)
print("Status:", resposta.status_code)
print(resposta.json())