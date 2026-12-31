#!/usr/bin/env python3
"""Trava e publicação do Pizzabronz. Este é o único caminho para produção."""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
import tempfile
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

try:
    from zoneinfo import ZoneInfo
except ImportError:  # pragma: no cover
    ZoneInfo = None  # type: ignore


PROJETO = "pizzabronz"
PROJETO_ID = "prj_OXrWUbaz4wD2oxgCp2zUma05nbrn"
TIME_ID = "team_JF4IZth7qzBK8osPhJar64NC"
TIME_SLUG = "bronzs-projects"
JANELA = timedelta(hours=2)
CHECAGEM_MAX = timedelta(minutes=15)
TZ_NOME = "America/Sao_Paulo"

CAMINHOS_TASKS = [
    Path(r"C:\Users\Alexandre\Cowork-Ativo\pizza\TASKS.md"),
    Path("/c/Users/Alexandre/Cowork-Ativo/pizza/TASKS.md"),
    Path("/mnt/c/Users/Alexandre/Cowork-Ativo/pizza/TASKS.md"),
]
CAMINHOS_REGISTRO = [
    Path(r"C:\Users\Alexandre\Obsidian Vault\05 - Assistentes\Registro dos assistentes.md"),
    Path("/c/Users/Alexandre/Obsidian Vault/05 - Assistentes/Registro dos assistentes.md"),
    Path("/mnt/c/Users/Alexandre/Obsidian Vault/05 - Assistentes/Registro dos assistentes.md"),
]

RE_IN_PROGRESS = re.compile(
    r"^IN_PROGRESS\|([^\n|]+)\|([^\n|]+)\|([^\n]*)\s*$",
    re.MULTILINE,
)
RE_REGISTRO = re.compile(
    r"^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}) \| ([^|]+) \| (.+)$"
)
RE_PIZZABRONZ = re.compile(r"pizzabronz", re.IGNORECASE)

EXIT_OK = 0
EXIT_USO = 1
EXIT_RECUSA = 2


def tz():
    if ZoneInfo is not None:
        return ZoneInfo(TZ_NOME)
    return timezone(timedelta(hours=-3), name=TZ_NOME)


def agora() -> datetime:
    return datetime.now(tz())


def formatar_quando(dt: datetime) -> str:
    local = dt.astimezone(tz())
    return local.strftime("%d/%m/%Y %H:%M") + " (America/Sao_Paulo)"


def repo_raiz() -> Path:
    return Path(__file__).resolve().parent.parent


def primeiro_existente(caminhos: list[Path]) -> Path | None:
    for caminho in caminhos:
        try:
            if caminho.is_file():
                return caminho
        except OSError:
            continue
    return None


def pc_acessivel() -> bool:
    return primeiro_existente(CAMINHOS_TASKS) is not None or primeiro_existente(CAMINHOS_REGISTRO) is not None


def normaliza_agente(nome: str) -> str:
    return re.sub(r"[^a-z0-9]+", "", (nome or "").strip().lower())


def mesmo_agente(a: str, b: str) -> bool:
    na, nb = normaliza_agente(a), normaliza_agente(b)
    if not na or not nb:
        return False
    if na.startswith("grok") and nb.startswith("grok"):
        return True
    return na == nb


def parse_iso(texto: str) -> datetime | None:
    bruto = (texto or "").strip()
    if not bruto:
        return None
    bruto = bruto.replace("Z", "+00:00")
    try:
        dt = datetime.fromisoformat(bruto)
    except ValueError:
        return None
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=tz())
    return dt.astimezone(tz())


def parse_registro_quando(data: str, hora: str) -> datetime | None:
    try:
        dt = datetime.strptime(f"{data} {hora}", "%Y-%m-%d %H:%M")
    except ValueError:
        return None
    return dt.replace(tzinfo=tz())


def idade(dt: datetime) -> timedelta:
    return agora() - dt.astimezone(tz())


def fresca(dt: datetime) -> bool:
    return idade(dt) < JANELA


def sha_normalizado(sha: str | None) -> str:
    return re.sub(r"[^0-9a-f]", "", (sha or "").strip().lower())


def mesmo_commit(a: str | None, b: str | None) -> bool:
    sa, sb = sha_normalizado(a), sha_normalizado(b)
    if len(sa) < 7 or len(sb) < 7:
        return False
    return sa.startswith(sb) or sb.startswith(sa)


