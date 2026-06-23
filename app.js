/**
 * ==========================================================================
 * LA CONSTELACIÓN DE LÍA - CONFIGURACIÓN Y LÓGICA DE LA EXPERIENCIA
 * ==========================================================================
 * 
 * En este archivo puedes personalizar los textos, fechas y la canción de Spotify.
 * Los recuerdos están ordenados cronológicamente y al completarse forman un corazón.
 */

// 1. CONFIGURACIÓN DE LOS RECUERDOS (Edita esto para cambiar los mensajes)
const recuerdosConfig = [
    {
        id: 0,
        date: "El Comienzo",
        title: "La Primera Chispa",
        desc: "Desde el primer momento en que te vi, algo cambió dentro de mí, sentí algo que nunca antes había experimentado, de verdad, agradezco al destino por haber cruzado nuestros caminos.",
        // 1. Vértice inferior del corazón
        position: { x: 0, y: -3.3, z: 0.5 }
    },
    {
        id: 1,
        date: "Canción",
        title: "Espero te guste",
        desc: "Otra canción más para ti, perdón (o no). La verdad es que me fue súper difícil elegir solo una porque eres alguien que me hace sentir muchas cosas, pero esta me recordó a ti. Ojalá te guste.",
        youtubeMusicLink: "https://music.youtube.com/watch?v=rfkVARHoVCc&si=k25ymn7AR3T9lUk_",
        // 2. Lateral izquierdo bajo del corazón
        position: { x: -3.0, y: -0.5, z: -1.5 }
    },
    {
        id: 2,
        date: "Te quiero",
        title: "Aun que no lo creas",
        desc: "Entiendo que a veces te cueste creerme, pero no voy a dejar de decirte lo que pienso, eres una mujer increíble, te admiro y te quiero de verdad, gracias por dejarme compartir mi tiempo contigo, esos momentos son mis muy especiales para mi.",
        // 3. Lóbulo superior izquierdo del corazón
        position: { x: -1.8, y: 1.8, z: 1.0 }
    },
    {
        id: 3,
        date: "Todo",
        title: "Por y para ti",
        desc: "Me esforcé bastante en este detalle porque quería que fuera especial para ti. Aunque esto no se acerca ni un poco a todo lo que te mereces, me gustaría mucho algun dia poder darte todo lo que te haga feliz.",
        // 4. Centro superior (hendidura) del corazón
        position: { x: 0, y: 0.5, z: -1.0 }
    },
    {
        id: 4,
        date: "El Día a Día",
        title: "Los Pequeños Detalles",
        desc: "Se que a veces bromeo con que nos vamos a casar y aunque no sé qué nos depare el futuro, sí estoy seguro de algo, quiero amarte y entregarte mi corazón cada día, no sé dónde estaremos después, pero lo que sí sé es que hoy quiero disfrutar de cada momento que estoy a tu lado.",
        // 5. Lóbulo superior derecho del corazón
        position: { x: 1.8, y: 1.8, z: 1.5 }
    },
    {
        id: 5,
        date: "Nuestro Destino",
        title: "Por Siempre Lia",
        desc: "Llegamos al final de este viaje estelar, y al conectar cada estrella, se revela lo que siempre estuvo ahí, mi corazón, Gracias por alegrar mi corazón, Ojala Nuestra constelación pueda seguir sumando estrellas",
        // 6. Lateral derecho bajo del corazón
        position: { x: 3.0, y: -0.5, z: -0.5 }
    }
];

// ==========================================================================
// VARIABLES GLOBALES DEL SISTEMA 3D Y DE ESTADO
// ==========================================================================
let scene, camera, renderer;
let starField;
let interactiveStars = [];
let constellationLines = [];
let activeStarIndex = -1;
let unlockedCount = 0; // Cuántas estrellas ha clickeado el usuario

// Rotación del cielo y controles orbitales
let targetRotationX = 0;
let targetRotationY = 0;
let currentRotationX = 0;
let currentRotationY = 0;
let isDragging = false;
let previousMousePosition = { x: 0, y: 0 };
let autoRotateSpeed = 0.0005;
let isCameraFlying = false;

