// Feed Redesign JavaScript

// Base URL for API calls
const API_URL = window.location.hostname === 'localhost' ? 'http://localhost:5000/api' : '/api';

// DOM Elements
let postForm;
let postInput;
let postSubmitBtn;
let feedPostsContainer;
let filterTabs;
let connectionsList;
let suggestedConnectionsList;
let userAvatar;
let sidebarUserAvatar;
let sidebarUserName;
let sidebarUserTitle;
let postCountElement;
let followingCountElement;
let followerCountElement;
let authButtons;
let userMenu;
let selectedFile = null;

// Current user data
let currentUser = null;

// Current filter
let currentFilter = 'all';

// Initialize feed page
document.addEventListener('DOMContentLoaded', async function() {
    // Initialize elements
    initElements();
    
    // Check if user is logged in
    if (isLoggedIn()) {
        // Show user menu instead of auth buttons
        if (authButtons) authButtons.style.display = 'none';
        if (userMenu) userMenu.style.display = 'flex';
        
        // Load user data
        await loadUserData();
        
        // Initialize event listeners
        initEventListeners();
        
        // Load feed content
        loadFeedPosts(currentFilter);
        loadUserConnections();
        loadSuggestedConnections();
    } else {
        // Redirect to login page
        window.location.href = 'login.html';
    }
});

// Initialize DOM elements
function initElements() {
    postForm = document.getElementById('post-form');
    postInput = document.querySelector('.post-input');
    postSubmitBtn = document.querySelector('.post-form .btn-primary');
    feedPostsContainer = document.getElementById('feed-posts');
    filterTabs = document.querySelectorAll('.filter-tab');
    connectionsList = document.getElementById('connection-list');
    suggestedConnectionsList = document.getElementById('suggested-connections');
    userAvatar = document.getElementById('user-avatar');
    sidebarUserAvatar = document.getElementById('sidebar-user-avatar');
    sidebarUserName = document.getElementById('sidebar-user-name');
    sidebarUserTitle = document.getElementById('sidebar-user-title');
    postCountElement = document.getElementById('post-count');
    followingCountElement = document.getElementById('following-count');
    followerCountElement = document.getElementById('follower-count');
    authButtons = document.querySelector('.auth-buttons');
    userMenu = document.getElementById('user-menu');
}