def extrai_sha_deploy(deploy: dict[str, Any]) -> str | None:
    meta = deploy.get("meta") or {}
    for chave in (
        "gitCommitSha",
        "githubCommitSha",
        "gitlabCommitSha",
        "gitCommit",
        "commitSha",
        "commit",
        "sha",
    ):
        valor = meta.get(chave)
        if isinstance(valor, str) and sha_normalizado(valor):
            return valor.strip()
    fonte = deploy.get("gitSource") or {}
    for chave in ("sha", "ref", "commitSha"):
        valor = fonte.get(chave)
        if isinstance(valor, str) and sha_normalizado(valor) and len(sha_normalizado(valor)) >= 7:
            return valor.strip()
    return None


def agente_do_deploy(deploy: dict[str, Any]) -> str | None:
    meta = deploy.get("meta") or {}
    for chave in ("agente", "agent", "publicadoPor"):
        valor = meta.get(chave)
        if isinstance(valor, str) and valor.strip():
            return valor.strip()
    return None


def criador_do_deploy(deploy: dict[str, Any]) -> str:
    criador = deploy.get("creator") or {}
    return criador.get("username") or criador.get("uid") or "desconhecido"


def created_do_deploy(deploy: dict[str, Any]) -> datetime | None:
    for chave in ("created", "createdAt", "ready"):
        valor = deploy.get(chave)
        if isinstance(valor, (int, float)):
            return datetime.fromtimestamp(valor / 1000, tz=timezone.utc).astimezone(tz())
        if isinstance(valor, str):
            dt = parse_iso(valor)
            if dt:
                return dt
    return None


def ler_texto(caminho: Path) -> str:
    return caminho.read_text(encoding="utf-8-sig")


def analisar_in_progress(texto: str) -> dict[str, Any] | None:
    trecho = "\n".join(texto.splitlines()[:30])
    achado = RE_IN_PROGRESS.search(trecho)
    if not achado:
        return None
    momento = parse_iso(achado.group(1))
    if momento is None:
        return {
            "presente": True,
            "linha": achado.group(0).strip(),
            "timestamp": achado.group(1).strip(),
            "agente": achado.group(2).strip(),
            "descricao": achado.group(3).strip(),
            "valido": False,
        }
    return {
        "presente": True,
        "linha": achado.group(0).strip(),
        "timestamp": momento.isoformat(),
        "agente": achado.group(2).strip(),
        "descricao": achado.group(3).strip(),
        "valido": True,
        "idade_segundos": int(idade(momento).total_seconds()),
        "fresca": fresca(momento),
    }


def analisar_registro(texto: str, agente_atual: str) -> list[dict[str, Any]]:
    recentes = []
    for linha in texto.splitlines():
        m = RE_REGISTRO.match(linha.strip())
        if not m:
            continue
        momento = parse_registro_quando(m.group(1), m.group(2))
        if momento is None or not fresca(momento):
            continue
        if not RE_PIZZABRONZ.search(linha):
            continue
        agente = m.group(3).strip()
        recentes.append(
            {
                "linha": linha.strip(),
                "timestamp": momento.isoformat(),
                "agente": agente,
                "mesmo_agente": mesmo_agente(agente, agente_atual),
            }
        )
    return recentes


def montar_checagem_pc(
    tasks_path: Path | None,
    registro_path: Path | None,
    agente_atual: str,
    tasks_texto: str | None = None,
    registro_texto: str | None = None,
) -> dict[str, Any]:
    bloqueios: list[str] = []
    in_progress = None
    if tasks_texto is None and tasks_path is not None:
        tasks_texto = ler_texto(tasks_path)
    if tasks_texto is not None:
        in_progress = analisar_in_progress(tasks_texto)
        if in_progress and in_progress.get("valido") and in_progress.get("fresca"):
            if not mesmo_agente(in_progress["agente"], agente_atual):
                quando = formatar_quando(parse_iso(in_progress["timestamp"]))
                bloqueios.append(
                    "Trava IN_PROGRESS de {agente}, de {quando}: {desc}. "
                    "Outro assistente está no Pizzabronz ou no projeto pizza. "
                    "Junte o trabalho dele ou pergunte ao Bronza antes de publicar. "
                    "Para publicar mesmo assim, só com o ok escrito do Bronza e --forcar --ok-bronza \"...\".".format(
                        agente=in_progress["agente"],
                        quando=quando,
                        desc=in_progress["descricao"] or "sem descrição",
                    )
                )
        elif in_progress and not in_progress.get("valido"):
            bloqueios.append(
                "Achei uma linha IN_PROGRESS no TASKS.md, mas a data não deu para ler: "
                f"{in_progress['linha']}. Confira a trava ou pergunte ao Bronza."
            )

    registro_recente: list[dict[str, Any]] = []
    if registro_texto is None and registro_path is not None:
        registro_texto = ler_texto(registro_path)
    if registro_texto is not None:
        registro_recente = analisar_registro(registro_texto, agente_atual)
        for item in registro_recente:
            if item["mesmo_agente"]:
                continue
            quando = formatar_quando(parse_iso(item["timestamp"]))
            bloqueios.append(
                "Nas últimas 2 horas, {agente} escreveu sobre o Pizzabronz no Registro, às {quando}: "
                "{linha}. Junte o trabalho dele ou pergunte ao Bronza antes de publicar. "
                "Para publicar mesmo assim, só com o ok escrito do Bronza e --forcar --ok-bronza \"...\".".format(
                    agente=item["agente"],
                    quando=quando,
                    linha=item["linha"],
                )
            )

    return {
        "gerado_em": agora().isoformat(),
        "agente_leitor": agente_atual,
        "tasks_path": str(tasks_path) if tasks_path else None,
        "registro_path": str(registro_path) if registro_path else None,
        "in_progress": in_progress,
        "registro_recente": registro_recente,
        "bloqueios": bloqueios,
        "ok": not bloqueios,
    }


