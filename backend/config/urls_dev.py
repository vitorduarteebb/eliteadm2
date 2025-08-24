"""
🚀 URLs Principais - PortalAuto Modern (Desenvolvimento)
Sistema responsivo e performático para autoescolas
"""

from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    # Admin Django
    path('admin/', admin.site.urls),
    
    # API Apps (simplificado para desenvolvimento)
    path('api/users/', include('apps.users.urls')),
    path('api/training/', include('apps.training.urls')),
    path('api/gamification/', include('apps.gamification.urls')),
    path('api/content/', include('apps.content.urls')),
    path('api/analytics/', include('apps.analytics.urls')),
]

# Servir arquivos estáticos e media em desenvolvimento
if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
