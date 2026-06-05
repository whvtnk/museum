from rest_framework import viewsets, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from .models import Floor, Exposition, Showcase, Exhibit, InfoPage, SiteSettings
from .serializers import (
    FloorSerializer, ExpositionSerializer, ShowcaseSerializer,
    ExhibitSerializer, InfoPageSerializer, SiteSettingsSerializer,
    FloorListSerializer, ExpositionWriteSerializer,
    ShowcaseWriteSerializer, ExhibitWriteSerializer,
)


class AdminFloorViewSet(viewsets.ModelViewSet):
    queryset = Floor.objects.prefetch_related("expositions__showcases")
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        if self.action == "list":
            return FloorListSerializer
        return FloorSerializer


class AdminExpositionViewSet(viewsets.ModelViewSet):
    queryset = Exposition.objects.select_related("floor")
    serializer_class = ExpositionWriteSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        qs = super().get_queryset()
        floor = self.request.query_params.get("floor")
        if floor:
            qs = qs.filter(floor_id=floor)
        return qs


class AdminShowcaseViewSet(viewsets.ModelViewSet):
    queryset = Showcase.objects.select_related("exposition__floor")
    serializer_class = ShowcaseWriteSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        qs = super().get_queryset()
        exposition = self.request.query_params.get("exposition")
        if exposition:
            qs = qs.filter(exposition_id=exposition)
        return qs


class AdminExhibitViewSet(viewsets.ModelViewSet):
    queryset = Exhibit.objects.select_related("showcase")
    serializer_class = ExhibitWriteSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        qs = super().get_queryset()
        showcase = self.request.query_params.get("showcase")
        if showcase:
            qs = qs.filter(showcase_id=showcase)
        return qs


class AdminInfoPageViewSet(viewsets.ModelViewSet):
    queryset = InfoPage.objects.all()
    serializer_class = InfoPageSerializer
    permission_classes = [IsAuthenticated]


class SiteSettingsView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        settings, _ = SiteSettings.objects.get_or_create(pk=1)
        return Response(SiteSettingsSerializer(settings, context={"request": request}).data)

    def patch(self, request):
        settings, _ = SiteSettings.objects.get_or_create(pk=1)
        ser = SiteSettingsSerializer(settings, data=request.data, partial=True, context={"request": request})
        ser.is_valid(raise_exception=True)
        ser.save()
        return Response(ser.data)


class DashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({
            "floors": Floor.objects.count(),
            "expositions": Exposition.objects.count(),
            "showcases": Showcase.objects.count(),
            "exhibits": Exhibit.objects.count(),
        })
