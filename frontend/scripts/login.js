const API_URL = "http://localhost:8080/api";

async function login(event) {
    event.preventDefault();
    const emailInput = document.getElementById("email");
    const senhaInput = document.getElementById("senha");

    if (!emailInput.value || !senhaInput.value) {
        alert("Por favor, preencha o e-mail e a senha.");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify({
                email: emailInput.value,
                senha: senhaInput.value
            })
        });

        if (response.ok) {
            const data = await response.json();
            localStorage.setItem("Authorization", `${data.tipo} ${data.token}`);
            localStorage.setItem("user_email", data.email);
            localStorage.setItem("user_perfil", data.perfil);

            alert("Login realizado com sucesso!");
            window.location.href = "index.html";
        } else {
            const errorData = await response.json().catch(() => null);
            const msg = errorData?.message || "E-mail ou senha inválidos!";
            alert(msg);
        }
    } catch (error) {
        console.error("Erro na requisição de login:", error);
        alert("Erro ao conectar com o servidor SAGSA.");
    }
}
