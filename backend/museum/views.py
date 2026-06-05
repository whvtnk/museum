from rest_framework import viewsets, mixins, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.generics import get_object_or_404
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.contrib.auth import authenticate
from rest_framework.authtoken.models import Token

from .models import Floor, Showcase, Exhibit, Exposition, InfoPage, SiteSettings
from .serializers import (
    FloorSerializer, FloorListSerializer, ShowcaseSerializer,
    InfoPageSerializer, SiteSettingsSerializer,
    AdminFloorSerializer, AdminExpositionSerializer,
    AdminShowcaseSerializer, AdminExhibitSerializer,
    ExhibitSerializer,
)


# ══════════════════════════════════════
#  PUBLIC API (для посетителей, read-only)
# ══════════════════════════════════════

class FloorViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    queryset = Floor.objects.filter(is_published=True).prefetch_related("expositions__showcases")
    permission_classes = [AllowAny]
    def get_serializer_class(self):
        return FloorListSerializer if self.action == "list" else FloorSerializer

class ShowcaseViewSet(mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    queryset = Showcase.objects.prefetch_related("exhibits")
    serializer_class = ShowcaseSerializer
    permission_classes = [AllowAny]

class ExhibitPublicViewSet(mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    """Один экспонат — отдельная страница, открывается по клику."""
    queryset = Exhibit.objects.all()
    serializer_class = ExhibitSerializer
    permission_classes = [AllowAny]

class InfoPageView(APIView):
    permission_classes = [AllowAny]
    def get(self, request, slug):
        page = get_object_or_404(InfoPage, slug=slug)
        return Response(InfoPageSerializer(page).data)

class PublicSettingsView(APIView):
    permission_classes = [AllowAny]
    def get(self, request):
        obj, _ = SiteSettings.objects.get_or_create(pk=1)
        return Response(SiteSettingsSerializer(obj).data)


# ══════════════════════════════════════
#  AUTH
# ══════════════════════════════════════

class LoginView(APIView):
    permission_classes = [AllowAny]
    def post(self, request):
        username = request.data.get("username")
        password = request.data.get("password")
        user = authenticate(username=username, password=password)
        if user and user.is_staff:
            token, _ = Token.objects.get_or_create(user=user)
            return Response({"token": token.key, "username": user.username})
        return Response({"error": "Неверный логин или пароль"}, status=401)

class CheckAuthView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        return Response({"username": request.user.username, "is_staff": request.user.is_staff})


# ══════════════════════════════════════
#  ADMIN API (полный CRUD)
# ══════════════════════════════════════

class AdminFloorViewSet(viewsets.ModelViewSet):
    queryset = Floor.objects.prefetch_related("expositions")
    serializer_class = AdminFloorSerializer
    permission_classes = [IsAuthenticated]

class AdminExpositionViewSet(viewsets.ModelViewSet):
    queryset = Exposition.objects.select_related("floor").prefetch_related("showcases")
    serializer_class = AdminExpositionSerializer
    permission_classes = [IsAuthenticated]

class AdminShowcaseViewSet(viewsets.ModelViewSet):
    queryset = Showcase.objects.select_related("exposition").prefetch_related("exhibits")
    serializer_class = AdminShowcaseSerializer
    permission_classes = [IsAuthenticated]

class AdminExhibitViewSet(viewsets.ModelViewSet):
    queryset = Exhibit.objects.select_related("showcase")
    serializer_class = AdminExhibitSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

class AdminInfoPageViewSet(viewsets.ModelViewSet):
    queryset = InfoPage.objects.all()
    serializer_class = InfoPageSerializer
    permission_classes = [IsAuthenticated]

class AdminSettingsView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    def get(self, request):
        obj, _ = SiteSettings.objects.get_or_create(pk=1)
        return Response(SiteSettingsSerializer(obj).data)
    def put(self, request):
        obj, _ = SiteSettings.objects.get_or_create(pk=1)
        ser = SiteSettingsSerializer(obj, data=request.data, partial=True)
        ser.is_valid(raise_exception=True)
        ser.save()
        return Response(ser.data)
