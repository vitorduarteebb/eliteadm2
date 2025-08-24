#!/usr/bin/env python
"""
Teste simples dos modelos
"""

import os
import django

# Configurar Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings_simple')
django.setup()

try:
    from users.models import User, Role, UserGroup
    print("✅ Modelos importados com sucesso!")
    
    # Testar criação de papel
    role, created = Role.objects.get_or_create(
        name='Teste',
        defaults={
            'description': 'Papel de teste',
            'access_level': 1
        }
    )
    print(f"✅ Papel criado: {role.name}")
    
    # Testar criação de grupo
    group, created = UserGroup.objects.get_or_create(
        name='Grupo Teste',
        defaults={
            'description': 'Grupo de teste'
        }
    )
    print(f"✅ Grupo criado: {group.name}")
    
    # Testar criação de usuário
    user, created = User.objects.get_or_create(
        username='teste',
        defaults={
            'email': 'teste@teste.com',
            'full_name': 'Usuário Teste',
            'role': 'student'
        }
    )
    if created:
        user.set_password('teste123')
        user.save()
    print(f"✅ Usuário criado: {user.username}")
    
    print("\n🎉 Todos os modelos estão funcionando!")
    
except Exception as e:
    print(f"❌ Erro: {e}")
    import traceback
    traceback.print_exc()
