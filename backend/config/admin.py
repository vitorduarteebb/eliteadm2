"""
🚀 Django Admin Configuration - PortalAuto Modern
Sistema completo de gerenciamento de usuários e controle de acesso
"""

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.contrib.auth.models import Permission
from django.utils.html import format_html
from django.urls import reverse
from django.utils.safestring import mark_safe
from django.db import models
from django.forms import Textarea

from apps.users.models import (
    User, UserProfile, LoginAttempt, Role, UserGroup, UserActivity
)
from apps.training.models import Course, Lesson, UserProgress


@admin.register(Role)
class RoleAdmin(admin.ModelAdmin):
    """Admin para papéis com gerenciamento de permissões"""
    list_display = (
        'name', 'access_level', 'is_active', 'is_default', 
        'permissions_count', 'users_count', 'created_at'
    )
    list_filter = ('is_active', 'is_default', 'access_level', 'created_at')
    search_fields = ('name', 'description')
    ordering = ('access_level', 'name')
    
    fieldsets = (
        ('Informações Básicas', {
            'fields': ('name', 'description', 'access_level')
        }),
        ('Permissões de Sistema', {
            'fields': (
                'can_manage_users', 'can_manage_roles', 'can_manage_courses',
                'can_view_reports', 'can_manage_system'
            ),
            'classes': ('collapse',)
        }),
        ('Permissões Granulares', {
            'fields': ('permissions',),
            'classes': ('collapse',),
            'description': 'Permissões específicas do Django para este papel'
        }),
        ('Status', {
            'fields': ('is_active', 'is_default')
        }),
    )
    
    filter_horizontal = ('permissions',)
    readonly_fields = ('created_at', 'updated_at')
    
    def permissions_count(self, obj):
        """Conta permissões do papel"""
        count = obj.permissions.count()
        return format_html(
            '<span style="color: {};">{}</span>',
            'green' if count > 0 else 'red',
            count
        )
    permissions_count.short_description = 'Permissões'
    
    def users_count(self, obj):
        """Conta usuários com este papel"""
        count = User.objects.filter(custom_role=obj).count()
        if count > 0:
            url = reverse('admin:users_user_changelist') + f'?custom_role__id__exact={obj.id}'
            return format_html('<a href="{}">{}</a>', url, count)
        return count
    users_count.short_description = 'Usuários'


@admin.register(UserGroup)
class UserGroupAdmin(admin.ModelAdmin):
    """Admin para grupos de usuários"""
    list_display = (
        'name', 'parent_group', 'users_count', 'max_users', 'is_active', 'created_at'
    )
    list_filter = ('is_active', 'parent_group', 'created_at')
    search_fields = ('name', 'description')
    ordering = ('name',)
    
    fieldsets = (
        ('Informações Básicas', {
            'fields': ('name', 'description')
        }),
        ('Hierarquia', {
            'fields': ('parent_group', 'max_users')
        }),
        ('Status', {
            'fields': ('is_active',)
        }),
    )
    
    def users_count(self, obj):
        """Conta usuários no grupo"""
        count = obj.users.count()
        if count > 0:
            url = reverse('admin:users_user_changelist') + f'?user_groups__id__exact={obj.id}'
            return format_html('<a href="{}">{}</a>', url, count)
        return count
    users_count.short_description = 'Usuários'


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    """Admin avançado para usuários com controle de acesso"""
    list_display = (
        'username', 'email', 'full_name', 'role', 'custom_role', 
        'department', 'is_active', 'is_verified', 'created_at'
    )
    list_filter = (
        'role', 'custom_role', 'is_active', 'is_verified', 'department',
        'user_groups', 'created_at', 'is_staff', 'is_superuser'
    )
    search_fields = ('username', 'email', 'full_name', 'department')
    ordering = ('-created_at',)
    
    # Filtros avançados
    list_select_related = ('custom_role',)
    autocomplete_fields = ('custom_role', 'user_groups')
    
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Informações Pessoais', {
            'fields': ('full_name', 'phone', 'avatar', 'theme_preference')
        }),
        ('Função e Organização', {
            'fields': ('role', 'custom_role', 'department', 'position', 'user_groups')
        }),
        ('Sistema RBAC', {
            'fields': ('groups', 'user_permissions'),
            'classes': ('collapse',),
            'description': 'Permissões e grupos do Django'
        }),
        ('Status e Segurança', {
            'fields': (
                'is_verified', 'must_change_password', 'last_login_ip',
                'account_expires_at', 'login_attempts', 'locked_until'
            ),
            'classes': ('collapse',)
        }),
    )
    
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ('Informações Extras', {
            'fields': ('full_name', 'email', 'role', 'custom_role', 'department')
        }),
    )
    
    # Ações personalizadas
    actions = ['activate_users', 'deactivate_users', 'reset_passwords', 'unlock_accounts']
    
    def activate_users(self, request, queryset):
        """Ativa usuários selecionados"""
        updated = queryset.update(is_active=True)
        self.message_user(request, f'{updated} usuário(s) ativado(s) com sucesso.')
    activate_users.short_description = "Ativar usuários selecionados"
    
    def deactivate_users(self, request, queryset):
        """Desativa usuários selecionados"""
        updated = queryset.update(is_active=False)
        self.message_user(request, f'{updated} usuário(s) desativado(s) com sucesso.')
    deactivate_users.short_description = "Desativar usuários selecionados"
    
    def reset_passwords(self, request, queryset):
        """Marca usuários para alterar senha"""
        updated = queryset.update(must_change_password=True)
        self.message_user(request, f'{updated} usuário(s) marcado(s) para alterar senha.')
    reset_passwords.short_description = "Marcar para alterar senha"
    
    def unlock_accounts(self, request, queryset):
        """Desbloqueia contas bloqueadas"""
        updated = 0
        for user in queryset:
            if user.is_account_locked():
                user.unlock_account()
                updated += 1
        self.message_user(request, f'{updated} conta(s) desbloqueada(s) com sucesso.')
    unlock_accounts.short_description = "Desbloquear contas"
    
    def get_queryset(self, request):
        """Otimiza queries com select_related"""
        return super().get_queryset(request).select_related('custom_role')


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    """Admin para perfil do usuário"""
    list_display = (
        'user', 'city', 'state', 'license_category', 'enrollment_date', 'created_at'
    )
    list_filter = ('state', 'license_category', 'enrollment_date', 'created_at')
    search_fields = ('user__username', 'user__full_name', 'cpf')
    raw_id_fields = ('user',)
    
    fieldsets = (
        ('Usuário', {
            'fields': ('user',)
        }),
        ('Informações Pessoais', {
            'fields': ('birth_date', 'cpf', 'rg')
        }),
        ('Endereço', {
            'fields': ('address', 'city', 'state', 'zip_code')
        }),
        ('Informações de Aluno', {
            'fields': ('license_category', 'enrollment_date'),
            'classes': ('collapse',)
        }),
        ('Notificações', {
            'fields': ('email_notifications', 'sms_notifications', 'push_notifications'),
            'classes': ('collapse',)
        }),
    )


