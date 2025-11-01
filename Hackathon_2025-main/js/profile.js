// Profile Page JavaScript

// Base URL for API calls
const API_URL = window.location.hostname === 'localhost' ? 'http://localhost:5000/api' : '/api';

// DOM Elements
let profileEditBtn;
let profilePictureInput;
let postForm;
let postInput;
let postSubmitBtn;
let postsContainer;
let activityContainer;
let machineryContainer;
let marketplaceContainer;
let coursesContainer;
let profileCoverElement;
let profileAvatarImg;

// Current user data
let currentUser = null;

// Initialize profile page
document.addEventListener('DOMContentLoaded', async function() {
    // Initialize elements
    initElements();
    
    // Check if user is logged in
    if (!isLoggedIn()) {
        return;
    }
    
    // Load user data
    await loadUserData();
    
    // Initialize event listeners
    initEventListeners();
    
    // Load user content for each tab
    loadUserPosts();
    loadUserActivity();
    loadUserMachinery();
    loadUserMarketplace();
    loadUserCourses();
});

// Initialize DOM elements
function initElements() {
    profileEditBtn = document.getElementById('edit-profile-btn');
    profilePictureInput = document.getElementById('profile-picture-input');
    postForm = document.querySelector('.post-form');
    postInput = document.querySelector('.post-input');
    postSubmitBtn = document.querySelector('.post-form .btn-primary');
    postsContainer = document.querySelector('.posts-container');
    activityContainer = document.querySelector('.activity-container');
    machineryContainer = document.querySelector('#machinery .user-items-grid');
    marketplaceContainer = document.querySelector('#marketplace .user-items-grid');
    coursesContainer = document.querySelector('#courses .user-items-grid');
    profileCoverElement = document.querySelector('.profile-cover');
    profileAvatarImg = document.querySelector('.profile-avatar img');
    
    // Create hidden file input for profile picture upload
    if (!profilePictureInput) {
        profilePictureInput = document.createElement('input');
        profilePictureInput.type = 'file';
        profilePictureInput.id = 'profile-picture-input';
        profilePictureInput.accept = 'image/*';
        profilePictureInput.style.display = 'none';
        document.body.appendChild(profilePictureInput);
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
    
    // Post form submission
    if (postForm) {
        postForm.addEventListener('submit', function(e) {
            e.preventDefault();
            createPost();
        });
    }
    
    if (postSubmitBtn) {
        postSubmitBtn.addEventListener('click', function(e) {
            e.preventDefault();
            createPost();
        });
    }
    
    // Add event listeners for photo, video, and link attachments
    const photoAttachment = document.querySelector('.post-attachment:nth-child(1)');
    if (photoAttachment) {
        photoAttachment.addEventListener('click', () => {
            // Create a file input and trigger it
            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.accept = 'image/*';
            fileInput.style.display = 'none';
            document.body.appendChild(fileInput);
            
            fileInput.addEventListener('change', function() {
                if (this.files && this.files[0]) {
                    // Handle the selected file (in a real app, you would upload this)
                    alert('Photo selected: ' + this.files[0].name);
                    // For demo purposes, we'll just show a message
                    const previewText = document.createElement('div');
                    previewText.className = 'attachment-preview';
                    previewText.innerHTML = `<i class="fas fa-image"></i> ${this.files[0].name}`;
                    
                    // Remove any existing preview
                    const existingPreview = postForm.querySelector('.attachment-preview');
                    if (existingPreview) {
                        existingPreview.remove();
                    }
                    
                    // Add the preview before the button
                    postForm.insertBefore(previewText, postSubmitBtn.parentNode);
                }
                document.body.removeChild(fileInput);
            });
            
            fileInput.click();
        });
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
            `${API_URL}/uploads/${user.profileImage}`;
    }
    
    // Update post author information
    const postAuthorNames = document.querySelectorAll('.post-author h3');
    postAuthorNames.forEach(element => {
        element.textContent = user.name;
    });
    
    // Update post avatars
    const postAvatars = document.querySelectorAll('.post-avatar img');
    postAvatars.forEach(avatar => {
        if (user.profileImage) {
            avatar.src = user.profileImage.startsWith('http') ? 
                user.profileImage : 
                `${API_URL}/uploads/${user.profileImage}`;
        }
    });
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
        const expertise = document.getElementById('edit-expertise').value
            .split(',').map(item => item.trim()).filter(item => item);
        
        // Create updated user data
        const updatedUser = {
            name,
            location,
            bio,
            expertise
        };
        
        try {
            // Update user profile
            await updateUserProfile(updatedUser);
            
            // Close modal
            document.body.removeChild(modalContainer);
            
            // Reload user data
            await loadUserData();
        } catch (error) {
            console.error('Error updating profile:', error);
            alert('Failed to update profile. Please try again.');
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
            
            .attachment-preview {
                background-color: #f5f5f5;
                padding: 10px;
                border-radius: 5px;
                margin-bottom: 15px;
                display: flex;
                align-items: center;
                gap: 10px;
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
            `${API_URL}/uploads/${data.profileImage}`;
        
        // Update current user data
        currentUser.profileImage = data.profileImage;
        
        // Update all instances of user avatar
        const postAvatars = document.querySelectorAll('.post-avatar img');
        postAvatars.forEach(avatar => {
            avatar.src = profileAvatarImg.src;
        });
        
        // Show success message
        alert('Profile picture updated successfully!');
    } catch (error) {
        console.error('Error uploading profile picture:', error);
        alert('Failed to upload profile picture. Please try again.');
    }
}

// Update user profile
async function updateUserProfile(userData) {
    try {
        const token = getToken();
        const response = await fetch(`${API_URL}/auth/update-profile`, {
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

// Create a new post
async function createPost() {
    const content = postInput.value.trim();
    
    if (!content) {
        alert('Please enter some content for your post');
        return;
    }
    
    try {
        const token = getToken();
        const response = await fetch(`${API_URL}/posts`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': token
            },
            body: JSON.stringify({ content })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to create post');
        }
        
        // Clear input
        postInput.value = '';
        
        // Remove any attachment preview
        const attachmentPreview = postForm.querySelector('.attachment-preview');
        if (attachmentPreview) {
            attachmentPreview.remove();
        }
        
        // Add new post to UI
        addPostToUI(data);
        
        // Show success message
        alert('Post created successfully!');
    } catch (error) {
        console.error('Error creating post:', error);
        alert('Failed to create post. Please try again.');
    }
}

// Add post to UI
function addPostToUI(post) {
    const postElement = document.createElement('div');
    postElement.className = 'post-item';
    
    // Format date
    const postDate = new Date(post.createdAt);
    const timeAgo = getTimeAgo(postDate);
    
    postElement.innerHTML = `
        <div class="post-header">
            <div class="post-avatar">
                <img src="${currentUser.profileImage ? 
                    (currentUser.profileImage.startsWith('http') ? 
                        currentUser.profileImage : 
                        `${API_URL}/uploads/${currentUser.profileImage}`) : 
                    'images/farmer-avatar.jpg'}" alt="User Avatar">
            </div>
            <div class="post-author">
                <h3>${currentUser.name}</h3>
                <p class="post-time">${timeAgo}</p>
            </div>
        </div>
        <div class="post-content">
            <p>${post.content}</p>
            ${post.image ? `<img src="${post.image}" alt="Post Image" class="post-image">` : ''}
        </div>
        <div class="post-footer">
            <div class="post-reactions">
                <div class="post-reaction">
                    <i class="fas fa-thumbs-up"></i>
                    <span>0 Likes</span>
                </div>
                <div class="post-reaction">
                    <i class="fas fa-comment"></i>
                    <span>0 Comments</span>
                </div>
                <div class="post-reaction">
                    <i class="fas fa-share"></i>
                    <span>Share</span>
                </div>
            </div>
        </div>
    `;
    
    // Add event listeners for reactions
    const likeButton = postElement.querySelector('.post-reaction:nth-child(1)');
    likeButton.addEventListener('click', function() {
        const likeCount = parseInt(this.querySelector('span').textContent) || 0;
        this.querySelector('span').textContent = `${likeCount + 1} Likes`;
        this.classList.add('liked');
    });
    
    // Add to posts container at the beginning
    postsContainer.insertBefore(postElement, postsContainer.firstChild);
}

// Load user posts
async function loadUserPosts() {
    try {
        const token = getToken();
        const response = await fetch(`${API_URL}/posts/user`, {
            headers: {
                'x-auth-token': token
            }
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to load posts');
        }
        
        // Clear existing posts
        postsContainer.innerHTML = '';
        
        // Add posts to UI
        if (data.length === 0) {
            postsContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-file-alt" style="font-size: 48px; color: #ccc; margin-bottom: 20px;"></i>
                    <h3>No Posts Yet</h3>
                    <p>Share your first update or question with the community!</p>
                </div>
            `;
        } else {
            data.forEach(post => addPostToUI(post));
        }
    } catch (error) {
        console.error('Error loading posts:', error);
        postsContainer.innerHTML = `
            <div class="error-state">
                <i class="fas fa-exclamation-circle" style="font-size: 48px; color: #e74c3c; margin-bottom: 20px;"></i>
                <h3>Failed to Load Posts</h3>
                <p>Please try refreshing the page.</p>
            </div>
        `;
    }
}

// Load user activity
async function loadUserActivity() {
    try {
        const token = getToken();
        const response = await fetch(`${API_URL}/auth/activity`, {
            headers: {
                'x-auth-token': token
            }
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to load activity');
        }
        
        // Clear existing activity
        activityContainer.innerHTML = '';
        
        // Add activity to UI
        if (data.length === 0) {
            activityContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-history" style="font-size: 48px; color: #ccc; margin-bottom: 20px;"></i>
                    <h3>No Activity Yet</h3>
                    <p>Your recent activities will appear here.</p>
                </div>
            `;
        } else {
            data.forEach(activity => {
                const activityElement = document.createElement('div');
                activityElement.className = 'activity-item';
                
                // Format date
                const activityDate = new Date(activity.date);
                const timeAgo = getTimeAgo(activityDate);
                
                // Determine icon based on activity type
                let icon = 'fa-bell';
                if (activity.type === 'post') icon = 'fa-file-alt';
                if (activity.type === 'machinery') icon = 'fa-tractor';
                if (activity.type === 'marketplace') icon = 'fa-shopping-cart';
                if (activity.type === 'course') icon = 'fa-graduation-cap';
                if (activity.type === 'connection') icon = 'fa-user-plus';
                
                activityElement.innerHTML = `
                    <div class="activity-icon">
                        <i class="fas ${icon}"></i>
                    </div>
                    <div class="activity-details">
                        <h3>${activity.title}</h3>
                        <p class="activity-time">${timeAgo}</p>
                        <p>${activity.description || ''}</p>
                    </div>
                `;
                
                activityContainer.appendChild(activityElement);
            });
        }
    } catch (error) {
        console.error('Error loading activity:', error);
        activityContainer.innerHTML = `
            <div class="error-state">
                <i class="fas fa-exclamation-circle" style="font-size: 48px; color: #e74c3c; margin-bottom: 20px;"></i>
                <h3>Failed to Load Activity</h3>
                <p>Please try refreshing the page.</p>
            </div>
        `;
    }
}

// Load user machinery
async function loadUserMachinery() {
    try {
        const token = getToken();
        const response = await fetch(`${API_URL}/machinery/user`, {
            headers: {
                'x-auth-token': token
            }
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to load machinery');
        }
        
        // Clear existing machinery
        machineryContainer.innerHTML = '';
        
        // Add machinery to UI
        if (data.length === 0) {
            machineryContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-tractor" style="font-size: 48px; color: #ccc; margin-bottom: 20px;"></i>
                    <h3>No Machinery Listings Yet</h3>
                    <p>Add your first machinery listing to rent it out!</p>
                </div>
            `;
        } else {
            data.forEach(machinery => {
                const machineryElement = document.createElement('div');
                machineryElement.className = 'machinery-item';
                
                machineryElement.innerHTML = `
                    <div class="machinery-image">
                        <img src="${machinery.image || 'images/tractor.jpg'}" alt="${machinery.name}">
                        <span class="machinery-tag">${machinery.status.toUpperCase()}</span>
                    </div>
                    <div class="machinery-details">
                        <h3>${machinery.name}</h3>
                        <div class="machinery-meta">
                            <span><i class="fas fa-map-marker-alt"></i> ${machinery.location}</span>
                            <span><i class="fas fa-calendar"></i> ${machinery.availability}</span>
                        </div>
                        <p class="machinery-price">$${machinery.price}/${machinery.priceUnit}</p>
                        <div class="machinery-actions">
                            <a href="machinery-edit.html?id=${machinery._id}" class="btn-small">Edit</a>
                            <a href="#" class="btn-small delete-machinery" data-id="${machinery._id}">Delete</a>
                        </div>
                    </div>
                `;
                
                // Add event listener for delete button
                const deleteBtn = machineryElement.querySelector('.delete-machinery');
                deleteBtn.addEventListener('click', async function(e) {
                    e.preventDefault();
                    
                    if (confirm('Are you sure you want to delete this machinery listing?')) {
                        try {
                            const token = getToken();
                            const response = await fetch(`${API_URL}/machinery/${this.dataset.id}`, {
                                method: 'DELETE',
                                headers: {
                                    'x-auth-token': token
                                }
                            });
                            
                            if (!response.ok) {
                                const data = await response.json();
                                throw new Error(data.message || 'Failed to delete machinery');
                            }
                            
                            // Remove from UI
                            machineryContainer.removeChild(machineryElement);
                            
                            // Show success message
                            alert('Machinery listing deleted successfully!');
                            
                            // Check if container is empty
                            if (machineryContainer.children.length === 0) {
                                machineryContainer.innerHTML = `
                                    <div class="empty-state">
                                        <i class="fas fa-tractor" style="font-size: 48px; color: #ccc; margin-bottom: 20px;"></i>
                                        <h3>No Machinery Listings Yet</h3>
                                        <p>Add your first machinery listing to rent it out!</p>
                                    </div>
                                `;
                            }
                        } catch (error) {
                            console.error('Error deleting machinery:', error);
                            alert('Failed to delete machinery listing. Please try again.');
                        }
                    }
                });
                
                machineryContainer.appendChild(machineryElement);
            });
        }
    } catch (error) {
        console.error('Error loading machinery:', error);
        machineryContainer.innerHTML = `
            <div class="error-state">
                <i class="fas fa-exclamation-circle" style="font-size: 48px; color: #e74c3c; margin-bottom: 20px;"></i>
                <h3>Failed to Load Machinery</h3>
                <p>Please try refreshing the page.</p>
            </div>
        `;
    }
}

// Helper function to format time ago
function getTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    
    let interval = Math.floor(seconds / 31536000);
    if (interval >= 1) {
        return interval === 1 ? '1 year ago' : `${interval} years ago`;
    }
    
    interval = Math.floor(seconds / 2592000);
    if (interval >= 1) {
        return interval === 1 ? '1 month ago' : `${interval} months ago`;
    }
    
    interval = Math.floor(seconds / 86400);
    if (interval >= 1) {
        return interval === 1 ? '1 day ago' : `${interval} days ago`;
    }
    
    interval = Math.floor(seconds / 3600);
    if (interval >= 1) {
        return interval === 1 ? '1 hour ago' : `${interval} hours ago`;
    }
    
    interval = Math.floor(seconds / 60);
    if (interval >= 1) {
        return interval === 1 ? '1 minute ago' : `${interval} minutes ago`;
    }
    
    return seconds < 10 ? 'just now' : `${Math.floor(seconds)} seconds ago`;
}

// Helper function to format time ago
function getTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    
    let interval = Math.floor(seconds / 31536000);
    if (interval >= 1) {
        return interval === 1 ? '1 year ago' : `${interval} years ago`;
    }
    
    interval = Math.floor(seconds / 2592000);
    if (interval >= 1) {
        return interval === 1 ? '1 month ago' : `${interval} months ago`;
    }
    
    interval = Math.floor(seconds / 86400);
    if (interval >= 1) {
        return interval === 1 ? '1 day ago' : `${interval} days ago`;
    }
    
    interval = Math.floor(seconds / 3600);
    if (interval >= 1) {
        return interval === 1 ? '1 hour ago' : `${interval} hours ago`;
    }
    
    interval = Math.floor(seconds / 60);
    if (interval >= 1) {
        return interval === 1 ? '1 minute ago' : `${interval} minutes ago`;
    }
    
    return seconds < 10 ? 'just now' : `${Math.floor(seconds)} seconds ago`;
}


// Helper function to format time ago
function getTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    
    let interval = Math.floor(seconds / 31536000);
    if (interval >= 1) {
        return interval === 1 ? '1 year ago' : `${interval} years ago`;
    }
    
    interval = Math.floor(seconds / 2592000);
    if (interval >= 1) {
        return interval === 1 ? '1 month ago' : `${interval} months ago`;
    }
    
    interval = Math.floor(seconds / 86400);
    if (interval >= 1) {
        return interval === 1 ? '1 day ago' : `${interval} days ago`;
    }
    
    interval = Math.floor(seconds / 3600);
    if (interval >= 1) {
        return interval === 1 ? '1 hour ago' : `${interval} hours ago`;
    }
    
    interval = Math.floor(seconds / 60);
    if (interval >= 1) {
        return interval === 1 ? '1 minute ago' : `${interval} minutes ago`;
    }
    
    return seconds < 10 ? 'just now' : `${Math.floor(seconds)} seconds ago`;
}