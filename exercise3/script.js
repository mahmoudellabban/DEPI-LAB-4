// Game variables
let gameActive = false;
let gamePaused = false;
let score = 0;
let eggsCaught = 0;
let eggsBroken = 0;
let timeLeft = 60;
let eggs = [];
let eggInterval;
let gameLoop;
let timeInterval;
let basketPosition = 0;
let difficulty = 'medium';

// DOM elements
const gameContainer = document.getElementById('gameContainer');
const basket = document.getElementById('basket');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const startFromMessageBtn = document.getElementById('startFromMessage');
const scoreElement = document.getElementById('score');
const eggsCaughtElement = document.getElementById('eggsCaught');
const eggsBrokenElement = document.getElementById('eggsBroken');
const timeLeftElement = document.getElementById('timeLeft');
const gameMessage = document.getElementById('gameMessage');
const difficultySelect = document.getElementById('difficulty');

// Set initial basket position
function initializeBasket() {
    basketPosition = gameContainer.offsetWidth / 2 - basket.offsetWidth / 2;
    basket.style.left = `${basketPosition}px`;
}

// Move basket with mouse
gameContainer.addEventListener('mousemove', (e) => {
    if (!gameActive || gamePaused) return;
    
    const containerRect = gameContainer.getBoundingClientRect();
    const mouseX = e.clientX - containerRect.left;
    
    // Keep basket within container bounds
    let newPosition = mouseX - basket.offsetWidth / 2;
    newPosition = Math.max(0, Math.min(newPosition, gameContainer.offsetWidth - basket.offsetWidth));
    
    basketPosition = newPosition;
    basket.style.left = `${basketPosition}px`;
});

// Create a falling egg
function createEgg() {
    if (!gameActive || gamePaused) return;
    
    const egg = document.createElement('div');
    egg.className = 'egg';
    
    // Random horizontal position
    const eggLeft = Math.random() * (gameContainer.offsetWidth - 50);
    egg.style.left = `${eggLeft}px`;
    egg.style.top = '-70px'; // Start above the container
    
    gameContainer.appendChild(egg);
    
    // Set egg speed based on difficulty
    let eggSpeed;
    switch(difficulty) {
        case 'easy': eggSpeed = 1 + Math.random() * 2; break;
        case 'hard': eggSpeed = 3 + Math.random() * 3; break;
        default: eggSpeed = 2 + Math.random() * 2.5; break; // medium
    }
    
    const eggObj = {
        element: egg,
        left: eggLeft,
        top: -70,
        speed: eggSpeed,
        caught: false,
        broken: false
    };
    
    eggs.push(eggObj);
}

// Update egg positions
function updateEggs() {
    if (!gameActive || gamePaused) return;
    
    for (let i = eggs.length - 1; i >= 0; i--) {
        const egg = eggs[i];
        
        if (egg.caught || egg.broken) continue;
        
        egg.top += egg.speed;
        egg.element.style.top = `${egg.top}px`;
        
        // Check if egg reached the bottom
        if (egg.top >= gameContainer.offsetHeight - 80) {
            // Check if basket caught the egg
            const basketLeft = basketPosition;
            const basketRight = basketPosition + basket.offsetWidth;
            const eggLeft = egg.left;
            const eggRight = egg.left + 50;
            
            if (eggRight > basketLeft && eggLeft < basketRight) {
                // Egg caught
                egg.caught = true;
                egg.element.classList.add('caught');
                
                // Update score based on difficulty
                let points = 0;
                switch(difficulty) {
                    case 'easy': points = 5; break;
                    case 'hard': points = 20; break;
                    default: points = 10; break; // medium
                }
                
                score += points;
                eggsCaught++;
                
                // Update display
                scoreElement.textContent = score;
                eggsCaughtElement.textContent = eggsCaught;
                
                // Remove egg after animation
                setTimeout(() => {
                    if (egg.element.parentNode) {
                        egg.element.remove();
                        eggs.splice(i, 1);
                    }
                }, 300);
            } else {
                // Egg broken
                egg.broken = true;
                egg.element.classList.add('broken');
                
                eggsBroken++;
                eggsBrokenElement.textContent = eggsBroken;
                
                // Create broken egg pieces
                createBrokenEggPieces(egg.left, gameContainer.offsetHeight - 80);
                
                // Remove egg after animation
                setTimeout(() => {
                    if (egg.element.parentNode) {
                        egg.element.remove();
                        eggs.splice(i, 1);
                    }
                }, 500);
            }
        }
    }
}

