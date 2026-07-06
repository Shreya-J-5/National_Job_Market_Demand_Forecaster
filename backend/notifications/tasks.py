"""
Celery tasks for email automation.
"""
from django.core.mail import send_mail
from django.template.loader import render_to_string
from django.utils.html import strip_tags
from django.utils import timezone
from django.conf import settings


def send_registration_email(user_id):
    """Send registration confirmation email."""
    from accounts.models import User
    from .models import EmailLog

    try:
        user = User.objects.get(id=user_id)

        subject = f"Registration Successful - National Job Market Demand Forecaster"
        html_message = f"""
        <html>
        <body style="font-family: 'Segoe UI', Arial, sans-serif; background: #f4f6f9; padding: 0; margin: 0;">
            <div style="max-width: 600px; margin: 20px auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                <div style="background: linear-gradient(135deg, #1a237e, #0d47a1); padding: 30px; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 22px;">🏛️ National Job Market Demand Forecaster</h1>
                    <p style="color: #bbdefb; margin: 5px 0 0;">Government of India Employment Intelligence Portal</p>
                </div>
                <div style="padding: 30px;">
                    <h2 style="color: #1a237e; margin-top: 0;">Registration Successful! ✅</h2>
                    <p>Dear <strong>{user.first_name} {user.last_name}</strong>,</p>
                    <p>Your registration has been successfully completed on the National Job Market Demand Forecaster portal.</p>

                    <div style="background: #e8eaf6; border-radius: 8px; padding: 20px; margin: 20px 0;">
                        <table style="width: 100%; border-collapse: collapse;">
                            <tr><td style="padding: 8px 0; color: #666;">Application ID:</td><td style="padding: 8px 0; font-weight: bold; color: #1a237e;">{user.application_id}</td></tr>
                            <tr><td style="padding: 8px 0; color: #666;">Name:</td><td style="padding: 8px 0;">{user.first_name} {user.last_name}</td></tr>
                            <tr><td style="padding: 8px 0; color: #666;">Email:</td><td style="padding: 8px 0;">{user.email}</td></tr>
                            <tr><td style="padding: 8px 0; color: #666;">Role:</td><td style="padding: 8px 0;">{user.get_role_display()}</td></tr>
                            <tr><td style="padding: 8px 0; color: #666;">Registration Date:</td><td style="padding: 8px 0;">{user.created_at.strftime('%d %B %Y')}</td></tr>
                            <tr><td style="padding: 8px 0; color: #666;">Registration Time:</td><td style="padding: 8px 0;">{user.created_at.strftime('%I:%M %p IST')}</td></tr>
                            <tr><td style="padding: 8px 0; color: #666;">Status:</td><td style="padding: 8px 0; color: #2e7d32; font-weight: bold;">✅ Active</td></tr>
                        </table>
                    </div>

                    <p>Please complete your profile to access all features of the portal.</p>

                    <div style="text-align: center; margin: 25px 0;">
                        <a href="http://localhost:3000/dashboard" style="background: linear-gradient(135deg, #1a237e, #0d47a1); color: white; padding: 12px 30px; border-radius: 6px; text-decoration: none; font-weight: bold;">Go to Dashboard</a>
                    </div>

                    <p style="color: #666; font-size: 13px;">For support, contact: <a href="mailto:support@njmdf.gov.in">support@njmdf.gov.in</a></p>
                </div>
                <div style="background: #1a237e; color: white; padding: 20px; text-align: center; font-size: 12px;">
                    <p style="margin: 0;">National Job Market Demand Forecaster</p>
                    <p style="margin: 5px 0 0; color: #bbdefb;">Ministry of Labour & Employment, Government of India</p>
                    <p style="margin: 5px 0 0; color: #90caf9;">This is an automated email. Please do not reply.</p>
                </div>
            </div>
        </body>
        </html>
        """

        send_mail(
            subject=subject,
            message=strip_tags(html_message),
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            html_message=html_message,
            fail_silently=True,
        )

        EmailLog.objects.create(
            recipient_email=user.email,
            recipient_name=f"{user.first_name} {user.last_name}",
            subject=subject,
            body=html_message,
            email_type='registration',
            status='sent',
            sent_at=timezone.now(),
        )
    except Exception as e:
        EmailLog.objects.create(
            recipient_email=str(user_id),
            subject=f"Registration Email Failed",
            body='',
            email_type='registration',
            status='failed',
            error_message=str(e),
        )


def send_application_email(user_id, job_title, application_status):
    """Send application status update email."""
    from accounts.models import User
    from .models import EmailLog

    try:
        user = User.objects.get(id=user_id)
        subject = f"Application Update - {job_title}"
        html_message = f"""
        <html>
        <body style="font-family: 'Segoe UI', Arial, sans-serif; background: #f4f6f9; padding: 0; margin: 0;">
            <div style="max-width: 600px; margin: 20px auto; background: white; border-radius: 8px; overflow: hidden;">
                <div style="background: linear-gradient(135deg, #1a237e, #0d47a1); padding: 25px; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 20px;">🏛️ NJMDF - Application Update</h1>
                </div>
                <div style="padding: 25px;">
                    <p>Dear {user.first_name},</p>
                    <p>Your application for <strong>{job_title}</strong> has been updated.</p>
                    <p>New Status: <strong style="color: #1a237e;">{application_status}</strong></p>
                    <div style="text-align: center; margin: 20px 0;">
                        <a href="http://localhost:3000/citizen/applications" style="background: #1a237e; color: white; padding: 10px 25px; border-radius: 6px; text-decoration: none;">View Applications</a>
                    </div>
                </div>
            </div>
        </body></html>
        """
        send_mail(subject=subject, message=strip_tags(html_message),
                  from_email=settings.DEFAULT_FROM_EMAIL, recipient_list=[user.email],
                  html_message=html_message, fail_silently=True)
        EmailLog.objects.create(recipient_email=user.email, subject=subject,
                                body=html_message, email_type='application_update',
                                status='sent', sent_at=timezone.now())
    except Exception as e:
        pass
