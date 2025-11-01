/**
 * KrishiLink Website Testing Script
 * This script helps verify if the website is functioning correctly
 */

document.addEventListener('DOMContentLoaded', function() {
    console.log('KrishiLink Testing Script Loaded');
    
    // Test results container
    const createTestResultsUI = function() {
        const testContainer = document.createElement('div');
        testContainer.id = 'test-results-container';
        testContainer.style.position = 'fixed';
        testContainer.style.bottom = '20px';
        testContainer.style.right = '20px';
        testContainer.style.backgroundColor = 'rgba(255, 255, 255, 0.9)';
        testContainer.style.padding = '15px';
        testContainer.style.borderRadius = '5px';
        testContainer.style.boxShadow = '0 0 10px rgba(0, 0, 0, 0.2)';
        testContainer.style.zIndex = '9999';
        testContainer.style.maxHeight = '300px';
        testContainer.style.overflowY = 'auto';
        testContainer.style.width = '300px';
        
        const heading = document.createElement('h3');
        heading.textContent = 'Website Test Results';
        heading.style.marginTop = '0';
        heading.style.marginBottom = '10px';
        
        const resultsList = document.createElement('ul');
        resultsList.id = 'test-results-list';
        resultsList.style.listStyleType = 'none';
        resultsList.style.padding = '0';
        resultsList.style.margin = '0';
        
        const closeButton = document.createElement('button');
        closeButton.textContent = 'Close';
        closeButton.style.marginTop = '10px';
        closeButton.style.padding = '5px 10px';
        closeButton.style.backgroundColor = '#2c7744';
        closeButton.style.color = 'white';
        closeButton.style.border = 'none';
        closeButton.style.borderRadius = '3px';
        closeButton.style.cursor = 'pointer';
        
        closeButton.addEventListener('click', function() {
            testContainer.style.display = 'none';
        });
        
        testContainer.appendChild(heading);
        testContainer.appendChild(resultsList);
        testContainer.appendChild(closeButton);
        
        document.body.appendChild(testContainer);
    };
    
    // Add a test result to the UI
    const addTestResult = function(testName, passed) {
        const resultsList = document.getElementById('test-results-list');
        if (!resultsList) return;
        
        const resultItem = document.createElement('li');
        resultItem.style.padding = '5px 0';
        resultItem.style.borderBottom = '1px solid #eee';
        
        const statusIcon = document.createElement('span');
        statusIcon.textContent = passed ? '✅ ' : '❌ ';
        
        const resultText = document.createElement('span');
        resultText.textContent = testName;
        
        resultItem.appendChild(statusIcon);
        resultItem.appendChild(resultText);
        resultsList.appendChild(resultItem);
    };
    
    // Run all tests
    const runTests = function() {
        createTestResultsUI();
        
        // Test 1: Check if navigation links are working
        const navLinks = document.querySelectorAll('nav a');
        const brokenNavLinks = Array.from(navLinks).filter(link => !link.href);
        addTestResult('Navigation Links', brokenNavLinks.length === 0);
        
        // Test 2: Check if mobile menu toggle exists
        const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
        addTestResult('Mobile Menu Toggle', !!mobileMenuToggle);
        
        // Test 3: Check if logo is loaded
        const logo = document.querySelector('.logo img');
        addTestResult('Logo Loaded', logo && logo.complete);
        
        // Test 4: Check if footer links are working
        const footerLinks = document.querySelectorAll('footer a');
        const brokenFooterLinks = Array.from(footerLinks).filter(link => !link.href);
        addTestResult('Footer Links', brokenFooterLinks.length === 0);
        
        // Test 5: Check if page has a title
        addTestResult('Page Title', document.title && document.title.length > 0);
        
        // Test 6: Check if CSS is loaded
        const cssLoaded = Array.from(document.styleSheets).some(sheet => 
            sheet.href && (sheet.href.includes('styles.css') || sheet.href.includes('responsive.css')));
        addTestResult('CSS Loaded', cssLoaded);
        
        // Test 7: Check if Font Awesome is loaded
        const fontAwesomeLoaded = Array.from(document.styleSheets).some(sheet => 
            sheet.href && sheet.href.includes('font-awesome'));
        addTestResult('Font Awesome Loaded', fontAwesomeLoaded);
        
        // Test 8: Check if the page has a form (if applicable)
        const hasForm = document.querySelector('form');
        if (hasForm) {
            addTestResult('Form Found', true);
            
            // Test 9: Check if form has submit button
            const formSubmitButton = hasForm.querySelector('button[type="submit"], input[type="submit"]') || 
                                    hasForm.querySelector('.btn, .btn-primary');
            addTestResult('Form Submit Button', !!formSubmitButton);
        }
        
        // Test 10: Check responsive design (basic check)
        const viewport = document.querySelector('meta[name="viewport"]');
        addTestResult('Responsive Meta Tag', !!viewport);
        
        // Page-specific tests
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        
        if (currentPage === 'index.html') {
            // Homepage specific tests
            const heroSection = document.querySelector('.hero');
            addTestResult('Hero Section', !!heroSection);
        } else if (currentPage === 'community.html') {
            // Community page specific tests
            const postForm = document.querySelector('.post-form-card');
            addTestResult('Post Form', !!postForm);
            
            const posts = document.querySelectorAll('.post-card');
            addTestResult('Posts Loaded', posts.length > 0);
        } else if (currentPage === 'login.html' || currentPage === 'register.html') {
            // Login/Register page specific tests
            const authForm = document.querySelector('form');
            addTestResult('Authentication Form', !!authForm);
        }
        
        console.log('All tests completed');
    };
    
    // Add a button to run tests
    const addTestButton = function() {
        const testButton = document.createElement('button');
        testButton.textContent = 'Run Website Tests';
        testButton.style.position = 'fixed';
        testButton.style.bottom = '20px';
        testButton.style.left = '20px';
        testButton.style.backgroundColor = '#2c7744';
        testButton.style.color = 'white';
        testButton.style.padding = '10px 15px';
        testButton.style.border = 'none';
        testButton.style.borderRadius = '5px';
        testButton.style.cursor = 'pointer';
        testButton.style.zIndex = '9999';
        
        testButton.addEventListener('click', runTests);
        
        document.body.appendChild(testButton);
    };
    
    // Initialize
    addTestButton();
    
    // Auto-run tests if URL parameter is present
    if (window.location.search.includes('autotest=true')) {
        setTimeout(runTests, 1000); // Slight delay to ensure page is fully loaded
    }
});