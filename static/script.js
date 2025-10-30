const API_URL = 'http://127.0.0.1:5000/produtos';
const CATEGORIAS_URL = 'http://127.0.0.1:5000/categorias';

const form = document.getElementById('product-form');
const productIdInput = document.getElementById('product-id');
const nomeInput = document.getElementById('nome');
const precoInput = document.getElementById('preco');
const descricaoInput = document.getElementById('descricao');
const imageUrlInput = document.getElementById('image_url');
const tableBody = document.querySelector('#product-table tbody');
const submitButton = document.getElementById('submit-button');
const formTitle = document.getElementById('form-title');
const cancelButton = document.getElementById('cancel-edit');
const searchInput = document.getElementById('search-input');
const categoriaInput = document.getElementById('categoria');
const filterCategoriaSelect = document.getElementById('filter-categoria');
let categorias = new Set();

// Função para atualizar filtros
function updateFilters() {
    const searchTerm = searchInput.value;
    const categoriaFiltro = filterCategoriaSelect.value;
    
    const params = new URLSearchParams();
    if (searchTerm) params.append('search', searchTerm);
    if (categoriaFiltro) params.append('categoria', categoriaFiltro);
    
    fetchProducts(params);
}

// Add event listeners for filters
let filterTimeout;
const filterInputs = [searchInput];

filterInputs.forEach(input => {
    input.addEventListener('input', () => {
        clearTimeout(filterTimeout);
        filterTimeout = setTimeout(updateFilters, 300);
    });
});

// Adiciona evento de change para o select de categoria
filterCategoriaSelect.addEventListener('change', updateFilters);

// Função para carregar as categorias
async function loadCategorias() {
    try {
        const response = await fetch(CATEGORIAS_URL);
        if (!response.ok) {
            throw new Error(`Erro HTTP! Status: ${response.status}`);
        }
        const categorias = await response.json();
        
            // Preenche os selects (limpa e adiciona opção default antes)
            const categoriaSelect = document.getElementById('categoria');
            categoriaSelect.innerHTML = '<option value="">Selecione uma categoria</option>';

            const filterSelect = document.getElementById('filter-categoria');
            filterSelect.innerHTML = '<option value="">Todas as categorias</option>';

            // Ordena as categorias para garantir ordem alfabética
            categorias.sort((a, b) => a.localeCompare(b, 'pt-BR', { sensitivity: 'base' }));

            // Adiciona as categorias em ordem alfabética em ambos os selects
            categorias.forEach(categoria => {
            // Para o select do formulário
            const option1 = document.createElement('option');
            option1.value = categoria;
            option1.textContent = categoria;
            categoriaSelect.appendChild(option1);
            
            // Para o select de filtro
            const option2 = document.createElement('option');
            option2.value = categoria;
            option2.textContent = categoria;
            filterSelect.appendChild(option2);
        });
    } catch (error) {
        console.error('Erro ao carregar categorias:', error);
    }
}

// Carrega as categorias quando a página é carregada
document.addEventListener('DOMContentLoaded', loadCategorias);


function getFilterParams() {
    const params = new URLSearchParams();
    const searchTerm = searchInput.value;
    const categoriaFiltro = filterCategoriaSelect.value;
    if (searchTerm) params.append('search', searchTerm);
    if (categoriaFiltro) params.append('categoria', categoriaFiltro);
    return params;
}

async function fetchProducts(params = new URLSearchParams()) {
    try {
        const url = `${API_URL}?${params.toString()}`;
        const response = await fetch(url); 
        if (!response.ok) {
            throw new Error(`Erro HTTP! Status: ${response.status}`);
        }
        const products = await response.json();
    renderTable(products);
        
        // Update categorias Set with new categories
        products.forEach(product => {
            if (product.categoria) {
                categorias.add(product.categoria);
            }
        });
    } catch (error) {
        console.error('Erro ao buscar produtos:', error);
        alert('Não foi possível carregar o estoque. Verifique se o servidor Flask está rodando.');
    }
}

