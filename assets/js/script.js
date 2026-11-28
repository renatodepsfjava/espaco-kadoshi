document.addEventListener('DOMContentLoaded', function () {
    // ===================================================
    // 🔥 MENU MOBILE
    // ===================================================
    const menuToggle = document.getElementById('menuToggle');
    const menu = document.getElementById('mainMenu');

    if (menuToggle && menu) {
        menuToggle.addEventListener('click', function () {
            menu.classList.toggle('active');
            menuToggle.classList.toggle('open');
        });

        // Fecha o menu ao clicar em um link
        menu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => menu.classList.remove('active'));
        });
    }

    // ===================================================
    // ✨ FADE-IN NAS SEÇÕES
    // ===================================================
    document.querySelectorAll('section, .footer, .header').forEach(el => {
        el.classList.add('fade-prepare');
    });

    const fadeSections = document.querySelectorAll('.fade-prepare');
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add('fade-in');
        });
    }, {threshold: 0.18});
    fadeSections.forEach(section => observer.observe(section));

    // ===================================================
    // 🔗 ROLAGEM SUAVE PARA ÂNCORAS
    // ===================================================
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', function (e) {
            const id = this.getAttribute('href');

            // Verifica se o ID existe e não é apenas "#"
            if (!id || id === "#" || id.length === 1 || !document.querySelector(id)) {
                return;
            }

            const target = document.querySelector(id);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({behavior: 'smooth', block: 'start'});
            }
        });
    });

    // ===================================================
    // 💥 EFEITO DE CLIQUE EM BOTÕES
    // ===================================================
    document.querySelectorAll('.servico-btn, .hero-btn').forEach(btn => {
        btn.addEventListener('mousedown', () => btn.classList.add('clicado'));
        btn.addEventListener('mouseup', () => btn.classList.remove('clicado'));
        btn.addEventListener('mouseleave', () => btn.classList.remove('clicado'));
        btn.addEventListener('touchend', () => btn.classList.remove('clicado'));
    });

    // ===================================================
    // 📝 TELA DE CADASTRO
    // ===================================================
    const abrirCadastro = document.getElementById('abrirCadastro');
    const telaCadastro = document.getElementById('tela-cadastro');
    const botaoCancelar = document.getElementById('fecharCadastro');
    const formulario = document.getElementById("formularioCadastro");

    // Abrir tela de cadastro
    if (abrirCadastro) {
        abrirCadastro.addEventListener('click', function (e) {
            e.preventDefault();
            telaCadastro.classList.remove('oculto');
            window.scrollTo(0, 0);
        });
    }

    // Fechar tela de cadastro (apenas esconde)
    if (botaoCancelar) {
        botaoCancelar.addEventListener('click', function () {
            telaCadastro.classList.add('oculto');
        });
    }

    // Enviar formulário via WhatsApp
    if (formulario) {
        formulario.addEventListener("submit", function (e) {
            e.preventDefault();

            const nome = document.getElementById("nome").value.trim();
            const servico = document.getElementById("servico").value.trim();
            let whatsappCliente = document.getElementById("whatsapp").value.trim();

            whatsappCliente = whatsappCliente.replace(/\D/g, '');

            if (!whatsappCliente.startsWith("55")) {
                whatsappCliente = "55" + whatsappCliente;
            }

            if (!nome || !servico || whatsappCliente.length < 12) {
                alert("Por favor, preencha todos os campos corretamente.");
                return;
            }

            const numerosPorServico = {
                "Manicure": "5532991397354",
                "Estética": "5532999442535"
            };
            const numeroProfissional = numerosPorServico[servico];

            if (!numeroProfissional) {
                alert("Serviço inválido. Selecione uma opção da lista.");
                return;
            }

            const mensagem = `Novo cadastro recebido:\n\nNome: ${nome}\nTelefone: ${whatsappCliente}\nServiço solicitado: ${servico}`;
            const url = `https://wa.me/${numeroProfissional}?text=${encodeURIComponent(mensagem)}`;

            // Fecha a tela de cadastro
            telaCadastro.classList.add('oculto');

            // Abre WhatsApp
            window.location.href = url;

            // Ao voltar para o site, rola para o topo
            window.addEventListener("focus", () => {
                setTimeout(() => {
                    window.scrollTo({top: 0, behavior: "smooth"});
                }, 500);
            }, {once: true});
        });
    }
});

// ===================================================
// 🌼 FADE-IN DAS SEÇÕES (ativado imediatamente)
// ===================================================
window.addEventListener("load", () => {
    // Ativa fade-in das seções
    document.querySelectorAll('section, .footer, .header').forEach(el => {
        el.classList.add('fade-prepare');
    });

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
            }
        });
    }, {threshold: 0.18});

    document.querySelectorAll('.fade-prepare').forEach(el => observer.observe(el));
});

