// Aguarda o DOM carregar antes de executar o script
document.addEventListener("DOMContentLoaded", () => {
  lucide.createIcons(); // Inicializa os ícones uma vez

  // --- ESTADO GLOBAL DA APLICAÇÃO ---
  let currentPage = "";
  let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
  let searchIndex = [];

  // --- NAVEGAÇÃO E UI GERAL ---
  const toggleMobileMenu = () => {
    document.getElementById("sidebar").classList.toggle("-translate-x-full");
  };

  const navigateTo = (pageId) => {
    if (currentPage === pageId) return;

    const mainContent = document.getElementById("main-content");

    // Atualiza a classe ativa nos links da sidebar
    document.querySelectorAll("#sidebar .nav-link").forEach((link) => {
      link.classList.remove("active", "bg-gray-100", "text-indigo-600");
    });

    let activeLink = document.querySelector(
      `#sidebar .nav-link[href="#${pageId}"]`
    );
    if (!activeLink) {
      const pageCategory = pageId.split("-")[0];
      activeLink = document.querySelector(
        `#sidebar .nav-link[href="#${pageCategory}"]`
      );
    }
    if (activeLink) {
      activeLink.classList.add("active", "bg-gray-100", "text-indigo-600");
    }

    // Carrega o conteúdo da página a partir do template
    const template = document.getElementById(`page-${pageId}`);
    if (!template) {
      console.error(`Template não encontrado para a página: ${pageId}`);
      mainContent.innerHTML = `
                <div class="page-content p-6 md:p-10 text-center">
                    <h1 class="text-3xl font-bold mb-4">Erro 404</h1>
                    <p class="text-gray-600">Página não encontrada.</p>
                    <a href="#home" class="nav-link mt-6 inline-block bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-md">Voltar para o Início</a>
                </div>`;
      lucide.createIcons();
      return;
    }

    mainContent.innerHTML = template.innerHTML;
    currentPage = pageId;
    const pageTitleElement = mainContent.querySelector("h1");
    if (pageTitleElement) {
      document.title = `Felipe Lima | ${
        pageTitleElement.innerText.split("\n")[0]
      }`;
    }

    lucide.createIcons();
    initPageComponents();
    mainContent.scrollTo(0, 0);
  };

  // --- INICIALIZAÇÃO DE COMPONENTES DE PÁGINA ---
  const initPageComponents = () => {
    initCopyButtons();
    initReadingMode();
    initFavoriteButtons();
    initCommentForms();
    initShareButtons();
    initReadingProgress();
    initContactForm();
  };

  const initCopyButtons = () => {
    document.querySelectorAll(".copy-btn").forEach((button) => {
      button.addEventListener("click", function () {
        const codeBlock = this.previousElementSibling.querySelector("code");
        navigator.clipboard.writeText(codeBlock.textContent).then(() => {
          this.textContent = "Copiado!";
          setTimeout(() => {
            this.textContent = "Copiar";
          }, 2000);
        });
      });
    });
  };

  const initReadingMode = () => {
    const toggleButton = document.getElementById("reading-mode-toggle");
    if (!toggleButton) return;
    toggleButton.addEventListener("click", function () {
      const article = document.querySelector("article");
      if (article) {
        article.classList.toggle("reading-mode");
        this.innerHTML = article.classList.contains("reading-mode")
          ? '<i data-lucide="book-open" class="w-4 h-4 mr-1"></i> Sair do modo leitura'
          : '<i data-lucide="book-open" class="w-4 h-4 mr-1"></i> Modo leitura';
        lucide.createIcons();
      }
    });
  };

  const initFavoriteButtons = () => {
    document.querySelectorAll(".favorite-btn").forEach((button) => {
      const articleId = button.getAttribute("data-article-id");
      if (!articleId) return;

      if (favorites.includes(articleId)) {
        button.classList.add("active");
        button.innerHTML =
          '<i data-lucide="star" class="w-4 h-4 mr-1"></i> Favoritado';
        lucide.createIcons();
      }

      button.addEventListener("click", function () {
        const index = favorites.indexOf(articleId);
        if (index === -1) {
          favorites.push(articleId);
          this.classList.add("active");
          this.innerHTML =
            '<i data-lucide="star" class="w-4 h-4 mr-1"></i> Favoritado';
          showToast("Artigo adicionado aos favoritos");
        } else {
          favorites.splice(index, 1);
          this.classList.remove("active");
          this.innerHTML =
            '<i data-lucide="star" class="w-4 h-4 mr-1"></i> Favoritar';
          showToast("Artigo removido dos favoritos");
        }
        localStorage.setItem("favorites", JSON.stringify(favorites));
        updateFavoritesCount();
        updateFavoritesSidebar();
        lucide.createIcons();
      });
    });
  };

  const initCommentForms = () => {
    document.querySelectorAll("#comment-form").forEach((form) => {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        const nameInput = this.querySelector("#comment-name");
        const textInput = this.querySelector("#comment-text");
        if (nameInput.value.trim() && textInput.value.trim()) {
          const commentsSection = this.previousElementSibling;
          const newCommentHTML = `
                        <div class="bg-white p-4 rounded-lg shadow-sm">
                            <div class="flex justify-between items-start mb-2">
                                <h4 class="font-semibold text-gray-900">${nameInput.value.trim()}</h4>
                                <span class="text-xs text-gray-500">Agora</span>
                            </div>
                            <p class="text-gray-700">${textInput.value.trim()}</p>
                        </div>`;

          if (commentsSection.querySelector("p.text-gray-500")) {
            commentsSection.innerHTML = newCommentHTML;
          } else {
            commentsSection.insertAdjacentHTML("beforeend", newCommentHTML);
          }
          form.reset();
          showToast("Comentário adicionado com sucesso");
        } else {
          showToast("Por favor, preencha todos os campos");
        }
      });
    });
  };

  const initShareButtons = () => {
    document.querySelectorAll(".social-share-btn").forEach((button) => {
      button.addEventListener("click", function () {
        const network = this.getAttribute("data-network");
        const url = window.location.href;
        const title = document.title;
        let shareUrl = "";

        if (network === "copy") {
          navigator.clipboard
            .writeText(url)
            .then(() => showToast("Link copiado!"));
          return;
        }
        if (network === "twitter") {
          shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
            title
          )}&url=${encodeURIComponent(url)}`;
        }
        if (network === "linkedin") {
          shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
            url
          )}`;
        }

        if (shareUrl) {
          window.open(shareUrl, "_blank", "width=600,height=400");
        }
      });
    });
  };

  const initReadingProgress = () => {
    const progressBar = document.querySelector(".reading-progress");
    const mainContent = document.getElementById("main-content");
    if (!progressBar || !mainContent) return;
    mainContent.addEventListener("scroll", () => {
      const scrollableHeight =
        mainContent.scrollHeight - mainContent.clientHeight;
      const progress = (mainContent.scrollTop / scrollableHeight) * 100;
      progressBar.style.width = `${progress}%`;
    });
  };

  const initContactForm = () => {
    const contactForm = document.getElementById("contact-form");
    if (!contactForm) return;
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      showToast("Mensagem enviada com sucesso! Entrarei em contato em breve.");
      contactForm.reset();
    });
  };

  // --- FAVORITOS ---
  const updateFavoritesCount = () => {
    const countElement = document.getElementById("favorites-count");
    if (countElement) {
      if (favorites.length > 0) {
        countElement.textContent = favorites.length;
        countElement.classList.remove("hidden");
      } else {
        countElement.classList.add("hidden");
      }
    }
  };

  const updateFavoritesSidebar = () => {
    const favoritesList = document.getElementById("favorites-list");
    if (!favoritesList) return;

    if (favorites.length === 0) {
      favoritesList.innerHTML =
        '<p class="text-gray-500 text-center py-8">Nenhum favorito adicionado.</p>';
      return;
    }

    favoritesList.innerHTML = favorites
      .map((articleId) => {
        const template = document.getElementById(`page-${articleId}`);
        if (!template) return "";
        const tempDiv = document.createElement("div");
        tempDiv.innerHTML = template.innerHTML;
        const title =
          tempDiv.querySelector("h1")?.innerText || "Artigo sem Título";
        const category = tempDiv.querySelector("nav > a")?.innerText || "Geral";
        return `
                <div class="bg-gray-50 p-4 rounded-lg">
                    <div class="flex justify-between items-start">
                         <a href="#${articleId}" class="nav-link flex-1 mr-2">
                            <span class="text-xs font-medium text-indigo-600">${category}</span>
                            <h3 class="font-medium text-gray-900">${title}</h3>
                        </a>
                        <button class="remove-favorite text-gray-400 hover:text-red-500" data-article-id="${articleId}">
                            <i data-lucide="trash-2" class="w-4 h-4"></i>
                        </button>
                    </div>
                </div>`;
      })
      .join("");

    lucide.createIcons();
    favoritesList.querySelectorAll(".remove-favorite").forEach((button) => {
      button.addEventListener("click", function (e) {
        e.stopPropagation();
        const articleId = this.getAttribute("data-article-id");
        favorites = favorites.filter((id) => id !== articleId);
        localStorage.setItem("favorites", JSON.stringify(favorites));
        updateFavoritesCount();
        updateFavoritesSidebar();
        showToast("Artigo removido dos favoritos");
      });
    });
  };

  const toggleFavoritesSidebar = () => {
    const sidebar = document.getElementById("favorites-sidebar");
    if (!sidebar) return;

    sidebar.classList.toggle("translate-x-full");
    if (!sidebar.classList.contains("translate-x-full")) {
      updateFavoritesSidebar();
    }
  };

  // --- BUSCA ---
  const buildSearchIndex = () => {
    searchIndex = Array.from(
      document.querySelectorAll("#page-templates template")
    )
      .map((template) => {
        const id = template.id.replace("page-", "");
        const contentDiv = document.createElement("div");
        contentDiv.innerHTML = template.innerHTML;
        const title = contentDiv.querySelector("h1")?.innerText || "";
        const content =
          contentDiv.querySelector("article p")?.innerText ||
          contentDiv.querySelector("p")?.innerText ||
          "";
        const category =
          contentDiv.querySelector("nav > a")?.innerText || "Geral";
        return { id, title, content, category };
      })
      .filter((item) => item.title && item.id !== "home");
  };

  const performSearch = (query) => {
    const resultsContainer = document.getElementById("search-results");
    if (!resultsContainer) return;

    if (!query.trim()) {
      resultsContainer.classList.add("hidden");
      return;
    }

    const results = searchIndex.filter((item) =>
      `${item.title} ${item.content} ${item.category}`
        .toLowerCase()
        .includes(query.toLowerCase())
    );

    if (results.length === 0) {
      resultsContainer.innerHTML =
        '<div class="p-4 text-sm text-gray-500">Nenhum resultado encontrado.</div>';
    } else {
      resultsContainer.innerHTML = results
        .map(
          (result) => `
                <a href="#${result.id}" class="nav-link block p-4 hover:bg-gray-100">
                    <div class="text-xs font-medium text-indigo-600 mb-1">${result.category}</div>
                    <div class="font-medium text-gray-900">${result.title}</div>
                    <div class="text-sm text-gray-600 mt-1 line-clamp-2">${result.content}</div>
                </a>`
        )
        .join("");
    }
    resultsContainer.classList.remove("hidden");
  };

  // --- UTILITÁRIOS ---
  const showToast = (message) => {
    const toast = document.getElementById("toast");
    if (!toast) return;

    const messageElement = toast.querySelector("#toast-message");
    if (messageElement) {
      messageElement.textContent = message;
    }
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 3000);
  };

  // --- FUNÇÃO PRINCIPAL DE INICIALIZAÇÃO ---
  const initApp = () => {
    buildSearchIndex();
    updateFavoritesCount();

    // Roteamento por Hash na URL
    const handleHashChange = () => {
      const pageId = window.location.hash.substring(1) || "home";
      navigateTo(pageId);
    };
    window.addEventListener("hashchange", handleHashChange);
    handleHashChange();

    // Listeners de eventos globais
    const menuButton = document.getElementById("menu-button");
    if (menuButton) {
      menuButton.addEventListener("click", toggleMobileMenu);
    }

    const favoritesToggle = document.getElementById("favorites-toggle");
    if (favoritesToggle) {
      favoritesToggle.addEventListener("click", toggleFavoritesSidebar);
    }

    const closeFavorites = document.getElementById("close-favorites");
    if (closeFavorites) {
      closeFavorites.addEventListener("click", toggleFavoritesSidebar);
    }

    const searchInput = document.getElementById("search-input");
    if (searchInput) {
      searchInput.addEventListener("input", (e) =>
        performSearch(e.target.value)
      );
    }

    document.addEventListener("click", (e) => {
      // Fecha a busca ao clicar fora
      const searchResults = document.getElementById("search-results");
      if (
        searchResults &&
        !e.target.closest("#search-input, #search-results")
      ) {
        searchResults.classList.add("hidden");
      }

      // Lida com cliques em links de navegação
      const navLink = e.target.closest(".nav-link");
      if (navLink && navLink.getAttribute("href").startsWith("#")) {
        e.preventDefault();
        const pageId = navLink.getAttribute("href").substring(1);

        // Fecha menus e sidebars abertos antes de navegar
        if (searchResults) {
          searchResults.classList.add("hidden");
        }
        if (window.innerWidth < 768) {
          const sidebar = document.getElementById("sidebar");
          if (sidebar) {
            sidebar.classList.add("-translate-x-full");
          }
        }

        window.location.hash = pageId;
      }
    });
  };

  // Inicia a aplicação
  initApp();
});
