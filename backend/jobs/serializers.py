"""
Serializers for Jobs app.
"""
from rest_framework import serializers
from .models import Job, Application, Industry, Skill, State, District
from accounts.serializers import UserSerializer


class StateSerializer(serializers.ModelSerializer):
    class Meta:
        model = State
        fields = '__all__'


class DistrictSerializer(serializers.ModelSerializer):
    state_name = serializers.CharField(source='state.name', read_only=True)

    class Meta:
        model = District
        fields = '__all__'


class IndustrySerializer(serializers.ModelSerializer):
    class Meta:
        model = Industry
        fields = '__all__'


class SkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = '__all__'


class JobSerializer(serializers.ModelSerializer):
    employer_name = serializers.SerializerMethodField()
    industry_name = serializers.CharField(source='industry.name', read_only=True)
    skills_required = SkillSerializer(many=True, read_only=True)
    skill_ids = serializers.PrimaryKeyRelatedField(
        queryset=Skill.objects.all(), many=True, write_only=True, required=False, source='skills_required'
    )

    class Meta:
        model = Job
        fields = '__all__'
        read_only_fields = ['employer', 'views_count', 'applications_count', 'created_at', 'updated_at']

    def get_employer_name(self, obj):
        if hasattr(obj.employer, 'employer_profile'):
            return obj.employer.employer_profile.company_name
        return obj.employer.get_full_name()


class JobListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for job listings."""
    employer_name = serializers.SerializerMethodField()
    industry_name = serializers.CharField(source='industry.name', read_only=True)

    class Meta:
        model = Job
        fields = ['id', 'title', 'employer_name', 'industry_name', 'location',
                  'job_type', 'experience_level', 'min_salary', 'max_salary',
                  'is_remote', 'vacancies', 'application_deadline', 'created_at']

    def get_employer_name(self, obj):
        if hasattr(obj.employer, 'employer_profile'):
            return obj.employer.employer_profile.company_name
        return obj.employer.get_full_name()


class ApplicationSerializer(serializers.ModelSerializer):
    job_title = serializers.CharField(source='job.title', read_only=True)
    applicant_name = serializers.CharField(source='applicant.get_full_name', read_only=True)
    applicant_email = serializers.CharField(source='applicant.email', read_only=True)

    class Meta:
        model = Application
        fields = '__all__'
        read_only_fields = ['applicant', 'applied_at', 'updated_at']