// ===================================================
// 📝 CHAMA FUNCAO NO FRONT-END - TELA CADASTRO
// ===================================================
document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(".servico-btn").forEach(botao => {
        botao.addEventListener("click", async function (e) {
            e.preventDefault();

            const servico = this.getAttribute("data-servico");

            try {
                const response = await fetch("/api/mensage", {
                    method: "POST",
                    headers: {"Content-Type": "application/json"},
                    body: JSON.stringify({servico}),
                });

                const data = await response.json();

                if (data.url) {
                    window.open(data.url, "_blank");
                } else {
                    alert("Erro ao montar link do WhatsApp.");
                }
            } catch (error) {
                alert("Erro ao enviar. Tente novamente.");
                console.error(error);
            }
        });
    });
});


// // TELA DE ENTRADA - MOSTRA APENAS 1 VEZ
// window.addEventListener("load", () => {
//   const flor = document.querySelector(".flor-intro");
//   const tela = document.getElementById("tela-inicial");
//
//   const introJaVisto = localStorage.getItem("introVisto");
//
//   if (introJaVisto) {
//     // Usuário já viu a introdução: remove a tela imediatamente
//     tela.remove();
//
//     // Ativa fade-in do conteúdo principal
//     document.querySelectorAll('section, .footer, .header').forEach(el => {
//       el.classList.add('fade-prepare');
//     });
//
//     const observer = new IntersectionObserver(entries => {
//       entries.forEach(entry => {
//         if (entry.isIntersecting) {
//           entry.target.classList.add('fade-in');
//         }
//       });
//     }, { threshold: 0.18 });
//
//     document.querySelectorAll('.fade-prepare').forEach(el => observer.observe(el));
//   } else {
//     // Primeira vez: exibe a flor com efeito dissolver
//     flor.classList.add("aparecer");
//
//     setTimeout(() => {
//       tela.style.opacity = "0";
//
//       setTimeout(() => {
//         tela.remove();
//         localStorage.setItem("introVisto", "true");
//
//         // Ativa fade-in das seções
//         document.querySelectorAll('section, .footer, .header').forEach(el => {
//           el.classList.add('fade-prepare');
//         });
//
//         const observer = new IntersectionObserver(entries => {
//           entries.forEach(entry => {
//             if (entry.isIntersecting) {
//               entry.target.classList.add('fade-in');
//             }
//           });
//         }, { threshold: 0.18 });
//
//         document.querySelectorAll('.fade-prepare').forEach(el => observer.observe(el));
//       }, 800); // duração da transição da tela
//     }, 4000); // tempo da flor visível
//   }
// });

// // BOTAO FLUTUANTE
// document.getElementById('botaoChat').addEventListener('click', function() {
//   window.open('https://api.whatsapp.com/send?phone=5532991397354&text=Olá! Quero tirar uma dúvida.', '_blank');
// });

/* TELA DE CADASTRO */
// Abrir e fechar a tela de cadastro


//
// // TELA DE ENTRADA - MOSTRA APENAS 1 VEZ
// window.addEventListener("load", () => {
//   const flor = document.querySelector(".flor-intro");
//   const tela = document.getElementById("tela-inicial");
//
//   const introJaVisto = localStorage.getItem("introVisto");
//
//   if (introJaVisto) {
//     // Usuário já viu a introdução: remove a tela imediatamente
//     tela.remove();
//
//     // Ativa fade-in do conteúdo principal
//     document.querySelectorAll('section, .footer, .header').forEach(el => {
//       el.classList.add('fade-prepare');
//     });
//
//     const observer = new IntersectionObserver(entries => {
//       entries.forEach(entry => {
//         if (entry.isIntersecting) {
//           entry.target.classList.add('fade-in');
//         }
//       });
//     }, { threshold: 0.18 });
//
//     document.querySelectorAll('.fade-prepare').forEach(el => observer.observe(el));
//   } else {
//     // Primeira vez: exibe a flor com efeito dissolver
//     flor.classList.add("aparecer");
//
//     setTimeout(() => {
//       tela.style.opacity = "0";
//
//       setTimeout(() => {
//         tela.remove();
//         localStorage.setItem("introVisto", "true");
//
//         // Ativa fade-in das seções
//         document.querySelectorAll('section, .footer, .header').forEach(el => {
//           el.classList.add('fade-prepare');
//         });
//
//         const observer = new IntersectionObserver(entries => {
//           entries.forEach(entry => {
//             if (entry.isIntersecting) {
//               entry.target.classList.add('fade-in');
//             }
//           });
//         }, { threshold: 0.18 });
//
//         document.querySelectorAll('.fade-prepare').forEach(el => observer.observe(el));
//       }, 800); // duração da transição da tela
//     }, 4000); // tempo da flor visível
//   }
// });

