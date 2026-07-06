"""Employer app URLs."""
from django.urls import path
from accounts.views import UpdateEmployerProfileView, DashboardStatsView
from jobs.views import (
    EmployerJobCreateView, EmployerJobListView, EmployerJobUpdateView,
    EmployerJobDeleteView, EmployerApplicationsView, UpdateApplicationStatusView
)

urlpatterns = [
    path('profile/', UpdateEmployerProfileView.as_view(), name='employer_profile'),
    path('dashboard/', DashboardStatsView.as_view(), name='employer_dashboard'),
    path('jobs/create/', EmployerJobCreateView.as_view(), name='employer_create_job'),
    path('jobs/', EmployerJobListView.as_view(), name='employer_jobs'),
    path('jobs/<uuid:pk>/update/', EmployerJobUpdateView.as_view(), name='employer_update_job'),
    path('jobs/<uuid:pk>/delete/', EmployerJobDeleteView.as_view(), name='employer_delete_job'),
    path('applications/', EmployerApplicationsView.as_view(), name='employer_apps'),
    path('applications/<uuid:pk>/update/', UpdateApplicationStatusView.as_view(), name='update_app_status'),
]