// Initialize event listeners
function initEventListeners() {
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
    
    // Filter tabs
    if (filterTabs) {
        filterTabs.forEach(tab => {
            tab.addEventListener('click', function() {
                // Remove active class from all tabs
                filterTabs.forEach(t => t.classList.remove('active'));
                
                // Add active class to clicked tab
                this.classList.add('active');
                
                // Update current filter
                currentFilter = this.dataset.filter;
                
                // Load posts with new filter
                loadFeedPosts(currentFilter);
            });
        });
    }
    
    // Logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            logout();
            window.location.href = 'login.html';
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
                    selectedFile = this.files[0];
                    
                    // Show preview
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
    
    // Video attachment
    const videoAttachment = document.querySelector('.post-attachment:nth-child(2)');
    if (videoAttachment) {
        videoAttachment.addEventListener('click', () => {
            // Create a file input and trigger it
            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.accept = 'video/*';
            fileInput.style.display = 'none';
            document.body.appendChild(fileInput);
            
            fileInput.addEventListener('change', function() {
                if (this.files && this.files[0]) {
                    selectedFile = this.files[0];
                    
                    // Show preview
                    const previewText = document.createElement('div');
                    previewText.className = 'attachment-preview';
                    previewText.innerHTML = `<i class="fas fa-video"></i> ${this.files[0].name}`;
                    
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
    
    // Link attachment
    const linkAttachment = document.querySelector('.post-attachment:nth-child(3)');
    if (linkAttachment) {
        linkAttachment.addEventListener('click', () => {
            const link = prompt('Enter the URL:');
            if (link && isValidURL(link)) {
                // Show preview
                const previewText = document.createElement('div');
                previewText.className = 'attachment-preview';
                previewText.innerHTML = `<i class="fas fa-link"></i> ${link}`;
                
                // Remove any existing preview
                const existingPreview = postForm.querySelector('.attachment-preview');
                if (existingPreview) {
                    existingPreview.remove();
                }
                
                // Add the preview before the button
                postForm.insertBefore(previewText, postSubmitBtn.parentNode);
                
                // Store the link
                selectedFile = { type: 'link', url: link };
            } else if (link) {
                alert('Please enter a valid URL');
            }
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
    // Update avatar
    if (userAvatar && user.profileImage) {
        userAvatar.src = user.profileImage.startsWith('http') ? 
            user.profileImage : 
            `images/${user.profileImage}`;
    }
    
    if (sidebarUserAvatar && user.profileImage) {
        sidebarUserAvatar.src = user.profileImage.startsWith('http') ? 
            user.profileImage : 
            `images/${user.profileImage}`;
    }
    
    // Update name
    if (sidebarUserName) {
        sidebarUserName.textContent = user.name || 'User';
    }
    
    // Update title
    if (sidebarUserTitle) {
        let title = user.userType ? user.userType.charAt(0).toUpperCase() + user.userType.slice(1) : '';
        if (user.bio) {
            title += ' | ' + user.bio;
        }
        sidebarUserTitle.textContent = title || 'KrishiLink User';
    }
    
    // Update stats
    if (postCountElement) {
        // Get post count from API
        fetchPostCount(user._id).then(count => {
            postCountElement.textContent = count;
        });
    }
    
    if (followingCountElement && user.following) {
        followingCountElement.textContent = user.following.length;
    }
    
    if (followerCountElement && user.followers) {
        followerCountElement.textContent = user.followers.length;
    }
}

// Fetch post count for user
async function fetchPostCount(userId) {
    try {
        const token = getToken();
        const response = await fetch(`${API_URL}/posts/count/${userId}`, {
            headers: {
                'x-auth-token': token
            }
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to fetch post count');
        }
        
        return data.count;
    } catch (error) {
        console.error('Error fetching post count:', error);
        return 0;
    }
}

// Load feed posts
async function loadFeedPosts(filter = 'all') {
    try {
        // Show loading state
        feedPostsContainer.innerHTML = '<div class="loading">Loading posts...</div>';
        
        // Build query parameters
        let url = `${API_URL}/posts`;
        const params = new URLSearchParams();
        
        if (filter === 'following' && currentUser && currentUser.following) {
            // Get posts from users the current user is following
            params.append('users', currentUser.following.join(','));
        } else if (filter === 'popular') {
            // Get popular posts (most likes/comments)
            params.append('sort', 'popular');
        } else if (filter === 'latest') {
            // Get latest posts
            params.append('sort', 'latest');
        }
        
        if (params.toString()) {
            url += `?${params.toString()}`;
        }
        
        const token = getToken();
        const response = await fetch(url, {
            headers: {
                'x-auth-token': token
            }
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to load posts');
        }
        
        // Clear container
        feedPostsContainer.innerHTML = '';
        
        // Check if there are posts
        if (!data.data || data.data.length === 0) {
            feedPostsContainer.innerHTML = `
                <div class="no-posts">
                    <i class="fas fa-seedling" style="font-size: 48px; color: #2c7744; margin-bottom: 20px;"></i>
                    <h3>No posts to show</h3>
                    <p>${filter === 'following' ? 'Follow more users to see their posts here.' : 'Be the first to create a post!'}</p>
                </div>
            `;
            return;
        }
        
        // Add posts to UI
        data.data.forEach(post => {
            addPostToUI(post);
        });
    } catch (error) {
        console.error('Error loading posts:', error);
        feedPostsContainer.innerHTML = `<div class="error">Error loading posts: ${error.message}</div>`;
    }
}

// Load user connections
async function loadUserConnections() {
    if (!connectionsList || !currentUser || !currentUser.following || currentUser.following.length === 0) {
        if (connectionsList) {
            connectionsList.innerHTML = '<div class="no-connections">You are not following anyone yet.</div>';
        }
        return;
    }
    
    try {
        // Show loading state
        connectionsList.innerHTML = '<div class="loading">Loading connections...</div>';
        
        const token = getToken();
        const response = await fetch(`${API_URL}/auth/users?ids=${currentUser.following.join(',')}`, {
            headers: {
                'x-auth-token': token
            }
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to load connections');
        }
        
        // Clear container
        connectionsList.innerHTML = '';
        
        // Add connections to UI
        data.data.forEach(user => {
            const connectionElement = document.createElement('div');
            connectionElement.className = 'connection-item';
            connectionElement.innerHTML = `
                <div class="connection-avatar">
                    <img src="${user.profileImage ? (user.profileImage.startsWith('http') ? 
                        user.profileImage : 
                        `images/${user.profileImage}`) : 
                    'images/farmer-avatar.jpg'}" alt="${user.name}">
                </div>
                <div class="connection-info">
                    <div class="connection-name">${user.name}</div>
                    <div class="connection-title">${user.userType ? user.userType.charAt(0).toUpperCase() + user.userType.slice(1) : ''}</div>
                </div>
            `;
            
            // Add click event to view profile
            connectionElement.addEventListener('click', () => {
                window.location.href = `profile.html?id=${user._id}`;
            });
            
            connectionsList.appendChild(connectionElement);
        });
    } catch (error) {
        console.error('Error loading connections:', error);
        connectionsList.innerHTML = `<div class="error">Error loading connections: ${error.message}</div>`;
    }
}

// Load suggested connections
async function loadSuggestedConnections() {
    if (!suggestedConnectionsList) return;
    
    try {
        // Show loading state
        suggestedConnectionsList.innerHTML = '<div class="loading">Loading suggestions...</div>';
        
        const token = getToken();
        const response = await fetch(`${API_URL}/auth/suggested`, {
            headers: {
                'x-auth-token': token
            }
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to load suggestions');
        }
        
        // Clear container
        suggestedConnectionsList.innerHTML = '';
        
        // Check if there are suggestions
        if (!data.data || data.data.length === 0) {
            suggestedConnectionsList.innerHTML = '<div class="no-suggestions">No suggestions available.</div>';
            return;
        }
        
        // Add suggestions to UI
        data.data.forEach(user => {
            const suggestionElement = document.createElement('div');
            suggestionElement.className = 'suggestion-item';
            suggestionElement.innerHTML = `
                <div class="suggestion-avatar">
                    <img src="${user.profileImage ? (user.profileImage.startsWith('http') ? 
                        user.profileImage : 
                        `images/${user.profileImage}`) : 
                    'images/farmer-avatar.jpg'}" alt="${user.name}">
                </div>
                <div class="suggestion-info">
                    <div class="suggestion-name">${user.name}</div>
                    <div class="suggestion-title">${user.userType ? user.userType.charAt(0).toUpperCase() + user.userType.slice(1) : ''}</div>
                </div>
                <button class="btn btn-small btn-outline connect-btn" data-id="${user._id}">Connect</button>
            `;
            
            suggestedConnectionsList.appendChild(suggestionElement);
            
            // Add connect button event
            const connectBtn = suggestionElement.querySelector('.connect-btn');
            connectBtn.addEventListener('click', function() {
                connectWithUser(this.dataset.id, this);
            });
        });
    } catch (error) {
        console.error('Error loading suggestions:', error);
        suggestedConnectionsList.innerHTML = `<div class="error">Error loading suggestions: ${error.message}</div>`;
    }
}

// Connect with user
async function connectWithUser(userId, button) {
    try {
        // Show loading state
        button.disabled = true;
        button.textContent = 'Connecting...';
        
        const token = getToken();
        const response = await fetch(`${API_URL}/auth/connect/${userId}`, {
            method: 'POST',
            headers: {
                'x-auth-token': token
            }
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to connect with user');
        }
        
        // Update button
        button.textContent = 'Connected';
        button.disabled = true;
        button.classList.remove('btn-outline');
        button.classList.add('btn-success');
        
        // Update following count
        if (followingCountElement) {
            const count = parseInt(followingCountElement.textContent) + 1;
            followingCountElement.textContent = count;
        }
        
        // Show success message
        showNotification('Connection request sent successfully!', 'success');
    } catch (error) {
        console.error('Error connecting with user:', error);
        showNotification(`Failed to connect: ${error.message}`, 'error');
        
        // Reset button
        button.disabled = false;
        button.textContent = 'Connect';
    }
}

// Create a new post
async function createPost() {
    const text = postInput.value.trim();
    
    if (!text) {
        showNotification('Please enter some content for your post', 'error');
        return;
    }
    
    try {
        // Show loading state
        postSubmitBtn.disabled = true;
        postSubmitBtn.textContent = 'Posting...';
        
        let postData = { text };
        
        // Handle file upload if there's a selected file
        if (selectedFile) {
            if (selectedFile.type === 'link') {
                // If it's a link, add it to the post data
                postData.link = selectedFile.url;
            } else {
                // If it's a file, upload it first
                const formData = new FormData();
                formData.append('file', selectedFile);
                
                const token = getToken();
                const uploadResponse = await fetch(`${API_URL}/posts/upload`, {
                    method: 'POST',
                    headers: {
                        'x-auth-token': token
                    },
                    body: formData
                });
                
                const uploadData = await uploadResponse.json();
                
                if (!uploadResponse.ok) {
                    throw new Error(uploadData.message || 'Failed to upload file');
                }
                
                // Add the uploaded file path to the post data
                if (selectedFile.type.startsWith('image')) {
                    postData.images = [uploadData.filePath];
                } else if (selectedFile.type.startsWith('video')) {
                    postData.videos = [uploadData.filePath];
                }
            }
        }
        
        // Create the post
        const token = getToken();
        const response = await fetch(`${API_URL}/posts`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': token
            },
            body: JSON.stringify(postData)
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to create post');
        }
        
        // Reset form
        postInput.value = '';
        selectedFile = null;
        
        // Remove any attachment preview
        const attachmentPreview = postForm.querySelector('.attachment-preview');
        if (attachmentPreview) {
            attachmentPreview.remove();
        }
        
        // Add new post to UI
        addPostToUI(data.data);
        
        // Update post count
        if (postCountElement) {
            const count = parseInt(postCountElement.textContent) + 1;
            postCountElement.textContent = count;
        }
        
        // Show success message
        showNotification('Post created successfully!', 'success');
    } catch (error) {
        console.error('Error creating post:', error);
        showNotification(`Failed to create post: ${error.message}`, 'error');
    } finally {
        // Reset button state
        postSubmitBtn.disabled = false;
        postSubmitBtn.textContent = 'Post';
    }
}

// Add post to UI
function addPostToUI(post) {
    const postElement = document.createElement('div');
    postElement.className = 'post-card';
    postElement.dataset.id = post._id;
    
    // Format date
    const postDate = new Date(post.date || post.createdAt);
    const timeAgo = getTimeAgo(postDate);
    
    // Get user info
    const userName = post.user.name || 'User';
    const userImage = post.user.profileImage || 'images/farmer-avatar.jpg';
    const userId = post.user._id;
    
    // Create post HTML
    postElement.innerHTML = `
        <div class="post-header">
            <div class="post-avatar">
                <img src="${userImage.startsWith('http') ? userImage : `images/${userImage}`}" alt="${userName}">
            </div>
            <div class="post-author">
                <h3><a href="profile.html?id=${userId}">${userName}</a></h3>
                <p class="post-time">${timeAgo}</p>
            </div>
            ${post.user._id === currentUser._id ? `
            <div class="post-actions-dropdown">
                <button class="post-actions-toggle"><i class="fas fa-ellipsis-v"></i></button>
                <div class="post-actions-menu">
                    <button class="post-edit-btn" data-id="${post._id}">Edit</button>
                    <button class="post-delete-btn" data-id="${post._id}">Delete</button>
                </div>
            </div>` : ''}
        </div>
        <div class="post-content">
            <p>${post.text}</p>
            ${post.images && post.images.length > 0 ? `
                <img src="${post.images[0].startsWith('http') ? post.images[0] : `${API_URL}/uploads/${post.images[0]}`}" alt="Post Image" class="post-image">
            ` : ''}
            ${post.videos && post.videos.length > 0 ? `
                <video src="${post.videos[0].startsWith('http') ? post.videos[0] : `${API_URL}/uploads/${post.videos[0]}`}" controls class="post-video"></video>
            ` : ''}
            ${post.link ? `
                <a href="${post.link}" target="_blank" class="post-link">
                    <i class="fas fa-external-link-alt"></i> ${post.link}
                </a>
            ` : ''}
        </div>
        <div class="post-footer">
            <div class="post-reactions">
                <div class="post-reaction ${post.likes && post.likes.includes(currentUser._id) ? 'active' : ''}" data-action="like" data-id="${post._id}">
                    <i class="fas fa-thumbs-up"></i>
                    <span>${post.likes ? post.likes.length : 0} Likes</span>
                </div>
                <div class="post-reaction" data-action="comment" data-id="${post._id}">
                    <i class="fas fa-comment"></i>
                    <span>${post.comments ? post.comments.length : 0} Comments</span>
                </div>
                <div class="post-reaction" data-action="share" data-id="${post._id}">
                    <i class="fas fa-share"></i>
                    <span>Share</span>
                </div>
            </div>
        </div>
        <div class="comments-section" style="display: none;">
            <div class="comments-container"></div>
            <div class="comment-form">
                <input type="text" class="comment-input" placeholder="Write a comment...">
                <button class="comment-submit"><i class="fas fa-paper-plane"></i></button>
            </div>
        </div>
    `;
    
    // Add to container (at the beginning for newest first)
    if (feedPostsContainer.firstChild) {
        feedPostsContainer.insertBefore(postElement, feedPostsContainer.firstChild);
    } else {
        feedPostsContainer.appendChild(postElement);
    }
    
    // Add event listeners
    addPostEventListeners(postElement);
}

// Add event listeners to post
function addPostEventListeners(postElement) {
    // Like button
    const likeBtn = postElement.querySelector('.post-reaction[data-action="like"]');
    if (likeBtn) {
        likeBtn.addEventListener('click', function() {
            const postId = this.dataset.id;
            likePost(postId, this);
        });
    }
    
    // Comment button
    const commentBtn = postElement.querySelector('.post-reaction[data-action="comment"]');
    if (commentBtn) {
        commentBtn.addEventListener('click', function() {
            const postId = this.dataset.id;
            const commentsSection = postElement.querySelector('.comments-section');
            
            // Toggle comments section
            if (commentsSection.style.display === 'none') {
                commentsSection.style.display = 'block';
                loadComments(postId, postElement.querySelector('.comments-container'));
            } else {
                commentsSection.style.display = 'none';
            }
        });
    }
    
    // Share button
    const shareBtn = postElement.querySelector('.post-reaction[data-action="share"]');
    if (shareBtn) {
        shareBtn.addEventListener('click', function() {
            const postId = this.dataset.id;
            sharePost(postId);
        });
    }
    
    // Comment form
    const commentForm = postElement.querySelector('.comment-form');
    if (commentForm) {
        commentForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const postId = postElement.dataset.id;
            const commentInput = this.querySelector('.comment-input');
            const commentText = commentInput.value.trim();
            
            if (commentText) {
                addComment(postId, commentText, postElement.querySelector('.comments-container'));
                commentInput.value = '';
            }
        });
        
        const commentSubmit = commentForm.querySelector('.comment-submit');
        if (commentSubmit) {
            commentSubmit.addEventListener('click', function() {
                const postId = postElement.dataset.id;
                const commentInput = commentForm.querySelector('.comment-input');
                const commentText = commentInput.value.trim();
                
                if (commentText) {
                    addComment(postId, commentText, postElement.querySelector('.comments-container'));
                    commentInput.value = '';
                }
            });
        }
    }
    
    // Post actions dropdown
    const actionsToggle = postElement.querySelector('.post-actions-toggle');
    if (actionsToggle) {
        actionsToggle.addEventListener('click', function() {
            const menu = this.nextElementSibling;
            menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!e.target.closest('.post-actions-dropdown')) {
                const menus = document.querySelectorAll('.post-actions-menu');
                menus.forEach(menu => {
                    menu.style.display = 'none';
                });