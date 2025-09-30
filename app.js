// HabitFlow - Advanced Habit Tracker
class HabitTracker {
    constructor() {
        this.habits = this.loadHabits();
        this.selectedColor = '#6366f1';
        this.selectedIcon = '🎯';
        this.selectedCategory = 'health';
        this.currentView = 'dashboard';
        this.currentHabitId = null;
        this.currentDate = null;
        this.templates = this.getTemplates();
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderHabits();
        this.updateStats();
    }

    setupEventListeners() {
        const modal = document.getElementById('habitModal');
        const addBtn = document.getElementById('addHabitBtn');
        const closeBtn = document.querySelector('.close');
        const saveBtn = document.getElementById('saveHabitBtn');
        const input = document.getElementById('habitInput');

        // Open modal
        addBtn.addEventListener('click', () => {
            modal.classList.add('active');
            input.focus();
        });

        // Close modal
        closeBtn.addEventListener('click', () => {
            modal.classList.remove('active');
            this.resetModal();
        });

        // Close on outside click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
                this.resetModal();
            }
        });

        // Save habit
        saveBtn.addEventListener('click', () => this.addHabit());
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addHabit();
        });

        // Color picker
        document.querySelectorAll('.color-option').forEach(option => {
            option.addEventListener('click', () => {
                document.querySelectorAll('.color-option').forEach(o => o.classList.remove('selected'));
                option.classList.add('selected');
                this.selectedColor = option.dataset.color;
            });
        });

        // Icon picker
        document.querySelectorAll('.icon-option').forEach(option => {
            option.addEventListener('click', () => {
                document.querySelectorAll('.icon-option').forEach(o => o.classList.remove('selected'));
                option.classList.add('selected');
                this.selectedIcon = option.dataset.icon;
            });
        });
    }

    resetModal() {
        document.getElementById('habitInput').value = '';
        this.selectedColor = '#6366f1';
        this.selectedIcon = '🎯';
        document.querySelectorAll('.color-option').forEach(o => o.classList.remove('selected'));
        document.querySelectorAll('.icon-option').forEach(o => o.classList.remove('selected'));
        document.querySelector('.color-option[data-color="#6366f1"]').classList.add('selected');
        document.querySelector('.icon-option[data-icon="🎯"]').classList.add('selected');
    }

    addHabit() {
        const input = document.getElementById('habitInput');
        const habitName = input.value.trim();

        if (!habitName) {
            alert('Please enter a habit name');
            return;
        }

        const habit = {
            id: Date.now(),
            name: habitName,
            color: this.selectedColor,
            icon: this.selectedIcon,
            completedDates: [],
            createdAt: new Date().toISOString()
        };

        this.habits.push(habit);
        this.saveHabits();
        this.renderHabits();
        
        // Close modal and reset
        document.getElementById('habitModal').classList.remove('active');
        this.resetModal();
    }

    deleteHabit(habitId) {
        if (confirm('Are you sure you want to delete this habit?')) {
            this.habits = this.habits.filter(h => h.id !== habitId);
            this.saveHabits();
            this.renderHabits();
        }
    }

    toggleDay(habitId, dateString) {
        const habit = this.habits.find(h => h.id === habitId);
        if (!habit) return;

        const index = habit.completedDates.indexOf(dateString);
        if (index > -1) {
            habit.completedDates.splice(index, 1);
        } else {
            habit.completedDates.push(dateString);
        }

        this.saveHabits();
        this.renderHabits();
    }

    getYearDates() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        // Start from 52 weeks ago (1 year)
        const startDate = new Date(today);
        startDate.setDate(today.getDate() - 364);
        
        // Adjust to start on Sunday
        const dayOfWeek = startDate.getDay();
        startDate.setDate(startDate.getDate() - dayOfWeek);
        
        const dates = [];
        const weeks = [];
        let currentWeek = [];
        
        // Generate 53 weeks of dates
        for (let i = 0; i < 371; i++) {
            const date = new Date(startDate);
            date.setDate(startDate.getDate() + i);
            
            currentWeek.push(date);
            
            if (currentWeek.length === 7) {
                weeks.push(currentWeek);
                currentWeek = [];
            }
        }
        
        if (currentWeek.length > 0) {
            weeks.push(currentWeek);
        }
        
        return weeks;
    }

    getMonthLabels(weeks) {
        const months = [];
        let lastMonth = -1;
        
        weeks.forEach((week, weekIndex) => {
            const firstDay = week[0];
            const month = firstDay.getMonth();
            
            if (month !== lastMonth && weekIndex > 0) {
                months.push({
                    name: firstDay.toLocaleDateString('en-US', { month: 'short' }),
                    weekIndex: weekIndex
                });
                lastMonth = month;
            }
        });
        
        return months;
    }

    renderHabits() {
        const container = document.getElementById('habitsContainer');
        const emptyState = document.getElementById('emptyState');

        if (this.habits.length === 0) {
            container.style.display = 'none';
            emptyState.style.display = 'block';
            return;
        }

        container.style.display = 'flex';
        emptyState.style.display = 'none';
        container.innerHTML = '';

        const weeks = this.getYearDates();
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        this.habits.forEach(habit => {
            const habitCard = document.createElement('div');
            habitCard.className = 'habit-card';

            // Header
            const habitHeader = document.createElement('div');
            habitHeader.className = 'habit-header';

            const habitInfo = document.createElement('div');
            habitInfo.className = 'habit-info';

            const habitIcon = document.createElement('div');
            habitIcon.className = 'habit-icon';
            habitIcon.textContent = habit.icon || '🎯';
            habitIcon.style.background = habit.color || '#6366f1';

            const habitDetails = document.createElement('div');
            habitDetails.className = 'habit-details';

            const habitName = document.createElement('div');
            habitName.className = 'habit-name';
            habitName.textContent = habit.name;

            const habitStats = document.createElement('div');
            habitStats.className = 'habit-stats';
            const streak = this.calculateStreak(habit);
            const total = habit.completedDates.length;
            habitStats.textContent = `${streak} day streak • ${total} total`;

            habitDetails.appendChild(habitName);
            habitDetails.appendChild(habitStats);
            habitInfo.appendChild(habitIcon);
            habitInfo.appendChild(habitDetails);

            const habitActions = document.createElement('div');
            habitActions.className = 'habit-actions';

            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'btn-delete';
            deleteBtn.textContent = 'Delete';
            deleteBtn.onclick = () => this.deleteHabit(habit.id);

            habitActions.appendChild(deleteBtn);
            habitHeader.appendChild(habitInfo);
            habitHeader.appendChild(habitActions);

            // Grid
            const habitGrid = document.createElement('div');
            habitGrid.className = 'habit-grid';

            // Month labels
            const months = this.getMonthLabels(weeks);
            const gridMonths = document.createElement('div');
            gridMonths.className = 'grid-months';
            
            months.forEach(month => {
                const monthLabel = document.createElement('div');
                monthLabel.className = 'month-label';
                monthLabel.textContent = month.name;
                monthLabel.style.marginLeft = `${month.weekIndex * 15}px`;
                gridMonths.appendChild(monthLabel);
            });

            // Grid container
            const gridContainer = document.createElement('div');
            gridContainer.className = 'grid-container';

            // Day labels (Sun, Mon, etc.)
            const gridDaysLabel = document.createElement('div');
            gridDaysLabel.className = 'grid-days-label';
            ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach(day => {
                const dayLabel = document.createElement('div');
                dayLabel.className = 'day-label';
                dayLabel.textContent = day;
                gridDaysLabel.appendChild(dayLabel);
            });

            // Weeks grid
            const gridWeeks = document.createElement('div');
            gridWeeks.className = 'grid-weeks';

            weeks.forEach(week => {
                const gridWeek = document.createElement('div');
                gridWeek.className = 'grid-week';

                week.forEach(date => {
                    const dateString = this.formatDate(date);
                    const isCompleted = habit.completedDates.includes(dateString);
                    const isFuture = date > today;

                    const tile = document.createElement('div');
                    tile.className = 'grid-tile';
                    if (isCompleted) tile.classList.add('completed');
                    if (isFuture) tile.classList.add('future');

                    // Set color intensity based on completion
                    if (isCompleted) {
                        tile.style.background = habit.color || '#6366f1';
                    }

                    // Tooltip
                    const dateStr = date.toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric',
                        year: 'numeric'
                    });
                    tile.setAttribute('data-date', `${dateStr}${isCompleted ? ' ✓' : ''}`);

                    if (!isFuture) {
                        tile.onclick = () => this.toggleDay(habit.id, dateString);
                    }

                    gridWeek.appendChild(tile);
                });

                gridWeeks.appendChild(gridWeek);
            });

            gridContainer.appendChild(gridDaysLabel);
            gridContainer.appendChild(gridWeeks);
            habitGrid.appendChild(gridMonths);
            habitGrid.appendChild(gridContainer);

            habitCard.appendChild(habitHeader);
            habitCard.appendChild(habitGrid);
            container.appendChild(habitCard);
        });
    }

    calculateStreak(habit) {
        if (habit.completedDates.length === 0) return 0;

        let streak = 0;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        let checkDate = new Date(today);

        for (let i = 0; i < 365; i++) {
            const dateString = this.formatDate(checkDate);
            const isCompleted = habit.completedDates.includes(dateString);

            if (isCompleted) {
                streak++;
                checkDate.setDate(checkDate.getDate() - 1);
            } else {
                break;
            }
        }

        return streak;
    }

    formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    saveHabits() {
        localStorage.setItem('habits', JSON.stringify(this.habits));
    }

    loadHabits() {
        const saved = localStorage.getItem('habits');
        return saved ? JSON.parse(saved) : [];
    }
}

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new HabitTracker();
});
