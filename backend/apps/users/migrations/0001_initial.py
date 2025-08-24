# Generated manually for initial user models

from django.db import migrations, models
import django.db.models.deletion
import django.utils.timezone


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        ('auth', '0012_alter_user_first_name_max_length'),
        ('contenttypes', '0002_remove_content_type_name'),
    ]

    operations = [
        migrations.CreateModel(
            name='Role',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('name', models.CharField(max_length=100, unique=True, verbose_name='Nome do Papel')),
                ('description', models.TextField(blank=True, verbose_name='Descrição')),
                ('can_manage_users', models.BooleanField(default=False, verbose_name='Pode Gerenciar Usuários')),
                ('can_manage_roles', models.BooleanField(default=False, verbose_name='Pode Gerenciar Papéis')),
                ('can_manage_courses', models.BooleanField(default=False, verbose_name='Pode Gerenciar Cursos')),
                ('can_view_reports', models.BooleanField(default=False, verbose_name='Pode Ver Relatórios')),
                ('can_manage_system', models.BooleanField(default=False, verbose_name='Pode Gerenciar Sistema')),
                ('access_level', models.IntegerField(default=1, verbose_name='Nível de Acesso')),
                ('is_active', models.BooleanField(default=True, verbose_name='Ativo')),
                ('is_default', models.BooleanField(default=False, verbose_name='Papel Padrão')),
                ('created_at', models.DateTimeField(auto_now_add=True, verbose_name='Criado em')),
                ('updated_at', models.DateTimeField(auto_now=True, verbose_name='Atualizado em')),
                ('permissions', models.ManyToManyField(blank=True, help_text='Permissões específicas do Django para este papel', to='auth.permission', verbose_name='Permissões')),
            ],
            options={
                'verbose_name': 'Papel',
                'verbose_name_plural': 'Papéis',
                'ordering': ['access_level', 'name'],
            },
        ),
        migrations.CreateModel(
            name='UserGroup',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('name', models.CharField(max_length=100, unique=True, verbose_name='Nome do Grupo')),
                ('description', models.TextField(blank=True, verbose_name='Descrição')),
                ('max_users', models.IntegerField(blank=True, null=True, verbose_name='Máximo de Usuários')),
                ('is_active', models.BooleanField(default=True, verbose_name='Ativo')),
                ('created_at', models.DateTimeField(auto_now_add=True, verbose_name='Criado em')),
                ('updated_at', models.DateTimeField(auto_now=True, verbose_name='Atualizado em')),
                ('parent_group', models.ForeignKey(blank=True, help_text='Grupo superior na hierarquia', null=True, on_delete=django.db.models.deletion.CASCADE, to='users.usergroup', verbose_name='Grupo Pai')),
            ],
            options={
                'verbose_name': 'Grupo de Usuários',
                'verbose_name_plural': 'Grupos de Usuários',
                'ordering': ['name'],
            },
        ),
        migrations.CreateModel(
            name='User',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('password', models.CharField(max_length=128, verbose_name='password')),
                ('last_login', models.DateTimeField(blank=True, null=True, verbose_name='last login')),
                ('is_superuser', models.BooleanField(default=False, help_text='Designates that this user has all permissions without explicitly assigning them.', verbose_name='superuser status')),
                ('username', models.CharField(max_length=150, unique=True, verbose_name='username')),
                ('first_name', models.CharField(blank=True, max_length=150, verbose_name='first name')),
                ('last_name', models.CharField(blank=True, max_length=150, verbose_name='last name')),
                ('email', models.EmailField(max_length=254, unique=True, verbose_name='Email')),
                ('full_name', models.CharField(max_length=255, verbose_name='Nome Completo')),
                ('phone', models.CharField(blank=True, max_length=20, verbose_name='Telefone')),
                ('role', models.CharField(choices=[('admin', 'Administrador'), ('manager', 'Gerente'), ('instructor', 'Instrutor'), ('student', 'Aluno'), ('supervisor', 'Supervisor'), ('coordinator', 'Coordenador')], default='student', max_length=20, verbose_name='Função')),
                ('department', models.CharField(blank=True, max_length=100, verbose_name='Departamento')),
                ('position', models.CharField(blank=True, max_length=100, verbose_name='Cargo')),
                ('avatar', models.ImageField(blank=True, null=True, upload_to='avatars/', verbose_name='Avatar')),
                ('theme_preference', models.CharField(default='auto', max_length=20, verbose_name='Tema')),
                ('is_verified', models.BooleanField(default=False, verbose_name='Email Verificado')),
                ('must_change_password', models.BooleanField(default=False, verbose_name='Deve Alterar Senha')),
                ('last_login_ip', models.GenericIPAddressField(blank=True, null=True, verbose_name='Último IP')),
                ('account_expires_at', models.DateTimeField(blank=True, null=True, verbose_name='Conta Expira em')),
                ('login_attempts', models.IntegerField(default=0, verbose_name='Tentativas de Login')),
                ('locked_until', models.DateTimeField(blank=True, null=True, verbose_name='Bloqueado até')),
                ('date_joined', models.DateTimeField(default=django.utils.timezone.now, verbose_name='date joined')),
                ('is_active', models.BooleanField(default=True, help_text='Designates whether this user should be treated as active. Unselect this instead of deleting accounts.', verbose_name='active')),
                ('is_staff', models.BooleanField(default=False, help_text='Designates whether the user can log into this admin site.', verbose_name='staff status')),
                ('groups', models.ManyToManyField(blank=True, help_text='The groups this user belongs to. A user will get all permissions granted to each of their groups.', related_name='user_set', related_query_name='user', to='auth.group', verbose_name='groups')),
                ('custom_role', models.ForeignKey(blank=True, help_text='Papel personalizado com permissões específicas', null=True, on_delete=django.db.models.deletion.SET_NULL, to='users.role', verbose_name='Papel Customizado')),
                ('user_groups', models.ManyToManyField(blank=True, related_name='users', to='users.usergroup', verbose_name='Grupos de Usuários')),
                ('user_permissions', models.ManyToManyField(blank=True, help_text='Specific permissions for this user.', related_name='user_set', related_query_name='user', to='auth.permission', verbose_name='user permissions')),
            ],
            options={
                'verbose_name': 'Usuário',
                'verbose_name_plural': 'Usuários',
                'ordering': ['-created_at'],
            },
        ),
        migrations.CreateModel(
            name='UserProfile',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('birth_date', models.DateField(blank=True, null=True, verbose_name='Data de Nascimento')),
                ('cpf', models.CharField(blank=True, max_length=14, verbose_name='CPF')),
                ('rg', models.CharField(blank=True, max_length=20, verbose_name='RG')),
                ('address', models.CharField(blank=True, max_length=255, verbose_name='Endereço')),
                ('city', models.CharField(blank=True, max_length=100, verbose_name='Cidade')),
                ('state', models.CharField(blank=True, max_length=2, verbose_name='Estado')),
                ('zip_code', models.CharField(blank=True, max_length=10, verbose_name='CEP')),
                ('license_category', models.CharField(blank=True, max_length=10, verbose_name='Categoria da CNH')),
                ('enrollment_date', models.DateTimeField(blank=True, null=True, verbose_name='Data de Matrícula')),
                ('email_notifications', models.BooleanField(default=True, verbose_name='Notificações por Email')),
                ('sms_notifications', models.BooleanField(default=False, verbose_name='Notificações por SMS')),
                ('push_notifications', models.BooleanField(default=True, verbose_name='Notificações Push')),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('user', models.OneToOneField(on_delete=django.db.models.deletion.CASCADE, related_name='profile', to='users.user', verbose_name='Usuário')),
            ],
            options={
                'verbose_name': 'Perfil do Usuário',
                'verbose_name_plural': 'Perfis dos Usuários',
            },
        ),
        migrations.CreateModel(
            name='LoginAttempt',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('username', models.CharField(max_length=150)),
                ('ip_address', models.GenericIPAddressField()),
                ('user_agent', models.TextField(blank=True)),
                ('success', models.BooleanField(default=False)),
                ('timestamp', models.DateTimeField(auto_now_add=True)),
            ],
            options={
                'verbose_name': 'Tentativa de Login',
                'verbose_name_plural': 'Tentativas de Login',
                'ordering': ['-timestamp'],
            },
        ),
        migrations.CreateModel(
            name='UserActivity',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('activity_type', models.CharField(choices=[('login', 'Login'), ('logout', 'Logout'), ('create', 'Criação'), ('update', 'Atualização'), ('delete', 'Exclusão'), ('view', 'Visualização'), ('download', 'Download'), ('upload', 'Upload')], max_length=20, verbose_name='Tipo de Atividade')),
                ('description', models.TextField(verbose_name='Descrição')),
                ('ip_address', models.GenericIPAddressField(blank=True, null=True, verbose_name='Endereço IP')),
                ('user_agent', models.TextField(blank=True, verbose_name='User Agent')),
                ('object_type', models.CharField(blank=True, max_length=100, verbose_name='Tipo do Objeto')),
                ('object_id', models.IntegerField(blank=True, null=True, verbose_name='ID do Objeto')),
                ('object_repr', models.CharField(blank=True, max_length=255, verbose_name='Representação do Objeto')),
                ('created_at', models.DateTimeField(auto_now_add=True, verbose_name='Criado em')),
                ('user', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, to='users.user', verbose_name='Usuário')),
            ],
            options={
                'verbose_name': 'Atividade do Usuário',
                'verbose_name_plural': 'Atividades dos Usuários',
                'ordering': ['-created_at'],
            },
        ),
        migrations.AddField(
            model_name='user',
            name='created_at',
            field=models.DateTimeField(auto_now_add=True, verbose_name='Criado em'),
        ),
        migrations.AddField(
            model_name='user',
            name='updated_at',
            field=models.DateTimeField(auto_now=True, verbose_name='Atualizado em'),
        ),
    ]
