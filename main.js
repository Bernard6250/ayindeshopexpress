// Configuration
const WHATSAPP_NUMBER = '22943746746'; // Numéro WhatsApp personnalisé

// État de l'application
let allProducts = [];
let filteredProducts = [];

// Initialisation au chargement de la page
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
    initEventListeners();
});

// Chargement des produits depuis localStorage au lieu de l'API
function loadProducts() {
    const products = localStorage.getItem('ayinde_products');
    allProducts = products ? JSON.parse(products) : [];
    filteredProducts = [...allProducts];
    displayFeaturedProducts();
    displayProducts();
}

// Affichage des produits mis en avant (nouveautés)
function displayFeaturedProducts() {
    const container = document.getElementById('featuredProducts');
    const featured = allProducts.filter(p => p.is_featured);
    
    if (featured.length === 0) {
        container.innerHTML = '<p class="text-gray-500 col-span-full text-center">Aucune nouveauté pour le moment</p>';
        return;
    }
    
    container.innerHTML = featured.map(product => createProductCard(product, true)).join('');
}

// Affichage de tous les produits
function displayProducts() {
    const container = document.getElementById('productsGrid');
    const noProducts = document.getElementById('noProducts');
    
    if (filteredProducts.length === 0) {
        container.classList.add('hidden');
        noProducts.classList.remove('hidden');
        return;
    }
    
    container.classList.remove('hidden');
    noProducts.classList.add('hidden');
    container.innerHTML = filteredProducts.map(product => createProductCard(product)).join('');
}

// Création d'une carte produit
function createProductCard(product, isFeatured = false) {
    const badgeClass = isFeatured ? 'bg-yellow-500' : 'bg-blue-600';
    const badgeText = isFeatured ? '<i class="fas fa-star"></i> Nouveauté' : '';
    const badge = isFeatured ? `<span class="${badgeClass} text-white text-xs px-3 py-1 rounded-full">${badgeText}</span>` : '';
    
    return `
        <div class="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
            <!-- Image -->
            <div class="relative h-64 overflow-hidden">
                <img src="${product.image_url}" 
                     alt="${product.name || 'Produit'}" 
                     class="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                     onerror="this.src='https://via.placeholder.com/400x400?text=Image+Non+Disponible'">
                ${badge ? `<div class="absolute top-3 left-3">${badge}</div>` : ''}
            </div>
            
            <!-- Contenu -->
            <div class="p-4">
                <h4 class="text-lg font-semibold text-gray-800 mb-2 min-h-[3rem]">
                    ${product.name || 'Produit sans nom'}
                </h4>
                
                ${product.description ? `<p class="text-gray-600 text-sm mb-3">${product.description}</p>` : ''}
                
                <div class="flex items-center justify-between mb-4">
                    <span class="text-sm text-gray-500">
                        <i class="fas fa-tag"></i> ${product.category}
                    </span>
                    <span class="text-2xl font-bold text-blue-600">
                        ${formatPrice(product.price)}
                    </span>
                </div>
                
                <!-- Boutons d'action -->
                <div class="flex gap-2">
                    <button onclick="buyProduct('${product.id}')" 
                            class="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition font-semibold">
                        <i class="fas fa-shopping-cart"></i> Acheter
                    </button>
                    <button onclick="contactAboutProduct('${product.id}')" 
                            class="flex-1 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition font-semibold">
                        <i class="fab fa-whatsapp"></i> Contacter
                    </button>
                </div>
            </div>
        </div>
    `;
}

