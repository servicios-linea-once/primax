#!/usr/bin/env python3
"""Bootstrap local PrimaxUI. Python 3.12+. Sin red ni ejecución de skills."""
import argparse, hashlib, json, os, re, shutil, subprocess, sys, unicodedata
from pathlib import Path
from collections import defaultdict

PREFIX = 'primaxui-'
MARK = '<!-- primaxui-skills-generated -->'
# Plan por fase: una primaria y hasta dos complementarias; no activación automática.
def roles(pid, title):
    group = pid.split('.')[0]
    t = unicodedata.normalize('NFKD', title.lower()).encode('ascii','ignore').decode()
    if group == 'CFG':
        n = int(pid.split('.')[1])
        if n in (2,20,21,23): return ['security','architecture','code-review']
        if n == 24: return ['memory','phase-manager','security']
        if n in (16,17,18,19): return ['testing','accessibility','code-review']
        if n == 22: return ['release','security','testing']
        if n in (1,3,25): return ['architecture','phase-manager','security']
        if n in (12,13): return ['design-system','architecture','testing']
        return ['architecture','testing','phase-manager']
    if group in ('DS','THEME'): return ['design-system','accessibility','testing']
    if group in ('HEAD','ENG'): return ['headless','testing','accessibility' if group=='HEAD' else 'architecture']
    if group == 'ICON' or group == 'ICOMP': return ['icon-engine','security','testing']
    if group in ('ENT','DATA','EDIT','CHART','LATAM','LAR'): return ['enterprise','testing','security' if group in ('EDIT','LAR','LATAM') else 'performance']
    if group in ('BLOCK','TPL','PAGE','DASH'): return ['design-system','component','accessibility']
    if group == 'REL': return ['release','security','code-review']
    if group == 'FUT': return ['architecture','phase-manager','testing']
    if group == 'TOOLS':
        if 'documentaci' in t or 'docs' in t: return ['documentation','testing','code-review']
        if 'mcp' in t or 'agent' in t: return ['architecture','security','memory']
        return ['architecture','testing','security']
    if group in ('NAV','OVER','FORM'): return ['component','accessibility','testing']
    if any(x in t for x in ('table','grid','virtual','chart','pivot','spreadsheet')): return ['enterprise','performance','testing']
    if group in ('SVC','CHAT'): return ['component','security','testing']
    return ['component','testing','accessibility']

KEYWORDS={
'architecture':'architecture planning brainstorm research search-first design-pattern typescript vue nuxt vite', 'component':'vue nuxt frontend component typescript', 'headless':'vue typescript headless a11y accessibility', 'design-system':'tailwind css frontend ui ux design responsive', 'icon-engine':'svg icon security typescript', 'enterprise':'data table grid laravel php inertia api backend chart', 'testing':'test testing tdd vitest playwright debugging', 'security':'security secret guard audit secure', 'accessibility':'accessibility a11y wcag aria', 'performance':'performance optimization virtual bundle', 'documentation':'documentation docs humanizer writing', 'memory':'memory context compression token handoff', 'phase-manager':'planning plan agent skill workflow git', 'code-review':'review verification quality', 'release':'git github ci release deploy changelog'}
def hints(names, selected):
    keys=set(' '.join(KEYWORDS[x] for x in selected).split())
    return [n for n in names if keys.intersection(re.split('[^a-z0-9-]+|(?<=\\w)-(?=\\w)',n.lower())) or any('-' in k and k in n.lower() for k in keys)][:6]

def phases_from(path):
    phases=re.findall(r'^\s*-\s*\[([A-Z]+\.\d+)\s+—\s+([^\]]+)\]\(([^)]+)\)',path.read_text(encoding='utf-8-sig'),re.M)
    if not phases or len({x[0] for x in phases})!=len(phases): raise RuntimeError('Índice ausente o IDs duplicados')
    return phases

