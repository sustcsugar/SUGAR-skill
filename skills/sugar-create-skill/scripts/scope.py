"""Manage local skill scopes. Preview unless --apply is supplied."""
import argparse
import hashlib
import json
import os
from pathlib import Path, PureWindowsPath
import re
import shutil
import stat
import sys
import tempfile

from suite_dependencies import calls_assets, resolve_skills, personal_skills, check_legacy_entry

SCOPES = ('project', 'personal', 'suite')
DEFAULTS = dict(default_scope='ask', project_path='.agents/skills',
                personal_path='.agents/skills', suite_root='auto')


def config_path():
    override = os.getenv('SUGAR_CONFIG_HOME')
    if override:
        return Path(override).expanduser()/'config.json'
    return Path.home()/'.sugar/config.json'


def legacy_config_path():
    home = Path.home()
    if sys.platform == 'win32':
        base = Path(os.getenv('APPDATA') or home/'AppData/Roaming')
    elif sys.platform == 'darwin':
        base = home/'Library/Application Support'
    else:
        base = Path(os.getenv('XDG_CONFIG_HOME') or home/'.config')
        if not base.is_absolute():
            base = home/'.config'
    return base/'SUGAR/config.json'


def migrate_config(dest, apply):
    if os.getenv('SUGAR_CONFIG_HOME'):
        raise ValueError('SUGAR_CONFIG_HOME is active; unset it before migrating the default configuration')
    old = legacy_config_path()
    guard(old)
    if not old.exists():
        print('No legacy configuration to migrate')
        return
    if dest.exists():
        raise ValueError('Both configurations exist; review them first. No files were overwritten or deleted.')
    raw = old.read_bytes()
    data = json.loads(raw.decode('utf-8'))
    if not isinstance(data, dict):
        raise ValueError('Legacy configuration must be a JSON object')
    validate({**DEFAULTS, **data.get('skill_creation', {})})
    print('Migrate the legacy personal configuration to ~/.sugar/config.json; delete the legacy file after validation')
    if not apply:
        return
    dest.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    with dest.open('xb') as output:
        output.write(raw)
        output.flush()
        os.fsync(output.fileno())
    if dest.read_bytes() != raw or old.read_bytes() != raw:
        raise ValueError('Configuration validation failed; legacy file retained')
    old.unlink()


def relative(value, *, parent=False):
    if (not isinstance(value, str) or not value.strip() or PureWindowsPath(value).anchor
            or ':' in value or '\\' in value or not Path(value).parts
            or any(part != '..' and part.endswith((' ', '.')) for part in Path(value).parts)
            or (not parent and '..' in Path(value).parts)):
        raise ValueError('Use a relative directory separated by /')
    return Path(value)


def guard(path):
    for entry in [*reversed(path.parents), path]:
        if entry.is_symlink() or (os.path.lexists(entry) and
                getattr(entry.lstat(), 'st_file_attributes', 0) & stat.FILE_ATTRIBUTE_REPARSE_POINT):
            raise ValueError(f'Refusing link or reparse point {entry.name}')


def read_json(path):
    guard(path)
    data = json.loads(path.read_text(encoding='utf8'))
    if not isinstance(data, dict):
        raise ValueError('Configuration and registry must be JSON objects')
    return data


