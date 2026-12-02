# API de Artesanatos — Menina Amigurumi

Projeto desenvolvido em Django para gerenciar o catálogo de uma loja de artesanatos, oferecendo uma API REST em JSON e uma interface web que consome a API via `fetch` sem recarregar a página (cadastro, listagem, consulta por texto e por ID, alteração completa/disponibilidade, upload de imagem e exclusão).

## Como rodar

1. `python -m venv venv`
2. `venv\Scripts\activate`
3. `pip install -r requirements.txt`
4. `python manage.py migrate`
5. `python manage.py runserver`

Depois, acesse `http://127.0.0.1:8000/` para ver a vitrine pública (sem login, com informações da loja, carrossel de produtos disponíveis e contatos), `http://127.0.0.1:8000/login/` para entrar na área de administrador (`/painel/`) ou `http://127.0.0.1:8000/admin/` para acessar o painel administrativo do Django.

## Admin

Usuário: `admin`  
Senha: `123456`

## Dados de teste

Foi incluído o banco `db.sqlite3` no repositório (junto com as imagens na pasta `media/artesanatos/`), já contendo os registros de artesanato cadastrados para teste. Como alternativa de backup, também foi gerado o arquivo `dados.json` via `dumpdata` (`python manage.py loaddata dados.json`).

## Rotas da API

| Método | URL                    | Descrição                   | Respostas     |
|--------|------------------------|-----------------------------|---------------|
| GET    | /api/artesanatos/      | Lista os artesanatos        | 200           |
| POST   | /api/artesanatos/      | Cadastra um artesanato      | 201, 400      |
| GET    | /api/artesanatos/<id>/ | Busca um artesanato pelo id | 200, 404      |
| PUT    | /api/artesanatos/<id>/ | Altera um artesanato        | 200, 400, 404 |
| DELETE | /api/artesanatos/<id>/ | Exclui um artesanato        | 204, 404      |

## Organização do código

- `config/`: configurações principais do projeto Django (`settings.py`, `urls.py`, `wsgi.py`, `asgi.py`).
- `artesanatos/models.py`: definição do model `Artesanato` (`descricao`, `classificacao`, `quant`, `disponivel` e `imagem`).
- `artesanatos/admin.py`: registro e configuração do model no Django Admin.
- `artesanatos/views.py`: endpoints JSON da API (`/api/artesanatos/` e `/api/artesanatos/<id>/`), login/logout e views da vitrine pública (`/`) e do painel administrativo (`/painel/`).
- `artesanatos/urls.py`: mapeamento das rotas das páginas e da API.
- `artesanatos/templates/artesanatos/`: templates `index.html` (vitrine pública), `login.html` e `painel.html` (área administrativa).
- `artesanatos/static/artesanatos/`: CSS externo (`css/style.css`) e JavaScript externo (`js/carrossel.js`, `js/loja.js` e `js/admin_painel.js`).
- `media/artesanatos/`: imagens enviadas para os produtos cadastrados.
- `cliente.py`: script de exemplo usando `requests` para testar listagem e criação na API.
