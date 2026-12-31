"""Dependency rules shared by offline installation and skill migration."""

ASSET_CALL = 'Call the Skill tool for "sugar-assets".'


def calls_assets(text):
    return ASSET_CALL in text.splitlines()


def resolve_skills(graph, roots, optional=False):
    done, active = [], set()
    def visit(name):
        if name not in graph or name in active:
            raise ValueError(f'Missing or cyclic dependency: {name}')
        if name in done:
            return
        active.add(name)
        for key in (['required','optional'] if optional else ['required']):
            for dep in graph[name].get(key, []):
                visit(dep)
        active.remove(name)
        done.append(name)
    for name in roots:
        visit(name)
    return done


from pathlib import Path
import os,stat
def personal_skills():
    return Path.home()/'.agents/skills'


def guard_skill_path(path):
    """Reject links before resolving, including broken links and Windows junctions."""
    for p in [*reversed(path.parents),path]:
        if p.is_symlink() or (os.path.lexists(p) and getattr(p.lstat(),'st_file_attributes',0) & stat.FILE_ATTRIBUTE_REPARSE_POINT):
            raise ValueError(f'Refusing link or directory junction {p}')


def canonical_destination(path):
    path=Path(os.path.abspath(path.expanduser()))
    legacy=[Path.home()/'.codex/skills']
    if os.getenv('CODEX_HOME'):
        legacy.append(Path(os.environ['CODEX_HOME']).expanduser()/'skills')
    if path in [Path(os.path.abspath(p)) for p in legacy]:
        return personal_skills()
    return path


def check_legacy_entry(name, destination):
    """Report duplicate discovery entries without following or deleting them."""
    if Path(os.path.abspath(destination)) != personal_skills():
        return
    roots=[Path.home()/'.codex/skills']
    if os.getenv('CODEX_HOME'):
        roots.append(Path(os.environ['CODEX_HOME']).expanduser()/'skills')
    for root in roots:
        p=root/name
        if root!=personal_skills() and os.path.lexists(p):
            raise ValueError(f'Legacy directory still contains skill entry {p}; move it out for backup before installing to .agents/skills')