@admin.register(LoginAttempt)
class LoginAttemptAdmin(admin.ModelAdmin):
    """Admin para tentativas de login"""
    list_display = ('username', 'ip_address', 'success', 'timestamp', 'user_agent_short')
    list_filter = ('success', 'timestamp', 'ip_address')
    search_fields = ('username', 'ip_address')
    readonly_fields = ('timestamp',)
    ordering = ('-timestamp',)
    
    fieldsets = (
        ('Tentativa', {
            'fields': ('username', 'ip_address', 'success', 'timestamp')
        }),
        ('Detalhes', {
            'fields': ('user_agent',),
            'classes': ('collapse',)
        }),
    )
    
    def user_agent_short(self, obj):
        """Mostra user agent resumido"""
        if obj.user_agent:
            return obj.user_agent[:50] + '...' if len(obj.user_agent) > 50 else obj.user_agent
        return '-'
    user_agent_short.short_description = 'User Agent'


@admin.register(UserActivity)
class UserActivityAdmin(admin.ModelAdmin):
    """Admin para atividades dos usuários"""
    list_display = (
        'user', 'activity_type', 'description_short', 'ip_address', 'created_at'
    )
    list_filter = ('activity_type', 'created_at', 'ip_address')
    search_fields = ('user__username', 'user__full_name', 'description')
    readonly_fields = ('created_at',)
    ordering = ('-created_at',)
    
    fieldsets = (
        ('Atividade', {
            'fields': ('user', 'activity_type', 'description', 'created_at')
        }),
        ('Detalhes Técnicos', {
            'fields': ('ip_address', 'user_agent'),
            'classes': ('collapse',)
        }),
        ('Objeto Relacionado', {
            'fields': ('object_type', 'object_id', 'object_repr'),
            'classes': ('collapse',)
        }),
    )
    
    def description_short(self, obj):
        """Mostra descrição resumida"""
        if obj.description:
            return obj.description[:50] + '...' if len(obj.description) > 50 else obj.description
        return '-'
    description_short.short_description = 'Descrição'


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    """Admin para cursos"""
    list_display = ('title', 'duration', 'is_active', 'created_at')
    list_filter = ('is_active', 'created_at')
    search_fields = ('title', 'description')
    ordering = ('title',)


@admin.register(Lesson)
class LessonAdmin(admin.ModelAdmin):
    """Admin para aulas"""
    list_display = ('title', 'course', 'duration', 'order', 'is_active')
    list_filter = ('course', 'is_active', 'created_at')
    search_fields = ('title', 'description')
    ordering = ('course', 'order')
    raw_id_fields = ('course',)


@admin.register(UserProgress)
class UserProgressAdmin(admin.ModelAdmin):
    """Admin para progresso do usuário"""
    list_display = ('user', 'course', 'lesson', 'is_completed', 'progress_percentage', 'updated_at')
    list_filter = ('is_completed', 'course', 'updated_at')
    search_fields = ('user__username', 'course__title', 'lesson__title')
    raw_id_fields = ('user', 'course', 'lesson')
    readonly_fields = ('created_at', 'updated_at')
    ordering = ('-updated_at',)


# Configurações do admin
admin.site.site_header = "PortalAuto Admin - Sistema de Gerenciamento"
admin.site.site_title = "PortalAuto Admin"
admin.site.index_title = "Bem-vindo ao Sistema de Gerenciamento PortalAuto"

# Personalização da página inicial do admin
class PortalAutoAdminSite(admin.AdminSite):
    def index(self, request, extra_context=None):
        """Página inicial personalizada com estatísticas"""
        extra_context = extra_context or {}
        
        # Estatísticas básicas
        extra_context.update({
            'total_users': User.objects.count(),
            'active_users': User.objects.filter(is_active=True).count(),
            'total_roles': Role.objects.count(),
            'total_groups': UserGroup.objects.count(),
            'recent_activities': UserActivity.objects.select_related('user')[:10],
            'failed_logins': LoginAttempt.objects.filter(success=False).count(),
        })
        
        return super().index(request, extra_context)

# Substitui o admin padrão
admin.site = PortalAutoAdminSite()
