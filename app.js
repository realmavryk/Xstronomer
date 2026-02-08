// Configuration and State
const CONFIG = {
    newsApiKey: localStorage.getItem('newsApiKey') || '',
    alphaVantageKey: localStorage.getItem('alphaVantageKey') || '',
    newsSources: JSON.parse(localStorage.getItem('newsSources')) || ['bbc-news', 'reuters', 'bloomberg'],
    refreshInterval: parseInt(localStorage.getItem('refreshInterval')) || 5,
    currentCategory: 'all'
};

let refreshTimer = null;
let allNews = [];

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    loadAdminSettings();
    setupEventListeners();
});

function initializeApp() {
    if (CONFIG.newsApiKey) {
        loadAllData();
        startAutoRefresh();
    } else {
        showSetupMessage();
    }
}

function showSetupMessage() {
    document.getElementById('newsContainer').innerHTML = `
        <div class="news-card">
            <h4>Welcome to Xstronomer!</h4>
            <p class="news-description">Click the Admin button (⚙️) in the top right to configure your API keys and get started.</p>
        </div>
    `;
}

// Load all data
async function loadAllData() {
    await Promise.all([
        loadNews(),
        loadMarketData(),
        loadCryptoData()
    ]);
    updateLastRefreshTime();
}

// News API Integration
async function loadNews() {
    if (!CONFIG.newsApiKey) {
        document.getElementById('newsContainer').innerHTML = '<div class="loading">Configure NewsAPI key in Admin</div>';
        return;
    }

    const sources = CONFIG.newsSources.join(',');
    const url = `https://newsapi.org/v2/top-headlines?sources=${sources}&pageSize=20&apiKey=${CONFIG.newsApiKey}`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (data.status === 'ok') {
            allNews = data.articles;
            displayNews(allNews);
            updateBreakingNews(allNews[0]);
        } else {
            throw new Error(data.message || 'Failed to fetch news');
        }
    } catch (error) {
        console.error('News API Error:', error);
        document.getElementById('newsContainer').innerHTML = `
            <div class="news-card">
                <h4>Error loading news</h4>
                <p class="news-description">${error.message}</p>
            </div>
        `;
    }
}

function displayNews(articles) {
    const container = document.getElementById('newsContainer');
    
    if (!articles || articles.length === 0) {
        container.innerHTML = '<div class="loading">No news available</div>';
        return;
    }

    container.innerHTML = articles.slice(0, 10).map(article => `
        <div class="news-card" onclick="window.open('${article.url}', '_blank')">
            <div class="news-category">${getCategoryLabel(article.source.name)}</div>
            <h4>${article.title}</h4>
            ${article.description ? `<p class="news-description">${truncateText(article.description, 120)}</p>` : ''}
            <div class="news-meta">
                <span>${article.source.name}</span>
                <span>•</span>
                <span>${formatTimeAgo(article.publishedAt)}</span>
            </div>
        </div>
    `).join('');
}

function updateBreakingNews(article) {
    if (!article) return;
    
    const breakingSection = document.getElementById('breakingNews');
    document.getElementById('breakingTitle').textContent = article.title;
    document.getElementById('breakingMeta').textContent = `${article.source.name} · ${formatTimeAgo(article.publishedAt)}`;
    breakingSection.style.display = 'block';
    breakingSection.onclick = () => window.open(article.url, '_blank');
}

function getCategoryLabel(sourceName) {
    const source = sourceName.toLowerCase();
    if (source.includes('bloomberg') || source.includes('wall street') || source.includes('financial')) {
        return 'Markets';
    } else if (source.includes('tech')) {
        return 'Technology';
    } else if (source.includes('bbc') || source.includes('reuters') || source.includes('associated')) {
        return 'Global';
    }
    return 'News';
}

// Market Data Integration
async function loadMarketData() {
    if (!CONFIG.alphaVantageKey) {
        document.getElementById('marketContainer').innerHTML = '<div class="loading">Configure Alpha Vantage key in Admin</div>';
        return;
    }

    const symbols = ['SPY', 'QQQ', 'DIA']; // ETFs representing major indices
    const container = document.getElementById('marketContainer');
    container.innerHTML = '<div class="loading">Loading...</div>';

    try {
        const promises = symbols.map(symbol => fetchStockData(symbol));
        const results = await Promise.all(promises);
        
        const labels = {
            'SPY': 'S&P 500',
            'QQQ': 'NASDAQ',
            'DIA': 'DOW'
        };

        container.innerHTML = results.map((data, index) => {
            if (!data) return '';
            const symbol = symbols[index];
            return createTickerItem(labels[symbol], data.price, data.change, data.changePercent);
        }).join('');
    } catch (error) {
        console.error('Market Data Error:', error);
        container.innerHTML = '<div class="loading">Error loading market data</div>';
    }
}

async function fetchStockData(symbol) {
    const url = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apiKey=${CONFIG.alphaVantageKey}`;
    
    try {
        const response = await fetch(url);
        const data = await response.json();
        
        if (data['Global Quote']) {
            const quote = data['Global Quote'];
            return {
                price: parseFloat(quote['05. price']).toFixed(2),
                change: parseFloat(quote['09. change']).toFixed(2),
                changePercent: parseFloat(quote['10. change percent'].replace('%', '')).toFixed(2)
            };
        }
        return null;
    } catch (error) {
        console.error(`Error fetching ${symbol}:`, error);
        return null;
    }
}

// Crypto Data Integration (CoinGecko - No API key needed)
async function loadCryptoData() {
    const container = document.getElementById('cryptoContainer');
    container.innerHTML = '<div class="loading">Loading...</div>';

    const coins = ['bitcoin', 'ethereum', 'binancecoin'];
    const url = `https://api.coingecko.com/api/v3/simple/price?ids=${coins.join(',')}&vs_currencies=usd&include_24hr_change=true`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        const labels = {
            'bitcoin': 'BTC/USD',
            'ethereum': 'ETH/USD',
            'binancecoin': 'BNB/USD'
        };

        container.innerHTML = Object.keys(data).map(coin => {
            const price = data[coin].usd;
            const change = data[coin].usd_24h_change;
            return createTickerItem(labels[coin], price.toFixed(2), '', change.toFixed(2));
        }).join('');
    } catch (error) {
        console.error('Crypto Data Error:', error);
        container.innerHTML = '<div class="loading">Error loading crypto data</div>';
    }
}

