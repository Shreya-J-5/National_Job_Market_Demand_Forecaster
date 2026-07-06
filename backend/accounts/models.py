"""
Custom User model and Profile models for the National Job Market Demand Forecaster.
Supports four roles: Citizen, Employer, Government Officer, Admin.
"""
from django.contrib.auth.models import AbstractUser
from django.db import models
import uuid


class User(AbstractUser):
    """Custom user model with role-based access."""
    ROLE_CHOICES = (
        ('citizen', 'Citizen'),
        ('employer', 'Employer'),
        ('government', 'Government Officer'),
        ('admin', 'Administrator'),
    )
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='citizen')
    phone = models.CharField(max_length=15, blank=True)
    is_verified = models.BooleanField(default=False)
    is_profile_complete = models.BooleanField(default=False)
    profile_picture = models.ImageField(upload_to='profile_pics/', blank=True, null=True)
    application_id = models.CharField(max_length=20, unique=True, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username', 'first_name', 'last_name']

    def save(self, *args, **kwargs):
        if not self.application_id:
            self.application_id = f"NJMDF-{uuid.uuid4().hex[:8].upper()}"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.email} ({self.get_role_display()})"

    class Meta:
        ordering = ['-created_at']


class CitizenProfile(models.Model):
    """Detailed profile for citizens."""
    GENDER_CHOICES = (('male', 'Male'), ('female', 'Female'), ('other', 'Other'))

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='citizen_profile')
    date_of_birth = models.DateField(null=True, blank=True)
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES, blank=True)
    address = models.TextField(blank=True)
    city = models.CharField(max_length=100, blank=True)
    district = models.CharField(max_length=100, blank=True)
    state = models.CharField(max_length=100, default='Gujarat')
    pincode = models.CharField(max_length=10, blank=True)
    aadhar_number = models.CharField(max_length=12, blank=True)

    # Education
    highest_education = models.CharField(max_length=100, blank=True)
    university = models.CharField(max_length=200, blank=True)
    graduation_year = models.IntegerField(null=True, blank=True)
    specialization = models.CharField(max_length=200, blank=True)

    # Professional
    experience_years = models.IntegerField(default=0)
    current_employment = models.CharField(max_length=200, blank=True)
    preferred_job_role = models.CharField(max_length=200, blank=True)
    preferred_location = models.CharField(max_length=200, blank=True)
    expected_salary = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    resume = models.FileField(upload_to='resumes/', blank=True, null=True)

    # Skills (stored as comma-separated)
    skills = models.TextField(blank=True, help_text="Comma-separated skills")
    certifications = models.TextField(blank=True, help_text="Comma-separated certifications")

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Profile: {self.user.email}"


class EmployerProfile(models.Model):
    """Detailed profile for employers/companies."""
    INDUSTRY_CHOICES = (
        ('it', 'Information Technology'),
        ('manufacturing', 'Manufacturing'),
        ('healthcare', 'Healthcare'),
        ('education', 'Education'),
        ('finance', 'Finance & Banking'),
        ('agriculture', 'Agriculture'),
        ('construction', 'Construction'),
        ('retail', 'Retail & E-Commerce'),
        ('hospitality', 'Hospitality & Tourism'),
        ('government', 'Government & Public Sector'),
        ('energy', 'Energy & Utilities'),
        ('telecom', 'Telecommunications'),
        ('textile', 'Textile & Apparel'),
        ('pharma', 'Pharmaceuticals'),
        ('automotive', 'Automotive'),
        ('other', 'Other'),
    )

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='employer_profile')
    company_name = models.CharField(max_length=200)
    company_logo = models.ImageField(upload_to='company_logos/', blank=True, null=True)
    gst_number = models.CharField(max_length=20, blank=True)
    registration_number = models.CharField(max_length=50, blank=True)
    industry = models.CharField(max_length=50, choices=INDUSTRY_CHOICES, blank=True)
    website = models.URLField(blank=True)
    company_address = models.TextField(blank=True)
    city = models.CharField(max_length=100, blank=True)
    district = models.CharField(max_length=100, blank=True)
    state = models.CharField(max_length=100, default='Gujarat')
    pincode = models.CharField(max_length=10, blank=True)
    company_size = models.CharField(max_length=50, blank=True)
    established_year = models.IntegerField(null=True, blank=True)
    description = models.TextField(blank=True)

    # HR Details
    hr_name = models.CharField(max_length=200, blank=True)
    hr_email = models.EmailField(blank=True)
    hr_phone = models.CharField(max_length=15, blank=True)

    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Employer: {self.company_name}"


class GovernmentProfile(models.Model):
    """Profile for government officers."""
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='government_profile')
    department = models.CharField(max_length=200)
    designation = models.CharField(max_length=200)
    employee_id = models.CharField(max_length=50)
    office_address = models.TextField(blank=True)
    jurisdiction = models.CharField(max_length=200, default='Gujarat')

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Govt Officer: {self.user.email} - {self.department}"
