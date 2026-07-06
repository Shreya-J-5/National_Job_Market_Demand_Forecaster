from django.urls import path
from . import views

urlpatterns = [
    path('train/', views.TrainModelsView.as_view(), name='train_models'),
    path('predict/job-demand/', views.JobDemandPredictionView.as_view(), name='predict_job_demand'),
    path('predict/salary/', views.SalaryPredictionView.as_view(), name='predict_salary'),
    path('predict/skills/', views.SkillRecommendationView.as_view(), name='recommend_skills'),
    path('predict/career/', views.CareerRecommendationView.as_view(), name='recommend_career'),
    path('industry-growth/', views.IndustryGrowthView.as_view(), name='industry_growth'),
    path('analysis/', views.AIAnalysisView.as_view(), name='ai_analysis'),
    path('predictions/', views.PredictionHistoryView.as_view(), name='prediction_history'),
    path('models/', views.MLModelListView.as_view(), name='ml_models'),
]
