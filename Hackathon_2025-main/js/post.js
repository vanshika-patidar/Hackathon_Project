// Post Creation JavaScript

// Base URL for API calls
const API_URL = window.location.hostname === 'localhost' ? 'http://localhost:5000/api' : '/api';

// DOM Elements
let postForm;
let postInput;
let postSubmitBtn;
let postsContainer;
let photoAttachment;
let videoAttachment;
let linkAttachment;
let selectedFile = null;

// Current user data
let currentUser = null;

// Initialize post functionality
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
    
    // Load user posts
    loadUserPosts();
});

// Initialize DOM elements
function initElements() {
    postForm = document.querySelector('.post-form');
    postInput = document.querySelector('.post-input');
    postSubmitBtn = document.querySelector('.post-form .btn-primary');
    postsContainer = document.querySelector('.posts-container');
    photoAttachment = document.querySelector('.post-attachment:nth-child(1)');
    videoAttachment = document.querySelector('.post-attachment:nth-child(2)');
    linkAttachment = document.querySelector('.post-attachment:nth-child(3)');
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
    
    // Photo attachment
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
    } catch (error) {
        console.error('Error loading user data:', error);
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

// Load user posts
async function loadUserPosts() {
    try {
        // Show loading state
        postsContainer.innerHTML = '<div class="loading">Loading posts...</div>';
        
        const token = getToken();
        const response = await fetch(`${API_URL}/posts?user=${currentUser._id}`, {
            headers: {
                'x-auth-token': token
            }
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to load posts');
        }
        
        // Clear container
        postsContainer.innerHTML = '';
        
        // Check if there are posts
        if (data.data.length === 0) {
            postsContainer.innerHTML = '<div class="no-posts">No posts yet. Create your first post!</div>';
            return;
        }
        
        // Add posts to UI
        data.data.forEach(post => {
            addPostToUI(post);
        });
    } catch (error) {
        console.error('Error loading posts:', error);
        postsContainer.innerHTML = `<div class="error">Error loading posts: ${error.message}</div>`;
    }
}

// Add post to UI
function addPostToUI(post) {
    const postElement = document.createElement('div');
    postElement.className = 'post-item';
    postElement.dataset.id = post._id;
    
    // Format date
    const postDate = new Date(post.date || post.createdAt);
    const timeAgo = getTimeAgo(postDate);
    
    // Get user info
    const userName = post.user.name || currentUser.name;
    const userImage = post.user.profileImage || currentUser.profileImage || 'images/farmer-avatar.jpg';
    
    // Create post HTML
    postElement.innerHTML = `
        <div class="post-header">
            <div class="post-avatar">
                <img src="${userImage.startsWith('http') ? userImage : `images/${userImage}`}" alt="User Avatar">
            </div>
            <div class="post-author">
                <h3>${userName}</h3>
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
    if (postsContainer.firstChild) {
        postsContainer.insertBefore(postElement, postsContainer.firstChild);
    } else {
        postsContainer.appendChild(postElement);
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
            }
        });
    }
    
    // Edit post
    const editBtn = postElement.querySelector('.post-edit-btn');
    if (editBtn) {
        editBtn.addEventListener('click', function() {
            const postId = this.dataset.id;
            editPost(postId, postElement);
        });
    }
    
    // Delete post
    const deleteBtn = postElement.querySelector('.post-delete-btn');
    if (deleteBtn) {
        deleteBtn.addEventListener('click', function() {
            const postId = this.dataset.id;
            deletePost(postId, postElement);
        });
    }
}

// Like post
async function likePost(postId, likeButton) {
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
        const likesCount = data.data.likes.length;
        const likesText = likeButton.querySelector('span');
        likesText.textContent = `${likesCount} Like${likesCount !== 1 ? 's' : ''}`;
        
        // Toggle active class
        if (data.data.likes.includes(currentUser._id)) {
            likeButton.classList.add('active');
        } else {
            likeButton.classList.remove('active');
        }
    } catch (error) {
        console.error('Error liking post:', error);
        showNotification(`Failed to like post: ${error.message}`, 'error');
    }
}

// Load comments
async function loadComments(postId, commentsContainer) {
    try {
        // Show loading state
        commentsContainer.innerHTML = '<div class="loading">Loading comments...</div>';
        
        const token = getToken();
        const response = await fetch(`${API_URL}/posts/${postId}/comments`, {
            headers: {
                'x-auth-token': token
            }
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to load comments');
        }
        
        // Clear container
        commentsContainer.innerHTML = '';
        
        // Check if there are comments
        if (data.data.length === 0) {
            commentsContainer.innerHTML = '<div class="no-comments">No comments yet. Be the first to comment!</div>';
            return;
        }
        
        // Add comments to UI
        data.data.forEach(comment => {
            addCommentToUI(comment, commentsContainer);
        });
    } catch (error) {
        console.error('Error loading comments:', error);
        commentsContainer.innerHTML = `<div class="error">Error loading comments: ${error.message}</div>`;
    }
}

// Add comment
async function addComment(postId, text, commentsContainer) {
    try {
        const token = getToken();
        const response = await fetch(`${API_URL}/posts/${postId}/comment`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': token
            },
            body: JSON.stringify({ text })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to add comment');
        }
        
        // Add comment to UI
        addCommentToUI(data.data, commentsContainer);
        
        // Update comment count
        const commentBtn = document.querySelector(`.post-reaction[data-action="comment"][data-id="${postId}"]`);
        if (commentBtn) {
            const commentCount = parseInt(commentBtn.querySelector('span').textContent) + 1;
            commentBtn.querySelector('span').textContent = `${commentCount} Comment${commentCount !== 1 ? 's' : ''}`;
        }
    } catch (error) {
        console.error('Error adding comment:', error);
        showNotification(`Failed to add comment: ${error.message}`, 'error');
    }
}

// Add comment to UI
function addCommentToUI(comment, commentsContainer) {
    const commentElement = document.createElement('div');
    commentElement.className = 'comment';
    commentElement.dataset.id = comment._id;
    
    // Format date
    const commentDate = new Date(comment.date || comment.createdAt);
    const timeAgo = getTimeAgo(commentDate);
    
    // Get user info
    const userName = comment.user.name || currentUser.name;
    const userImage = comment.user.profileImage || currentUser.profileImage || 'images/farmer-avatar.jpg';
    
    // Create comment HTML
    commentElement.innerHTML = `
        <div class="comment-avatar">
            <img src="${userImage.startsWith('http') ? userImage : `images/${userImage}`}" alt="User Avatar">
        </div>
        <div class="comment-content">
            <div class="comment-header">
                <span class="comment-author">${userName}</span>
                <span class="comment-time">${timeAgo}</span>
            </div>
            <div class="comment-text">${comment.text}</div>
        </div>
    `;
    
    // Add to container
    commentsContainer.appendChild(commentElement);
}

// Share post
function sharePost(postId) {
    // Create a temporary input to copy the URL
    const tempInput = document.createElement('input');
    const postUrl = `${window.location.origin}/post.html?id=${postId}`;
    tempInput.value = postUrl;
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand('copy');
    document.body.removeChild(tempInput);
    
    // Show notification
    showNotification('Post link copied to clipboard!', 'success');
}

// Edit post
function editPost(postId, postElement) {
    // Get current post content
    const postContent = postElement.querySelector('.post-content p').textContent;
    
    // Create edit form
    const editForm = document.createElement('div');
    editForm.className = 'post-edit-form';
    editForm.innerHTML = `
        <textarea class="post-edit-input">${postContent}</textarea>
        <div class="post-edit-actions">
            <button class="btn btn-outline post-edit-cancel">Cancel</button>
            <button class="btn btn-primary post-edit-save">Save</button>
        </div>
    `;
    
    // Replace post content with edit form
    const postContentDiv = postElement.querySelector('.post-content');
    const originalContent = postContentDiv.innerHTML;
    postContentDiv.innerHTML = '';
    postContentDiv.appendChild(editForm);
    
    // Focus on textarea
    const textarea = editForm.querySelector('.post-edit-input');
    textarea.focus();
    textarea.setSelectionRange(textarea.value.length, textarea.value.length);
    
    // Cancel button
    const cancelBtn = editForm.querySelector('.post-edit-cancel');
    cancelBtn.addEventListener('click', function() {
        postContentDiv.innerHTML = originalContent;
    });
    
    // Save button
    const saveBtn = editForm.querySelector('.post-edit-save');
    saveBtn.addEventListener('click', async function() {
        const newText = textarea.value.trim();
        
        if (!newText) {
            showNotification('Post content cannot be empty', 'error');
            return;
        }
        
        try {
            // Show loading state
            saveBtn.disabled = true;
            saveBtn.textContent = 'Saving...';
            
            const token = getToken();
            const response = await fetch(`${API_URL}/posts/${postId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token
                },
                body: JSON.stringify({ text: newText })
            });
            
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || 'Failed to update post');
            }
            
            // Update UI
            postContentDiv.innerHTML = originalContent;
            postElement.querySelector('.post-content p').textContent = newText;
            
            // Show success message
            showNotification('Post updated successfully!', 'success');
        } catch (error) {
            console.error('Error updating post:', error);
            showNotification(`Failed to update post: ${error.message}`, 'error');
        }
    });
}

// Delete post
async function deletePost(postId, postElement) {
    // Confirm deletion
    if (!confirm('Are you sure you want to delete this post?')) {
        return;
    }
    
    try {
        const token = getToken();
        const response = await fetch(`${API_URL}/posts/${postId}`, {
            method: 'DELETE',
            headers: {
                'x-auth-token': token
            }
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to delete post');
        }
        
        // Remove post from UI
        postElement.remove();
        
        // Show success message
        showNotification('Post deleted successfully!', 'success');
    } catch (error) {
        console.error('Error deleting post:', error);
        showNotification(`Failed to delete post: ${error.message}`, 'error');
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

// Get time ago string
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

// Check if URL is valid
function isValidURL(string) {
    try {
        new URL(string);
        return true;
    } catch (_) {
        return false;
    }
}