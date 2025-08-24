// Script para ELIMINAR COMPLETAMENTE todos os problemas
console.log('💀 ELIMINANDO COMPLETAMENTE TODOS OS PROBLEMAS...');

// 1. BLOQUEAR IMEDIATAMENTE qualquer tentativa de carregar arquivos incorretos
(function() {
  'use strict';
  
  // Interceptar fetch ANTES de qualquer coisa
  const originalFetch = window.fetch;
  window.fetch = function(url, options) {
    if (typeof url === 'string' && (url.includes('_next/') || url.includes('webpack.js') || url.includes('main-app.js') || url.includes('layout.js') || url.includes('page.js'))) {
      console.log('💀 FETCH BLOQUEADO:', url);
      return Promise.reject(new Error('Arquivo bloqueado'));
    }
    return originalFetch(url, options);
  };
  
  // Interceptar XMLHttpRequest ANTES de qualquer coisa
  const originalXHROpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function(method, url, ...args) {
    if (typeof url === 'string' && (url.includes('_next/') || url.includes('webpack.js') || url.includes('main-app.js') || url.includes('layout.js') || url.includes('page.js'))) {
      console.log('💀 XMLHttpRequest BLOQUEADO:', url);
      this.abort();
      return;
    }
    return originalXHROpen.call(this, method, url, ...args);
  };
  
  // Bloquear criação de elementos script incorretos
  const originalCreateElement = document.createElement;
  document.createElement = function(tagName) {
    const element = originalCreateElement.call(document, tagName);
    if (tagName.toLowerCase() === 'script') {
      const originalSetAttribute = element.setAttribute;
      element.setAttribute = function(name, value) {
        if (name === 'src' && (value.includes('_next/') || value.includes('webpack.js') || value.includes('main-app.js') || value.includes('layout.js') || value.includes('page.js'))) {
          console.log('💀 Script incorreto BLOQUEADO:', value);
          return;
        }
        return originalSetAttribute.call(this, name, value);
      };
    }
    return element;
  };
})();

// 2. FORÇAR ELIMINAÇÃO de Service Workers
async function forceKillAllServiceWorkers() {
  try {
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      console.log('🔍 Service Workers encontrados:', registrations.length);
      
      for (let registration of registrations) {
        await registration.unregister();
        console.log('💀 Service Worker ELIMINADO:', registration);
      }
    }
  } catch (error) {
    console.error('❌ Erro ao eliminar Service Workers:', error);
  }
}

// 3. FORÇAR LIMPEZA COMPLETA de cache
async function forceKillAllCache() {
  try {
    // Cache API
    if ('caches' in window) {
      const cacheNames = await caches.keys();
      for (let name of cacheNames) {
        await caches.delete(name);
        console.log('💀 Cache ELIMINADO:', name);
      }
    }
    
    // Storage
    localStorage.clear();
    sessionStorage.clear();
    console.log('💀 Storage ELIMINADO');
    
    // Cookies
    document.cookie.split(";").forEach(function(c) { 
      document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/"); 
    });
    console.log('💀 Cookies ELIMINADOS');
    
    // IndexedDB
    if ('indexedDB' in window) {
      const databases = await indexedDB.databases();
      for (let db of databases) {
        indexedDB.deleteDatabase(db.name);
        console.log('💀 IndexedDB ELIMINADO:', db.name);
      }
    }
    
  } catch (error) {
    console.error('❌ Erro ao limpar cache:', error);
  }
}

// 4. REMOVER elementos incorretos já carregados
function removeIncorrectElements() {
  // Remover scripts incorretos
  const scripts = document.querySelectorAll('script[src*="_next/"], script[src*="webpack.js"], script[src*="main-app.js"], script[src*="layout.js"], script[src*="page.js"]');
  scripts.forEach(script => {
    console.log('💀 Script incorreto REMOVIDO:', script.src);
    script.remove();
  });
  
  // Remover links incorretos
  const links = document.querySelectorAll('link[href*="_next/"], link[href*="webpack.js"], link[href*="main-app.js"], link[href*="layout.js"], link[href*="page.js"]');
  links.forEach(link => {
    console.log('💀 Link incorreto REMOVIDO:', link.href);
    link.remove();
  });
}

// 5. MONITORAR e BLOQUEAR continuamente
const observer = new MutationObserver(function(mutations) {
  mutations.forEach(function(mutation) {
    mutation.addedNodes.forEach(function(node) {
      if (node.nodeType === 1) {
        if (node.tagName === 'SCRIPT' && node.src) {
          if (node.src.includes('_next/') || node.src.includes('webpack.js') || node.src.includes('main-app.js') || node.src.includes('layout.js') || node.src.includes('page.js')) {
            console.log('💀 Script incorreto detectado e REMOVIDO:', node.src);
            node.remove();
          }
        }
        if (node.tagName === 'LINK' && node.href) {
          if (node.href.includes('_next/') || node.href.includes('webpack.js') || node.href.includes('main-app.js') || node.href.includes('layout.js') || node.href.includes('page.js')) {
            console.log('💀 Link incorreto detectado e REMOVIDO:', node.href);
            node.remove();
          }
        }
      }
    });
  });
});

// 6. EXECUTAR TUDO IMEDIATAMENTE
console.log('💀 INICIANDO ELIMINAÇÃO COMPLETA...');

// Executar limpeza
forceKillAllServiceWorkers();
forceKillAllCache();

// Remover elementos incorretos
removeIncorrectElements();

// Ativar monitoramento
observer.observe(document, {
  childList: true,
  subtree: true
});

// 7. FINALIZAR SEM RECARREGAR
setTimeout(() => {
  console.log('💀 ELIMINAÇÃO COMPLETA FINALIZADA!');
  console.log('✅ PortalAuto deve carregar normalmente agora!');
  
  // Esconder tela de loading após 3 segundos
  setTimeout(() => {
    const loading = document.getElementById('loading');
    if (loading) {
      loading.style.display = 'none';
      console.log('💀 Tela de loading removida!');
    }
  }, 3000);
  
}, 1000);

console.log('💀 ELIMINAÇÃO COMPLETA ATIVADA!');
console.log('🚫 Nenhum arquivo incorreto será carregado!');
console.log('✅ Aguardando carregamento normal do React...');
