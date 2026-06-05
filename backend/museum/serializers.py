from rest_framework import serializers
from .models import Floor, Exposition, Showcase, Exhibit, InfoPage, SiteSettings


# ── Public ──

class ExhibitSerializer(serializers.ModelSerializer):
    class Meta:
        model = Exhibit
        fields = ["id", "order", "image", "title_kz", "title_ru", "title_en", "text_kz", "text_ru", "text_en"]

class ExhibitListSerializer(serializers.ModelSerializer):
    """Лёгкая версия — только имя и id, для кнопок в витрине."""
    class Meta:
        model = Exhibit
        fields = ["id", "order", "title_kz", "title_ru", "title_en", "image"]

class ShowcaseSerializer(serializers.ModelSerializer):
    exhibits = ExhibitListSerializer(many=True, read_only=True)
    class Meta:
        model = Showcase
        fields = ["id", "order", "number", "name_kz", "name_ru", "name_en", "exhibits"]

class ShowcaseListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Showcase
        fields = ["id", "order", "number", "name_kz", "name_ru", "name_en"]

class ExpositionSerializer(serializers.ModelSerializer):
    showcases = ShowcaseListSerializer(many=True, read_only=True)
    class Meta:
        model = Exposition
        fields = ["id", "order", "name_kz", "name_ru", "name_en", "showcases"]

class FloorSerializer(serializers.ModelSerializer):
    expositions = ExpositionSerializer(many=True, read_only=True)
    class Meta:
        model = Floor
        fields = ["id", "order", "name_kz", "name_ru", "name_en", "is_published", "expositions"]

class FloorListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Floor
        fields = ["id", "order", "name_kz", "name_ru", "name_en", "is_published"]

class InfoPageSerializer(serializers.ModelSerializer):
    class Meta:
        model = InfoPage
        fields = ["id", "slug", "title_kz", "title_ru", "title_en", "content_kz", "content_ru", "content_en"]

class SiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        fields = "__all__"


# ── Admin ──

class AdminFloorSerializer(serializers.ModelSerializer):
    expositions_count = serializers.SerializerMethodField()
    class Meta:
        model = Floor
        fields = ["id", "order", "name_kz", "name_ru", "name_en", "is_published", "expositions_count"]
    def get_expositions_count(self, obj):
        return obj.expositions.count()

class AdminExpositionSerializer(serializers.ModelSerializer):
    floor_name = serializers.CharField(source="floor.name_ru", read_only=True)
    showcases_count = serializers.SerializerMethodField()
    class Meta:
        model = Exposition
        fields = ["id", "floor", "floor_name", "order", "name_kz", "name_ru", "name_en", "showcases_count"]
    def get_showcases_count(self, obj):
        return obj.showcases.count()

class AdminShowcaseSerializer(serializers.ModelSerializer):
    exposition_name = serializers.CharField(source="exposition.name_ru", read_only=True)
    exhibits_count = serializers.SerializerMethodField()
    class Meta:
        model = Showcase
        fields = ["id", "exposition", "exposition_name", "order", "number", "name_kz", "name_ru", "name_en", "exhibits_count"]
    def get_exhibits_count(self, obj):
        return obj.exhibits.count()

class AdminExhibitSerializer(serializers.ModelSerializer):
    showcase_name = serializers.CharField(source="showcase.name_ru", read_only=True)
    class Meta:
        model = Exhibit
        fields = ["id", "showcase", "showcase_name", "order", "image", "title_kz", "title_ru", "title_en", "text_kz", "text_ru", "text_en"]
