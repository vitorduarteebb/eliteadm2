"""
🚀 Admin Django - PortalAuto Modern
Interface administrativa para gerenciar usuários e sistema
"""

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.utils.html import format_html
from .models import User, UserProfile, Role, UserGroup, UserActivity, LoginAttempt, AyumiInteraction, AyumiAnalytics


@admin.register(Role)
class RoleAdmin(admin.ModelAdmin):
    """Admin para papéis de usuário"""
    list_display = ['name', 'access_level', 'is_active', 'is_default', 'created_at']
    list_filter = ['is_active', 'is_default', 'access_level']
    search_fields = ['name', 'description']
    ordering = ['access_level', 'name']
    
    fieldsets = (
        ('Informações Básicas', {
            'fields': ('name', 'description', 'access_level')
        }),
        ('Permissões', {
            'fields': (
                'can_manage_users', 'can_manage_roles', 'can_manage_courses',
                'can_view_reports', 'can_manage_system', 'permissions'
            )
        }),
        ('Status', {
            'fields': ('is_active', 'is_default')
        }),
    )


@admin.register(UserGroup)
class UserGroupAdmin(admin.ModelAdmin):
    """Admin para grupos de usuários"""
    list_display = ['name', 'parent_group', 'max_users', 'is_active', 'created_at']
    list_filter = ['is_active', 'parent_group']
    search_fields = ['name', 'description']
    ordering = ['name']


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    """Admin para perfis de usuário"""
    list_display = ['user', 'birth_date', 'cpf', 'city', 'state']
    list_filter = ['state', 'city']
    search_fields = ['user__username', 'user__full_name', 'cpf']
    raw_id_fields = ['user']


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    """Admin customizado para usuários"""
    list_display = [
        'username', 'full_name', 'email', 'role', 'is_active', 
        'is_verified', 'last_login', 'created_at'
    ]
    list_filter = [
        'is_active', 'is_verified', 'role', 'department', 
        'must_change_password', 'created_at'
    ]
    search_fields = ['username', 'full_name', 'email']
    ordering = ['-created_at']
    
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Informações Extendidas', {
            'fields': (
                'full_name', 'phone', 'role', 'department', 'position',
                'custom_role', 'user_groups', 'avatar', 'theme_preference'
            )
        }),
        ('Status e Segurança', {
            'fields': (
                'is_verified', 'must_change_password', 'last_login_ip',
                'account_expires_at', 'login_attempts', 'locked_until'
            )
        }),
    )
    
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ('Informações Extendidas', {
            'fields': ('full_name', 'role', 'department', 'position')
        }),
    )
    
    filter_horizontal = ['user_groups']


@admin.register(UserActivity)
class UserActivityAdmin(admin.ModelAdmin):
    """Admin para atividades de usuário"""
    list_display = [
        'user', 'activity_type', 'object_type', 'ip_address', 
        'created_at'
    ]
    list_filter = ['activity_type', 'object_type', 'created_at']
    search_fields = ['user__username', 'description']
    readonly_fields = ['created_at']
    ordering = ['-created_at']


@admin.register(LoginAttempt)
class LoginAttemptAdmin(admin.ModelAdmin):
    """Admin para tentativas de login"""
    list_display = [
        'username', 'ip_address', 'success', 'user_agent', 'timestamp'
    ]
    list_filter = ['success', 'timestamp']
    search_fields = ['username', 'ip_address']
    readonly_fields = ['timestamp']
    ordering = ['-timestamp']


@admin.register(AyumiInteraction)
class AyumiInteractionAdmin(admin.ModelAdmin):
    """Admin para interações da Ayumi"""
    list_display = [
        'user', 'question_short', 'category', 'response_time', 
        'satisfaction_rating', 'is_successful', 'created_at'
    ]
    list_filter = [
        'category', 'is_successful', 'satisfaction_rating', 
        'model_used', 'created_at'
    ]
    search_fields = ['user__username', 'question', 'response']
    readonly_fields = ['created_at', 'updated_at']
    ordering = ['-created_at']
    
    fieldsets = (
        ('Usuário e Interação', {
            'fields': ('user', 'question', 'response', 'category')
        }),
        ('Performance', {
            'fields': ('response_time', 'tokens_used', 'model_used')
        }),
        ('Avaliação', {
            'fields': ('satisfaction_rating', 'is_successful', 'error_message')
        }),
        ('Metadados', {
            'fields': ('ip_address', 'user_agent')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def question_short(self, obj):
        """Retorna versão abreviada da pergunta"""
        return obj.question[:50] + '...' if len(obj.question) > 50 else obj.question
    question_short.short_description = 'Pergunta'


@admin.register(AyumiAnalytics)
class AyumiAnalyticsAdmin(admin.ModelAdmin):
    """Admin para analytics da Ayumi"""
    list_display = [
        'date', 'total_requests', 'success_rate_display', 
        'avg_response_time', 'avg_satisfaction', 'unique_users'
    ]
    list_filter = ['date']
    readonly_fields = ['created_at', 'updated_at']
    ordering = ['-date']
    
    fieldsets = (
        ('Métricas Diárias', {
            'fields': (
                'date', 'total_requests', 'successful_requests', 'failed_requests'
            )
        }),
        ('Performance', {
            'fields': ('avg_response_time', 'total_tokens_used')
        }),
        ('Satisfação', {
            'fields': ('total_satisfaction_ratings', 'avg_satisfaction')
        }),
        ('Usuários e Categorias', {
            'fields': ('unique_users', 'top_categories')
        }),
    )
    
    def success_rate_display(self, obj):
        """Exibe taxa de sucesso formatada"""
        rate = obj.success_rate
        color = 'green' if rate >= 90 else 'orange' if rate >= 70 else 'red'
        return format_html(
            '<span style="color: {};">{:.1f}%</span>',
            color, rate
        )
    success_rate_display.short_description = 'Taxa de Sucesso'