// Elementos del DOM
const introScreen = document.getElementById('intro-screen');
const startBtn = document.getElementById('start-btn');
const uiContainer = document.getElementById('ui-container');
const audioToggleBtn = document.getElementById('audio-toggle-btn');
const soundOnIcon = document.getElementById('sound-on-icon');
const soundOffIcon = document.getElementById('sound-off-icon');
const resetBtn = document.getElementById('reset-btn');
const progressBar = document.getElementById('progress-bar');
const progressText = document.getElementById('progress-text');
const memoryCardOverlay = document.getElementById('memory-card');
const closeCardBtn = document.getElementById('close-card-btn');
const nextStarBtn = document.getElementById('next-star-btn');
const finalCard = document.getElementById('final-card');
const finalCloseBtn = document.getElementById('final-close-btn');
const bgAudio = document.getElementById('bg-audio');

// ==========================================================================
// INICIALIZACIÓN
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    // Inicializar el motor 3D en segundo plano para que esté listo
    init3D();
    
    // Configurar eventos de la interfaz de usuario
    setupUIEvents();
    
    // Redimensionado de ventana
    window.addEventListener('resize', onWindowResize);
});

// Inicializar Escena, Cámara y Renderizador
function init3D() {
    const canvas = document.getElementById('star-canvas');
    
    // Escena
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x020208, 0.015);
    
    // Cámara
    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 0, 18); // Posición inicial alejada
    
    // Renderizador
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    
    // Crear el fondo estrellado y las estrellas interactivas
    createStarfield();
    createInteractiveStars();
    
    // Iniciar bucle de animación
    animate();
}

// ==========================================================================
// CREACIÓN DE ELEMENTOS 3D
// ==========================================================================

// Crea una textura circular suave para las estrellas (procedimental)
function createStarTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    
    const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.2, 'rgba(255, 240, 220, 0.8)');
    gradient.addColorStop(0.5, 'rgba(255, 117, 151, 0.2)');
    gradient.addColorStop(1, 'rgba(255, 117, 151, 0)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 32, 32);
    
    return new THREE.CanvasTexture(canvas);
}