def save_json(path, data):
    guard(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as f:
        tmp = Path(f.name)
    try:
        tmp.write_bytes((json.dumps(data, ensure_ascii=False, indent=2)+'\n').encode())
        tmp.replace(path)
    finally:
        tmp.unlink(missing_ok=True)


def is_suite(root):
    return ((root/'skills.json').is_file() and (root/'skills').is_dir()
            and (root/'tools/check.py').is_file())


def suite_root(project, settings):
    location = settings['suite_root']
    if os.getenv('SUGAR_ROOT'):
        root = Path(os.environ['SUGAR_ROOT']).expanduser().resolve()
    elif location != 'auto':
        root = (Path.home()/relative(location, parent=True)).resolve()
    else:
        for root in (project, *project.parents, *Path(__file__).resolve().parents):
            if is_suite(root):
                return root
        raise ValueError('SUGAR source not found; set SUGAR_ROOT or use config --suite-root')
    if not is_suite(root):
        raise ValueError('Suite directory is missing skills.json, skills, or tools/check.py')
    return root


def configure(args, path, data, settings):
    for key in DEFAULTS:
        value = getattr(args, key)
        if value is not None:
            settings[key] = value
    if settings['suite_root'] != 'auto' and args.suite_root is not None:
        if args.suite_root != '.':
            relative(args.suite_root, parent=True)
        root = Path(args.suite_root).resolve()
        if not is_suite(root):
            raise ValueError('Specify a valid SUGAR source root')
        try:
            settings['suite_root'] = Path(os.path.relpath(root, Path.home())).as_posix()
        except ValueError:
            raise ValueError('Across drives, use auto and set the suite location with SUGAR_ROOT') from None
    validate(settings)
    data['skill_creation'] = settings
    print(json.dumps(data, ensure_ascii=False, indent=2))
    if args.apply:
        save_json(path, data)


def validate(settings):
    if settings['personal_path']=='skills':
        settings['personal_path']='.agents/skills'
    if settings['personal_path']!='.agents/skills':
        raise ValueError('Personal skills always use .agents/skills relative to the user home directory')
    if settings['default_scope'] not in (*SCOPES, 'ask'):
        raise ValueError('Invalid default_scope')
    for key in ('project_path', 'personal_path'):
        relative(settings[key])
    if settings['suite_root'] != 'auto':
        relative(settings['suite_root'], parent=True)


def skill_name(name):
    if (len(name) > 64 or not re.fullmatch('[a-z0-9]+(-[a-z0-9]+)*', name)
            or re.fullmatch('con|prn|aux|nul|com[1-9]|lpt[1-9]', name)):
        raise ValueError('Skill names must use portable lowercase letters, digits, and single hyphens, up to 64 characters')
    return name


def folder(scope, name, project, settings):
    if scope == 'project':
        root = project/settings['project_path']
    elif scope == 'personal':
        root = personal_skills()
        check_legacy_entry(name,root)
    else:
        root = suite_root(project, settings)/'skills'
    root = Path(os.path.abspath(root))
    if scope != 'suite':
        for parent in (root, *root.parents):
            if parent.name in {'skills', 'skills-zh'} and is_suite(parent.parent):
                raise ValueError('Cannot use the suite source or Chinese reading copies as a personal or project directory')
    path = root/skill_name(name)
    guard(path)
    return path


def snapshot(source):
    """Fail on unreadable entries, including empty directories and links."""
    result = {}
    pending = [source]
    while pending:
        for path in pending.pop().iterdir():
            guard(path)
            key = path.relative_to(source)
            if path.is_dir():
                pending.append(path)
                result[key] = None
            elif path.is_file():
                result[key] = hashlib.sha256(path.read_bytes()).digest()
            else:
                raise ValueError('Only regular files are supported')
    return result


def document(args, name, source):
    if source is None:
        description = args.description.strip()
        if not description or not args.body.strip() or len(description.splitlines()) != 1:
            raise ValueError('Provide a single-line description and non-empty body')
        return ('---\nname: '+name+'\ndescription: '+json.dumps(description, ensure_ascii=False)
                +'\ndisable-model-invocation: true\n---\n\n'+args.body.strip()+'\n')
    body = (source/'SKILL.md').read_text(encoding='utf-8-sig')
    header, sep, content = body.partition('\n---\n')
    if (not sep or not header.startswith('---\n') or not content.strip()
            or not re.search(r'(?m)^description:[ \t]*\S', header)
            or re.findall(r'(?m)^name:[ \t]*(.*)$', header) != [args.name]):
        raise ValueError('Source SKILL.md has an invalid name, description, or body')
    if name != args.name:
        header = re.sub(r'(?m)^name:.*$', 'name: '+name, header)
        content = re.sub(r'\$'+re.escape(args.name)+r'(?![\w-])', '$'+name, content)
    if args.scope == 'suite' and not re.search('(?m)^disable-model-invocation:', header):
        header += '\ndisable-model-invocation: true'
    return header+sep+content


def plan_dependencies(graph, source, dest, scope, project, settings):
    pending = []
    for name in resolve_skills(graph, [source.name])[:-1]:
        origin = source.parent / skill_name(name)
        guard(origin)
        target = folder(scope, name, project, settings)
        if target == dest or origin in target.parents:
            raise ValueError(f'Dependency directory conflict: {name}')
        expected = snapshot(origin)
        if Path('SKILL.md') not in expected:
            raise ValueError(f'Dependency is missing SKILL.md: {name}')
        if target.exists():
            if snapshot(target) != expected:
                raise ValueError(f'Existing dependency has different content: {name}')
            print('Reuse dependency', name)
        else:
            print('Prepare dependency copy', name)
            pending.append((origin, target, expected))
    return pending


def run(args):
    path = config_path()
    guard(path)
    if args.command == 'migrate-config':
        return migrate_config(path, args.apply)
    if not path.exists() and not os.getenv('SUGAR_CONFIG_HOME') and legacy_config_path().is_file():
        raise ValueError('Legacy configuration detected; run migrate-config to preview, then rerun with --apply')
    data = read_json(path) if path.exists() else {}
    settings = {**DEFAULTS, **data.get('skill_creation', {})}
    if args.command == 'config':
        return configure(args, path, data, settings)
    validate(settings)
    project = Path(args.project).resolve()
    if not project.is_dir() or PureWindowsPath(args.project).anchor:
        raise ValueError('Provide an existing relative project directory')
    scope = args.scope or settings['default_scope']
    if scope == 'ask':
        raise ValueError('Use --scope to select project, personal, or suite')
    name = skill_name(args.name)
    source = files = None
    if args.command == 'migrate':
        if args.origin == scope:
            raise ValueError('Select different source and destination scopes')
        source = folder(args.origin, name, project, settings)
        files = snapshot(source)
        name = skill_name(args.rename or name)
    if scope == 'suite' and not name.startswith('sugar-'):
        name = 'sugar-'+name
    dest = folder(scope, name, project, settings)
    if dest.exists() or (source and (source in dest.parents or dest in source.parents)):
        raise ValueError('Destination exists or directories are nested; overwriting is forbidden')
    text = document(args, name, source)
    registry = None
    pending = []
    if scope == 'suite':
        if '<!-- SUGAR assets -->' in text:
            raise ValueError('Replace the legacy embedded convention with an on-demand sugar-assets call first')
        registry = dest.parents[1]/'skills.json'
        manifest = read_json(registry)
        if name in manifest['skills']:
            raise ValueError('Skill is already registered')
        required = calls_assets(text)
        if required and 'sugar-assets' not in manifest['skills']:
            raise ValueError('Suite is missing sugar-assets')
        manifest['skills'][name] = {'required': ['sugar-assets']} if required else {}
    if source and args.origin == 'suite':
        registry_path = source.parents[1]/'skills.json'
        manifest = read_json(registry_path)
        pending = plan_dependencies(manifest['skills'], source, dest, scope, project, settings)
        if args.move:
            del manifest['skills'][args.name]
            vendor = source.parents[1]/'vendor/manifest.json'
            dependencies = [dep for item in manifest['skills'].values()
                            for key in ('required', 'optional') for dep in item.get(key, [])]
            if ((vendor.exists() and args.name in read_json(vendor))
                    or args.name in dependencies
                    or any(args.name in group for group in manifest['bundles'].values())):
                raise ValueError('Upstream skill is still referenced; cannot remove it. A source copy may be retained.')
            registry = registry_path
    bases = {'project': f"PROJECT/{settings['project_path']}",
             'personal': f"HOME/{settings['personal_path']}", 'suite': 'SUGAR_ROOT/skills'}
    if source:
        print(f'Source {bases[args.origin]}/{args.name}')
    print(f'Destination {bases[scope]}/{name}')
    if source:
        print('Delete source directory after validation' if args.move else 'Keep source directory')
    if registry:
        print('Sync skills.json; then review navigation, docs, dependencies, and tests')
    if not args.apply:
        return
    created = []
    try:
        for origin, target, expected in pending:
            target.mkdir(parents=True, exist_ok=False)
            created.append(target)
            shutil.copytree(origin, target, dirs_exist_ok=True, symlinks=True)
            if snapshot(target) != expected or snapshot(origin) != expected:
                raise ValueError(f'Dependency validation failed: {target.name}')
        dest.mkdir(parents=True, exist_ok=False)
        created.append(dest)
        if source:
            shutil.copytree(source, dest, dirs_exist_ok=True, symlinks=True)
            if snapshot(dest) != files:
                raise ValueError('Copy validation failed')
        if not source or name != args.name or scope == 'suite':
            (dest/'SKILL.md').write_bytes(text.encode())
        if source:
            files_after = dict(files)
            if name != args.name or scope == 'suite':
                files_after[Path('SKILL.md')] = hashlib.sha256(text.encode()).digest()
            if snapshot(dest) != files_after or snapshot(source) != files:
                raise ValueError('Migration validation failed')
        if registry:
            save_json(registry, manifest)
    except Exception:
        for target in reversed(created):
            shutil.rmtree(target)
        raise
    if source and args.move:
        if snapshot(source) != files:
            raise ValueError('Source files changed; both copies retained. Review the registry.')
        shutil.rmtree(source)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest='command', required=True)
    commands.add_parser('migrate-config').add_argument('--apply', action='store_true')
    config = commands.add_parser('config')
    config.add_argument('--default', dest='default_scope', choices=(*SCOPES, 'ask'))
    for key in ('project-path', 'personal-path', 'suite-root'):
        config.add_argument('--'+key)
    create = commands.add_parser('create')
    create.add_argument('--scope', choices=SCOPES)
    create.add_argument('--description', required=True)
    create.add_argument('--body', required=True)
    migrate = commands.add_parser('migrate')
    migrate.add_argument('--from', dest='origin', choices=SCOPES, required=True)
    migrate.add_argument('--to', dest='scope', choices=SCOPES, required=True)
    migrate.add_argument('--rename')
    migrate.add_argument('--move', action='store_true')
    for command in (config, create, migrate):
        command.add_argument('--apply', action='store_true')
        if command != config:
            command.add_argument('name')
            command.add_argument('--project', default='.')
    args = parser.parse_args()
    try:
        run(args)
    except (ValueError, TypeError, KeyError, OSError, shutil.Error) as exc:
        parser.error(str(exc))
    print('Saved' if args.apply else 'Preview only; nothing written')


if __name__ == '__main__':
    main()
