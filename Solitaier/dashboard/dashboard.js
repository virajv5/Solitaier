// Dashboard functionality
document.addEventListener('DOMContentLoaded', function() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    // Check if user is logged in
    if (!currentUser) {
        window.location.href = '../login/login.html';
        return;
    }
    
    // Initialize dashboard
    initializeDashboard();
    loadUserStats();
    setupEventListeners();
});

function initializeDashboard() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    // Update user info in header
    document.getElementById('userName').textContent = currentUser.name;
    
    // Show game menu by default
    showGameMenu();
}

function loadUserStats() {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const user = users.find(u => u.id === currentUser.id);
    
    if (user) {
        document.getElementById('gamesPlayed').textContent = user.gamesPlayed || 0;
        document.getElementById('gamesWon').textContent = user.gamesWon || 0;
        
        // Calculate win rate
        const winRate = user.gamesPlayed > 0 ? Math.round((user.gamesWon / user.gamesPlayed) * 100) : 0;
        document.getElementById('winRate').textContent = winRate + '%';
        
        // Display best time
        const bestTime = user.bestTime ? formatTime(user.bestTime) : '--:--';
        document.getElementById('bestTime').textContent = bestTime;
        
        // Calculate total time (placeholder - would need to track this)
        document.getElementById('totalTime').textContent = '0h 0m';
    }
}

function setupEventListeners() {
    // Game option clicks
    document.querySelectorAll('.game-option').forEach(option => {
        option.addEventListener('click', function() {
            const gameType = this.dataset.game;
            if (gameType === 'normal') {
                startGame(gameType);
            } else {
                // Show coming soon modal for other games
                showComingSoonModal(gameType);
            }
        });
    });
    
    // Logout button
    document.getElementById('logoutBtn').addEventListener('click', function() {
        showLogoutModal();
    });
    
    // Game controls
    document.getElementById('newGameBtn').addEventListener('click', function() {
        if (window.solitaireGame) {
            window.solitaireGame.newGame();
        }
    });
    
    document.getElementById('undoBtn').addEventListener('click', function() {
        if (window.solitaireGame) {
            window.solitaireGame.undo();
        }
    });
    
    document.getElementById('hintBtn').addEventListener('click', function() {
        if (window.solitaireGame) {
            window.solitaireGame.showHint();
        }
    });
    
    document.getElementById('menuBtn').addEventListener('click', function() {
        showGameMenu();
    });
    
    // Modal controls
    document.getElementById('closeModalBtn').addEventListener('click', function() {
        hideGameOverModal();
    });
    
    document.getElementById('playAgainBtn').addEventListener('click', function() {
        hideGameOverModal();
        showGameMenu();
    });
    
    document.getElementById('backToMenuBtn').addEventListener('click', function() {
        hideGameOverModal();
        showGameMenu();
    });
    
    // Placeholder back to menu button
    const backToMenuFromPlaceholder = document.getElementById('backToMenuFromPlaceholder');
    if (backToMenuFromPlaceholder) {
        backToMenuFromPlaceholder.addEventListener('click', function() {
            showGameMenu();
        });
    }
    
    // Close modal when clicking outside
    document.getElementById('gameOverModal').addEventListener('click', function(e) {
        if (e.target === this) {
            hideGameOverModal();
        }
    });
}

function startGame(gameType) {
    if (gameType === 'normal') {
        // Hide game menu and show game board
        document.getElementById('gameMenu').style.display = 'none';
        document.getElementById('gameBoard').style.display = 'block';
        
        // Update game title
        document.getElementById('gameTitle').textContent = 'Normal Solitaire';
        
        // Initialize the normal solitaire game
        initializeNormalGame();
    } else {
        // Show coming soon modal for other games
        showComingSoonModal(gameType);
    }
}

function showGameMenu() {
    document.getElementById('gameMenu').style.display = 'block';
    document.getElementById('gameBoard').style.display = 'none';
    
    // Reset any existing game
    if (window.solitaireGame) {
        window.solitaireGame = null;
    }
}

