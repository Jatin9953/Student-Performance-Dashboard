// ============================================
// STUDENT PERFORMANCE DASHBOARD
// Interactive Data Management System
// ============================================

class StudentDashboard {
    constructor() {
        this.students = [];
        this.displayedStudents = [];
        this.studyGroup = [];
        this.searchTerm = '';
        this.filters = {
            highPerformers: false,
            lowPerformers: false
        };
        
        this.init();
    }

    init() {
        this.cacheDOMElements();
        this.attachEventListeners();
        this.updateUI();
    }

    cacheDOMElements() {
        // Control elements
        this.loadSampleBtn = document.getElementById('loadSampleData');
        this.loadCustomBtn = document.getElementById('loadCustomData');
        this.submitCustomBtn = document.getElementById('submitCustomData');
        this.cancelCustomBtn = document.getElementById('cancelCustomData');
        this.customDataArea = document.getElementById('customDataArea');
        this.customInputSection = document.getElementById('customDataInput');
        
        // Search and filter
        this.searchInput = document.getElementById('searchInput');
        this.filterHighPerformers = document.getElementById('filterHighPerformers');
        this.filterLowPerformers = document.getElementById('filterLowPerformers');
        
        // Actions
        this.clearGroupBtn = document.getElementById('clearStudyGroup');
        this.resetDashboardBtn = document.getElementById('resetDashboard');
        
        // Display areas
        this.studentList = document.getElementById('studentList');
        this.studyGroupList = document.getElementById('studyGroupList');
        
        // Status displays
        this.loadStatus = document.getElementById('loadStatus');
        this.searchStatus = document.getElementById('searchStatus');
        this.totalRecords = document.getElementById('totalRecords');
        this.displayedCount = document.getElementById('displayedCount');
        this.studyGroupCount = document.getElementById('studyGroupCount');
        this.studyGroupDisplay = document.getElementById('studyGroupDisplay');
        
        // Statistics
        this.groupSize = document.getElementById('groupSize');
        this.groupAverage = document.getElementById('groupAverage');
        this.groupHighest = document.getElementById('groupHighest');
        this.groupLowest = document.getElementById('groupLowest');
        this.performanceBar = document.getElementById('performanceBar');
        this.performanceText = document.getElementById('performanceText');
        
        // Overlays
        this.loadingOverlay = document.getElementById('loadingOverlay');
        this.toastContainer = document.getElementById('toastContainer');
    }

    attachEventListeners() {
        // Data loading
        this.loadSampleBtn.addEventListener('click', () => this.loadSampleData());
        this.loadCustomBtn.addEventListener('click', () => this.toggleCustomInput());
        this.submitCustomBtn.addEventListener('click', () => this.loadCustomData());
        this.cancelCustomBtn.addEventListener('click', () => this.toggleCustomInput());
        
        // Search and filter
        this.searchInput.addEventListener('input', (e) => this.handleSearch(e.target.value));
        this.filterHighPerformers.addEventListener('change', (e) => this.handleFilter('highPerformers', e.target.checked));
        this.filterLowPerformers.addEventListener('change', (e) => this.handleFilter('lowPerformers', e.target.checked));
        
        // Actions
        this.clearGroupBtn.addEventListener('click', () => this.clearStudyGroup());
        this.resetDashboardBtn.addEventListener('click', () => this.resetDashboard());
    }

    // ============================================
    // DATA LOADING
    // ============================================

    loadSampleData() {
        this.showLoading();
        
        // Simulate loading delay for better UX
        setTimeout(() => {
            this.students = this.generateSampleData();
            this.displayedStudents = [...this.students];
            
            this.loadStatus.textContent = 'Loaded';
            this.searchInput.disabled = false;
            this.searchStatus.textContent = 'Ready';
            
            this.updateUI();
            this.hideLoading();
            this.showToast('Sample data loaded successfully!', 'success');
        }, 800);
    }

