from django.contrib import admin
# pyrefly: ignore [missing-import]
from .models import User, CitizenProfile, EmployerProfile, GovernmentProfile


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ['email', 'username', 'role', 'is_verified', 'application_id', 'created_at']
    list_filter = ['role', 'is_verified', 'is_active']
    search_fields = ['email', 'username', 'first_name', 'last_name', 'application_id']


@admin.register(CitizenProfile)
class CitizenProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'city', 'district', 'highest_education', 'experience_years']
    search_fields = ['user__email', 'city', 'district']


@admin.register(EmployerProfile)
class EmployerProfileAdmin(admin.ModelAdmin):
    list_display = ['company_name', 'industry', 'city', 'is_verified']
    list_filter = ['industry', 'is_verified']
    search_fields = ['company_name', 'user__email']


@admin.register(GovernmentProfile)
class GovernmentProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'department', 'designation', 'employee_id']
    search_fields = ['user__email', 'department']
