// --- Ayarlar ve Sabitler ---
const API_TOKEN = '053ffff9-48e9-434f-9be5-0b841c97ff20';
const API_BASE_URL = 'https://api.webz.io/newsApiLite';

// Dil Verileri
const translations = {
    tr: {
        home: "Ana Sayfa", world: "Dünya", tech: "Teknoloji", sports: "Spor", economy: "Ekonomi",
        latestNews: "Son Dakika", popular: "Popüler Haberler", readMore: "Haberi Oku",
        footerDesc: "Güvenilir haber kaynağı.", searchPlaceholder: "Haber ara...",
        loading: "Haberler yükleniyor...", error: "Haberler yüklenirken bir hata oluştu.",
        noNews: "Şu an için haber bulunamadı.",
        demoMode: "API Hatası: Demo Modu Aktif"
    },
    en: {
        home: "Home", world: "World", tech: "Technology", sports: "Sports", economy: "Economy",
        latestNews: "Breaking News", popular: "Popular News", readMore: "Read More",
        footerDesc: "Reliable news source.", searchPlaceholder: "Search news...",
        loading: "Loading news...", error: "An error occurred while loading news.",
        noNews: "No news found at the moment.",
        demoMode: "API Error: Demo Mode Active"
    },
    de: {
        home: "Startseite", world: "Welt", tech: "Technologie", sports: "Sport", economy: "Wirtschaft",
        latestNews: "Nachrichten", popular: "Beliebt", readMore: "Mehr lesen",
        footerDesc: "Zuverlässige Nachrichtenquelle.", searchPlaceholder: "Nachrichten suchen...",
        loading: "Nachrichten laden...", error: "Beim Laden der Nachrichten ist ein Fehler aufgetreten.",
        noNews: "Keine Nachrichten gefunden.",
        demoMode: "API-Fehler: Demo-Modus aktiv"
    },
    ru: {
        home: "Главная", world: "Мир", tech: "Технологии", sports: "Спорт", economy: "Экономика",
        latestNews: "Последние новости", popular: "Популярное", readMore: "Читать далее",
        footerDesc: "Надежный источник новостей.", searchPlaceholder: "Поиск новостей...",
        loading: "Загрузка новостей...", error: "Ошибка при загрузке новостей.",
        noNews: "Новостей нет.",
        demoMode: "Ошибка API: Демонстрационный режим"
    }
};

// Durum Yönetimi
let currentLang = 'tr';
let currentCategory = 'general';
let isDemoMode = false;

// --- DOM Elementleri ---
const newsGrid = document.querySelector('.grid-container');
const heroSlider = document.querySelector('.slider-container');
const popularList = document.querySelector('.list-container');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const langSelect = document.getElementById('langSelect');

// --- Örnek Veri (API Çalışmazsa Gösterilecek) ---
const mockData = {
    articles: [
        {
            title: "NovaNews Demo Haber 1",
            description: "Bu bir demo haberdir. API bağlantısı kurulamadığında bu haberler görünür.",
            image: "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=500&q=60",
            url: "#",
            publishedAt: new Date().toISOString()
        },
        {
            title: "NovaNews Demo Haber 2",
            description: "Teknoloji dünyasında son gelişmeler ve yapay zeka trendleri.",
            image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=500&q=60",
            url: "#",
            publishedAt: new Date().toISOString()
        },
        {
            title: "NovaNews Demo Haber 3",
            description: "Ekonomi piyasalarında son durum ve yatırım tavsiyeleri.",
            image: "https://images.unsplash.com/photo-1611974765270-ca12586343bb?auto=format&fit=crop&w=500&q=60",
            url: "#",
            publishedAt: new Date().toISOString()
        },
        {
            title: "NovaNews Demo Haber 4",
            description: "Spor dünyasında son gelişmeler ve maç sonuçları.",
            image: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=500&q=60",
            url: "#",
            publishedAt: new Date().toISOString()
        },
        {
            title: "NovaNews Demo Haber 5",
            description: "Dünya genelinde son dakika gelişmeleri.",
            image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=500&q=60",
            url: "#",
            publishedAt: new Date().toISOString()
        }
    ]
};

// --- Başlangıç ---
document.addEventListener('DOMContentLoaded', () => {
    // Dil Algılama
    const browserLang = navigator.language || navigator.userLanguage; 
    if (browserLang.startsWith('de')) currentLang = 'de';
    else if (browserLang.startsWith('ru')) currentLang = 'ru';
    else if (browserLang.startsWith('en')) currentLang = 'en';
    
    langSelect.value = currentLang;
    updateLanguage();
    
    // Haberleri Çek
    fetchHeroNews();
    fetchNews('general');
    
    // Event Listeners
    setupEventListeners();
    
    // PWA Kaydı
    registerServiceWorker();
});

// --- Event Listener Kurulumu ---
function setupEventListeners() {
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const category = e.target.getAttribute('data-lang');
            currentCategory = category;
            document.querySelectorAll('.nav-links a').forEach(l => l.classList.remove('active'));
            e.target.classList.add('active');
            fetchNews(category);
        });
    });

    searchBtn.addEventListener('click', () => {
        const query = searchInput.value.trim();
        if (query) {
            currentCategory = query;
            fetchNews(query);
        }
    });

    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const query = searchInput.value.trim();
            if (query) {
                currentCategory = query;
                fetchNews(query);
            }
        }
    });

    langSelect.addEventListener('change', (e) => {
        currentLang = e.target.value;
        updateLanguage();
        fetchNews(currentCategory);
    });
}

