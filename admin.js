// État de l'application admin
let currentUser = null;
let allProducts = [];
let allRequests = [];
let editingProductId = null;

// Définir l'URL de base de l'API
const API_BASE_URL = 'http://localhost:3000/'; // <-- adapte selon ton backend

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    initLoginForm();
});

// Vérification de l'authentification
function checkAuth() {
    const sessionUser = sessionStorage.getItem('adminUser');
    if (sessionUser) {
        currentUser = JSON.parse(sessionUser);
        showDashboard();
    }
}

// Initialisation du formulaire de connexion
function initLoginForm() {
    const loginForm = document.getElementById('loginForm');
    loginForm.addEventListener('submit', handleLogin);
}

// Gestion de la connexion (version locale, sans base de données)
async function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    // Utilisateur admin codé en dur
    const localAdmin = { username: 'admin', password: 'admin123' };
    if (username === localAdmin.username && password === localAdmin.password) {
        currentUser = localAdmin;
        sessionStorage.setItem('adminUser', JSON.stringify(localAdmin));
        showDashboard();
    } else {
        showLoginError('Nom d\'utilisateur ou mot de passe incorrect');
    }
}

// Affichage du dashboard
function showDashboard() {
    document.getElementById('loginPage').classList.add('hidden');
    document.getElementById('adminDashboard').classList.remove('hidden');
    document.getElementById('adminUsername').textContent = currentUser.username;
    
    showTab('products');
    loadProducts();
    loadRequests();
}

// Déconnexion
function logout() {
    sessionStorage.removeItem('adminUser');
    currentUser = null;
    location.reload();
}

// Affichage des onglets
function showTab(tabName) {
    // Masquer tous les contenus
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.add('hidden');
    });
    
    // Réinitialiser les boutons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('bg-gray-700');
    });
    
    // Afficher le contenu sélectionné
    document.getElementById(`content${tabName.charAt(0).toUpperCase() + tabName.slice(1)}`).classList.remove('hidden');
    document.getElementById(`tab${tabName.charAt(0).toUpperCase() + tabName.slice(1)}`).classList.add('bg-gray-700');
}

// Utilitaire pour sauvegarder et charger les produits depuis localStorage
function saveProductsToLocalStorage() {
    localStorage.setItem('ayinde_products', JSON.stringify(allProducts));
}
function loadProductsFromLocalStorage() {
    const products = localStorage.getItem('ayinde_products');
    allProducts = products ? JSON.parse(products) : [];
}

// Chargement des produits (remplace l'ancien fetch)
function loadProducts() {
    loadProductsFromLocalStorage();
    document.getElementById('totalProducts').textContent = allProducts.length;
    displayProductsTable();
}

// Affichage du tableau des produits
function displayProductsTable() {
    const container = document.getElementById('productsTable');
    
    if (allProducts.length === 0) {
        container.innerHTML = '<p class="text-gray-500 text-center py-8">Aucun produit pour le moment</p>';
        return;
    }
    
    const table = `
        <table class="w-full">
            <thead class="bg-gray-100">
                <tr>
                    <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700">Image</th>
                    <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700">Nom</th>
                    <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700">Prix</th>
                    <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700">Catégorie</th>
                    <th class="px-4 py-3 text-center text-sm font-semibold text-gray-700">Nouveauté</th>
                    <th class="px-4 py-3 text-center text-sm font-semibold text-gray-700">Actions</th>
                </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
                ${allProducts.map(product => `
                    <tr class="hover:bg-gray-50">
                        <td class="px-4 py-3">
                            <img src="${product.image_url}" alt="${product.name}" 
                                 class="w-16 h-16 object-cover rounded"
                                 onerror="this.src='https://via.placeholder.com/64'">
                        </td>
                        <td class="px-4 py-3">
                            <div class="font-semibold text-gray-800">${product.name || 'Sans nom'}</div>
                            ${product.description ? `<div class="text-sm text-gray-500">${product.description.substring(0, 50)}...</div>` : ''}
                        </td>
                        <td class="px-4 py-3 font-semibold text-blue-600">
                            ${formatPrice(product.price)}
                        </td>
                        <td class="px-4 py-3">
                            <span class="inline-block bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded">
                                ${product.category}
                            </span>
                        </td>
                        <td class="px-4 py-3 text-center">
                            ${product.is_featured ? '<i class="fas fa-star text-yellow-500"></i>' : '-'}
                        </td>
                        <td class="px-4 py-3">
                            <div class="flex justify-center gap-2">
                                <button onclick="editProduct('${product.id}')" 
                                        class="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 transition text-sm">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button onclick="deleteProduct('${product.id}')" 
                                        class="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 transition text-sm">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    
    container.innerHTML = table;
}

