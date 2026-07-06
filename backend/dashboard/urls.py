"""Dashboard app - aggregated dashboard views."""
from django.urls import path
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions


class PublicDashboardView(APIView):
    """Public employment dashboard data."""
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        from jobs.models import Job, Industry, Skill
        from accounts.models import User
        from government.models import EmploymentStatistic

        return Response({
            'employment_stats': {
                'total_registered_citizens': User.objects.filter(role='citizen').count(),
                'total_employers': User.objects.filter(role='employer').count(),
                'total_active_jobs': Job.objects.filter(is_active=True).count(),
                'total_industries': Industry.objects.filter(is_active=True).count(),
            },
            'top_industries': list(
                Industry.objects.filter(is_active=True).order_by('-growth_rate').values(
                    'name', 'growth_rate', 'total_jobs'
                )[:8]
            ),
            'trending_skills': list(
                Skill.objects.filter(is_trending=True).order_by('-demand_score').values(
                    'name', 'demand_score', 'category'
                )[:12]
            ),
        })


urlpatterns = [
    path('public/', PublicDashboardView.as_view(), name='public_dashboard'),
]
