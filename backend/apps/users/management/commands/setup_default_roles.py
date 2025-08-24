"""
🚀 Comando para configurar papéis padrão do sistema
Cria papéis básicos com permissões apropriadas
"""

from django.core.management.base import BaseCommand
from django.contrib.auth.models import Permission, ContentType
from django.contrib.contenttypes.models import ContentType
from apps.users.models import Role, User
from apps.training.models import Course, Lesson


class Command(BaseCommand):
    help = 'Configura papéis padrão do sistema com permissões apropriadas'
    
    def handle(self, *args, **options):
        self.stdout.write('🚀 Configurando papéis padrão do sistema...')
        
        # Obter content types para permissões
        user_ct = ContentType.objects.get_for_model(User)
        role_ct = ContentType.objects.get_for_model(Role)
        course_ct = ContentType.objects.get_for_model(Course)
        lesson_ct = ContentType.objects.get_for_model(Lesson)
        
        # Papel: Administrador (Nível 10)
        admin_role, created = Role.objects.get_or_create(
            name='Administrador',
            defaults={
                'description': 'Acesso total ao sistema',
                'access_level': 10,
                'can_manage_users': True,
                'can_manage_roles': True,
                'can_manage_courses': True,
                'can_view_reports': True,
                'can_manage_system': True,
                'is_default': False,
                'is_active': True
            }
        )
        
        if created:
            self.stdout.write(f'✅ Papel "Administrador" criado')
        else:
            self.stdout.write(f'ℹ️  Papel "Administrador" já existe')
        
        # Papel: Gerente (Nível 8)
        manager_role, created = Role.objects.get_or_create(
            name='Gerente',
            defaults={
                'description': 'Gerencia usuários e cursos',
                'access_level': 8,
                'can_manage_users': True,
                'can_manage_roles': False,
                'can_manage_courses': True,
                'can_view_reports': True,
                'can_manage_system': False,
                'is_default': False,
                'is_active': True
            }
        )
        
        if created:
            self.stdout.write(f'✅ Papel "Gerente" criado')
        else:
            self.stdout.write(f'ℹ️  Papel "Gerente" já existe')
        
        # Papel: Instrutor (Nível 6)
        instructor_role, created = Role.objects.get_or_create(
            name='Instrutor',
            defaults={
                'description': 'Cria e gerencia conteúdo de cursos',
                'access_level': 6,
                'can_manage_users': False,
                'can_manage_roles': False,
                'can_manage_courses': True,
                'can_view_reports': True,
                'can_manage_system': False,
                'is_default': False,
                'is_active': True
            }
        )
        
        if created:
            self.stdout.write(f'✅ Papel "Instrutor" criado')
        else:
            self.stdout.write(f'ℹ️  Papel "Instrutor" já existe')
        
        # Papel: Supervisor (Nível 5)
        supervisor_role, created = Role.objects.get_or_create(
            name='Supervisor',
            defaults={
                'description': 'Supervisiona alunos e instrutores',
                'access_level': 5,
                'can_manage_users': False,
                'can_manage_roles': False,
                'can_manage_courses': False,
                'can_view_reports': True,
                'can_manage_system': False,
                'is_default': False,
                'is_active': True
            }
        )
        
        if created:
            self.stdout.write(f'✅ Papel "Supervisor" criado')
        else:
            self.stdout.write(f'ℹ️  Papel "Supervisor" já existe')
        
        # Papel: Coordenador (Nível 4)
        coordinator_role, created = Role.objects.get_or_create(
            name='Coordenador',
            defaults={
                'description': 'Coordena atividades de treinamento',
                'access_level': 4,
                'can_manage_users': False,
                'can_manage_roles': False,
                'can_manage_courses': False,
                'can_view_reports': True,
                'can_manage_system': False,
                'is_default': False,
                'is_active': True
            }
        )
        
        if created:
            self.stdout.write(f'✅ Papel "Coordenador" criado')
        else:
            self.stdout.write(f'ℹ️  Papel "Coordenador" já existe')
        
        # Papel: Aluno (Nível 1)
        student_role, created = Role.objects.get_or_create(
            name='Aluno',
            defaults={
                'description': 'Acesso aos cursos e treinamentos',
                'access_level': 1,
                'can_manage_users': False,
                'can_manage_roles': False,
                'can_manage_courses': False,
                'can_view_reports': False,
                'can_manage_system': False,
                'is_default': True,
                'is_active': True
            }
        )
        
        if created:
            self.stdout.write(f'✅ Papel "Aluno" criado')
        else:
            self.stdout.write(f'ℹ️  Papel "Aluno" já existe')
        
        # Atribuir permissões específicas aos papéis
        self.stdout.write('\n🔐 Configurando permissões específicas...')
        
        # Permissões para Administrador
        admin_permissions = Permission.objects.filter(
            content_type__in=[user_ct, role_ct, course_ct, lesson_ct]
        )
        admin_role.permissions.set(admin_permissions)
        self.stdout.write(f'✅ {admin_permissions.count()} permissões atribuídas ao Administrador')
        
        # Permissões para Gerente
        manager_permissions = Permission.objects.filter(
            content_type__in=[user_ct, course_ct, lesson_ct],
            codename__in=['view_user', 'change_user', 'add_user', 'view_course', 'change_course', 'add_course', 'view_lesson', 'change_lesson', 'add_lesson']
        )
        manager_role.permissions.set(manager_permissions)
        self.stdout.write(f'✅ {manager_permissions.count()} permissões atribuídas ao Gerente')
        
        # Permissões para Instrutor
        instructor_permissions = Permission.objects.filter(
            content_type__in=[course_ct, lesson_ct],
            codename__in=['view_course', 'change_course', 'add_course', 'view_lesson', 'change_lesson', 'add_lesson']
        )
        instructor_role.permissions.set(instructor_permissions)
        self.stdout.write(f'✅ {instructor_permissions.count()} permissões atribuídas ao Instrutor')
        
        # Permissões para Supervisor
        supervisor_permissions = Permission.objects.filter(
            content_type__in=[user_ct, course_ct],
            codename__in=['view_user', 'view_course', 'view_lesson']
        )
        supervisor_role.permissions.set(supervisor_permissions)
        self.stdout.write(f'✅ {supervisor_permissions.count()} permissões atribuídas ao Supervisor')
        
        # Permissões para Coordenador
        coordinator_permissions = Permission.objects.filter(
            content_type__in=[course_ct],
            codename__in=['view_course', 'view_lesson']
        )
        coordinator_role.permissions.set(coordinator_permissions)
        self.stdout.write(f'✅ {coordinator_permissions.count()} permissões atribuídas ao Coordenador')
        
        # Permissões para Aluno
        student_permissions = Permission.objects.filter(
            content_type__in=[course_ct, lesson_ct],
            codename__in=['view_course', 'view_lesson']
        )
        student_role.permissions.set(student_permissions)
        self.stdout.write(f'✅ {student_permissions.count()} permissões atribuídas ao Aluno')
        
        self.stdout.write('\n🎉 Configuração de papéis concluída com sucesso!')
        self.stdout.write('\n📊 Resumo dos papéis criados:')
        
        roles = Role.objects.all().order_by('access_level')
        for role in roles:
            self.stdout.write(f'  • {role.name} (Nível {role.access_level}) - {role.permissions.count()} permissões')
        
        self.stdout.write('\n💡 Dica: Use o admin do Django para personalizar permissões específicas dos papéis.')
