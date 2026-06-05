from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    FloorViewSet, ShowcaseViewSet, ExhibitPublicViewSet,
    InfoPageView, PublicSettingsView,
    LoginView, CheckAuthView,
    AdminFloorViewSet, AdminExpositionViewSet,
    AdminShowcaseViewSet, AdminExhibitViewSet,
    AdminInfoPageViewSet, AdminSettingsView,
)

public = DefaultRouter()
public.register("floors", FloorViewSet, basename="floor")
public.register("showcases", ShowcaseViewSet, basename="showcase")
public.register("exhibits", ExhibitPublicViewSet, basename="exhibit")

admin = DefaultRouter()
admin.register("floors", AdminFloorViewSet, basename="admin-floor")
admin.register("expositions", AdminExpositionViewSet, basename="admin-expo")
admin.register("showcases", AdminShowcaseViewSet, basename="admin-showcase")
admin.register("exhibits", AdminExhibitViewSet, basename="admin-exhibit")
admin.register("info-pages", AdminInfoPageViewSet, basename="admin-info")

urlpatterns = [
    path("", include(public.urls)),
    path("info/<slug:slug>/", InfoPageView.as_view()),
    path("settings/", PublicSettingsView.as_view()),
    path("auth/login/", LoginView.as_view()),
    path("auth/check/", CheckAuthView.as_view()),
    path("admin/", include(admin.urls)),
    path("admin/settings/", AdminSettingsView.as_view()),
]
