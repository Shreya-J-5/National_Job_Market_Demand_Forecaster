"""
Serializers for accounts app - Registration, Login, Profile management.
"""
from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from .models import User, CitizenProfile, EmployerProfile, GovernmentProfile


class UserRegistrationSerializer(serializers.ModelSerializer):
    """Serializer for user registration."""
    password = serializers.CharField(write_only=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['email', 'username', 'first_name', 'last_name', 'phone', 'role', 'password', 'password2']

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password": "Passwords do not match."})
        if attrs.get('role') not in ['citizen', 'employer']:
            raise serializers.ValidationError({"role": "You can only register as Citizen or Employer."})
        return attrs

    def create(self, validated_data):
        validated_data.pop('password2')
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        # Create profile based on role
        if user.role == 'citizen':
            CitizenProfile.objects.create(user=user)
        elif user.role == 'employer':
            EmployerProfile.objects.create(user=user, company_name='')
        return user


class UserLoginSerializer(serializers.Serializer):
    """Serializer for user login."""
    email = serializers.EmailField()
    password = serializers.CharField()

    def validate(self, attrs):
        user = authenticate(username=attrs['email'], password=attrs['password'])
        if not user:
            raise serializers.ValidationError("Invalid email or password.")
        if not user.is_active:
            raise serializers.ValidationError("Account is disabled.")
        attrs['user'] = user
        return attrs


class UserSerializer(serializers.ModelSerializer):
    """Serializer for user details."""
    class Meta:
        model = User
        fields = ['id', 'email', 'username', 'first_name', 'last_name', 'phone',
                  'role', 'is_verified', 'is_profile_complete', 'profile_picture',
                  'application_id', 'created_at']
        read_only_fields = ['id', 'email', 'role', 'application_id', 'created_at']


class CitizenProfileSerializer(serializers.ModelSerializer):
    """Serializer for citizen profile."""
    user = UserSerializer(read_only=True)

    class Meta:
        model = CitizenProfile
        fields = '__all__'
        read_only_fields = ['user', 'created_at', 'updated_at']


class EmployerProfileSerializer(serializers.ModelSerializer):
    """Serializer for employer profile."""
    user = UserSerializer(read_only=True)

    class Meta:
        model = EmployerProfile
        fields = '__all__'
        read_only_fields = ['user', 'created_at', 'updated_at']


class GovernmentProfileSerializer(serializers.ModelSerializer):
    """Serializer for government officer profile."""
    user = UserSerializer(read_only=True)

    class Meta:
        model = GovernmentProfile
        fields = '__all__'
        read_only_fields = ['user', 'created_at', 'updated_at']


class ChangePasswordSerializer(serializers.Serializer):
    """Serializer for password change."""
    old_password = serializers.CharField()
    new_password = serializers.CharField(validators=[validate_password])
    new_password2 = serializers.CharField()

    def validate(self, attrs):
        if attrs['new_password'] != attrs['new_password2']:
            raise serializers.ValidationError({"new_password": "Passwords do not match."})
        return attrs


class ForgotPasswordSerializer(serializers.Serializer):
    """Serializer for forgot password request."""
    email = serializers.EmailField()

    def validate_email(self, value):
        if not User.objects.filter(email=value).exists():
            raise serializers.ValidationError("No account found with this email.")
        return value
