// Script para desregistrar Service Worker e limpar cache
console.log('🔧 Limpando Service Worker e cache...');

// Desregistrar todos os Service Workers
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then(function(registrations) {
    for(let registration of registrations) {
      registration.unregister();
      console.log('✅ Service Worker desregistrado:', registration);
    }
  });
}

// Limpar cache
if ('caches' in window) {
  caches.keys().then(function(names) {
    for (let name of names) {
      caches.delete(name);
      console.log('✅ Cache limpo:', name);
    }
  });
}

// Limpar localStorage e sessionStorage
localStorage.clear();
sessionStorage.clear();
console.log('✅ Storage limpo');

// Recarregar página após limpeza
setTimeout(() => {
  console.log('🔄 Recarregando página...');
  window.location.reload();
}, 1000);