def render_plan(phases, own, external, issues):
    lines=['# PrimaxUI — Plan de skills por fase',MARK,'',f'Fases: {len(phases)}. Skills propias verificadas: {len(own)}. Skills globales enlazadas en ambas rutas: {len(external)}.', 'Cada fila propone una primaria y dos complementarias. Seleccionar 1–3 según la tarea, no activar todas. Las externas son candidatas por nombre: revisar contenido, procedencia y compatibilidad. No autorizan ejecución de scripts.', '', 'Antes de cada fase: comprobar dependencias, resolver preguntas pendientes, reservar rama/worktree. TDD cuando aplique, pruebas, revisión y auditoría aplicable; registrar commit, PROGRESS, HANDOFF y SLM solo si verificado.', '', '| Fase | Trabajo | Primaria | Complementarias | Candidatas externas |', '|---|---|---|---|---|']
    for pid,title,_ in phases:
        r=roles(pid,title)
        def fmt(x): return '`'+PREFIX+x+'`'+(' (pendiente)' if PREFIX+x not in own else '')
        lines.append(f'| {pid} | {title.replace("|","/")} | {fmt(r[0])} | {", ".join(map(fmt,r[1:]))} | {", ".join("`"+n+"`" for n in hints(external,r)) or "—"} |')
    lines+=['','## Incidencias', '', *(['- '+x for x in issues] or ['- Ninguna registrada por este generador.'])]
    return '\n'.join(lines)+'\n'

def link(p): return p.is_symlink() or getattr(p,'is_junction',lambda:False)()
def lex(p): return os.path.lexists(p)
def safe_dir(p):
    if link(p) or (lex(p) and not p.is_dir()): raise RuntimeError(f'Directorio no seguro: {p}')
    p.mkdir(exist_ok=True)
def safe_file(p):
    if link(p) or (lex(p) and not p.is_file()): raise RuntimeError(f'Archivo no seguro: {p}')
def fingerprint(root):
    # No recorrer enlaces internos; la revisión humana sigue siendo obligatoria.
    h=hashlib.sha256()
    for p in sorted(root.rglob('*'),key=lambda x:x.relative_to(root).as_posix()):
        if link(p): raise RuntimeError('Contiene enlaces internos; requiere revisión manual')
        if p.is_file():
            h.update(p.relative_to(root).as_posix().encode()+b'\0')
            with p.open('rb') as f:
                for chunk in iter(lambda:f.read(65536),b''): h.update(chunk)
            h.update(b'\0')
        elif not p.is_dir(): raise RuntimeError('Contiene entrada no regular')
    return h.hexdigest()
def junction(dst,src):
    if os.name=='nt':
        env=dict(os.environ,PX_LINK=str(dst),PX_TARGET=str(src))
        subprocess.run(['powershell.exe','-NoProfile','-NonInteractive','-Command','New-Item -ItemType Junction -Path $env:PX_LINK -Target $env:PX_TARGET -ErrorAction Stop | Out-Null'],env=env,check=True)
    else: dst.symlink_to(src,target_is_directory=True)
