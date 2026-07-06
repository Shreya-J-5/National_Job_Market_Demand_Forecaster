"""
URL patterns for Jobs app.
"""
from django.urls import path
from . import views

urlpatterns = [
    # Public
    path('list/', views.JobListView.as_view(), name='job_list'),
    path('latest/', views.LatestJobsView.as_view(), name='latest_jobs'),
    path('detail/<uuid:pk>/', views.JobDetailView.as_view(), name='job_detail'),
    path('industries/', views.IndustryListView.as_view(), name='industry_list'),
    path('skills/', views.SkillListView.as_view(), name='skill_list'),
    path('states/', views.StateListView.as_view(), name='state_list'),
    path('districts/', views.DistrictListView.as_view(), name='district_list'),
    path('homepage-stats/', views.HomepageStatsView.as_view(), name='homepage_stats'),

    # Employer
    path('employer/create/', views.EmployerJobCreateView.as_view(), name='employer_job_create'),
    path('employer/list/', views.EmployerJobListView.as_view(), name='employer_job_list'),
    path('employer/update/<uuid:pk>/', views.EmployerJobUpdateView.as_view(), name='employer_job_update'),
    path('employer/delete/<uuid:pk>/', views.EmployerJobDeleteView.as_view(), name='employer_job_delete'),
    path('employer/applications/', views.EmployerApplicationsView.as_view(), name='employer_applications'),
    path('employer/application/<uuid:pk>/update/', views.UpdateApplicationStatusView.as_view(), name='update_application'),

    # Citizen
    path('apply/<uuid:job_id>/', views.ApplyJobView.as_view(), name='apply_job'),
    path('my-applications/', views.CitizenApplicationsView.as_view(), name='my_applications'),
]