function showGameOverModal(won, time, moves, score) {
    const modal = document.getElementById('gameOverModal');
    const title = document.getElementById('gameOverTitle');
    const finalTime = document.getElementById('finalTime');
    const finalMoves = document.getElementById('finalMoves');
    const finalScore = document.getElementById('finalScore');
    
    if (won) {
        title.textContent = 'Congratulations!';
        title.style.color = '#38a169';
    } else {
        title.textContent = 'Game Over';
        title.style.color = '#e53e3e';
    }
    
    finalTime.textContent = formatTime(time);
    finalMoves.textContent = moves;
    finalScore.textContent = score;
    
    modal.classList.add('show');
    
    // Update user stats
    updateUserStats(won, time);
}

function hideGameOverModal() {
    document.getElementById('gameOverModal').classList.remove('show');
}

// Coming soon modal
function showComingSoonModal(gameType) {
    const title = gameType === 'spider' ? 'Spider Solitaire' : 'Klondike Solitaire';
    showModal(
        `${title} Coming Soon`,
        'We\'re putting the finishing touches on the gameplay. Check back soon for the full experience!'
    );
}

function showModal(headerText, bodyText) {
    // Reuse the existing modal shell with temporary content
    const modal = document.getElementById('gameOverModal');
    const title = document.getElementById('gameOverTitle');
    const resultStats = modal.querySelector('.game-result');
    const footer = modal.querySelector('.modal-footer');

    title.textContent = headerText;
    title.style.color = '#2d3748';
    resultStats.innerHTML = `<p style="color:#4a5568;text-align:center;">${bodyText}</p>`;
    footer.innerHTML = `
        <button class="btn btn-primary" id="backToMenuModalBtn">Back to Menu</button>
    `;

    modal.classList.add('show');

    document.getElementById('backToMenuModalBtn').onclick = () => {
        hideGameOverModal();
        showGameMenu();
    };
}

function showLogoutModal() {
    const modal = document.getElementById('gameOverModal');
    const title = document.getElementById('gameOverTitle');
    const resultStats = modal.querySelector('.game-result');
    const footer = modal.querySelector('.modal-footer');

    title.textContent = 'Logout Confirmation';
    title.style.color = '#2d3748';
    resultStats.innerHTML = `
        <div style="text-align:center;">
            <i class="fas fa-sign-out-alt" style="font-size:48px;color:#667eea;margin-bottom:16px;"></i>
            <p style="color:#4a5568;">Are you sure you want to logout?</p>
        </div>
    `;
    footer.innerHTML = `
        <button class="btn btn-secondary" id="cancelLogoutBtn">Cancel</button>
        <button class="btn btn-primary" id="confirmLogoutBtn">Logout</button>
    `;

    modal.classList.add('show');

    document.getElementById('cancelLogoutBtn').onclick = () => {
        hideGameOverModal();
    };

    document.getElementById('confirmLogoutBtn').onclick = () => {
        localStorage.removeItem('currentUser');
        localStorage.removeItem('rememberUser');
        localStorage.removeItem('rememberedEmail');
        window.location.href = '../login/login.html';
    };
}

function updateUserStats(won, time) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    
    if (userIndex !== -1) {
        users[userIndex].gamesPlayed = (users[userIndex].gamesPlayed || 0) + 1;
        
        if (won) {
            users[userIndex].gamesWon = (users[userIndex].gamesWon || 0) + 1;
            
            // Update best time if this is better
            if (!users[userIndex].bestTime || time < users[userIndex].bestTime) {
                users[userIndex].bestTime = time;
            }
        }
        
        localStorage.setItem('users', JSON.stringify(users));
        loadUserStats();
    }
}

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
}

function initializeNormalGame() {
    // Initialize the normal solitaire game
    if (window.solitaireGame) {
        window.solitaireGame = null;
    }
    
    // Create new game instance
    window.solitaireGame = new SolitaireGame();
}

function initializeKlondikeGame() {
    // This will be implemented in game.js
    if (typeof initializeKlondikeGame === 'function') {
        initializeKlondikeGame();
    } else {
        // Placeholder for now
        console.log('Klondike game initialization will be implemented in game.js');
    }
}

function initializeSpiderGame() {
    // This will be implemented in game.js
    if (typeof initializeSpiderGame === 'function') {
        initializeSpiderGame();
    } else {
        // Placeholder for now
        console.log('Spider game initialization will be implemented in game.js');
    }
}

// Utility functions for game integration
window.dashboard = {
    showGameOverModal,
    hideGameOverModal,
    formatTime,
    updateUserStats
};
