// Profile Synchronization JavaScript

// Function to handle profile updates and sync with profile view
async function handleProfileUpdate(formData) {
    try {
        // Update the profile UI elements
        const profileName = document.getElementById('profile-name');
        if (profileName) profileName.textContent = formData.name || 'User';
        
        // Update profile title and bio
        const profileTitle = document.getElementById('profile-title');
        if (profileTitle) {
            let title = '';
            if (formData.userType) {
                title = formData.userType.charAt(0).toUpperCase() + formData.userType.slice(1);
            }
            if (formData.bio) {
                title += ' | ' + formData.bio;
            }
            profileTitle.textContent = title || 'KrishiLink User';
        }
        
        // Update location
        const profileLocation = document.getElementById('profile-location');
        if (profileLocation) profileLocation.textContent = formData.location || 'Location not specified';
        
        // Update profile picture if changed
        const profileAvatarImg = document.querySelector('.profile-avatar img');
        if (profileAvatarImg && formData.profileImage) {
            profileAvatarImg.src = formData.profileImage.startsWith('http') ? 
                formData.profileImage : 
                `images/${formData.profileImage}`;
        }
        
        // Update post author information
        const postAuthorNames = document.querySelectorAll('.post-author h3');
        postAuthorNames.forEach(element => {
            element.textContent = formData.name;
        });
        
        // Update post avatars
        const postAvatars = document.querySelectorAll('.post-avatar img');
        postAvatars.forEach(avatar => {
            if (formData.profileImage) {
                avatar.src = formData.profileImage.startsWith('http') ? 
                    formData.profileImage : 
                    `images/${formData.profileImage}`;
            }
        });

        // Store updated user data in localStorage
        localStorage.setItem('currentUser', JSON.stringify(formData));
        
        // Show success message
        showNotification('Profile updated successfully', 'success');
        
    } catch (error) {
        console.error('Error updating profile:', error);
        showNotification('Error updating profile', 'error');
    }
}

// Helper function to show notifications
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}