// Fondo de partículas estelares (miles de estrellas flotantes)
function createStarfield() {
    const starCount = 1800;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    
    for (let i = 0; i < starCount; i++) {
        // Distribución en esfera gigante
        const u = Math.random();
        const v = Math.random();
        const theta = u * 2.0 * Math.PI;
        const phi = Math.acos(2.0 * v - 1.0);
        const r = 40 + Math.random() * 60; // Mantenerlas lejos del centro
        
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = r * Math.cos(phi);
        
        // Colores sutiles (blancos, dorados, rosados)
        const rand = Math.random();
        if (rand < 0.6) {
            colors[i * 3] = 0.95; colors[i * 3 + 1] = 0.95; colors[i * 3 + 2] = 1.0; // Blanco/Azul
        } else if (rand < 0.85) {
            colors[i * 3] = 1.0; colors[i * 3 + 1] = 0.9; colors[i * 3 + 2] = 0.75; // Dorado suave
        } else {
            colors[i * 3] = 1.0; colors[i * 3 + 1] = 0.75; colors[i * 3 + 2] = 0.85; // Rosa suave
        }
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    
    const texture = createStarTexture();
    const material = new THREE.PointsMaterial({
        size: 0.35,
        map: texture,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });
    
    starField = new THREE.Points(geometry, material);
    scene.add(starField);
}

// Crea las 5 estrellas principales que representan recuerdos
function createInteractiveStars() {
    const starTexture = createStarTexture();
    
    recuerdosConfig.forEach((data, index) => {
        const group = new THREE.Group();
        group.position.set(data.position.x, data.position.y, data.position.z);
        group.userData = { id: index, ...data };
        
        // 1. Núcleo brillante de la estrella
        const coreGeo = new THREE.SphereGeometry(0.18, 16, 16);
        const coreMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const core = new THREE.Mesh(coreGeo, coreMat);
        group.add(core);
        
        // 2. Halo de brillo (Sprite 2D de cara a la cámara)
        const spriteMat = new THREE.SpriteMaterial({
            map: starTexture,
            color: 0xffdca8, // Tinte cálido inicial
            transparent: true,
            opacity: 0.85,
            blending: THREE.AdditiveBlending
        });
        const sprite = new THREE.Sprite(spriteMat);
        sprite.scale.set(1.5, 1.5, 1);
        group.add(sprite);
        
        // Guardamos referencias para animar el pulso
        group.userData.sprite = sprite;
        group.userData.core = core;
        group.userData.pulseTime = Math.random() * 10;
        
        // 3. Colisionador invisible (hace más fácil hacer clic en móviles)
        const hitGeo = new THREE.SphereGeometry(0.8, 8, 8);
        const hitMat = new THREE.MeshBasicMaterial({ visible: false, transparent: true, opacity: 0 });
        const hitMesh = new THREE.Mesh(hitGeo, hitMat);
        group.add(hitMesh);
        
        // Estado de brillo apagado inicialmente (excepto la primera)
        if (index === 0) {
            sprite.material.color.setHex(0xff7597); // Primera estrella rosa (activa)
            sprite.scale.set(2.0, 2.0, 1);
        } else {
            sprite.material.color.setHex(0x555577); // Apagadas / Grises
            sprite.material.opacity = 0.4;
        }
        
        scene.add(group);
        interactiveStars.push(group);
    });
}

// ==========================================================================
// CONTROLES DE LA CÁMARA (ARRASTRE Y GIRO)
// ==========================================================================

function handleMouseDown(e) {
    if (isCameraFlying || activeStarIndex !== -1) return;
    isDragging = true;
    previousMousePosition = {
        x: e.clientX || e.touches[0].clientX,
        y: e.clientY || e.touches[0].clientY
    };
}

function handleMouseMove(e) {
    if (isCameraFlying || activeStarIndex !== -1) return;
    
    const clientX = e.clientX || (e.touches && e.touches[0].clientX);
    const clientY = e.clientY || (e.touches && e.touches[0].clientY);
    
    if (isDragging) {
        const deltaX = clientX - previousMousePosition.x;
        const deltaY = clientY - previousMousePosition.y;
        
        // Ajustar rotación objetivo basada en el arrastre
        targetRotationY += deltaX * 0.005;
        targetRotationX += deltaY * 0.005;
        
        // Limitar rotación vertical para no voltear completamente el cielo
        targetRotationX = Math.max(-Math.PI / 4, Math.min(Math.PI / 4, targetRotationX));
        
        previousMousePosition = { x: clientX, y: clientY };
    }
}

function handleMouseUp() {
    isDragging = false;
}

// ==========================================================================
// RAYCASTING (DETECTAR CLICS EN ESTRELLAS)
// ==========================================================================
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

function onCanvasClick(e) {
    if (isCameraFlying || activeStarIndex !== -1) return;
    
    // Evitar que el clic de arrastre cuente como selección
    if (isDragging) return;
    
    // Obtener coordenadas de clic/toque
    const clientX = e.clientX || (e.changedTouches && e.changedTouches[0].clientX);
    const clientY = e.clientY || (e.changedTouches && e.changedTouches[0].clientY);
    
    mouse.x = (clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(clientY / window.innerHeight) * 2 + 1;
    
    raycaster.setFromCamera(mouse, camera);
    
    // Buscar colisión en las estrellas interactivas
    const intersects = raycaster.intersectObjects(scene.children, true);
    
    for (let i = 0; i < intersects.length; i++) {
        // Encontrar el grupo padre
        let obj = intersects[i].object;
        while (obj.parent && obj.parent.type !== "Scene") {
            obj = obj.parent;
            if (interactiveStars.includes(obj)) {
                const starIndex = obj.userData.id;
                
                // Permitir clickear solo si ya está desbloqueada o es la siguiente a desbloquear
                if (starIndex <= unlockedCount) {
                    selectStar(starIndex);
                }
                return;
            }
        }
    }
}

// ==========================================================================
// LÓGICA DE LA EXPERIENCIA (SELECCIÓN Y ANIMACIÓN DE ESTRELLAS)
// ==========================================================================

function selectStar(index) {
    if (isCameraFlying) return;
    
    activeStarIndex = index;
    isCameraFlying = true;
    
    const starGroup = interactiveStars[index];
    const starPos = starGroup.position;
    
    // Cambiar color a activo (Oro resplandeciente)
    gsap.to(starGroup.userData.sprite.material.color, {
        r: 1.0, g: 0.75, b: 0.59, // #ffbe96
        duration: 0.8
    });
    gsap.to(starGroup.userData.sprite.scale, {
        x: 2.5, y: 2.5,
        duration: 0.8,
        yoyo: true,
        repeat: 1
    });

    // Dibujar línea si es el siguiente paso de la constelación
    if (index > 0 && index === unlockedCount && !starGroup.userData.unlocked) {
        const prevStar = interactiveStars[index - 1];
        drawConstellationLine(prevStar.position, starPos);
    }
    
    // Calcular posición de la cámara inclinada y enfocada hacia la estrella
    // Añadimos un pequeño desfase para dar una perspectiva cinemática hermosa
    const targetCamPos = new THREE.Vector3(
        starPos.x,
        starPos.y,
        starPos.z + 5.5
    );
    
    // Desactivar temporalmente la rotación del usuario y centrar la rotación de la escena
    gsap.to(camera.position, {
        x: targetCamPos.x,
        y: targetCamPos.y,
        z: targetCamPos.z,
        duration: 2.0,
        ease: "power2.inOut",
        onUpdate: () => {
            camera.lookAt(starPos);
        },
        onComplete: () => {
            isCameraFlying = false;
            // Mostrar la tarjeta con la información del recuerdo
            showMemoryCard(starGroup.userData);
        }
    });
}

// Dibuja una línea de luz animada entre dos estrellas
function drawConstellationLine(startPos, endPos) {
    const material = new THREE.LineBasicMaterial({
        color: 0xff7597, // Color rosa luminoso
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending
    });
    
    const points = [];
    points.push(startPos.clone());
    points.push(startPos.clone()); // Longitud inicial 0
    
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const line = new THREE.Line(geometry, material);
    scene.add(line);
    constellationLines.push(line);
    
    // Animar la línea creciendo desde la estrella de origen a la de destino
    const progress = { val: 0 };
    gsap.to(progress, {
        val: 1,
        duration: 1.8,
        ease: "power1.inOut",
        onUpdate: () => {
            const currentPos = new THREE.Vector3().lerpVectors(startPos, endPos, progress.val);
            const positions = line.geometry.attributes.position.array;
            positions[3] = currentPos.x;
            positions[4] = currentPos.y;
            positions[5] = currentPos.z;
            line.geometry.attributes.position.needsUpdate = true;
        }
    });
}

// Carga los datos en la tarjeta y la muestra con Glassmorphism
function showMemoryCard(userData) {
    document.getElementById('card-date').innerText = userData.date;
    document.getElementById('card-title').innerText = userData.title;
    document.getElementById('card-desc').innerText = userData.desc;
    
    const mediaContainer = document.getElementById('card-media-container');
    mediaContainer.innerHTML = '';
    
    // Inyectar enlace especial si tiene enlace de YouTube Music
    if (userData.youtubeMusicLink) {
        mediaContainer.classList.remove('hidden');
        mediaContainer.innerHTML = `
            <a href="${userData.youtubeMusicLink}" target="_blank" class="ytmusic-link-btn">
                <span>🎵 Escuchar en YouTube Music</span>
            </a>
        `;
    } else {
        mediaContainer.classList.add('hidden');
    }
    
    // Desbloquear estado
    if (userData.id === unlockedCount) {
        unlockedCount++;
        // Actualizar barra de progreso
        updateProgress();
    }
    
    // Configurar botón de Siguiente Estrella
    if (unlockedCount < recuerdosConfig.length) {
        nextStarBtn.classList.remove('hidden');
        nextStarBtn.querySelector('span').innerText = "Ver Siguiente Estrella";
    } else {
        // Si es la última estrella, el botón cambia de texto para cerrar y revelar la sorpresa final
        nextStarBtn.classList.remove('hidden');
        nextStarBtn.querySelector('span').innerText = "Completar Constelación";
    }
    
    // Mostrar Tarjeta flotante (Fade In)
    memoryCardOverlay.classList.remove('hidden');
    setTimeout(() => {
        memoryCardOverlay.classList.add('active');
    }, 50);
}

// Cierra la tarjeta activa y devuelve la cámara a la visión general orbital
function closeMemoryCard() {
    memoryCardOverlay.classList.remove('active');
    
    setTimeout(() => {
        memoryCardOverlay.classList.add('hidden');
        
        // Si acabamos de completar todas las estrellas, desencadenamos la sorpresa final
        if (unlockedCount === recuerdosConfig.length && activeStarIndex === recuerdosConfig.length - 1) {
            triggerFinalSurprise();
        } else {
            // Devolver cámara a posición normal y reactivar controles
            returnCameraToOverview();
        }
    }, 500);
}

function returnCameraToOverview() {
    isCameraFlying = true;
    
    // Encender la siguiente estrella para que empiece a brillar y sea interactiva
    if (unlockedCount < recuerdosConfig.length) {
        const nextStar = interactiveStars[unlockedCount];
        gsap.to(nextStar.userData.sprite.material.color, {
            r: 1.0, g: 0.46, b: 0.59, // Rosa activo (#ff7597)
            duration: 1.0
        });
        gsap.to(nextStar.userData.sprite.material, {
            opacity: 0.9,
            duration: 1.0
        });
        nextStar.userData.sprite.scale.set(2.0, 2.0, 1);
    }
    
    // Animación de vuelo de regreso
    gsap.to(camera.position, {
        x: 0,
        y: 0,
        z: 18,
        duration: 1.5,
        ease: "power2.out",
        onUpdate: () => {
            // Hacemos que la cámara mire gradualmente al centro
            camera.lookAt(new THREE.Vector3(0, 0, 0));
        },
        onComplete: () => {
            activeStarIndex = -1;
            isCameraFlying = false;
            // Restaurar rotación orbital actual para evitar saltos bruscos
            targetRotationX = 0;
            targetRotationY = 0;
            currentRotationX = 0;
            currentRotationY = 0;
        }
    });
}

function updateProgress() {
    const percentage = (unlockedCount / recuerdosConfig.length) * 100;
    progressBar.style.width = `${percentage}%`;
    progressText.innerText = `${unlockedCount} / ${recuerdosConfig.length}`;
}

// ==========================================================================
// SORPRESA FINAL (CIERRE DE LA CONSTELACIÓN EN CORAZÓN)
// ==========================================================================

function triggerFinalSurprise() {
    isCameraFlying = true;
    
    // 1. Dibujar la línea final de cierre del corazón (De Estrella 5 a Estrella 0)
    const star0 = interactiveStars[0];
    const star5 = interactiveStars[5];
    drawConstellationLine(star5.position, star0.position);
    
    // 2. Alinear la cámara perfectamente al frente (XY plano, Z positivo) para ver el corazón plano
    gsap.to(camera.position, {
        x: 0,
        y: 0.5,
        z: 10, // Más cerca para llenar la pantalla
        duration: 2.5,
        ease: "power2.inOut",
        onUpdate: () => {
            camera.lookAt(new THREE.Vector3(0, 0.5, 0));
        },
        onComplete: () => {
            // Hacer parpadear todas las estrellas de la constelación al unísono
            interactiveStars.forEach(star => {
                gsap.to(star.userData.sprite.material.color, {
                    r: 1.0, g: 0.46, b: 0.59, // Rosa intenso
                    duration: 0.5,
                    yoyo: true,
                    repeat: 3
                });
            });
            
            // 3. Mostrar la carta final sorpresa
            setTimeout(() => {
                finalCard.classList.remove('hidden');
                setTimeout(() => {
                    finalCard.classList.add('active');
                }, 50);
            }, 1500);
        }
    });
}

// Cierra la pantalla final y restaura la vista
function closeFinalSurprise() {
    finalCard.classList.remove('active');
    setTimeout(() => {
        finalCard.classList.add('hidden');
        returnCameraToOverview();
    }, 800);
}

// Reinicia toda la experiencia al estado inicial
function resetConstellation() {
    // Cerrar cualquier tarjeta abierta
    memoryCardOverlay.classList.remove('active');
    memoryCardOverlay.classList.add('hidden');
    finalCard.classList.remove('active');
    finalCard.classList.add('hidden');
    
    isCameraFlying = true;
    unlockedCount = 0;
    activeStarIndex = -1;
    
    // 1. Eliminar líneas de la escena
    constellationLines.forEach(line => {
        scene.remove(line);
    });
    constellationLines = [];
    
    // 2. Restaurar estrellas a estado bloqueado
    interactiveStars.forEach((star, index) => {
        const sprite = star.userData.sprite;
        if (index === 0) {
            sprite.material.color.setHex(0xff7597); // Primera estrella rosa
            sprite.scale.set(2.0, 2.0, 1);
            sprite.material.opacity = 0.9;
        } else {
            sprite.material.color.setHex(0x555577); // Apagadas / Grises
            sprite.scale.set(1.5, 1.5, 1);
            sprite.material.opacity = 0.4;
        }
    });
    
    unlockedCount = 0;
    updateProgress();
    
    // 3. Devolver cámara al frente
    gsap.to(camera.position, {
        x: 0,
        y: 0,
        z: 18,
        duration: 1.5,
        ease: "power2.inOut",
        onUpdate: () => {
            camera.lookAt(new THREE.Vector3(0, 0, 0));
        },
        onComplete: () => {
            isCameraFlying = false;
            targetRotationX = 0;
            targetRotationY = 0;
            currentRotationX = 0;
            currentRotationY = 0;
            
            // Auto-desbloquear el primer nodo para poder empezar de nuevo
            unlockedCount = 1;
            updateProgress();
        }
    });
}

// ==========================================================================
// CONFIGURACIÓN DE EVENTOS DE INTERFAZ DE USUARIO (DOM)
// ==========================================================================

function setupUIEvents() {
    // Botón de Inicio / Preloader
    startBtn.addEventListener('click', () => {
        // Fade out de la intro
        introScreen.style.opacity = '0';
        introScreen.style.pointerEvents = 'none';
        
        // Habilitar audio e iniciar reproducción
        bgAudio.play().then(() => {
            bgAudio.volume = 0;
            // Fade-in de volumen suave para la música
            gsap.to(bgAudio, { volume: 0.35, duration: 2.0 });
        }).catch(err => {
            console.log("Auto-play bloqueado temporalmente por navegador:", err);
        });
        
        // Mostrar UI principal
        setTimeout(() => {
            introScreen.classList.add('hidden');
            uiContainer.classList.remove('hidden');
            gsap.fromTo('.top-bar', { y: -30, opacity: 0 }, { y: 0, opacity: 1, duration: 1 });
            gsap.fromTo('.progress-container', { y: -20, opacity: 0 }, { y: 0, opacity: 1, duration: 1, delay: 0.2 });
            gsap.fromTo('.hint-overlay-text', { opacity: 0 }, { opacity: 0.75, duration: 1, delay: 0.5 });
            
            // Marcar el primer nodo desbloqueado para interactuar
            unlockedCount = 1;
            updateProgress();
        }, 1200);
    });

    // Control de Audio (Mute / Unmute)
    audioToggleBtn.addEventListener('click', () => {
        if (bgAudio.paused) {
            bgAudio.play();
            soundOnIcon.classList.remove('hidden');
            soundOffIcon.classList.add('hidden');
        } else {
            bgAudio.pause();
            soundOnIcon.classList.add('hidden');
            soundOffIcon.classList.remove('hidden');
        }
    });

    // Botones de cerrar tarjeta
    closeCardBtn.addEventListener('click', closeMemoryCard);
    
    // Botón "Siguiente Estrella"
    nextStarBtn.addEventListener('click', () => {
        // Cerrar tarjeta primero, luego volar a la siguiente estrella
        memoryCardOverlay.classList.remove('active');
        setTimeout(() => {
            memoryCardOverlay.classList.add('hidden');
            
            if (unlockedCount < recuerdosConfig.length) {
                // Volar a la siguiente estrella
                selectStar(unlockedCount);
            } else {
                // Si ya desbloqueó todas, mostrar sorpresa final
                triggerFinalSurprise();
            }
        }, 400);
    });

    // Botón de reinicio
    resetBtn.addEventListener('click', resetConstellation);

    // Botones de sorpresa final
    finalCloseBtn.addEventListener('click', closeFinalSurprise);

    // Configurar interacciones 3D con el Canvas
    const canvas = document.getElementById('star-canvas');
    
    // Eventos Mouse en PC
    canvas.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('click', onCanvasClick);
    
    // Eventos Táctiles en Móviles
    canvas.addEventListener('touchstart', handleMouseDown, { passive: true });
    window.addEventListener('touchmove', handleMouseMove, { passive: true });
    window.addEventListener('touchend', handleMouseUp);
    canvas.addEventListener('touchend', onCanvasClick);
}

// Redimensionar el canvas 3D y actualizar proyección de la cámara
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// ==========================================================================
// BUCLE DE ANIMACIÓN (RENDER LOOP)
// ==========================================================================

function animate() {
    requestAnimationFrame(animate);
    
    const time = performance.now() * 0.001;
    
    // 1. Efecto de rotación del fondo estelar lento
    if (starField) {
        starField.rotation.y = time * 0.015;
        starField.rotation.x = time * 0.005;
    }
    
    // 2. Pulso sutil y flotación de las estrellas principales
    interactiveStars.forEach((star, index) => {
        const sprite = star.userData.sprite;
        const pulse = star.userData.pulseTime + time * 3;
        
        // Solo pulsan de manera visible si están desbloqueadas/activas
        if (index <= unlockedCount) {
            const scaleOffset = Math.sin(pulse) * 0.12;
            const currentScale = index === activeStarIndex ? 2.5 : (index === unlockedCount ? 2.0 : 1.5);
            sprite.scale.set(currentScale + scaleOffset, currentScale + scaleOffset, 1);
            
            // Flocación tridimensional sutil individual
            star.position.y = recuerdosConfig[index].position.y + Math.sin(pulse * 0.5) * 0.08;
        }
    });
    
    // 3. Aplicar rotación orbital inercial del usuario al escenario central de estrellas
    if (!isCameraFlying && activeStarIndex === -1) {
        // Interpolación suave (lerp) para giro con inercia
        currentRotationX += (targetRotationX - currentRotationX) * 0.08;
        currentRotationY += (targetRotationY - currentRotationY) * 0.08;
        
        // Rotación automática lenta cuando el usuario no arrastra
        if (!isDragging) {
            targetRotationY += autoRotateSpeed;
        }
        
        // Mover cámara orbitalmente alrededor del centro
        const radius = 18;
        camera.position.x = radius * Math.sin(currentRotationY) * Math.cos(currentRotationX);
        camera.position.y = radius * Math.sin(currentRotationX);
        camera.position.z = radius * Math.cos(currentRotationY) * Math.cos(currentRotationX);
        
        camera.lookAt(new THREE.Vector3(0, 0, 0));
    }
    
    renderer.render(scene, camera);
}
