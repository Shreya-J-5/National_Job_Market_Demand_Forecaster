"""
URL patterns for accounts app.
"""
from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

urlpatterns = [
    path('register/', views.RegisterView.as_view(), name='register'),
    path('login/', views.LoginView.as_view(), name='login'),
    path('logout/', views.LogoutView.as_view(), name='logout'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('profile/', views.UserProfileView.as_view(), name='profile'),
    path('profile/update/', views.UpdateUserView.as_view(), name='update_user'),
    path('profile/citizen/', views.UpdateCitizenProfileView.as_view(), name='update_citizen_profile'),
    path('profile/employer/', views.UpdateEmployerProfileView.as_view(), name='update_employer_profile'),
    path('profile/picture/', views.UploadProfilePictureView.as_view(), name='upload_profile_picture'),
    path('change-password/', views.ChangePasswordView.as_view(), name='change_password'),
    path('forgot-password/', views.ForgotPasswordView.as_view(), name='forgot_password'),
    path('dashboard-stats/', views.DashboardStatsView.as_view(), name='dashboard_stats'),
]
