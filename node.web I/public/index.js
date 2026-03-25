/* =====================================================
   PEOPLE MANAGER - JavaScript Principal
   ===================================================== */

// ---- Estado Global ----
let idParaExcluir = null;
let dadosCache = [];

// ---- Avatar Colors (rotativo) ----
const avatarClasses = ['av-0', 'av-1', 'av-2', 'av-3', 'av-4', 'av-5', 'av-6', 'av-7'];

function getAvatarClass(id) {
    return avatarClasses[id % avatarClasses.length];
}

function getInitials(nome) {
    if (!nome) return '?';
    const parts = nome.trim().split(/\s+/);
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// ---- Inicialização ----
document.addEventListener('DOMContentLoaded', () => {
    listar();

    // Fecha modais ao clicar fora
    document.getElementById('modalPessoa').addEventListener('click', function (e) {
        if (e.target === this) fecharModalPessoa();
    });
    document.getElementById('modalExcluir').addEventListener('click', function (e) {
        if (e.target === this) fecharModalExcluir();
    });

    // ESC fecha modais
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
            fecharModalPessoa();
            fecharModalExcluir();
        }
    });
});

// ====================================================
// TOAST
// ====================================================
const toastIcons = {
    success: 'bi-check-circle-fill',
    error: 'bi-x-circle-fill',
    info: 'bi-info-circle-fill',
};
const toastTitles = {
    success: 'Sucesso',
    error: 'Erro',
    info: 'Informação',
};

function mostrarToast(mensagem, tipo = 'success') {
    const stack = document.getElementById('toastStack');
    const id = 'toast_' + Date.now();

    const el = document.createElement('div');
    el.className = `toast-pro ${tipo}`;
    el.id = id;
    el.innerHTML = `
    <div class="toast-icon"><i class="bi ${toastIcons[tipo] || 'bi-info-circle-fill'}"></i></div>
    <div class="toast-msg">
      <div class="toast-title">${toastTitles[tipo] || 'Aviso'}</div>
      ${mensagem}
    </div>
    <button class="toast-close" onclick="removerToast('${id}')"><i class="bi bi-x"></i></button>
  `;

    stack.appendChild(el);
    setTimeout(() => removerToast(id), 4000);
}

function removerToast(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('out');
    setTimeout(() => el.remove(), 300);
}

// ====================================================
// MODAIS
// ====================================================
function abrirModalNovo() {
    document.getElementById('txtid').value = '';
    document.getElementById('txtnome').value = '';
    document.getElementById('txttelefone').value = '';
    document.getElementById('txtemail').value = '';
    document.getElementById('modalTitulo').textContent = 'Nova Pessoa';
    document.getElementById('modalSubtitulo').textContent = 'Preencha os dados do novo contato';
    document.getElementById('modalIcone').innerHTML = '<i class="bi bi-person-plus-fill"></i>';
    document.getElementById('modalIcone').className = 'modal-head-icon blue';
    document.getElementById('modalPessoa').classList.add('show');
    setTimeout(() => document.getElementById('txtnome').focus(), 100);
}

function fecharModalPessoa() {
    document.getElementById('modalPessoa').classList.remove('show');
}

function abrirModalEditar() {
    document.getElementById('modalTitulo').textContent = 'Editar Pessoa';
    document.getElementById('modalSubtitulo').textContent = 'Atualize os dados do contato';
    document.getElementById('modalIcone').innerHTML = '<i class="bi bi-pencil-square"></i>';
    document.getElementById('modalIcone').className = 'modal-head-icon blue';
    document.getElementById('modalPessoa').classList.add('show');
    setTimeout(() => document.getElementById('txtnome').focus(), 100);
}

function fecharModalExcluir() {
    document.getElementById('modalExcluir').classList.remove('show');
    idParaExcluir = null;
}

// ====================================================
// VALIDAÇÃO
// ====================================================
function validarFormulario() {
    const nome = document.getElementById('txtnome').value.trim();
    const telefone = document.getElementById('txttelefone').value.trim();
    const email = document.getElementById('txtemail').value.trim();

    if (!nome) { mostrarToast('Por favor, preencha o nome!', 'error'); document.getElementById('txtnome').focus(); return false; }
    if (!telefone) { mostrarToast('Por favor, preencha o telefone!', 'error'); document.getElementById('txttelefone').focus(); return false; }
    if (!email) { mostrarToast('Por favor, preencha o e-mail!', 'error'); document.getElementById('txtemail').focus(); return false; }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        mostrarToast('Por favor, insira um e-mail válido!', 'error');
        document.getElementById('txtemail').focus();
        return false;
    }
    return true;
}