    generateSampleData() {
        const firstNames = [
            'Emma', 'Liam', 'Olivia', 'Noah', 'Ava', 'Ethan', 'Sophia', 'Mason',
            'Isabella', 'William', 'Mia', 'James', 'Charlotte', 'Benjamin', 'Amelia',
            'Lucas', 'Harper', 'Henry', 'Evelyn', 'Alexander', 'Abigail', 'Michael',
            'Emily', 'Daniel', 'Elizabeth', 'Matthew', 'Sofia', 'Joseph', 'Avery',
            'David', 'Ella', 'Samuel', 'Scarlett', 'Jackson', 'Grace', 'Sebastian'
        ];
        
        const lastNames = [
            'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller',
            'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez',
            'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin',
            'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark'
        ];
        
        const subjects = [
            'Mathematics', 'Physics', 'Chemistry', 'Biology', 'English',
            'History', 'Computer Science', 'Economics', 'Geography', 'Literature'
        ];
        
        const data = [];
        const studentCount = 30;
        
        for (let i = 1; i <= studentCount; i++) {
            const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
            const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
            const subject = subjects[Math.floor(Math.random() * subjects.length)];
            
            // Generate realistic marks distribution (bell curve)
            const marks = this.generateRealisticMarks();
            
            data.push({
                id: i,
                name: `${firstName} ${lastName}`,
                subject: subject,
                marks: marks
            });
        }
        
        return data;
    }

    generateRealisticMarks() {
        // Generate marks using normal distribution (mean: 70, std dev: 15)
        const u1 = Math.random();
        const u2 = Math.random();
        const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
        const marks = Math.round(70 + z * 15);
        
        // Clamp between 35 and 100
        return Math.max(35, Math.min(100, marks));
    }

    toggleCustomInput() {
        if (this.customInputSection.style.display === 'none') {
            this.customInputSection.style.display = 'block';
        } else {
            this.customInputSection.style.display = 'none';
            this.customDataArea.value = '';
        }
    }

    loadCustomData() {
        const input = this.customDataArea.value.trim();
        
        if (!input) {
            this.showToast('Please enter data in JSON format', 'error');
            return;
        }
        
        try {
            const data = JSON.parse(input);
            
            // Validate data structure
            if (!Array.isArray(data)) {
                throw new Error('Data must be an array');
            }
            
            // Validate each student object
            const validatedData = data.map((student, index) => {
                if (!student.name || typeof student.name !== 'string') {
                    throw new Error(`Invalid name at index ${index}`);
                }
                if (typeof student.marks !== 'number' || student.marks < 0 || student.marks > 100) {
                    throw new Error(`Invalid marks at index ${index}. Must be 0-100`);
                }
                
                return {
                    id: student.id || index + 1,
                    name: student.name,
                    subject: student.subject || 'General',
                    marks: Math.round(student.marks)
                };
            });
            
            this.showLoading();
            
            setTimeout(() => {
                this.students = validatedData;
                this.displayedStudents = [...this.students];
                
                this.loadStatus.textContent = 'Loaded';
                this.searchInput.disabled = false;
                this.searchStatus.textContent = 'Ready';
                
                this.toggleCustomInput();
                this.updateUI();
                this.hideLoading();
                this.showToast(`Custom data loaded: ${validatedData.length} students`, 'success');
            }, 600);
            
        } catch (error) {
            this.showToast(`Error: ${error.message}`, 'error');
        }
    }

    // ============================================
    // SEARCH AND FILTER
    // ============================================

    handleSearch(term) {
        this.searchTerm = term.toLowerCase();
        this.applyFilters();
    }

    handleFilter(filterType, isChecked) {
        this.filters[filterType] = isChecked;
        this.applyFilters();
    }

    applyFilters() {
        let filtered = [...this.students];
        
        // Apply search filter
        if (this.searchTerm) {
            filtered = filtered.filter(student => 
                student.name.toLowerCase().includes(this.searchTerm)
            );
        }
        
        // Apply performance filters
        if (this.filters.highPerformers) {
            filtered = filtered.filter(student => student.marks >= 80);
        }
        
        if (this.filters.lowPerformers) {
            filtered = filtered.filter(student => student.marks < 60);
        }
        
        this.displayedStudents = filtered;
        this.updateStudentList();
        this.updateSearchStatus();
    }

    updateSearchStatus() {
        const total = this.students.length;
        const displayed = this.displayedStudents.length;
        
        if (displayed < total) {
            this.searchStatus.textContent = `${displayed} of ${total}`;
        } else {
            this.searchStatus.textContent = 'All shown';
        }
    }

    // ============================================
    // STUDY GROUP MANAGEMENT
    // ============================================

