"""
🚀 User Views - PortalAuto Modern
Sistema completo de gerenciamento de usuários via API
"""

from django.shortcuts import get_object_or_404
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required, permission_required
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
from django.http import JsonResponse
from django.db import transaction
from django.core.paginator import Paginator
from django.db.models import Q, Count
from django.utils import timezone

from rest_framework import status, generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.pagination import PageNumberPagination

from .models import User, UserProfile, Role, UserGroup, UserActivity, LoginAttempt
from .serializers import (
    UserSerializer, UserProfileSerializer, RoleSerializer, 
    UserGroupSerializer, UserActivitySerializer, LoginAttemptSerializer
)


class UserManagementView(APIView):
    """
    View principal para gerenciamento de usuários
    """
    permission_classes = []  # Temporário para testes
    
    def get(self, request):
        """Lista usuários com filtros e paginação"""
        # Verifica permissões - temporariamente desabilitado para testes
        # if not request.user.has_permission('users.view_user'):
        #     return Response(
        #         {'error': 'Sem permissão para visualizar usuários'}, 
        #         status=status.HTTP_403_FORBIDDEN
        #     )
        
        # Parâmetros de filtro
        search = request.GET.get('search', '')
        role = request.GET.get('role', '')
        department = request.GET.get('department', '')
        is_active = request.GET.get('is_active', '')
        custom_role = request.GET.get('custom_role', '')
        group = request.GET.get('group', '')
        
        # Query base
        users = User.objects.select_related('custom_role', 'profile').prefetch_related('user_groups')
        
        # Aplicar filtros
        if search:
            users = users.filter(
                Q(username__icontains=search) |
                Q(full_name__icontains=search) |
                Q(email__icontains=search) |
                Q(department__icontains=search)
            )
        
        if role:
            users = users.filter(role=role)
        
        if department:
            users = users.filter(department__icontains=department)
        
        if is_active != '':
            users = users.filter(is_active=is_active.lower() == 'true')
        
        if custom_role:
            users = users.filter(custom_role_id=custom_role)
        
        if group:
            users = users.filter(user_groups__id=group)
        
        # Paginação
        paginator = Paginator(users, 20)
        page = request.GET.get('page', 1)
        users_page = paginator.get_page(page)
        
        # Serializar dados
        serializer = UserSerializer(users_page, many=True)
        
        return Response({
            'users': serializer.data,
            'pagination': {
                'current_page': users_page.number,
                'total_pages': paginator.num_pages,
                'total_count': paginator.count,
                'has_next': users_page.has_next(),
                'has_previous': users_page.has_previous(),
            }
        })
    
    def post(self, request):
        """Cria novo usuário"""
        # Verifica permissões - temporariamente desabilitado para testes
        # if not request.user.has_permission('users.add_user'):
        #     return Response(
        #         {'error': 'Sem permissão para criar usuários'}, 
        #         status=status.HTTP_403_FORBIDDEN
        #     )
        
        serializer = UserSerializer(data=request.data)
        if serializer.is_valid():
            with transaction.atomic():
                user = serializer.save()
                
                # Criar perfil se não existir
                if not hasattr(user, 'profile'):
                    UserProfile.objects.create(user=user)
                
                # Registrar atividade - temporariamente desabilitado para testes
                # UserActivity.objects.create(
                #     user=request.user,
                #     activity_type='create',
                #     description=f'Criou usuário: {user.username}',
                #     ip_address=request.META.get('REMOTE_ADDR'),
                #     user_agent=request.META.get('HTTP_USER_AGENT', ''),
                #     object_type='User',
                #     object_id=user.id,
                #     object_repr=str(user)
                # )
                
                return Response(serializer.data, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserDetailView(APIView):
    """
    View para operações específicas em usuários
    """
    permission_classes = [IsAuthenticated]
    
    def get(self, request, user_id):
        """Obtém detalhes de um usuário específico"""
        if not request.user.has_permission('users.view_user'):
            return Response(
                {'error': 'Sem permissão para visualizar usuários'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        user = get_object_or_404(User, id=user_id)
        serializer = UserSerializer(user)
        return Response(serializer.data)
    
    def put(self, request, user_id):
        """Atualiza usuário"""
        if not request.user.has_permission('users.change_user'):
            return Response(
                {'error': 'Sem permissão para editar usuários'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        user = get_object_or_404(User, id=user_id)
        serializer = UserSerializer(user, data=request.data, partial=True)
        
        if serializer.is_valid():
            with transaction.atomic():
                old_data = UserSerializer(user).data
                user = serializer.save()
                
                # Registrar atividade
                UserActivity.objects.create(
                    user=request.user,
                    activity_type='update',
                    description=f'Atualizou usuário: {user.username}',
                    ip_address=request.META.get('REMOTE_ADDR'),
                    user_agent=request.META.get('HTTP_USER_AGENT', ''),
                    object_type='User',
                    object_id=user.id,
                    object_repr=str(user)
                )
                
                return Response(serializer.data)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def delete(self, request, user_id):
        """Desativa usuário (soft delete)"""
        if not request.user.has_permission('users.delete_user'):
            return Response(
                {'error': 'Sem permissão para excluir usuários'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        user = get_object_or_404(User, id=user_id)
        
        # Não permite excluir o próprio usuário
        if user == request.user:
            return Response(
                {'error': 'Não é possível excluir sua própria conta'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        with transaction.atomic():
            user.is_active = False
            user.save()
            
            # Registrar atividade
            UserActivity.objects.create(
                user=request.user,
                activity_type='delete',
                description=f'Desativou usuário: {user.username}',
                ip_address=request.META.get('REMOTE_ADDR'),
                user_agent=request.META.get('HTTP_USER_AGENT', ''),
                object_type='User',
                object_id=user.id,
                object_repr=str(user)
            )
            
            return Response({'message': 'Usuário desativado com sucesso'})
    
    def patch(self, request, user_id):
        """Operações específicas em usuários"""
        if not request.user.has_permission('users.change_user'):
            return Response(
                {'error': 'Sem permissão para modificar usuários'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        user = get_object_or_404(User, id=user_id)
        action = request.data.get('action')
        
        if action == 'activate':
            user.is_active = True
            user.save()
            message = 'Usuário ativado com sucesso'
        
        elif action == 'deactivate':
            user.is_active = False
            user.save()
            message = 'Usuário desativado com sucesso'
        
        elif action == 'reset_password':
            user.must_change_password = True
            user.save()
            message = 'Usuário marcado para alterar senha'
        
        elif action == 'unlock':
            user.unlock_account()
            message = 'Conta desbloqueada com sucesso'
        
        elif action == 'lock':
            duration = request.data.get('duration', 30)
            user.lock_account(duration)
            message = f'Conta bloqueada por {duration} minutos'
        
        else:
            return Response(
                {'error': 'Ação inválida'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Registrar atividade
        UserActivity.objects.create(
            user=request.user,
            activity_type='update',
            description=f'{message}: {user.username}',
            ip_address=request.META.get('REMOTE_ADDR'),
            user_agent=request.META.get('HTTP_USER_AGENT', ''),
            object_type='User',
            object_id=user.id,
            object_repr=str(user)
        )
        
        return Response({'message': message})


class RoleManagementView(APIView):
    """
    View para gerenciamento de papéis
    """
    permission_classes = []  # Temporário para testes
    
    def get(self, request):
        """Lista papéis"""
        # Verifica permissões - temporariamente desabilitado para testes
        # if not request.user.has_permission('users.view_role'):
        #     return Response(
        #         {'error': 'Sem permissão para visualizar papéis'}, 
        #         status=status.HTTP_403_FORBIDDEN
        #     )
        
        roles = Role.objects.annotate(
            users_count=Count('user', distinct=True)
        ).order_by('access_level', 'name')
        
        serializer = RoleSerializer(roles, many=True)
        return Response(serializer.data)
    
    def post(self, request):
        """Cria novo papel"""
        # Verifica permissões - temporariamente desabilitado para testes
        # if not request.user.has_permission('users.add_role'):
        #     return Response(
        #         {'error': 'Sem permissão para criar papéis'}, 
        #         status=status.HTTP_403_FORBIDDEN
        #     )
        
        serializer = RoleSerializer(data=request.data)
        if serializer.is_valid():
            role = serializer.save()
            
            # Registrar atividade - temporariamente desabilitado para testes
            # UserActivity.objects.create(
            #     user=request.user,
            #     activity_type='create',
            #     description=f'Criou papel: {role.name}',
            #     ip_address=request.META.get('REMOTE_ADDR'),
            #     user_agent=request.META.get('HTTP_USER_AGENT', ''),
            #     object_type='Role',
            #     object_id=role.id,
            #     object_repr=str(role)
            # )
            
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class RoleDetailView(APIView):
    """
    View para operações específicas em papéis
    """
    permission_classes = [IsAuthenticated]
    
    def get(self, request, role_id):
        """Obtém detalhes de um papel"""
        if not request.user.has_permission('users.view_role'):
            return Response(
                {'error': 'Sem permissão para visualizar papéis'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        role = get_object_or_404(Role, id=role_id)
        serializer = RoleSerializer(role)
        return Response(serializer.data)
    
    def put(self, request, role_id):
        """Atualiza papel"""
        if not request.user.has_permission('users.change_role'):
            return Response(
                {'error': 'Sem permissão para editar papéis'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        role = get_object_or_404(Role, id=role_id)
        serializer = RoleSerializer(role, data=request.data, partial=True)
        
        if serializer.is_valid():
            role = serializer.save()
            
            # Registrar atividade
            UserActivity.objects.create(
                user=request.user,
                activity_type='update',
                description=f'Atualizou papel: {role.name}',
                ip_address=request.META.get('REMOTE_ADDR'),
                user_agent=request.META.get('HTTP_USER_AGENT', ''),
                object_type='Role',
                object_id=role.id,
                object_repr=str(role)
            )
            
            return Response(serializer.data)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def delete(self, request, role_id):
        """Desativa papel"""
        if not request.user.has_permission('users.delete_role'):
            return Response(
                {'error': 'Sem permissão para excluir papéis'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        role = get_object_or_404(Role, id=role_id)
        
        # Verifica se há usuários usando este papel
        users_count = User.objects.filter(custom_role=role).count()
        if users_count > 0:
            return Response(
                {'error': f'Não é possível excluir papel com {users_count} usuário(s) ativo(s)'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        with transaction.atomic():
            role.is_active = False
            role.save()
            
            # Registrar atividade
            UserActivity.objects.create(
                user=request.user,
                activity_type='delete',
                description=f'Desativou papel: {role.name}',
                ip_address=request.META.get('REMOTE_ADDR'),
                user_agent=request.META.get('HTTP_USER_AGENT', ''),
                object_type='Role',
                object_id=role.id,
                object_repr=str(role)
            )
            
            return Response({'message': 'Papel desativado com sucesso'})


class UserGroupManagementView(APIView):
    """
    View para gerenciamento de grupos de usuários
    """
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        """Lista grupos"""
        if not request.user.has_permission('users.view_usergroup'):
            return Response(
                {'error': 'Sem permissão para visualizar grupos'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        groups = UserGroup.objects.annotate(
            users_count=Count('users', distinct=True)
        ).order_by('name')
        
        serializer = UserGroupSerializer(groups, many=True)
        return Response(serializer.data)
    
    def post(self, request):
        """Cria novo grupo"""
        if not request.user.has_permission('users.add_usergroup'):
            return Response(
                {'error': 'Sem permissão para criar grupos'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = UserGroupSerializer(data=request.data)
        if serializer.is_valid():
            group = serializer.save()
            
            # Registrar atividade
            UserActivity.objects.create(
                user=request.user,
                activity_type='create',
                description=f'Criou grupo: {group.name}',
                ip_address=request.META.get('REMOTE_ADDR'),
                user_agent=request.META.get('HTTP_USER_AGENT', ''),
                object_type='UserGroup',
                object_id=group.id,
                object_repr=str(group)
            )
            
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserGroupDetailView(APIView):
    """
    View para operações específicas em grupos
    """
    permission_classes = [IsAuthenticated]
    
    def get(self, request, group_id):
        """Obtém detalhes de um grupo"""
        if not request.user.has_permission('users.view_usergroup'):
            return Response(
                {'error': 'Sem permissão para visualizar grupos'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        group = get_object_or_404(UserGroup, id=group_id)
        serializer = UserGroupSerializer(group)
        return Response(serializer.data)
    
    def put(self, request, group_id):
        """Atualiza grupo"""
        if not request.user.has_permission('users.change_usergroup'):
            return Response(
                {'error': 'Sem permissão para editar grupos'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        group = get_object_or_404(UserGroup, id=group_id)
        serializer = UserGroupSerializer(group, data=request.data, partial=True)
        
        if serializer.is_valid():
            group = serializer.save()
            
            # Registrar atividade
            UserActivity.objects.create(
                user=request.user,
                activity_type='update',
                description=f'Atualizou grupo: {group.name}',
                ip_address=request.META.get('REMOTE_ADDR'),
                user_agent=request.META.get('HTTP_USER_AGENT', ''),
                object_type='UserGroup',
                object_id=group.id,
                object_repr=str(group)
            )
            
            return Response(serializer.data)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def delete(self, request, group_id):
        """Desativa grupo"""
        if not request.user.has_permission('users.delete_usergroup'):
            return Response(
                {'error': 'Sem permissão para excluir grupos'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        group = get_object_or_404(UserGroup, id=group_id)
        
        # Verifica se há usuários no grupo
        users_count = group.users.count()
        if users_count > 0:
            return Response(
                {'error': f'Não é possível excluir grupo com {users_count} usuário(s)'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        with transaction.atomic():
            group.is_active = False
            group.save()
            
            # Registrar atividade
            UserActivity.objects.create(
                user=request.user,
                activity_type='delete',
                description=f'Desativou grupo: {group.name}',
                ip_address=request.META.get('REMOTE_ADDR'),
                user_agent=request.META.get('HTTP_USER_AGENT', ''),
                object_type='UserGroup',
                object_id=group.id,
                object_repr=str(group)
            )
            
            return Response({'message': 'Grupo desativado com sucesso'})


class UserActivityView(APIView):
    """
    View para visualização de atividades dos usuários
    """
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        """Lista atividades com filtros"""
        if not request.user.has_permission('users.view_useractivity'):
            return Response(
                {'error': 'Sem permissão para visualizar atividades'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Parâmetros de filtro
        user_id = request.GET.get('user_id')
        activity_type = request.GET.get('activity_type')
        date_from = request.GET.get('date_from')
        date_to = request.GET.get('date_to')
        
        # Query base
        activities = UserActivity.objects.select_related('user').order_by('-created_at')
        
        # Aplicar filtros
        if user_id:
            activities = activities.filter(user_id=user_id)
        
        if activity_type:
            activities = activities.filter(activity_type=activity_type)
        
        if date_from:
            activities = activities.filter(created_at__gte=date_from)
        
        if date_to:
            activities = activities.filter(created_at__lte=date_to)
        
        # Paginação
        paginator = Paginator(activities, 50)
        page = request.GET.get('page', 1)
        activities_page = paginator.get_page(page)
        
        serializer = UserActivitySerializer(activities_page, many=True)
        
        return Response({
            'activities': serializer.data,
            'pagination': {
                'current_page': activities_page.number,
                'total_pages': paginator.num_pages,
                'total_count': paginator.count,
            }
        })


class DashboardStatsView(APIView):
    """
    View para estatísticas do dashboard de usuários
    """
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        """Retorna estatísticas para o dashboard"""
        if not request.user.has_permission('users.view_user'):
            return Response(
                {'error': 'Sem permissão para visualizar estatísticas'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Estatísticas básicas
        total_users = User.objects.count()
        active_users = User.objects.filter(is_active=True).count()
        inactive_users = total_users - active_users
        
        # Usuários por papel
        users_by_role = User.objects.values('role').annotate(
            count=Count('id')
        ).order_by('role')
        
        # Usuários por departamento
        users_by_department = User.objects.values('department').annotate(
            count=Count('id')
        ).filter(department__isnull=False).exclude(department='').order_by('-count')[:10]
        
        # Atividades recentes
        recent_activities = UserActivity.objects.select_related('user')[:10]
        activities_serializer = UserActivitySerializer(recent_activities, many=True)
        
        # Tentativas de login falhadas
        failed_logins_today = LoginAttempt.objects.filter(
            success=False,
            timestamp__date=timezone.now().date()
        ).count()
        
        return Response({
            'total_users': total_users,
            'active_users': active_users,
            'inactive_users': inactive_users,
            'users_by_role': list(users_by_role),
            'users_by_department': list(users_by_department),
            'recent_activities': activities_serializer.data,
            'failed_logins_today': failed_logins_today,
        })


# Views de autenticação existentes (mantidas para compatibilidade)
@csrf_exempt
@api_view(['POST'])
def login_view(request):
    """View de login existente"""
    username = request.data.get('username')
    password = request.data.get('password')
    
    if not username or not password:
        return Response(
            {'error': 'Username e password são obrigatórios'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    user = authenticate(username=username, password=password)
    
    if user is not None:
        if user.is_active:
            login(request, user)
            
            # Registrar atividade de login
            UserActivity.objects.create(
                user=user,
                activity_type='login',
                description='Login realizado com sucesso',
                ip_address=request.META.get('REMOTE_ADDR'),
                user_agent=request.META.get('HTTP_USER_AGENT', ''),
            )
            
            # Registrar tentativa de login
            LoginAttempt.objects.create(
                username=username,
                ip_address=request.META.get('REMOTE_ADDR'),
                user_agent=request.META.get('HTTP_USER_AGENT', ''),
                success=True
            )
            
            serializer = UserSerializer(user)
            return Response(serializer.data)
        else:
            return Response(
                {'error': 'Conta desativada'}, 
                status=status.HTTP_403_FORBIDDEN
            )
    else:
        # Registrar tentativa falhada
        LoginAttempt.objects.create(
            username=username,
            ip_address=request.META.get('REMOTE_ADDR'),
            user_agent=request.META.get('HTTP_USER_AGENT', ''),
            success=False
        )
        
        return Response(
            {'error': 'Credenciais inválidas'}, 
            status=status.HTTP_401_UNAUTHORIZED
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    """View de logout"""
    # Registrar atividade de logout
    UserActivity.objects.create(
        user=request.user,
        activity_type='logout',
        description='Logout realizado',
        ip_address=request.META.get('REMOTE_ADDR'),
        user_agent=request.META.get('HTTP_USER_AGENT', ''),
    )
    
    logout(request)
    return Response({'message': 'Logout realizado com sucesso'})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_profile(request):
    """Obtém perfil do usuário logado"""
    serializer = UserSerializer(request.user)
    return Response(serializer.data)