// ====================================================
// LISTAR
// ====================================================
async function listar() {
    renderLoading();

    try {
        const resp = await fetch('/pessoa', { method: 'GET', headers: { 'Content-Type': 'application/json' } });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);

        const dados = await resp.json();
        dadosCache = dados;

        atualizarStats(dados);
        renderTabela(dados);
        atualizarFooter(dados.length);

    } catch (err) {
        console.error('Erro ao listar:', err);
        renderErro();
        document.getElementById('statTotal').textContent = '–';
        document.getElementById('statAtivos').textContent = '–';
    }
}

// ====================================================
// RENDER HELPERS
// ====================================================
function renderLoading() {
    document.getElementById('tableArea').innerHTML = `
    <div class="loading-wrap">
      <div class="spin"></div>
      <span>Carregando registros...</span>
    </div>
  `;
    document.getElementById('tableFooter').style.display = 'none';
    document.getElementById('subtitleCount').textContent = 'Carregando registros...';
}

function renderErro() {
    document.getElementById('tableArea').innerHTML = `
    <div class="empty-state">
      <div class="empty-icon" style="background:rgba(239,68,68,0.1);color:#f87171;">
        <i class="bi bi-wifi-off"></i>
      </div>
      <h5>Não foi possível carregar os dados</h5>
      <p>Verifique a conexão e tente novamente.</p>
      <button class="btn-pro btn-outline-pro" style="margin-top:16px;" onclick="listar()">
        <i class="bi bi-arrow-clockwise"></i> Tentar novamente
      </button>
    </div>
  `;
}

function renderTabela(dados) {
    const area = document.getElementById('tableArea');

    if (!dados || dados.length === 0) {
        area.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon"><i class="bi bi-inbox"></i></div>
        <h5>Nenhuma pessoa cadastrada</h5>
        <p>Clique em "Nova Pessoa" para começar a cadastrar.</p>
      </div>
    `;
        document.getElementById('tableFooter').style.display = 'none';
        document.getElementById('subtitleCount').textContent = 'Nenhum registro encontrado';
        return;
    }

    let rows = '';
    dados.forEach(p => {
        const avClass = getAvatarClass(p.idpessoa);
        const initials = getInitials(p.nome);
        const nome = escapeHtml(p.nome || '');
        const telefone = escapeHtml(p.telefone || '');
        const email = escapeHtml(p.email || '');

        rows += `
      <tr>
        <td><span class="badge-id">#${p.idpessoa}</span></td>
        <td>
          <div class="avatar-td">
            <div class="person-avatar ${avClass}">${initials}</div>
            <div>
              <div class="person-name">${nome}</div>
            </div>
          </div>
        </td>
        <td>
          <div class="cell-contact">
            <i class="bi bi-telephone-fill" style="color:#34d399;"></i>
            ${telefone}
          </div>
        </td>
        <td>
          <div class="cell-contact">
            <i class="bi bi-envelope-fill" style="color:#67e8f9;"></i>
            ${email}
          </div>
        </td>
        <td>
          <div class="actions-cell">
            <button class="btn-icon-edit" onclick="editar(${p.idpessoa})" title="Editar">
              <i class="bi bi-pencil-fill"></i>
            </button>
            <button class="btn-icon-del" onclick="prepararExclusao(${p.idpessoa}, '${nome}')" title="Excluir">
              <i class="bi bi-trash3-fill"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
    });

    area.innerHTML = `
    <div class="table-wrapper">
      <table id="mainTable">
        <thead>
          <tr>
            <th width="80">ID</th>
            <th>Nome</th>
            <th>Telefone</th>
            <th>E-mail</th>
            <th width="110" style="text-align:center;">Ações</th>
          </tr>
        </thead>
        <tbody id="tableBody">
          ${rows}
        </tbody>
      </table>
    </div>
  `;

    document.getElementById('tableFooter').style.display = 'flex';
}

function atualizarStats(dados) {
    const total = dados.length;
    document.getElementById('statTotal').textContent = total;
    document.getElementById('statAtivos').textContent = total;
}

