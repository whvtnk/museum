from django.db import models


class Floor(models.Model):
    order = models.PositiveIntegerField("Порядок", default=0)
    name_kz = models.CharField("Название (қаз)", max_length=200)
    name_ru = models.CharField("Название (рус)", max_length=200)
    name_en = models.CharField("Название (eng)", max_length=200, blank=True)
    is_published = models.BooleanField("Опубликован", default=True)

    class Meta:
        ordering = ["order"]
        verbose_name = "Этаж"
        verbose_name_plural = "Этажи"

    def __str__(self):
        return self.name_ru


class Exposition(models.Model):
    floor = models.ForeignKey(Floor, on_delete=models.CASCADE, related_name="expositions")
    order = models.PositiveIntegerField("Порядок", default=0)
    name_kz = models.CharField(max_length=200)
    name_ru = models.CharField(max_length=200)
    name_en = models.CharField(max_length=200, blank=True)

    class Meta:
        ordering = ["order"]

    def __str__(self):
        return self.name_ru


class Showcase(models.Model):
    exposition = models.ForeignKey(Exposition, on_delete=models.CASCADE, related_name="showcases")
    order = models.PositiveIntegerField(default=0)
    number = models.CharField(max_length=20, blank=True)
    name_kz = models.CharField(max_length=200)
    name_ru = models.CharField(max_length=200)
    name_en = models.CharField(max_length=200, blank=True)

    class Meta:
        ordering = ["order"]

    def __str__(self):
        return f"Витрина {self.number}: {self.name_ru}" if self.number else self.name_ru


class Exhibit(models.Model):
    showcase = models.ForeignKey(Showcase, on_delete=models.CASCADE, related_name="exhibits")
    order = models.PositiveIntegerField(default=0)
    image = models.ImageField(upload_to="exhibits/", blank=True, null=True)
    title_kz = models.CharField(max_length=300, blank=True)
    title_ru = models.CharField(max_length=300, blank=True)
    title_en = models.CharField(max_length=300, blank=True)
    text_kz = models.TextField(blank=True)
    text_ru = models.TextField(blank=True)
    text_en = models.TextField(blank=True)

    class Meta:
        ordering = ["order"]

    def __str__(self):
        return self.title_ru or f"Экспонат #{self.pk}"


class InfoPage(models.Model):
    SLUG_CHOICES = [("about", "О музее"), ("contacts", "Контакты")]
    slug = models.CharField(max_length=20, choices=SLUG_CHOICES, unique=True)
    title_kz = models.CharField(max_length=200)
    title_ru = models.CharField(max_length=200)
    title_en = models.CharField(max_length=200, blank=True)
    content_kz = models.TextField(blank=True)
    content_ru = models.TextField(blank=True)
    content_en = models.TextField(blank=True)

    def __str__(self):
        return self.get_slug_display()


class SiteSettings(models.Model):
    """Настройки сайта — логотипы, цвета, названия. Всегда 1 запись."""
    site_title_kz = models.CharField("Название сайта (қаз)", max_length=200, default="Жауынгерлік даңқ музейі")
    site_title_ru = models.CharField("Название сайта (рус)", max_length=200, default="Музей Боевой славы")
    site_title_en = models.CharField("Название сайта (eng)", max_length=200, default="Museum of Military Glory", blank=True)
    logo_square = models.ImageField("Квадратный логотип", upload_to="logos/", blank=True, null=True)
    logo_round = models.ImageField("Круглый логотип", upload_to="logos/", blank=True, null=True)
    primary_color = models.CharField("Основной цвет (фон)", max_length=20, default="#ece3d0")
    accent_color = models.CharField("Акцентный цвет", max_length=20, default="#6b6233")

    class Meta:
        verbose_name = "Настройки сайта"
        verbose_name_plural = "Настройки сайта"

    def __str__(self):
        return "Настройки сайта"

    def save(self, *args, **kwargs):
        self.pk = 1  # всегда 1 запись
        super().save(*args, **kwargs)
