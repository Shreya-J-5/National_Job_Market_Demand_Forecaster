"""
Serializers for ML app.
"""
from rest_framework import serializers
from .models import MLModel, AIPrediction


class MLModelSerializer(serializers.ModelSerializer):
    class Meta:
        model = MLModel
        fields = '__all__'


class AIPredictionSerializer(serializers.ModelSerializer):
    class Meta:
        model = AIPrediction
        fields = '__all__'
        read_only_fields = ['user', 'created_at']


class JobDemandInputSerializer(serializers.Serializer):
    year = serializers.IntegerField(min_value=2024, max_value=2035)
    month = serializers.IntegerField(min_value=1, max_value=12)
    industry = serializers.CharField(max_length=100)
    district = serializers.CharField(max_length=100)


class SalaryPredictionInputSerializer(serializers.Serializer):
    experience = serializers.IntegerField(min_value=0, max_value=40)
    education = serializers.CharField(max_length=50)
    industry = serializers.CharField(max_length=100)
    location = serializers.CharField(max_length=100)
    num_skills = serializers.IntegerField(min_value=0, max_value=50)


class SkillRecommendationInputSerializer(serializers.Serializer):
    current_skills = serializers.ListField(child=serializers.CharField(), required=False, default=[])
    target_industry = serializers.CharField(max_length=100)
    experience_level = serializers.CharField(max_length=50, required=False, default='mid')


class CareerRecommendationInputSerializer(serializers.Serializer):
    skills = serializers.ListField(child=serializers.CharField(), required=False, default=[])
    education = serializers.CharField(max_length=100)
    experience = serializers.IntegerField(min_value=0, max_value=40)
    preferred_industry = serializers.CharField(max_length=100)
