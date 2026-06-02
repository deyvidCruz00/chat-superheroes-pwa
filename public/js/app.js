var url = window.location.href;
var swLocation = './sw.js';

var swReg;
window.enviarNotificacion = enviarNotificacion;

if ( navigator.serviceWorker ) {


    if ( url.includes('localhost') ) {
        swLocation = './sw.js';
    }


    window.addEventListener('load', function() {

        navigator.serviceWorker.register( swLocation ).then( function(reg){

            swReg = reg;
            swReg.pushManager.getSubscription().then( verificaSuscripcion );

        });

    });

}





// Referencias de jQuery

var titulo      = $('#titulo');
var nuevoBtn    = $('#nuevo-btn');
var salirBtn    = $('#salir-btn');
var cancelarBtn = $('#cancel-btn');
var postBtn     = $('#post-btn');
var photoBtn    = $('#photo-btn');
var avatarSel   = $('#seleccion');
var timeline    = $('#timeline');

var modal       = $('#modal');
var modalAvatar = $('#modal-avatar');
var cameraPreview = $('#camera-preview');
var avatarBtns  = $('.seleccion-avatar');
var txtMensaje  = $('#txtMensaje');

var btnActivadas    = $('.btn-noti-activadas');
var btnDesactivadas = $('.btn-noti-desactivadas');
var installBanner   = $('#install-banner');
var installBtn      = $('#install-btn');

// El usuario, contiene el ID del hÃ©roe seleccionado
var usuario;
var cameraStream = null;




// ===== Codigo de la aplicación

function crearMensajeHTML(mensaje, personaje) {

    var content =`
    <li class="animated fadeIn fast">
        <div class="avatar">
            <img src="img/avatars/${ personaje }.jpg" width="60" height="60" loading="lazy" alt="${ personaje }">
        </div>
        <div class="bubble-container">
            <div class="bubble">
                <h3>@${ personaje }</h3>
                <br/>
                ${ mensaje }
            </div>
            
            <div class="arrow"></div>
        </div>
    </li>
    `;

    timeline.prepend(content);
    cancelarBtn.click();

}

function stopCameraPreview() {
    if (!cameraStream) return;

    cameraStream.getTracks().forEach(function(track) {
        track.stop();
    });

    cameraStream = null;
    cameraPreview.addClass('oculto');
    cameraPreview.get(0).srcObject = null;
}


// Install prompt banner
var deferredInstallPrompt = null;

if (installBtn.length) {
    window.addEventListener('beforeinstallprompt', function(e) {
        e.preventDefault();
        deferredInstallPrompt = e;
        installBanner.removeClass('oculto');
    });

    window.addEventListener('appinstalled', function() {
        deferredInstallPrompt = null;
        installBanner.addClass('oculto');
    });

    installBtn.on('click', async function() {
        if (!deferredInstallPrompt) return;

        deferredInstallPrompt.prompt();

        try {
            await deferredInstallPrompt.userChoice;
        } catch (err) {
            console.log('Install prompt error:', err);
        }

        deferredInstallPrompt = null;
        installBanner.addClass('oculto');
    });
}



// Globals
function logIn( ingreso ) {

    if ( ingreso ) {
        nuevoBtn.removeClass('oculto');
        salirBtn.removeClass('oculto');
        timeline.removeClass('oculto');
        avatarSel.addClass('oculto');
        modalAvatar.attr('src', 'img/avatars/' + usuario + '.jpg');
    } else {
        nuevoBtn.addClass('oculto');
        salirBtn.addClass('oculto');
        timeline.addClass('oculto');
        avatarSel.removeClass('oculto');

        titulo.text('Seleccione Personaje');
    
    }

}


// Seleccion de personaje
avatarBtns.on('click', function() {

    usuario = $(this).data('user');

    titulo.text('@' + usuario);

    logIn(true);

});

// Boton de salir
salirBtn.on('click', function() {

    logIn(false);

});

// Boton de nuevo mensaje
nuevoBtn.on('click', function() {

    modal.removeClass('oculto');
    modal.animate({ 
        marginTop: '-=1000px',
        opacity: 1
    }, 200 );

});


// Boton de cancelar mensaje
cancelarBtn.on('click', function() {
    if ( !modal.hasClass('oculto') ) {
        stopCameraPreview();
        modal.animate({ 
            marginTop: '+=1000px',
            opacity: 0
         }, 200, function() {
             modal.addClass('oculto');
             txtMensaje.val('');
         });
    }
});

