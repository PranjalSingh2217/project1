// Prototype Simulation Data
let alerts = [
    { id: 1, title: 'Severe Flooding Alert', location: 'Lower District', severity: 'high', time: '10 mins ago' },
    { id: 2, title: 'Shelter Alpha Expanding', location: 'Downtown', severity: 'medium', time: '1 hour ago' },
    { id: 3, title: 'Road Cleared for Rescue', location: 'Highway 4', severity: 'low', time: '3 hours ago' }
];

// Initialize application on load
document.addEventListener('DOMContentLoaded', () => {
    renderAlerts();
    simulateRealTimeActivity();

    // Cursor glow follow effect & Sparkles
    const glow = document.querySelector('.cursor-glow');
    let lastSparkle = 0;
    
    document.addEventListener('mousemove', (e) => {
        if (glow) {
            requestAnimationFrame(() => {
                glow.style.left = e.clientX + 'px';
                glow.style.top = e.clientY + 'px';
            });
        }
        
        // Render tiny cyber sparkles on cursor trail
        const now = Date.now();
        if (now - lastSparkle > 40) {
            createSparkle(e.clientX, e.clientY);
            lastSparkle = now;
        }
    });

    initMapInteractive();
});

function createSparkle(x, y) {
    const sparkle = document.createElement('div');
    sparkle.className = 'sparkle';
    const offsetX = (Math.random() - 0.5) * 20;
    const offsetY = (Math.random() - 0.5) * 20;
    sparkle.style.left = (x + offsetX) + 'px';
    sparkle.style.top = (y + offsetY) + 'px';
    
    // Vary colors occasionally
    if(Math.random() > 0.8) {
        sparkle.style.background = '#7000ff';
        sparkle.style.boxShadow = '0 0 10px #7000ff';
    }
    
    document.body.appendChild(sparkle);
    setTimeout(() => sparkle.remove(), 600);
}

function initMapInteractive() {
    const mapCard = document.querySelector('.map-overlay');
    if (mapCard) {
        const tooltip = document.createElement('div');
        tooltip.className = 'map-tooltip';
        document.body.appendChild(tooltip);

        mapCard.addEventListener('mouseover', (e) => {
            if (e.target.classList.contains('pin')) {
                tooltip.innerHTML = e.target.getAttribute('data-info') || 'Resource Location';
                tooltip.style.opacity = '1';
            }
        });

        mapCard.addEventListener('mousemove', (e) => {
            if (e.target.classList.contains('pin')) {
                tooltip.style.left = (e.clientX + 15) + 'px';
                tooltip.style.top = (e.clientY - 25) + 'px';
            }
        });

        mapCard.addEventListener('mouseout', (e) => {
            if (e.target.classList.contains('pin')) {
                tooltip.style.opacity = '0';
            }
        });
    }
}

// Function to switch tabs with a smooth transition
function switchTab(tabId) {
    // Update active nav link
    document.querySelectorAll('.nav-links li').forEach(li => {
        if (li.dataset.target === tabId) {
            li.classList.add('active');
        } else {
            li.classList.remove('active');
        }
    });

    // Update active section
    document.querySelectorAll('.view-section').forEach(section => {
        if (section.id === tabId) {
            section.classList.remove('hidden');
            section.classList.add('active');
            
            // Re-trigger animation
            section.style.animation = 'none';
            section.offsetHeight; /* trigger reflow */
            section.style.animation = null; 
        } else {
            section.classList.add('hidden');
            section.classList.remove('active');
        }
    });
}

// Render dynamic alerts on Citizen Dashboard
function renderAlerts() {
    const alertsList = document.getElementById('citizen-alerts');
    alertsList.innerHTML = ''; // Clear current

    alerts.forEach((alert, index) => {
        const li = document.createElement('li');
        li.className = alert.severity; 
        
        // Staggered animation for list items
        li.style.animation = `fadeScale 0.4s ease forwards ${index * 0.1}s`;
        li.style.opacity = '0';
        
        li.innerHTML = `
            <h4>${alert.title}</h4>
            <p><ion-icon name="location-outline"></ion-icon> ${alert.location}</p>
            <p style="opacity: 0.7; font-size: 0.8rem; margin-top: 0.5rem; color: #00e5ff;">${alert.time}</p>
        `;
        alertsList.appendChild(li);
        
        // Remove init animation so CSS pulsing takes over safely for high-severity alerts
        setTimeout(() => {
            li.style.animation = '';
        }, 800 + (index * 100));
    });
}

