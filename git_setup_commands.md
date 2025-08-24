# 🚀 PortalAuto - Configuração Git Segura

## ⚠️ **IMPORTANTE: NUNCA commite o arquivo .env!**

---

## 🔐 **PASSO 1: Preparar o ambiente**

```bash
# 1. Renomear o template para .env
mv env_template.txt .env

# 2. Editar o .env com suas chaves reais
nano .env
```

---

## 🗂️ **PASSO 2: Configurar Git**

```bash
# 1. Inicializar repositório
git init

# 2. Configurar usuário (substitua pelos seus dados)
git config user.name "Seu Nome"
git config user.email "seu.email@exemplo.com"

# 3. Adicionar arquivos (o .gitignore já protege o .env)
git add .

# 4. Primeiro commit
git commit -m "🚀 PortalAuto - Sistema completo inicializado"
```

---

## 📤 **PASSO 3: Conectar ao GitHub**

```bash
# 1. Criar repositório no GitHub (não inicialize com README)

# 2. Conectar repositório local ao remoto
git remote add origin git@github.com:SEU_USUARIO/portalauto.git

# 3. Enviar para GitHub
git branch -M main
git push -u origin main
```

---

## 🔒 **PASSO 4: Verificar segurança**

```bash
# 1. Verificar se .env está sendo ignorado
git status

# 2. Verificar arquivos que serão enviados
git ls-files

# 3. Se .env aparecer, remova do cache
git rm --cached .env
git commit -m "🔒 Removido .env do repositório"
```

---

## 🚨 **PASSO 5: Se já expôs chaves por engano**

```bash
# 1. Gerar novas chaves na plataforma (OpenAI, Google, etc.)

# 2. Atualizar .env com novas chaves

# 3. Limpar histórico do Git (OPCIONAL mas RECOMENDADO)
git filter-branch --force --index-filter \
"git rm --cached --ignore-unmatch .env" \
--prune-empty --tag-name-filter cat -- --all

# 4. Forçar push (CUIDADO: isso reescreve o histórico)
git push origin main --force
```

---

## ✅ **VERIFICAÇÃO FINAL**

```bash
# 1. Verificar se .env está no .gitignore
cat .gitignore | grep .env

# 2. Verificar se não há chaves expostas
git log --all --full-history -- .env

# 3. Verificar arquivos que serão enviados
git ls-files | grep -E "(key|secret|password|token)"
```

---

## 🌐 **URLs do seu sistema:**

- **Home:** https://eliteadm.com/
- **Login:** https://eliteadm.com/login/
- **Ayumi:** https://eliteadm.com/ayumi/
- **Admin:** https://eliteadm.com/admin/

---

## 🎯 **PRÓXIMOS PASSOS:**

1. ✅ **Configure o .env com suas chaves reais**
2. ✅ **Execute os comandos Git**
3. ✅ **Suba para GitHub**
4. ✅ **Me avise para reconfigurar o VPS!**

---

## 🚀 **RESULTADO:**

- ✅ **Sistema seguro** no GitHub
- ✅ **Chaves protegidas** no .env
- ✅ **Pronto para deploy** no VPS
- ✅ **PortalAuto funcionando** perfeitamente!
