// DOM Elements
const navItems = document.querySelectorAll('.nav-item');
const tabPanes = document.querySelectorAll('.tab-pane');
const pageTitle = document.getElementById('page-title');
const themeToggle = document.querySelector('.theme-toggle');
const weightInput = document.getElementById('weight');
const heightFeetInput = document.getElementById('height-feet');
const heightInchesInput = document.getElementById('height-inches');
const calculateBtn = document.getElementById('calculate-btn');
const saveBtn = document.getElementById('save-btn');
const clearBtn = document.getElementById('clear-btn');
const bmiValue = document.getElementById('bmi-value');
const bmiClassification = document.getElementById('bmi-classification');
const bmiIndicator = document.getElementById('bmi-indicator');
const bmiChart = document.getElementById('bmi-chart');
const historyTableBody = document.getElementById('history-table-body');

// Chart instance
let myChart = null;

// BMI History
let bmiHistory = JSON.parse(localStorage.getItem('bmiHistory')) || [];

// Theme preference
let isDarkMode = localStorage.getItem('darkTheme') === 'true';

// Initialize the application
function init() {
    setupEventListeners();
    updateBMIChart();
    updateHistoryTable();
    
    // Initialize with default values
    bmiValue.textContent = "-";
    bmiClassification.textContent = "-";
    bmiClassification.className = "";
    
    // Hide the indicator initially
    bmiIndicator.style.left = "0";
    bmiIndicator.style.display = "none";
    
    // Disable save button initially
    saveBtn.disabled = true;
    saveBtn.classList.add('disabled-btn');
    
    // Apply saved theme
    if (isDarkMode) {
        document.body.classList.add('dark-theme');
    }
}

// Set up event listeners
function setupEventListeners() {
    // Tab navigation
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const tabId = item.getAttribute('data-tab');
            
            // Update active nav item
            navItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            
            // Update page title
            updatePageTitle(tabId);
            
            // Update active tab pane
            tabPanes.forEach(pane => {
                pane.classList.remove('active');
                if (pane.id === tabId) {
                    pane.classList.add('active');
                }
            });
            
            // Refresh chart if history tab is selected
            if (tabId === 'history') {
                updateBMIChart();
                updateHistoryTable();
            }
        });
    });
    
    // Theme toggle
    themeToggle.addEventListener('click', toggleTheme);
    
    // Calculate BMI button
    calculateBtn.addEventListener('click', calculateBMI);
    
    // Save BMI button
    saveBtn.addEventListener('click', saveBMI);
    
    // Clear history button
    clearBtn.addEventListener('click', clearHistory);
}

// Update page title based on active tab
function updatePageTitle(tabId) {
    switch(tabId) {
        case 'calculator':
            pageTitle.textContent = 'BMI Calculator';
            break;
        case 'history':
            pageTitle.textContent = 'BMI History';
            break;
        case 'info':
            pageTitle.textContent = 'BMI Information';
            break;
        case 'about':
            pageTitle.textContent = 'About the Developers';
            break;
        default:
            pageTitle.textContent = 'BMI Calculator';
    }
}

// Toggle between light and dark theme
function toggleTheme() {
    isDarkMode = !isDarkMode;
    document.body.classList.toggle('dark-theme', isDarkMode);
    localStorage.setItem('darkTheme', isDarkMode);
    
    // Update chart if it exists
    if (myChart) {
        updateBMIChart();
    }
}

// Convert feet and inches to meters
function convertHeightToMeters(feet, inches) {
    // 1 foot = 0.3048 meters
    // 1 inch = 0.0254 meters
    return (feet * 0.3048) + (inches * 0.0254);
}

