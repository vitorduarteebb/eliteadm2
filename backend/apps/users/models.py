"""
🚀 User Models - PortalAuto Modern
Sistema de usuários responsivo e funcional com RBAC completo
"""

from django.contrib.auth.models import AbstractUser, Permission
from django.db import models
from django.utils import timezone
from django.contrib.contenttypes.models import ContentType


class Role(models.Model):
    """
    Papel/Perfil de usuário com permissões específicas
    """
    name = models.CharField(max_length=100, unique=True, verbose_name='Nome do Papel')
    description = models.TextField(blank=True, verbose_name='Descrição')
    permissions = models.ManyToManyField(
        Permission,
        blank=True,
        verbose_name='Permissões',
        help_text='Permissões específicas deste papel'
    )
    
    # Configurações de acesso
    can_manage_users = models.BooleanField(default=False, verbose_name='Pode Gerenciar Usuários')
    can_manage_roles = models.BooleanField(default=False, verbose_name='Pode Gerenciar Papéis')
    can_manage_courses = models.BooleanField(default=False, verbose_name='Pode Gerenciar Cursos')
    can_view_reports = models.BooleanField(default=False, verbose_name='Pode Ver Relatórios')
    can_manage_system = models.BooleanField(default=False, verbose_name='Pode Gerenciar Sistema')
    
    # Nível de acesso (1-10, onde 10 é admin total)
    access_level = models.IntegerField(default=1, verbose_name='Nível de Acesso')
    
    # Status
    is_active = models.BooleanField(default=True, verbose_name='Ativo')
    is_default = models.BooleanField(default=False, verbose_name='Papel Padrão')
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Criado em')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Atualizado em')
    
    class Meta:
        verbose_name = 'Papel'
        verbose_name_plural = 'Papéis'
        ordering = ['access_level', 'name']
    
    def __str__(self):
        return f"{self.name} (Nível {self.access_level})"
    
    def get_permissions_list(self):
        """Retorna lista de permissões como strings"""
        return [f"{perm.content_type.app_label}.{perm.codename}" for perm in self.permissions.all()]
    
    def has_permission(self, permission_string):
        """Verifica se o papel tem uma permissão específica"""
        app_label, codename = permission_string.split('.')
        return self.permissions.filter(
            content_type__app_label=app_label,
            codename=codename
        ).exists()


class UserGroup(models.Model):
    """
    Grupo de usuários para organização hierárquica
    """
    name = models.CharField(max_length=100, unique=True, verbose_name='Nome do Grupo')
    description = models.TextField(blank=True, verbose_name='Descrição')
    parent_group = models.ForeignKey(
        'self',
        on_delete=models.CASCADE,
        blank=True,
        null=True,
        verbose_name='Grupo Pai',
        help_text='Grupo superior na hierarquia'
    )
    
    # Configurações
    max_users = models.IntegerField(blank=True, null=True, verbose_name='Máximo de Usuários')
    is_active = models.BooleanField(default=True, verbose_name='Ativo')
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Criado em')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Atualizado em')
    
    class Meta:
        verbose_name = 'Grupo de Usuários'
        verbose_name_plural = 'Grupos de Usuários'
        ordering = ['name']
    
    def __str__(self):
        return self.name
    
    def get_all_users(self):
        """Retorna todos os usuários do grupo e subgrupos"""
        users = set(self.users.all())
        for child in self.usergroup_set.all():
            users.update(child.get_all_users())
        return users