// Boton de enviar mensaje
postBtn.on('click', function() {

    var mensaje = txtMensaje.val();
    recordRumEvent('message_submit_started', {
        user: usuario,
        messageLength: mensaje.length
    });

    if ( mensaje.length === 0 ) {
        recordRumEvent('message_submit_empty', { user: usuario });
        cancelarBtn.click();
        return;
    }

    var data = {
        mensaje: mensaje,
        user: usuario
    };


    fetch('api', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify( data )
    })
    .then( res => res.json() )
    .then( res => {
        console.log( 'app.js', res );
        recordRumEvent('message_submit_saved', {
            user: usuario,
            ok: Boolean(res.ok)
        });
    })
    .catch( err => {
        console.log( 'app.js error:', err );
        recordRumEvent('message_submit_error', {
            user: usuario,
            error: err.message
        });
    });



    crearMensajeHTML( mensaje, usuario );
    recordRumEvent('message_rendered', {
        user: usuario,
        timelineItems: timeline.children().length
    });

});

photoBtn.on('click', async function() {
    recordRumEvent('camera_activation_started', { user: usuario });

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        recordRumEvent('camera_activation_unsupported', { user: usuario });
        console.log('La camara no esta disponible en este navegador');
        return;
    }

    try {
        stopCameraPreview();
        cameraStream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: 'environment',
                width: { ideal: 640 },
                height: { ideal: 480 }
            },
            audio: false
        });

        cameraPreview.removeClass('oculto');
        cameraPreview.get(0).srcObject = cameraStream;

        recordRumEvent('camera_activation_ready', {
            user: usuario,
            tracks: cameraStream.getVideoTracks().length
        });
    } catch (err) {
        console.log('Error activando camara:', err);
        recordRumEvent('camera_activation_error', {
            user: usuario,
            error: err.message
        });
    }
});



// Obtener mensajes del servidor
function getMensajes() {

    fetch('api')
        .then( res => res.json() )
        .then( posts => {

            console.log(posts);
            posts.forEach( post =>
                crearMensajeHTML( post.mensaje, post.user ));


        });


}

getMensajes();


// Web Vitals + IndexedDB (RUM)
var rumSessionId = Date.now() + '-' + Math.random().toString(36).slice(2);

function openRumDb() {
    return new Promise(function(resolve, reject) {
        if (!('indexedDB' in window)) {
            reject(new Error('IndexedDB no disponible'));
            return;
        }

        var request = indexedDB.open('pwa-rum-db', 1);

        request.onupgradeneeded = function(event) {
            var db = event.target.result;
            if (!db.objectStoreNames.contains('metrics')) {
                db.createObjectStore('metrics', { keyPath: 'entryId', autoIncrement: true });
            }
        };

        request.onsuccess = function() {
            resolve(request.result);
        };

        request.onerror = function() {
            reject(request.error);
        };
    });
}

function saveRumMetric(metric) {
    return openRumDb().then(function(db) {
        return new Promise(function(resolve, reject) {
            var tx = db.transaction('metrics', 'readwrite');
            var store = tx.objectStore('metrics');
            store.add(metric);

            tx.oncomplete = function() {
                db.close();
                resolve();
            };

            tx.onerror = function() {
                db.close();
                reject(tx.error);
            };
        });
    });
}

function buildMetricPayload(metric) {
    var navigationType = metric.navigationType || 'navigate';
    var attribution = metric.attribution || {};

    return {
        type: 'web-vital',
        name: metric.name,
        value: metric.value,
        delta: metric.delta,
        rating: metric.rating,
        id: metric.id,
        navigationType: navigationType,
        sessionId: rumSessionId,
        url: window.location.href,
        debugTarget: attribution.interactionTarget || attribution.largestShiftTarget || attribution.target || null,
        debugLoadState: attribution.loadState || null,
        dateTime: new Date().toISOString()
    };
}

function reportWebVital(metric) {
    var payload = buildMetricPayload(metric);
    console.log('[RUM web-vitals]', payload);

    saveRumMetric(payload).catch(function(err) {
        console.log('Error guardando web-vitals:', err);
    });
}

function recordRumEvent(name, details) {
    var payload = {
        type: 'interaction',
        name: name,
        details: details || {},
        sessionId: rumSessionId,
        url: window.location.href,
        dateTime: new Date().toISOString()
    };

    console.log('[RUM interaction]', payload);

    saveRumMetric(payload).catch(function(err) {
        console.log('Error guardando evento RUM:', err);
    });
}

