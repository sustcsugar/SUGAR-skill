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
