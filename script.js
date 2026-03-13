const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

let width, height;
let particles = [];
let stars = [];
let currentScene = 1;
let heartParticles = [];
let animationId;

// Audio context for interactive sounds
const AudioContext = window.AudioContext || window.webkitAudioContext;
const audioCtx = new AudioContext();

// Play romantic sound effect
function playSound(type) {
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    switch(type) {
        case 'click':
            oscillator.frequency.setValueAtTime(800, audioCtx.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.1);
            gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
            oscillator.start(audioCtx.currentTime);
            oscillator.stop(audioCtx.currentTime + 0.1);
            break;
            
        case 'heart':
            oscillator.frequency.setValueAtTime(300, audioCtx.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(500, audioCtx.currentTime + 0.3);
            gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
            oscillator.type = 'sine';
            oscillator.start(audioCtx.currentTime);
            oscillator.stop(audioCtx.currentTime + 0.3);
            break;
            
        case 'star':
            oscillator.frequency.setValueAtTime(1000, audioCtx.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(1500, audioCtx.currentTime + 0.2);
            gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
            oscillator.type = 'sine';
            oscillator.start(audioCtx.currentTime);
            oscillator.stop(audioCtx.currentTime + 0.2);
            break;
            
        case 'love':
            const now = audioCtx.currentTime;
            oscillator.frequency.setValueAtTime(400, now);
            oscillator.frequency.setValueAtTime(600, now + 0.1);
            oscillator.frequency.setValueAtTime(800, now + 0.2);
            gainNode.gain.setValueAtTime(0.1, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
            oscillator.type = 'sine';
            oscillator.start(now);
            oscillator.stop(now + 0.4);
            break;
    }
}

// Create floating hearts
function createFloatingHeart() {
    const heart = document.createElement('div');
    heart.className = 'floating-heart';
    heart.innerHTML = '❤';
    heart.style.left = Math.random() * 100 + 'vw';
    heart.style.fontSize = (15 + Math.random() * 20) + 'px';
    document.body.appendChild(heart);
    
    setTimeout(() => {
        heart.remove();
    }, 4000);
}

// Start floating hearts animation
setInterval(createFloatingHeart, 800);

// Resize canvas
function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Heart equation parametric
function heartX(t) {
    return 16 * Math.pow(Math.sin(t), 3);
}

function heartY(t) {
    return -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t));
}

// Particle class
class Particle {
    constructor(x, y, type = 'star') {
        this.x = x;
        this.y = y;
        this.type = type;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.5;
        this.speedY = (Math.random() - 0.5) * 0.5;
        this.brightness = Math.random();
        this.pulseSpeed = 0.02 + Math.random() * 0.03;
        this.targetX = null;
        this.targetY = null;
        this.velocity = 0.05;
    }

    update() {
        if (this.targetX !== null && this.targetY !== null) {
            const dx = this.targetX - this.x;
            const dy = this.targetY - this.y;
            this.x += dx * this.velocity;
            this.y += dy * this.velocity;
            
            if (Math.abs(dx) < 1 && Math.abs(dy) < 1) {
                this.velocity = 0;
            }
        } else {
            this.x += this.speedX;
            this.y += this.speedY;
        }
        
        this.brightness += this.pulseSpeed;
        if (this.brightness > 1 || this.brightness < 0.3) {
            this.pulseSpeed *= -1;
        }
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 182, 193, ${this.brightness})`;
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#da70d6';
        ctx.fill();
    }
}

// Create heart particles
function createHeartParticles() {
    heartParticles = [];
    const numParticles = 800;
    const scale = Math.min(width, height) / 50;
    const centerX = width / 2;
    const centerY = height / 2 - 50;

    for (let i = 0; i < numParticles; i++) {
        const t = Math.random() * Math.PI * 2;
        const spread = 0.5 + Math.random() * 0.5;
        const x = centerX + heartX(t) * scale * spread;
        const y = centerY + heartY(t) * scale * spread;
        
        const particle = new Particle(x, y, 'heart');
        particle.baseX = x;
        particle.baseY = y;
        heartParticles.push(particle);
    }
}

// Animate heart
let heartbeatPhase = 0;
function animateHeart() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.fillRect(0, 0, width, height);

    heartbeatPhase += 0.08;
    const beat = Math.sin(heartbeatPhase);
    const scale = 1 + beat * 0.05;

    heartParticles.forEach((particle, index) => {
        const targetX = particle.baseX * scale + (1 - scale) * width / 2;
        const targetY = particle.baseY * scale + (1 - scale) * height / 2;
        
        particle.x += (targetX - particle.x) * 0.1;
        particle.y += (targetY - particle.y) * 0.1;
        
        particle.update();
        particle.draw();
    });

    requestAnimationFrame(animateHeart);
}

// Create background stars
function createStars() {
    stars = [];
    const numStars = 200;
    
    for (let i = 0; i < numStars; i++) {
        const star = new Particle(
            Math.random() * width,
            Math.random() * height,
            'star'
        );
        star.memory = i % 4;
        stars.push(star);
    }
}

// Animate stars
function animateStars() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
    ctx.fillRect(0, 0, width, height);

    // Draw nebula
    const gradient = ctx.createRadialGradient(width/2, height/2, 0, width/2, height/2, width);
    gradient.addColorStop(0, 'rgba(218, 112, 214, 0.1)');
    gradient.addColorStop(0.5, 'rgba(255, 182, 193, 0.05)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    stars.forEach(star => {
        star.update();
        star.draw();
    });

    requestAnimationFrame(animateStars);
}

// Scene 1: Digital Darkness
function initScene1() {
    let particleCount = 0;
    const maxParticles = 300;
    const interval = setInterval(() => {
        for (let i = 0; i < 5; i++) {
            particles.push(new Particle(
                Math.random() * width,
                Math.random() * height
            ));
        }
        particleCount += 5;
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.fillRect(0, 0, width, height);
        
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        
        if (particleCount >= maxParticles) {
            clearInterval(interval);
            setTimeout(() => {
                createHeartParticles();
                animateHeart();
                document.getElementById('enterBtn').style.display = 'inline-block';
                document.getElementById('scene1Text').style.opacity = '0.7';
                playSound('heart');
            }, 1000);
        }
    }, 50);
}

// Explode heart into stars
function explodeHeart() {
    cancelAnimationFrame(animationId);
    heartParticles.forEach(p => {
        p.speedX = (Math.random() - 0.5) * 15;
        p.speedY = (Math.random() - 0.5) * 15;
        p.targetX = null;
        p.targetY = null;
    });
    
    let explosionFrame = 0;
    function explode() {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.fillRect(0, 0, width, height);
        
        heartParticles.forEach(p => {
            p.x += p.speedX;
            p.y += p.speedY;
            p.speedX *= 0.95;
            p.speedY *= 0.95;
            p.draw();
        });
        
        explosionFrame++;
        if (explosionFrame < 100) {
            requestAnimationFrame(explode);
        } else {
            createStars();
            animateStars();
            switchToScene(2);
        }
    }
    explode();
}

// Switch scenes
function switchToScene(sceneNum) {
    document.querySelectorAll('.scene').forEach(s => s.classList.remove('active'));
    
    if (sceneNum === 'finalScene') {
        document.getElementById('finalScene').classList.add('active');
    } else {
        document.getElementById(`scene${sceneNum}`).classList.add('active');
    }
    currentScene = sceneNum;
}

// Scene 2: Identity Check
document.getElementById('submitName').addEventListener('click', () => {
    playSound('click');
    const input = document.getElementById('nameInput');
    const answer = input.value.trim();
    
    if (answer === 'صفاوتي' || answer === 'صفاوتي') {
        // Correct answer - success sound
        playSound('love');
        ctx.fillStyle = 'rgba(255, 182, 193, 0.3)';
        ctx.fillRect(0, 0, width, height);
        
        // Create celebration hearts
        for (let i = 0; i < 20; i++) {
            setTimeout(createFloatingHeart, i * 100);
        }
        
        setTimeout(() => {
            switchToScene(3);
            createStars();
            animateStars();
            setupStarClicks();
        }, 1500);
    } else {
        // Wrong answer
        playSound('click');
        input.value = '';
        input.placeholder = 'لا تحاولين تخدعين النظام...\nهذا العالم بس لصفاوتي';
        input.style.borderColor = '#ff6b6b';
        setTimeout(() => {
            input.style.borderColor = '#da70d6';
            input.placeholder = 'اكتبي الإجابة هنا...';
        }, 2000);
    }
});

// Setup star clicks
function setupStarClicks() {
    const messages = [
        "يمكن ما التقينا بالواقع\nبس انتي صرتي اقرب شخص لقلبي",
        "من اجتي بحياتي\nصار النت مو مجرد نت\nصار طريق يوصلني الج",
        "صفاوتي\nكل مره احجي وياج\nاحس الدنيا صارت اخف",
        "المسافة بينا بعيدة\nبس روحي دايماً يمج"
    ];

    // Create clickable areas for stars
    const positions = [
        {x: width * 0.2, y: height * 0.3},
        {x: width * 0.8, y: height * 0.4},
        {x: width * 0.3, y: height * 0.7},
        {x: width * 0.7, y: height * 0.6}
    ];

    positions.forEach((pos, index) => {
        const starEl = document.createElement('div');
        starEl.className = 'star';
        starEl.innerHTML = '★';
        starEl.style.fontSize = '30px';
        starEl.style.color = '#ffb6c1';
        starEl.style.position = 'absolute';
        starEl.style.left = pos.x + 'px';
        starEl.style.top = pos.y + 'px';
        starEl.style.textShadow = '0 0 20px #da70d6';
        starEl.style.zIndex = '50';
        
        starEl.addEventListener('click', (e) => {
            playSound('star');
            showMemoryCard(e.clientX, e.clientY, messages[index]);
            
            // Create heart burst effect
            for (let i = 0; i < 10; i++) {
                setTimeout(createFloatingHeart, i * 50);
            }
        });
        
        document.getElementById('scene3').appendChild(starEl);
    });

    // Add next button after interaction
    setTimeout(() => {
        const nextBtn = document.createElement('button');
        nextBtn.className = 'btn';
        nextBtn.textContent = 'أكملوا معي...';
        nextBtn.style.marginTop = '2rem';
        nextBtn.onclick = () => switchToScene(4);
        document.getElementById('scene3').querySelector('.text-content').appendChild(nextBtn);
    }, 3000);
}

// Show memory card
function showMemoryCard(x, y, text) {
    const card = document.getElementById('messageCard');
    const cardText = document.getElementById('cardText');
    
    cardText.textContent = text;
    card.style.display = 'block';
    card.style.left = Math.min(x - 250, window.innerWidth - 550) + 'px';
    card.style.top = Math.min(y - 100, window.innerHeight - 300) + 'px';
}

function closeMessageCard() {
    playSound('click');
    document.getElementById('messageCard').style.display = 'none';
}

// Scene 4: Timeline
document.querySelectorAll('.timeline-dot').forEach((dot, index) => {
    dot.addEventListener('click', () => {
        playSound('click');
        const item = dot.parentElement;
        item.classList.toggle('active');
        
        // Create ripple effect
        const rect = dot.getBoundingClientRect();
        const ripple = document.createElement('div');
        ripple.className = 'ripple';
        ripple.style.left = (rect.left - 150) + 'px';
        ripple.style.top = (rect.top - 150) + 'px';
        document.getElementById('scene4').appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 1500);
        
        // Heart burst on each click
        for (let i = 0; i < 8; i++) {
            setTimeout(createFloatingHeart, i * 60);
        }
        
        // Auto navigate to next scene
        setTimeout(() => {
            if (index === 3) {
                setTimeout(() => switchToScene(5), 1000);
            }
        }, 2000);
    });
});

// Scene 5: Secret Room objects
let roomInteractions = 0;

document.getElementById('letterScroll').addEventListener('click', () => {
    playSound('love');
    const longMessage = `صفاوتي
يمكن علاقتنا صارت من خلال شاشة
بس صدقيني مشاعري الج حقيقية

كل يوم احجي وياج
احس يومي صار احلى

يمكن المسافة بينا هواي
بس انتي اقرب شخص لقلبي

هذا العالم الرقمي اللي خلقناه سوة
صار بيت أسرارنا كلها

وإن شاء الله يوم نلتقي
نحكي كل شي وجه لوجه`;
    
    showMemoryCard(window.innerWidth / 2, window.innerHeight / 2, longMessage);
    checkRoomProgress();
    
    // Heart shower
    for (let i = 0; i < 15; i++) {
        setTimeout(createFloatingHeart, i * 80);
    }
});

document.getElementById('glowingBox').addEventListener('click', () => {
    playSound('star');
    const boxMessage = `هذا الصندوق فيه كل الذكريات اللي جمعناها سوة
كل رسالة، كل كلمة، كل لحظة
كلها مخزنة بقلبي للأبد`;
    showMemoryCard(window.innerWidth / 2, window.innerHeight / 2, boxMessage);
    checkRoomProgress();
});

document.getElementById('lightOrb').addEventListener('click', () => {
    playSound('heart');
    const orbMessages = [
        'انتِ نور حياتي',
        'كل لمعة بهالوربة تمثل لحظة حلوة',
        'ضوءك يهدي طريقي'
    ];
    const randomMsg = orbMessages[Math.floor(Math.random() * orbMessages.length)];
    showMemoryCard(window.innerWidth / 2, window.innerHeight / 2, randomMsg);
    checkRoomProgress();
});

// Check if user has interacted enough to proceed
function checkRoomProgress() {
    roomInteractions++;
    
    // After 2 interactions, show the continue button
    if (roomInteractions === 2) {
        setTimeout(() => {
            const nextBtn = document.createElement('button');
            nextBtn.className = 'btn';
            nextBtn.textContent = 'عندي شي أخير الج...';
            nextBtn.style.marginTop = '2rem';
            nextBtn.onclick = () => {
                switchToScene('finalScene');
                createStars();
                animateStars();
            };
            document.querySelector('#scene5 .text-content').appendChild(nextBtn);
        }, 1000);
    }
}

// Final Scene
document.getElementById('mysteryBtn').addEventListener('click', () => {
    playSound('love');
    document.getElementById('mysteryBtn').style.display = 'none';
    
    // Massive heart explosion
    for (let i = 0; i < 50; i++) {
        setTimeout(createFloatingHeart, i * 30);
    }
    
    // Animate all stars to form the name
    stars.forEach((star, index) => {
        const targetX = width / 2 + (Math.random() - 0.5) * 400;
        const targetY = height / 2 + (Math.random() - 0.5) * 200;
        star.targetX = targetX;
        star.targetY = targetY;
    });
    
    setTimeout(() => {
        document.getElementById('finalName').style.display = 'block';
        document.getElementById('finalMessage').style.display = 'block';
        
        // Continuous celebration
        setInterval(() => {
            createFloatingHeart();
            if (Math.random() > 0.7) playSound('star');
        }, 300);
    }, 2000);
});

// Easter Egg
document.addEventListener('keydown', (e) => {
    if (e.shiftKey && e.key === 'R') {
        playSound('love');
        const hiddenMsg = document.getElementById('hiddenMessage');
        hiddenMsg.style.display = 'block';
        
        // Special heart rain for easter egg
        let heartCount = 0;
        const heartInterval = setInterval(() => {
            createFloatingHeart();
            heartCount++;
            if (heartCount > 30) clearInterval(heartInterval);
        }, 100);
        
        setTimeout(() => {
            hiddenMsg.style.display = 'none';
        }, 5000);
    }
});

// Initialize
window.addEventListener('load', () => {
    initScene1();
    
    document.getElementById('enterBtn').addEventListener('click', () => {
        playSound('love');
        explodeHeart();
    });
    
    // Add sound to all buttons
    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('mouseenter', () => {
            if (Math.random() > 0.7) playSound('click');
        });
    });
});
