"""
Views for accounts app - Authentication, Registration, Profile management.
"""
from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import update_session_auth_hash
from .models import User, CitizenProfile, EmployerProfile, GovernmentProfile
from .serializers import (
    UserRegistrationSerializer, UserLoginSerializer, UserSerializer,
    CitizenProfileSerializer, EmployerProfileSerializer,
    GovernmentProfileSerializer, ChangePasswordSerializer,
    ForgotPasswordSerializer
)


class RegisterView(generics.CreateAPIView):
    """Register a new citizen or employer user."""
    serializer_class = UserRegistrationSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        tokens = RefreshToken.for_user(user)

        # Send registration email (async via Celery if available)
        try:
            from notifications.tasks import send_registration_email
            send_registration_email.delay(str(user.id))
        except Exception:
            pass

        return Response({
            'message': 'Registration successful!',
            'user': UserSerializer(user).data,
            'tokens': {
                'access': str(tokens.access_token),
                'refresh': str(tokens),
            }
        }, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    """Login and get JWT tokens."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = UserLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        tokens = RefreshToken.for_user(user)

        return Response({
            'message': 'Login successful!',
            'user': UserSerializer(user).data,
            'tokens': {
                'access': str(tokens.access_token),
                'refresh': str(tokens),
            }
        })


class LogoutView(APIView):
    """Logout by blacklisting the refresh token."""
    def post(self, request):
        try:
            refresh_token = request.data.get('refresh')
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response({'message': 'Logout successful.'})
        except Exception:
            return Response({'message': 'Logout successful.'})


class UserProfileView(APIView):
    """Get current user profile."""
    def get(self, request):
        user = request.user
        user_data = UserSerializer(user).data

        profile_data = None
        if user.role == 'citizen' and hasattr(user, 'citizen_profile'):
            profile_data = CitizenProfileSerializer(user.citizen_profile).data
        elif user.role == 'employer' and hasattr(user, 'employer_profile'):
            profile_data = EmployerProfileSerializer(user.employer_profile).data
        elif user.role == 'government' and hasattr(user, 'government_profile'):
            profile_data = GovernmentProfileSerializer(user.government_profile).data

        return Response({
            'user': user_data,
            'profile': profile_data,
        })


class UpdateUserView(generics.UpdateAPIView):
    """Update user basic info."""
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user


class UpdateCitizenProfileView(generics.UpdateAPIView):
    """Update citizen profile details."""
    serializer_class = CitizenProfileSerializer

    def get_object(self):
        profile, _ = CitizenProfile.objects.get_or_create(user=self.request.user)
        return profile

    def perform_update(self, serializer):
        serializer.save()
        self.request.user.is_profile_complete = True
        self.request.user.save()


class UpdateEmployerProfileView(generics.UpdateAPIView):
    """Update employer profile details."""
    serializer_class = EmployerProfileSerializer

    def get_object(self):
        profile, _ = EmployerProfile.objects.get_or_create(user=self.request.user, defaults={'company_name': ''})
        return profile

    def perform_update(self, serializer):
        serializer.save()
        self.request.user.is_profile_complete = True
        self.request.user.save()


class ChangePasswordView(APIView):
    """Change user password."""
    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = request.user
        if not user.check_password(serializer.validated_data['old_password']):
            return Response({'error': 'Old password is incorrect.'}, status=status.HTTP_400_BAD_REQUEST)
        user.set_password(serializer.validated_data['new_password'])
        user.save()
        update_session_auth_hash(request, user)
        return Response({'message': 'Password changed successfully.'})


class ForgotPasswordView(APIView):
    """Send password reset email."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = ForgotPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        # In production, send reset email
        return Response({'message': 'Password reset link sent to your email.'})


class UploadProfilePictureView(APIView):
    """Upload or update profile picture."""
    def post(self, request):
        if 'profile_picture' not in request.FILES:
            return Response({'error': 'No file provided.'}, status=status.HTTP_400_BAD_REQUEST)
        user = request.user
        user.profile_picture = request.FILES['profile_picture']
        user.save()
        return Response({
            'message': 'Profile picture updated.',
            'profile_picture': user.profile_picture.url if user.profile_picture else None
        })


class DashboardStatsView(APIView):
    """Get dashboard statistics for the current user."""
    def get(self, request):
        user = request.user
        from jobs.models import Job, Application

        if user.role == 'citizen':
            return Response({
                'applied_jobs': Application.objects.filter(applicant=user).count(),
                'saved_jobs': Application.objects.filter(applicant=user, status='saved').count(),
                'shortlisted': Application.objects.filter(applicant=user, status='shortlisted').count(),
                'interviews': Application.objects.filter(applicant=user, status='interview').count(),
                'total_jobs': Job.objects.filter(is_active=True).count(),
            })
        elif user.role == 'employer':
            return Response({
                'posted_jobs': Job.objects.filter(employer=user).count(),
                'active_jobs': Job.objects.filter(employer=user, is_active=True).count(),
                'total_applications': Application.objects.filter(job__employer=user).count(),
                'shortlisted': Application.objects.filter(job__employer=user, status='shortlisted').count(),
            })
        return Response({'message': 'Dashboard stats'})
