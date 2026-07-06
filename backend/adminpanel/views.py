"""
Views for Admin Panel - Full platform management.
"""
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from accounts.models import User, CitizenProfile, EmployerProfile
from accounts.serializers import UserSerializer
from jobs.models import Job, Application, Industry, Skill
from jobs.serializers import JobSerializer, ApplicationSerializer
from government.models import ForecastReport, GovernmentAnnouncement
from notifications.models import EmailLog
from ml.models import MLModel, AIPrediction


class IsAdminUser(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and (request.user.role == 'admin' or request.user.is_superuser)


class AdminDashboardView(APIView):
    """Comprehensive admin dashboard stats."""
    permission_classes = [IsAdminUser]

    def get(self, request):
        return Response({
            'users': {
                'total': User.objects.count(),
                'citizens': User.objects.filter(role='citizen').count(),
                'employers': User.objects.filter(role='employer').count(),
                'government': User.objects.filter(role='government').count(),
                'admins': User.objects.filter(role='admin').count(),
                'verified': User.objects.filter(is_verified=True).count(),
                'active': User.objects.filter(is_active=True).count(),
            },
            'jobs': {
                'total': Job.objects.count(),
                'active': Job.objects.filter(is_active=True).count(),
                'closed': Job.objects.filter(status='closed').count(),
            },
            'applications': {
                'total': Application.objects.count(),
                'applied': Application.objects.filter(status='applied').count(),
                'shortlisted': Application.objects.filter(status='shortlisted').count(),
                'selected': Application.objects.filter(status='selected').count(),
                'rejected': Application.objects.filter(status='rejected').count(),
            },
            'platform': {
                'industries': Industry.objects.count(),
                'skills': Skill.objects.count(),
                'forecast_reports': ForecastReport.objects.count(),
                'announcements': GovernmentAnnouncement.objects.count(),
                'ml_models': MLModel.objects.count(),
                'predictions': AIPrediction.objects.count(),
                'emails_sent': EmailLog.objects.filter(status='sent').count(),
                'emails_failed': EmailLog.objects.filter(status='failed').count(),
            },
        })


class AdminUserListView(generics.ListAPIView):
    """List all users."""
    serializer_class = UserSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        qs = User.objects.all()
        role = self.request.query_params.get('role')
        if role:
            qs = qs.filter(role=role)
        return qs


class AdminUserDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Manage individual user."""
    serializer_class = UserSerializer
    permission_classes = [IsAdminUser]
    queryset = User.objects.all()


class AdminJobListView(generics.ListAPIView):
    """List all jobs."""
    serializer_class = JobSerializer
    permission_classes = [IsAdminUser]
    queryset = Job.objects.all()


class AdminToggleUserView(APIView):
    """Activate/deactivate user."""
    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        try:
            user = User.objects.get(pk=pk)
            user.is_active = not user.is_active
            user.save()
            return Response({'message': f"User {'activated' if user.is_active else 'deactivated'}."})
        except User.DoesNotExist:
            return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)


class AdminVerifyUserView(APIView):
    """Verify a user."""
    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        try:
            user = User.objects.get(pk=pk)
            user.is_verified = True
            user.save()
            return Response({'message': 'User verified.'})
        except User.DoesNotExist:
            return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
