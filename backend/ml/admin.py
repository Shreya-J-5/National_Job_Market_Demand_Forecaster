from django.contrib import admin
from .models import MLModel, AIPrediction

@admin.register(MLModel)
class MLModelAdmin(admin.ModelAdmin):
    list_display = ['name', 'model_type', 'version', 'accuracy', 'is_active', 'created_at']
    list_filter = ['model_type', 'is_active']

@admin.register(AIPrediction)
class AIPredictionAdmin(admin.ModelAdmin):
    list_display = ['prediction_type', 'user', 'confidence', 'created_at']
    list_filter = ['prediction_type']
