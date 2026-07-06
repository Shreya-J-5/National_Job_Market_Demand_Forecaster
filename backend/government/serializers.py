"""
Serializers for Government app.
"""
from rest_framework import serializers
from .models import EmploymentStatistic, ForecastReport, GovernmentAnnouncement


class EmploymentStatisticSerializer(serializers.ModelSerializer):
    state_name = serializers.CharField(source='state.name', read_only=True)
    district_name = serializers.CharField(source='district.name', read_only=True, default=None)
    industry_name = serializers.CharField(source='industry.name', read_only=True, default=None)

    class Meta:
        model = EmploymentStatistic
        fields = '__all__'


class ForecastReportSerializer(serializers.ModelSerializer):
    state_name = serializers.CharField(source='state.name', read_only=True, default=None)

    class Meta:
        model = ForecastReport
        fields = '__all__'
        read_only_fields = ['generated_by', 'created_at', 'updated_at']


class GovernmentAnnouncementSerializer(serializers.ModelSerializer):
    published_by_name = serializers.CharField(source='published_by.get_full_name', read_only=True, default=None)

    class Meta:
        model = GovernmentAnnouncement
        fields = '__all__'
        read_only_fields = ['published_by', 'created_at', 'updated_at']
