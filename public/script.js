// API Configuration - Using relative paths since frontend and backend are on same server
const API_URL = '/api';

// Helper function to make API calls
async function apiCall(endpoint, method = 'GET', data = null) {
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json'
        }
    };

    if (data) {
        options.body = JSON.stringify(data);
    }

    try {
        const response = await fetch(`${API_URL}${endpoint}`, options);
        const result = await response.json();
        return result;
    } catch (error) {
        console.error('API Error:', error);
        return { success: false, message: 'Network error. Please check your connection.' };
    }
}

// Tab switching function
function showTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    if (tabName === 'login') {
        document.getElementById('loginTab').classList.add('active');
        document.querySelectorAll('.tab-btn')[0].classList.add('active');
        document.getElementById('loginError').style.display = 'none';
    } else if (tabName === 'signup') {
        document.getElementById('signupTab').classList.add('active');
        document.querySelectorAll('.tab-btn')[1].classList.add('active');
        document.getElementById('signupError').style.display = 'none';
        document.getElementById('signupSuccess').style.display = 'none';
    }
}

// Initialize authentication page
function initializeAuthPage() {
    // Login form handler
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const username = document.getElementById('loginUsername').value.trim();
            const password = document.getElementById('loginPassword').value.trim();
            const errorDiv = document.getElementById('loginError');
            
            // Show loading state
            const submitBtn = loginForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Logging in...';
            submitBtn.disabled = true;
            
            const result = await apiCall('/auth/login', 'POST', { username, password });
            
            // Reset button
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            
            if (result.success) {
                // Store user data in sessionStorage
                sessionStorage.setItem('loggedInUserId', result.user.id);
                sessionStorage.setItem('loggedInUserName', result.user.name);
                sessionStorage.setItem('authToken', result.token);
                
                // Redirect to view feedback page
                window.location.href = '/view-feedback';
            } else {
                errorDiv.textContent = result.message;
                errorDiv.style.display = 'block';
            }
        });
    }
    
    // Signup form handler
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const name = document.getElementById('signupName').value.trim();
            const email = document.getElementById('signupEmail').value.trim();
            const username = document.getElementById('signupUsername').value.trim();
            const password = document.getElementById('signupPassword').value.trim();
            const confirmPassword = document.getElementById('signupConfirmPassword').value.trim();
            
            const errorDiv = document.getElementById('signupError');
            const successDiv = document.getElementById('signupSuccess');
            
            // Hide previous messages
            errorDiv.style.display = 'none';
            successDiv.style.display = 'none';
            
            // Client-side validation
            if (password.length < 6) {
                errorDiv.textContent = 'Password must be at least 6 characters long.';
                errorDiv.style.display = 'block';
                return;
            }
            
            if (password !== confirmPassword) {
                errorDiv.textContent = 'Passwords do not match.';
                errorDiv.style.display = 'block';
                return;
            }
            
            // Show loading state
            const submitBtn = signupForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Creating Account...';
            submitBtn.disabled = true;
            
            const result = await apiCall('/auth/signup', 'POST', {
                name,
                email,
                username,
                password
            });
            
            // Reset button
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            
            if (result.success) {
                successDiv.textContent = result.message + ' You can now login.';
                successDiv.style.display = 'block';
                
                // Clear form
                signupForm.reset();
                
                // Switch to login tab after 2 seconds
                setTimeout(() => {
                    showTab('login');
                    document.getElementById('loginUsername').value = username;
                }, 2000);
            } else {
                errorDiv.textContent = result.message;
                errorDiv.style.display = 'block';
            }
        });
    }
}

