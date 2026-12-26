// Cache the game on first launch, and let new versions install in the background.
// The launcher has an explicit Update button. Never reload a match automatically.
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{}));
