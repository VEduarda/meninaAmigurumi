import json
from io import BytesIO

from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.db.models import Q
from django.http import HttpResponse, JsonResponse
from django.http.multipartparser import MultiPartParser
from django.shortcuts import redirect, render
from django.utils.http import url_has_allowed_host_and_scheme
from django.views.decorators.csrf import csrf_exempt

from .models import Artesanato


def artesanato_para_dict(artesanato):
    """Serializa um objeto Artesanato para dicionário JSON."""
    return {
        "id": artesanato.id,
        "descricao": artesanato.descricao,
        "classificacao": artesanato.classificacao,
        "quant": artesanato.quant,
        "disponivel": artesanato.disponivel,
        "imagem": artesanato.imagem.url if artesanato.imagem else None,
    }


def _extrair_dados_requisicao(request):
    """Extrai dados e arquivo de imagem de requisições JSON ou multipart."""
    content_type = request.content_type or ""
    if content_type.startswith("multipart/form-data"):
        if request.method == "POST":
            return request.POST.dict(), request.FILES.get("imagem"), None
        parser = MultiPartParser(
            request.META,
            BytesIO(request.body),
            request.upload_handlers,
            request.encoding,
        )
        post, files = parser.parse()
        return post.dict(), files.get("imagem"), None

    try:
        dados = json.loads(request.body)
    except (json.JSONDecodeError, UnicodeDecodeError):
        return None, None, "JSON inválido."

    if not isinstance(dados, dict):
        return None, None, "O corpo da requisição deve ser um objeto JSON."

    return dados, None, None


def _parse_bool(valor):
    """Converte valores booleanos vindos de JSON ou formulário multipart."""
    if isinstance(valor, bool):
        return valor
    if isinstance(valor, str):
        normalizado = valor.strip().lower()
        if normalizado in ("true", "1", "sim", "on"):
            return True
        if normalizado in ("false", "0", "nao", "não", "off"):
            return False
    if isinstance(valor, int) and valor in (0, 1):
        return bool(valor)
    raise ValueError("O campo disponivel deve ser verdadeiro ou falso.")


def _parse_quant(valor):
    """Valida e converte o campo quantidade para inteiro não negativo."""
    if isinstance(valor, bool) or (isinstance(valor, float) and not valor.is_integer()):
        raise ValueError("O campo quant deve ser um número inteiro.")
    try:
        quantidade = int(valor)
    except (TypeError, ValueError) as exc:
        raise ValueError("O campo quant deve ser um número inteiro.") from exc
    if quantidade < 0:
        raise ValueError("O campo quant não pode ser negativo.")
    return quantidade


@csrf_exempt
def artesanatos(request):
    if request.method == "GET":
        busca = request.GET.get("busca", "").strip()
        queryset = Artesanato.objects.all().order_by("descricao", "id")
        if busca:
            queryset = queryset.filter(
                Q(descricao__icontains=busca) | Q(classificacao__icontains=busca)
            )
        lista = [artesanato_para_dict(item) for item in queryset]
        return JsonResponse({"artesanatos": lista})

    if request.method == "POST":
        dados, arquivo_imagem, erro = _extrair_dados_requisicao(request)
        if erro:
            return JsonResponse({"erro": erro}, status=400)

        descricao = str(dados.get("descricao") or "").strip()
        if not descricao:
            return JsonResponse(
                {"erro": "O campo descricao é obrigatório."}, status=400
            )

        classificacao = str(dados.get("classificacao") or "").strip()
        if not classificacao:
            return JsonResponse(
                {"erro": "O campo classificacao é obrigatório."}, status=400
            )

        quant_bruto = dados.get("quant")
        if quant_bruto is None or str(quant_bruto).strip() == "":
            return JsonResponse(
                {"erro": "O campo quant é obrigatório."}, status=400
            )

        try:
            quant = _parse_quant(quant_bruto)
            disponivel = (
                _parse_bool(dados["disponivel"])
                if "disponivel" in dados
                else True
            )
        except ValueError as exc:
            return JsonResponse({"erro": str(exc)}, status=400)

        artesanato = Artesanato.objects.create(
            descricao=descricao,
            classificacao=classificacao,
            quant=quant,
            disponivel=disponivel,
            imagem=arquivo_imagem,
        )
        return JsonResponse(artesanato_para_dict(artesanato), status=201)

    return JsonResponse({"erro": "Método não permitido."}, status=405)


