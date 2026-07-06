from django.contrib import admin
from .models import EmploymentStatistic, ForecastReport, GovernmentAnnouncement


@admin.register(EmploymentStatistic)
class EmploymentStatisticAdmin(admin.ModelAdmin):
    list_display = ['state', 'district', 'year', 'month', 'employment_rate', 'unemployment_rate', 'avg_salary']
    list_filter = ['state', 'year', 'industry']
    search_fields = ['state__name', 'district__name']


@admin.register(ForecastReport)
class ForecastReportAdmin(admin.ModelAdmin):
    list_display = ['title', 'report_type', 'state', 'is_published', 'created_at']
    list_filter = ['report_type', 'is_published']
    search_fields = ['title']


@admin.register(GovernmentAnnouncement)
class GovernmentAnnouncementAdmin(admin.ModelAdmin):
    list_display = ['title', 'priority', 'is_active', 'created_at']
    list_filter = ['priority', 'is_active']
