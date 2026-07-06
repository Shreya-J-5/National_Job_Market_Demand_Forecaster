from django.urls import path
from . import views

urlpatterns = [
    path('dashboard/', views.AdminDashboardView.as_view(), name='admin_dashboard'),
    path('users/', views.AdminUserListView.as_view(), name='admin_users'),
    path('users/<uuid:pk>/', views.AdminUserDetailView.as_view(), name='admin_user_detail'),
    path('users/<uuid:pk>/toggle/', views.AdminToggleUserView.as_view(), name='admin_toggle_user'),
    path('users/<uuid:pk>/verify/', views.AdminVerifyUserView.as_view(), name='admin_verify_user'),
    path('jobs/', views.AdminJobListView.as_view(), name='admin_jobs'),
]
