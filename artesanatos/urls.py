from django.urls import path
from . import views

urlpatterns = [
    path("", views.pagina, name="pagina"),
    path("login/", views.login_view, name="login"),
    path("logout/", views.logout_view, name="logout"),
    path("painel/", views.painel_admin, name="painel"),
    path("api/artesanatos/", views.artesanatos, name="api_artesanatos"),
    path(
        "api/artesanatos/<int:id>/",
        views.artesanato_detalhe,
        name="api_artesanato_detalhe",
    ),
]
