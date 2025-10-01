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
        // Chart.js instance for the weekly overview to avoid duplicates on re-render
        this._weeklyChartInstance = null;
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
        this.renderWeeklyOverview();
        this.renderCompletionTrends();
        this.renderBestDays();
        this.renderHabitPerformance();
        this.renderIntensityAnalysis();
        this.renderInsights();
    }

    renderWeeklyOverview() {
        const canvas = document.getElementById('weeklyChart');
        if (!canvas) return;

        // Build last 7 days labels and counts (oldest -> newest)
        const labels = [];
        const counts = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setHours(0, 0, 0, 0);
            d.setDate(d.getDate() - i);
            labels.push(d.toLocaleDateString('en-US', { weekday: 'short' }));
            const key = this.formatDate(d);
            let dayCount = 0;
            this.habits.forEach(h => {
                if (h.completions && h.completions[key]) dayCount += 1;
            });
            counts.push(dayCount);
        }

        // Destroy any existing chart to avoid overlay
        if (this._weeklyChartInstance && typeof this._weeklyChartInstance.destroy === 'function') {
            this._weeklyChartInstance.destroy();
        }

        // Get theme-aware colors
        const isDark = document.body.classList.contains('dark-theme');
        const textColor = isDark ? '#E8EDF5' : '#1A1D29';
        const gridColor = isDark ? 'rgba(47, 51, 66, 0.5)' : 'rgba(232, 237, 245, 0.5)';
        const barColor = isDark ? 'rgba(107, 143, 255, 0.8)' : 'rgba(91, 127, 255, 0.8)';
        const barBorderColor = isDark ? 'rgba(107, 143, 255, 1)' : 'rgba(91, 127, 255, 1)';

        const ctx = canvas.getContext('2d');
        this._weeklyChartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels,
                datasets: [{
                    label: 'Completions',
                    data: counts,
                    backgroundColor: barColor,
                    borderColor: barBorderColor,
                    borderWidth: 1,
                    borderRadius: 6,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                layout: {
                    padding: {
                        top: 10,
                        bottom: 0,
                        left: 0,
                        right: 0
                    }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { 
                            color: textColor,
                            font: { size: 12 },
                            padding: 8
                        }
                    },
                    y: {
                        beginAtZero: true,
                        grid: { 
                            color: gridColor,
                            drawBorder: false
                        },
                        ticks: { 
                            stepSize: 1, 
                            precision: 0, 
                            color: textColor,
                            font: { size: 12 },
                            padding: 8
                        }
                    }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: isDark ? '#252936' : '#FFFFFF',
                        titleColor: textColor,
                        bodyColor: textColor,
                        borderColor: isDark ? '#2F3342' : '#E8EDF5',
                        borderWidth: 1,
                        padding: 12,
                        displayColors: false,
                        callbacks: {
                            label: (ctx) => `${ctx.parsed.y} completion${ctx.parsed.y !== 1 ? 's' : ''}`
                        }
                    }
                }
            }
        });
    }

    renderCompletionTrends() {
        const container = document.getElementById('completionTrends');
        if (!container) return;

        // Compare last 7 days vs previous 7 days
        const last7Days = [];
        const prev7Days = [];
        
        for (let i = 0; i < 7; i++) {
            const d = new Date();
            d.setHours(0, 0, 0, 0);
            d.setDate(d.getDate() - i);
            const key = this.formatDate(d);
            let count = 0;
            this.habits.forEach(h => {
                if (h.completions && h.completions[key]) count++;
            });
            last7Days.push(count);
        }
        
        for (let i = 7; i < 14; i++) {
            const d = new Date();
            d.setHours(0, 0, 0, 0);
            d.setDate(d.getDate() - i);
            const key = this.formatDate(d);
            let count = 0;
            this.habits.forEach(h => {
                if (h.completions && h.completions[key]) count++;
            });
            prev7Days.push(count);
        }

        const lastWeekAvg = (last7Days.reduce((a, b) => a + b, 0) / 7).toFixed(1);
        const prevWeekAvg = (prev7Days.reduce((a, b) => a + b, 0) / 7).toFixed(1);
        const change = ((lastWeekAvg - prevWeekAvg) / (prevWeekAvg || 1) * 100).toFixed(0);
        const isPositive = change >= 0;

        // Calculate completion rate for last 30 days
        let completions30 = 0;
        let possible30 = this.habits.length * 30;
        for (let i = 0; i < 30; i++) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const key = this.formatDate(d);
            this.habits.forEach(h => {
                if (h.completions && h.completions[key]) completions30++;
            });
        }
        const rate30 = possible30 > 0 ? Math.round((completions30 / possible30) * 100) : 0;

        container.innerHTML = `
            <div style="padding: 1rem; background: var(--glass); border-radius: 0.75rem; margin-bottom: 0.75rem;">
                <div style="font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 0.5rem;">Weekly Average</div>
                <div style="display: flex; align-items: baseline; gap: 0.5rem;">
                    <div style="font-size: 2rem; font-weight: 600; color: var(--text-primary);">${lastWeekAvg}</div>
                    <div style="font-size: 0.875rem; color: ${isPositive ? 'var(--success)' : 'var(--danger)'};">
                        ${isPositive ? '↑' : '↓'} ${Math.abs(change)}%
                    </div>
                </div>
                <div style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 0.25rem;">completions per day</div>
            </div>
            <div style="padding: 1rem; background: var(--glass); border-radius: 0.75rem;">
                <div style="font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 0.5rem;">30-Day Success Rate</div>
                <div style="display: flex; align-items: center; gap: 1rem;">
                    <div style="font-size: 2rem; font-weight: 600; color: var(--text-primary);">${rate30}%</div>
                    <div style="flex: 1; height: 8px; background: rgba(0, 0, 0, 0.1); border-radius: 4px; overflow: hidden;">
                        <div style="height: 100%; width: ${rate30}%; background: var(--primary); transition: width 0.3s ease;"></div>
                    </div>
                </div>
            </div>
        `;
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
        
        if (sorted.length === 0) {
            container.innerHTML = '<div style="text-align: center; color: var(--text-secondary); padding: 2rem;">No data yet. Start tracking to see patterns!</div>';
            return;
        }

        container.innerHTML = sorted.map(([day, count]) => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem; background: var(--glass); border-radius: 0.5rem; margin-bottom: 0.5rem;">
                <span style="font-weight: 500;">${day}</span>
                <span style="font-weight: 600; color: var(--primary);">${count}</span>
            </div>
        `).join('');
    }

    renderHabitPerformance() {
        const container = document.getElementById('habitPerformance');
        
        if (this.habits.length === 0) {
            container.innerHTML = '<div style="text-align: center; color: var(--text-secondary); padding: 2rem;">Create habits to see performance data</div>';
            return;
        }

        const performance = this.habits.map(habit => {
            const total = Object.keys(habit.completions || {}).length;
            const streak = this.calculateStreak(habit);
            
            // Calculate last 7 days completion rate
            let last7 = 0;
            for (let i = 0; i < 7; i++) {
                const d = new Date();
                d.setDate(d.getDate() - i);
                const key = this.formatDate(d);
                if (habit.completions && habit.completions[key]) last7++;
            }
            const rate7 = Math.round((last7 / 7) * 100);
            
            return { name: habit.name, total, streak, icon: habit.icon, rate7 };
        }).sort((a, b) => b.total - a.total);

        container.innerHTML = performance.map(h => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem; background: var(--glass); border-radius: 0.5rem; margin-bottom: 0.5rem;">
                <div style="display: flex; align-items: center; gap: 0.75rem; flex: 1;">
                    <span style="font-size: 1.5rem;">${h.icon}</span>
                    <div style="flex: 1;">
                        <div style="font-weight: 500;">${h.name}</div>
                        <div style="font-size: 0.75rem; color: var(--text-secondary);">${h.rate7}% this week</div>
                    </div>
                </div>
                <div style="text-align: right;">
                    <div style="font-weight: 600; color: var(--primary);">${h.total}</div>
                    <div style="font-size: 0.75rem; color: var(--text-secondary);">${h.streak} 🔥</div>
                </div>
            </div>
        `).join('');
    }

    renderIntensityAnalysis() {
        const container = document.getElementById('intensityAnalysis');
        if (!container) return;

        // Calculate intensity distribution
        const intensityCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };
        let totalWithIntensity = 0;
        let totalIntensitySum = 0;

        this.habits.forEach(habit => {
            Object.values(habit.completions || {}).forEach(completion => {
                if (completion.intensity) {
                    intensityCounts[completion.intensity]++;
                    totalWithIntensity++;
                    totalIntensitySum += completion.intensity;
                }
            });
        });

        const avgIntensity = totalWithIntensity > 0 ? (totalIntensitySum / totalWithIntensity).toFixed(1) : 0;

        // Find most common intensity
        const mostCommon = Object.entries(intensityCounts).sort((a, b) => b[1] - a[1])[0];
        const intensityLabels = {
            1: 'Light',
            2: 'Normal',
            3: 'Strong',
            4: 'Maximum'
        };

        if (totalWithIntensity === 0) {
            container.innerHTML = '<div style="text-align: center; color: var(--text-secondary); padding: 2rem;">Complete habits to see intensity data</div>';
            return;
        }

        container.innerHTML = `
            <div style="padding: 1rem; background: var(--glass); border-radius: 0.75rem; margin-bottom: 0.75rem;">
                <div style="font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 0.5rem;">Average Intensity</div>
                <div style="font-size: 2rem; font-weight: 600; color: var(--text-primary);">${avgIntensity}/4</div>
                <div style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 0.25rem;">across all completions</div>
            </div>
            <div style="padding: 1rem; background: var(--glass); border-radius: 0.75rem;">
                <div style="font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 0.75rem;">Intensity Distribution</div>
                ${Object.entries(intensityCounts).map(([level, count]) => {
                    const percent = totalWithIntensity > 0 ? Math.round((count / totalWithIntensity) * 100) : 0;
                    return `
                        <div style="margin-bottom: 0.5rem;">
                            <div style="display: flex; justify-content: space-between; font-size: 0.75rem; margin-bottom: 0.25rem;">
                                <span>${intensityLabels[level]}</span>
                                <span style="color: var(--text-secondary);">${count} (${percent}%)</span>
                            </div>
                            <div style="height: 6px; background: rgba(0, 0, 0, 0.1); border-radius: 3px; overflow: hidden;">
                                <div style="height: 100%; width: ${percent}%; background: var(--primary); transition: width 0.3s ease;"></div>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    renderInsights() {
        const container = document.getElementById('insights');
        const insights = [];

        if (this.habits.length === 0) {
            container.innerHTML = '<div style="text-align: center; color: var(--text-secondary); padding: 2rem;">Create habits to get personalized insights</div>';
            return;
        }

        // Total completions
        let totalCompletions = 0;
        this.habits.forEach(h => totalCompletions += Object.keys(h.completions || {}).length);
        
        if (totalCompletions > 0) {
            insights.push({
                icon: '🎉',
                text: `You've completed habits ${totalCompletions} time${totalCompletions !== 1 ? 's' : ''}!`,
                type: 'success'
            });
        }

        // Best performing habit
        const best = this.habits.reduce((max, h) => 
            Object.keys(h.completions || {}).length > Object.keys(max.completions || {}).length ? h : max
        , this.habits[0] || {});
        
        if (best.name && Object.keys(best.completions || {}).length > 0) {
            insights.push({
                icon: '⭐',
                text: `"${best.name}" is your strongest habit with ${Object.keys(best.completions).length} completions`,
                type: 'info'
            });
        }

        // Longest streak
        const streaks = this.habits.map(h => ({ habit: h, streak: this.calculateStreak(h) }));
        const maxStreakObj = streaks.reduce((max, curr) => curr.streak > max.streak ? curr : max, { streak: 0 });
        
        if (maxStreakObj.streak > 0) {
            insights.push({
                icon: '🔥',
                text: `${maxStreakObj.streak}-day streak on "${maxStreakObj.habit.name}"!`,
                type: 'success'
            });
        }

        // Find habits that need attention (no completion in last 3 days)
        const needsAttention = this.habits.filter(h => {
            for (let i = 0; i < 3; i++) {
                const d = new Date();
                d.setDate(d.getDate() - i);
                const key = this.formatDate(d);
                if (h.completions && h.completions[key]) return false;
            }
            return true;
        });

        if (needsAttention.length > 0 && needsAttention.length < this.habits.length) {
            insights.push({
                icon: '💡',
                text: `${needsAttention.length} habit${needsAttention.length !== 1 ? 's need' : ' needs'} attention - haven't been completed in 3 days`,
                type: 'warning'
            });
        }

        // Best day recommendation
        const dayStats = {};
        this.habits.forEach(habit => {
            Object.keys(habit.completions || {}).forEach(dateString => {
                const date = new Date(dateString);
                const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
                dayStats[dayName] = (dayStats[dayName] || 0) + 1;
            });
        });
        const bestDay = Object.entries(dayStats).sort((a, b) => b[1] - a[1])[0];
        if (bestDay) {
            insights.push({
                icon: '📅',
                text: `${bestDay[0]} is your most productive day with ${bestDay[1]} completions`,
                type: 'info'
            });
        }

        // Consistency check (completed habits today)
        const today = this.formatDate(new Date());
        const completedToday = this.habits.filter(h => h.completions && h.completions[today]).length;
        
        if (completedToday === this.habits.length && this.habits.length > 0) {
            insights.push({
                icon: '🌟',
                text: 'Perfect day! All habits completed today!',
                type: 'success'
            });
        } else if (completedToday > 0) {
            const remaining = this.habits.length - completedToday;
            insights.push({
                icon: '💪',
                text: `${remaining} habit${remaining !== 1 ? 's' : ''} left today - you're ${Math.round((completedToday / this.habits.length) * 100)}% there!`,
                type: 'info'
            });
        }

        container.innerHTML = insights.map(insight => `
            <div style="padding: 1rem; background: var(--glass); border-radius: 0.75rem; margin-bottom: 0.75rem; border-left: 3px solid ${
                insight.type === 'success' ? 'var(--success)' : 
                insight.type === 'warning' ? 'var(--danger)' : 
                'var(--primary)'
            };">
                <div style="display: flex; align-items: start; gap: 0.75rem;">
                    <span style="font-size: 1.25rem; flex-shrink: 0;">${insight.icon}</span>
                    <span style="font-size: 0.9375rem; line-height: 1.5;">${insight.text}</span>
                </div>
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
        // Re-render analytics chart if on analytics view to update colors
        if (this.currentView === 'analytics') {
            this.renderAnalytics();
        }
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