class User(AbstractUser):
    """
    Modelo de usuário customizado com roles e funcionalidades estendidas
    """
    
    ROLE_CHOICES = [
        ('admin', 'Administrador'),
        ('manager', 'Gerente'),
        ('instructor', 'Instrutor'),
        ('student', 'Aluno'),
        ('supervisor', 'Supervisor'),
        ('coordinator', 'Coordenador'),
    ]
    
    # Campos básicos estendidos
    email = models.EmailField(unique=True, verbose_name='Email')
    full_name = models.CharField(max_length=255, verbose_name='Nome Completo')
    phone = models.CharField(max_length=20, blank=True, verbose_name='Telefone')
    
    # Role e departamento
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='student', verbose_name='Função')
    department = models.CharField(max_length=100, blank=True, verbose_name='Departamento')
    position = models.CharField(max_length=100, blank=True, verbose_name='Cargo')
    
    # Sistema RBAC
    custom_role = models.ForeignKey(
        Role,
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        verbose_name='Papel Customizado',
        help_text='Papel personalizado com permissões específicas'
    )
    user_groups = models.ManyToManyField(
        UserGroup,
        blank=True,
        verbose_name='Grupos de Usuários',
        related_name='users'
    )
    
    # Avatar e personalização
    avatar = models.ImageField(upload_to='avatars/', blank=True, null=True, verbose_name='Avatar')
    theme_preference = models.CharField(max_length=20, default='auto', verbose_name='Tema')
    
    # Status e segurança
    is_verified = models.BooleanField(default=False, verbose_name='Email Verificado')
    must_change_password = models.BooleanField(default=False, verbose_name='Deve Alterar Senha')
    last_login_ip = models.GenericIPAddressField(blank=True, null=True, verbose_name='Último IP')
    
    # Configurações de conta
    account_expires_at = models.DateTimeField(blank=True, null=True, verbose_name='Conta Expira em')
    login_attempts = models.IntegerField(default=0, verbose_name='Tentativas de Login')
    locked_until = models.DateTimeField(blank=True, null=True, verbose_name='Bloqueado até')
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Criado em')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Atualizado em')
    
    class Meta:
        verbose_name = 'Usuário'
        verbose_name_plural = 'Usuários'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.full_name} ({self.username})"
    
    @property
    def get_avatar_url(self):
        """Retorna URL do avatar ou avatar padrão"""
        if self.avatar:
            return self.avatar.url
        return f"https://ui-avatars.com/api/?name={self.full_name}&background=667eea&color=fff"
    
    @property
    def is_instructor(self):
        return self.role == 'instructor'
    
    @property
    def is_student(self):
        return self.role == 'student'
    
    @property
    def is_manager(self):
        return self.role in ['manager', 'admin']
    
    @property
    def effective_role(self):
        """Retorna o papel efetivo (customizado ou padrão)"""
        return self.custom_role if self.custom_role else self._get_default_role()
    
    def _get_default_role(self):
        """Retorna papel padrão baseado no role"""
        role_mapping = {
            'admin': Role.objects.filter(name='Administrador').first(),
            'manager': Role.objects.filter(name='Gerente').first(),
            'instructor': Role.objects.filter(name='Instrutor').first(),
            'student': Role.objects.filter(name='Aluno').first(),
        }
        return role_mapping.get(self.role)
    
    def has_permission(self, permission_string):
        """Verifica se o usuário tem uma permissão específica"""
        # Superusuários têm todas as permissões
        if self.is_superuser:
            return True
        
        # Verifica permissões do papel efetivo
        effective_role = self.effective_role
        if effective_role and effective_role.has_permission(permission_string):
            return True
        
        # Verifica permissões diretas do usuário
        app_label, codename = permission_string.split('.')
        return self.user_permissions.filter(
            content_type__app_label=app_label,
            codename=codename
        ).exists()
    
    def is_account_locked(self):
        """Verifica se a conta está bloqueada"""
        if self.locked_until and timezone.now() < self.locked_until:
            return True
        return False
    
    def lock_account(self, duration_minutes=30):
        """Bloqueia a conta por um período específico"""
        self.locked_until = timezone.now() + timezone.timedelta(minutes=duration_minutes)
        self.save()
    
    def unlock_account(self):
        """Desbloqueia a conta"""
        self.locked_until = None
        self.login_attempts = 0
        self.save()


