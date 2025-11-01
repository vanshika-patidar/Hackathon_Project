// Profile Edit JavaScript

// Base URL for API calls
const API_URL = window.location.hostname === 'localhost' ? 'http://localhost:5000/api' : '/api';

// DOM Elements
let profileEditBtn;
let profilePictureInput;
let profileAvatarImg;

// Current user data
let currentUser = null;

// Initialize profile edit functionality
document.addEventListener('DOMContentLoaded', async function() {
    // Initialize elements
    initElements();
    
    // Check if user is logged in
    if (!isLoggedIn()) {
        document.getElementById('auth-check-message').style.display = 'block';
        document.getElementById('posts').style.display = 'none';
        return;
    }
    
    // Load user data
    await loadUserData();
    
    // Initialize event listeners
    initEventListeners();
});

// Initialize DOM elements
function initElements() {
    profileEditBtn = document.getElementById('edit-profile-btn');
    profileAvatarImg = document.querySelector('.profile-avatar img');
    
    // Create hidden file input for profile picture upload if it doesn't exist
    if (!document.getElementById('profile-picture-input')) {
        profilePictureInput = document.createElement('input');
        profilePictureInput.type = 'file';
        profilePictureInput.id = 'profile-picture-input';
        profilePictureInput.accept = 'image/*';
        profilePictureInput.style.display = 'none';
        document.body.appendChild(profilePictureInput);
    } else {
        profilePictureInput = document.getElementById('profile-picture-input');
    }
}

// Initialize event listeners
function initEventListeners() {
    // Profile edit button
    if (profileEditBtn) {
        profileEditBtn.addEventListener('click', function(e) {
            e.preventDefault();
            openProfileEditModal();
        });
    }
    
    // Profile picture upload
    if (profileAvatarImg) {
        profileAvatarImg.addEventListener('click', () => {
            profilePictureInput.click();
        });
    }
    
    if (profilePictureInput) {
        profilePictureInput.addEventListener('change', uploadProfilePicture);
    }
}

// Load user data
async function loadUserData() {
    try {
        currentUser = await getCurrentUser();
        
        if (currentUser) {
            // Update profile information
            updateProfileUI(currentUser);
        }
    } catch (error) {
        console.error('Error loading user data:', error);
    }
}

// Update profile UI with user data
function updateProfileUI(user) {
    // Update profile name
    const profileName = document.getElementById('profile-name');
    if (profileName) profileName.textContent = user.name || 'User';
    
    // Set profile title based on user type
    const profileTitle = document.getElementById('profile-title');
    if (profileTitle) {
        let title = user.userType ? user.userType.charAt(0).toUpperCase() + user.userType.slice(1) : '';
        if (user.bio) {
            title += ' | ' + user.bio;
        }
        profileTitle.textContent = title || 'KrishiLink User';
    }
    
    // Set location
    const profileLocation = document.getElementById('profile-location');
    if (profileLocation) profileLocation.textContent = user.location || 'Location not specified';
    
    // Set connections
    const profileConnections = document.getElementById('profile-connections');
    if (profileConnections) {
        const connectionCount = user.following ? user.following.length : 0;
        profileConnections.textContent = `${connectionCount} Connection${connectionCount !== 1 ? 's' : ''}`;
    }
    
    // Update avatar if available
    if (profileAvatarImg && user.profileImage) {
        profileAvatarImg.src = user.profileImage.startsWith('http') ? 
            user.profileImage : 
            `images/${user.profileImage}`;
    }
}