function createTickerItem(symbol, price, change, changePercent) {
    const isPositive = parseFloat(changePercent) >= 0;
    const sign = isPositive ? '+' : '';
    
    return `
        <div class="ticker-item">
            <div class="ticker-symbol">${symbol}</div>
            <div class="ticker-price">
                <div class="ticker-value">${formatNumber(price)}</div>
                <div class="ticker-change ${isPositive ? 'positive' : 'negative'}">
                    ${sign}${changePercent}%
                </div>
            </div>
        </div>
    `;
}

// Auto-refresh functionality
function startAutoRefresh() {
    if (refreshTimer) {
        clearInterval(refreshTimer);
    }
    
    const intervalMs = CONFIG.refreshInterval * 60 * 1000;
    refreshTimer = setInterval(() => {
        loadAllData();
    }, intervalMs);
}

function updateLastRefreshTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit'
    });
    document.getElementById('lastUpdate').textContent = `· Updated ${timeString}`;
}

// Search functionality
function setupEventListeners() {
    // Search
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', debounce(handleSearch, 300));
    
    searchInput.addEventListener('focus', function() {
        this.placeholder = '> ';
    });
    
    searchInput.addEventListener('blur', function() {
        if (!this.value) {
            this.placeholder = '> search events, markets, topics...';
        }
    });

    // Category tabs
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', function() {
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            CONFIG.currentCategory = this.dataset.category;
            filterNewsByCategory();
        });
    });
}

function handleSearch(e) {
    const query = e.target.value.toLowerCase().trim();
    
    if (!query) {
        displayNews(allNews);
        return;
    }

    const filtered = allNews.filter(article => 
        article.title.toLowerCase().includes(query) ||
        (article.description && article.description.toLowerCase().includes(query)) ||
        article.source.name.toLowerCase().includes(query)
    );

    displayNews(filtered);
}

function filterNewsByCategory() {
    if (CONFIG.currentCategory === 'all') {
        displayNews(allNews);
        return;
    }

    // Note: NewsAPI doesn't support category filtering with sources
    // This is a simple client-side filter based on source names
    const categoryMap = {
        'business': ['bloomberg', 'wall street', 'financial'],
        'technology': ['tech'],
        'general': ['bbc', 'reuters', 'associated']
    };

    const keywords = categoryMap[CONFIG.currentCategory] || [];
    const filtered = allNews.filter(article => 
        keywords.some(keyword => article.source.name.toLowerCase().includes(keyword))
    );

    displayNews(filtered.length > 0 ? filtered : allNews);
}

// Admin Panel Functions
function openAdmin() {
    document.getElementById('adminModal').style.display = 'block';
}

function closeAdmin() {
    document.getElementById('adminModal').style.display = 'none';
}

function loadAdminSettings() {
    document.getElementById('newsApiKey').value = CONFIG.newsApiKey;
    document.getElementById('alphaVantageKey').value = CONFIG.alphaVantageKey;
    document.getElementById('refreshInterval').value = CONFIG.refreshInterval;

    // Load selected news sources
    const checkboxes = document.querySelectorAll('.news-source');
    checkboxes.forEach(checkbox => {
        checkbox.checked = CONFIG.newsSources.includes(checkbox.value);
    });
}

function saveSettings() {
    // Get API keys
    CONFIG.newsApiKey = document.getElementById('newsApiKey').value.trim();
    CONFIG.alphaVantageKey = document.getElementById('alphaVantageKey').value.trim();
    CONFIG.refreshInterval = parseInt(document.getElementById('refreshInterval').value);

    // Get selected news sources
    const selectedSources = Array.from(document.querySelectorAll('.news-source:checked'))
        .map(checkbox => checkbox.value);
    
    if (selectedSources.length === 0) {
        alert('Please select at least one news source');
        return;
    }

    CONFIG.newsSources = selectedSources;

    // Save to localStorage
    localStorage.setItem('newsApiKey', CONFIG.newsApiKey);
    localStorage.setItem('alphaVantageKey', CONFIG.alphaVantageKey);
    localStorage.setItem('newsSources', JSON.stringify(CONFIG.newsSources));
    localStorage.setItem('refreshInterval', CONFIG.refreshInterval);

    // Restart auto-refresh with new interval
    startAutoRefresh();

    // Reload data
    loadAllData();

    // Close modal
    closeAdmin();

    // Show success message
    alert('Settings saved successfully!');
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('adminModal');
    if (event.target === modal) {
        closeAdmin();
    }
}

// Utility Functions
function formatTimeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
}

function truncateText(text, maxLength) {
    if (!text || text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

function formatNumber(num) {
    const number = parseFloat(num);
    if (number >= 1000) {
        return number.toLocaleString('en-US', { maximumFractionDigits: 2 });
    }
    return number.toFixed(2);
}

function debounce(func, wait) {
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