    addToStudyGroup(studentId) {
        const student = this.students.find(s => s.id === studentId);
        
        if (!student) return;
        
        // Check if already in group
        if (this.studyGroup.some(s => s.id === studentId)) {
            this.showToast(`${student.name} is already in the study group`, 'info');
            return;
        }
        
        this.studyGroup.push(student);
        this.updateUI();
        this.showToast(`${student.name} added to study group`, 'success');
    }

    removeFromStudyGroup(studentId) {
        const student = this.studyGroup.find(s => s.id === studentId);
        
        if (!student) return;
        
        this.studyGroup = this.studyGroup.filter(s => s.id !== studentId);
        this.updateUI();
        this.showToast(`${student.name} removed from study group`, 'info');
    }

    clearStudyGroup() {
        if (this.studyGroup.length === 0) {
            this.showToast('Study group is already empty', 'info');
            return;
        }
        
        const count = this.studyGroup.length;
        this.studyGroup = [];
        this.updateUI();
        this.showToast(`Study group cleared (${count} students removed)`, 'success');
    }

    // ============================================
    // STATISTICS CALCULATIONS
    // ============================================

    calculateStatistics() {
        if (this.studyGroup.length === 0) {
            return {
                size: 0,
                average: null,
                highest: null,
                lowest: null
            };
        }
        
        const marks = this.studyGroup.map(s => s.marks);
        const average = marks.reduce((sum, mark) => sum + mark, 0) / marks.length;
        const highest = Math.max(...marks);
        const lowest = Math.min(...marks);
        
        return {
            size: this.studyGroup.length,
            average: Math.round(average * 10) / 10,
            highest,
            lowest
        };
    }

    getPerformanceLevel(average) {
        if (average >= 80) return { level: 'Excellent', color: 'success' };
        if (average >= 70) return { level: 'Good', color: 'info' };
        if (average >= 60) return { level: 'Average', color: 'warning' };
        return { level: 'Needs Improvement', color: 'error' };
    }

    // ============================================
    // UI UPDATES
    // ============================================

    updateUI() {
        this.updateStudentList();
        this.updateStudyGroupList();
        this.updateStatistics();
        this.updateHeaderStats();
        this.updateButtonStates();
    }

    updateStudentList() {
        if (this.displayedStudents.length === 0) {
            this.studentList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">🔍</div>
                    <h3>No Students Found</h3>
                    <p>Try adjusting your search or filters</p>
                </div>
            `;
            this.displayedCount.textContent = '0';
            return;
        }
        
        this.studentList.innerHTML = '';
        
        this.displayedStudents.forEach((student, index) => {
            const card = this.createStudentCard(student, index);
            this.studentList.appendChild(card);
        });
        
        this.displayedCount.textContent = this.displayedStudents.length.toString();
    }

    createStudentCard(student, index) {
        const card = document.createElement('div');
        card.className = 'student-card';
        card.style.setProperty('--index', index);
        
        const isInGroup = this.studyGroup.some(s => s.id === student.id);
        if (isInGroup) {
            card.classList.add('in-group');
        }
        
        const badge = this.getMarksBadge(student.marks);
        
        card.innerHTML = `
            <div class="student-header">
                <div>
                    <div class="student-name">${student.name}</div>
                    <div class="student-id">ID: ${student.id}</div>
                </div>
            </div>
            <div class="student-details">
                <div class="student-subject">${student.subject}</div>
                <div class="student-marks">
                    <span class="marks-value">${student.marks}</span>
                    <span class="marks-badge ${badge.class}">${badge.text}</span>
                </div>
            </div>
            <div class="student-action">
                <span class="action-link" data-id="${student.id}">
                    ${isInGroup ? '✓ In Study Group' : '+ Add to Study Group'}
                </span>
            </div>
        `;
        
        const actionLink = card.querySelector('.action-link');
        actionLink.addEventListener('click', () => {
            if (isInGroup) {
                this.removeFromStudyGroup(student.id);
            } else {
                this.addToStudyGroup(student.id);
            }
        });
        
        return card;
    }

    getMarksBadge(marks) {
        if (marks >= 80) return { class: 'high', text: 'Excellent' };
        if (marks >= 60) return { class: 'medium', text: 'Good' };
        return { class: 'low', text: 'Fair' };
    }

    updateStudyGroupList() {
        if (this.studyGroup.length === 0) {
            this.studyGroupList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">✨</div>
                    <h3>Build Your Study Group</h3>
                    <p>Add students from the left panel to form a study group</p>
                </div>
            `;
            return;
        }
        
        this.studyGroupList.innerHTML = '';
        
        this.studyGroup.forEach((student, index) => {
            const card = this.createStudyGroupCard(student, index);
            this.studyGroupList.appendChild(card);
        });
    }