// Formatage du prix
function formatPrice(price) {
    return new Intl.NumberFormat('fr-FR', { 
        style: 'currency', 
        currency: 'XOF',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(price).replace('XOF', 'FCFA');
}

// Achat d'un produit via WhatsApp
function buyProduct(productId) {
    const product = allProducts.find(p => p.id === productId);
    if (!product) return;
    const message = `Bonjour, je souhaite acheter : ${product.name || ''}${product.description ? '\nDescription : ' + product.description : ''}`;
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
}

// Contact pour un produit spécifique
function contactAboutProduct(productId) {
    const product = allProducts.find(p => p.id === productId);
    if (!product) return;
    const message = `Bonjour, j'aimerais avoir des informations sur : ${product.name || ''}${product.description ? '\nDescription : ' + product.description : ''}`;
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
}

// Initialisation des écouteurs d'événements
function initEventListeners() {
    // Menu mobile
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    
    mobileMenuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
    });
    
    // Recherche
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', debounce(filterProducts, 300));
    
    // Filtre catégorie
    const categoryFilter = document.getElementById('categoryFilter');
    categoryFilter.addEventListener('change', filterProducts);
    
    // Tri par prix
    const priceSort = document.getElementById('priceSort');
    priceSort.addEventListener('change', filterProducts);
    
    // Formulaire de contact
    const contactForm = document.getElementById('contactForm');
    contactForm.addEventListener('submit', handleContactSubmit);
}

// Filtrage des produits
function filterProducts() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const category = document.getElementById('categoryFilter').value;
    const sortOrder = document.getElementById('priceSort').value;
    
    // Filtrage
    filteredProducts = allProducts.filter(product => {
        const matchesSearch = !searchTerm || 
                            (product.name && product.name.toLowerCase().includes(searchTerm)) ||
                            (product.description && product.description.toLowerCase().includes(searchTerm)) ||
                            (product.category && product.category.toLowerCase().includes(searchTerm));
        
        const matchesCategory = !category || product.category === category;
        
        return matchesSearch && matchesCategory;
    });
    
    // Tri
    if (sortOrder === 'asc') {
        filteredProducts.sort((a, b) => a.price - b.price);
    } else if (sortOrder === 'desc') {
        filteredProducts.sort((a, b) => b.price - a.price);
    }
    
    displayProducts();
}

// Gestion de la soumission du formulaire de contact
async function handleContactSubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('customerName').value;
    const whatsapp = document.getElementById('customerWhatsapp').value;
    const message = document.getElementById('customerMessage').value;
    const customRequest = document.getElementById('customRequest').value;
    
    try {
        const response = await fetch('tables/customer_requests', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                customer_name: name,
                whatsapp: whatsapp,
                message: message,
                custom_request: customRequest,
                status: 'nouvelle',
                request_date: new Date().toISOString()
            })
        });
        
        if (response.ok) {
            showSuccess('Votre demande a été envoyée avec succès ! Nous vous contacterons bientôt.');
            document.getElementById('contactForm').reset();
            
            // Optionnel : ouvrir WhatsApp aussi
            const whatsappMessage = `Nouvelle demande de ${name}:\n\n${message}` +
                                   (customRequest ? `\n\nRecherche spécifique: ${customRequest}` : '');
            
            setTimeout(() => {
                const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;
                window.open(whatsappUrl, '_blank');
            }, 1500);
        } else {
            showError('Erreur lors de l\'envoi de la demande');
        }
    } catch (error) {
        console.error('Erreur:', error);
        showError('Erreur de connexion. Veuillez réessayer.');
    }
}

// Fonction utilitaire : debounce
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

// Affichage des messages
function showSuccess(message) {
    const formMessage = document.getElementById('formMessage');
    formMessage.className = 'mt-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg';
    formMessage.innerHTML = `<i class="fas fa-check-circle mr-2"></i>${message}`;
    formMessage.classList.remove('hidden');
    
    setTimeout(() => {
        formMessage.classList.add('hidden');
    }, 5000);
}

function showError(message) {
    const formMessage = document.getElementById('formMessage');
    formMessage.className = 'mt-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg';
    formMessage.innerHTML = `<i class="fas fa-exclamation-circle mr-2"></i>${message}`;
    formMessage.classList.remove('hidden');
    
    setTimeout(() => {
        formMessage.classList.add('hidden');
    }, 5000);
}