// Gestion de l'import d'image et prévisualisation
const imageFileInput = document.getElementById('productImageFile');
const imagePreview = document.getElementById('productImagePreview');
let importedImageBase64 = '';
if (imageFileInput) {
    imageFileInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(evt) {
                importedImageBase64 = evt.target.result;
                imagePreview.src = importedImageBase64;
                imagePreview.classList.remove('hidden');
            };
            reader.readAsDataURL(file);
        } else {
            importedImageBase64 = '';
            imagePreview.src = '';
            imagePreview.classList.add('hidden');
        }
    });
}

// Initialisation du formulaire produit
document.getElementById('productForm')?.addEventListener('submit', handleProductSubmit);

// Soumission du formulaire produit (version image importée)
function handleProductSubmit(e) {
    e.preventDefault();
    const productData = {
        id: editingProductId || Date.now().toString(),
        name: document.getElementById('productName').value || 'Produit sans nom',
        price: parseFloat(document.getElementById('productPrice').value),
        image_url: importedImageBase64, // base64
        category: document.getElementById('productCategory').value,
        description: document.getElementById('productDescription').value,
        is_featured: document.getElementById('productFeatured').checked
    };
    if (editingProductId) {
        const idx = allProducts.findIndex(p => p.id === editingProductId);
        if (idx !== -1) allProducts[idx] = productData;
    } else {
        allProducts.push(productData);
    }
    saveProductsToLocalStorage();
    showProductFormSuccess(editingProductId ? 'Produit modifié avec succès !' : 'Produit ajouté avec succès !');
    document.getElementById('productForm').reset();
    importedImageBase64 = '';
    imagePreview.src = '';
    imagePreview.classList.add('hidden');
    cancelEdit();
    loadProducts();
    setTimeout(() => {
        showTab('products');
    }, 1500);
}

// Modifier un produit (prévisualisation image)
function editProduct(productId) {
    const product = allProducts.find(p => p.id === productId);
    if (!product) return;
    
    editingProductId = productId;
    
    document.getElementById('productId').value = product.id;
    document.getElementById('productName').value = product.name || '';
    document.getElementById('productPrice').value = product.price;
    document.getElementById('productCategory').value = product.category;
    document.getElementById('productDescription').value = product.description || '';
    document.getElementById('productFeatured').checked = product.is_featured;
    importedImageBase64 = product.image_url || '';
    if (importedImageBase64) {
        imagePreview.src = importedImageBase64;
        imagePreview.classList.remove('hidden');
    } else {
        imagePreview.src = '';
        imagePreview.classList.add('hidden');
    }
    
    document.getElementById('formTitle').textContent = 'Modifier le produit';
    document.getElementById('submitBtnText').textContent = 'Enregistrer les modifications';
    document.getElementById('cancelBtn').classList.remove('hidden');
    
    showTab('addProduct');
    window.scrollTo(0, 0);
}

// Annuler l'édition (reset image)
function cancelEdit() {
    editingProductId = null;
    document.getElementById('productForm').reset();
    importedImageBase64 = '';
    imagePreview.src = '';
    imagePreview.classList.add('hidden');
    document.getElementById('formTitle').textContent = 'Ajouter un nouveau produit';
    document.getElementById('submitBtnText').textContent = 'Ajouter le produit';
    document.getElementById('cancelBtn').classList.add('hidden');
}

// Supprimer un produit (remplace l'ancien async)
function deleteProduct(productId) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) return;
    allProducts = allProducts.filter(p => p.id !== productId);
    saveProductsToLocalStorage();
    loadProducts();
    alert('Produit supprimé avec succès !');
}

