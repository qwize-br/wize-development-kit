// Worker do Wize Kit: descobre o estado do workspace em foco (Git / perfis do kit) e, no clique,
// roda `git init` se faltar e abre um terminal do Orca com o instalador (ou o hydrate, para
// adicionar perfis a um kit já instalado).
import { execFile } from 'node:child_process'
import { existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { promisify } from 'node:util'

const run = promisify(execFile)

// Chave do painel -> código de perfil do kit. `core` é sempre incluído.
const PROFILES = { web: 'web-overlay', app: 'app-overlay', security: 'security-overlay' }
const KEY_BY_CODE = Object.fromEntries(Object.entries(PROFILES).map(([k, c]) => [c, k]))
const TARGETS_RE = /^[a-z][a-z-]*(,[a-z][a-z-]*)*$/
// `profiles = [...]` dentro da seção [install] do project.toml (o kit grava numa linha só).
const INSTALL_SECTION_RE = /^\[install\][^\n]*\n(?:(?!\[)[^\n]*\n?)*/m
const PROFILES_LINE_RE = /^profiles\s*=\s*\[([^\]]*)\]/m

function fail(code, message) {
  return Object.assign(new Error(message), { code })
}

async function gitToplevel(path) {
  try {
    const { stdout } = await run('git', ['rev-parse', '--show-toplevel'], { cwd: path })
    return stdout.trim()
  } catch {
    return null
  }
}

const tomlPath = (dir) => join(dir, '.wize', 'config', 'project.toml')

/** Códigos de perfil gravados em [install] do project.toml, ou null se não achar a linha. */
function readProfileCodes(toml) {
  const section = INSTALL_SECTION_RE.exec(toml)?.[0]
  const line = section && PROFILES_LINE_RE.exec(section)
  return line ? [...line[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]) : null
}

async function inspect(orca) {
  const ctx = await orca.host.call('workspace.readContext')
  if (!ctx?.workspaceId) {
    return { workspace: null }
  }
  const { workspaces } = await orca.host.call('workspace.list')
  const ws = workspaces.find((w) => w.id === ctx.workspaceId)
  if (!ws) {
    return { workspace: null }
  }
  // O worker roda nesta máquina: git init / fs só valem para workspaces locais.
  const remote = Boolean(ws.hostId) && ws.hostId !== 'local'
  const base = { workspace: { id: ws.id, name: ws.name, path: ws.path }, remote }
  if (remote || !existsSync(ws.path)) {
    return { ...base, remote: true }
  }
  const top = await gitToplevel(ws.path)
  // O kit exige a raiz do repo; uma subpasta de um repo maior não serve.
  const git = top === null ? 'none' : top === realpathSync(ws.path) ? 'root' : 'subdir'
  const kit = existsSync(tomlPath(ws.path))
  // Perfis instalados vêm do project.toml (fonte de verdade); olhar as skills engana, porque o
  // core já traz um stub do red-teamer.
  const codes = kit ? readProfileCodes(readFileSync(tomlPath(ws.path), 'utf8')) : null
  const installed = (codes ?? []).map((c) => KEY_BY_CODE[c]).filter(Boolean)
  return { ...base, git, gitRoot: top, kit, installed, profilesReadable: !kit || codes !== null }
}

/** @type {import('orca/worker').Activate} */
export default function activate(orca) {
  orca.panels.handle('wize.status', () => inspect(orca))

  orca.panels.handle('wize.install', async ({ profiles }) => {
    // Revalida tudo aqui: o painel é só interface, o estado real vem do disco.
    if (!Array.isArray(profiles) || !profiles.every((p) => Object.hasOwn(PROFILES, p))) {
      throw fail('invalid_params', 'Perfil inválido.')
    }
    const state = await inspect(orca)
    if (!state.workspace) {
      throw fail('conflict', 'Nenhum workspace em foco.')
    }
    if (state.remote) {
      throw fail('conflict', 'Só funciona em workspaces locais (não SSH/WSL).')
    }
    const { id: workspaceId, path } = state.workspace
    const open = (command) => {
      // Abre em segundo plano (sem focar: focar exigiria `workspace:write`, poder demais).
      return orca.host.call('terminal.create', { workspaceId, title: 'Wize Kit', command })
    }

    // Kit já instalado: soma os perfis novos ao project.toml e roda `hydrate`.
    if (state.kit) {
      if (!state.profilesReadable) {
        throw fail('conflict', 'Não entendi o [install] do project.toml; edite os perfis à mão.')
      }
      const toAdd = [...new Set(profiles)].filter((p) => !state.installed.includes(p))
      if (toAdd.length === 0) {
        throw fail('invalid_params', 'Selecione ao menos um perfil que ainda não está instalado.')
      }
      const file = tomlPath(path)
      const toml = readFileSync(file, 'utf8')
      const next = [...readProfileCodes(toml), ...toAdd.map((p) => PROFILES[p])]
      const list = next.map((c) => `"${c}"`).join(', ')
      // Troca só a linha de profiles dentro de [install]; o resto do arquivo fica intacto.
      const section = INSTALL_SECTION_RE.exec(toml)[0]
      writeFileSync(
        file,
        toml.replace(section, section.replace(PROFILES_LINE_RE, `profiles = [${list}]`))
      )
      const command = 'npx --yes wize-dev-kit hydrate'
      await open(command)
      return { added: toAdd, gitInitialized: false, command }
    }

    if (state.git === 'subdir') {
      throw fail('conflict', `A pasta é subdiretório do repo ${state.gitRoot}; abra a raiz do repo.`)
    }
    const targets = String((await orca.settings.get('targets')) ?? '').trim()
    if (targets && !TARGETS_RE.test(targets)) {
      throw fail('invalid_params', 'Configuração "IDE targets" inválida.')
    }

    let gitInitialized = false
    if (state.git === 'none') {
      // `--yes` do kit aborta fora de um repo git, então ativamos antes.
      await run('git', ['init', '-b', 'main'], { cwd: path })
      gitInitialized = true
    }

    const codes = ['core', ...new Set(profiles.map((p) => PROFILES[p]))]
    const command = [
      'npx --yes wize-dev-kit install --yes',
      `--profiles ${codes.join(',')}`,
      targets && `--targets ${targets}`
    ]
      .filter(Boolean)
      .join(' ')
    await open(command)
    return { added: profiles, gitInitialized, command }
  })
}
