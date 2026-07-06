"""
Models for ML app - AI predictions and model management.
"""
from django.db import models
from django.conf import settings
import uuid


class MLModel(models.Model):
    """Track trained ML models."""
    MODEL_TYPES = (
        ('job_demand', 'Job Demand Forecasting'),
        ('salary_prediction', 'Salary Prediction'),
        ('skill_recommendation', 'Skill Recommendation'),
        ('career_recommendation', 'Career Recommendation'),
        ('industry_growth', 'Industry Growth Prediction'),
        ('employment_forecast', 'Employment Forecast'),
    )
    name = models.CharField(max_length=200)
    model_type = models.CharField(max_length=30, choices=MODEL_TYPES)
    version = models.CharField(max_length=20, default='1.0')
    accuracy = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    model_file = models.CharField(max_length=500, blank=True)
    is_active = models.BooleanField(default=True)
    parameters = models.JSONField(default=dict, blank=True)
    training_data_info = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} v{self.version} ({self.get_model_type_display()})"


class AIPrediction(models.Model):
    """Individual AI predictions."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, null=True, blank=True,
                             related_name='predictions')
    prediction_type = models.CharField(max_length=30)
    input_data = models.JSONField(default=dict)
    output_data = models.JSONField(default=dict)
    confidence = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.prediction_type} - {self.created_at}"