function initWebVitals() {
    if (!window.webVitals) {
        console.log('web-vitals no disponible');
        return;
    }

    var reportOptions = {
        reportAllChanges: true
    };

    window.webVitals.onLCP(reportWebVital, reportOptions);
    window.webVitals.onINP(reportWebVital, reportOptions);
    window.webVitals.onCLS(reportWebVital, reportOptions);
}

if ('requestIdleCallback' in window) {
    requestIdleCallback(initWebVitals);
} else {
    setTimeout(initWebVitals, 0);
}



// Detectar cambios de conexión
function isOnline() {

    if ( navigator.onLine ) {
        // tenemos conexión
        // console.log('online');
        $.mdtoast('Online', {
            interaction: true,
            interactionTimeout: 1000,
            actionText: 'OK!'
        });


    } else{
        // No tenemos conexión
        $.mdtoast('Offline', {
            interaction: true,
            actionText: 'OK',
            type: 'warning'
        });
    }

}

window.addEventListener('online', isOnline );
window.addEventListener('offline', isOnline );

isOnline();


// Notificaciones
function verificaSuscripcion( activadas ) {

    if ( activadas ) {
        
        btnActivadas.removeClass('oculto');
        btnDesactivadas.addClass('oculto');

    } else {
        btnActivadas.addClass('oculto');
        btnDesactivadas.removeClass('oculto');
    }

}



async function enviarNotificacion() {

    if (!swReg) {
        console.log('No hay registro de Service Worker');
        return;
    }
     if (!('Notification' in window)) {
        console.log('Este navegador no soporta notificaciones');
        return;
    }

    if (Notification.permission !== 'granted') {
        console.log('No hay permiso para mostrar notificaciones');
        return;
    }
    try {
        console.log('Mostrando notificación de prueba...');
        await swReg.showNotification('Notificación de prueba', {
            body: 'Las notificaciones funcionan correctamente en Chrome',
            icon: 'img/icons/icon-192x192.png',
            badge: 'img/favicon.ico',
            data: {
                url: '/index.html'
            },
            requireInteraction: true
        });
    } catch (err) {
        console.log('Error mostrando notificación de prueba:', err);
    }

}

async function solicitarPermisoNotificaciones() {
  if (!('Notification' in window)) {
    console.log('Este navegador no soporta notificaciones');
    return false;
  }

  if (Notification.permission === 'granted') {
    console.log('El permiso para las notificaciones se ha concedido!');
    return true;
  }

  if (Notification.permission === 'denied') {
    console.log('El usuario bloqueó las notificaciones');
    return false;
  }

  const permiso = await Notification.requestPermission();
  return permiso === 'granted';
}



// Get Key
function getPublicKey() {

    // fetch('api/key')
    //     .then( res => res.text())
    //     .then( console.log );

    return fetch('api/key')
        .then( res => res.arrayBuffer())
        // returnar arreglo, pero como un Uint8array
        .then( key => new Uint8Array(key) );


}

// getPublicKey().then( console.log );
/* btnDesactivadas.on( 'click', function() {

    if ( !swReg ) return console.log('No hay registro de SW');

    getPublicKey().then( function( key ) {

        swReg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: key
        })
        .then( res => res.toJSON() )
        .then( suscripcion => {

            // console.log(suscripcion);
            fetch('api/subscribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify( suscripcion )
            })
            .then( verificaSuscripcion )
            .catch( cancelarSuscripcion );


        });


    });


});
 */

btnDesactivadas.on('click', async function() {

    try {
        if (!swReg) {
            console.log('No hay registro de SW');
            return;
        }

        const permitido = await solicitarPermisoNotificaciones();

        if (!permitido) {
            console.log('El usuario no concedió permisos');
            return;
        }

        const key = await getPublicKey();

        const subscription = await swReg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: key
        });

        await fetch('api/subscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(subscription)
        });

        verificaSuscripcion(subscription);

    } catch (err) {
        console.error('Error al activar notificaciones push:', err);
    }

});


function cancelarSuscripcion() {

    swReg.pushManager.getSubscription().then( subs => {

        subs.unsubscribe().then( () =>  verificaSuscripcion(false) );

    });


}

btnActivadas.on( 'click', function() {

    cancelarSuscripcion();


});
