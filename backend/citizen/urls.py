"""Citizen app URLs - delegates to accounts views for citizen-specific operations."""
from django.urls import path
from accounts.views import (
    UpdateCitizenProfileView, DashboardStatsView, UploadProfilePictureView
)
from jobs.views import CitizenApplicationsView

urlpatterns = [
    path('profile/', UpdateCitizenProfileView.as_view(), name='citizen_profile'),
    path('dashboard/', DashboardStatsView.as_view(), name='citizen_dashboard'),
    path('upload-picture/', UploadProfilePictureView.as_view(), name='citizen_upload_pic'),
    path('applications/', CitizenApplicationsView.as_view(), name='citizen_applications'),
]
