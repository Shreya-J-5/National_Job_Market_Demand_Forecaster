"""
URL patterns for Government app.
"""
from django.urls import path
from . import views

urlpatterns = [
    path('stats/', views.EmploymentStatsListView.as_view(), name='employment_stats'),
    path('stats/summary/', views.EmploymentStatsSummaryView.as_view(), name='employment_stats_summary'),
    path('stats/create/', views.EmploymentStatsCreateView.as_view(), name='create_employment_stats'),
    path('forecasts/', views.ForecastReportListView.as_view(), name='forecast_list'),
    path('forecasts/<int:pk>/', views.ForecastReportDetailView.as_view(), name='forecast_detail'),
    path('forecasts/create/', views.ForecastReportCreateView.as_view(), name='create_forecast'),
    path('announcements/', views.AnnouncementListView.as_view(), name='announcement_list'),
    path('announcements/create/', views.AnnouncementCreateView.as_view(), name='create_announcement'),
    path('dashboard/', views.GovernmentDashboardView.as_view(), name='government_dashboard'),
]