// Open profile edit modal
function openProfileEditModal() {
    // Create modal container
    const modalContainer = document.createElement('div');
    modalContainer.className = 'modal-container';
    
    // Create modal content
    const modalContent = document.createElement('div');
    modalContent.className = 'modal-content';
    
    // Create modal header
    const modalHeader = document.createElement('div');
    modalHeader.className = 'modal-header';
    modalHeader.innerHTML = `
        <h2>Edit Profile</h2>
        <button class="modal-close"><i class="fas fa-times"></i></button>
    `;
    
    // Create modal body
    const modalBody = document.createElement('div');
    modalBody.className = 'modal-body';
    
    // Create form
    const form = document.createElement('form');
    form.id = 'profile-edit-form';
    form.innerHTML = `
        <div class="form-group">
            <label for="edit-name">Name</label>
            <input type="text" id="edit-name" value="${currentUser.name || ''}" required>
        </div>
        <div class="form-group">
            <label for="edit-location">Location</label>
            <input type="text" id="edit-location" value="${currentUser.location || ''}">
        </div>
        <div class="form-group">
            <label for="edit-bio">Bio</label>
            <textarea id="edit-bio" rows="3">${currentUser.bio || ''}</textarea>
        </div>
        <div class="form-group">
            <label for="edit-phone">Contact Phone</label>
            <input type="text" id="edit-phone" value="${currentUser.phone || ''}">
        </div>
        <div class="form-group">
            <label for="edit-expertise">Expertise (comma separated)</label>
            <input type="text" id="edit-expertise" value="${currentUser.expertise ? currentUser.expertise.join(', ') : ''}">
        </div>
        <div class="form-group">
            <label>Profile Picture</label>
            <div class="profile-picture-upload">
                <img src="${profileAvatarImg.src}" alt="Profile Picture" id="preview-profile-picture">
                <button type="button" id="change-picture-btn" class="btn btn-outline">Change Picture</button>
            </div>
        </div>
        <div class="form-actions">
            <button type="button" class="btn btn-outline modal-cancel">Cancel</button>
            <button type="submit" class="btn btn-primary">Save Changes</button>
        </div>
    `;

    // Add form submit handler
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = {
            name: document.getElementById('edit-name').value,
            location: document.getElementById('edit-location').value,
            bio: document.getElementById('edit-bio').value,
            phone: document.getElementById('edit-phone').value,
            expertise: document.getElementById('edit-expertise').value.split(',').map(item => item.trim()),
            profileImage: document.getElementById('preview-profile-picture').src,
            userType: currentUser.userType
        };

        // Update the profile UI
        await handleProfileUpdate(formData);
        
        // Close the modal
        document.body.removeChild(modalContainer);
    });
    
    // Append elements
    modalBody.appendChild(form);
    modalContent.appendChild(modalHeader);
    modalContent.appendChild(modalBody);
    modalContainer.appendChild(modalContent);
    document.body.appendChild(modalContainer);
    
    // Add event listeners
    const closeBtn = modalContainer.querySelector('.modal-close');
    closeBtn.addEventListener('click', () => {
        document.body.removeChild(modalContainer);
    });
    
    const cancelBtn = modalContainer.querySelector('.modal-cancel');
    cancelBtn.addEventListener('click', () => {
        document.body.removeChild(modalContainer);
    });
    
    const changePictureBtn = document.getElementById('change-picture-btn');
    changePictureBtn.addEventListener('click', () => {
        profilePictureInput.click();
    });
    
    // Preview profile picture when selected
    profilePictureInput.addEventListener('change', function() {
        if (this.files && this.files[0]) {
            const reader = new FileReader();
            reader.onload = function(e) {
                document.getElementById('preview-profile-picture').src = e.target.result;
            };
            reader.readAsDataURL(this.files[0]);
        }
    });
    
    // Form submission
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Get form values
        const name = document.getElementById('edit-name').value;
        const location = document.getElementById('edit-location').value;
        const bio = document.getElementById('edit-bio').value;
        const phone = document.getElementById('edit-phone').value;
        const expertise = document.getElementById('edit-expertise').value
            .split(',').map(item => item.trim()).filter(item => item);
        
        // Create updated user data
        const updatedUser = {
            name,
            location,
            bio,
            phone,
            expertise
        };
        
        try {
            // Update user profile
            await updateUserProfile(updatedUser);
            
            // Close modal
            document.body.removeChild(modalContainer);
            
            // Reload user data
            await loadUserData();
            
            // Show success message
            showNotification('Profile updated successfully!', 'success');
        } catch (error) {
            console.error('Error updating profile:', error);
            showNotification('Failed to update profile. Please try again.', 'error');
        }
    });
    
    // Add modal styles if not already added
    if (!document.getElementById('modal-styles')) {
        const modalStyles = document.createElement('style');
        modalStyles.id = 'modal-styles';
        modalStyles.textContent = `
            .modal-container {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background-color: rgba(0, 0, 0, 0.5);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 1000;
            }
            
            .modal-content {
                background-color: white;
                border-radius: 10px;
                width: 90%;
                max-width: 600px;
                max-height: 90vh;
                overflow-y: auto;
                box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
            }
            
            .modal-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 20px;
                border-bottom: 1px solid #eee;
            }
            
            .modal-header h2 {
                margin: 0;
            }
            
            .modal-close {
                background: none;
                border: none;
                font-size: 1.5rem;
                cursor: pointer;
                color: #666;
            }
            
            .modal-body {
                padding: 20px;
            }
            
            .form-group {
                margin-bottom: 20px;
            }
            
            .form-group label {
                display: block;
                margin-bottom: 8px;
                font-weight: 600;
            }
            
            .form-group input,
            .form-group textarea {
                width: 100%;
                padding: 12px;
                border: 1px solid #ddd;
                border-radius: 5px;
                font-size: 1rem;
            }
            
            .form-actions {
                display: flex;
                justify-content: flex-end;
                gap: 10px;
                margin-top: 20px;
            }
            
            .profile-picture-upload {
                display: flex;
                align-items: center;
                gap: 20px;
            }
            
            .profile-picture-upload img {
                width: 100px;
                height: 100px;
                border-radius: 50%;
                object-fit: cover;
            }
            
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 15px 20px;
                border-radius: 5px;
                color: white;
                font-weight: 600;
                z-index: 1001;
                opacity: 0;
                transform: translateY(-20px);
                transition: opacity 0.3s ease, transform 0.3s ease;
            }
            
            .notification.show {
                opacity: 1;
                transform: translateY(0);
            }
            
            .notification.success {
                background-color: #2c7744;
            }
            
            .notification.error {
                background-color: #e74c3c;
            }
        `;
        document.head.appendChild(modalStyles);
    }
}

