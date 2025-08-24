// Script AGGRESSIVO para forçar limpeza do Service Worker
console.log('🚨 FORÇANDO LIMPEZA COMPLETA DO SERVICE WORKER...');

// Função para forçar desinstalação
async function forceUnregisterSW() {
  try {
    // 1. Desregistrar todos os Service Workers
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      console.log('🔍 Service Workers encontrados:', registrations.length);
      
      for (let registration of registrations) {
        await registration.unregister();
        console.log('✅ Service Worker FORÇADAMENTE desregistrado');
      }
    }
    
    // 2. Limpar cache de forma agressiva
    if ('caches' in window) {
      const cacheNames = await caches.keys();
      console.log('🔍 Caches encontrados:', cacheNames.length);
      
      for (let name of cacheNames) {
        await caches.delete(name);
        console.log('✅ Cache FORÇADAMENTE limpo:', name);
      }
    }
    
    // 3. Limpar storage de forma agressiva
    localStorage.clear();
    sessionStorage.clear();
    console.log('✅ Storage FORÇADAMENTE limpo');
    
    // 4. Forçar limpeza de IndexedDB
    if ('indexedDB' in window) {
      const databases = await indexedDB.databases();
      for (let db of databases) {
        indexedDB.deleteDatabase(db.name);
        console.log('✅ IndexedDB FORÇADAMENTE limpo:', db.name);
      }
    }
    
    // 5. Limpar cookies
    document.cookie.split(";").forEach(function(c) { 
      document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/"); 
    });
    console.log('✅ Cookies FORÇADAMENTE limpos');
    
    console.log('🎯 LIMPEZA COMPLETA REALIZADA!');
    
    // 6. Forçar recarregamento
    setTimeout(() => {
      console.log('🔄 FORÇANDO RECARREGAMENTO...');
      window.location.href = window.location.href;
    }, 500);
    
  } catch (error) {
    console.error('❌ Erro durante limpeza:', error);
    // Mesmo com erro, força recarregamento
    setTimeout(() => {
      window.location.href = window.location.href;
    }, 1000);
  }
}

// Executar limpeza imediatamente
forceUnregisterSW();

// Backup: também executar quando DOM estiver pronto
document.addEventListener('DOMContentLoaded', forceUnregisterSW);

// Backup: também executar quando página carregar
window.addEventListener('load', forceUnregisterSW);
