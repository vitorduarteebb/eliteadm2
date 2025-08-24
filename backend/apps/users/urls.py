"""
🚀 User URLs - PortalAuto Modern
Rotas para gerenciamento de usuários e controle de acesso
"""

from django.urls import path
from . import views

app_name = 'users'

urlpatterns = [
    # Autenticação básica
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),
    path('profile/', views.user_profile, name='profile'),
    
    # Gerenciamento de usuários
    path('users/', views.UserManagementView.as_view(), name='user_list'),
    path('users/<int:user_id>/', views.UserDetailView.as_view(), name='user_detail'),
    
    # Gerenciamento de papéis
    path('roles/', views.RoleManagementView.as_view(), name='role_list'),
    path('roles/<int:role_id>/', views.RoleDetailView.as_view(), name='role_detail'),
    
    # Gerenciamento de grupos
    path('groups/', views.UserGroupManagementView.as_view(), name='group_list'),
    path('groups/<int:group_id>/', views.UserGroupDetailView.as_view(), name='group_detail'),
    
    # Atividades e auditoria
    path('activities/', views.UserActivityView.as_view(), name='activity_list'),
    
    # Dashboard e estatísticas
    path('dashboard/stats/', views.DashboardStatsView.as_view(), name='dashboard_stats'),
]
