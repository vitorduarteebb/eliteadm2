"""
🚀 Database Configuration - PortalAuto Modern
"""

import os
from decouple import config

# Configurações do banco de dados
DATABASE_CONFIG = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': config('DB_NAME', default='portalauto'),
        'USER': config('DB_USER', default='portalauto'),
        'PASSWORD': config('DB_PASSWORD', default='Blade1411@20'),
        'HOST': config('DB_HOST', default='localhost'),
        'PORT': config('DB_PORT', default='5432'),
        'OPTIONS': {
            'charset': 'utf8mb4',
        },
    }
}

# Configurações de conexão
DB_CONNECTION_OPTIONS = {
    'CONN_MAX_AGE': 60,  # 1 minuto
    'OPTIONS': {
        'init_command': "SET sql_mode='STRICT_TRANS_TABLES'",
    },
}

# Configurações de pool de conexões (se usar)
DB_POOL_OPTIONS = {
    'POOL_SIZE': 20,
    'MAX_OVERFLOW': 30,
    'RECYCLE': 3600,
}
