const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Canvas boyutları
canvas.width = 800;
canvas.height = 600;

// Oyun değişkenleri
let score = 0;
let attempts = 0;
let isAiming = false;
let isDragging = false;
let startX, startY;
let power = 0;
let angle = 0;

// Penguen ve top
let penguin = {
    x: 100,
    y: canvas.height - 80,
    width: 50,
    height: 60,
    isHolding: true
};

let ball = {
    x: penguin.x + 40,
    y: penguin.y - 20,
    radius: 15,
    velocityX: 0,
    velocityY: 0,
    gravity: 0.5,
    isFlying: false
};

// Basket
let basket = {
    x: canvas.width - 150,
    y: 250,
    width: 80,
    height: 15,
    rimWidth: 5
};

// Parçacık sistemi
let particles = [];

// Penguen çizimi
function drawPenguin() {
    ctx.save();
    
    // Gövde (siyah)
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(penguin.x, penguin.y, penguin.width / 2, penguin.height / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Göğüs (beyaz)
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(penguin.x, penguin.y + 5, penguin.width / 3, penguin.height / 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Gözler
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(penguin.x - 12, penguin.y - 15, 8, 0, Math.PI * 2);
    ctx.arc(penguin.x + 12, penguin.y - 15, 8, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(penguin.x - 10, penguin.y - 15, 4, 0, Math.PI * 2);
    ctx.arc(penguin.x + 14, penguin.y - 15, 4, 0, Math.PI * 2);
    ctx.fill();
    
    // Gaga
    ctx.fillStyle = '#FFA500';
    ctx.beginPath();
    ctx.moveTo(penguin.x, penguin.y - 5);
    ctx.lineTo(penguin.x + 15, penguin.y - 2);
    ctx.lineTo(penguin.x, penguin.y + 2);
    ctx.closePath();
    ctx.fill();
    
    // Ayaklar
    ctx.fillStyle = '#FFA500';
    ctx.beginPath();
    ctx.ellipse(penguin.x - 15, penguin.y + penguin.height / 2, 12, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(penguin.x + 15, penguin.y + penguin.height / 2, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
}

// Top çizimi
function drawBall() {
    ctx.save();
    
    // Top gölgesi
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.beginPath();
    ctx.ellipse(ball.x, canvas.height - 10, ball.radius, ball.radius / 4, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Basketbol topu
    ctx.fillStyle = '#FF6B35';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fill();
    
    // Top çizgileri
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ball.x, ball.y - ball.radius);
    ctx.lineTo(ball.x, ball.y + ball.radius);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(ball.x - ball.radius, ball.y);
    ctx.lineTo(ball.x + ball.radius, ball.y);
    ctx.stroke();
    
    ctx.restore();
}

// Basket çizimi
function drawBasket() {
    ctx.save();
    
    // Duvar montajı
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(basket.x + basket.width / 2 - 5, basket.y - 100, 10, 100);
    
    // Pota tahtası
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.strokeStyle = '#FF0000';
    ctx.lineWidth = 3;
    ctx.fillRect(basket.x + 20, basket.y - 80, 80, 60);
    ctx.strokeRect(basket.x + 20, basket.y - 80, 80, 60);
    
    // İç kare
    ctx.strokeRect(basket.x + 35, basket.y - 65, 50, 30);
    
    // Basket çemberi
    ctx.strokeStyle = '#FF4500';
    ctx.lineWidth = basket.rimWidth;
    ctx.beginPath();
    ctx.arc(basket.x + basket.width / 2, basket.y, basket.width / 2.5, 0, Math.PI, true);
    ctx.stroke();
    
    // Ağ
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
        let xOffset = (i / 7) * (basket.width / 1.5) - basket.width / 3;
        ctx.beginPath();
        ctx.moveTo(basket.x + basket.width / 2 + xOffset, basket.y);
        ctx.lineTo(basket.x + basket.width / 2 + xOffset * 0.7, basket.y + 30);
        ctx.stroke();
    }
    
    ctx.restore();
}

// Yer çizimi
function drawGround() {
    ctx.fillStyle = '#8B7355';
    ctx.fillRect(0, canvas.height - 30, canvas.width, 30);
    
    // Çizgiler
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    for (let i = 0; i < canvas.width; i += 50) {
        ctx.beginPath();
        ctx.moveTo(i, canvas.height - 30);
        ctx.lineTo(i + 20, canvas.height);
        ctx.stroke();
    }
}

// Güç göstergesi çizimi
function drawPowerIndicator() {
    if (isDragging) {
        // Ok çizimi
        ctx.strokeStyle = '#FF0000';
        ctx.lineWidth = 4;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(ball.x, ball.y);
        let endX = ball.x + Math.cos(angle) * power * 1.5;
        let endY = ball.y + Math.sin(angle) * power * 1.5;
        ctx.lineTo(endX, endY);
        ctx.stroke();
        ctx.setLineDash([]);
        
        // Ok başı
        let arrowSize = 15;
        ctx.fillStyle = '#FF0000';
        ctx.beginPath();
        ctx.moveTo(endX, endY);
        ctx.lineTo(endX - arrowSize * Math.cos(angle - Math.PI / 6), 
                   endY - arrowSize * Math.sin(angle - Math.PI / 6));
        ctx.lineTo(endX - arrowSize * Math.cos(angle + Math.PI / 6), 
                   endY - arrowSize * Math.sin(angle + Math.PI / 6));
        ctx.closePath();
        ctx.fill();
        
        // Güç göstergesi çemberi
        ctx.strokeStyle = 'rgba(255, 0, 0, 0.3)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, power * 1.5, 0, Math.PI * 2);
        ctx.stroke();
    }
}

// Parçacık sınıfı
class Particle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.velocityX = (Math.random() - 0.5) * 6;
        this.velocityY = (Math.random() - 0.5) * 6;
        this.life = 60;
        this.maxLife = 60;
        this.size = Math.random() * 5 + 3;
        this.color = `hsl(${Math.random() * 60 + 20}, 100%, 50%)`;
    }
    
    update() {
        this.x += this.velocityX;
        this.y += this.velocityY;
        this.velocityY += 0.2;
        this.life--;
    }
    
    draw() {
        ctx.save();
        ctx.globalAlpha = this.life / this.maxLife;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// Parçacık oluştur
function createParticles(x, y, count) {
    for (let i = 0; i < count; i++) {
        particles.push(new Particle(x, y));
    }
}

// Basket kontrolü
function checkBasket() {
    let basketCenterX = basket.x + basket.width / 2;
    let basketY = basket.y;
    
    // Top basketin içinden mi geçiyor?
    if (ball.y >= basketY - 5 && ball.y <= basketY + 20 &&
        ball.x >= basketCenterX - basket.width / 3 &&
        ball.x <= basketCenterX + basket.width / 3 &&
        ball.velocityY > 0) {
        
        score++;
        document.getElementById('score').textContent = score;
        
        // Kutlama parçacıkları
        createParticles(ball.x, ball.y, 30);
        
        // Skor tahtasını kutla
        document.querySelector('.score-board').classList.add('celebrating');
        setTimeout(() => {
            document.querySelector('.score-board').classList.remove('celebrating');
        }, 500);
        
        // Video göster
        setTimeout(() => {
            playVideo();
        }, 500);
        
        return true;
    }
    return false;
}

// Video oynat (tam ekran, çıkışsız)
function playVideo() {
    const videoContainer = document.getElementById('videoContainer');
    const video = document.getElementById('surpriseVideo');
    
    videoContainer.classList.remove('hidden');
    video.play();
    
    // Tam ekran yap
    if (videoContainer.requestFullscreen) {
        videoContainer.requestFullscreen();
    } else if (videoContainer.webkitRequestFullscreen) {
        videoContainer.webkitRequestFullscreen();
    } else if (videoContainer.msRequestFullscreen) {
        videoContainer.msRequestFullscreen();
    }
    
    // Video bittiğinde tekrar başlat
    video.onended = function() {
        video.currentTime = 0;
        video.play();
    };
    
    // Escape tuşunu ve diğer çıkış yollarını engelle
    document.addEventListener('keydown', preventExit);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    videoContainer.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
    });
}

function preventExit(e) {
    if (e.key === 'Escape' || e.key === 'Esc') {
        e.preventDefault();
        e.stopPropagation();
        return false;
    }
}

function handleFullscreenChange() {
    const videoContainer = document.getElementById('videoContainer');
    if (!document.fullscreenElement && !videoContainer.classList.contains('hidden')) {
        // Tam ekrandan çıkılmaya çalışıldı, tekrar tam ekran yap
        if (videoContainer.requestFullscreen) {
            videoContainer.requestFullscreen();
        } else if (videoContainer.webkitRequestFullscreen) {
            videoContainer.webkitRequestFullscreen();
        }
    }
}

// Top fiziği
function updateBall() {
    if (ball.isFlying) {
        ball.velocityY += ball.gravity;
        ball.x += ball.velocityX;
        ball.y += ball.velocityY;
        
        // Basket kontrolü
        if (checkBasket()) {
            resetBall();
            return;
        }
        
        // Zemine çarptı mı?
        if (ball.y + ball.radius >= canvas.height - 30) {
            resetBall();
        }
        
        // Duvarlara çarpma
        if (ball.x - ball.radius < 0 || ball.x + ball.radius > canvas.width) {
            ball.velocityX *= -0.7;
            ball.x = ball.x < canvas.width / 2 ? ball.radius : canvas.width - ball.radius;
        }
        
        // Üst duvara çarpma
        if (ball.y - ball.radius < 0) {
            ball.velocityY *= -0.7;
            ball.y = ball.radius;
        }
    }
}

// Topu sıfırla
function resetBall() {
    ball.isFlying = false;
    ball.x = penguin.x + 40;
    ball.y = penguin.y - 20;
    ball.velocityX = 0;
    ball.velocityY = 0;
    penguin.isHolding = true;
}

// Mouse olayları
canvas.addEventListener('mousedown', (e) => {
    if (!ball.isFlying) {
        isDragging = true;
        const rect = canvas.getBoundingClientRect();
        startX = e.clientX - rect.left;
        startY = e.clientY - rect.top;
    }
});

canvas.addEventListener('mousemove', (e) => {
    if (isDragging) {
        const rect = canvas.getBoundingClientRect();
        let currentX = e.clientX - rect.left;
        let currentY = e.clientY - rect.top;
        
        let dx = currentX - startX;
        let dy = currentY - startY;
        
        angle = Math.atan2(dy, dx);
        power = Math.min(Math.sqrt(dx * dx + dy * dy) * 1.5, 300);
        
        // Güç göstergesini güncelle
        document.getElementById('powerFill').style.setProperty('--power', (power / 300 * 100) + '%');
    }
});

canvas.addEventListener('mouseup', () => {
    if (isDragging && !ball.isFlying) {
        isDragging = false;
        
        if (power > 5) {
            attempts++;
            document.getElementById('attempts').textContent = attempts;
            
            ball.isFlying = true;
            penguin.isHolding = false;
            ball.velocityX = Math.cos(angle) * power / 3;
            ball.velocityY = Math.sin(angle) * power / 3;
        }
        
        power = 0;
        document.getElementById('powerFill').style.setProperty('--power', '0%');
    }
});

// Animasyon döngüsü
function gameLoop() {
    // Temizle
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Çiz
    drawGround();
    drawBasket();
    drawPenguin();
    drawBall();
    drawPowerIndicator();
    
    // Parçacıkları güncelle ve çiz
    particles = particles.filter(p => p.life > 0);
    particles.forEach(p => {
        p.update();
        p.draw();
    });
    
    // Top fiziğini güncelle
    updateBall();
    
    requestAnimationFrame(gameLoop);
}

// Oyunu başlat
gameLoop();
