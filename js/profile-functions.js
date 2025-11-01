// Profile Functions - Additional functionality for profile.js

// Load user marketplace listings
async function loadUserMarketplace() {
    try {
        const token = getToken();
        const response = await fetch(`${API_URL}/marketplace/user`, {
            headers: {
                'x-auth-token': token
            }
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to load marketplace listings');
        }
        
        // Clear existing marketplace listings
        marketplaceContainer.innerHTML = '';
        
        // Add marketplace listings to UI
        if (data.length === 0) {
            marketplaceContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-shopping-cart" style="font-size: 48px; color: #ccc; margin-bottom: 20px;"></i>
                    <h3>No Marketplace Listings Yet</h3>
                    <p>Add your first product to the marketplace!</p>
                </div>
            `;
        } else {
            data.forEach(product => {
                const productElement = document.createElement('div');
                productElement.className = 'product-item';
                
                productElement.innerHTML = `
                    <div class="product-image">
                        <img src="${product.image || 'images/organic-potatoes.jpg'}" alt="${product.name}">
                        <span class="product-tag">${product.category.toUpperCase()}</span>
                    </div>
                    <div class="product-details">
                        <h3>${product.name}</h3>
                        <div class="product-meta">
                            <span><i class="fas fa-weight"></i> ${product.quantity}${product.unit}</span>
                            <span><i class="fas fa-map-marker-alt"></i> ${product.location}</span>
                        </div>
                        <p class="product-price">$${product.price}</p>
                        <div class="product-actions">
                            <a href="marketplace-edit.html?id=${product._id}" class="btn-small">Edit</a>
                            <a href="#" class="btn-small delete-product" data-id="${product._id}">Delete</a>
                        </div>
                    </div>
                `;
                
                // Add event listener for delete button
                const deleteBtn = productElement.querySelector('.delete-product');
                deleteBtn.addEventListener('click', async function(e) {
                    e.preventDefault();
                    
                    if (confirm('Are you sure you want to delete this marketplace listing?')) {
                        try {
                            const token = getToken();
                            const response = await fetch(`${API_URL}/marketplace/${this.dataset.id}`, {
                                method: 'DELETE',
                                headers: {
                                    'x-auth-token': token
                                }
                            });
                            
                            if (!response.ok) {
                                const data = await response.json();
                                throw new Error(data.message || 'Failed to delete marketplace listing');
                            }
                            
                            // Remove from UI
                            marketplaceContainer.removeChild(productElement);
                            
                            // Show success message
                            alert('Marketplace listing deleted successfully!');
                            
                            // Check if container is empty
                            if (marketplaceContainer.children.length === 0) {
                                marketplaceContainer.innerHTML = `
                                    <div class="empty-state">
                                        <i class="fas fa-shopping-cart" style="font-size: 48px; color: #ccc; margin-bottom: 20px;"></i>
                                        <h3>No Marketplace Listings Yet</h3>
                                        <p>Add your first product to the marketplace!</p>
                                    </div>
                                `;
                            }
                        } catch (error) {
                            console.error('Error deleting marketplace listing:', error);
                            alert('Failed to delete marketplace listing. Please try again.');
                        }
                    }
                });
                
                marketplaceContainer.appendChild(productElement);
            });
        }
    } catch (error) {
        console.error('Error loading marketplace listings:', error);
        marketplaceContainer.innerHTML = `
            <div class="error-state">
                <i class="fas fa-exclamation-circle" style="font-size: 48px; color: #e74c3c; margin-bottom: 20px;"></i>
                <h3>Failed to Load Marketplace Listings</h3>
                <p>Please try refreshing the page.</p>
            </div>
        `;
    }
}

// Load user courses
async function loadUserCourses() {
    try {
        const token = getToken();
        const response = await fetch(`${API_URL}/courses/enrolled`, {
            headers: {
                'x-auth-token': token
            }
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to load courses');
        }
        
        // Clear existing courses
        coursesContainer.innerHTML = '';
        
        // Add courses to UI
        if (data.length === 0) {
            coursesContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-graduation-cap" style="font-size: 48px; color: #ccc; margin-bottom: 20px;"></i>
                    <h3>No Enrolled Courses Yet</h3>
                    <p>Browse our courses and enroll to start learning!</p>
                </div>
            `;
        } else {
            data.forEach(course => {
                const courseElement = document.createElement('div');
                courseElement.className = 'course-card';
                
                // Calculate progress
                const progress = course.progress || 0;
                const status = progress >= 100 ? 'COMPLETED' : 'IN PROGRESS';
                
                courseElement.innerHTML = `
                    <div class="course-image">
                        <img src="${course.image || 'images/soil-health.jpg'}" alt="${course.title}">
                        <span class="course-tag">${status}</span>
                    </div>
                    <div class="course-details">
                        <h3>${course.title}</h3>
                        <div class="course-progress">
                            <div class="progress-bar">
                                <div class="progress" style="width: ${progress}%;"></div>
                            </div>
                            <span>${progress}% Complete</span>
                        </div>
                        <a href="course-details.html?id=${course._id}" class="btn-small">
                            ${progress >= 100 ? 'View Certificate' : 'Continue'}
                        </a>
                    </div>
                `;
                
                coursesContainer.appendChild(courseElement);
            });
        }
    } catch (error) {
        console.error('Error loading courses:', error);
        coursesContainer.innerHTML = `
            <div class="error-state">
                <i class="fas fa-exclamation-circle" style="font-size: 48px; color: #e74c3c; margin-bottom: 20px;"></i>
                <h3>Failed to Load Courses</h3>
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

// Function to handle tab switching
function openProfileTab(event, tabName) {
    // Hide all tab content
    const tabcontent = document.getElementsByClassName('profile-tabcontent');
    for (let i = 0; i < tabcontent.length; i++) {
        tabcontent[i].style.display = 'none';
    }
    
    // Remove active class from all tab links
    const tablinks = document.getElementsByClassName('profile-tablink');
    for (let i = 0; i < tablinks.length; i++) {
        tablinks[i].classList.remove('active');
    }
    
    // Show the current tab and add active class to the button
    document.getElementById(tabName).style.display = 'block';
    event.currentTarget.classList.add('active');
}