// // BOTAO FLUTUANTE
// document.getElementById('botaoChat').addEventListener('click', function() {
//   window.open('https://api.whatsapp.com/send?phone=5532991397354&text=Olá! Quero tirar uma dúvida.', '_blank');
// });

/* TELA DE CADASTRO */
// Abrir e fechar a tela de cadastro

// ===================================================
// 🎆 FOGOS DE ARTIFÍCIO (cores da paleta do site)
// ===================================================
function dispararFogosDeArtificio() {
    if (typeof confetti !== "function") return;

    const cores = ["#e781a7", "#bc3c76", "#d4af37", "#b89cd9"];
    const fimTempo = Date.now() + 1500;

    (function disparo() {
        confetti({
            particleCount: 3,
            angle: 60,
            spread: 55,
            origin: {x: 0},
            colors: cores,
        });
        confetti({
            particleCount: 3,
            angle: 120,
            spread: 55,
            origin: {x: 1},
            colors: cores,
        });

        if (Date.now() < fimTempo) {
            requestAnimationFrame(disparo);
        }
    })();
}

// ===================================================
// 📬 POPUP DE CAPTURA DE CONTATO (telefone/email)
// ===================================================
document.addEventListener("DOMContentLoaded", function () {
    const CHAVE_POPUP_VISTO = "kadoshiPopupContatoVisto";

    const popup = document.getElementById("popupContato");
    const botaoFechar = document.getElementById("fecharPopupContato");
    const formularioPopup = document.getElementById("formularioPopupContato");
    const formularioWrap = document.getElementById("popupContatoFormularioWrap");
    const sucessoWrap = document.getElementById("popupContatoSucesso");

    if (!popup || !botaoFechar || !formularioPopup || !formularioWrap || !sucessoWrap) return;

    const jaViu = localStorage.getItem(CHAVE_POPUP_VISTO);

    function fecharPopup() {
        popup.classList.add("oculto");
        localStorage.setItem(CHAVE_POPUP_VISTO, "true");
        pararDeObservarGatilhos();
    }

    function abrirPopup() {
        popup.classList.remove("oculto");
        pararDeObservarGatilhos();
    }

    // Gatilhos: tempo na página, rolagem e intenção de saída (o que ocorrer primeiro)
    let timerId;
    let pararDeObservarGatilhos = () => {
    };

    if (!jaViu) {
        timerId = setTimeout(abrirPopup, 8000);

        const aoRolar = () => {
            const percentualRolado =
                (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
            if (percentualRolado >= 40) abrirPopup();
        };

        const aoTentarSair = (e) => {
            if (e.clientY <= 0) abrirPopup();
        };

        window.addEventListener("scroll", aoRolar, {passive: true});
        document.addEventListener("mouseout", aoTentarSair);

        pararDeObservarGatilhos = () => {
            clearTimeout(timerId);
            window.removeEventListener("scroll", aoRolar);
            document.removeEventListener("mouseout", aoTentarSair);
        };
    }

    botaoFechar.addEventListener("click", fecharPopup);

    popup.addEventListener("click", function (e) {
        if (e.target === popup) fecharPopup();
    });

    formularioPopup.addEventListener("submit", async function (e) {
        e.preventDefault();

        const nome = document.getElementById("popupNome").value.trim();
        const servico = document.getElementById("popupServico").value.trim();
        const telefone = document.getElementById("popupTelefone").value.trim();
        const email = document.getElementById("popupEmail").value.trim();

        const botaoEnviar = formularioPopup.querySelector("button[type='submit']");
        botaoEnviar.disabled = true;

        try {
            const resposta = await fetch("/api/contato", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({nome, telefone, email, servico}),
            });

            if (!resposta.ok) throw new Error("Falha ao salvar contato");

            localStorage.setItem(CHAVE_POPUP_VISTO, "true");
            formularioWrap.classList.add("oculto");
            sucessoWrap.classList.remove("oculto");
            dispararFogosDeArtificio();

            setTimeout(fecharPopup, 3000);
        } catch (erro) {
            console.error(erro);
            alert("Não foi possível enviar seus dados agora. Tente novamente em instantes.");
        } finally {
            botaoEnviar.disabled = false;
        }
    });
});
