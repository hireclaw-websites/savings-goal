/**
 * SavingsGoal - Track progress toward a savings goal
 * Features: Goal setting, progress tracking, milestone celebrations
 */

// State management
let savingsData = {
    goalName: '',
    targetAmount: 0,
    currentAmount: 0,
    monthlyContribution: 0,
    history: [],
    milestonesReached: []
};

// Milestone percentages
const MILESTONES = [25, 50, 75, 100];

// DOM Elements
const setupSection = document.getElementById('setup-section');
const dashboardSection = document.getElementById('dashboard-section');
const celebrationOverlay = document.getElementById('celebration-overlay');

// Initialize
function init() {
    loadData();
    setupEventListeners();
    updateUI();
}

// Load data from localStorage
function loadData() {
    const saved = localStorage.getItem('savingsGoalData');
    if (saved) {
        savingsData = JSON.parse(saved);
    }
}

// Save data to localStorage
function saveData() {
    localStorage.setItem('savingsGoalData', JSON.stringify(savingsData));
}

// Setup event listeners
function setupEventListeners() {
    // Set goal button
    document.getElementById('set-goal-btn').addEventListener('click', setGoal);
    
    // Edit goal button
    document.getElementById('edit-goal-btn').addEventListener('click', editGoal);
    
    // Add savings button
    document.getElementById('add-savings-btn').addEventListener('click', addSavings);
    
    // Close celebration button
    document.getElementById('close-celebration').addEventListener('click', closeCelebration);
    
    // Enter key support
    document.getElementById('add-amount').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addSavings();
    });
}

// Set initial goal
function setGoal() {
    const goalName = document.getElementById('goal-name').value.trim();
    const targetAmount = parseFloat(document.getElementById('target-amount').value);
    const monthlyContribution = parseFloat(document.getElementById('monthly-contribution').value);
    
    if (!goalName || isNaN(targetAmount) || targetAmount <= 0) {
        alert('Please enter a valid goal name and target amount.');
        return;
    }
    
    savingsData.goalName = goalName;
    savingsData.targetAmount = targetAmount;
    savingsData.monthlyContribution = isNaN(monthlyContribution) ? 0 : monthlyContribution;
    
    saveData();
    updateUI();
}

// Edit goal (return to setup)
function editGoal() {
    if (confirm('Are you sure you want to edit your goal? Your progress will be kept.')) {
        setupSection.classList.remove('hidden');
        dashboardSection.classList.add('hidden');
        
        // Pre-fill form
        document.getElementById('goal-name').value = savingsData.goalName;
        document.getElementById('target-amount').value = savingsData.targetAmount;
        document.getElementById('monthly-contribution').value = savingsData.monthlyContribution || '';
    }
}

// Add savings
function addSavings() {
    const amountInput = document.getElementById('add-amount');
    const noteInput = document.getElementById('add-note');
    const amount = parseFloat(amountInput.value);
    
    if (isNaN(amount) || amount <= 0) {
        alert('Please enter a valid amount.');
        return;
    }
    
    const oldPercent = getPercentComplete();
    savingsData.currentAmount += amount;
    
    // Add to history
    savingsData.history.unshift({
        amount: amount,
        note: noteInput.value.trim() || 'Savings added',
        date: new Date().toISOString()
    });
    
    saveData();
    updateUI();
    
    // Check for milestones
    const newPercent = getPercentComplete();
    checkMilestones(oldPercent, newPercent);
    
    // Clear inputs
    amountInput.value = '';
    noteInput.value = '';
}

// Get percentage complete
function getPercentComplete() {
    if (savingsData.targetAmount === 0) return 0;
    return Math.min(100, (savingsData.currentAmount / savingsData.targetAmount) * 100);
}

// Check and celebrate milestones
function checkMilestones(oldPercent, newPercent) {
    for (const milestone of MILESTONES) {
        if (oldPercent < milestone && newPercent >= milestone) {
            if (!savingsData.milestonesReached.includes(milestone)) {
                savingsData.milestonesReached.push(milestone);
                saveData();
                showCelebration(milestone);
            }
        }
    }
}

