"""
🚀 Views do App Training - PortalAuto Modern
"""

from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Course, Lesson, UserProgress
from .serializers import (
    CourseSerializer, LessonSerializer, UserProgressSerializer,
    CourseCreateSerializer, LessonCreateSerializer
)


class CourseListView(generics.ListAPIView):
    """Lista de cursos disponíveis"""
    permission_classes = [IsAuthenticated]
    serializer_class = CourseSerializer
    
    def get_queryset(self):
        return Course.objects.filter(is_active=True)


class CourseDetailView(generics.RetrieveAPIView):
    """Detalhes de um curso específico"""
    permission_classes = [IsAuthenticated]
    serializer_class = CourseSerializer
    queryset = Course.objects.filter(is_active=True)


class LessonDetailView(generics.RetrieveAPIView):
    """Detalhes de uma aula específica"""
    permission_classes = [IsAuthenticated]
    serializer_class = LessonSerializer
    queryset = Lesson.objects.all()


class CourseCreateView(generics.CreateAPIView):
    """Criar novo curso de treinamento"""
    permission_classes = [IsAuthenticated]
    serializer_class = CourseCreateSerializer
    
    def perform_create(self, serializer):
        serializer.save()


class LessonCreateView(generics.CreateAPIView):
    """Criar nova aula"""
    permission_classes = [IsAuthenticated]
    serializer_class = LessonCreateSerializer
    
    def perform_create(self, serializer):
        serializer.save()


class ProgressView(generics.RetrieveUpdateAPIView):
    """Visualizar e atualizar progresso do usuário"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        progress = UserProgress.objects.filter(user=request.user)
        
        data = {
            'total_courses': Course.objects.filter(is_active=True).count(),
            'completed_courses': progress.filter(is_completed=True).count(),
            'total_lessons': sum([p.course.lessons.count() for p in progress]),
            'completed_lessons': progress.filter(lesson__isnull=False, is_completed=True).count(),
            'overall_progress': 0,
        }
        
        if data['total_courses'] > 0:
            data['overall_progress'] = (data['completed_courses'] / data['total_courses']) * 100
        
        return Response(data)
    
    def put(self, request):
        lesson_id = request.data.get('lesson_id')
        is_completed = request.data.get('is_completed', False)
        
        try:
            lesson = Lesson.objects.get(id=lesson_id)
            progress, created = UserProgress.objects.get_or_create(
                user=request.user,
                lesson=lesson,
                defaults={'is_completed': is_completed}
            )
            
            if not created:
                progress.is_completed = is_completed
                progress.save()
            
            return Response({'message': 'Progresso atualizado com sucesso'})
        except Lesson.DoesNotExist:
            return Response(
                {'error': 'Aula não encontrada'}, 
                status=status.HTTP_404_NOT_FOUND
            )