def checagem_ainda_valida(dados: dict[str, Any]) -> bool:
    momento = parse_iso(str(dados.get("gerado_em") or ""))
    if momento is None:
        return False
    return idade(momento) <= CHECAGEM_MAX


def mensagem_vercel(
    deploy: dict[str, Any],
    head: str,
    motivo: str,
) -> str:
    criado = created_do_deploy(deploy)
    quando = formatar_quando(criado) if criado else "horário desconhecido"
    sha = extrai_sha_deploy(deploy) or "commit não informado"
    agente = agente_do_deploy(deploy)
    origem = agente or f"conta {criador_do_deploy(deploy)}"
    ident = deploy.get("id") or deploy.get("uid") or deploy.get("url") or "sem id"
    return (
        f"O último deploy de produção tem menos de 2 horas. Foi publicado às {quando} "
        f"por {origem} (deploy {ident}, commit {sha}). {motivo} "
        f"O HEAD local é {head}. Junte o trabalho ou pergunte ao Bronza antes de publicar. "
        "Para publicar mesmo assim, só com o ok escrito do Bronza e --forcar --ok-bronza \"...\"."
    )


def avaliar_vercel(deploy: dict[str, Any] | None, head: str) -> str | None:
    if not deploy:
        return (
            "Não consegui ler o último deploy de produção na Vercel. "
            "Passe --ultimo-deploy com o JSON, autentique a CLI da Vercel, ou defina VERCEL_TOKEN. "
            "Sem essa checagem, a publicação é recusada."
        )
    criado = created_do_deploy(deploy)
    if criado is None:
        return mensagem_vercel(
            deploy,
            head,
            "Não deu para ler a data do deploy, então não dá para confirmar que é seguro.",
        )
    if not fresca(criado):
        return None
    sha = extrai_sha_deploy(deploy)
    if not sha:
        return mensagem_vercel(
            deploy,
            head,
            "O deploy não traz o commit, então não dá para confirmar que é o mesmo HEAD local.",
        )
    if mesmo_commit(sha, head):
        return None
    return mensagem_vercel(
        deploy,
        head,
        f"O commit do deploy ({sha}) é diferente do HEAD local.",
    )


def _redige(texto: str) -> str:
    texto = re.sub(r"(?i)(authorization:\s*bearer\s+)\S+", r"\1[redigido]", texto)
    texto = re.sub(r"(?i)(VERCEL_TOKEN=)\S+", r"\1[redigido]", texto)
    texto = re.sub(r"(?i)(--token\s+)\S+", r"\1[redigido]", texto)
    return texto


def buscar_deploy_api() -> dict[str, Any] | None:
    token = os.environ.get("VERCEL_TOKEN")
    if not token:
        return None
    url = (
        "https://api.vercel.com/v6/deployments"
        f"?projectId={PROJETO_ID}&target=production&limit=10&state=READY&teamId={TIME_ID}"
    )
    pedido = Request(url, headers={"Authorization": "Bearer " + token, "Accept": "application/json"})
    try:
        with urlopen(pedido, timeout=30) as resp:
            dados = json.loads(resp.read().decode("utf-8"))
    except (HTTPError, URLError, TimeoutError, json.JSONDecodeError) as exc:
        raise RuntimeError(_redige(f"A API da Vercel falhou: {exc}")) from None
    lista = dados.get("deployments") or []
    if isinstance(lista, dict):
        lista = lista.get("deployments") or []
    return lista[0] if lista else None


