// Script para BLOQUEAR COMPLETAMENTE arquivos Next.js
console.log('🚫 BLOQUEANDO COMPLETAMENTE ARQUIVOS NEXT.JS...');

// 1. Interceptar e bloquear requisições para arquivos Next.js
const originalFetch = window.fetch;
window.fetch = function(url, options) {
  if (typeof url === 'string' && url.includes('_next/')) {
    console.log('🚫 BLOQUEADO:', url);
    return Promise.reject(new Error('Arquivo Next.js bloqueado'));
  }
  return originalFetch(url, options);
};

// 2. Interceptar e bloquear XMLHttpRequest
const originalXHROpen = XMLHttpRequest.prototype.open;
XMLHttpRequest.prototype.open = function(method, url, ...args) {
  if (typeof url === 'string' && url.includes('_next/')) {
    console.log('🚫 XMLHttpRequest BLOQUEADO:', url);
    this.abort();
    return;
  }
  return originalXHROpen.call(this, method, url, ...args);
};

// 3. Bloquear criação de elementos script com Next.js
const originalCreateElement = document.createElement;
document.createElement = function(tagName) {
  const element = originalCreateElement.call(document, tagName);
  if (tagName.toLowerCase() === 'script') {
    const originalSetAttribute = element.setAttribute;
    element.setAttribute = function(name, value) {
      if (name === 'src' && value.includes('_next/')) {
        console.log('🚫 Script Next.js BLOQUEADO:', value);
        return;
      }
      return originalSetAttribute.call(this, name, value);
    };
  }
  return element;
};

// 4. Forçar limpeza de Service Workers
async function forceKillServiceWorkers() {
  try {
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      console.log('🔍 Service Workers encontrados:', registrations.length);
      
      for (let registration of registrations) {
        await registration.unregister();
        console.log('✅ Service Worker ELIMINADO:', registration);
      }
    }
  } catch (error) {
    console.error('❌ Erro ao eliminar Service Workers:', error);
  }
}

// 5. Limpeza agressiva de cache
async function forceClearCache() {
  try {
    if ('caches' in window) {
      const cacheNames = await caches.keys();
      for (let name of cacheNames) {
        await caches.delete(name);
        console.log('✅ Cache ELIMINADO:', name);
      }
    }
    
    localStorage.clear();
    sessionStorage.clear();
    console.log('✅ Storage ELIMINADO');
    
    // Limpar cookies
    document.cookie.split(";").forEach(function(c) { 
      document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/"); 
    });
    console.log('✅ Cookies ELIMINADOS');
    
  } catch (error) {
    console.error('❌ Erro ao limpar cache:', error);
  }
}

// 6. Executar limpeza imediatamente
forceKillServiceWorkers();
forceClearCache();

// 7. Monitorar e bloquear tentativas de carregar Next.js
const observer = new MutationObserver(function(mutations) {
  mutations.forEach(function(mutation) {
    mutation.addedNodes.forEach(function(node) {
      if (node.nodeType === 1 && node.tagName === 'SCRIPT') {
        if (node.src && node.src.includes('_next/')) {
          console.log('🚫 Script Next.js detectado e REMOVIDO:', node.src);
          node.remove();
        }
      }
    });
  });
});

observer.observe(document, {
  childList: true,
  subtree: true
});

console.log('🎯 BLOQUEIO COMPLETO DE NEXT.JS ATIVADO!');
console.log('🚫 Nenhum arquivo _next/ será carregado!');
