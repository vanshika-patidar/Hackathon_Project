// Authentication JavaScript for FarmerEdu

// Base URL for API calls
const API_URL = window.location.hostname === 'localhost' ? 'http://localhost:5000/api' : '/api';

// Function to handle user registration
async function registerUser(userData) {
    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Registration failed');
        }

        return data;
    } catch (error) {
        console.error('Registration error:', error);
        throw error;
    }
}

// Function to handle user login
async function loginUser(credentials) {
    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(credentials)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Login failed');
        }

        return data;
    } catch (error) {
        console.error('Login error:', error);
        throw error;
    }
}

// Function to save token to localStorage
function setToken(token) {
    localStorage.setItem('token', token);
}

// Function to get token from localStorage
function getToken() {
    return localStorage.getItem('token');
}

// Function to remove token from localStorage (logout)
function removeToken() {
    localStorage.removeItem('token');
}

// Function to check if user is logged in
function isLoggedIn() {
    return !!getToken();
}

// Function to get current user data
async function getCurrentUser() {
    try {
        const token = getToken();
        
        if (!token) {
            return null;
        }
        
        const response = await fetch(`${API_URL}/auth/me`, {
            headers: {
                'x-auth-token': token
            }
        });

        const data = await response.json();

        if (!response.ok) {
            removeToken();
            throw new Error(data.message || 'Failed to get user data');
        }

        return data.data;
    } catch (error) {
        console.error('Get user error:', error);
        return null;
    }
}

// Function to handle logout
function logout() {
    removeToken();
    window.location.href = 'login.html';
}

// Function to load profile data on profile page
async function loadProfileData() {
    // Check if user is logged in
    if (!isLoggedIn()) {
        // Hide profile content
        document.querySelectorAll('.profile-tabcontent, .profile-tabs').forEach(el => {
            el.style.display = 'none';
        });
        
        // Show authentication message
        const authCheckMessage = document.getElementById('auth-check-message');
        if (authCheckMessage) {
            authCheckMessage.style.display = 'block';
        }
        
        // Hide profile header details
        const profileHeader = document.querySelector('.profile-header');
        if (profileHeader) {
            profileHeader.style.display = 'none';
        }
        return;
    }
    
    // Load user profile data
    try {
        const user = await getCurrentUser();
        
        if (user) {
            // Update profile information
            const profileName = document.getElementById('profile-name');
            if (profileName) profileName.textContent = user.name || 'User';
            
            // Set profile title based on user type
            const profileTitle = document.getElementById('profile-title');
            if (profileTitle) {
                let title = user.userType || '';
                if (user.bio) {
                    title += ' | ' + user.bio;
                }
                profileTitle.textContent = title || 'KrishiLink User';
            }
            
            // Set location
            const profileLocation = document.getElementById('profile-location');
            if (profileLocation) profileLocation.textContent = user.location || 'Location not specified';
            
            // Update avatar if available
            const profileAvatar = document.querySelector('.profile-avatar img');
            if (profileAvatar && user.avatar) {
                profileAvatar.src = user.avatar;
            }
            
            // Update post author information
            const postAuthorNames = document.querySelectorAll('.post-author h3');
            postAuthorNames.forEach(element => {
                element.textContent = user.name;
            });
            
            // Update post avatars
            const postAvatars = document.querySelectorAll('.post-avatar img');
            postAvatars.forEach(avatar => {
                if (user.avatar) {
                    avatar.src = user.avatar;
                }
            });
        }
    } catch (error) {
        console.error('Error loading profile data:', error);
    }
}

// Check authentication status on page load
// Add a style to hide content until authentication is checked
document.head.insertAdjacentHTML('beforeend', `
    <style>
        body.auth-loading .auth-dependent {
            opacity: 0;
            transition: opacity 0.3s ease;
        }
        body:not(.auth-loading) .auth-dependent {
            opacity: 1;
        }
    </style>
`);

// Mark body as loading during authentication check
document.body.classList.add('auth-loading');

document.addEventListener('DOMContentLoaded', function() {
    // Add auth-dependent class to elements that change based on auth state
    const authButtons = document.querySelector('.auth-buttons');
    if (authButtons) {
        authButtons.classList.add('auth-dependent');
    }
    
    // Add auth-dependent class to profile nav link
    const profileNavLink = document.querySelector('nav ul li a[href="profile.html"]');
    if (profileNavLink && profileNavLink.parentElement) {
        profileNavLink.parentElement.classList.add('auth-dependent');
    }
    
    // Add auth-dependent class to Join Now buttons
    const joinNowButtons = document.querySelectorAll('a[href="register.html"].btn-primary');
    if (joinNowButtons.length > 0) {
        joinNowButtons.forEach(button => {
            if (button.closest('.hero') || button.closest('.cta')) {
                button.classList.add('auth-dependent');
            }
        });
    }
    
    // Update UI based on authentication status
    updateAuthUI().then(() => {
        // Remove loading class after auth check is complete
        document.body.classList.remove('auth-loading');
        
        // Initialize global dropdown listener
        initializeDropdownListeners();
    });
    
    // Check if we're on the profile page and load profile data
    if (window.location.pathname.includes('profile.html')) {
        loadProfileData();
    }
});

// Function to initialize dropdown listeners globally
function initializeDropdownListeners() {
    // Set up dropdown toggle for all dropdown buttons
    const dropdownBtns = document.querySelectorAll('.user-dropdown-btn');
    dropdownBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            this.nextElementSibling.classList.toggle('show');
        });
    });
    
    // Close dropdown when clicking outside
    window.addEventListener('click', function(e) {
        if (!e.target.matches('.user-dropdown-btn') && !e.target.closest('.user-dropdown-btn')) {
            const dropdowns = document.getElementsByClassName('user-dropdown-content');
            for (let i = 0; i < dropdowns.length; i++) {
                if (dropdowns[i].classList.contains('show')) {
                    dropdowns[i].classList.remove('show');
                }
            }
        }
    });
}