class UserProfile(models.Model):
    """
    Perfil estendido do usuário com informações específicas
    """
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    
    # Informações pessoais
    birth_date = models.DateField(blank=True, null=True, verbose_name='Data de Nascimento')
    cpf = models.CharField(max_length=14, blank=True, verbose_name='CPF')
    rg = models.CharField(max_length=20, blank=True, verbose_name='RG')
    
    # Endereço
    address = models.CharField(max_length=255, blank=True, verbose_name='Endereço')
    city = models.CharField(max_length=100, blank=True, verbose_name='Cidade')
    state = models.CharField(max_length=2, blank=True, verbose_name='Estado')
    zip_code = models.CharField(max_length=10, blank=True, verbose_name='CEP')
    
    # Informações específicas para alunos
    license_category = models.CharField(max_length=10, blank=True, verbose_name='Categoria da CNH')
    enrollment_date = models.DateTimeField(blank=True, null=True, verbose_name='Data de Matrícula')
    
    # Configurações de notificação
    email_notifications = models.BooleanField(default=True, verbose_name='Notificações por Email')
    sms_notifications = models.BooleanField(default=False, verbose_name='Notificações por SMS')
    push_notifications = models.BooleanField(default=True, verbose_name='Notificações Push')
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Perfil do Usuário'
        verbose_name_plural = 'Perfis dos Usuários'
    
    def __str__(self):
        return f"Perfil de {self.user.full_name}"


class LoginAttempt(models.Model):
    """
    Registro de tentativas de login para segurança
    """
    username = models.CharField(max_length=150)
    ip_address = models.GenericIPAddressField()
    user_agent = models.TextField(blank=True)
    success = models.BooleanField(default=False)
    timestamp = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = 'Tentativa de Login'
        verbose_name_plural = 'Tentativas de Login'
        ordering = ['-timestamp']
    
    def __str__(self):
        status = "Sucesso" if self.success else "Falha"
        return f"{self.username} - {status} - {self.timestamp}"


class UserActivity(models.Model):
    """
    Registro de atividades dos usuários para auditoria
    """
    ACTIVITY_TYPES = [
        ('login', 'Login'),
        ('logout', 'Logout'),
        ('create', 'Criação'),
        ('update', 'Atualização'),
        ('delete', 'Exclusão'),
        ('view', 'Visualização'),
        ('download', 'Download'),
        ('upload', 'Upload'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, verbose_name='Usuário')
    activity_type = models.CharField(max_length=20, choices=ACTIVITY_TYPES, verbose_name='Tipo de Atividade')
    description = models.TextField(verbose_name='Descrição')
    ip_address = models.GenericIPAddressField(blank=True, null=True, verbose_name='Endereço IP')
    user_agent = models.TextField(blank=True, verbose_name='User Agent')
    
    # Dados da atividade
    object_type = models.CharField(max_length=100, blank=True, verbose_name='Tipo do Objeto')
    object_id = models.IntegerField(blank=True, null=True, verbose_name='ID do Objeto')
    object_repr = models.CharField(max_length=255, blank=True, verbose_name='Representação do Objeto')
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Criado em')
    
    class Meta:
        verbose_name = 'Atividade do Usuário'
        verbose_name_plural = 'Atividades dos Usuários'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.username} - {self.get_activity_type_display()} - {self.created_at}"


