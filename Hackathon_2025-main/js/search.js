// Search functionality for KrishiLink website

class SearchManager {
    constructor() {
        this.searchResults = [];
        this.searchableContent = {
            courses: [],
            machinery: [],
            marketplace: [],
            community: [],
            tutorials: []
        };
        this.isLoading = false;
    }

    // Initialize search functionality
    init() {
        this.searchInput = document.getElementById('global-search');
        this.searchResultsContainer = document.getElementById('search-results');
        this.setupEventListeners();
        this.loadSearchableContent();
    }

    // Set up event listeners for search functionality
    setupEventListeners() {
        if (this.searchInput) {
            this.searchInput.addEventListener('input', this.debounce(this.handleSearch.bind(this), 300));
            document.addEventListener('click', (e) => {
                if (!this.searchResultsContainer.contains(e.target) && e.target !== this.searchInput) {
                    this.hideSearchResults();
                }
            });
        }
    }

    // Load content that can be searched
    async loadSearchableContent() {
        try {
            // In a real application, this would fetch data from your backend
            // For now, we'll use mock data
            this.searchableContent = {
                courses: [
                    { title: 'Soil Health Webinar', type: 'course', url: 'course-details.html' },
                    { title: 'Crop Rotation Techniques', type: 'course', url: 'course-details.html' },
                    { title: 'Modern Farming Techniques', type: 'course', url: 'course-details.html' }
                ],
                machinery: [
                    { title: 'Tractor', type: 'machinery', url: 'machinery.html' },
                    { title: 'Harvester', type: 'machinery', url: 'machinery.html' },
                    { title: 'Plows', type: 'machinery', url: 'machinery.html' }
                ],
                marketplace: [
                    { title: 'Organic Vegetables', type: 'marketplace', url: 'marketplace.html' },
                    { title: 'Fresh Fruits', type: 'marketplace', url: 'marketplace.html' },
                    { title: 'Grains', type: 'marketplace', url: 'marketplace.html' }
                ]
            };
        } catch (error) {
            console.error('Error loading searchable content:', error);
        }
    }

    // Handle search input
    async handleSearch(event) {
        const query = event.target.value.toLowerCase().trim();
        if (query.length < 2) {
            this.hideSearchResults();
            return;
        }

        this.isLoading = true;
        this.showLoadingState();

        try {
            this.searchResults = this.performSearch(query);
            this.displaySearchResults();
        } catch (error) {
            console.error('Error performing search:', error);
            this.showErrorState();
        } finally {
            this.isLoading = false;
        }
    }

    // Perform search across all content
    performSearch(query) {
        let results = [];
        
        for (const [category, items] of Object.entries(this.searchableContent)) {
            const categoryResults = items.filter(item => 
                item.title.toLowerCase().includes(query)
            ).map(item => ({
                ...item,
                category: category.charAt(0).toUpperCase() + category.slice(1)
            }));
            
            results = [...results, ...categoryResults];
        }

        return results.slice(0, 5); // Limit to 5 results
    }

    // Display search results
    displaySearchResults() {
        if (!this.searchResultsContainer) return;

        if (this.searchResults.length === 0) {
            this.searchResultsContainer.innerHTML = `
                <div class="search-no-results">
                    <p>No results found</p>
                </div>
            `;
            this.showSearchResults();
            return;
        }

        const resultsHTML = this.searchResults.map(result => `
            <a href="${result.url}" class="search-result-item">
                <div class="search-result-icon">
                    <i class="fas ${this.getIconForType(result.type)}"></i>
                </div>
                <div class="search-result-content">
                    <h4>${result.title}</h4>
                    <span class="search-result-category">${result.category}</span>
                </div>
            </a>
        `).join('');

        this.searchResultsContainer.innerHTML = resultsHTML;
        this.showSearchResults();
    }

    // Get appropriate icon for result type
    getIconForType(type) {
        const icons = {
            course: 'fa-graduation-cap',
            machinery: 'fa-tractor',
            marketplace: 'fa-store',
            community: 'fa-users',
            tutorial: 'fa-video'
        };
        return icons[type] || 'fa-search';
    }

    // Show loading state
    showLoadingState() {
        if (!this.searchResultsContainer) return;
        this.searchResultsContainer.innerHTML = `
            <div class="search-loading">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Searching...</p>
            </div>
        `;
        this.showSearchResults();
    }

    // Show error state
    showErrorState() {
        if (!this.searchResultsContainer) return;
        this.searchResultsContainer.innerHTML = `
            <div class="search-error">
                <i class="fas fa-exclamation-circle"></i>
                <p>An error occurred while searching</p>
            </div>
        `;
        this.showSearchResults();
    }

    // Show search results container
    showSearchResults() {
        if (this.searchResultsContainer) {
            this.searchResultsContainer.style.display = 'block';
        }
    }

    // Hide search results container
    hideSearchResults() {
        if (this.searchResultsContainer) {
            this.searchResultsContainer.style.display = 'none';
        }
    }

    // Debounce function to limit API calls
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

// Initialize search functionality when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const searchManager = new SearchManager();
    searchManager.init();
});