def append_ignore(path,patterns):
    safe_file(path)
    old=path.read_text(encoding='utf-8') if path.exists() else ''
    new=[x for x in patterns if x not in old.splitlines()]
    if new:
        with path.open('a',encoding='utf-8') as f: f.write('\n# PrimaxUI: configuración local\n'+'\n'.join(new)+'\n')

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--project',type=Path,default=Path.cwd())
    parser.add_argument('--apply',action='store_true')
    parser.add_argument('--extra-root',type=Path,action='append',default=[])
    parser.add_argument('--accept-changes',action='store_true',help='Aceptar cambios de huellas tras revisar las skills globales')
    a=parser.parse_args(); project=a.project.resolve(); phases=phases_from(project/'PRIMAXUI_MASTER_PLAN.md')
    own={d.name:d for d in sorted((Path(__file__).resolve().parent/'skills').iterdir()) if d.is_dir() and (d/'SKILL.md').is_file()}
    if len(own)!=15: raise RuntimeError('Paquete incompleto: se esperaban 15 skills propias')
    home=Path.home(); roots=[home/x for x in ('.agents/skills','.codex/skills','.claude/skills','.gemini/config/skills','.gemini/antigravity/skills','.gemini/antigravity-cli/skills','.config/agents/skills')]
    for k in ('CODEX_HOME','CLAUDE_CONFIG_DIR'):
        if os.environ.get(k): roots.append(Path(os.environ[k])/'skills')
    roots=list(dict.fromkeys(x.expanduser().resolve() for x in roots+a.extra_root))
    found=defaultdict(dict); issues=[]
    for root in roots:
        print(('OK ' if root.is_dir() else 'NO ')+str(root))
        if not root.is_dir(): continue
        try:
            for d in sorted(root.iterdir()):
                if not d.is_dir() or not (d/'SKILL.md').is_file(): continue
                if not re.fullmatch('[A-Za-z0-9][A-Za-z0-9._-]*',d.name): issues.append('Nombre no compatible: '+d.name); continue
                src=d.resolve()
                if src==project or project in src.parents or src in project.parents: issues.append('Origen dentro o antecesor del proyecto: '+d.name); continue
                found[d.name.casefold()][src]=d.name
        except OSError as e: issues.append('Raíz no legible: '+root.name+' ('+type(e).__name__+')')
    external={}; lock={}
    for key,variants in sorted(found.items()):
        if key in own: issues.append('Nombre reservado por PrimaxUI: '+key); continue
        if len(variants)!=1: issues.append('Colisión global: '+key); print('COLISIÓN:',key,*map(str,variants)); continue
        src,name=next(iter(variants.items()))
        try: digest=fingerprint(src)
        except (RuntimeError,OSError) as e: issues.append('No verificable: '+name+' ('+type(e).__name__+')'); continue
        external[name]=src; lock[name]={'path':str(src),'sha256':digest}
        print('CANDIDATA',name,digest,src)
    local_lock=project/'.primaxui-skills.local.json'; safe_file(local_lock)
    previous=json.loads(local_lock.read_text(encoding='utf-8')) if local_lock.exists() else None
    changes=previous is not None and previous!=lock
    if changes:
        print('AVISO: inventario/huellas globales cambiaron; revisar y usar --accept-changes solo tras aprobación.')
        for name in sorted(set(previous)-set(lock)):
            issues.append('Skill ya no inventariada: '+name+'; revisar enlace anterior manualmente')
    if not external: issues.append('No se detectaron skills globales sin conflicto; revisar rutas locales.')
    print(f'Fases: {len(phases)} | propias: {len(own)} | globales candidatas: {len(external)}')
    for i in issues: print('PENDIENTE:',i)
    if not a.apply: print('Vista previa sin cambios.'); return 0
    if changes and not a.accept_changes: raise RuntimeError('Inventario modificado: no se aplica sin revisión')
    plan=project/'PLAN_SKILLS.md'; safe_file(plan)
    if plan.exists() and MARK not in plan.read_text(encoding='utf-8'): raise RuntimeError('PLAN_SKILLS.md no generado: no se sobrescribe')
    policy=project/'POLITICA_SKILLS.md'; safe_file(policy)
    policy_src=Path(__file__).resolve().parent/'POLITICA_SKILLS.md'
    if policy.exists() and policy.read_bytes()!=policy_src.read_bytes(): issues.append('POLITICA_SKILLS.md existente difiere; revisar manualmente')
    elif not policy.exists(): shutil.copyfile(policy_src,policy)
    locations=[project/'.agents'/'skills',project/'.claude'/'skills']
    for d in locations: safe_dir(d.parent);safe_dir(d)
    append_ignore(project/'.gitignore',['/.primaxui-skills.local.json'])
    for d in locations:
        append_ignore(d/'.gitignore',['/'+n for n in external if not lex(d/n) or (link(d/n) and (d/n).resolve()==external[n])])
    verified_own=[];verified_ext=[]
    for name,src in own.items():
        good=True
        for d in locations:
            dst=d/name
            try:
                if not lex(dst): shutil.copytree(src,dst)
                if link(dst) or not dst.is_dir() or fingerprint(dst)!=fingerprint(src): raise RuntimeError('Contenido existente distinto')
            except (OSError,RuntimeError) as e: good=False;issues.append(f'{d.parent.name}/{name}: propia no verificada ({type(e).__name__})')
        if good: verified_own.append(name)
    for name,src in external.items():
        good=True
        for d in locations:
            dst=d/name
            try:
                if not lex(dst): junction(dst,src)
                if not link(dst) or dst.resolve()!=src or fingerprint(src)!=lock[name]['sha256']: raise RuntimeError('Destino o huella diferente')
            except (OSError,RuntimeError,subprocess.CalledProcessError) as e: good=False;issues.append(f'{d.parent.name}/{name}: enlace no verificado ({type(e).__name__})')
        if good: verified_ext.append(name)
    local_lock.write_text(json.dumps(lock,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
    plan.write_text(render_plan(phases,verified_own,verified_ext,issues),encoding='utf-8')
    print(f'Propias verificadas: {len(verified_own)}/15; globales: {len(verified_ext)}/{len(external)}; plan: {plan}')
    for i in issues: print('PENDIENTE:',i)
    print('Reiniciar agentes y verificar reconocimiento. No se ejecutaron scripts de skills ni se alteró PROGRESS.md.')
    return 2 if issues or not external else 0
if __name__=='__main__':
    try: sys.exit(main())
    except (RuntimeError,OSError,ValueError) as e: sys.exit(str(e))