class AyumiInteraction(models.Model):
    """
    Modelo para rastrear interações com a Ayumi AI
    """
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        verbose_name='Usuário',
        related_name='ayumi_interactions'
    )
    
    # Dados da interação
    question = models.TextField(verbose_name='Pergunta do Usuário')
    response = models.TextField(verbose_name='Resposta da Ayumi')
    category = models.CharField(max_length=100, blank=True, verbose_name='Categoria')
    
    # Métricas de performance
    response_time = models.FloatField(verbose_name='Tempo de Resposta (segundos)')
    tokens_used = models.IntegerField(default=0, verbose_name='Tokens Utilizados')
    model_used = models.CharField(max_length=50, default='gpt-4o-mini', verbose_name='Modelo Utilizado')
    
    # Avaliação do usuário
    satisfaction_rating = models.IntegerField(
        choices=[(1, '1 - Muito Ruim'), (2, '2 - Ruim'), (3, '3 - Regular'), (4, '4 - Bom'), (5, '5 - Excelente')],
        null=True,
        blank=True,
        verbose_name='Avaliação de Satisfação'
    )
    
    # Status da requisição
    is_successful = models.BooleanField(default=True, verbose_name='Requisição Bem-sucedida')
    error_message = models.TextField(blank=True, verbose_name='Mensagem de Erro')
    
    # Metadados
    ip_address = models.GenericIPAddressField(blank=True, null=True, verbose_name='Endereço IP')
    user_agent = models.TextField(blank=True, verbose_name='User Agent')
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Criado em')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Atualizado em')
    
    class Meta:
        verbose_name = 'Interação Ayumi'
        verbose_name_plural = 'Interações Ayumi'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'created_at']),
            models.Index(fields=['category', 'created_at']),
            models.Index(fields=['is_successful', 'created_at']),
        ]
    
    def __str__(self):
        return f"{self.user.username} - {self.question[:50]}... ({self.created_at.strftime('%d/%m/%Y %H:%M')})"
    
    @property
    def is_high_satisfaction(self):
        """Retorna se a interação teve alta satisfação"""
        return self.satisfaction_rating and self.satisfaction_rating >= 4
    
    @property
    def is_low_satisfaction(self):
        """Retorna se a interação teve baixa satisfação"""
        return self.satisfaction_rating and self.satisfaction_rating <= 2
    
    @property
    def response_time_category(self):
        """Categoriza o tempo de resposta"""
        if self.response_time < 2:
            return 'excelente'
        elif self.response_time < 4:
            return 'bom'
        elif self.response_time < 6:
            return 'regular'
        else:
            return 'lento'


class AyumiAnalytics(models.Model):
    """
    Modelo para métricas agregadas da Ayumi
    """
    date = models.DateField(unique=True, verbose_name='Data')
    
    # Métricas diárias
    total_requests = models.IntegerField(default=0, verbose_name='Total de Requisições')
    successful_requests = models.IntegerField(default=0, verbose_name='Requisições Bem-sucedidas')
    failed_requests = models.IntegerField(default=0, verbose_name='Requisições Falharam')
    
    # Performance
    avg_response_time = models.FloatField(default=0, verbose_name='Tempo Médio de Resposta')
    total_tokens_used = models.IntegerField(default=0, verbose_name='Total de Tokens')
    
    # Satisfação
    total_satisfaction_ratings = models.IntegerField(default=0, verbose_name='Total de Avaliações')
    avg_satisfaction = models.FloatField(default=0, verbose_name='Satisfação Média')
    
    # Usuários
    unique_users = models.IntegerField(default=0, verbose_name='Usuários Únicos')
    
    # Categorias mais populares
    top_categories = models.JSONField(default=list, verbose_name='Categorias Mais Populares')
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Criado em')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Atualizado em')
    
    class Meta:
        verbose_name = 'Analytics Ayumi'
        verbose_name_plural = 'Analytics Ayumi'
        ordering = ['-date']
    
    def __str__(self):
        return f"Analytics {self.date.strftime('%d/%m/%Y')} - {self.total_requests} req."
    
    @property
    def success_rate(self):
        """Calcula a taxa de sucesso"""
        if self.total_requests == 0:
            return 0
        return (self.successful_requests / self.total_requests) * 100
    
    @property
    def failure_rate(self):
        """Calcula a taxa de falha"""
        if self.total_requests == 0:
            return 0
        return (self.failed_requests / self.total_requests) * 100
