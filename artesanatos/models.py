from django.db import models

# Create your models here.
class Artesanato(models.Model):
    CLASSIFICACAO_CHOICES = [
        ("Chaveiro", "Chaveiro"),
        ("Amigurumi", "Amigurumi"),
        ("Tapetes", "Tapetes"),
        ("Outros", "Outros"),
    ]

    descricao = models.CharField(max_length=200)
    classificacao = models.CharField(max_length=100, choices=CLASSIFICACAO_CHOICES)
    quant = models.IntegerField()
    disponivel = models.BooleanField(default=True)
    imagem = models.ImageField(upload_to="artesanatos/", blank=True, null=True)

    def __str__(self):
        return self.descricao