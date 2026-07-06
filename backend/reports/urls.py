"""Reports app URLs."""
from django.urls import path
from government.views import ForecastReportListView, ForecastReportDetailView

urlpatterns = [
    path('forecasts/', ForecastReportListView.as_view(), name='report_forecasts'),
    path('forecasts/<int:pk>/', ForecastReportDetailView.as_view(), name='report_forecast_detail'),
]