// Handle submitting a new alert from Authority Panel
function pushAlert(event) {
    event.preventDefault(); // Prevent page reload
    
    const titleInput = document.getElementById('alert-title');
    const severityInput = document.getElementById('alert-severity');
    const locationInput = document.getElementById('alert-location');

    const newAlert = {
        id: Date.now(),
        title: titleInput.value,
        severity: severityInput.value,
        location: locationInput.value,
        time: 'Just now'
    };

    alerts.unshift(newAlert);
    renderAlerts();
    event.target.reset();

    // Custom glowing alert notification
    showNeonNotification(`GLOBAL BROADCAST: ${titleInput.value.toUpperCase()}`);
    
    // Simulate global reception by briefly flashing the screen red if it's critical
    if (severityInput.value === 'high') {
        const flash = document.createElement('div');
        flash.style.position = 'fixed';
        flash.style.top = '0'; flash.style.left = '0';
        flash.style.width = '100vw'; flash.style.height = '100vh';
        flash.style.backgroundColor = 'rgba(255, 0, 85, 0.3)';
        flash.style.pointerEvents = 'none';
        flash.style.zIndex = '99999';
        flash.style.transition = 'opacity 0.8s ease-out';
        document.body.appendChild(flash);
        
        setTimeout(() => {
            flash.style.opacity = '0';
            setTimeout(() => flash.remove(), 800);
        }, 50);
    }
}

// Handle dynamic interactions for Volunteer tasks and groups
function handleAction(btn, type) {
    if (btn.classList.contains('completed')) return;
    
    btn.classList.add('completed');
    btn.classList.remove('btn-primary');
    btn.classList.add('btn-secondary');
    btn.style.boxShadow = '0 0 15px rgba(0, 255, 170, 0.4)';
    btn.style.borderColor = 'var(--success)';
    btn.style.color = 'var(--success)';
    
    if (type === 'task') {
        btn.innerText = 'ACCEPTED';
        showNeonNotification('Task Assigned! Connecting with team lead...');
    } else if (type === 'group') {
        btn.innerText = 'JOINED';
        showNeonNotification('You have joined the group! Access granted.');
    }
}

// Toggle Quick Access Buttons
function switchQuickAccess(btn, message) {
    // Switch active state
    document.querySelectorAll('.quick-btn').forEach(b => {
        b.classList.remove('btn-primary');
        b.classList.add('btn-secondary');
    });
    btn.classList.remove('btn-secondary');
    btn.classList.add('btn-primary');
    
    // Show interactive neon notification
    if (message) showNeonNotification(message);
}

// Simulate real-time prototype features to impress judges
function simulateRealTimeActivity() {
    // Auto-spawn a critical alert after 8 seconds
    setTimeout(() => {
        alerts.unshift({ 
            id: 99, 
            title: 'Incoming Rescue Helicopter', 
            location: 'Sector 4 Checkpoint', 
            severity: 'high', 
            time: 'Just now' 
        });
        
        // Only render if citizen tab is active, to surprise them when they switch or see it live
        if (document.getElementById('citizen').classList.contains('active')) {
            renderAlerts();
            showNeonNotification('NEW CRITICAL ALERT RECEIVED');
        }
    }, 8000);
}

// Custom Neon Notification System
function showNeonNotification(message) {
    const notif = document.createElement('div');
    notif.style.position = 'fixed';
    notif.style.bottom = '30px';
    notif.style.right = '30px';
    notif.style.background = 'rgba(10, 10, 15, 0.9)';
    notif.style.backdropFilter = 'blur(10px)';
    notif.style.border = '1px solid #00e5ff';
    notif.style.boxShadow = '0 0 20px rgba(0, 229, 255, 0.4)';
    notif.style.color = '#fff';
    notif.style.padding = '15px 25px';
    notif.style.borderRadius = '8px';
    notif.style.zIndex = '9999';
    notif.style.fontFamily = "'Outfit', sans-serif";
    notif.style.fontWeight = '600';
    notif.style.transform = 'translateY(100px)';
    notif.style.opacity = '0';
    notif.style.transition = 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    notif.innerHTML = `<span style="color: #00e5ff; margin-right: 10px;">⚡</span> ${message}`;
    
    document.body.appendChild(notif);
    
    // Animate in
    setTimeout(() => {
        notif.style.transform = 'translateY(0)';
        notif.style.opacity = '1';
    }, 100);
    
    // Auto remove
    setTimeout(() => {
        notif.style.transform = 'translateY(50px)';
        notif.style.opacity = '0';
        setTimeout(() => notif.remove(), 400);
    }, 4000);
}
