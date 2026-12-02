const API_URL = "http://localhost:8080/api";
let activeTab = "cursos";

document.addEventListener("DOMContentLoaded", () => {
    checkAuthentication();
    displayUserInfo();
    loadActiveTabContent();
});

function getAuthToken() {
    const token = localStorage.getItem("Authorization");
    if (!token) {
        alert("Sessão não encontrada. Efetue o login novamente.");
        logout();
        return null;
    }
    return token;
}

function checkAuthentication() {
    if (!localStorage.getItem("Authorization")) {
        window.location.href = "login.html";
    }
}

function displayUserInfo() {
    const email = localStorage.getItem("user_email");
    const perfil = localStorage.getItem("user_perfil");
    const userInfo = document.getElementById("user-info");
    if (userInfo && email) {
        userInfo.innerHTML = `<i class="bi bi-person-circle me-1"></i> ${email} <span class="badge bg-secondary ms-1">${perfil || "USER"}</span>`;
    }
}

function switchTab(tabName) {
    activeTab = tabName;
    loadActiveTabContent();
}

function loadActiveTabContent() {
    if (activeTab === "cursos") loadCursos();
    else if (activeTab === "planos") loadPlanos();
    else if (activeTab === "sapz") loadSapz();
}

async function loadCursos() {
    const token = getAuthToken();
    if (!token) return;

    showLoading(true);
    try {
        const response = await fetch(`${API_URL}/cursos`, {
            method: "GET",
            headers: {
                "Authorization": token,
                "Content-Type": "application/json"
            }
        });

        if (response.ok) {
            const cursos = await response.json();
            renderCursos(cursos);
        } else if (response.status === 401 || response.status === 403) {
            alert("Sessão expirada. Faça login novamente.");
            logout();
        }
    } catch (error) {
        console.error("Erro ao carregar cursos:", error);
    } finally {
        showLoading(false);
    }
}

function renderCursos(cursos) {
    const tbody = document.getElementById("cursos-table-body");
    tbody.innerHTML = "";

    if (!Array.isArray(cursos) || cursos.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-4">Nenhum curso cadastrado.</td></tr>`;
        return;
    }

    cursos.forEach(c => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td class="fw-bold text-secondary">#${c.id}</td>
            <td class="fw-semibold text-dark">${c.nome}</td>
            <td><span class="badge bg-info text-dark">${c.tipoCurso}</span></td>
            <td><span class="badge ${c.ativo ? 'bg-success' : 'bg-danger'}">${c.ativo ? 'Ativo' : 'Inativo'}</span></td>
            <td class="text-end">
                <button class="btn btn-sm btn-outline-danger" onclick="deleteCurso(${c.id})">
                    <i class="bi bi-trash"></i> Excluir
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function openCreateCursoModal() {
    document.getElementById("curso-id").value = "";
    document.getElementById("curso-nome").value = "";
    document.getElementById("curso-tipo").value = "TECNICO";
    document.getElementById("cursoModalTitle").textContent = "Novo Curso";
    
    const modal = new bootstrap.Modal(document.getElementById("cursoModal"));
    modal.show();
}

async function saveCurso(event) {
    event.preventDefault();
    const token = getAuthToken();
    if (!token) return;

    const nome = document.getElementById("curso-nome").value.trim();
    const tipoCurso = document.getElementById("curso-tipo").value;

    try {
        const response = await fetch(`${API_URL}/cursos`, {
            method: "POST",
            headers: {
                "Authorization": token,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ nome, tipoCurso, ativo: true })
        });

        if (response.ok || response.status === 201) {
            const modalEl = document.getElementById("cursoModal");
            const modal = bootstrap.Modal.getInstance(modalEl);
            if (modal) modal.hide();
            loadCursos();
        } else {
            alert("Erro ao salvar curso.");
        }
    } catch (error) {
        console.error("Erro ao salvar curso:", error);
    }
}

async function deleteCurso(id) {
    if (!confirm("Tem certeza de que deseja excluir este curso?")) return;
    const token = getAuthToken();
    if (!token) return;

    try {
        const response = await fetch(`${API_URL}/cursos/${id}`, {
            method: "DELETE",
            headers: { "Authorization": token }
        });

        if (response.ok || response.status === 204) {
            loadCursos();
        } else {
            alert("Não foi possível excluir o curso selecionado.");
        }
    } catch (error) {
        console.error("Erro ao excluir curso:", error);
    }
}

async function loadPlanos() {
    const token = getAuthToken();
    if (!token) return;

    showLoading(true);
    try {
        const response = await fetch(`${API_URL}/planos-curso`, {
            headers: { "Authorization": token }
        });

        if (response.ok) {
            const planos = await response.json();
            renderPlanos(planos);
        }
    } catch (error) {
        console.error("Erro ao carregar planos de curso:", error);
    } finally {
        showLoading(false);
    }
}

function renderPlanos(planos) {
    const tbody = document.getElementById("planos-table-body");
    tbody.innerHTML = "";

    if (!Array.isArray(planos) || planos.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-4">Nenhum plano de curso cadastrado.</td></tr>`;
        return;
    }

    planos.forEach(p => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>#${p.id}</td>
            <td class="fw-bold">${p.codigoPlano || '-'}</td>
            <td>v${p.versao || '1.0'}</td>
            <td>${p.cargaHorariaTotal || 0}h</td>
            <td>${p.cursoNome || 'Não vinculado'}</td>
            <td class="text-end">
                <span class="badge bg-secondary">Detalhes</span>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

async function loadSapz() {
    const token = getAuthToken();
    if (!token) return;

    showLoading(true);
    try {
        const response = await fetch(`${API_URL}/situacoes-aprendizagem`, {
            headers: { "Authorization": token }
        });

        if (response.ok) {
            const sapzs = await response.json();
            renderSapz(sapzs);
        }
    } catch (error) {
        console.error("Erro ao carregar SAPZ:", error);
    } finally {
        showLoading(false);
    }
}

function renderSapz(sapzs) {
    const container = document.getElementById("sapz-cards-container");
    container.innerHTML = "";

    if (!Array.isArray(sapzs) || sapzs.length === 0) {
        container.innerHTML = `<div class="col-12 text-center text-muted py-4">Nenhuma Situação de Aprendizagem cadastrada.</div>`;
        return;
    }

    sapzs.forEach(s => {
        const col = document.createElement("div");
        col.className = "col-md-6";
        col.innerHTML = `
            <div class="card h-100 shadow-sm border-0 bg-white">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <span class="badge bg-primary">SAPZ #${s.id}</span>
                        <small class="text-muted">${s.tipoEstrategia || 'Estratégia'}</small>
                    </div>
                    <h5 class="card-title fw-bold text-dark mb-2">${s.titulo}</h5>
                    <p class="card-text text-muted small">${s.contextualizacao || 'Sem contextualização descrita.'}</p>
                </div>
                <div class="card-footer bg-transparent border-top-0 d-flex justify-content-between align-items-center">
                    <small class="text-secondary"><i class="bi bi-clock me-1"></i>${s.cargaHorariaSa || 0}h</small>
                    <span class="badge ${s.compartilhada ? 'bg-success' : 'bg-secondary'}">${s.compartilhada ? 'Compartilhada' : 'Privada'}</span>
                </div>
            </div>
        `;
        container.appendChild(col);
    });
}

function showLoading(show) {
    const loading = document.getElementById("loading");
    if (loading) loading.style.display = show ? "block" : "none";
}

function logout() {
    localStorage.removeItem("Authorization");
    localStorage.removeItem("user_email");
    localStorage.removeItem("user_perfil");
    window.location.href = "login.html";
}