    createStudyGroupCard(student, index) {
        const card = document.createElement('div');
        card.className = 'student-card in-group';
        card.style.setProperty('--index', index);
        
        const badge = this.getMarksBadge(student.marks);
        
        card.innerHTML = `
            <div class="student-header">
                <div>
                    <div class="student-name">${student.name}</div>
                    <div class="student-id">ID: ${student.id}</div>
                </div>
            </div>
            <div class="student-details">
                <div class="student-subject">${student.subject}</div>
                <div class="student-marks">
                    <span class="marks-value">${student.marks}</span>
                    <span class="marks-badge ${badge.class}">${badge.text}</span>
                </div>
            </div>
            <div class="student-action">
                <span class="action-link" data-id="${student.id}">
                    ✗ Remove from Group
                </span>
            </div>
        `;
        
        const actionLink = card.querySelector('.action-link');
        actionLink.addEventListener('click', () => {
            this.removeFromStudyGroup(student.id);
        });
        
        return card;
    }

    updateStatistics() {
        const stats = this.calculateStatistics();
        
        this.groupSize.textContent = stats.size.toString();
        
        if (stats.average === null) {
            this.groupAverage.textContent = '—';
            this.groupHighest.textContent = '—';
            this.groupLowest.textContent = '—';
            this.performanceBar.style.width = '0%';
            this.performanceText.textContent = 'No data';
        } else {
            this.groupAverage.textContent = stats.average.toFixed(1);
            this.groupHighest.textContent = stats.highest.toString();
            this.groupLowest.textContent = stats.lowest.toString();
            
            const performance = this.getPerformanceLevel(stats.average);
            this.performanceBar.style.width = `${stats.average}%`;
            this.performanceText.textContent = `${performance.level} (${stats.average.toFixed(1)}%)`;
        }
    }

    updateHeaderStats() {
        this.totalRecords.textContent = this.students.length.toString();
        this.studyGroupCount.textContent = this.studyGroup.length.toString();
        this.studyGroupDisplay.textContent = this.studyGroup.length.toString();
    }

    updateButtonStates() {
        this.clearGroupBtn.disabled = this.studyGroup.length === 0;
    }

    // ============================================
    // RESET
    // ============================================

    resetDashboard() {
        if (this.students.length === 0 && this.studyGroup.length === 0) {
            this.showToast('Dashboard is already in initial state', 'info');
            return;
        }
        
        this.students = [];
        this.displayedStudents = [];
        this.studyGroup = [];
        this.searchTerm = '';
        this.filters = {
            highPerformers: false,
            lowPerformers: false
        };
        
        this.searchInput.value = '';
        this.searchInput.disabled = true;
        this.filterHighPerformers.checked = false;
        this.filterLowPerformers.checked = false;
        
        this.loadStatus.textContent = 'Ready';
        this.searchStatus.textContent = '—';
        
        this.updateUI();
        this.showToast('Dashboard reset successfully', 'success');
    }

    // ============================================
    // UI HELPERS
    // ============================================

    showLoading() {
        this.loadingOverlay.style.display = 'flex';
    }

    hideLoading() {
        this.loadingOverlay.style.display = 'none';
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icons = {
            success: '✓',
            error: '✗',
            info: 'ℹ'
        };
        
        toast.innerHTML = `
            <span class="toast-icon">${icons[type] || icons.info}</span>
            <span class="toast-message">${message}</span>
        `;
        
        this.toastContainer.appendChild(toast);
        
        // Remove toast after 3 seconds
        setTimeout(() => {
            toast.style.animation = 'fadeOut 0.3s ease';
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, 3000);
    }
}

// ============================================
// INITIALIZE DASHBOARD
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    const dashboard = new StudentDashboard();
    
    // Add fade-out animation to CSS
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fadeOut {
            from {
                opacity: 1;
                transform: translateX(0);
            }
            to {
                opacity: 0;
                transform: translateX(20px);
            }
        }
    `;
    document.head.appendChild(style);
    
    // Console message
    console.log('%c📊 Student Performance Dashboard', 'color: #e94560; font-size: 20px; font-weight: bold;');
    console.log('%cInteractive academic analytics system initialized', 'color: #636e72; font-size: 14px;');
});