// Create broken egg pieces
function createBrokenEggPieces(x, y) {
    for (let i = 0; i < 6; i++) {
        const piece = document.createElement('div');
        piece.className = 'egg-piece';
        piece.style.width = `${10 + Math.random() * 15}px`;
        piece.style.height = piece.style.width;
        piece.style.left = `${x + Math.random() * 30}px`;
        piece.style.top = `${y}px`;
        gameContainer.appendChild(piece);
        
        // Animate piece falling
        const pieceObj = {
            element: piece,
            left: parseFloat(piece.style.left),
            top: y,
            speedX: (Math.random() - 0.5) * 4,
            speedY: Math.random() * 2 + 1
        };
        
        // Animate piece
        const pieceInterval = setInterval(() => {
            pieceObj.left += pieceObj.speedX;
            pieceObj.top += pieceObj.speedY;
            pieceObj.speedY += 0.1; // gravity
            
            piece.style.left = `${pieceObj.left}px`;
            piece.style.top = `${pieceObj.top}px`;
            
            // Remove when out of bounds
            if (pieceObj.top > gameContainer.offsetHeight) {
                clearInterval(pieceInterval);
                if (piece.parentNode) piece.remove();
            }
        }, 50);
    }
}

// Update timer
function updateTimer() {
    if (!gameActive || gamePaused) return;
    
    timeLeft--;
    timeLeftElement.textContent = timeLeft;
    
    if (timeLeft <= 0) {
        endGame();
    }
}

// Start game
function startGame() {
    if (gameActive) return;
    
    gameActive = true;
    gamePaused = false;
    gameMessage.style.display = 'none';
    
    // Reset game variables
    score = 0;
    eggsCaught = 0;
    eggsBroken = 0;
    timeLeft = 60;
    
    // Update display
    scoreElement.textContent = score;
    eggsCaughtElement.textContent = eggsCaught;
    eggsBrokenElement.textContent = eggsBroken;
    timeLeftElement.textContent = timeLeft;
    
    // Clear any existing eggs
    eggs.forEach(egg => {
        if (egg.element.parentNode) egg.element.remove();
    });
    eggs = [];
    
    // Enable/disable buttons
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    difficultySelect.disabled = true;
    
    // Set difficulty
    difficulty = difficultySelect.value;
    
    // Create eggs at intervals based on difficulty
    let eggIntervalTime;
    switch(difficulty) {
        case 'easy': eggIntervalTime = 1500; break;
        case 'hard': eggIntervalTime = 500; break;
        default: eggIntervalTime = 1000; break; // medium
    }
    
    eggInterval = setInterval(createEgg, eggIntervalTime);
    
    // Update game state
    gameLoop = setInterval(updateEggs, 50);
    
    // Update timer
    timeInterval = setInterval(updateTimer, 1000);
}

// Pause game
function pauseGame() {
    if (!gameActive) return;
    
    gamePaused = !gamePaused;
    
    if (gamePaused) {
        pauseBtn.innerHTML = '<i class="fas fa-play-circle"></i> Resume';
        gameMessage.style.display = 'flex';
        gameMessage.innerHTML = `
            <h2>Game Paused</h2>
            <p>Click "Resume" to continue playing</p>
            <button id="resumeBtn" class="btn-primary">
                <i class="fas fa-play-circle"></i> Resume
            </button>
        `;
        
        // Add event listener to resume button
        setTimeout(() => {
            const resumeBtn = document.getElementById('resumeBtn');
            if (resumeBtn) {
                resumeBtn.addEventListener('click', pauseGame);
            }
        }, 100);
    } else {
        pauseBtn.innerHTML = '<i class="fas fa-pause-circle"></i> Pause';
        gameMessage.style.display = 'none';
    }
}