// Function to update UI based on authentication status
async function updateAuthUI() {
    const isAuthenticated = isLoggedIn();
    const authButtons = document.querySelector('.auth-buttons');
    
    if (authButtons) {
        if (isAuthenticated) {
            try {
                const user = await getCurrentUser();
                
                if (user) {
                    // Update auth buttons with user name and dropdown
                    authButtons.innerHTML = `
                        <div class="user-dropdown">
                            <a href="#" class="btn btn-outline user-dropdown-btn">${user.name} <i class="fas fa-caret-down"></i></a>
                            <div class="user-dropdown-content">
                                <a href="profile.html"><i class="fas fa-user"></i> My Profile</a>
                                <a href="settings.html"><i class="fas fa-cog"></i> Settings</a>
                                <a href="#" onclick="logout(); return false;"><i class="fas fa-sign-out-alt"></i> Logout</a>
                            </div>
                        </div>
                    `;
                }
            } catch (error) {
                console.error('Error getting user data:', error);
                // If there's an error getting user data, show login/register buttons
                authButtons.innerHTML = `
                    <a href="login.html" class="btn btn-outline">Log In</a>
                    <a href="register.html" class="btn btn-primary">Register</a>
                `;
            }
        } else {
            // If not authenticated, show login and register buttons
            authButtons.innerHTML = `
                <a href="login.html" class="btn btn-outline">Log In</a>
                <a href="register.html" class="btn btn-primary">Register</a>
            `;
        }
    }
    
    // Update all Join Now buttons across the site
    updateJoinNowButtons(isAuthenticated);
    
    // Update navigation menu - hide/show My Profile link
    updateProfileNavLink(isAuthenticated);
    
    // Return a resolved promise to ensure we can chain after this function
    return Promise.resolve();
}

// Helper function to update Join Now buttons
function updateJoinNowButtons(isAuthenticated) {
    const joinNowButtons = document.querySelectorAll('a[href="register.html"].btn-primary');
    if (joinNowButtons.length > 0) {
        joinNowButtons.forEach(button => {
            // If it's in the hero section or CTA section, handle visibility
            if (button.closest('.hero') || button.closest('.cta')) {
                button.style.display = isAuthenticated ? 'none' : 'inline-block';
            }
        });
    }
}

// Helper function to update profile navigation link
function updateProfileNavLink(isAuthenticated) {
    const profileNavLink = document.querySelector('nav ul li a[href="profile.html"]');
    if (profileNavLink) {
        if (isAuthenticated) {
            profileNavLink.parentElement.style.display = 'block';
        } else {
            profileNavLink.parentElement.style.display = 'none';
        }
    }
}

// Handle registration form submission
if (document.getElementById('reg-form')) {
    document.getElementById('reg-form').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Get form data
        const userData = {
            name: document.getElementById('reg-name').value.trim(),
            email: document.getElementById('reg-email').value.trim(),
            phone: document.getElementById('reg-phone').value.trim(),
            password: document.getElementById('reg-password').value,
            userType: document.getElementById('reg-user-type').value,
            location: document.getElementById('reg-location') ? document.getElementById('reg-location').value.trim() : '',
            bio: document.getElementById('reg-bio') ? document.getElementById('reg-bio').value.trim() : ''
        };
        
        // Validate form data
        if (userData.name.length < 2) {
            alert('Please enter your full name');
            return;
        }
        
        if (!isValidEmail(userData.email)) {
            alert('Please enter a valid email address');
            return;
        }
        
        if (!isValidPhone(userData.phone)) {
            alert('Please enter a valid phone number');
            return;
        }
        
        if (userData.password.length < 6) {
            alert('Password must be at least 6 characters long');
            return;
        }
        
        const confirmPassword = document.getElementById('reg-confirm-password').value.trim();
        if (userData.password !== confirmPassword) {
            alert('Passwords do not match');
            return;
        }
        
        if (userData.userType === '') {
            alert('Please select a user type');
            return;
        }
        
        try {
            const result = await registerUser(userData);
            
            if (result.success) {
                // Save token
                setToken(result.token);
                
                // Show success message
                alert('Registration successful! Redirecting to dashboard...');
                
                // Redirect to dashboard or home page
                window.location.href = 'index.html';
            }
        } catch (error) {
            alert(error.message || 'Registration failed. Please try again.');
        }
    });
}

// Handle login form submission
if (document.getElementById('login-form')) {
    document.getElementById('login-form').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Get form data
        const credentials = {
            email: document.getElementById('login-email').value.trim(),
            password: document.getElementById('login-password').value
        };
        
        // Validate form data
        if (!isValidEmail(credentials.email)) {
            alert('Please enter a valid email address');
            return;
        }
        
        if (credentials.password.length < 6) {
            alert('Password must be at least 6 characters long');
            return;
        }
        
        try {
            const result = await loginUser(credentials);
            
            if (result.success) {
                // Save token
                setToken(result.token);
                
                // Show success message
                alert('Login successful! Redirecting...');
                
                // Redirect to dashboard or home page
                window.location.href = 'index.html';
            }
        } catch (error) {
            alert(error.message || 'Login failed. Please check your credentials.');
        }
    });
}

// Helper function to validate email
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Helper function to validate phone number
function isValidPhone(phone) {
    const phoneRegex = /^\+?[0-9]{10,15}$/;
    return phoneRegex.test(phone);
}