// Calculate BMI
function calculateBMI() {
    const weight = parseFloat(weightInput.value);
    const feet = parseFloat(heightFeetInput.value);
    const inches = parseFloat(heightInchesInput.value) || 0; // Default to 0 if empty
    
    if (isNaN(weight) || weight <= 0 || isNaN(feet) || feet <= 0) {
        alert('Please enter valid weight and height values');
        
        // Reset to default state
        bmiValue.textContent = "-";
        bmiClassification.textContent = "-";
        bmiClassification.className = "";
        bmiIndicator.style.display = "none";
        
        // Disable save button
        saveBtn.disabled = true;
        saveBtn.classList.add('disabled-btn');
        return;
    }
    
    // Convert height to meters for BMI calculation
    const heightInMeters = convertHeightToMeters(feet, inches);
    
    // Enable save button
    saveBtn.disabled = false;
    saveBtn.classList.remove('disabled-btn');
    
    // Show indicator
    bmiIndicator.style.display = "block";
    
    // Ensure precise calculation with proper rounding
    const bmi = (weight / (heightInMeters * heightInMeters)).toFixed(2);
    bmiValue.textContent = bmi;
    
    // Classify BMI using standard WHO classifications
    // Reference: World Health Organization BMI classification
    let classification = '';
    let indicatorPosition = 0;
    const numericBmi = parseFloat(bmi);
    
    if (numericBmi < 16.0) {
        classification = 'Severely Underweight';
        indicatorPosition = (numericBmi / 18.5) * 25;
    } else if (numericBmi < 18.5) {
        classification = 'Underweight';
        indicatorPosition = (numericBmi / 18.5) * 25;
    } else if (numericBmi < 25.0) {
        classification = 'Normal weight';
        indicatorPosition = 25 + ((numericBmi - 18.5) / 6.5) * 25;
    } else if (numericBmi < 30.0) {
        classification = 'Overweight';
        indicatorPosition = 50 + ((numericBmi - 25) / 5) * 25;
    } else if (numericBmi < 35.0) {
        classification = 'Obese Class I';
        indicatorPosition = 75 + Math.min(((numericBmi - 30) / 10), 0.5) * 25;
    } else if (numericBmi < 40.0) {
        classification = 'Obese Class II';
        indicatorPosition = 75 + Math.min(((numericBmi - 30) / 10), 0.75) * 25;
    } else {
        classification = 'Obese Class III';
        indicatorPosition = 75 + Math.min(((numericBmi - 30) / 10), 1) * 25;
    }
    
    bmiClassification.textContent = classification;
    
    // Update classification color
    bmiClassification.className = '';
    
    // Simplified class name for CSS
    let cssClass = '';
    
    if (classification.includes('Underweight')) {
        cssClass = 'underweight';
    } else if (classification.includes('Normal')) {
        cssClass = 'normal';
    } else if (classification.includes('Overweight')) {
        cssClass = 'overweight';
    } else {
        cssClass = 'obese';
    }
    
    bmiClassification.classList.add(cssClass);
    
    // Update indicator position (percentage of the meter width)
    bmiIndicator.style.left = `${Math.min(Math.max(indicatorPosition, 0), 100)}%`;
}

// Save BMI to history
function saveBMI() {
    const bmi = parseFloat(bmiValue.textContent);
    
    if (isNaN(bmi) || bmiValue.textContent === "-") {
        alert('Please calculate your BMI first');
        return;
    }
    
    // Start animation
    saveBtn.classList.add("animate");
    
    setTimeout(() => {
        const today = new Date();
        const dateString = today.toISOString().split('T')[0];
        
        const feet = parseFloat(heightFeetInput.value);
        const inches = parseFloat(heightInchesInput.value) || 0;
        const heightString = `${feet}'${inches}"`;
        
        const newEntry = {
            date: dateString,
            bmi: bmi,
            weight: parseFloat(weightInput.value),
            height: heightString,
            heightFeet: feet,
            heightInches: inches,
            classification: bmiClassification.textContent
        };
        
        bmiHistory.push(newEntry);
        localStorage.setItem('bmiHistory', JSON.stringify(bmiHistory));
        
        // Update history displays
        updateBMIChart();
        updateHistoryTable();
        
        // Switch to history tab after animation completes
        setTimeout(() => {
            document.querySelector('[data-tab="history"]').click();
            
            // Reset button after animation completes
            setTimeout(() => {
                saveBtn.classList.remove("animate");
            }, 1000);
        }, 7500);
    }, 2000);
}

