from django.contrib import admin
from .models import Artesanato


@admin.register(Artesanato)
class ArtesanatoAdmin(admin.ModelAdmin):
    list_display = ("id", "descricao", "classificacao", "quant", "disponivel")
    list_filter = ("disponivel", "classificacao")
    search_fields = ("descricao", "classificacao")
