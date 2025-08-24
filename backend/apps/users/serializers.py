"""
🚀 User Serializers - PortalAuto Modern
Serializers para APIs de gerenciamento de usuários
"""

from rest_framework import serializers
from django.contrib.auth.models import Permission
from .models import User, UserProfile, Role, UserGroup, UserActivity, LoginAttempt


class PermissionSerializer(serializers.ModelSerializer):
    """Serializer para permissões do Django"""
    class Meta:
        model = Permission
        fields = ['id', 'name', 'codename', 'content_type']


class RoleSerializer(serializers.ModelSerializer):
    """Serializer para papéis de usuário"""
    permissions_count = serializers.SerializerMethodField()
    users_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Role
        fields = [
            'id', 'name', 'description', 'permissions', 'can_manage_users',
            'can_manage_roles', 'can_manage_courses', 'can_view_reports',
            'can_manage_system', 'access_level', 'is_active', 'is_default',
            'created_at', 'updated_at', 'permissions_count', 'users_count'
        ]
        read_only_fields = ['created_at', 'updated_at', 'permissions_count', 'users_count']
    
    def get_permissions_count(self, obj):
        return obj.permissions.count()
    
    def get_users_count(self, obj):
        return User.objects.filter(custom_role=obj).count()


class UserGroupSerializer(serializers.ModelSerializer):
    """Serializer para grupos de usuários"""
    users_count = serializers.SerializerMethodField()
    parent_group_name = serializers.CharField(source='parent_group.name', read_only=True)
    
    class Meta:
        model = UserGroup
        fields = [
            'id', 'name', 'description', 'parent_group', 'parent_group_name',
            'max_users', 'is_active', 'created_at', 'updated_at', 'users_count'
        ]
        read_only_fields = ['created_at', 'updated_at', 'users_count']
    
    def get_users_count(self, obj):
        return obj.users.count()


class UserProfileSerializer(serializers.ModelSerializer):
    """Serializer para perfil do usuário"""
    class Meta:
        model = UserProfile
        fields = [
            'id', 'birth_date', 'cpf', 'rg', 'address', 'city', 'state',
            'zip_code', 'license_category', 'enrollment_date',
            'email_notifications', 'sms_notifications', 'push_notifications',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']


class UserSerializer(serializers.ModelSerializer):
    """Serializer para usuários"""
    profile = UserProfileSerializer(read_only=True)
    custom_role = RoleSerializer(read_only=True)
    user_groups = UserGroupSerializer(many=True, read_only=True)
    effective_role = serializers.SerializerMethodField()
    permissions_list = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name', 'full_name',
            'phone', 'role', 'custom_role', 'department', 'position',
            'user_groups', 'avatar', 'theme_preference', 'is_active',
            'is_verified', 'must_change_password', 'last_login_ip',
            'account_expires_at', 'login_attempts', 'locked_until',
            'date_joined', 'last_login', 'created_at', 'updated_at',
            'profile', 'effective_role', 'permissions_list'
        ]
        read_only_fields = [
            'id', 'date_joined', 'last_login', 'created_at', 'updated_at',
            'effective_role', 'permissions_list'
        ]
        extra_kwargs = {
            'password': {'write_only': True}
        }
    
    def get_effective_role(self, obj):
        """Retorna o papel efetivo do usuário"""
        role = obj.effective_role
        if role:
            return {
                'id': role.id,
                'name': role.name,
                'access_level': role.access_level,
                'permissions': role.get_permissions_list()
            }
        return None
    
    def get_permissions_list(self, obj):
        """Retorna lista de permissões do usuário"""
        if obj.is_superuser:
            return ['*']  # Todas as permissões
        
        permissions = set()
        
        # Permissões do papel efetivo
        effective_role = obj.effective_role
        if effective_role:
            permissions.update(effective_role.get_permissions_list())
        
        # Permissões diretas do usuário
        user_permissions = obj.user_permissions.all()
        for perm in user_permissions:
            permissions.add(f"{perm.content_type.app_label}.{perm.codename}")
        
        return list(permissions)
    
    def create(self, validated_data):
        """Cria usuário com senha criptografada"""
        password = validated_data.pop('password', None)
        user = super().create(validated_data)
        
        if password:
            user.set_password(password)
            user.save()
        
        return user
    
    def update(self, instance, validated_data):
        """Atualiza usuário com senha criptografada se fornecida"""
        password = validated_data.pop('password', None)
        user = super().update(instance, validated_data)
        
        if password:
            user.set_password(password)
            user.save()
        
        return user