async function addProduct(productData) {
    try {
        // Add categoria to the product data
        productData.categoria = categoriaInput.value;
        
        const response = await fetch(API_URL, {
            method: 'POST', 
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(productData),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Erro ao adicionar produto');
        }
        // Atualiza a lista usando os filtros atuais
        await fetchProducts(getFilterParams()); 
        alert('Produto adicionado com sucesso!');
    } catch (error) {
        console.error('Erro ao adicionar produto:', error);
        alert(error.message);
    }
}

async function updateProduct(id, productData) {
    try {
        // Add categoria to the product data
        productData.categoria = categoriaInput.value;
        
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT', 
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(productData),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Erro ao atualizar produto');
        }
        // Atualiza a lista usando os filtros atuais
        await fetchProducts(getFilterParams()); 
        resetForm();
        alert(`Produto ${id} atualizado com sucesso!`);
    } catch (error) {
        console.error('Erro ao atualizar produto:', error);
        alert(error.message);
    }
}

async function deleteProduct(id) {
    if (!confirm(`Tem certeza que deseja excluir o produto ID ${id}?`)) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE', 
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Erro ao excluir produto');
        }
        // Atualiza a lista usando os filtros atuais
        await fetchProducts(getFilterParams()); 
        alert(`Produto ${id} excluído com sucesso!`);
    } catch (error) {
        console.error('Erro ao excluir produto:', error);
        alert(error.message);
    }
}



function renderTable(products) {
    tableBody.innerHTML = ''; 
    products.forEach(product => {
        const row = tableBody.insertRow();
        row.insertCell(0).textContent = product.id;
    row.insertCell(1).textContent = product.nome;

    // Categoria
    row.insertCell(2).textContent = product.categoria || '';

    const imgCell = row.insertCell(3);
        const img = document.createElement('img');
        img.src = product.image_url || '';
        img.alt = product.nome || 'Imagem';
        img.style.width = '80px';
        img.style.height = 'auto';
        img.style.objectFit = 'cover';
        img.onerror = () => { img.src = 'https://via.placeholder.com/80?text=Sem+Imagem'; };
        imgCell.appendChild(img);

    row.insertCell(4).textContent = product.preco;

    const actionCell = row.insertCell(5);
        
        const editButton = document.createElement('button');
        editButton.textContent = 'Editar';
        editButton.className = 'edit-btn';
        editButton.onclick = () => fillFormForEdit(product); 

        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Excluir';
        deleteButton.className = 'delete-btn';
        deleteButton.onclick = () => deleteProduct(product.id);
        
        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);
    });
}

function fillFormForEdit(product) {
    productIdInput.value = product.id;
    nomeInput.value = product.nome;
    precoInput.value = product.preco;
    descricaoInput.value = product.descricao || '';
    imageUrlInput.value = product.image_url || '';
    // Preenche a categoria no select de formulário
    if (product.categoria) {
        categoriaInput.value = product.categoria;
    } else {
        categoriaInput.value = '';
    }
    
    formTitle.textContent = `Editar Produto ID: ${product.id}`;
    submitButton.textContent = 'Salvar Edição';
    cancelButton.style.display = 'inline-block';
}

function resetForm() {
    form.reset();
    productIdInput.value = '';
    formTitle.textContent = 'Adicionar Novo Produto';
    submitButton.textContent = 'Adicionar Produto';
    cancelButton.style.display = 'none';
}


form.addEventListener('submit', function(event) {
    event.preventDefault(); 

    const id = productIdInput.value;
    const nome = nomeInput.value.trim();
    const preco = parseFloat(precoInput.value);
    const descricao = descricaoInput.value.trim();
    const image_url = imageUrlInput.value.trim();

    if (!nome || isNaN(preco)) {
        alert('Por favor, preencha o nome e um preço válido.');
        return;
    }

    const productData = { nome, preco, descricao, image_url };

    if (id) {
        updateProduct(id, productData);
    } else {
        addProduct(productData);
        form.reset(); 
    }
});

cancelButton.addEventListener('click', resetForm);

// Ao carregar a página, carregamos categorias e produtos (com filtros vazios)
document.addEventListener('DOMContentLoaded', () => {
    loadCategorias();
    fetchProducts(getFilterParams());
});
