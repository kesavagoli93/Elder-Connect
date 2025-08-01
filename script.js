// Application Data
let appData = {
    user: {
        name: 'Margaret',
        emergencyContacts: {}
    },
    helpRequests: [
        {
            id: 1,
            type: 'groceries',
            description: 'Need someone to pick up groceries from the local market. I have a list ready.',
            urgency: 'medium',
            author: 'Margaret S.',
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000)
        },
        {
            id: 2,
            type: 'transportation',
            description: 'Need a ride to doctor\'s appointment tomorrow at 2 PM. Downtown medical center.',
            urgency: 'high',
            author: 'Robert K.',
            timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000)
        }
    ],
    messages: [
        {
            id: 1,
            subject: 'Weekly Neighborhood Walk',
            content: 'Hello everyone! I\'m organizing a group walk every Wednesday morning at 9 AM. Meet at the community center. All fitness levels welcome!',
            author: 'Sarah M.',
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000)
        },
        {
            id: 2,
            subject: 'Fresh Vegetables Available',
            content: 'My garden has produced more tomatoes and zucchini than I can use. Free to good homes! Contact me if interested.',
            author: 'James P.',
            timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000)
        }
    ],
    stats: {
        members: 42,
        helpRequests: 3,
        messages: 7
    }
};

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    loadUserData();
    updateDateTime();
    setInterval(updateDateTime, 60000); // Update every minute
});

function initializeApp() {
    // Set up navigation
    const navButtons = document.querySelectorAll('.nav-btn');
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const section = btn.getAttribute('data-section');
            showSection(section);
            
            // Update active nav button
            navButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    // Set up forms
    setupForms();
    
    // Load initial data
    displayStats();
    displayHelpRequests();
    displayMessages();
}

function loadUserData() {
    // Load user data from localStorage
    const savedData = localStorage.getItem('elderConnectData');
    if (savedData) {
        try {
            const parsed = JSON.parse(savedData);
            appData = { ...appData, ...parsed };
        } catch (e) {
            console.log('Error loading saved data');
        }
    }
    
    // Update UI with user data
    document.getElementById('user-name').textContent = appData.user.name;
    
    // Load emergency contacts
    loadEmergencyContacts();
}

function saveUserData() {
    localStorage.setItem('elderConnectData', JSON.stringify(appData));
}

function updateDateTime() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    document.getElementById('current-date').textContent = now.toLocaleDateString('en-US', options);
}

function showSection(sectionId) {
    // Hide all sections
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => section.classList.remove('active'));
    
    // Show target section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }
}

function displayStats() {
    document.getElementById('member-count').textContent = appData.stats.members;
    document.getElementById('help-count').textContent = appData.stats.helpRequests;
    document.getElementById('message-count').textContent = appData.stats.messages;
}

// Help Request Functions
function showHelpForm() {
    document.getElementById('help-form').classList.remove('hidden');
}

function hideHelpForm() {
    document.getElementById('help-form').classList.add('hidden');
    document.getElementById('help-request-form').reset();
}

function showAvailableHelp() {
    alert('Thank you for offering to help! This feature connects you with neighbors who need assistance. Contact information will be shared securely.');
}

function setupForms() {
    // Help request form
    const helpForm = document.getElementById('help-request-form');
    if (helpForm) {
        helpForm.addEventListener('submit', function(e) {
            e.preventDefault();
            submitHelpRequest();
        });
    }

    // Message form
    const messageForm = document.getElementById('community-message-form');
    if (messageForm) {
        messageForm.addEventListener('submit', function(e) {
            e.preventDefault();
            submitMessage();
        });
    }

    // Medical info form
    const medicalForm = document.getElementById('medical-info-form');
    if (medicalForm) {
        medicalForm.addEventListener('submit', function(e) {
            e.preventDefault();
            saveMedicalInfo();
        });
    }
}

function submitHelpRequest() {
    const type = document.getElementById('help-type').value;
    const description = document.getElementById('help-description').value;
    const urgency = document.getElementById('help-urgency').value;

    const newRequest = {
        id: Date.now(),
        type: type,
        description: description,
        urgency: urgency,
        author: appData.user.name + ' (You)',
        timestamp: new Date()
    };

    appData.helpRequests.unshift(newRequest);
    appData.stats.helpRequests++;
    
    saveUserData();
    displayHelpRequests();
    displayStats();
    hideHelpForm();
    
    showNotification('Your help request has been posted to the community!', 'success');
}

function displayHelpRequests() {
    const container = document.getElementById('requests-list');
    if (!container) return;

    container.innerHTML = '';

    appData.helpRequests.forEach(request => {
        const requestElement = createHelpRequestElement(request);
        container.appendChild(requestElement);
    });
}

function createHelpRequestElement(request) {
    const div = document.createElement('div');
    div.className = 'help-request-card';
    
    const typeIcons = {
        groceries: '🛒',
        transportation: '🚗',
        medical: '🏥',
        household: '🏠',
        technology: '💻',
        companionship: '👥',
        emergency: '🚨',
        other: '❓'
    };

    div.innerHTML = `
        <div class="request-header">
            <span class="request-type">${typeIcons[request.type] || '❓'} ${request.type.charAt(0).toUpperCase() + request.type.slice(1)}</span>
            <span class="request-urgency ${request.urgency}">${request.urgency.charAt(0).toUpperCase() + request.urgency.slice(1)}</span>
        </div>
        <p class="request-description">${request.description}</p>
        <div class="request-footer">
            <span class="request-author">${request.author}</span>
            <button class="action-btn small" onclick="offerHelp(${request.id})">Offer Help</button>
        </div>
    `;

    return div;
}

