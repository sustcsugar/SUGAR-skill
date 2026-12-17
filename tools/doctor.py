"""Resolve the execution environment without changing the user's machine."""
import os
from pathlib import Path
import shutil
import subprocess

ROOT = Path(__file__).resolve().parents[1]
IC = ROOT/'skills/sugar-architecture-ic'
OUT = ROOT/'outputs/check'

def environment():
    env = dict(os.environ, PYTHONUTF8='1', PYTHONDONTWRITEBYTECODE='1')
    local = ROOT/'.venv/build-deps'
    if local.is_dir():
        env['PYTHONPATH'] = os.pathsep.join([str(local),env.get('PYTHONPATH','')])
    if not env.get('CHROME_PATH'):
        chrome = next((shutil.which(c) for c in ['google-chrome','chromium','chrome'] if shutil.which(c)), None)
        win = Path(env.get('ProgramFiles',''))/'Google/Chrome/Application/chrome.exe'
        if chrome or win.is_file():
            env['CHROME_PATH'] = chrome or str(win)
    return env

def run(*cmd,cwd=ROOT):
    subprocess.run(list(map(str,cmd)),cwd=cwd,env=environment(),check=True)

if __name__=='__main__':
    import sys
    print('Python',sys.version.split()[0], 'Chrome',environment().get('CHROME_PATH','Playwright default'))
    run('node','--version')
    run(sys.executable,'-c','import markdown, bs4, pymupdf')
    run('node','-e',"console.log(require.resolve('playwright'))",cwd=IC)
