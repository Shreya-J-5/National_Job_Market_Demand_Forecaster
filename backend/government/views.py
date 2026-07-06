"""
Views for Government app - Employment statistics, forecasts, announcements.
"""
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Avg, Sum, Count
from .models import EmploymentStatistic, ForecastReport, GovernmentAnnouncement
from .serializers import (
    EmploymentStatisticSerializer, ForecastReportSerializer,
    GovernmentAnnouncementSerializer
)


class IsGovernmentOrAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in ['government', 'admin']


# ============ EMPLOYMENT STATISTICS ============

class EmploymentStatsListView(generics.ListAPIView):
    """List employment statistics - public read access."""
    serializer_class = EmploymentStatisticSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        qs = EmploymentStatistic.objects.select_related('state', 'district', 'industry')
        state = self.request.query_params.get('state')
        district = self.request.query_params.get('district')
        year = self.request.query_params.get('year')
        industry = self.request.query_params.get('industry')
        if state:
            qs = qs.filter(state_id=state)
        if district:
            qs = qs.filter(district_id=district)
        if year:
            qs = qs.filter(year=year)
        if industry:
            qs = qs.filter(industry_id=industry)
        return qs


class EmploymentStatsSummaryView(APIView):
    """Summary statistics for dashboards."""
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        from jobs.models import State
        stats = EmploymentStatistic.objects.all()

        latest_year = stats.order_by('-year', '-month').values_list('year', flat=True).first() or 2024
        latest_stats = stats.filter(year=latest_year)

        summary = latest_stats.aggregate(
            avg_employment_rate=Avg('employment_rate'),
            avg_unemployment_rate=Avg('unemployment_rate'),
            total_workforce=Sum('total_workforce'),
            total_employed=Sum('employed'),
            total_unemployed=Sum('unemployed'),
            avg_salary=Avg('avg_salary'),
        )

        # Yearly trend data
        yearly_trend = list(
            stats.values('year').annotate(
                avg_emp_rate=Avg('employment_rate'),
                avg_unemp_rate=Avg('unemployment_rate'),
                avg_salary=Avg('avg_salary'),
                total_workforce=Sum('total_workforce'),
            ).order_by('year')
        )

        # District-wise data
        district_data = list(
            latest_stats.filter(district__isnull=False).values(
                'district__name'
            ).annotate(
                employment_rate=Avg('employment_rate'),
                unemployment_rate=Avg('unemployment_rate'),
                avg_salary=Avg('avg_salary'),
                workforce=Sum('total_workforce'),
            ).order_by('-employment_rate')[:15]
        )

        # Industry breakdown
        industry_data = list(
            latest_stats.filter(industry__isnull=False).values(
                'industry__name'
            ).annotate(
                total_employed=Sum('industry_employment'),
                growth_rate=Avg('industry_growth'),
            ).order_by('-total_employed')[:10]
        )

        return Response({
            'summary': summary,
            'latest_year': latest_year,
            'yearly_trend': yearly_trend,
            'district_data': district_data,
            'industry_data': industry_data,
        })


class EmploymentStatsCreateView(generics.CreateAPIView):
    """Government officer creates employment statistics."""
    serializer_class = EmploymentStatisticSerializer
    permission_classes = [IsGovernmentOrAdmin]


# ============ FORECAST REPORTS ============

class ForecastReportListView(generics.ListAPIView):
    """List published forecast reports."""
    serializer_class = ForecastReportSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        qs = ForecastReport.objects.filter(is_published=True)
        report_type = self.request.query_params.get('type')
        if report_type:
            qs = qs.filter(report_type=report_type)
        return qs


class ForecastReportDetailView(generics.RetrieveAPIView):
    """Get single forecast report."""
    serializer_class = ForecastReportSerializer
    permission_classes = [permissions.AllowAny]
    queryset = ForecastReport.objects.filter(is_published=True)


class ForecastReportCreateView(generics.CreateAPIView):
    """Government officer creates forecast report."""
    serializer_class = ForecastReportSerializer
    permission_classes = [IsGovernmentOrAdmin]

    def perform_create(self, serializer):
        serializer.save(generated_by=self.request.user)


# ============ ANNOUNCEMENTS ============

class AnnouncementListView(generics.ListAPIView):
    """List active government announcements."""
    serializer_class = GovernmentAnnouncementSerializer
    permission_classes = [permissions.AllowAny]
    queryset = GovernmentAnnouncement.objects.filter(is_active=True)


class AnnouncementCreateView(generics.CreateAPIView):
    """Government officer creates announcement."""
    serializer_class = GovernmentAnnouncementSerializer
    permission_classes = [IsGovernmentOrAdmin]

    def perform_create(self, serializer):
        serializer.save(published_by=self.request.user)


# ============ GOVERNMENT DASHBOARD ============

class GovernmentDashboardView(APIView):
    """Comprehensive government dashboard data."""
    permission_classes = [IsGovernmentOrAdmin]

    def get(self, request):
        from jobs.models import Job, Application, Industry, Skill
        from accounts.models import User

        return Response({
            'total_citizens': User.objects.filter(role='citizen').count(),
            'total_employers': User.objects.filter(role='employer').count(),
            'total_jobs': Job.objects.count(),
            'active_jobs': Job.objects.filter(is_active=True).count(),
            'total_applications': Application.objects.count(),
            'total_industries': Industry.objects.count(),
            'total_skills': Skill.objects.count(),
            'published_reports': ForecastReport.objects.filter(is_published=True).count(),
            'announcements': GovernmentAnnouncement.objects.filter(is_active=True).count(),
        })