function offerHelp(requestId) {
    const request = appData.helpRequests.find(r => r.id === requestId);
    if (request) {
        showNotification(`Thank you for offering to help with ${request.author}'s request! They will be notified.`, 'success');
    }
}

// Message Functions
function showMessageForm() {
    document.getElementById('message-form').classList.remove('hidden');
}

function hideMessageForm() {
    document.getElementById('message-form').classList.add('hidden');
    document.getElementById('community-message-form').reset();
}

function submitMessage() {
    const subject = document.getElementById('message-subject').value;
    const content = document.getElementById('message-content').value;

    const newMessage = {
        id: Date.now(),
        subject: subject,
        content: content,
        author: appData.user.name + ' (You)',
        timestamp: new Date()
    };

    appData.messages.unshift(newMessage);
    appData.stats.messages++;
    
    saveUserData();
    displayMessages();
    displayStats();
    hideMessageForm();
    
    showNotification('Your message has been posted to the community!', 'success');
}

function displayMessages() {
    const container = document.querySelector('.messages-list');
    if (!container) return;

    // Clear existing messages except the form
    const existingMessages = container.querySelectorAll('.message-card');
    existingMessages.forEach(msg => msg.remove());

    appData.messages.forEach(message => {
        const messageElement = createMessageElement(message);
        container.appendChild(messageElement);
    });
}

function createMessageElement(message) {
    const div = document.createElement('div');
    div.className = 'message-card';
    
    const timeAgo = getTimeAgo(message.timestamp);
    
    div.innerHTML = `
        <div class="message-header">
            <h4>${message.subject}</h4>
            <span class="message-time">${timeAgo}</span>
        </div>
        <p class="message-content">${message.content}</p>
        <div class="message-footer">
            <span class="message-author">${message.author}</span>
            <button class="action-btn small" onclick="replyToMessage(${message.id})">Reply</button>
        </div>
    `;

    return div;
}

function replyToMessage(messageId) {
    const message = appData.messages.find(m => m.id === messageId);
    if (message) {
        showMessageForm();
        document.getElementById('message-subject').value = `Re: ${message.subject}`;
    }
}

// Emergency Contact Functions
function saveContact(type) {
    const input = document.getElementById(`${type}-number`);
    const number = input.value.trim();
    
    if (number) {
        appData.user.emergencyContacts[type] = number;
        saveUserData();
        showNotification(`${type.charAt(0).toUpperCase() + type.slice(1)} contact saved!`, 'success');
        
        // Update the display
        input.style.borderColor = '#28a745';
        setTimeout(() => {
            input.style.borderColor = '#ddd';
        }, 2000);
    }
}

function loadEmergencyContacts() {
    const contacts = appData.user.emergencyContacts;
    
    Object.keys(contacts).forEach(type => {
        const input = document.getElementById(`${type}-number`);
        if (input) {
            input.value = contacts[type];
        }
    });
}

function saveMedicalInfo() {
    const conditions = document.getElementById('medical-conditions').value;
    const medications = document.getElementById('medications').value;
    const allergies = document.getElementById('allergies').value;

    appData.user.medicalInfo = {
        conditions: conditions,
        medications: medications,
        allergies: allergies
    };

    saveUserData();
    showNotification('Medical information saved securely!', 'success');
}

// Daily Check-in Function
function dailyCheckIn() {
    const today = new Date().toDateString();
    const lastCheckIn = localStorage.getItem('lastCheckIn');
    
    if (lastCheckIn === today) {
        showNotification('You\'ve already checked in today! Thank you for staying connected.', 'info');
    } else {
        localStorage.setItem('lastCheckIn', today);
        showNotification('Thank you for checking in! Your neighbors appreciate knowing you\'re doing well.', 'success');
        
        // Update stats
        appData.stats.checkIns = (appData.stats.checkIns || 0) + 1;
        saveUserData();
    }
}

// Utility Functions
function getTimeAgo(timestamp) {
    const now = new Date();
    const then = new Date(timestamp);
    const diffMs = now - then;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) {
        return diffMins <= 1 ? 'Just now' : `${diffMins} minutes ago`;
    } else if (diffHours < 24) {
        return diffHours === 1 ? '1 hour ago' : `${diffHours} hours ago`;
    } else if (diffDays === 1) {
        return '1 day ago';
    } else if (diffDays < 7) {
        return `${diffDays} days ago`;
    } else {
        return then.toLocaleDateString();
    }
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#d4edda' : type === 'error' ? '#f8d7da' : '#d1ecf1'};
        color: ${type === 'success' ? '#155724' : type === 'error' ? '#721c24' : '#0c5460'};
        border: 1px solid ${type === 'success' ? '#c3e6cb' : type === 'error' ? '#f5c6cb' : '#bee5eb'};
        padding: 15px 20px;
        border-radius: 8px;
        font-size: 16px;
        font-weight: 600;
        max-width: 400px;
        z-index: 1000;
        box-shadow: 0 4px 8px rgba(0,0,0,0.1);
        transform: translateX(100%);
        transition: transform 0.3s ease;
    `;
    
    notification.textContent = message;
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Remove after delay
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 4000);
}

// Initialize sample data on first visit
function initializeSampleData() {
    if (!localStorage.getItem('elderConnectData')) {
        saveUserData();
    }
}