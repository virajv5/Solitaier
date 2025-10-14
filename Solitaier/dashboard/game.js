// Solitaire Game Logic
class SolitaireGame {
    constructor() {
        this.deck = [];
        this.foundations = { hearts: [], diamonds: [], clubs: [], spades: [] };
        this.tableau = [[], [], [], [], [], [], []];
        this.stock = [];
        this.waste = [];
        this.selectedCard = null;
        this.selectedPile = null;
        this.moves = [];
        this.moveCount = 0;
        this.startTime = null;
        this.timer = null;
        this.gameWon = false;
        
        this.initializeGame();
    }
    
    initializeGame() {
        this.createDeck();
        this.shuffleDeck();
        this.dealCards();
        this.startTimer();
        this.setupEventListeners();
    }
    
    createDeck() {
        const suits = ['hearts', 'diamonds', 'clubs', 'spades'];
        const values = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
        
        this.deck = [];
        suits.forEach(suit => {
            values.forEach(value => {
                this.deck.push({
                    suit: suit,
                    value: value,
                    color: (suit === 'hearts' || suit === 'diamonds') ? 'red' : 'black',
                    faceUp: false
                });
            });
        });
    }
    
    shuffleDeck() {
        for (let i = this.deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]];
        }
    }
    
    dealCards() {
        // Deal to tableau
        let cardIndex = 0;
        for (let col = 0; col < 7; col++) {
            for (let row = 0; row <= col; row++) {
                const card = this.deck[cardIndex++];
                if (row === col) {
                    card.faceUp = true; // Last card in each column is face up
                }
                this.tableau[col].push(card);
            }
        }
        
        // Remaining cards go to stock
        this.stock = this.deck.slice(cardIndex);
        this.renderGame();
    }
    
    setupEventListeners() {
        // Stock pile click
        document.getElementById('stockPile').addEventListener('click', () => {
            this.drawFromStock();
        });
        
        // Waste pile click
        document.getElementById('wastePile').addEventListener('click', () => {
            this.selectCard('waste', this.waste[this.waste.length - 1]);
        });
        
        // Foundation piles
        document.querySelectorAll('.foundation-pile').forEach(pile => {
            pile.addEventListener('click', (e) => {
                const suit = pile.dataset.suit;
                this.selectPile('foundation', suit);
            });
        });
        
        // Tableau piles
        document.querySelectorAll('.tableau-pile').forEach(pile => {
            pile.addEventListener('click', (e) => {
                const column = parseInt(pile.dataset.column);
                this.selectPile('tableau', column);
            });
        });
        
        // Add drag and drop functionality
        this.setupDragAndDrop();
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.clearSelection();
            } else if (e.key === 'h' || e.key === 'H') {
                this.showHint();
            } else if (e.key === 'u' || e.key === 'U') {
                this.undo();
            } else if (e.key === 'n' || e.key === 'N') {
                this.newGame();
            }
        });
    }
    
    setupDragAndDrop() {
        // Make cards draggable
        document.addEventListener('dragstart', (e) => {
            if (e.target.classList.contains('card')) {
                const cardId = e.target.dataset.cardId;
                const card = this.findCardById(cardId);
                if (card && card.faceUp) {
                    e.dataTransfer.setData('text/plain', JSON.stringify({
                        cardId: cardId,
                        card: card
                    }));
                    e.target.classList.add('dragging');
                }
            }
        });
        
        document.addEventListener('dragend', (e) => {
            e.target.classList.remove('dragging');
        });
        
        // Handle drop zones
        document.addEventListener('dragover', (e) => {
            e.preventDefault();
            if (e.target.closest('.foundation-pile, .tableau-pile, .waste-pile')) {
                e.target.closest('.foundation-pile, .tableau-pile, .waste-pile').classList.add('drag-over');
            }
        });
        
        document.addEventListener('dragleave', (e) => {
            if (e.target.closest('.foundation-pile, .tableau-pile, .waste-pile')) {
                e.target.closest('.foundation-pile, .tableau-pile, .waste-pile').classList.remove('drag-over');
            }
        });
        
        document.addEventListener('drop', (e) => {
            e.preventDefault();
            const dropZone = e.target.closest('.foundation-pile, .tableau-pile, .waste-pile');
            if (dropZone) {
                dropZone.classList.remove('drag-over');
                
                try {
                    const dragData = JSON.parse(e.dataTransfer.getData('text/plain'));
                    const card = dragData.card;
                    
                    if (dropZone.classList.contains('foundation-pile')) {
                        const suit = dropZone.dataset.suit;
                        if (this.canMoveToFoundation(card, suit)) {
                            this.moveCardToFoundation(card, suit);
                        }
                    } else if (dropZone.classList.contains('tableau-pile')) {
                        const column = parseInt(dropZone.dataset.column);
                        if (this.canMoveToTableau(card, this.tableau[column])) {
                            this.moveCardToTableau(card, column);
                        }
                    }
                } catch (error) {
                    console.warn('Invalid drag data:', error);
                }
            }
        });
    }
    
    findCardById(cardId) {
        // Search through all piles to find the card
        for (let suit in this.foundations) {
            const card = this.foundations[suit].find(c => `${c.suit}-${c.value}` === cardId);
            if (card) return card;
        }
        
        for (let col = 0; col < 7; col++) {
            const card = this.tableau[col].find(c => `${c.suit}-${c.value}` === cardId);
            if (card) return card;
        }
        
        const wasteCard = this.waste.find(c => `${c.suit}-${c.value}` === cardId);
        if (wasteCard) return wasteCard;
        
        return null;
    }
    
    moveCardToFoundation(card, suit) {
        // Remove card from source
        this.removeCardFromSource(card);
        
        // Add to foundation
        this.foundations[suit].push(card);
        
        this.moveCount++;
        this.saveMove('move', { card, to: { type: 'foundation', suit } });
        
        this.renderGame();
        this.checkWin();
    }
    
    moveCardToTableau(card, column) {
        // Remove card from source
        this.removeCardFromSource(card);
        
        // Add to tableau
        this.tableau[column].push(card);
        
        this.moveCount++;
        this.saveMove('move', { card, to: { type: 'tableau', column } });
        
        this.renderGame();
    }
    
    removeCardFromSource(card) {
        // Remove from waste
        const wasteIndex = this.waste.indexOf(card);
        if (wasteIndex !== -1) {
            this.waste.splice(wasteIndex, 1);
            return;
        }
        
        // Remove from tableau
        for (let col = 0; col < 7; col++) {
            const cardIndex = this.tableau[col].indexOf(card);
            if (cardIndex !== -1) {
                this.tableau[col] = this.tableau[col].slice(0, cardIndex);
                // Flip the card below if it exists
                if (this.tableau[col].length > 0) {
                    const topCard = this.tableau[col][this.tableau[col].length - 1];
                    if (!topCard.faceUp) {
                        topCard.faceUp = true;
                    }
                }
                return;
            }
        }
    }
    
    drawFromStock() {
        if (this.stock.length === 0) {
            // Reset stock from waste
            this.stock = this.waste.reverse();
            this.waste = [];
            this.stock.forEach(card => card.faceUp = false);
        }
        
        if (this.stock.length > 0) {
            const card = this.stock.pop();
            card.faceUp = true;
            this.waste.push(card);
            this.moveCount++;
            this.saveMove('draw', { card });
        }
        
        this.renderGame();
    }
    
    selectCard(pileType, card) {
        if (!card || !card.faceUp) return;
        
        this.clearSelection();
        this.selectedCard = card;
        this.selectedPile = { type: pileType, card: card };
        
        // Highlight selected card
        this.highlightCard(card);
    }
    
    selectPile(pileType, index) {
        if (!this.selectedCard) return;
        
        let targetPile = null;
        let canMove = false;
        
        if (pileType === 'foundation') {
            targetPile = this.foundations[index];
            canMove = this.canMoveToFoundation(this.selectedCard, index);
        } else if (pileType === 'tableau') {
            targetPile = this.tableau[index];
            canMove = this.canMoveToTableau(this.selectedCard, targetPile);
        }
        
        if (canMove) {
            this.moveCard(this.selectedCard, this.selectedPile, { type: pileType, index });
        }
        
        this.clearSelection();
    }
    
    canMoveToFoundation(card, suit) {
        const foundation = this.foundations[suit];
        if (foundation.length === 0) {
            return card.value === 'A';
        }
        
        const topCard = foundation[foundation.length - 1];
        return card.suit === suit && this.getCardValue(card) === this.getCardValue(topCard) + 1;
    }
    
    canMoveToTableau(card, tableau) {
        if (tableau.length === 0) {
            return card.value === 'K';
        }
        
        const topCard = tableau[tableau.length - 1];
        return card.color !== topCard.color && this.getCardValue(card) === this.getCardValue(topCard) - 1;
    }
    
    moveCard(card, fromPile, toPile) {
        // Remove card from source
        if (fromPile.type === 'waste') {
            this.waste.pop();
        } else if (fromPile.type === 'tableau') {
            const column = fromPile.index;
            const cardIndex = this.tableau[column].indexOf(card);
            this.tableau[column] = this.tableau[column].slice(0, cardIndex);
        }
        
        // Add card to destination
        if (toPile.type === 'foundation') {
            this.foundations[toPile.index].push(card);
        } else if (toPile.type === 'tableau') {
            this.tableau[toPile.index].push(card);
        }
        
        // Flip face-up card if needed
        if (fromPile.type === 'tableau') {
            const column = fromPile.index;
            const pile = this.tableau[column];
            if (pile.length > 0) {
                const topCard = pile[pile.length - 1];
                if (!topCard.faceUp) {
                    topCard.faceUp = true;
                }
            }
        }
        
        this.moveCount++;
        this.saveMove('move', { from: fromPile, to: toPile, card });
        
        this.renderGame();
        this.checkWin();
    }
    
    getCardValue(card) {
        const values = { 'A': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10, 'J': 11, 'Q': 12, 'K': 13 };
        return values[card.value];
    }
    
    saveMove(type, data) {
        this.moves.push({ type, data, timestamp: Date.now() });
    }
    
    undo() {
        if (this.moves.length === 0) return;
        
        const lastMove = this.moves.pop();
        // Implement undo logic based on move type
        // This is a simplified version
        this.renderGame();
        this.updateUndoButton();
    }
    
    showHint() {
        // Simple hint system - find a card that can be moved to foundation
        for (let col = 0; col < 7; col++) {
            const pile = this.tableau[col];
            if (pile.length > 0) {
                const topCard = pile[pile.length - 1];
                if (topCard.faceUp) {
                    for (let suit in this.foundations) {
                        if (this.canMoveToFoundation(topCard, suit)) {
                            this.highlightCard(topCard);
                            setTimeout(() => this.clearSelection(), 2000);
                            return;
                        }
                    }
                }
            }
        }
        
        // Check waste pile
        if (this.waste.length > 0) {
            const topCard = this.waste[this.waste.length - 1];
            for (let suit in this.foundations) {
                if (this.canMoveToFoundation(topCard, suit)) {
                    this.highlightCard(topCard);
                    setTimeout(() => this.clearSelection(), 2000);
                    return;
                }
            }
        }
        
        alert('No moves available!');
    }
    
    highlightCard(card) {
        // Add visual highlight to card
        const cardElement = document.querySelector(`[data-card-id="${card.id}"]`);
        if (cardElement) {
            cardElement.classList.add('selected');
        }
    }
    
    clearSelection() {
        this.selectedCard = null;
        this.selectedPile = null;
        
        // Remove all highlights
        document.querySelectorAll('.card.selected').forEach(card => {
            card.classList.remove('selected');
        });
    }
    
    checkWin() {
        const totalFoundationCards = Object.values(this.foundations).reduce((sum, pile) => sum + pile.length, 0);
        if (totalFoundationCards === 52) {
            this.gameWon = true;
            this.endGame();
        }
    }
    
    endGame() {
        const endTime = Date.now();
        const gameTime = Math.floor((endTime - this.startTime) / 1000);
        
        if (this.timer) {
            clearInterval(this.timer);
        }
        
        // Calculate score
        const score = this.calculateScore(gameTime);
        
        // Show game over modal
        if (window.dashboard) {
            window.dashboard.showGameOverModal(true, gameTime, this.moveCount, score);
        }
    }
    
    calculateScore(time, moves) {
        // Simple scoring system
        const timeBonus = Math.max(0, 1000 - time);
        const moveBonus = Math.max(0, 1000 - this.moveCount);
        return timeBonus + moveBonus;
    }
    
    startTimer() {
        this.startTime = Date.now();
        this.timer = setInterval(() => {
            const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
            document.getElementById('gameTimer').textContent = this.formatTime(elapsed);
        }, 1000);
    }
    
    formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
    
    newGame() {
        // Reset game state
        this.foundations = { hearts: [], diamonds: [], clubs: [], spades: [] };
        this.tableau = [[], [], [], [], [], [], []];
        this.stock = [];
        this.waste = [];
        this.selectedCard = null;
        this.selectedPile = null;
        this.moves = [];
        this.moveCount = 0;
        this.gameWon = false;
        
        if (this.timer) {
            clearInterval(this.timer);
        }
        
        // Reset UI
        document.getElementById('gameTimer').textContent = '00:00';
        document.getElementById('moveCount').textContent = '0';
        this.updateUndoButton();
        
        // Start new game
        this.initializeGame();
    }
    
    updateUndoButton() {
        const undoBtn = document.getElementById('undoBtn');
        undoBtn.disabled = this.moves.length === 0;
    }
    
    renderGame() {
        this.renderStock();
        this.renderWaste();
        this.renderFoundations();
        this.renderTableau();
    }
    
    renderStock() {
        const stockPile = document.getElementById('stockPile');
        stockPile.innerHTML = '';
        
        if (this.stock.length > 0) {
            const card = document.createElement('div');
            card.className = 'card face-down';
            card.innerHTML = '<div class="card-back">♠</div>';
            stockPile.appendChild(card);
        }
    }
    
    renderWaste() {
        const wastePile = document.getElementById('wastePile');
        wastePile.innerHTML = '';
        
        if (this.waste.length > 0) {
            const topCard = this.waste[this.waste.length - 1];
            const card = this.createCardElement(topCard);
            wastePile.appendChild(card);
        }
    }
    
    renderFoundations() {
        Object.keys(this.foundations).forEach(suit => {
            const pile = document.querySelector(`[data-suit="${suit}"] .pile-content`);
            pile.innerHTML = '';
            
            const foundation = this.foundations[suit];
            if (foundation.length > 0) {
                const topCard = foundation[foundation.length - 1];
                const card = this.createCardElement(topCard);
                pile.appendChild(card);
            }
        });
    }
    
    renderTableau() {
        for (let col = 0; col < 7; col++) {
            const pile = document.querySelector(`[data-column="${col}"] .pile-content`);
            pile.innerHTML = '';
            
            this.tableau[col].forEach((card, index) => {
                const cardElement = this.createCardElement(card);
                if (index < this.tableau[col].length - 1) {
                    cardElement.style.marginTop = '-60px';
                }
                pile.appendChild(cardElement);
            });
        }
    }
    
    createCardElement(card) {
        const cardElement = document.createElement('div');
        cardElement.className = `card ${card.color}`;
        cardElement.dataset.cardId = `${card.suit}-${card.value}`;
        
        if (card.faceUp) {
            cardElement.innerHTML = `
                <div class="card-value">${card.value}</div>
                <div class="card-suit">${this.getSuitSymbol(card.suit)}</div>
                <div class="card-suit bottom">${this.getSuitSymbol(card.suit)}</div>
            `;
        } else {
            cardElement.className += ' face-down';
            cardElement.innerHTML = '<div class="card-back">♠</div>';
        }
        
        return cardElement;
    }
    
    getSuitSymbol(suit) {
        const symbols = {
            hearts: '♥',
            diamonds: '♦',
            clubs: '♣',
            spades: '♠'
        };
        return symbols[suit];
    }
}

// Initialize game when dashboard is ready
document.addEventListener('DOMContentLoaded', function() {
    // Game will be initialized when user selects a game type
    window.solitaireGame = null;
    
    // Override the game initialization functions
    window.initializeKlondikeGame = function() {
        window.solitaireGame = new SolitaireGame();
    };
    
    window.initializeSpiderGame = function() {
        // Spider solitaire implementation would go here
        console.log('Spider solitaire not yet implemented');
        alert('Spider solitaire coming soon!');
    };
});
