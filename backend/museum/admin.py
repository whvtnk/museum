from django.contrib import admin
from django.utils.html import format_html
from .models import Floor, Exposition, Showcase, Exhibit, InfoPage


class ExpositionInline(admin.TabularInline):
    model = Exposition
    extra = 0
    fields = ("order", "name_kz", "name_ru", "name_en")


class ShowcaseInline(admin.TabularInline):
    model = Showcase
    extra = 0
    fields = ("order", "number", "name_kz", "name_ru", "name_en")


class ExhibitInline(admin.StackedInline):
    model = Exhibit
    extra = 1
    fields = ("order", "image", "preview",
              ("title_kz", "title_ru", "title_en"),
              "text_kz", "text_ru", "text_en")
    readonly_fields = ("preview",)

    def preview(self, obj):
        if obj.image:
            return format_html('<img src="{}" style="max-height:120px;border-radius:6px;" />', obj.image.url)
        return "—"
    preview.short_description = "Превью"


@admin.register(Floor)
class FloorAdmin(admin.ModelAdmin):
    list_display = ("name_ru", "name_kz", "order", "is_published")
    list_editable = ("order", "is_published")
    inlines = [ExpositionInline]


@admin.register(Exposition)
class ExpositionAdmin(admin.ModelAdmin):
    list_display = ("name_ru", "floor", "order")
    list_filter = ("floor",)
    list_editable = ("order",)
    inlines = [ShowcaseInline]


@admin.register(Showcase)
class ShowcaseAdmin(admin.ModelAdmin):
    list_display = ("__str__", "exposition", "order")
    list_filter = ("exposition__floor", "exposition")
    list_editable = ("order",)
    inlines = [ExhibitInline]


@admin.register(Exhibit)
class ExhibitAdmin(admin.ModelAdmin):
    list_display = ("title_ru", "showcase", "order")
    list_filter = ("showcase__exposition__floor",)
    list_editable = ("order",)


@admin.register(InfoPage)
class InfoPageAdmin(admin.ModelAdmin):
    list_display = ("__str__", "title_ru")


admin.site.site_header = "Музей «Боевой славы» — управление"
admin.site.site_title = "Музей — админка"
admin.site.index_title = "Управление содержимым сайта"