// Show celebration overlay
function showCelebration(milestone) {
    const title = document.getElementById('celebration-title');
    const message = document.getElementById('celebration-message');
    
    const messages = {
        25: { title: '🌟 Quarter Way There!', msg: 'You\'ve saved 25% of your goal. Great start!' },
        50: { title: '🎉 Halfway There!', msg: 'You\'re at 50%! The finish line is in sight!' },
        75: { title: '🚀 Almost There!', msg: '75% complete! You\'re crushing it!' },
        100: { title: '🏆 GOAL REACHED!', msg: `Congratulations! You've reached your goal of ${formatCurrency(savingsData.targetAmount)}!` }
    };
    
    const celebration = messages[milestone];
    title.textContent = celebration.title;
    message.textContent = celebration.msg;
    
    celebrationOverlay.classList.remove('hidden');
    
    // Auto-close after 5 seconds if not 100%
    if (milestone < 100) {
        setTimeout(closeCelebration, 5000);
    }
}

// Close celebration
function closeCelebration() {
    celebrationOverlay.classList.add('hidden');
}

// Update UI
function updateUI() {
    const hasGoal = savingsData.goalName && savingsData.targetAmount > 0;
    
    if (hasGoal) {
        setupSection.classList.add('hidden');
        dashboardSection.classList.remove('hidden');
        
        // Update goal info
        document.getElementById('display-goal-name').textContent = savingsData.goalName;
        document.getElementById('target-display').textContent = formatCurrency(savingsData.targetAmount);
        
        // Update amounts
        document.getElementById('current-amount').textContent = formatCurrency(savingsData.currentAmount);
        document.getElementById('remaining-amount').textContent = formatCurrency(
            Math.max(0, savingsData.targetAmount - savingsData.currentAmount)
        );
        
        // Update percentage
        const percent = getPercentComplete();
        document.getElementById('percent-complete').textContent = Math.floor(percent) + '%';
        document.getElementById('progress-bar').style.width = percent + '%';
        
        // Update monthly rate
        document.getElementById('monthly-rate').textContent = formatCurrency(savingsData.monthlyContribution);
        
        // Update estimated date
        updateEstimatedDate();
        
        // Update milestone message
        updateMilestoneMessage(percent);
        
        // Update history
        updateHistory();
    } else {
        setupSection.classList.remove('hidden');
        dashboardSection.classList.add('hidden');
    }
}

// Update estimated completion date
function updateEstimatedDate() {
    const remaining = savingsData.targetAmount - savingsData.currentAmount;
    
    if (remaining <= 0) {
        document.getElementById('estimated-date').textContent = '🎉 Complete!';
        return;
    }
    
    if (savingsData.monthlyContribution <= 0) {
        document.getElementById('estimated-date').textContent = 'Set monthly rate';
        return;
    }
    
    const monthsNeeded = Math.ceil(remaining / savingsData.monthlyContribution);
    const estimatedDate = new Date();
    estimatedDate.setMonth(estimatedDate.getMonth() + monthsNeeded);
    
    const options = { month: 'short', year: 'numeric' };
    document.getElementById('estimated-date').textContent = estimatedDate.toLocaleDateString('en-US', options);
}

// Update milestone message
function updateMilestoneMessage(percent) {
    const messageEl = document.getElementById('milestone-message');
    
    if (percent >= 100) {
        messageEl.textContent = '🏆 GOAL ACHIEVED! You did it!';
        messageEl.style.color = 'var(--secondary)';
    } else if (percent >= 75) {
        messageEl.textContent = '🚀 So close! Keep pushing!';
    } else if (percent >= 50) {
        messageEl.textContent = '💪 Halfway there! You\'re unstoppable!';
    } else if (percent >= 25) {
        messageEl.textContent = '⭐ Great progress! Keep it up!';
    } else if (percent > 0) {
        messageEl.textContent = '🌱 Every journey starts with a single step!';
    } else {
        messageEl.textContent = '';
    }
}

// Update history list
function updateHistory() {
    const list = document.getElementById('history-list');
    list.innerHTML = '';
    
    if (savingsData.history.length === 0) {
        list.innerHTML = '<li class="history-item"><span class="history-item-note">No savings added yet. Start today! 💪</span></li>';
        return;
    }
    
    savingsData.history.forEach(item => {
        const li = document.createElement('li');
        li.className = 'history-item';
        
        const date = new Date(item.date);
        const dateStr = date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric',
            year: 'numeric'
        });
        
        li.innerHTML = `
            <div class="history-item-info">
                <span class="history-item-date">${dateStr}</span>
                <span class="history-item-note">${escapeHtml(item.note)}</span>
            </div>
            <span class="history-item-amount">+${formatCurrency(item.amount)}</span>
        `;
        
        list.appendChild(li);
    });
}

// Format currency
function formatCurrency(amount) {
    return '$' + amount.toLocaleString('en-US', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    });
}

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Start the app
document.addEventListener('DOMContentLoaded', init);
