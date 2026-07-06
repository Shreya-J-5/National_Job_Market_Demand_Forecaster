"""
Models for Government app - Employment statistics, forecasts, announcements.
"""
from django.db import models
from django.conf import settings


class EmploymentStatistic(models.Model):
    """Employment statistics data - initially for Gujarat."""
    state = models.ForeignKey('jobs.State', on_delete=models.CASCADE, related_name='employment_stats')
    district = models.ForeignKey('jobs.District', on_delete=models.CASCADE, null=True, blank=True, related_name='employment_stats')
    year = models.IntegerField()
    month = models.IntegerField(default=1)

    total_workforce = models.IntegerField(default=0)
    employed = models.IntegerField(default=0)
    unemployed = models.IntegerField(default=0)
    employment_rate = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    unemployment_rate = models.DecimalField(max_digits=5, decimal_places=2, default=0)

    avg_salary = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    median_salary = models.DecimalField(max_digits=12, decimal_places=2, default=0)

    industry = models.ForeignKey('jobs.Industry', on_delete=models.SET_NULL, null=True, blank=True)
    industry_employment = models.IntegerField(default=0)
    industry_growth = models.DecimalField(max_digits=5, decimal_places=2, default=0)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-year', '-month']
        unique_together = ['state', 'district', 'year', 'month', 'industry']

    def __str__(self):
        return f"{self.state.name} - {self.year}/{self.month}"


class ForecastReport(models.Model):
    """AI-generated forecast reports."""
    REPORT_TYPES = (
        ('job_demand', 'Job Demand Forecast'),
        ('salary_trend', 'Salary Trend'),
        ('skill_demand', 'Skill Demand'),
        ('industry_growth', 'Industry Growth'),
        ('employment', 'Employment Forecast'),
    )
    title = models.CharField(max_length=300)
    report_type = models.CharField(max_length=20, choices=REPORT_TYPES)
    state = models.ForeignKey('jobs.State', on_delete=models.CASCADE, null=True, blank=True)
    district = models.ForeignKey('jobs.District', on_delete=models.CASCADE, null=True, blank=True)
    industry = models.ForeignKey('jobs.Industry', on_delete=models.SET_NULL, null=True, blank=True)

    summary = models.TextField()
    data = models.JSONField(default=dict)
    predictions = models.JSONField(default=dict)
    insights = models.JSONField(default=list)
    recommendations = models.JSONField(default=list)

    generated_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    is_published = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title


class GovernmentAnnouncement(models.Model):
    """Government announcements."""
    PRIORITY_CHOICES = (
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
        ('urgent', 'Urgent'),
    )
    title = models.CharField(max_length=300)
    content = models.TextField()
    priority = models.CharField(max_length=10, choices=PRIORITY_CHOICES, default='medium')
    category = models.CharField(max_length=100, blank=True)
    is_active = models.BooleanField(default=True)
    published_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    attachment = models.FileField(upload_to='announcements/', blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title
