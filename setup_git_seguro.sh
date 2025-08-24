#!/bin/bash

# 🚀 PortalAuto - Script de Configuração Git Segura
# ⚠️ EXECUTE ESTE SCRIPT APENAS UMA VEZ!

echo "🚀 PORTALAUTO - CONFIGURAÇÃO GIT SEGURA"
echo "========================================"

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Função para imprimir com cores
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# Verificar se já é um repositório Git
if [ -d ".git" ]; then
    print_warning "Repositório Git já existe!"
    read -p "Deseja continuar e reconfigurar? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        print_info "Operação cancelada."
        exit 1
    fi
    print_info "Removendo repositório Git existente..."
    rm -rf .git
fi

# PASSO 1: Preparar ambiente
echo ""
print_status "PASSO 1: Preparando ambiente..."

# Verificar se env_template.txt existe
if [ ! -f "env_template.txt" ]; then
    print_error "env_template.txt não encontrado!"
    exit 1
fi

# Renomear template para .env
if [ -f ".env" ]; then
    print_warning "Arquivo .env já existe. Fazendo backup..."
    mv .env .env.backup.$(date +%Y%m%d_%H%M%S)
fi

cp env_template.txt .env
print_status "Arquivo .env criado a partir do template"

# Editar .env
print_info "Abrindo .env para edição..."
print_warning "IMPORTANTE: Configure suas chaves reais neste arquivo!"
read -p "Pressione Enter para abrir o editor..."

# Tentar diferentes editores
if command -v nano &> /dev/null; then
    nano .env
elif command -v vim &> /dev/null; then
    vim .env
elif command -v vi &> /dev/null; then
    vi .env
else
    print_warning "Nenhum editor encontrado. Edite .env manualmente."
fi

# PASSO 2: Configurar Git
echo ""
print_status "PASSO 2: Configurando Git..."

# Inicializar repositório
git init
print_status "Repositório Git inicializado"

# Configurar usuário
echo ""
print_info "Configurando usuário Git..."
read -p "Digite seu nome: " git_name
read -p "Digite seu email: " git_email

git config user.name "$git_name"
git config user.email "$git_email"
print_status "Usuário Git configurado: $git_name <$git_email>"

# Verificar .gitignore
if [ ! -f ".gitignore" ]; then
    print_error ".gitignore não encontrado!"
    exit 1
fi

# Verificar se .env está no .gitignore
if grep -q "\.env" .gitignore; then
    print_status ".env está protegido no .gitignore"
else
    print_error ".env NÃO está no .gitignore!"
    exit 1
fi

# Adicionar arquivos
print_info "Adicionando arquivos ao Git..."
git add .

# Verificar se .env foi adicionado (não deveria)
if git ls-files | grep -q "\.env"; then
    print_error ".env foi adicionado ao Git! Removendo..."
    git rm --cached .env
    print_warning "Execute manualmente: git rm --cached .env"
fi

# Primeiro commit
echo ""
print_info "Fazendo primeiro commit..."
git commit -m "🚀 PortalAuto - Sistema completo inicializado"
print_status "Primeiro commit realizado"

# PASSO 3: Conectar ao GitHub
echo ""
print_status "PASSO 3: Conectar ao GitHub"

print_info "Crie um repositório no GitHub (NÃO inicialize com README)"
print_info "Depois execute os seguintes comandos:"
echo ""

# Gerar comandos personalizados
echo "git remote add origin git@github.com:SEU_USUARIO/portalauto.git"
echo "git branch -M main"
echo "git push -u origin main"
echo ""

# Verificar se SSH key está configurada
if [ -f ~/.ssh/id_rsa.pub ]; then
    print_status "SSH key encontrada"
    echo "Sua SSH key pública:"
    cat ~/.ssh/id_rsa.pub
    echo ""
    print_info "Adicione esta chave nas configurações SSH do GitHub"
else
    print_warning "SSH key não encontrada"
    print_info "Configure SSH no GitHub ou use HTTPS"
fi

# PASSO 4: Verificação final
echo ""
print_status "PASSO 4: Verificação de segurança"

# Verificar se .env está sendo ignorado
if git status --porcelain | grep -q "\.env"; then
    print_error ".env está sendo rastreado pelo Git!"
    print_warning "Execute: git rm --cached .env"
else
    print_status ".env está sendo ignorado corretamente"
fi

# Verificar arquivos sensíveis
echo ""
print_info "Verificando arquivos que serão enviados..."
git ls-files | grep -E "(key|secret|password|token)" || print_status "Nenhum arquivo sensível encontrado"

# Resumo final
echo ""
echo "🎉 CONFIGURAÇÃO GIT COMPLETA!"
echo "=============================="
print_status "Repositório inicializado"
print_status "Arquivo .env configurado e protegido"
print_status ".gitignore configurado"
print_status "Primeiro commit realizado"
echo ""
print_info "PRÓXIMOS PASSOS:"
echo "1. Configure o repositório remoto no GitHub"
echo "2. Execute: git push -u origin main"
echo "3. Me avise para reconfigurar o VPS!"
echo ""
print_warning "IMPORTANTE: NUNCA commite o arquivo .env!"
print_warning "Sempre verifique git status antes de commitar"
echo ""
print_status "PortalAuto pronto para GitHub! 🚀"
