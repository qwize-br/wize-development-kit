# Wize Kit — plugin para o Orca

Um painel na lateral do [Orca](https://orca.dev) para instalar o
[Wize Dev Kit](https://devkit.qwize.io/) no workspace em foco, sem sair da interface.

- **Ativa o Git** (`git init -b main`) se o workspace ainda não for um repositório. O instalador do kit exige isso.
- **Mostra o que já está instalado** (lido de `.wize/config/project.toml`): Core, Web, App e/ou Pentest.
- **Instala o kit** com os perfis que você marcar, ou **adiciona perfis** a um kit já instalado.

| Perfil | O que adiciona |
|---|---|
| Core | Sempre incluso: os agentes e o ciclo brief → PRD → arquitetura → código testado. |
| Web Dev | Landing page, SEO, analytics, WCAG, Playwright/Vitest. |
| App Dev | Mobile, App Store review gate, HIG/Material 3, Detox/Maestro. |
| Pentest (Security) | AI Pentester: recon, SAST/DAST, relatório. Use só em alvos que você tem autorização para testar. |

## Requisitos

- Orca `>= 1.4.247`
- `git` e Node.js (`npx`) no `PATH`
- Workspace **local** (SSH/WSL não são suportados)

## Instalar

O plugin fica na subpasta `integrations/orca-plugin/` do repositório do kit. Clone o repositório e instale pela pasta:

```sh
git clone https://github.com/qwize-br/wize-development-kit.git
orca plugin install "$PWD/wize-development-kit/integrations/orca-plugin"
```

O Orca lista as permissões e mostra um *fingerprint*. Confira e rode o mesmo comando com `--approve <fingerprint>`.

Para atualizar, rode `git pull` no clone e repita o `orca plugin install` na mesma pasta.

**Por que pela pasta e não por `qwize-br/wize-development-kit`?** Sem uma versão explícita, o `orca plugin install <dono>/<repositorio>` pega a tag `vX.Y.Z` mais nova do repositório. Aqui essas tags são releases do kit (`wize-dev-kit` no npm), não do plugin. A versão do plugin é a do `orca-plugin.json` e começa em 0.1.0.

**Para desenvolver ou testar** (recarrega ao salvar):

```sh
orca plugin dev watch "$PWD/wize-development-kit/integrations/orca-plugin"
```

Depois, abra o painel **Wize Kit** (ícone de pacote) na barra lateral direita.

## Como usar

1. Abra um workspace local.
2. Marque os perfis desejados. Os já instalados aparecem travados, com a etiqueta "instalado".
3. Clique no botão:
   - sem Git: **Ativar Git e instalar kit**
   - sem kit: **Instalar kit**
   - kit já instalado: **Adicionar perfis ao kit**
4. Abra o terminal **Wize Kit** (ele abre em segundo plano) para acompanhar a saída.

Adicionar perfis edita `profiles` em `.wize/config/project.toml` e roda `npx wize-dev-kit hydrate`.
Esse arquivo é versionado: lembre de commitá-lo. O `hydrate` não remove perfis; para tirar um,
use `npx wize-dev-kit uninstall` e instale de novo.

## Configuração

Em Settings → Plugins → Wize Kit:

- **IDE targets do kit** (padrão `claude-code,codex,generic`): passado a `--targets` na primeira instalação.
  Sem isso o instalador gera arquivos para os 12 harnesses suportados.

## Permissões e segurança

É um plugin `trusted-worker`: o código roda num processo Node na sua máquina, com o seu acesso. Ele pede:

| Permissão | Para quê |
|---|---|
| `workspace:read` | Descobrir o workspace em foco e o caminho dele. |
| `terminal:send` | Abrir o terminal que roda o `npx wize-dev-kit ...`. |
| `settings:own` | Ler a configuração de IDE targets. |

O que ele executa: `git init -b main`, `npx --yes wize-dev-kit install|hydrate` (baixa o pacote do npm) e
uma edição da linha `profiles` do `project.toml`. Não faz chamadas de rede por conta própria.

## Estrutura

```
orca-plugin.json   manifesto (permissões, painel, configurações)
worker.mjs         lê o estado do workspace, roda git init, edita o TOML e abre o terminal
panel.html         interface do painel
```

Validar: `orca plugin validate .`

O plugin não entra no pacote npm do kit: o `files` do `package.json` da raiz não inclui `integrations/`.
