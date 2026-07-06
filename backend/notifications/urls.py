from django.urls import path
from . import views

urlpatterns = [
    path('list/', views.NotificationListView.as_view(), name='notification_list'),
    path('read/<uuid:pk>/', views.MarkNotificationReadView.as_view(), name='mark_read'),
    path('read-all/', views.MarkAllReadView.as_view(), name='mark_all_read'),
    path('unread-count/', views.UnreadCountView.as_view(), name='unread_count'),
    path('email-logs/', views.EmailLogListView.as_view(), name='email_logs'),
]
