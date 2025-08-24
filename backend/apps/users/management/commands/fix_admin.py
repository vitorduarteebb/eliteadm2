from django.core.management.base import BaseCommand
from apps.users.models import User, Role

class Command(BaseCommand):
    help = 'Corrige o usuário admin para ter todas as permissões necessárias'

    def handle(self, *args, **options):
        self.stdout.write("🔧 Corrigindo usuário admin...")
        self.stdout.write("=" * 50)
        
        # 1. Verificar se o usuário admin existe
        try:
            admin_user = User.objects.get(username='admin')
            self.stdout.write(f"✅ Usuário admin encontrado: {admin_user.username}")
            self.stdout.write(f"   Role atual: {admin_user.role}")
            self.stdout.write(f"   is_staff: {admin_user.is_staff}")
            self.stdout.write(f"   is_superuser: {admin_user.is_superuser}")
            self.stdout.write(f"   Custom Role: {admin_user.custom_role.name if admin_user.custom_role else 'Nenhum'}")
        except User.DoesNotExist:
            self.stdout.write("❌ Usuário admin não encontrado!")
            return
        
        # 2. Verificar se existe o papel de Administrador
        try:
            admin_role = Role.objects.get(name='Administrador')
            self.stdout.write(f"✅ Papel Administrador encontrado: {admin_role.name}")
            self.stdout.write(f"   Nível de acesso: {admin_role.access_level}")
        except Role.DoesNotExist:
            self.stdout.write("❌ Papel Administrador não encontrado! Criando...")
            admin_role = Role.objects.create(
                name='Administrador',
                description='Administrador com acesso total ao sistema',
                access_level=10,
                can_manage_users=True,
                can_manage_roles=True,
                can_manage_courses=True,
                can_view_reports=True,
                can_manage_system=True,
                is_active=True,
                is_default=False
            )
            self.stdout.write(f"✅ Papel Administrador criado: {admin_role.name}")
        
        # 3. Atribuir papel de admin ao usuário
        admin_user.custom_role = admin_role
        admin_user.role = 'admin'  # Mudar de 'student' para 'admin'
        admin_user.is_staff = True
        admin_user.is_superuser = True
        admin_user.save()
        
        self.stdout.write(f"✅ Usuário {admin_user.username} agora é administrador!")
        self.stdout.write(f"   Role: {admin_user.role}")
        self.stdout.write(f"   is_staff: {admin_user.is_staff}")
        self.stdout.write(f"   is_superuser: {admin_user.is_superuser}")
        self.stdout.write(f"   custom_role: {admin_user.custom_role.name if admin_user.custom_role else 'Nenhum'}")
        
        # 4. Verificar permissões do papel
        self.stdout.write("\n🔍 Verificando permissões do papel Administrador...")
        self.stdout.write(f"   can_manage_users: {admin_role.can_manage_users}")
        self.stdout.write(f"   can_manage_roles: {admin_role.can_manage_roles}")
        self.stdout.write(f"   can_manage_courses: {admin_role.can_manage_courses}")
        self.stdout.write(f"   can_view_reports: {admin_role.can_view_reports}")
        self.stdout.write(f"   can_manage_system: {admin_role.can_manage_system}")
        
        self.stdout.write("\n" + "=" * 50)
        self.stdout.write("✅ Usuário admin corrigido!")
        self.stdout.write("🔑 Agora você pode fazer login com admin/admin123")
        self.stdout.write("👑 E terá acesso completo para:")
        self.stdout.write("   - Criar e gerenciar trilhas de treinamento")
        self.stdout.write("   - Gerenciar usuários e papéis")
        self.stdout.write("   - Acessar todas as funcionalidades do sistema")