function atualizarFooter(count) {
    document.getElementById('footerCount').textContent = count;
    const now = new Date();
    document.getElementById('lastUpdate').textContent =
        now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    document.getElementById('subtitleCount').textContent =
        count === 1 ? '1 pessoa cadastrada' : `${count} pessoas cadastradas`;
}

// ====================================================
// BUSCA LOCAL
// ====================================================
function filtrarTabela(termo) {
    if (!termo.trim()) {
        renderTabela(dadosCache);
        atualizarFooter(dadosCache.length);
        return;
    }
    const t = termo.toLowerCase();
    const filtrado = dadosCache.filter(p =>
        (p.nome || '').toLowerCase().includes(t) ||
        (p.email || '').toLowerCase().includes(t) ||
        (p.telefone || '').includes(t)
    );
    renderTabela(filtrado);
    atualizarFooter(filtrado.length);
}

// ====================================================
// SALVAR (inserir ou alterar)
// ====================================================
function salvar() {
    if (!validarFormulario()) return;
    const id = document.getElementById('txtid').value;
    if (id) { alterar(id); } else { inserir(); }
}

// ====================================================
// EDITAR
// ====================================================
async function editar(id) {
    try {
        const resp = await fetch(`/pessoa/${id}`, { method: 'GET', headers: { 'Content-Type': 'application/json' } });
        if (!resp.ok) {
            if (resp.status === 404) mostrarToast('Pessoa não encontrada!', 'error');
            else throw new Error(`HTTP ${resp.status}`);
            return;
        }

        const p = await resp.json();
        document.getElementById('txtid').value = p.idpessoa;
        document.getElementById('txtnome').value = p.nome;
        document.getElementById('txttelefone').value = p.telefone;
        document.getElementById('txtemail').value = p.email;

        abrirModalEditar();

    } catch (err) {
        console.error('Erro ao editar:', err);
        mostrarToast('Erro ao carregar dados da pessoa!', 'error');
    }
}

// ====================================================
// INSERIR
// ====================================================
async function inserir() {
    const dados = {
        nome: document.getElementById('txtnome').value.trim(),
        telefone: document.getElementById('txttelefone').value.trim(),
        email: document.getElementById('txtemail').value.trim()
    };

    try {
        const resp = await fetch('/pessoa', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados) });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);

        fecharModalPessoa();
        mostrarToast(`Pessoa <strong>${escapeHtml(dados.nome)}</strong> cadastrada com sucesso!`, 'success');
        listar();

    } catch (err) {
        console.error('Erro ao inserir:', err);
        mostrarToast('Erro ao cadastrar pessoa. Tente novamente.', 'error');
    }
}

// ====================================================
// ALTERAR
// ====================================================
async function alterar(id) {
    const dados = {
        nome: document.getElementById('txtnome').value.trim(),
        telefone: document.getElementById('txttelefone').value.trim(),
        email: document.getElementById('txtemail').value.trim()
    };

    try {
        const resp = await fetch(`/pessoa/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados) });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);

        fecharModalPessoa();
        mostrarToast(`Dados de <strong>${escapeHtml(dados.nome)}</strong> atualizados!`, 'success');
        listar();

    } catch (err) {
        console.error('Erro ao alterar:', err);
        mostrarToast('Erro ao atualizar pessoa. Tente novamente.', 'error');
    }
}

// ====================================================
// EXCLUIR
// ====================================================
function prepararExclusao(id, nome) {
    idParaExcluir = id;
    document.getElementById('nomeExcluir').textContent = nome;
    document.getElementById('modalExcluir').classList.add('show');
}

async function confirmarExclusao() {
    if (!idParaExcluir) return;

    const nomeEl = document.getElementById('nomeExcluir').textContent;

    try {
        const resp = await fetch(`/pessoa/${idParaExcluir}`, { method: 'DELETE', headers: { 'Content-Type': 'application/json' } });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);

        fecharModalExcluir();
        mostrarToast(`Pessoa <strong>${escapeHtml(nomeEl)}</strong> excluída com sucesso.`, 'info');
        listar();

    } catch (err) {
        console.error('Erro ao excluir:', err);
        mostrarToast('Erro ao excluir pessoa. Tente novamente.', 'error');
    } finally {
        idParaExcluir = null;
    }
}

// ====================================================
// UTILITÁRIOS
// ====================================================
function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}