def buscar_deploy_cli(cwd: Path) -> dict[str, Any] | None:
    vercel = _achar_vercel()
    if not vercel:
        return None
    cmd = vercel + [
        "ls",
        PROJETO,
        "--scope",
        TIME_SLUG,
        "--environment",
        "production",
        "--format",
        "json",
        "--yes",
        "--non-interactive",
    ]
    try:
        proc = subprocess.run(
            cmd,
            cwd=str(cwd),
            check=False,
            capture_output=True,
            text=True,
            env=_env_sem_vazamento(),
        )
    except OSError:
        return None
    if proc.returncode != 0:
        err = _redige((proc.stderr or proc.stdout or "").strip())
        raise RuntimeError(f"A CLI da Vercel não listou os deploys: {err or 'saída vazia'}")
    try:
        dados = json.loads(proc.stdout)
    except json.JSONDecodeError as exc:
        raise RuntimeError("A CLI da Vercel não devolveu JSON válido na listagem.") from exc
    if isinstance(dados, list):
        lista = dados
    elif isinstance(dados, dict):
        lista = dados.get("deployments") or dados.get("docs") or []
        if isinstance(lista, dict):
            lista = lista.get("deployments") or []
    else:
        lista = []
    pronta = []
    for item in lista:
        if not isinstance(item, dict):
            continue
        alvo = (item.get("target") or item.get("environment") or "production").lower()
        estado = (item.get("state") or item.get("readyState") or "").upper()
        if alvo in ("production", "prod") and estado in ("", "READY"):
            pronta.append(item)
    if pronta:
        return pronta[0]
    return lista[0] if lista else None


def _achar_vercel() -> list[str] | None:
    for nome in ("vercel", "vercel.cmd"):
        caminho = _which(nome)
        if caminho:
            return [caminho]
    npx = _which("npx") or _which("npx.cmd")
    if npx:
        return [npx, "--yes", "vercel"]
    return None


def _which(nome: str) -> str | None:
    from shutil import which

    return which(nome)


def _env_sem_vazamento() -> dict[str, str]:
    env = os.environ.copy()
    env.pop("PYTHONHOME", None)
    return env


def checar_ligacao(cwd: Path) -> str | None:
    """Recusa se a pasta estiver ligada a outro projeto da Vercel.

    Cópia de trabalho (.claude/worktrees/...) não tem o .vercel/ da principal; em
    08/12/2026 a CLI criou ali um projeto novo com o nome da pasta. A publicação
    agora fixa o projeto por variável de ambiente, e esta checagem barra a ligação
    errada antes de tudo.
    """
    arq = cwd / ".vercel" / "project.json"
    if not arq.is_file():
        return None
    try:
        dados = json.loads(arq.read_text(encoding="utf-8-sig"))
    except (OSError, json.JSONDecodeError):
        return f"Não consegui ler {arq}. Apague o arquivo ou copie o da cópia principal."
    if dados.get("projectId") == PROJETO_ID:
        return None
    nome = dados.get("projectName") or dados.get("projectId") or "desconhecido"
    return (
        f"Esta pasta está ligada ao projeto '{nome}' da Vercel, não ao {PROJETO}. "
        f"Publicar daqui iria para o projeto errado. Apague {arq} "
        "ou copie o .vercel/project.json da cópia principal e rode de novo."
    )


def env_publicacao() -> dict[str, str]:
    env = _env_sem_vazamento()
    env["VERCEL_PROJECT_ID"] = PROJETO_ID
    env["VERCEL_ORG_ID"] = TIME_ID
    return env


def carregar_ultimo_deploy(caminho: Path | None, cwd: Path) -> dict[str, Any] | None:
    if caminho is not None:
        dados = json.loads(caminho.read_text(encoding="utf-8-sig"))
        if isinstance(dados, dict) and "deployments" in dados and "id" not in dados and "uid" not in dados:
            lista = dados["deployments"]
            if isinstance(lista, dict):
                lista = lista.get("deployments") or []
            if lista:
                return lista[0]
        if isinstance(dados, list):
            return dados[0]
        if isinstance(dados, dict):
            return dados.get("deployment") or dados
        raise RuntimeError("O arquivo --ultimo-deploy não tem um deploy reconhecível.")
    api = buscar_deploy_api()
    if api:
        return api
    return buscar_deploy_cli(cwd)


def head_local(cwd: Path, forcar_head: str | None) -> str:
    if forcar_head:
        return forcar_head.strip()
    proc = subprocess.run(
        ["git", "rev-parse", "HEAD"],
        cwd=str(cwd),
        check=False,
        capture_output=True,
        text=True,
    )
    if proc.returncode != 0:
        raise RuntimeError(
            "Este diretório não é um repositório git, então não dá para comparar o HEAD "
            "com o último deploy. Rode o script na raiz do clone do Pizzabronz."
        )
    return proc.stdout.strip()


