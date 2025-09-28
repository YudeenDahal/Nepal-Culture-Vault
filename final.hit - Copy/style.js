// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Mobile menu functionality
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileMenuClose = document.getElementById('mobileMenuClose');
    
    mobileMenuBtn.addEventListener('click', function() {
        mobileMenu.classList.remove('-translate-x-full');
        mobileMenu.classList.add('translate-x-0');
        document.body.style.overflow = 'hidden';
    });
    
    mobileMenuClose.addEventListener('click', function() {
        mobileMenu.classList.add('-translate-x-full');
        mobileMenu.classList.remove('translate-x-0');
        document.body.style.overflow = 'auto';
    });
    
    // Search functionality
    const searchBtn = document.querySelector('.search-btn');
    const searchOverlay = document.getElementById('searchOverlay');
    const searchClose = document.getElementById('searchClose');
    const searchForm = document.getElementById('searchForm');
    
    searchBtn.addEventListener('click', function() {
        searchOverlay.classList.remove('hidden');
        searchOverlay.classList.add('flex');
        document.getElementById('searchInput').focus();
    });
    
    searchClose.addEventListener('click', function() {
        searchOverlay.classList.add('hidden');
        searchOverlay.classList.remove('flex');
    });
    
    searchForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const searchTerm = document.getElementById('searchInput').value;
        if (searchTerm.trim() !== '') {
            alert(`Searching for: ${searchTerm}`);
            // In a real application, you would perform the search here
            searchOverlay.classList.add('hidden');
            searchOverlay.classList.remove('flex');
        }
    });
    
    // AI Package Suggestion Form
    const aiSuggestionForm = document.getElementById('aiSuggestionForm');
    const loadingIndicator = document.getElementById('loadingIndicator');
    const aiResponse = document.getElementById('aiResponse');
    const responseContent = document.getElementById('responseContent');
    
    // AI Package button functionality
    const aiPackageButtons = document.querySelectorAll('.ai-package-btn');
    aiPackageButtons.forEach(button => {
        button.addEventListener('click', function() {
            document.getElementById('packages').scrollIntoView({ behavior: 'smooth' });
        });
    });
    
    // Form submission
    aiSuggestionForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Get form data
        const formData = {
            duration: document.getElementById('tripDuration').value,
            budget: document.getElementById('budget').value,
            travelStyle: document.getElementById('travelStyle').value,
            interests: Array.from(document.querySelectorAll('.interest-checkbox:checked'))
                .map(cb => cb.nextElementSibling.textContent),
            companions: document.getElementById('travelCompanions').value,
            additionalInfo: document.getElementById('additionalInfo').value
        };
        
        // Show loading indicator
        loadingIndicator.classList.add('active');
        aiResponse.classList.remove('active');
        
        try {
            // Generate AI response
            const aiPackage = await generateAIPackage(formData);
            
            // Display response
            responseContent.innerHTML = aiPackage;
            aiResponse.classList.add('active');
        } catch (error) {
            console.error('Error generating AI package:', error);
            responseContent.innerHTML = `
                <p>Sorry, we're having trouble generating your personalized package right now.</p>
                <p>Please try again later or contact our travel experts for assistance.</p>
            `;
            aiResponse.classList.add('active');
        } finally {
            // Hide loading indicator
            loadingIndicator.classList.remove('active');
        }
    });
    
    // Generate AI Package using Google Gemini API
    async function generateAIPackage(formData) {
        const API_KEY = "AIzaSyACkWMNuVCOS6PbeGvI4xdNSpnP3cHL8WI";
        
        // Construct prompt based on form data
        const prompt = `
            Create a personalized travel package for Nepal based on the following preferences:
            
            - Duration: ${formData.duration} days
            - Budget: ${formData.budget}
            - Travel Style: ${formData.travelStyle}
            - Interests: ${formData.interests.join(', ')}
            - Travel Companions: ${formData.companions}
            ${formData.additionalInfo ? `- Additional Preferences: ${formData.additionalInfo}` : ''}
            
            Please provide:
            1. A creative package name
            2. A brief overview of the package
            3. A day-by-day itinerary
            4. Key highlights and experiences
            5. Estimated cost breakdown
            6. Any special recommendations based on the traveler's preferences
            
            Format the response in HTML with appropriate headings and lists.
            Focus on cultural experiences, heritage sites, and authentic Nepali experiences.
        `;
        
        try {
            const response = await fetch(
                "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" + API_KEY,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        contents: [
                            { parts: [{ text: prompt }] }
                        ]
                    })
                }
            );

            const data = await response.json();
            
            if (data.candidates && data.candidates[0] && data.candidates[0].content) {
                return data.candidates[0].content.parts[0].text;
            } else {
                throw new Error('Invalid response from AI');
            }
        } catch (error) {
            console.error('API Error:', error);
            // Fallback to a predefined package if API fails
            return generateFallbackPackage(formData);
        }
    }
    
    // Fallback package generation if API fails
    function generateFallbackPackage(formData) {
        const packageName = "Cultural Heritage Explorer";
        const duration = parseInt(formData.duration);
        
        let itinerary = "";
        for (let i = 1; i <= duration; i++) {
            if (i === 1) {
                itinerary += `<li><strong>Day ${i}:</strong> Arrival in Kathmandu, visit Pashupatinath Temple and Boudhanath Stupa</li>`;
            } else if (i === 2) {
                itinerary += `<li><strong>Day ${i}:</strong> Explore Kathmandu Durbar Square and Swayambhunath Stupa</li>`;
            } else if (i === 3) {
                itinerary += `<li><strong>Day ${i}:</strong> Day trip to Bhaktapur and Patan Durbar Square</li>`;
            } else if (i === 4) {
                itinerary += `<li><strong>Day ${i}:</strong> Travel to Pokhara, explore Lakeside and local markets</li>`;
            } else if (i === 5) {
                itinerary += `<li><strong>Day ${i}:</strong> Visit Peace Pagoda, Devi's Fall, and Gupteshwor Cave</li>`;
            } else {
                itinerary += `<li><strong>Day ${i}:</strong> Cultural immersion activities and traditional cuisine experience</li>`;
            }
        }
        
        return `
            <h5>${packageName}</h5>
            <p>This ${duration}-day cultural journey through Nepal combines ancient heritage sites with authentic local experiences.</p>
            
            <h6>Itinerary Overview:</h6>
            <ul>
                ${itinerary}
            </ul>
            
            <h6>Package Highlights:</h6>
            <ul>
                <li>Guided tours of UNESCO World Heritage Sites</li>
                <li>Traditional Newari cuisine tasting</li>
                <li>Cultural performances and artisan workshops</li>
                <li>Comfortable accommodations with local character</li>
                <li>Expert local guides with deep cultural knowledge</li>
            </ul>
            
            <h6>Estimated Cost: $${duration * 80} - $${duration * 120}</h6>
            <p><em>Note: This is a sample package. For a truly personalized experience, please contact our travel experts.</em></p>
        `;
    }
    
    // Initialize Nepal Map
    function initNepalMap() {
        const mapContainer = document.getElementById('nepalMap');
        if (!mapContainer) {
            console.error('Map container not found');
            return null;
        }
        
        try {
            // Create a map centered on Nepal
            const map = L.map('nepalMap').setView([28.3949, 84.1240], 7);
            
            // Add OpenStreetMap tiles
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
                maxZoom: 18,
            }).addTo(map);
            
            // Add cultural site markers
            addCulturalMarkers(map);
            return map;
        } catch (error) {
            console.error('Error initializing map:', error);
            mapContainer.innerHTML = '<div style="padding: 20px; text-align: center; color: var(--text-light);"><i class="fas fa-map"></i><p>Map loading failed. Please refresh the page.</p></div>';
            return null;
        }
    }
    
    // Add cultural markers to the map
    function addCulturalMarkers(map) {
        const culturalSites = [
            { name: "Pashupatinath Temple", lat: 27.7100, lng: 85.3484, type: "temple" },
            { name: "Swayambhunath Stupa", lat: 27.7149, lng: 85.2905, type: "stupa" },
            { name: "Boudhanath Stupa", lat: 27.7214, lng: 85.3616, type: "stupa" },
            { name: "Kathmandu Durbar Square", lat: 27.7045, lng: 85.3072, type: "palace" },
            { name: "Patan Durbar Square", lat: 27.6731, lng: 85.3240, type: "palace" },
            { name: "Bhaktapur Durbar Square", lat: 27.6710, lng: 85.4295, type: "palace" },
            { name: "Lumbini", lat: 27.4698, lng: 83.2756, type: "religious" },
            { name: "Janaki Temple", lat: 26.7271, lng: 85.9406, type: "temple" },
            { name: "Muktinath Temple", lat: 28.8167, lng: 83.8667, type: "temple" }
        ];
        
        culturalSites.forEach(site => {
            try {
                const icon = L.divIcon({
                    className: 'custom-div-icon',
                    html: `<div style="background-color: ${getColorForType(site.type)}; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.2);"></div>`,
                    iconSize: [16, 16],
                    iconAnchor: [8, 8]
                });
                
                const marker = L.marker([site.lat, site.lng], { icon: icon }).addTo(map);
                
                marker.bindPopup(`
                    <div style="min-width: 200px;">
                        <h4 style="margin: 0 0 8px 0; color: var(--dark);">${site.name}</h4>
                        <p style="margin: 0 0 12px 0; color: var(--text-light); font-size: 0.9rem;">Cultural Heritage Site</p>
                        <div style="display: flex; gap: 8px;">
                            <button class="btn btn-primary btn-sm explore-site-btn" data-site="${site.name}" style="flex: 1;">Explore</button>
                            <button class="btn btn-outline btn-sm find-guide-btn" style="flex: 1;">Find Guide</button>
                        </div>
                    </div>
                `);
            } catch (error) {
                console.error(`Error adding marker for ${site.name}:`, error);
            }
        });
    }
    
    function getColorForType(type) {
        const colors = {
            temple: '#e74c3c',
            stupa: '#3498db',
            palace: '#2ecc71',
            religious: '#f39c12'
        };
        return colors[type] || '#95a5a6';
    }
    
    // Initialize the map when the page loads
    const nepalMap = initNepalMap();
    
    // Media tabs functionality
    const mediaTabs = document.querySelectorAll('.media-tab');
    const mediaContents = document.querySelectorAll('.media-content');
    
    mediaTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            
            // Update active media tab
            mediaTabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            // Show active media content
            mediaContents.forEach(content => {
                content.classList.remove('active');
                if (content.id === `${tabId}-content`) {
                    content.classList.add('active');
                }
            });
        });
    });
    
    // AI Chatbot functionality
    const chatbotToggle = document.getElementById('chatbotToggle');
    const chatbotWindow = document.getElementById('chatbotWindow');
    const chatbotClose = document.getElementById('chatbotClose');
    const chatbotMessages = document.getElementById('chatbotMessages');
    const chatbotInput = document.getElementById('chatbotInput');
    const chatbotSend = document.getElementById('chatbotSend');
    const typingIndicator = document.getElementById('typingIndicator');
    
    // Google AI API Configuration
    const API_KEY = 'AIzaSyACkWMNuVCOS6PbeGvI4xdNSpnP3cHL8WI';
    let chat = null;
    
    // Initialize Google AI
    async function initializeChat() {
        try {
            const { GoogleGenerativeAI } = await import('https://unpkg.com/@google/generative-ai');
            const genAI = new GoogleGenerativeAI(API_KEY);
            const model = genAI.getGenerativeModel({ 
                model: "gemini-pro",
                generationConfig: {
                    maxOutputTokens: 500,
                    temperature: 0.7,
                }
            });
            
            chat = model.startChat({
                history: [
                    {
                        role: "user",
                        parts: [{text: "You are a helpful cultural assistant for Nepal Cultural Vault. Your purpose is to help users explore and understand Nepal's rich cultural heritage, including temples, festivals, traditions, historical sites, and cultural practices. Be informative, engaging, and culturally sensitive. Always provide accurate information about Nepali culture, history, and traditions. If you're unsure about something, admit it and suggest where users might find more information. Keep responses concise but informative."}],
                    },
                    {
                        role: "model",
                        parts: [{text: "Namaste! I'm your cultural assistant for Nepal Cultural Vault. I'm here to help you explore the rich cultural heritage of Nepal - from ancient temples and UNESCO World Heritage sites to vibrant festivals and traditional arts. How can I assist you in discovering Nepal's beautiful culture today?"}],
                    },
                ],
            });
            
            console.log("Google AI chat initialized successfully");
        } catch (error) {
            console.error("Error initializing Google AI:", error);
            // Fallback to simple responses if API fails
            addMessage("I'm having trouble connecting to the cultural knowledge base. Please try again later or explore our website for cultural information.", 'bot');
        }
    }
    
    // Initialize chat when page loads
    initializeChat();
    
    chatbotToggle.addEventListener('click', function() {
        chatbotWindow.classList.toggle('active');
        if (chatbotWindow.classList.contains('active')) {
            chatbotInput.focus();
        }
    });
    
    chatbotClose.addEventListener('click', function() {
        chatbotWindow.classList.remove('active');
    });
    
    chatbotSend.addEventListener('click', function() {
        sendMessage();
    });
    
    chatbotInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
    
    async function sendMessage() {
        const message = chatbotInput.value.trim();
        if (message === '') return;
        
        // Add user message
        addMessage(message, 'user');
        chatbotInput.value = '';
        
        // Show typing indicator
        typingIndicator.classList.add('active');
        
        try {
            await generateAIResponse(message);
        } catch (error) {
            console.error("Error generating response:", error);
            addMessage("I apologize, but I'm having trouble accessing cultural information right now. Please try again later or explore our cultural map and resources.", 'bot');
        } finally {
            typingIndicator.classList.remove('active');
        }
    }
    
    async function generateAIResponse(userMessage) {
        if (!chat) {
            // Fallback responses if chat isn't initialized
            const fallbackResponses = {
                'hello': 'Namaste! How can I help you explore Nepal\'s cultural heritage today?',
                'hi': 'Namaste! I\'m here to assist with Nepal\'s cultural information. What would you like to know?',
                'namaste': 'Namaste! I\'m excited to help you learn about Nepal\'s rich cultural heritage.',
                'help': 'I can help you find information about cultural sites, festivals, traditions, and more. What would you like to know?',
                'sites': 'Nepal has many UNESCO World Heritage sites including Pashupatinath Temple, Swayambhunath Stupa, Boudhanath Stupa, and the Durbar Squares of Kathmandu, Patan, and Bhaktapur.',
                'festivals': 'Nepal celebrates many festivals including Dashain, Tihar, Holi, Buddha Jayanti, and Indra Jatra. Each has unique cultural significance.',
                'default': 'I\'m here to help you explore Nepal\'s cultural heritage. You can ask me about temples, festivals, traditions, historical sites, or cultural practices.'
            };
            
            const lowerMessage = userMessage.toLowerCase();
            let response = fallbackResponses.default;
            
            for (const [key, value] of Object.entries(fallbackResponses)) {
                if (lowerMessage.includes(key)) {
                    response = value;
                    break;
                }
            }
            
            addMessage(response, 'bot');
            return;
        }
        
        try {
            const result = await chat.sendMessage(userMessage);
            const response = await result.response;
            const text = response.text();
            
            addMessage(text, 'bot');
        } catch (error) {
            console.error("API Error:", error);
            
            // Check for specific error types
            if (error.message.includes('API key not valid')) {
                addMessage("There's an issue with the cultural knowledge service. Please contact support.", 'bot');
            } else if (error.message.includes('Quota exceeded')) {
                addMessage("The cultural knowledge service is currently busy. Please try again later or explore our website resources.", 'bot');
            } else {
                addMessage("I'm having trouble accessing cultural information right now. Please try again in a moment.", 'bot');
            }
        }
    }
    
    function addMessage(text, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message');
        messageDiv.classList.add(sender === 'user' ? 'user-message' : 'bot-message');
        messageDiv.textContent = text;
        
        chatbotMessages.appendChild(messageDiv);
        chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    }
});