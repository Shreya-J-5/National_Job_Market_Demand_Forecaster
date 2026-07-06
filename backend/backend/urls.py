"""
URL configuration for the National Job Market Demand Forecaster backend.
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
    path('api/citizen/', include('citizen.urls')),
    path('api/employer/', include('employer.urls')),
    path('api/government/', include('government.urls')),
    path('api/admin-panel/', include('adminpanel.urls')),
    path('api/jobs/', include('jobs.urls')),
    path('api/ml/', include('ml.urls')),
    path('api/dashboard/', include('dashboard.urls')),
    path('api/notifications/', include('notifications.urls')),
    path('api/reports/', include('reports.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
