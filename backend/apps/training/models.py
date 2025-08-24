"""
🚀 Training Models - PortalAuto Modern
"""

from django.db import models
from django.conf import settings


class Course(models.Model):
    """Modelo de curso de treinamento"""
    title = models.CharField(max_length=200, verbose_name='Título')
    description = models.TextField(verbose_name='Descrição')
    duration = models.IntegerField(help_text='Duração em minutos', verbose_name='Duração')
    is_active = models.BooleanField(default=True, verbose_name='Ativo')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Criado em')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Atualizado em')
    
    class Meta:
        verbose_name = 'Curso'
        verbose_name_plural = 'Cursos'
        ordering = ['title']
    
    def __str__(self):
        return self.title


class Lesson(models.Model):
    """Modelo de aula individual"""
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='lessons', verbose_name='Curso')
    title = models.CharField(max_length=200, verbose_name='Título')
    description = models.TextField(verbose_name='Descrição')
    content = models.TextField(verbose_name='Conteúdo')
    duration = models.IntegerField(help_text='Duração em minutos', verbose_name='Duração')
    order = models.IntegerField(default=0, verbose_name='Ordem')
    is_active = models.BooleanField(default=True, verbose_name='Ativa')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Criada em')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Atualizada em')
    
    class Meta:
        verbose_name = 'Aula'
        verbose_name_plural = 'Aulas'
        ordering = ['course', 'order']
        unique_together = ['course', 'order']
    
    def __str__(self):
        return f"{self.course.title} - {self.title}"


class UserProgress(models.Model):
    """Modelo de progresso do usuário"""
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, verbose_name='Usuário')
    course = models.ForeignKey(Course, on_delete=models.CASCADE, verbose_name='Curso')
    lesson = models.ForeignKey(Lesson, on_delete=models.CASCADE, null=True, blank=True, verbose_name='Aula')
    is_completed = models.BooleanField(default=False, verbose_name='Concluído')
    completed_at = models.DateTimeField(null=True, blank=True, verbose_name='Concluído em')
    progress_percentage = models.IntegerField(default=0, verbose_name='Porcentagem de Progresso')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Criado em')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Atualizado em')
    
    class Meta:
        verbose_name = 'Progresso do Usuário'
        verbose_name_plural = 'Progressos dos Usuários'
        unique_together = ['user', 'course', 'lesson']
    
    def __str__(self):
        if self.lesson:
            return f"{self.user.username} - {self.lesson.title}"
        return f"{self.user.username} - {self.course.title}"
    
    def save(self, *args, **kwargs):
        if self.is_completed and not self.completed_at:
            from django.utils import timezone
            self.completed_at = timezone.now()
        super().save(*args, **kwargs)