// Show notification message
function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-check-circle"></i>
            <span>${message}</span>
        </div>
    `;
    
    // Add to body
    document.body.appendChild(notification);
    
    // Trigger animation
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    // Remove after animation
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Clear BMI history
function clearHistory() {
    if (confirm('Are you sure you want to clear all BMI history?')) {
        // Clear the array
        bmiHistory = [];
        
        // Clear from localStorage
        localStorage.removeItem('bmiHistory');
        
        // Update UI elements
        if (myChart) {
            myChart.destroy();
            myChart = null;
        }
        
        // Reinitialize the chart with empty data
        updateBMIChart();
        
        // Clear the table
        historyTableBody.innerHTML = '';
        
        // Update the table with empty data
        updateHistoryTable();
        
        // Show success notification
        showNotification('History cleared successfully');
    }
}

// Update history table
function updateHistoryTable() {
    // Clear existing rows
    historyTableBody.innerHTML = '';
    
    if (bmiHistory.length === 0) {
        const emptyRow = document.createElement('tr');
        emptyRow.innerHTML = `<td colspan="5" class="empty-table">No BMI history available</td>`;
        historyTableBody.appendChild(emptyRow);
        return;
    }
    
    // Sort history by date (newest first)
    const sortedHistory = [...bmiHistory].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Add rows for each entry
    sortedHistory.forEach(entry => {
        const row = document.createElement('tr');
        
        // Determine class based on BMI classification
        let classificationClass = '';
        if (entry.classification.includes('Underweight')) {
            classificationClass = 'underweight';
        } else if (entry.classification.includes('Normal')) {
            classificationClass = 'normal';
        } else if (entry.classification.includes('Overweight')) {
            classificationClass = 'overweight';
        } else {
            classificationClass = 'obese';
        }
        
        row.innerHTML = `
            <td>${formatDate(entry.date)}</td>
            <td>${entry.weight} kg</td>
            <td>${entry.height}</td>
            <td>${entry.bmi}</td>
            <td class="${classificationClass}">${entry.classification}</td>
        `;
        
        historyTableBody.appendChild(row);
    });
}

// Format date for better display
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

// Update BMI chart
function updateBMIChart() {
    const ctx = bmiChart.getContext('2d');
    
    // Destroy previous chart if it exists
    if (myChart) {
        myChart.destroy();
    }
    
    if (bmiHistory.length === 0) {
        ctx.font = '16px Arial';
        ctx.fillStyle = isDarkMode ? '#94a3b8' : '#64748b';
        ctx.textAlign = 'center';
        ctx.fillText('No BMI history available', bmiChart.width / 2, bmiChart.height / 2);
        return;
    }
    
    // Sort history by date
    const sortedHistory = [...bmiHistory].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    // Prepare data for chart
    const labels = sortedHistory.map(entry => formatDate(entry.date));
    const data = sortedHistory.map(entry => entry.bmi);
    
    // Get theme-based colors
    const gridColor = isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
    const textColor = isDarkMode ? '#94a3b8' : '#64748b';
    
    // Create chart
    myChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'BMI',
                data: data,
                borderColor: '#4361ee',
                backgroundColor: 'rgba(67, 97, 238, 0.1)',
                borderWidth: 3,
                tension: 0.2,
                fill: true,
                pointBackgroundColor: '#4361ee',
                pointRadius: 4,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: isDarkMode ? '#1e293b' : 'white',
                    titleColor: isDarkMode ? '#f1f5f9' : '#1e293b',
                    bodyColor: isDarkMode ? '#f1f5f9' : '#1e293b',
                    borderColor: isDarkMode ? '#334155' : '#e2e8f0',
                    borderWidth: 1,
                    padding: 12,
                    cornerRadius: 8,
                    callbacks: {
                        afterLabel: function(context) {
                            const index = context.dataIndex;
                            const entry = sortedHistory[index];
                            return [
                                `Weight: ${entry.weight} kg`,
                                `Height: ${entry.height}`,
                                `Classification: ${entry.classification}`
                            ];
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    min: 15,
                    max: 40,
                    grid: {
                        color: function(context) {
                            if (context.tick.value === 18.5) return 'rgba(96, 165, 250, 0.5)';
                            if (context.tick.value === 25) return 'rgba(74, 222, 128, 0.5)';
                            if (context.tick.value === 30) return 'rgba(251, 191, 36, 0.5)';
                            return gridColor;
                        },
                        lineWidth: function(context) {
                            if (context.tick.value === 18.5 || 
                                context.tick.value === 25 || 
                                context.tick.value === 30) {
                                return 2;
                            }
                            return 1;
                        }
                    },
                    ticks: {
                        color: textColor,
                        callback: function(value) {
                            return value.toFixed(1);
                        }
                    }
                },
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: textColor,
                        maxRotation: 45,
                        minRotation: 45
                    }
                }
            }
        }
    });
    
    // Add background colors for BMI categories
    const chartArea = myChart.chartArea;
    const yAxis = myChart.scales.y;
    
    const underweightY = yAxis.getPixelForValue(18.5);
    const normalY = yAxis.getPixelForValue(25);
    const overweightY = yAxis.getPixelForValue(30);
    
    const ctx2 = ctx;
    ctx2.save();
    
    // Draw category backgrounds
    ctx2.fillStyle = 'rgba(96, 165, 250, 0.1)';
    ctx2.fillRect(chartArea.left, chartArea.top, chartArea.right - chartArea.left, underweightY - chartArea.top);
    
    ctx2.fillStyle = 'rgba(74, 222, 128, 0.1)';
    ctx2.fillRect(chartArea.left, underweightY, chartArea.right - chartArea.left, normalY - underweightY);
    
    ctx2.fillStyle = 'rgba(251, 191, 36, 0.1)';
    ctx2.fillRect(chartArea.left, normalY, chartArea.right - chartArea.left, overweightY - normalY);
    
    ctx2.fillStyle = 'rgba(248, 113, 113, 0.1)';
    ctx2.fillRect(chartArea.left, overweightY, chartArea.right - chartArea.left, chartArea.bottom - overweightY);
    
    ctx2.restore();
}

// Add notification styles dynamically
function addNotificationStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .notification {
            position: fixed;
            bottom: 20px;
            right: 20px;
            transform: translateY(100px);
            opacity: 0;
            transition: all 0.3s ease;
            z-index: 1000;
        }
        
        .notification.show {
            transform: translateY(0);
            opacity: 1;
        }
        
        .notification-content {
            background-color: var(--card-color);
            color: var(--text-primary);
            border-left: 4px solid var(--primary-color);
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: var(--shadow-lg);
            display: flex;
            align-items: center;
            gap: 10px;
        }
        
        .notification-content i {
            color: var(--success-color);
            font-size: 1.2rem;
        }
        
        .empty-table {
            text-align: center;
            padding: 30px;
            color: var(--text-secondary);
            font-style: italic;
        }
    `;
    document.head.appendChild(style);
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    init();
    addNotificationStyles();
});
