"""
🚀 Training Serializers - PortalAuto Modern
"""

from rest_framework import serializers
from .models import Course, Lesson, UserProgress


class CourseSerializer(serializers.ModelSerializer):
    """Serializer para cursos de treinamento"""
    lessons_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Course
        fields = [
            'id', 'title', 'description', 'duration', 
            'is_active', 'created_at', 'updated_at', 'lessons_count'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_lessons_count(self, obj):
        return obj.lessons.count()


class LessonSerializer(serializers.ModelSerializer):
    """Serializer para aulas"""
    course_title = serializers.CharField(source='course.title', read_only=True)
    
    class Meta:
        model = Lesson
        fields = [
            'id', 'course', 'course_title', 'title', 'description', 
            'content', 'duration', 'order', 'is_active', 
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class UserProgressSerializer(serializers.ModelSerializer):
    """Serializer para progresso do usuário"""
    course_title = serializers.CharField(source='course.title', read_only=True)
    lesson_title = serializers.CharField(source='lesson.title', read_only=True)
    
    class Meta:
        model = UserProgress
        fields = [
            'id', 'user', 'course', 'course_title', 'lesson', 'lesson_title',
            'is_completed', 'completed_at', 'progress_percentage',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class CourseCreateSerializer(serializers.ModelSerializer):
    """Serializer para criação de cursos"""
    
    class Meta:
        model = Course
        fields = ['title', 'description', 'duration', 'is_active']


class LessonCreateSerializer(serializers.ModelSerializer):
    """Serializer para criação de aulas"""
    
    class Meta:
        model = Lesson
        fields = ['course', 'title', 'description', 'content', 'duration', 'order', 'is_active']
