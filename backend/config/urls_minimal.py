"""
🚀 URLs Mínimas - PortalAuto Modern (Teste)
Sistema básico para verificar funcionamento
"""

from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse

def api_test(request):
    """API de teste simples"""
    return JsonResponse({
        'message': '🚀 PortalAuto API funcionando!',
        'status': 'success',
        'frontend': 'http://localhost:3000'
    })

urlpatterns = [
    # Admin Django
    path('admin/', admin.site.urls),
    
    # API de teste
    path('api/test/', api_test, name='api-test'),
    
    # API Apps
    path('api/users/', include('users.urls')),
    path('api/training/', include('training.urls')),
]

# Servir arquivos estáticos e media em desenvolvimento
if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
