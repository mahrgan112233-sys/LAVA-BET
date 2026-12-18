/* LAVABET offline shell */
var CACHE = 'lavabet-v4';
var SHELL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-180.png'];

self.addEventListener('install', function(e){
  e.waitUntil(
    caches.open(CACHE).then(function(c){
      return Promise.all(SHELL.map(function(u){
        return c.add(new Request(u, {cache:'reload'})).catch(function(){});
      }));
    }).then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k!==CACHE; }).map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(e){
  var req = e.request;
  if(req.method !== 'GET') return;
  var url = new URL(req.url);
  if(url.origin !== self.location.origin) return;   /* live data (ESPN) always goes to the network */
  e.respondWith(
    caches.open(CACHE).then(function(cache){
      return cache.match(req, {ignoreSearch:true}).then(function(hit){
        if(hit) return hit;
        return fetch(req).then(function(res){
          if(res && res.ok && res.type === 'basic') cache.put(req, res.clone());
          return res;
        }).catch(function(){
          if(req.mode === 'navigate') return cache.match('./index.html');
          throw new Error('offline');
        });
      });
    })
  );
});