// Upload profile picture
async function uploadProfilePicture(event) {
    if (!event.target.files || !event.target.files[0]) return;
    
    const file = event.target.files[0];
    const formData = new FormData();
    formData.append('profileImage', file);
    
    try {
        const token = getToken();
        const response = await fetch(`${API_URL}/auth/profile-image`, {
            method: 'POST',
            headers: {
                'x-auth-token': token
            },
            body: formData
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to upload profile picture');
        }
        
        // Update profile picture in UI
        profileAvatarImg.src = data.profileImage.startsWith('http') ? 
            data.profileImage : 
            `images/${data.profileImage}`;
        
        // Update current user data
        currentUser.profileImage = data.profileImage;
        
        // Update all instances of user avatar
        const postAvatars = document.querySelectorAll('.post-avatar img');
        postAvatars.forEach(avatar => {
            avatar.src = profileAvatarImg.src;
        });
        
        // Show success message
        showNotification('Profile picture updated successfully!', 'success');
    } catch (error) {
        console.error('Error uploading profile picture:', error);
        showNotification('Failed to upload profile picture. Please try again.', 'error');
    }
}

// Update user profile
async function updateUserProfile(userData) {
    try {
        const token = getToken();
        const response = await fetch(`${API_URL}/auth/me`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': token
            },
            body: JSON.stringify(userData)
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to update profile');
        }
        
        return data;
    } catch (error) {
        console.error('Update profile error:', error);
        throw error;
    }
}

// Show notification
function showNotification(message, type) {
    // Remove any existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        document.body.removeChild(existingNotification);
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    // Add to body
    document.body.appendChild(notification);
    
    // Show notification
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    // Hide notification after 3 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Function to get token from localStorage
function getToken() {
    return localStorage.getItem('token');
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
            localStorage.removeItem('token');
            throw new Error(data.message || 'Failed to get user data');
        }

        return data.data;
    } catch (error) {
        console.error('Get user error:', error);
        return null;
    }
}