// End game
function endGame() {
    gameActive = false;
    gamePaused = false;
    
    // Clear intervals
    clearInterval(eggInterval);
    clearInterval(gameLoop);
    clearInterval(timeInterval);
    
    // Enable/disable buttons
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    difficultySelect.disabled = false;
    
    // Show game over message
    gameMessage.style.display = 'flex';
    gameMessage.innerHTML = `
        <h2>Game Over!</h2>
        <p>Final Score: <strong>${score}</strong> points</p>
        <p>Eggs Caught: ${eggsCaught} | Eggs Broken: ${eggsBroken}</p>
        <button id="playAgainBtn" class="btn-primary">
            <i class="fas fa-redo"></i> Play Again
        </button>
    `;
    
    // Add event listener to play again button
    setTimeout(() => {
        const playAgainBtn = document.getElementById('playAgainBtn');
        if (playAgainBtn) {
            playAgainBtn.addEventListener('click', startGame);
        }
    }, 100);
    
    // Update high scores
    updateHighScores(score);
}

// Reset game
function resetGame() {
    gameActive = false;
    gamePaused = false;
    
    // Clear intervals
    clearInterval(eggInterval);
    clearInterval(gameLoop);
    clearInterval(timeInterval);
    
    // Enable/disable buttons
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    difficultySelect.disabled = false;
    
    // Reset display
    score = 0;
    eggsCaught = 0;
    eggsBroken = 0;
    timeLeft = 60;
    
    scoreElement.textContent = score;
    eggsCaughtElement.textContent = eggsCaught;
    eggsBrokenElement.textContent = eggsBroken;
    timeLeftElement.textContent = timeLeft;
    
    // Clear any existing eggs
    eggs.forEach(egg => {
        if (egg.element.parentNode) egg.element.remove();
    });
    eggs = [];
    
    // Clear any egg pieces
    const eggPieces = document.querySelectorAll('.egg-piece');
    eggPieces.forEach(piece => {
        if (piece.parentNode) piece.remove();
    });
    
    // Show start message
    gameMessage.style.display = 'flex';
    gameMessage.innerHTML = `
        <h2>Ready to Play?</h2>
        <p>Click "Start Game" to begin catching eggs!</p>
        <button id="startFromMessage" class="btn-primary">
            <i class="fas fa-play-circle"></i> Start Game
        </button>
    `;
    
    // Add event listener to start button
    setTimeout(() => {
        const startFromMessageBtn = document.getElementById('startFromMessage');
        if (startFromMessageBtn) {
            startFromMessageBtn.addEventListener('click', startGame);
        }
    }, 100);
}

// Update high scores
function updateHighScores(newScore) {
    // Get current high scores from localStorage or use defaults
    let highScores = JSON.parse(localStorage.getItem('eggGameHighScores')) || [
        { name: 'Player 1', score: 250 },
        { name: 'Player 2', score: 180 },
        { name: 'Player 3', score: 150 }
    ];
    
    // Check if new score qualifies for high scores
    if (newScore > highScores[highScores.length - 1].score) {
        // Ask for player name
        const playerName = prompt(`Congratulations! You got a high score of ${newScore}! Enter your name:`);
        
        if (playerName) {
            // Add new score
            highScores.push({ name: playerName, score: newScore });
            
            // Sort descending by score
            highScores.sort((a, b) => b.score - a.score);
            
            // Keep only top 5
            highScores = highScores.slice(0, 5);
            
            // Save to localStorage
            localStorage.setItem('eggGameHighScores', JSON.stringify(highScores));
            
            // Update display
            updateHighScoresDisplay();
        }
    }
}

// Update high scores display
function updateHighScoresDisplay() {
    const highScores = JSON.parse(localStorage.getItem('eggGameHighScores')) || [
        { name: 'Player 1', score: 250 },
        { name: 'Player 2', score: 180 },
        { name: 'Player 3', score: 150 }
    ];
    
    const scoresList = document.getElementById('scoresList');
    scoresList.innerHTML = '';
    
    highScores.forEach((entry, index) => {
        const scoreEntry = document.createElement('div');
        scoreEntry.className = 'score-entry';
        scoreEntry.textContent = `${index + 1}. ${entry.name}: ${entry.score} points`;
        scoresList.appendChild(scoreEntry);
    });
}

// Event listeners
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', pauseGame);
resetBtn.addEventListener('click', resetGame);
startFromMessageBtn.addEventListener('click', startGame);

// Initialize the game
initializeBasket();
updateHighScoresDisplay();

// Handle window resize
window.addEventListener('resize', initializeBasket);