// Chargement des demandes clients
async function loadRequests() {
    try {
        const response = await fetch(API_BASE_URL + 'tables/customer_requests?limit=100&sort=-created_at');
        const data = await response.json();
        allRequests = data.data || [];
        
        const newRequests = allRequests.filter(r => r.status === 'nouvelle').length;
        const badge = document.getElementById('requestsBadge');
        
        if (newRequests > 0) {
            badge.textContent = newRequests;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
        
        displayRequests();
    } catch (error) {
        console.error('Erreur de chargement des demandes:', error);
    }
}

// Affichage des demandes
function displayRequests() {
    const container = document.getElementById('requestsList');
    
    if (allRequests.length === 0) {
        container.innerHTML = '<p class="text-gray-500 text-center py-8">Aucune demande pour le moment</p>';
        return;
    }
    
    container.innerHTML = allRequests.map(request => {
        const statusColors = {
            'nouvelle': 'bg-red-100 text-red-800',
            'en_cours': 'bg-yellow-100 text-yellow-800',
            'traitée': 'bg-green-100 text-green-800'
        };
        
        const statusLabels = {
            'nouvelle': 'Nouvelle',
            'en_cours': 'En cours',
            'traitée': 'Traitée'
        };
        
        return `
            <div class="bg-gray-50 rounded-lg p-6 mb-4 border border-gray-200">
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <h4 class="font-bold text-lg text-gray-800">
                            <i class="fas fa-user mr-2"></i>${request.customer_name}
                        </h4>
                        <p class="text-gray-600">
                            <i class="fab fa-whatsapp mr-2"></i>${request.whatsapp}
                        </p>
                        <p class="text-sm text-gray-500">
                            <i class="far fa-clock mr-2"></i>${new Date(request.request_date).toLocaleDateString('fr-FR', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                            })}
                        </p>
                    </div>
                    <span class="px-3 py-1 rounded-full text-sm font-semibold ${statusColors[request.status]}">
                        ${statusLabels[request.status]}
                    </span>
                </div>
                
                <div class="mb-3">
                    <strong class="text-gray-700">Message :</strong>
                    <p class="text-gray-600 mt-1">${request.message}</p>
                </div>
                
                ${request.custom_request ? `
                    <div class="mb-4 bg-yellow-50 border border-yellow-200 rounded p-3">
                        <strong class="text-gray-700"><i class="fas fa-search mr-2"></i>Recherche spécifique :</strong>
                        <p class="text-gray-600 mt-1">${request.custom_request}</p>
                    </div>
                ` : ''}
                
                <div class="flex gap-2">
                    <button onclick="updateRequestStatus('${request.id}', 'en_cours')" 
                            class="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600 transition text-sm">
                        <i class="fas fa-hourglass-half mr-1"></i>En cours
                    </button>
                    <button onclick="updateRequestStatus('${request.id}', 'traitée')" 
                            class="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition text-sm">
                        <i class="fas fa-check mr-1"></i>Marquer comme traitée
                    </button>
                    <button onclick="contactCustomer('${request.whatsapp}', '${request.customer_name}')" 
                            class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition text-sm">
                        <i class="fab fa-whatsapp mr-1"></i>Contacter
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// Mise à jour du statut d'une demande
async function updateRequestStatus(requestId, newStatus) {
    try {
        const response = await fetch(API_BASE_URL + `tables/customer_requests/${requestId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus })
        });
        
        if (response.ok) {
            await loadRequests();
        }
    } catch (error) {
        console.error('Erreur:', error);
    }
}

// Contacter un client via WhatsApp
function contactCustomer(phone, name) {
    const message = `Bonjour ${name}, merci pour votre demande sur Ayindé Shop Express ! Comment puis-je vous aider ?`;
    const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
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

// Messages du formulaire de connexion
function showLoginError(message) {
    const messageDiv = document.getElementById('loginMessage');
    messageDiv.className = 'mt-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg';
    messageDiv.innerHTML = `<i class="fas fa-exclamation-circle mr-2"></i>${message}`;
    messageDiv.classList.remove('hidden');
}

// Messages du formulaire produit
function showProductFormSuccess(message) {
    const messageDiv = document.getElementById('productFormMessage');
    messageDiv.className = 'mt-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg';
    messageDiv.innerHTML = `<i class="fas fa-check-circle mr-2"></i>${message}`;
    messageDiv.classList.remove('hidden');
    
    setTimeout(() => {
        messageDiv.classList.add('hidden');
    }, 3000);
}

function showProductFormError(message) {
    const messageDiv = document.getElementById('productFormMessage');
    messageDiv.className = 'mt-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg';
    messageDiv.innerHTML = `<i class="fas fa-exclamation-circle mr-2"></i>${message}`;
    messageDiv.classList.remove('hidden');
}