def publicar_vercel(cwd: Path, head: str, agente: str) -> int:
    vercel = _achar_vercel()
    if not vercel:
        print(
            "As checagens passaram, mas a CLI da Vercel não está neste computador. "
            "Publique só depois desta checagem, com o meta do commit e do agente, por exemplo: "
            f"vercel deploy --prod --yes --scope {TIME_SLUG} "
            f"--meta gitCommitSha={head} --meta agente={agente}"
        )
        return EXIT_USO
    cmd = vercel + [
        "deploy",
        "--prod",
        "--yes",
        "--scope",
        TIME_SLUG,
        "--non-interactive",
        "--meta",
        f"gitCommitSha={head}",
        "--meta",
        f"agente={agente}",
    ]
    print(f"Publicando HEAD {head} em produção, agente {agente}.")
    proc = subprocess.run(cmd, cwd=str(cwd), check=False, env=env_publicacao())
    return proc.returncode


def ajuda() -> str:
    return f"""Único caminho para publicar o Pizzabronz em produção.

Uso:
  python scripts/publicar.py
  bash scripts/publicar.sh

Opções:
  --so-checar              Só roda as checagens, não publica
  --sem-pc                 Segue sem ler o Registro e o TASKS.md (PC desligado)
  --checagem ARQUIVO       Usa o JSON gerado no PC (vale por 15 minutos)
  --gerar-checagem [ARQ]   Roda no PC e grava o JSON da checagem local
  --ultimo-deploy ARQUIVO  JSON do último deploy de produção (útil no box)
  --tasks ARQUIVO          TASKS.md alternativo (testes)
  --registro ARQUIVO       Registro alternativo (testes)
  --agente NOME            Quem está publicando (ou env PIZZABRONZ_AGENTE; no Claude Code, Claude).
                           Sem nome, o script recusa
  --head SHA               SHA local (testes)
  --forcar                 Ignora as recusas, só com --ok-bronza
  --ok-bronza TEXTO        O ok escrito do Bronza, obrigatório com --forcar
  --testar                 Roda a simulação da trava falsa e sai
  --ajuda                  Mostra esta ajuda

No computador do Grok Bot, o script não lê o PC sozinho. Gere a checagem no PC
e passe --checagem, ou use --sem-pc. A recusa explica quem publicou ou travou
e o que fazer. --forcar só vale com o ok escrito do Bronza.
"""


def agente_do_ambiente() -> str:
    """PIZZABRONZ_AGENTE manda; o Claude Code se anuncia por CLAUDECODE. Ninguém assina no lugar de outro."""
    nome = (os.environ.get("PIZZABRONZ_AGENTE") or "").strip()
    return nome or ("Claude" if os.environ.get("CLAUDECODE") else "")


def parse_args(argv: list[str]) -> argparse.Namespace:
    p = argparse.ArgumentParser(add_help=False, description="Publicar o Pizzabronz com trava.")
    p.add_argument("--so-checar", action="store_true")
    p.add_argument("--sem-pc", action="store_true")
    p.add_argument("--checagem", type=Path)
    p.add_argument("--gerar-checagem", nargs="?", const="__padrao__", default=None)
    p.add_argument("--ultimo-deploy", type=Path)
    p.add_argument("--tasks", type=Path)
    p.add_argument("--registro", type=Path)
    p.add_argument("--agente", default=agente_do_ambiente())
    p.add_argument("--head")
    p.add_argument("--forcar", action="store_true")
    p.add_argument("--ok-bronza", default="")
    p.add_argument("--testar", action="store_true")
    p.add_argument("--ajuda", "--help", "-h", action="store_true")
    p.add_argument("--cwd", type=Path, default=None)
    return p.parse_args(argv)


def recusar_ou_forcar(mensagens: list[str], args: argparse.Namespace) -> int:
    for msg in mensagens:
        print("RECUSA: " + msg)
    if not mensagens:
        return EXIT_OK
    if args.forcar:
        ok = (args.ok_bronza or "").strip()
        if not ok:
            print(
                "A opção --forcar só pode ser usada com o ok escrito do Bronza. "
                "Passe também --ok-bronza com as palavras dele."
            )
            return EXIT_USO
        print("Seguindo com --forcar, porque há ok escrito do Bronza: " + ok)
        return EXIT_OK
    return EXIT_RECUSA


def caminho_checagem_padrao(cwd: Path) -> Path:
    return cwd / "scripts" / ".checagem-pc.json"