// --- Dil Güncelleme ---
function updateLanguage() {
    const t = translations[currentLang];
    document.querySelectorAll('[data-lang]').forEach(el => {
        const key = el.getAttribute('data-lang');
        if (t[key]) el.textContent = t[key];
    });
    document.querySelector('[data-lang="footerDesc"]').textContent = t.footerDesc;
    searchInput.placeholder = t.searchPlaceholder;
    document.querySelector('.section-title').textContent = t.latestNews;
    document.querySelector('#popular-news h3').textContent = t.popular;
}

// --- API Çağrıları ---

async function fetchHeroNews() {
    try {
        const url = `${API_BASE_URL}?token=${API_TOKEN}&q=general&limit=3&language=${currentLang}`;
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.articles && data.articles.length > 0) {
            renderHeroSlider(data.articles);
        } else {
            console.warn("Hero API boş döndü, demo modu");
            isDemoMode = true;
            renderHeroSlider(mockData.articles);
        }
    } catch (error) {
        console.error('Hero Slider Error:', error);
        isDemoMode = true;
        renderHeroSlider(mockData.articles);
    }
}

async function fetchNews(query) {
    newsGrid.innerHTML = `<div class="skeleton" style="height: 300px; width: 100%;"></div>`;
    
    try {
        let url = `${API_BASE_URL}?token=${API_TOKEN}&q=${query}&limit=12&language=${currentLang}`;
        
        if (['world', 'tech', 'sports', 'economy'].includes(query)) {
            url = `${API_BASE_URL}?token=${API_TOKEN}&category=${query}&limit=12&language=${currentLang}`;
        }

        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }

        const data = await response.json();
        
        if (data.articles && data.articles.length > 0) {
            renderNewsGrid(data.articles);
            renderPopularNews(data.articles.slice(0, 5));
        } else {
            showNewsError(translations[currentLang].noNews);
        }
    } catch (error) {
        console.error('News Fetch Error:', error);
        isDemoMode = true;
        showNewsError(translations[currentLang].demoMode);
        renderNewsGrid(mockData.articles);
        renderPopularNews(mockData.articles.slice(0, 5));
    }
}

// --- Render Fonksiyonları ---

function renderHeroSlider(articles) {
    heroSlider.innerHTML = '';
    
    articles.forEach((article, index) => {
        const slide = document.createElement('div');
        slide.className = `slide ${index === 0 ? 'active' : ''}`;
        
        const imageUrl = article.image || 'https://via.placeholder.com/1200x600?text=NovaNews';
        
        slide.innerHTML = `
            <div class="slide-content">
                <h2>${article.title}</h2>
                <p>${article.description || ''}</p>
                <a href="${article.url}" target="_blank" class="read-more" style="background:var(--primary-red); color:white; padding:10px 20px; text-decoration:none; border-radius:4px; display:inline-block; margin-top:10px;">
                    ${translations[currentLang].readMore}
                </a>
            </div>
        `;
        slide.style.backgroundImage = `url('${imageUrl}')`;
        heroSlider.appendChild(slide);
    });

    // Slider Otomatik Geçiş
    let currentSlide = 0;
    const slides = document.querySelectorAll('.slide');
    if (slides.length > 1) {
        setInterval(() => {
            slides[currentSlide].classList.remove('active');
            currentSlide = (currentSlide + 1) % slides.length;
            slides[currentSlide].classList.add('active');
        }, 5000);
    }
}

function renderNewsGrid(articles) {
    newsGrid.innerHTML = '';
    
    articles.forEach(article => {
        const card = document.createElement('article');
        card.className = 'news-card fade-in';
        
        const imageUrl = article.image || 'https://via.placeholder.com/400x250?text=NovaNews';
        const date = new Date(article.publishedAt).toLocaleDateString(currentLang);
        
        card.innerHTML = `
            <img src="${imageUrl}" alt="${article.title}" class="card-img" loading="lazy">
            <div class="card-body">
                <h3 class="card-title">${article.title}</h3>
                <p class="card-excerpt">${article.description || article.content.substring(0, 100) + '...'}</p>
                <a href="${article.url}" target="_blank" class="read-more">${translations[currentLang].readMore}</a>
            </div>
        `;
        newsGrid.appendChild(card);
    });
}

function renderPopularNews(articles) {
    popularList.innerHTML = '';
    
    articles.forEach(article => {
        const item = document.createElement('div');
        item.className = 'popular-item';
        
        const imageUrl = article.image || 'https://via.placeholder.com/100x80?text=News';
        
        item.innerHTML = `
            <img src="${imageUrl}" alt="${article.title}">
            <div>
                <h4>${article.title}</h4>
                <a href="${article.url}" target="_blank" style="font-size:0.8rem; color:var(--primary-red); text-decoration:none;">${translations[currentLang].readMore}</a>
            </div>
        `;
        popularList.appendChild(item);
    });
}

// --- Hata Gösterme ---
function showNewsError(message) {
    newsGrid.innerHTML = `<p style="text-align:center; padding:20px; color:#D32F2F;">${message}</p>`;
}

// --- PWA Service Worker Kaydı ---
function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('./sw.js')
                .then(reg => console.log('Service Worker Registered:', reg))
                .catch(err => console.log('Service Worker Registration Failed:', err));
        });
    }
}