@csrf_exempt
def artesanato_detalhe(request, id):
    try:
        artesanato = Artesanato.objects.get(id=id)
    except Artesanato.DoesNotExist:
        return JsonResponse({"erro": "Artesanato não encontrado."}, status=404)

    if request.method == "GET":
        return JsonResponse(artesanato_para_dict(artesanato))

    if request.method == "PUT":
        dados, arquivo_imagem, erro = _extrair_dados_requisicao(request)
        if erro:
            return JsonResponse({"erro": erro}, status=400)

        if "descricao" in dados:
            descricao = str(dados.get("descricao") or "").strip()
            if not descricao:
                return JsonResponse(
                    {"erro": "O campo descricao não pode ficar vazio."}, status=400
                )
            artesanato.descricao = descricao

        if "classificacao" in dados:
            classificacao = str(dados.get("classificacao") or "").strip()
            if not classificacao:
                return JsonResponse(
                    {"erro": "O campo classificacao não pode ficar vazio."},
                    status=400,
                )
            artesanato.classificacao = classificacao

        if "quant" in dados:
            quant_bruto = dados.get("quant")
            if quant_bruto is None or str(quant_bruto).strip() == "":
                return JsonResponse(
                    {"erro": "O campo quant não pode ficar vazio."}, status=400
                )
            try:
                artesanato.quant = _parse_quant(quant_bruto)
            except ValueError as exc:
                return JsonResponse({"erro": str(exc)}, status=400)

        if "disponivel" in dados:
            try:
                artesanato.disponivel = _parse_bool(dados["disponivel"])
            except ValueError as exc:
                return JsonResponse({"erro": str(exc)}, status=400)

        if arquivo_imagem is not None:
            artesanato.imagem = arquivo_imagem
        elif "remover_imagem" in dados:
            try:
                if _parse_bool(dados["remover_imagem"]):
                    if artesanato.imagem:
                        artesanato.imagem.delete(save=False)
                    artesanato.imagem = None
            except ValueError:
                pass

        artesanato.save()
        return JsonResponse(artesanato_para_dict(artesanato))

    if request.method == "DELETE":
        artesanato.delete()
        return HttpResponse(status=204)

    return JsonResponse({"erro": "Método não permitido."}, status=405)


def pagina(request):
    return render(request, "artesanatos/index.html")


def login_view(request):
    if request.user.is_authenticated and request.user.is_staff:
        return redirect("painel")

    erro = ""
    username = ""
    if request.method == "POST":
        username = request.POST.get("username", "").strip()
        password = request.POST.get("password", "")
        user = authenticate(request, username=username, password=password)
        if user is None:
            erro = "Usuário ou senha inválidos."
        elif not user.is_staff:
            erro = "Este usuário não possui permissão de administrador."
        else:
            login(request, user)
            destino = request.POST.get("next") or request.GET.get("next") or ""
            if destino and url_has_allowed_host_and_scheme(
                destino, allowed_hosts={request.get_host()}
            ):
                return redirect(destino)
            return redirect("painel")

    return render(
        request,
        "artesanatos/login.html",
        {"erro": erro, "username": username, "next": request.GET.get("next", "")},
    )


def logout_view(request):
    logout(request)
    return redirect("pagina")


@login_required(login_url="login")
def painel_admin(request):
    if not request.user.is_staff:
        return redirect("pagina")
    return render(request, "artesanatos/painel.html")