// Load user list on give-feedback page
async function loadUserList() {
    const userList = document.getElementById('userList');
    if (!userList) return;
    
    userList.innerHTML = '<p style="text-align: center; color: #666;">Loading users...</p>';
    
    const result = await apiCall('/users');
    
    if (result.success && result.users) {
        userList.innerHTML = '';
        
        if (result.users.length === 0) {
            userList.innerHTML = '<p style="text-align: center; color: #666;">No users found. Be the first to sign up!</p>';
            return;
        }
        
        result.users.forEach(user => {
            const userItem = document.createElement('div');
            userItem.className = 'user-item';
            userItem.onclick = () => selectUser(user.id, user.name);
            
            const initial = user.name.charAt(0).toUpperCase();
            
            userItem.innerHTML = `
                <div class="user-avatar">${initial}</div>
                <div class="user-info">
                    <h3>${user.name}</h3>
                    <p>${user.email}</p>
                </div>
            `;
            
            userList.appendChild(userItem);
        });
    } else {
        userList.innerHTML = '<p style="text-align: center; color: #c33;">Error loading users. Please try again.</p>';
    }
}

// Select a user to give feedback to
function selectUser(userId, userName) {
    sessionStorage.setItem('selectedUserId', userId);
    sessionStorage.setItem('selectedUserName', userName);
    window.location.href = '/write-feedback';
}

// Initialize feedback form
function initializeFeedbackForm() {
    const recipientName = sessionStorage.getItem('selectedUserName');
    const recipientId = sessionStorage.getItem('selectedUserId');
    
    if (!recipientName || !recipientId) {
        window.location.href = '/give-feedback';
        return;
    }
    
    document.getElementById('recipientName').textContent = recipientName;
    
    const form = document.getElementById('feedbackForm');
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const feedbackText = document.getElementById('feedbackText').value.trim();
        
        if (feedbackText) {
            // Show loading state
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Submitting...';
            submitBtn.disabled = true;
            
            const result = await apiCall('/feedback', 'POST', {
                recipientId: recipientId,
                recipientName: recipientName,
                text: feedbackText
            });
            
            if (result.success) {
                // Show success message
                form.style.display = 'none';
                document.getElementById('successMessage').style.display = 'block';
                
                // Clear session storage
                sessionStorage.removeItem('selectedUserId');
                sessionStorage.removeItem('selectedUserName');
            } else {
                alert('Error submitting feedback: ' + result.message);
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        }
    });
}

// Initialize view feedback page
async function initializeViewFeedback() {
    const userId = sessionStorage.getItem('loggedInUserId');
    const userName = sessionStorage.getItem('loggedInUserName');
    
    if (!userId || !userName) {
        window.location.href = '/login';
        return;
    }
    
    document.getElementById('loggedInUser').textContent = userName;
    
    const feedbackContainer = document.getElementById('feedbackContainer');
    const noFeedback = document.getElementById('noFeedback');
    
    // Show loading state
    feedbackContainer.innerHTML = '<p style="text-align: center; color: #666;">Loading feedback...</p>';
    feedbackContainer.style.display = 'block';
    noFeedback.style.display = 'none';
    
    const result = await apiCall(`/feedback/${userId}`);
    
    if (result.success) {
        if (result.feedbacks.length === 0) {
            feedbackContainer.style.display = 'none';
            noFeedback.style.display = 'block';
        } else {
            feedbackContainer.innerHTML = '';
            feedbackContainer.style.display = 'flex';
            noFeedback.style.display = 'none';
            
            result.feedbacks.forEach(fb => {
                const feedbackItem = document.createElement('div');
                feedbackItem.className = 'feedback-item';
                
                const date = new Date(fb.createdAt);
                const formattedDate = date.toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'short', 
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                });
                
                feedbackItem.innerHTML = `
                    <div class="feedback-header">
                        <span class="feedback-anonymous">Anonymous User</span>
                        <span class="feedback-date">${formattedDate}</span>
                    </div>
                    <div class="feedback-text">${escapeHtml(fb.text)}</div>
                `;
                
                feedbackContainer.appendChild(feedbackItem);
            });
        }
    } else {
        feedbackContainer.innerHTML = '<p style="text-align: center; color: #c33;">Error loading feedback. Please try again.</p>';
    }
}

// Logout function
function logout() {
    sessionStorage.removeItem('loggedInUserId');
    sessionStorage.removeItem('loggedInUserName');
    sessionStorage.removeItem('authToken');
    window.location.href = '/';
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
