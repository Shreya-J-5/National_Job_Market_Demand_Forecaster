"""
Views for Jobs app - CRUD operations for jobs and applications.
"""
from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from .models import Job, Application, Industry, Skill, State, District
from .serializers import (
    JobSerializer, JobListSerializer, ApplicationSerializer,
    IndustrySerializer, SkillSerializer, StateSerializer, DistrictSerializer
)


class IsEmployerOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user.is_authenticated and request.user.role in ['employer', 'admin']


# ===================== PUBLIC ENDPOINTS =====================

class JobListView(generics.ListAPIView):
    """List all active jobs with search and filter."""
    serializer_class = JobListSerializer
    permission_classes = [permissions.AllowAny]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['job_type', 'experience_level', 'is_remote', 'industry', 'state']
    search_fields = ['title', 'description', 'location']
    ordering_fields = ['created_at', 'min_salary', 'max_salary']

    def get_queryset(self):
        return Job.objects.filter(is_active=True, status='active').select_related('industry', 'employer')


class JobDetailView(generics.RetrieveAPIView):
    """Get job details."""
    serializer_class = JobSerializer
    permission_classes = [permissions.AllowAny]
    queryset = Job.objects.filter(is_active=True)

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.views_count += 1
        instance.save(update_fields=['views_count'])
        return super().retrieve(request, *args, **kwargs)


class IndustryListView(generics.ListAPIView):
    """List all industries."""
    serializer_class = IndustrySerializer
    permission_classes = [permissions.AllowAny]
    queryset = Industry.objects.filter(is_active=True)


class SkillListView(generics.ListAPIView):
    """List all skills."""
    serializer_class = SkillSerializer
    permission_classes = [permissions.AllowAny]
    queryset = Skill.objects.all()
    filter_backends = [SearchFilter]
    search_fields = ['name', 'category']


class StateListView(generics.ListAPIView):
    """List all states."""
    serializer_class = StateSerializer
    permission_classes = [permissions.AllowAny]
    queryset = State.objects.filter(is_active=True)


class DistrictListView(generics.ListAPIView):
    """List districts, optionally filtered by state."""
    serializer_class = DistrictSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        qs = District.objects.filter(is_active=True)
        state_id = self.request.query_params.get('state')
        if state_id:
            qs = qs.filter(state_id=state_id)
        return qs


# ===================== EMPLOYER JOB MANAGEMENT =====================

class EmployerJobCreateView(generics.CreateAPIView):
    """Employer creates a new job."""
    serializer_class = JobSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(employer=self.request.user)


class EmployerJobListView(generics.ListAPIView):
    """List employer's own jobs."""
    serializer_class = JobSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Job.objects.filter(employer=self.request.user)


class EmployerJobUpdateView(generics.UpdateAPIView):
    """Update employer's job."""
    serializer_class = JobSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Job.objects.filter(employer=self.request.user)


class EmployerJobDeleteView(generics.DestroyAPIView):
    """Delete employer's job."""
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Job.objects.filter(employer=self.request.user)


# ===================== APPLICATION MANAGEMENT =====================

class ApplyJobView(generics.CreateAPIView):
    """Citizen applies for a job."""
    serializer_class = ApplicationSerializer

    def perform_create(self, serializer):
        job = Job.objects.get(pk=self.kwargs['job_id'])
        serializer.save(applicant=self.request.user, job=job)
        job.applications_count += 1
        job.save(update_fields=['applications_count'])


class CitizenApplicationsView(generics.ListAPIView):
    """List all applications by current citizen."""
    serializer_class = ApplicationSerializer

    def get_queryset(self):
        return Application.objects.filter(applicant=self.request.user).select_related('job')


class EmployerApplicationsView(generics.ListAPIView):
    """List all applications for employer's jobs."""
    serializer_class = ApplicationSerializer

    def get_queryset(self):
        return Application.objects.filter(job__employer=self.request.user).select_related('job', 'applicant')


class UpdateApplicationStatusView(generics.UpdateAPIView):
    """Employer updates application status."""
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Application.objects.filter(job__employer=self.request.user)


class LatestJobsView(generics.ListAPIView):
    """Get latest 10 job openings for homepage."""
    serializer_class = JobListSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return Job.objects.filter(is_active=True, status='active').order_by('-created_at')[:10]


class HomepageStatsView(APIView):
    """Get homepage statistics."""
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        from accounts.models import User
        return Response({
            'total_jobs': Job.objects.filter(is_active=True).count(),
            'total_citizens': User.objects.filter(role='citizen').count(),
            'total_employers': User.objects.filter(role='employer').count(),
            'total_applications': Application.objects.count(),
            'total_industries': Industry.objects.filter(is_active=True).count(),
            'top_industries': list(
                Industry.objects.filter(is_active=True).order_by('-total_jobs').values('name', 'total_jobs', 'growth_rate')[:6]
            ),
            'top_skills': list(
                Skill.objects.filter(is_trending=True).order_by('-demand_score').values('name', 'demand_score', 'category')[:10]
            ),
        })
