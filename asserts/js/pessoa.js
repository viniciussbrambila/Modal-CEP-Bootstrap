console.log('funcionou')
console.error('nao funcionou!')

//let pessoa = [
    //{nome: 'Diogo Muneratto', email: 'diogo@diogo.com'},
    //{nome: 'UMFG', email: 'contato@umfg.edu.br'}
//];

let pessoa = [];
const local = localStorage.getItem('pessoa');
if(local){
    pessoa = JSON.parse(local);
}

console.log(pessoa.length)

const $ = (id) => document.getElementById(id);

const modal = new bootstrap.Modal($('exampleModal'))
const tbody = document.getElementById('tbody');

const form = {
    title: $('modalTitle'),
    index: $('indexInput'), 
    nome: $('nomeInput'),
    email: $('emailInput'),
    cep: $('cepInput'),
    logradouro: $('logradouroInput'),
    numero: $('numeroInput'),
    bairro: $('bairroInput'),
    complemento: $('complementoInput'),
    cidade: $('cidadeInput'),
    uf: $('ufInput')
}

function renderHTML(){
    tbody.innerHTML = '';
    pessoa.forEach((p, index) => {
        const tr = document.createElement('tr')
        tr.innerHTML = `
            <td>${p.nome}</td>
            <td>${p.email}</td>
            <td>
                <button class="btn btn-outline-info" data-index="${index}"><i class="bi bi-pen"></i></button>
                <button class="btn btn-outline-danger" data-index="${index}"><i class="bi bi-trash3"></i></button>
            </td>
        `; 
        tbody.appendChild(tr);
    })
}

function limpaForm(){
    form.nome.value = '';
    form.email.value = '';
}

function abrirModal(index = ''){
    limpaForm();
    form.title.textContent = index === '' ? 'Cadastra' : 'Editar';
    form.index.value = index;
    if(index !== ''){
        form.nome.value = pessoa[index].nome;
        form.email.value = pessoa[index].email;
        // $('nomeInput').value = pessoa[index].nome;
        // $('emailInput').value = pessoa[index].email;
    }

    modal.show()
}

$('btnAdicionar').addEventListener('click', () => abrirModal())

tbody.addEventListener('click', (event) => {

    const button = event.target.closest('button');
    if(!button) return;

    const index = Number(button.dataset.index);

    if(button.classList.contains('btn-outline-info')){
        abrirModal(index)
        return;
    }

    if(button.classList.contains('btn-outline-danger')){
        if(!confirm('Deseja excluir este item')) return;
        pessoa.splice(index, 1);
        localStorage.setItem('pessoa', JSON.stringify(pessoa));
        renderHTML();
    }
})


$('btSalvar').addEventListener('click', () => {
    const nome = form.nome.value.trim();
    const email = form.email.value.trim();
    if(!nome || !email){
        alert('Todos os campos são obrigatório');
        return;
    }
    const index = form.index.value;
    index === '' ? pessoa.push({nome, email}) : pessoa[index] = {nome, email};
    
    localStorage.setItem('pessoa', JSON.stringify(pessoa));
    
    renderHTML();
    modal.hide();
    limpaForm();
})


// função específica para buscar o CEP
async function buscarCep() {
    const cep = form.cep.value.replace(/\D/g, ""); 
    
    if(cep.length !== 8) return; 

    try {
        const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        const dados = await res.json();
        
        if(dados.erro) {
            alert('CEP não encontrado!');
            return;
        }
        
        form.logradouro.value = dados.logradouro;
        form.bairro.value = dados.bairro;
        form.cidade.value = dados.localidade;
        form.uf.value = dados.uf;
        form.numero.focus();
    } catch(err) {
        console.error('Error ViaCEP', err);
    }
}

form.cep.addEventListener('blur', buscarCep);
form.cep.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        event.preventDefault(); 
        buscarCep(); 
    }
});

renderHTML();