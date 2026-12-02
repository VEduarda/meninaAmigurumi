import json
import shutil
import tempfile
from io import BytesIO

from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import Client, TestCase, override_settings
from django.test.client import BOUNDARY, MULTIPART_CONTENT, encode_multipart
from PIL import Image

from .models import Artesanato


def _imagem_teste_bytes():
    buffer = BytesIO()
    img = Image.new("RGB", (50, 50), "#B85C38")
    img.save(buffer, format="PNG")
    buffer.seek(0)
    return buffer.getvalue()


class ArtesanatoApiTests(TestCase):
    def setUp(self):
        self.media_temp = tempfile.mkdtemp()
        self.override = override_settings(MEDIA_ROOT=self.media_temp)
        self.override.enable()
        self.client = Client()
        self.item = Artesanato.objects.create(
            descricao="Vaso de Cerâmica",
            classificacao="Cerâmica",
            quant=4,
            disponivel=True,
        )

    def tearDown(self):
        self.override.disable()
        shutil.rmtree(self.media_temp, ignore_errors=True)

    def test_pagina_inicial(self):
        resposta = self.client.get("/")
        self.assertEqual(resposta.status_code, 200)
        self.assertContains(resposta, "Lojinha da Vi")
        self.assertContains(resposta, "Produtos Disponíveis")
        self.assertContains(resposta, "Contatos")

    def test_painel_requer_login_e_autenticacao(self):
        sem_login = self.client.get("/painel/")
        self.assertEqual(sem_login.status_code, 302)
        self.assertIn("/login/", sem_login["Location"])

        User.objects.create_superuser("admin_teste", "a@a.com", "123456")
        User.objects.create_user("comum", "c@c.com", "123456")

        comum_login = self.client.post(
            "/login/", {"username": "comum", "password": "123456"}
        )
        self.assertEqual(comum_login.status_code, 200)
        self.assertContains(comum_login, "permissão de administrador")

        admin_login = self.client.post(
            "/login/", {"username": "admin_teste", "password": "123456"}
        )
        self.assertEqual(admin_login.status_code, 302)
        self.assertEqual(admin_login["Location"], "/painel/")

        painel = self.client.get("/painel/")
        self.assertEqual(painel.status_code, 200)
        self.assertContains(painel, "Painel do Administrador")
        self.assertContains(painel, "admin_painel.js")

        sair = self.client.get("/logout/")
        self.assertEqual(sair.status_code, 302)
        self.assertEqual(sair["Location"], "/")

    def test_listar_artesanatos(self):
        resposta = self.client.get("/api/artesanatos/")
        self.assertEqual(resposta.status_code, 200)
        dados = resposta.json()
        self.assertEqual(len(dados["artesanatos"]), 1)
        self.assertEqual(dados["artesanatos"][0]["descricao"], "Vaso de Cerâmica")

    def test_consultar_por_busca(self):
        Artesanato.objects.create(
            descricao="Tapete de Crochê",
            classificacao="Crochê",
            quant=2,
            disponivel=True,
        )
        resposta = self.client.get("/api/artesanatos/?busca=Crochê")
        self.assertEqual(resposta.status_code, 200)
        dados = resposta.json()
        self.assertEqual(len(dados["artesanatos"]), 1)
        self.assertEqual(dados["artesanatos"][0]["descricao"], "Tapete de Crochê")

    def test_criar_artesanato_json_valido(self):
        resposta = self.client.post(
            "/api/artesanatos/",
            data=json.dumps(
                {
                    "descricao": "Linha Amigurumi",
                    "classificacao": "Linha",
                    "quant": 0,
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(resposta.status_code, 201)
        dados = resposta.json()
        self.assertEqual(dados["descricao"], "Linha Amigurumi")
        self.assertEqual(dados["quant"], 0)
        self.assertTrue(dados["disponivel"])
        self.assertIsNone(dados["imagem"])

    def test_criar_artesanato_com_imagem_multipart(self):
        arquivo = SimpleUploadedFile(
            "teste.png", _imagem_teste_bytes(), content_type="image/png"
        )
        resposta = self.client.post(
            "/api/artesanatos/",
            data={
                "descricao": "Boneca de Pano",
                "classificacao": "Costura",
                "quant": "7",
                "disponivel": "true",
                "imagem": arquivo,
            },
        )
        self.assertEqual(resposta.status_code, 201)
        dados = resposta.json()
        self.assertTrue(dados["imagem"].startswith("/media/artesanatos/"))

    def test_criar_artesanato_campos_obrigatorios_faltando(self):
        for payload in [
            {"classificacao": "Linha", "quant": 5},
            {"descricao": "Teste", "quant": 5},
            {"descricao": "Teste", "classificacao": "Linha"},
            {"descricao": "Teste", "classificacao": "Linha", "quant": -1},
            {"descricao": "Teste", "classificacao": "Linha", "quant": "abc"},
        ]:
            resposta = self.client.post(
                "/api/artesanatos/",
                data=json.dumps(payload),
                content_type="application/json",
            )
            self.assertEqual(resposta.status_code, 400)
            self.assertIn("erro", resposta.json())

    def test_buscar_por_id_existente_e_inexistente(self):
        ok = self.client.get(f"/api/artesanatos/{self.item.id}/")
        self.assertEqual(ok.status_code, 200)
        self.assertEqual(ok.json()["id"], self.item.id)

        nao_encontrado = self.client.get("/api/artesanatos/99999/")
        self.assertEqual(nao_encontrado.status_code, 404)
        self.assertIn("erro", nao_encontrado.json())

    def test_alterar_artesanato_json_e_multipart(self):
        resposta = self.client.put(
            f"/api/artesanatos/{self.item.id}/",
            data=json.dumps(
                {
                    "descricao": "Vaso Pintado à Mão",
                    "quant": 9,
                    "disponivel": False,
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(resposta.status_code, 200)
        dados = resposta.json()
        self.assertEqual(dados["descricao"], "Vaso Pintado à Mão")
        self.assertEqual(dados["quant"], 9)
        self.assertFalse(dados["disponivel"])

        arquivo = SimpleUploadedFile(
            "nova.png", _imagem_teste_bytes(), content_type="image/png"
        )
        resposta_img = self.client.put(
            f"/api/artesanatos/{self.item.id}/",
            data=encode_multipart(
                BOUNDARY,
                {"descricao": "Vaso Com Foto", "imagem": arquivo},
            ),
            content_type=MULTIPART_CONTENT,
        )
        self.assertEqual(resposta_img.status_code, 200)
        self.assertEqual(resposta_img.json()["descricao"], "Vaso Com Foto")
        self.assertIsNotNone(resposta_img.json()["imagem"])

    def test_alterar_artesanato_inexistente_e_invalido(self):
        nao_encontrado = self.client.put(
            "/api/artesanatos/99999/",
            data=json.dumps({"disponivel": False}),
            content_type="application/json",
        )
        self.assertEqual(nao_encontrado.status_code, 404)

        invalido = self.client.put(
            f"/api/artesanatos/{self.item.id}/",
            data=json.dumps({"descricao": ""}),
            content_type="application/json",
        )
        self.assertEqual(invalido.status_code, 400)

    def test_excluir_artesanato(self):
        nao_encontrado = self.client.delete("/api/artesanatos/99999/")
        self.assertEqual(nao_encontrado.status_code, 404)
        self.assertIn("erro", nao_encontrado.json())

        resposta = self.client.delete(f"/api/artesanatos/{self.item.id}/")
        self.assertEqual(resposta.status_code, 204)
        self.assertEqual(resposta.content, b"")
        self.assertFalse(Artesanato.objects.filter(id=self.item.id).exists())
