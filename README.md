# BOOTCAMPWJ_2026 — Monorepo

Monorepo do Bootcamp WJ 2026 contendo os projetos de e-commerce enterprise.

## 📦 Projetos

| Pasta | Plataforma | Descrição |
|---|---|---|
| `adobe-commerce/` | Adobe Commerce (Magento 2) | Loja principal |
| `aem/` | Adobe Experience Manager | CMS e experiências digitais |
| `shopify/` | Shopify | Catálo Headless |
| `bootcamp-gustavo/` | Hydrogen | Frontend UI + Integração |

---

## 🚀 Início Rápido

### Pré-requisitos
- Git 2.40+
- Docker Desktop (para Adobe Commerce e AEM localmente)
- Node.js 20+ e npm 10+
- PHP 8.2+ e Composer 2+ (para Adobe Commerce sem Docker)

### Setup inicial

```bash
# 1. Clone o repositório
git clone git@github.com:org/bootcampwj-2026.git
cd bootcampwj-2026

# 2. Instale os hooks de git (commitlint + lint-staged)
npm install

```

---

## 🌿 Git Flow

```
main          ← produção (deploy automático)
  └── develop ← integração (PR obrigatório)
        ├── feature/AC-123-nome-da-feature
        ├── feature/AEM-456-componente-hero
        └── feature/SHP-789-banner-black-friday
```

### Criando uma feature

```bash
git checkout develop
git pull origin develop
git checkout -b feature/AC-123-descricao-clara
```

## ✍️ Conventional Commits

Padrão obrigatório. Exemplos:

```bash
feat(shopify): adiciona banner de Black Friday na home
fix(adobe-commerce): corrige cálculo de frete para CEPs do Norte
perf(aem): ativa Dispatcher cache para páginas de categoria
ci: adiciona security scan com Gitleaks
docs(root): atualiza README com instruções de setup
```

Formato: `type(scope): descrição no imperativo, sem ponto final`

Scopes válidos: `adobe-commerce` · `aem` · `shopify` · `bootcamp` · `ci` · `docker` · `deps` · `root`

---

## 🔒 Regras de Segurança

- **Nunca** commitar `.env`, credenciais ou chaves de API
- Sempre usar `.env.example` com valores fictícios como documentação
- Segredos vão em **GitHub Secrets** (CI/CD) ou cofre de credenciais
- O Gitleaks roda automaticamente em todo PR — vazamentos bloqueiam o merge

---

## 🧰 Scripts raiz

```bash
npm run lint        # Lint em todos os projetos
npm run lint:fix    # Lint com auto-fix
npm test            # Testes em todos os projetos
```

---

## 📚 Recursos

- [Conventional Commits](https://www.conventionalcommits.org)
- [GitHub Flow](https://docs.github.com/en/get-started/using-github/github-flow)
- [Semantic Versioning](https://semver.org)
- [Adobe Commerce Docs](https://developer.adobe.com/commerce/docs/)
- [AEM Developer Docs](https://developer.adobe.com/experience-manager/)
- [Shopify Dev Docs](https://shopify.dev)
