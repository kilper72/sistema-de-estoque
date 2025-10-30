const API_URL = 'http://127.0.0.1:5000/produtos';

const form = document.getElementById('product-form');
const productIdInput = document.getElementById('product-id');
const nomeInput = document.getElementById('nome');
const quantidadeInput = document.getElementById('quantidade');
const tableBody = document.querySelector('#product-table tbody');
const submitButton = document.getElementById('submit-button');
const formTitle = document.getElementById('form-title');
const cancelButton = document.getElementById('cancel-edit');


async function fetchProducts() {
    try {
        const response = await fetch(API_URL); 
        if (!response.ok) {
            throw new Error(`Erro HTTP! Status: ${response.status}`);
        }
        const products = await response.json();
        renderTable(products);
    } catch (error) {
        console.error('Erro ao buscar produtos:', error);
        alert('Não foi possível carregar o estoque. Verifique se o servidor Flask está rodando.');
    }
}

async function addProduct(productData) {
    try {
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

        await fetchProducts(); 
        alert('Produto adicionado com sucesso!');
    } catch (error) {
        console.error('Erro ao adicionar produto:', error);
        alert(error.message);
    }
}

async function updateProduct(id, productData) {
    try {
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

        await fetchProducts(); 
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

        await fetchProducts(); 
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
        row.insertCell(2).textContent = product.quantidade;

        const actionCell = row.insertCell(3);
        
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
    quantidadeInput.value = product.quantidade;
    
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
    const quantidade = parseInt(quantidadeInput.value);

    if (!nome || isNaN(quantidade)) {
        alert('Por favor, preencha o nome e uma quantidade válida.');
        return;
    }

    const productData = { nome, quantidade };

    if (id) {
        updateProduct(id, productData);
    } else {
        addProduct(productData);
        form.reset(); 
    }
});

cancelButton.addEventListener('click', resetForm);

document.addEventListener('DOMContentLoaded', fetchProducts);