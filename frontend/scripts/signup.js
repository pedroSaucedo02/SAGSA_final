const API_URL = "http://localhost:8080/api";

async function signup(event) {
    event.preventDefault();
    const email = document.getElementById("email").value.trim();
    const senha = document.getElementById("senha").value.trim();

    try {
        const response = await fetch(`${API_URL}/usuarios`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify({
                email: email,
                senha: senha,
                perfilId: 1, // ID do perfil padrão (ex: Instrutor / Usuário)
                ativo: true
            })
        });

        if (response.ok || response.status === 201) {
            alert("Conta criada com sucesso! Faça login para continuar.");
            window.location.href = "login.html";
        } else {
            const err = await response.json().catch(() => null);
            alert(err?.message || "Erro ao criar conta. Verifique os dados.");
        }
    } catch (error) {
        console.error("Erro ao cadastrar utilizador:", error);
        alert("Erro de conexão com o servidor.");
    }
}