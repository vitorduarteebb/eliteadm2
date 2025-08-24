"""
🚀 URLs do App Training - PortalAuto Modern
"""

from django.urls import path
from . import views

app_name = 'training'

urlpatterns = [
    path('courses/', views.CourseListView.as_view(), name='course-list'),
    path('courses/create/', views.CourseCreateView.as_view(), name='course-create'),
    path('courses/<int:pk>/', views.CourseDetailView.as_view(), name='course-detail'),
    path('lessons/create/', views.LessonCreateView.as_view(), name='lesson-create'),
    path('lessons/<int:pk>/', views.LessonDetailView.as_view(), name='lesson-detail'),
    path('progress/', views.ProgressView.as_view(), name='progress'),
]