def gerar_checagem(args: argparse.Namespace, cwd: Path) -> int:
    tasks = args.tasks or primeiro_existente(CAMINHOS_TASKS)
    registro = args.registro or primeiro_existente(CAMINHOS_REGISTRO)
    if tasks is None or registro is None:
        print(
            "Não achei o TASKS.md ou o Registro dos assistentes neste computador. "
            "Rode --gerar-checagem no PC do Bronza, com os arquivos acessíveis."
        )
        return EXIT_USO
    dados = montar_checagem_pc(tasks, registro, args.agente)
    destino: Path
    if args.gerar_checagem == "__padrao__":
        destino = caminho_checagem_padrao(cwd)
    else:
        destino = Path(args.gerar_checagem)
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text(json.dumps(dados, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Checagem gravada em {destino}.")
    if dados["bloqueios"]:
        for msg in dados["bloqueios"]:
            print("RECUSA: " + msg)
        return EXIT_RECUSA
    print("A checagem do PC passou.")
    return EXIT_OK


def checar_pc(args: argparse.Namespace, cwd: Path) -> list[str]:
    if args.sem_pc:
        print(
            "Aviso: o PC não foi consultado (--sem-pc). "
            "O script não leu o Registro nem a trava IN_PROGRESS. Siga só se isso for consciente."
        )
        return []
    if args.checagem:
        if not args.checagem.is_file():
            return [f"Não achei o arquivo de checagem {args.checagem}."]
        dados = json.loads(args.checagem.read_text(encoding="utf-8-sig"))
        if not checagem_ainda_valida(dados):
            return [
                f"A checagem {args.checagem} tem mais de 15 minutos ou está sem data. "
                "Gere de novo no PC com --gerar-checagem e rode outra vez."
            ]
        return list(dados.get("bloqueios") or [])
    if args.tasks or args.registro or pc_acessivel():
        tasks = args.tasks or primeiro_existente(CAMINHOS_TASKS)
        registro = args.registro or primeiro_existente(CAMINHOS_REGISTRO)
        faltando = []
        if tasks is None:
            faltando.append("TASKS.md")
        if registro is None:
            faltando.append("Registro dos assistentes")
        if faltando:
            return [
                "O PC parece acessível, mas faltou ler: "
                + ", ".join(faltando)
                + ". Passe --tasks e --registro, ou use --sem-pc se o arquivo não estiver disponível."
            ]
        return list(montar_checagem_pc(tasks, registro, args.agente)["bloqueios"])
    return [
        "O PC do Bronza não está acessível daqui, então o script não leu o Registro "
        "nem a trava IN_PROGRESS. Rode --gerar-checagem no PC e passe --checagem, "
        "ou siga só com --sem-pc se o PC estiver desligado."
    ]


def rodar(argv: list[str]) -> int:
    args = parse_args(argv)
    if args.ajuda:
        print(ajuda())
        return EXIT_OK
    if args.testar:
        return rodar_testes()
    if not normaliza_agente(args.agente):
        print("RECUSA: falta dizer quem publica. Passe --agente NOME ou defina PIZZABRONZ_AGENTE.")
        return EXIT_USO
    cwd = (args.cwd or repo_raiz()).resolve()
    if args.gerar_checagem is not None:
        return gerar_checagem(args, cwd)

    ligacao = checar_ligacao(cwd)
    if ligacao:
        print("RECUSA: " + ligacao)
        return EXIT_USO

    mensagens: list[str] = []
    try:
        head = head_local(cwd, args.head)
    except RuntimeError as exc:
        print(str(exc))
        return EXIT_USO

    try:
        deploy = carregar_ultimo_deploy(args.ultimo_deploy, cwd)
        recusa_v = avaliar_vercel(deploy, head)
        if recusa_v:
            mensagens.append(recusa_v)
        elif deploy:
            criado = created_do_deploy(deploy)
            extra = ""
            if criado:
                extra = f", de {formatar_quando(criado)}"
            sha = extrai_sha_deploy(deploy) or "sem commit no meta"
            print(
                f"Último deploy de produção: {deploy.get('id') or deploy.get('url')} "
                f"({sha}{extra}). Checagem da Vercel passou."
            )
    except (RuntimeError, OSError, json.JSONDecodeError) as exc:
        mensagens.append(_redige(str(exc)))

    mensagens.extend(checar_pc(args, cwd))
    resultado = recusar_ou_forcar(mensagens, args)
    if resultado != EXIT_OK:
        return resultado
    if args.so_checar:
        print(f"Checagens passaram. HEAD local: {head}. Nenhuma publicação foi feita.")
        return EXIT_OK
    return publicar_vercel(cwd, head, args.agente)


def _escrever(caminho: Path, texto: str) -> None:
    caminho.write_text(texto, encoding="utf-8")


def rodar_testes() -> int:
    """Simula uma trava falsa fresca e confirma a recusa; depois tira a trava."""
    agora_iso = agora().isoformat()
    head = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
    falhas = 0

    def checar(titulo: str, esperado: int, **kwargs: Any) -> None:
        nonlocal falhas
        with tempfile.TemporaryDirectory() as tmp:
            base = Path(tmp)
            tasks = base / "TASKS.md"
            registro = base / "Registro.md"
            deploy = base / "deploy.json"
            _escrever(tasks, kwargs.get("tasks", "# TASKS.md — pizza\n\n## Contexto\n"))
            _escrever(registro, kwargs.get("registro", "2026-12-05 10:00 | Grok | pasta | arq | nota sem o site\n"))
            _escrever(deploy, json.dumps(kwargs.get("deploy_obj"), ensure_ascii=False))
            cmd = [
                "--so-checar",
                "--tasks",
                str(tasks),
                "--registro",
                str(registro),
                "--ultimo-deploy",
                str(deploy),
                "--head",
                kwargs.get("head", head),
                "--agente",
                kwargs.get("agente", "Grok"),
                "--cwd",
                str(base),
            ]
            if kwargs.get("sem_pc"):
                cmd.append("--sem-pc")
            if kwargs.get("forcar"):
                cmd.append("--forcar")
            if kwargs.get("ok_bronza") is not None:
                cmd.extend(["--ok-bronza", kwargs["ok_bronza"]])
            codigo = rodar(cmd)
            ok = codigo == esperado
            marca = "ok" if ok else "FALHOU"
            print(f"[{marca}] {titulo} (saiu {codigo}, esperado {esperado})")
            if not ok:
                falhas += 1

    deploy_antigo = {
        "id": "dpl_antigo",
        "created": int((agora() - timedelta(hours=9)).timestamp() * 1000),
        "state": "READY",
        "target": "production",
        "meta": {"gitCommitSha": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"},
        "creator": {"username": "bronza"},
    }
    deploy_fresco_outro = {
        "id": "dpl_fresco",
        "created": int(agora().timestamp() * 1000),
        "state": "READY",
        "target": "production",
        "meta": {"gitCommitSha": "cccccccccccccccccccccccccccccccccccccccc", "agente": "Codex"},
        "creator": {"username": "bronza"},
    }
    deploy_fresco_mesmo = {
        "id": "dpl_mesmo",
        "created": int(agora().timestamp() * 1000),
        "state": "READY",
        "target": "production",
        "meta": {"gitCommitSha": head, "agente": "Grok"},
        "creator": {"username": "bronza"},
    }
    tasks_trava = (
        f"IN_PROGRESS|{agora_iso}|Codex|teste da trava de publicação do Pizzabronz\n"
        "# TASKS.md — pizza\n\n## Contexto\n"
    )
    tasks_limpa = "# TASKS.md — pizza\n\n## Contexto\n"
    registro_limpo = "2026-12-05 10:00 | Codex | outra pasta | arq | trabalho que não cita o site\n"
    registro_fresco = (
        agora().strftime("%Y-%m-%d %H:%M")
        + " | Codex | Vercel/Pizzabronz | produção | publicou um commit de teste\n"
    )

    print("=== Teste obrigatório: trava falsa fresca ===")
    checar(
        "recusa com IN_PROGRESS falsa e fresca de outro agente",
        EXIT_RECUSA,
        tasks=tasks_trava,
        registro=registro_limpo,
        deploy_obj=deploy_antigo,
    )
    checar(
        "passaria depois de tirar a trava falsa",
        EXIT_OK,
        tasks=tasks_limpa,
        registro=registro_limpo,
        deploy_obj=deploy_antigo,
    )
    print("=== Outras checagens ===")
    checar(
        "recusa com Registro fresco de outro agente sobre o Pizzabronz",
        EXIT_RECUSA,
        tasks=tasks_limpa,
        registro=registro_fresco,
        deploy_obj=deploy_antigo,
    )
    checar(
        "recusa com deploy fresco de outro commit",
        EXIT_RECUSA,
        tasks=tasks_limpa,
        registro=registro_limpo,
        deploy_obj=deploy_fresco_outro,
    )
    checar(
        "passa com deploy fresco do mesmo HEAD",
        EXIT_OK,
        tasks=tasks_limpa,
        registro=registro_limpo,
        deploy_obj=deploy_fresco_mesmo,
    )
    checar(
        "--forcar sem ok escrito do Bronza",
        EXIT_USO,
        tasks=tasks_trava,
        registro=registro_limpo,
        deploy_obj=deploy_antigo,
        forcar=True,
        ok_bronza="",
    )
    checar(
        "--forcar com ok escrito passa por cima da trava",
        EXIT_OK,
        tasks=tasks_trava,
        registro=registro_limpo,
        deploy_obj=deploy_antigo,
        forcar=True,
        ok_bronza="pode forçar a publicação desta vez",
    )

    # PC ausente, sem --sem-pc, com deploy antigo: precisa recusar.
    with tempfile.TemporaryDirectory() as tmp:
        base = Path(tmp)
        deploy = base / "deploy.json"
        _escrever(deploy, json.dumps(deploy_antigo))
        codigo = rodar(
            [
                "--so-checar",
                "--ultimo-deploy",
                str(deploy),
                "--head",
                head,
                "--agente",
                "Grok",
                "--cwd",
                str(base),
            ]
        )
        ok = codigo == EXIT_RECUSA
        print(f"[{'ok' if ok else 'FALHOU'}] recusa se o PC estiver fora e não houver --sem-pc (saiu {codigo}, esperado {EXIT_RECUSA})")
        if not ok:
            falhas += 1
        codigo2 = rodar(
            [
                "--so-checar",
                "--sem-pc",
                "--ultimo-deploy",
                str(deploy),
                "--head",
                head,
                "--agente",
                "Grok",
                "--cwd",
                str(base),
            ]
        )
        ok2 = codigo2 == EXIT_OK
        print(f"[{'ok' if ok2 else 'FALHOU'}] com --sem-pc e deploy antigo, passaria (saiu {codigo2}, esperado {EXIT_OK})")
        if not ok2:
            falhas += 1

    # Pasta ligada a outro projeto da Vercel: para antes de tudo, mesmo com --forcar.
    for titulo, proj_id, esperado in (
        ("recusa pasta ligada a outro projeto da Vercel, mesmo com --forcar", "prj_outro", EXIT_USO),
        ("passa com a pasta ligada ao projeto pizzabronz", PROJETO_ID, EXIT_OK),
    ):
        with tempfile.TemporaryDirectory() as tmp:
            base = Path(tmp)
            (base / ".vercel").mkdir()
            _escrever(
                base / ".vercel" / "project.json",
                json.dumps({"projectId": proj_id, "orgId": TIME_ID, "projectName": "x"}),
            )
            deploy = base / "deploy.json"
            _escrever(deploy, json.dumps(deploy_antigo))
            codigo = rodar(
                ["--so-checar", "--sem-pc", "--ultimo-deploy", str(deploy), "--head", head,
                 "--agente", "Grok", "--cwd", str(base), "--forcar", "--ok-bronza", "teste"]
            )
            ok = codigo == esperado
            print(f"[{'ok' if ok else 'FALHOU'}] {titulo} (saiu {codigo}, esperado {esperado})")
            if not ok:
                falhas += 1
    # Quem publica: o nome vem de quem chama, e sem nome o script para antes de consultar a Vercel.
    guardado = {k: os.environ.pop(k, None) for k in ("PIZZABRONZ_AGENTE", "CLAUDECODE")}
    try:
        casos = [("sem nome, recusa", rodar(["--so-checar", "--sem-pc", "--head", head]) == EXIT_USO)]
        os.environ["CLAUDECODE"] = "1"
        casos.append(("no Claude Code, o nome é Claude", parse_args([]).agente == "Claude"))
        os.environ["PIZZABRONZ_AGENTE"] = "Codex"
        casos.append(("PIZZABRONZ_AGENTE vale mais que o Claude Code", parse_args([]).agente == "Codex"))
    finally:
        for k, v in guardado.items():
            os.environ.pop(k, None)
            if v is not None:
                os.environ[k] = v
    for titulo, passou in casos:
        print(f"[{'ok' if passou else 'FALHOU'}] {titulo}")
        falhas += 0 if passou else 1
    if env_publicacao().get("VERCEL_PROJECT_ID") != PROJETO_ID:
        print("[FALHOU] a publicação não fixa o projeto pizzabronz")
        falhas += 1
    else:
        print("[ok] a publicação fixa o projeto pizzabronz por variável de ambiente")

    if falhas:
        print(f"Testes com falha: {falhas}")
        return EXIT_USO
    print("Todos os testes da trava passaram.")
    return EXIT_OK


if __name__ == "__main__":
    sys.exit(rodar(sys.argv[1:]))