class UserCreateSerializer(serializers.ModelSerializer):
    """Serializer para criação de usuários"""
    password = serializers.CharField(write_only=True)
    password_confirm = serializers.CharField(write_only=True)
    
    class Meta:
        model = User
        fields = [
            'username', 'email', 'password', 'password_confirm', 'full_name',
            'phone', 'role', 'custom_role', 'department', 'position'
        ]
    
    def validate(self, data):
        """Validação de senhas"""
        if data['password'] != data['password_confirm']:
            raise serializers.ValidationError("As senhas não coincidem")
        return data
    
    def create(self, validated_data):
        """Cria usuário com senha criptografada"""
        validated_data.pop('password_confirm')
        password = validated_data.pop('password')
        
        user = User.objects.create_user(**validated_data)
        user.set_password(password)
        user.save()
        
        return user


class UserUpdateSerializer(serializers.ModelSerializer):
    """Serializer para atualização de usuários"""
    class Meta:
        model = User
        fields = [
            'full_name', 'phone', 'role', 'custom_role', 'department',
            'position', 'user_groups', 'avatar', 'theme_preference',
            'is_active', 'is_verified', 'must_change_password'
        ]


class UserActivitySerializer(serializers.ModelSerializer):
    """Serializer para atividades dos usuários"""
    user_username = serializers.CharField(source='user.username', read_only=True)
    user_full_name = serializers.CharField(source='user.full_name', read_only=True)
    activity_type_display = serializers.CharField(source='get_activity_type_display', read_only=True)
    
    class Meta:
        model = UserActivity
        fields = [
            'id', 'user', 'user_username', 'user_full_name', 'activity_type',
            'activity_type_display', 'description', 'ip_address', 'user_agent',
            'object_type', 'object_id', 'object_repr', 'created_at'
        ]
        read_only_fields = ['created_at']


class LoginAttemptSerializer(serializers.ModelSerializer):
    """Serializer para tentativas de login"""
    class Meta:
        model = LoginAttempt
        fields = [
            'id', 'username', 'ip_address', 'user_agent', 'success', 'timestamp'
        ]
        read_only_fields = ['timestamp']


class UserBulkActionSerializer(serializers.Serializer):
    """Serializer para ações em massa em usuários"""
    user_ids = serializers.ListField(
        child=serializers.IntegerField(),
        min_length=1
    )
    action = serializers.ChoiceField(choices=[
        ('activate', 'Ativar'),
        ('deactivate', 'Desativar'),
        ('reset_password', 'Resetar Senha'),
        ('unlock', 'Desbloquear'),
        ('lock', 'Bloquear'),
        ('delete', 'Excluir'),
    ])
    duration = serializers.IntegerField(required=False, min_value=1, max_value=1440)  # 1 min a 24h


class RoleBulkActionSerializer(serializers.Serializer):
    """Serializer para ações em massa em papéis"""
    role_ids = serializers.ListField(
        child=serializers.IntegerField(),
        min_length=1
    )
    action = serializers.ChoiceField(choices=[
        ('activate', 'Ativar'),
        ('deactivate', 'Desativar'),
        ('delete', 'Excluir'),
    ])


class UserGroupBulkActionSerializer(serializers.Serializer):
    """Serializer para ações em massa em grupos"""
    group_ids = serializers.ListField(
        child=serializers.IntegerField(),
        min_length=1
    )
    action = serializers.ChoiceField(choices=[
        ('activate', 'Ativar'),
        ('deactivate', 'Desativar'),
        ('delete', 'Excluir'),
    ])


class UserSearchSerializer(serializers.Serializer):
    """Serializer para busca de usuários"""
    search = serializers.CharField(required=False, max_length=100)
    role = serializers.CharField(required=False, max_length=20)
    department = serializers.CharField(required=False, max_length=100)
    is_active = serializers.BooleanField(required=False)
    custom_role = serializers.IntegerField(required=False)
    group = serializers.IntegerField(required=False)
    page = serializers.IntegerField(required=False, min_value=1, default=1)
    page_size = serializers.IntegerField(required=False, min_value=1, max_value=100, default=20)


class DashboardStatsSerializer(serializers.Serializer):
    """Serializer para estatísticas do dashboard"""
    total_users = serializers.IntegerField()
    active_users = serializers.IntegerField()
    inactive_users = serializers.IntegerField()
    users_by_role = serializers.ListField()
    users_by_department = serializers.ListField()
    recent_activities = UserActivitySerializer(many=True)
    failed_logins_today = serializers.IntegerField()
