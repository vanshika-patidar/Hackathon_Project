// Feed Page JavaScript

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
        authButtons.style.display = 'none';
        userMenu.style.display = 'flex';
        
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
    authButtons = document.getElementById('auth-buttons');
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
    
    // Filter tabs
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
    if (followingCountElement && user.following) {
        followingCountElement.textContent = user.following.length;
    }
    
    if (followerCountElement && user.followers) {
        followerCountElement.textContent = user.followers.length;
    }
    
    // We'll update post count when we load posts
}

// Load feed posts
async function loadFeedPosts(filter = 'all') {
    try {
        const token = getToken();
        let url = `${API_URL}/posts`;
        
        // Add filter parameters if needed
        if (filter === 'following' && currentUser) {
            // In a real app, you would have an endpoint to get posts from followed users
            url += '?following=true';
        } else if (filter === 'trending') {
            // In a real app, you would have an endpoint to get trending posts
            url += '?sort=likes';
        } else if (filter === 'questions') {
            url += '?category=question';
        } else if (filter === 'tips') {
            url += '?category=tip';
        }
        
        const response = await fetch(url, {
            headers: {
                'x-auth-token': token
            }
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to load posts');
        }
        
        // Update post count
        if (postCountElement && filter === 'all') {
            const userPosts = data.data.filter(post => post.user._id === currentUser._id);
            postCountElement.textContent = userPosts.length;
        }
        
        // Clear existing posts
        feedPostsContainer.innerHTML = '';
        
        // Add posts to UI
        if (data.data.length === 0) {
            feedPostsContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-newspaper" style="font-size: 48px; color: #ccc; margin-bottom: 20px;"></i>
                    <h3>No Posts Yet</h3>
                    <p>Be the first to share something with the community!</p>
                </div>
            `;
        } else {
            data.data.forEach(post => {
                const postElement = createPostElement(post);
                feedPostsContainer.appendChild(postElement);
            });
        }
    } catch (error) {
        console.error('Error loading feed posts:', error);
        feedPostsContainer.innerHTML = `
            <div class="error-state">
                <i class="fas fa-exclamation-circle" style="font-size: 48px; color: #e74c3c; margin-bottom: 20px;"></i>
                <h3>Error Loading Posts</h3>
                <p>${error.message || 'Please try again later'}</p>
            </div>
        `;
    }
}

// Create post element
function createPostElement(post) {
    const postElement = document.createElement('div');
    postElement.className = 'post-card';
    postElement.dataset.postId = post._id;
    
    // Format date
    const postDate = new Date(post.date);
    const formattedDate = postDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    // Check if current user has liked the post
    const isLiked = post.likes && post.likes.includes(currentUser._id);
    
    // Create post HTML
    postElement.innerHTML = `
        <div class="post-header">
            <div class="post-avatar">
                <img src="${post.user.profileImage ? (post.user.profileImage.startsWith('http') ? post.user.profileImage : `images/${post.user.profileImage}`) : 'images/farmer.jpg'}" alt="${post.user.name}">
            </div>
            <div class="post-author">
                <h3>${post.user.name}</h3>
                <p class="post-time">${formattedDate}</p>
            </div>
        </div>
        <div class="post-content">
            <p>${post.text}</p>
            ${post.images && post.images.length > 0 ? `<img src="${post.images[0].startsWith('http') ? post.images[0] : `images/${post.images[0]}`}" alt="Post Image" class="post-image">` : ''}
        </div>
        <div class="post-footer">
            <div class="post-reactions">
                <div class="post-reaction ${isLiked ? 'active' : ''}" data-action="like">
                    <i class="fas fa-thumbs-up"></i>
                    <span>${post.likes ? post.likes.length : 0}</span>
                </div>
                <div class="post-reaction" data-action="comment">
                    <i class="fas fa-comment"></i>
                    <span>${post.comments ? post.comments.length : 0}</span>
                </div>
                <div class="post-reaction" data-action="share">
                    <i class="fas fa-share"></i>
                    <span>Share</span>
                </div>
            </div>
        </div>
    `;
    
    // Add comments section if there are comments
    if (post.comments && post.comments.length > 0) {
        const commentsSection = document.createElement('div');
        commentsSection.className = 'comments-section';
        
        // Add comments
        post.comments.forEach(comment => {
            const commentDate = new Date(comment.date);
            const formattedCommentDate = commentDate.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
            
            const commentElement = document.createElement('div');
            commentElement.className = 'comment';
            commentElement.innerHTML = `
                <div class="comment-avatar">
                    <img src="${comment.user.profileImage ? (comment.user.profileImage.startsWith('http') ? comment.user.profileImage : `images/${comment.user.profileImage}`) : 'images/farmer.jpg'}" alt="${comment.user.name}">
                </div>
                <div class="comment-content">
                    <div class="comment-author">${comment.user.name}</div>
                    <div class="comment-text">${comment.text}</div>
                    <div class="comment-time">${formattedCommentDate}</div>
                </div>
            `;
            
            commentsSection.appendChild(commentElement);
        });
        
        // Add comment form
        const commentForm = document.createElement('div');
        commentForm.className = 'comment-form';
        commentForm.innerHTML = `
            <div class="comment-form-avatar">
                <img src="${currentUser.profileImage ? (currentUser.profileImage.startsWith('http') ? currentUser.profileImage : `images/${currentUser.profileImage}`) : 'images/farmer.jpg'}" alt="${currentUser.name}">
            </div>
            <div class="comment-input-container">
                <input type="text" class="comment-input" placeholder="Write a comment...">
                <button class="comment-submit"><i class="fas fa-paper-plane"></i></button>
            </div>
        `;
        
        commentsSection.appendChild(commentForm);
        postElement.appendChild(commentsSection);
        
        // Add event listener for comment form
        const commentInput = commentForm.querySelector('.comment-input');
        const commentSubmit = commentForm.querySelector('.comment-submit');
        
        commentSubmit.addEventListener('click', () => {
            const commentText = commentInput.value.trim();
            if (commentText) {
                addComment(post._id, commentText, commentForm);
                commentInput.value = '';
            }
        });
        
        commentInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const commentText = commentInput.value.trim();
                if (commentText) {
                    addComment(post._id, commentText, commentForm);
                    commentInput.value = '';
                }
            }
        });
    } else {
        // Add comment form if no comments
        const commentsSection = document.createElement('div');
        commentsSection.className = 'comments-section';
        commentsSection.style.display = 'none'; // Hide initially
        
        const commentForm = document.createElement('div');
        commentForm.className = 'comment-form';
        commentForm.innerHTML = `
            <div class="comment-form-avatar">
                <img src="${currentUser.profileImage ? (currentUser.profileImage.startsWith('http') ? currentUser.profileImage : `images/${currentUser.profileImage}`) : 'images/farmer.jpg'}" alt="${currentUser.name}">
            </div>
            <div class="comment-input-container">
                <input type="text" class="comment-input" placeholder="Write a comment...">
                <button class="comment-submit"><i class="fas fa-paper-plane"></i></button>
            </div>
        `;
        
        commentsSection.appendChild(commentForm);
        postElement.appendChild(commentsSection);
        
        // Add event listener for comment form
        const commentInput = commentForm.querySelector('.comment-input');
        const commentSubmit = commentForm.querySelector('.comment-submit');
        
        commentSubmit.addEventListener('click', () => {
            const commentText = commentInput.value.trim();
            if (commentText) {
                addComment(post._id, commentText, commentForm);
                commentInput.value = '';
            }
        });
        
        commentInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const commentText = commentInput.value.trim();
                if (commentText) {
                    addComment(post._id, commentText, commentForm);
                    commentInput.value = '';
                }
            }
        });
    }
    
    // Add event listeners for post reactions
    const likeButton = postElement.querySelector('.post-reaction[data-action="like"]');
    const commentButton = postElement.querySelector('.post-reaction[data-action="comment"]');
    const shareButton = postElement.querySelector('.post-reaction[data-action="share"]');
    
    likeButton.addEventListener('click', () => {
        toggleLike(post._id, likeButton);
    });
    
    commentButton.addEventListener('click', () => {
        const commentsSection = postElement.querySelector('.comments-section');
        if (commentsSection) {
            commentsSection.style.display = commentsSection.style.display === 'none' ? 'block' : 'none';
        }
    });
    
    shareButton.addEventListener('click', () => {
        alert('Sharing functionality will be implemented in a future update.');
    });
    
    return postElement;
}

// Create a new post
async function createPost() {
    try {
        const postText = postInput.value.trim();
        
        if (!postText) {
            alert('Please enter some text for your post.');
            return;
        }
        
        const token = getToken();
        const response = await fetch(`${API_URL}/posts`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': token
            },
            body: JSON.stringify({
                text: postText,
                category: 'general'
            })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to create post');
        }
        
        // Clear input
        postInput.value = '';
        
        // Remove any attachment previews
        const existingPreview = postForm.querySelector('.attachment-preview');
        if (existingPreview) {
            existingPreview.remove();
        }
        
        // Add new post to UI
        const postElement = createPostElement(data.data);
        feedPostsContainer.insertBefore(postElement, feedPostsContainer.firstChild);
        
        // Update post count
        if (postCountElement) {
            postCountElement.textContent = parseInt(postCountElement.textContent) + 1;
        }
    } catch (error) {
        console.error('Error creating post:', error);
        alert('Failed to create post. Please try again.');
    }
}

// Toggle like on a post
async function toggleLike(postId, likeButton) {
    try {
        const token = getToken();
        const response = await fetch(`${API_URL}/posts/${postId}/like`, {
            method: 'PUT',
            headers: {
                'x-auth-token': token
            }
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to like post');
        }
        
        // Update UI
        const likeCount = likeButton.querySelector('span');
        const isLiked = likeButton.classList.contains('active');
        
        if (isLiked) {
            likeButton.classList.remove('active');
            likeCount.textContent = parseInt(likeCount.textContent) - 1;
        } else {
            likeButton.classList.add('active');
            likeCount.textContent = parseInt(likeCount.textContent) + 1;
        }
    } catch (error) {
        console.error('Error toggling like:', error);
    }
}

// Add a comment to a post
async function addComment(postId, commentText, commentForm) {
    try {
        const token = getToken();
        const response = await fetch(`${API_URL}/posts/${postId}/comment`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': token
            },
            body: JSON.stringify({
                text: commentText
            })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to add comment');
        }
        
        // Get the latest comment (the one we just added)
        const newComment = data.data[0];
        
        // Create comment element
        const commentElement = document.createElement('div');
        commentElement.className = 'comment';
        
        const commentDate = new Date(newComment.date);
        const formattedCommentDate = commentDate.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        commentElement.innerHTML = `
            <div class="comment-avatar">
                <img src="${currentUser.profileImage ? (currentUser.profileImage.startsWith('http') ? currentUser.profileImage : `images/${currentUser.profileImage}`) : 'images/farmer.jpg'}" alt="${currentUser.name}">
            </div>
            <div class="comment-content">
                <div class="comment-author">${currentUser.name}</div>
                <div class="comment-text">${newComment.text}</div>
                <div class="comment-time">${formattedCommentDate}</div>
            </div>
        `;
        
        // Add comment to UI before the comment form
        const commentsSection = commentForm.parentNode;
        commentsSection.insertBefore(commentElement, commentForm);
        
        // Update comment count
        const postCard = commentsSection.closest('.post-card');
        const commentCount = postCard.querySelector('.post-reaction[data-action="comment"] span');
        commentCount.textContent = parseInt(commentCount.textContent) + 1;
        
        // Make sure comments section is visible
        commentsSection.style.display = 'block';
    } catch (error) {
        console.error('Error adding comment:', error);
        alert('Failed to add comment. Please try again.');
    }
}

// Load user connections
async function loadUserConnections() {
    try {
        if (!currentUser || !currentUser.following || currentUser.following.length === 0) {
            connectionsList.innerHTML = `
                <div class="empty-state" style="text-align: center; padding: 20px 0;">
                    <i class="fas fa-users" style="font-size: 24px; color: #ccc; margin-bottom: 10px;"></i>
                    <p>You haven't connected with anyone yet.</p>
                </div>
            `;
            return;
        }
        
        const token = getToken();
        
        // In a real app, you would have an endpoint to get user connections
        // For now, we'll simulate it with sample data
        const connections = [
            {
                _id: '1',
                name: 'Rajesh Kumar',
                userType: 'farmer',
                profileImage: 'farmer.jpg'
            },
            {
                _id: '2',
                name: 'Priya Singh',
                userType: 'tutor',
                profileImage: 'farmer2.webp'
            },
            {
                _id: '3',
                name: 'Amit Patel',
                userType: 'buyer',
                profileImage: 'farmer.jpg'
            }
        ];
        
        // Clear existing connections
        connectionsList.innerHTML = '';
        
        // Add connections to UI
        connections.forEach(connection => {
            const connectionElement = document.createElement('div');
            connectionElement.className = 'connection-item';
            connectionElement.innerHTML = `
                <div class="connection-avatar">
                    <img src="images/${connection.profileImage}" alt="${connection.name}">
                </div>
                <div class="connection-info">
                    <div class="connection-name">${connection.name}</div>
                    <div class="connection-title">${connection.userType.charAt(0).toUpperCase() + connection.userType.slice(1)}</div>
                </div>
                <div class="connection-action">
                    <i class="fas fa-envelope"></i>
                </div>
            `;
            
            connectionsList.appendChild(connectionElement);
            
            // Add event listener for message action
            const messageAction = connectionElement.querySelector('.connection-action');
            messageAction.addEventListener('click', () => {
                alert(`Messaging ${connection.name} will be implemented in a future update.`);
            });
        });
    } catch (error) {
        console.error('Error loading connections:', error);
        connectionsList.innerHTML = `
            <div class="error-state" style="text-align: center; padding: 20px 0;">
                <i class="fas fa-exclamation-circle" style="font-size: 24px; color: #e74c3c; margin-bottom: 10px;"></i>
                <p>Failed to load connections.</p>
            </div>
        `;
    }
}

// Load suggested connections
async function loadSuggestedConnections() {
    try {
        // In a real app, you would have an endpoint to get suggested connections
        // For now, we'll simulate it with sample data
        const suggestedConnections = [
            {
                _id: '4',
                name: 'Sanjay Verma',
                userType: 'farmer',
                profileImage: 'farmer.jpg'
            },
            {
                _id: '5',
                name: 'Neha Sharma',
                userType: 'tutor',
                profileImage: 'farmer2.webp'
            },
            {
                _id: '6',
                name: 'Vikram Singh',
                userType: 'buyer',
                profileImage: 'farmer.jpg'
            }
        ];
        
        // Clear existing suggested connections
        suggestedConnectionsList.innerHTML = '';
        
        // Add suggested connections to UI
        suggestedConnections.forEach(connection => {
            const connectionElement = document.createElement('div');
            connectionElement.className = 'connection-item';
            connectionElement.innerHTML = `
                <div class="connection-avatar">
                    <img src="images/${connection.profileImage}" alt="${connection.name}">
                </div>
                <div class="connection-info">
                    <div class="connection-name">${connection.name}</div>
                    <div class="connection-title">${connection.userType.charAt(0).toUpperCase() + connection.userType.slice(1)}</div>
                </div>
                <div class="connection-action">
                    <i class="fas fa-user-plus"></i>
                </div>
            `;
            
            suggestedConnectionsList.appendChild(connectionElement);
            
            // Add event listener for connect action
            const connectAction = connectionElement.querySelector('.connection-action');
            connectAction.addEventListener('click', () => {
                followUser(connection._id, connectAction);
            });
        });
    } catch (error) {
        console.error('Error loading suggested connections:', error);
        suggestedConnectionsList.innerHTML = `
            <div class="error-state" style="text-align: center; padding: 20px 0;">
                <i class="fas fa-exclamation-circle" style="font-size: 24px; color: #e74c3c; margin-bottom: 10px;"></i>
                <p>Failed to load suggestions.</p>
            </div>
        `;
    }
}

// Follow a user
async function followUser(userId, connectButton) {
    try {
        const token = getToken();
        
        // In a real app, you would have an endpoint to follow a user
        // For now, we'll simulate a successful follow
        
        // Update UI
        connectButton.innerHTML = '<i class="fas fa-check"></i>';
        connectButton.style.color = '#2c7744';
        
        // Update following count
        if (followingCountElement) {
            followingCountElement.textContent = parseInt(followingCountElement.textContent) + 1;
        }
        
        // Show success message
        alert('You are now following this user!');
    } catch (error) {
        console.error('Error following user:', error);
        alert('Failed to follow user. Please try again.');
    }
}

// Function to format relative time
function formatRelativeTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) {
        return 'just now';
    }
    
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) {
        return `${diffInMinutes} minute${diffInMinutes !== 1 ? 's' : ''} ago`;
    }
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) {
        return `${diffInHours} hour${diffInHours !== 1 ? 's' : ''} ago`;
    }
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) {
        return `${diffInDays} day${diffInDays !== 1 ? 's' : ''} ago`;
    }
    
    // For older dates, return the formatted date
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}