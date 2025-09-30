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
        this.theme = this.loadTheme();
        this.init();
    }

    init() {
        this.applyTheme();
        this.setupEventListeners();
        this.renderHabits();
        this.updateStats();
    }

    getTemplates() {
        return [
            { name: 'Morning Exercise', icon: '🏃', color: '#10b981', category: 'health' },
            { name: 'Read 30 Minutes', icon: '📚', color: '#3b82f6', category: 'learning' },
            { name: 'Meditate', icon: '🧘', color: '#8b5cf6', category: 'mindfulness' },
            { name: 'Drink Water', icon: '💧', color: '#14b8a6', category: 'health' },
            { name: 'Journal', icon: '✍️', color: '#f59e0b', category: 'creative' },
            { name: 'Sleep 8 Hours', icon: '😴', color: '#6366f1', category: 'health' },
            { name: 'Learn Something New', icon: '🎯', color: '#ec4899', category: 'learning' },
            { name: 'Practice Gratitude', icon: '🙏', color: '#10b981', category: 'mindfulness' }
        ];
    }

    setupEventListeners() {
        // Navigation
        document.getElementById('viewDashboard').addEventListener('click', () => this.switchView('dashboard'));
        document.getElementById('viewAnalytics').addEventListener('click', () => this.switchView('analytics'));
        document.getElementById('exportData').addEventListener('click', () => this.exportData());
        document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());

        // Habit Modal
        const modal = document.getElementById('habitModal');
        const addBtn = document.getElementById('addHabitBtn');
        const closeBtn = document.querySelector('.close');
        const saveBtn = document.getElementById('saveHabitBtn');
        const input = document.getElementById('habitInput');

        addBtn.addEventListener('click', () => {
            modal.classList.add('active');
            input.focus();
        });

        closeBtn.addEventListener('click', () => {
            modal.classList.remove('active');
            this.resetModal();
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
                this.resetModal();
            }
        });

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

        // Category
        document.getElementById('habitCategory').addEventListener('change', (e) => {
            this.selectedCategory = e.target.value;
        });

        // Intensity Modal
        const intensityModal = document.getElementById('intensityModal');
        const closeIntensity = document.querySelector('.close-intensity');

        closeIntensity.addEventListener('click', () => {
            intensityModal.classList.remove('active');
        });

        intensityModal.addEventListener('click', (e) => {
            if (e.target === intensityModal) {
                intensityModal.classList.remove('active');
            }
        });

        document.querySelectorAll('.intensity-option').forEach(option => {
            option.addEventListener('click', () => {
                const intensity = parseInt(option.dataset.intensity);
                const radio = option.querySelector('input[type="radio"]');
                radio.checked = true;
                this.setIntensity(this.currentHabitId, this.currentDate, intensity);
                intensityModal.classList.remove('active');
            });
        });

        // Template Modal
        const templateModal = document.getElementById('templateModal');
        const useTemplateBtn = document.getElementById('useTemplate');
        const closeTemplate = document.querySelector('.close-template');

        if (useTemplateBtn) {
            useTemplateBtn.addEventListener('click', () => {
                this.showTemplates();
                templateModal.classList.add('active');
            });
        }

        closeTemplate.addEventListener('click', () => {
            templateModal.classList.remove('active');
        });

        templateModal.addEventListener('click', (e) => {
            if (e.target === templateModal) {
                templateModal.classList.remove('active');
            }
        });
    }

    switchView(view) {
        this.currentView = view;
        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));

        if (view === 'dashboard') {
            document.getElementById('dashboardView').classList.add('active');
            document.getElementById('viewDashboard').classList.add('active');
        } else if (view === 'analytics') {
            document.getElementById('analyticsView').classList.add('active');
            document.getElementById('viewAnalytics').classList.add('active');
            this.renderAnalytics();
        }
    }

    resetModal() {
        document.getElementById('habitInput').value = '';
        document.getElementById('habitDescription').value = '';
        document.getElementById('habitCategory').value = 'health';
        this.selectedColor = '#6366f1';
        this.selectedIcon = '🎯';
        this.selectedCategory = 'health';
        document.querySelectorAll('.color-option').forEach(o => o.classList.remove('selected'));
        document.querySelectorAll('.icon-option').forEach(o => o.classList.remove('selected'));
        document.querySelector('.color-option[data-color="#6366f1"]').classList.add('selected');
        document.querySelector('.icon-option[data-icon="🎯"]').classList.add('selected');
    }

    addHabit() {
        const input = document.getElementById('habitInput');
        const habitName = input.value.trim();
        const description = document.getElementById('habitDescription').value.trim();

        if (!habitName) {
            alert('Please enter a habit name');
            return;
        }

        const habit = {
            id: Date.now(),
            name: habitName,
            description: description,
            color: this.selectedColor,
            icon: this.selectedIcon,
            category: this.selectedCategory,
            completions: {}, // { 'YYYY-MM-DD': { intensity: 1-4, note: '' } }
            createdAt: new Date().toISOString()
        };

        this.habits.push(habit);
        this.saveHabits();
        this.renderHabits();
        this.updateStats();
        
        document.getElementById('habitModal').classList.remove('active');
        this.resetModal();
    }

    addFromTemplate(template) {
        const habit = {
            id: Date.now(),
            name: template.name,
            description: '',
            color: template.color,
            icon: template.icon,
            category: template.category,
            completions: {},
            createdAt: new Date().toISOString()
        };

        this.habits.push(habit);
        this.saveHabits();
        this.renderHabits();
        this.updateStats();
        document.getElementById('templateModal').classList.remove('active');
    }

    showTemplates() {
        const grid = document.getElementById('templateGrid');
        grid.innerHTML = '';

        this.templates.forEach(template => {
            const item = document.createElement('div');
            item.className = 'template-item';
            item.innerHTML = `
                <div class="template-icon">${template.icon}</div>
                <div class="template-name">${template.name}</div>
                <div class="template-desc">${template.category}</div>
            `;
            item.onclick = () => this.addFromTemplate(template);
            grid.appendChild(item);
        });
    }

    deleteHabit(habitId) {
        if (confirm('Are you sure you want to delete this habit? All data will be lost.')) {
            this.habits = this.habits.filter(h => h.id !== habitId);
            this.saveHabits();
            this.renderHabits();
            this.updateStats();
        }
    }

    openIntensityModal(habitId, dateString) {
        const habit = this.habits.find(h => h.id === habitId);
        if (!habit) return;

        this.currentHabitId = habitId;
        this.currentDate = dateString;

        document.getElementById('intensityHabitName').textContent = habit.name;
        document.getElementById('intensityDate').textContent = new Date(dateString).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        const completion = habit.completions[dateString];
        document.getElementById('dayNote').value = completion?.note || '';

        // Pre-select the current intensity level
        const currentIntensity = completion?.intensity || 0;
        document.querySelectorAll('.intensity-option input[type="radio"]').forEach(radio => {
            radio.checked = (parseInt(radio.value) === currentIntensity);
        });

        document.getElementById('intensityModal').classList.add('active');
    }

    setIntensity(habitId, dateString, intensity) {
        const habit = this.habits.find(h => h.id === habitId);
        if (!habit) return;

        const note = document.getElementById('dayNote').value.trim();

        if (intensity === 0) {
            delete habit.completions[dateString];
        } else {
            habit.completions[dateString] = { intensity, note };
        }

        this.saveHabits();
        this.renderHabits();
        this.updateStats();
    }

    getYearDates() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const startDate = new Date(today);
        startDate.setDate(today.getDate() - 364);
        
        const dayOfWeek = startDate.getDay();
        startDate.setDate(startDate.getDate() - dayOfWeek);
        
        const weeks = [];
        let currentWeek = [];
        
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
            const total = Object.keys(habit.completions || {}).length;
            habitStats.textContent = `🔥 ${streak} day streak • ✅ ${total} total`;

            if (habit.category) {
                const category = document.createElement('div');
                category.className = 'habit-category';
                category.textContent = habit.category;
                habitDetails.appendChild(habitName);
                habitDetails.appendChild(category);
                habitDetails.appendChild(habitStats);
            } else {
                habitDetails.appendChild(habitName);
                habitDetails.appendChild(habitStats);
            }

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
                // Calculate position: (tile width 14px + gap 3px) = 17px per week
                monthLabel.style.marginLeft = `${month.weekIndex * 17}px`;
                monthLabel.style.minWidth = '50px';
                gridMonths.appendChild(monthLabel);
            });

            // Grid container
            const gridContainer = document.createElement('div');
            gridContainer.className = 'grid-container';

            // Day labels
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
                    const completion = habit.completions?.[dateString];
                    const isFuture = date > today;

                    const tile = document.createElement('div');
                    tile.className = 'grid-tile';
                    
                    if (completion) {
                        tile.classList.add('completed');
                        tile.classList.add(`intensity-${completion.intensity}`);
                        tile.style.background = habit.color || '#6366f1';
                        tile.style.color = habit.color || '#6366f1';
                    }
                    
                    if (isFuture) tile.classList.add('future');

                    // Tooltip
                    const dateStr = date.toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric',
                        year: 'numeric'
                    });
                    const tooltipText = completion 
                        ? `${dateStr} - Intensity: ${completion.intensity}/4${completion.note ? ' 📝' : ''}`
                        : dateStr;
                    tile.setAttribute('data-date', tooltipText);

                    if (!isFuture) {
                        tile.onclick = () => this.openIntensityModal(habit.id, dateString);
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
        if (!habit.completions || Object.keys(habit.completions).length === 0) return 0;

        let streak = 0;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        let checkDate = new Date(today);

        for (let i = 0; i < 365; i++) {
            const dateString = this.formatDate(checkDate);
            if (habit.completions[dateString]) {
                streak++;
                checkDate.setDate(checkDate.getDate() - 1);
            } else {
                break;
            }
        }

        return streak;
    }

    updateStats() {
        const today = this.formatDate(new Date());
        
        // Total habits
        document.getElementById('totalHabits').textContent = this.habits.length;

        // Completed today
        const completedToday = this.habits.filter(h => h.completions?.[today]).length;
        document.getElementById('completedToday').textContent = completedToday;

        // Total streak days
        let totalStreak = 0;
        this.habits.forEach(habit => {
            totalStreak += this.calculateStreak(habit);
        });
        document.getElementById('totalStreak').textContent = totalStreak;

        // Completion rate (last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        
        let totalPossible = this.habits.length * 30;
        let totalCompleted = 0;

        this.habits.forEach(habit => {
            for (let i = 0; i < 30; i++) {
                const date = new Date();
                date.setDate(date.getDate() - i);
                const dateString = this.formatDate(date);
                if (habit.completions?.[dateString]) {
                    totalCompleted++;
                }
            }
        });

        const rate = totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0;
        document.getElementById('completionRate').textContent = `${rate}%`;
    }

    renderAnalytics() {
        this.renderBestDays();
        this.renderHabitPerformance();
        this.renderInsights();
    }

    renderBestDays() {
        const container = document.getElementById('bestDays');
        const dayStats = {};

        this.habits.forEach(habit => {
            Object.keys(habit.completions || {}).forEach(dateString => {
                const date = new Date(dateString);
                const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
                dayStats[dayName] = (dayStats[dayName] || 0) + 1;
            });
        });

        const sorted = Object.entries(dayStats).sort((a, b) => b[1] - a[1]);
        
        container.innerHTML = sorted.map(([day, count]) => `
            <div style="display: flex; justify-content: space-between; padding: 0.75rem; background: var(--glass); border-radius: 0.5rem; margin-bottom: 0.5rem;">
                <span>${day}</span>
                <span style="font-weight: 600; color: var(--primary-solid);">${count} completions</span>
            </div>
        `).join('');
    }

    renderHabitPerformance() {
        const container = document.getElementById('habitPerformance');
        
        const performance = this.habits.map(habit => {
            const total = Object.keys(habit.completions || {}).length;
            const streak = this.calculateStreak(habit);
            return { name: habit.name, total, streak, icon: habit.icon };
        }).sort((a, b) => b.total - a.total);

        container.innerHTML = performance.map(h => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem; background: var(--glass); border-radius: 0.5rem; margin-bottom: 0.5rem;">
                <div style="display: flex; align-items: center; gap: 0.75rem;">
                    <span style="font-size: 1.5rem;">${h.icon}</span>
                    <span>${h.name}</span>
                </div>
                <div style="text-align: right;">
                    <div style="font-weight: 600; color: var(--primary-solid);">${h.total} days</div>
                    <div style="font-size: 0.8rem; color: var(--text-secondary);">${h.streak} streak</div>
                </div>
            </div>
        `).join('');
    }

    renderInsights() {
        const container = document.getElementById('insights');
        const insights = [];

        // Total completions
        let totalCompletions = 0;
        this.habits.forEach(h => totalCompletions += Object.keys(h.completions || {}).length);
        insights.push(`🎉 You've completed habits ${totalCompletions} times!`);

        // Best habit
        const best = this.habits.reduce((max, h) => 
            Object.keys(h.completions || {}).length > Object.keys(max.completions || {}).length ? h : max
        , this.habits[0] || {});
        
        if (best.name) {
            insights.push(`⭐ "${best.name}" is your most consistent habit!`);
        }

        // Longest streak
        const maxStreak = Math.max(...this.habits.map(h => this.calculateStreak(h)));
        if (maxStreak > 0) {
            insights.push(`🔥 Your longest streak is ${maxStreak} days!`);
        }

        container.innerHTML = insights.map(insight => `
            <div style="padding: 1rem; background: var(--glass); border-radius: 0.5rem; margin-bottom: 0.75rem; border-left: 3px solid var(--primary-solid);">
                ${insight}
            </div>
        `).join('');
    }

    exportData() {
        // Ask for confirmation first
        if (!confirm('Are you sure you want to download your habit data as an Excel file?')) {
            return;
        }

        // Create CSV data (Excel can open CSV files)
        let csvContent = 'Habit Name,Category,Icon,Color,Date,Intensity,Note\n';

        this.habits.forEach(habit => {
            const habitName = `"${habit.name}"`;
            const category = habit.category || 'N/A';
            const icon = habit.icon || '';
            const color = habit.color || '';

            if (habit.completions && Object.keys(habit.completions).length > 0) {
                // Export each completion as a row
                Object.entries(habit.completions).forEach(([date, completion]) => {
                    const intensity = completion.intensity || 0;
                    const note = `"${(completion.note || '').replace(/"/g, '""')}"`;
                    csvContent += `${habitName},${category},${icon},${color},${date},${intensity},${note}\n`;
                });
            } else {
                // Export habit even if no completions
                csvContent += `${habitName},${category},${icon},${color},N/A,0,""\n`;
            }
        });

        // Create blob and download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const dateStr = new Date().toISOString().split('T')[0];
        a.download = `habitflow-export-${dateStr}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        alert('✅ Data exported successfully as CSV (Excel format)!');
    }

    formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    saveHabits() {
        localStorage.setItem('habitflow-habits', JSON.stringify(this.habits));
    }

    loadHabits() {
        const saved = localStorage.getItem('habitflow-habits');
        return saved ? JSON.parse(saved) : [];
    }

    toggleTheme() {
        this.theme = this.theme === 'light' ? 'dark' : 'light';
        this.applyTheme();
        this.saveTheme();
    }

    applyTheme() {
        const themeIcon = document.querySelector('.theme-icon');
        if (this.theme === 'dark') {
            document.body.classList.add('dark-theme');
            if (themeIcon) themeIcon.textContent = '☀️';
        } else {
            document.body.classList.remove('dark-theme');
            if (themeIcon) themeIcon.textContent = '🌙';
        }
    }

    saveTheme() {
        localStorage.setItem('habitflow-theme', this.theme);
    }

    loadTheme() {
        return localStorage.getItem('habitflow-theme') || 'light';
    }
}

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new HabitTracker();
});
