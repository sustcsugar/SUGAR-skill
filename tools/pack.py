"""Build the current kit, verify its extracted contents, then replace the single archive."""
from hashlib import sha256
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile

from release import ROOT, OUTPUT, package_files

ARCHIVE = OUTPUT / 'SUGAR.zip'


def main():
    from doctor import run
    from distribute import distribute, publish
    run(sys.executable,'-B','tools/check.py','--full')
    subprocess.run([sys.executable, '-B', str(ROOT/'tools/build.py')], check=True)
    run('node','tools/site-test.cjs')
    files = package_files()
    with TemporaryDirectory(dir=OUTPUT) as tmp:
        archive = Path(tmp)/ARCHIVE.name
        manifest = 'CHECKSUMS.sha256'
        checks = (OUTPUT/manifest).read_text(encoding='utf8').splitlines()
        with ZipFile(archive, 'w', compression=ZIP_DEFLATED) as z:
            z.write(OUTPUT/manifest, f'SUGAR/{manifest}')
            for line in checks:
                _, name = line.split('  ', 1)
                z.write(files[name], f'SUGAR/{name}')
        with ZipFile(archive) as z:
            z.extractall(tmp)
        extracted = Path(tmp)/'SUGAR'
        for line in checks:
            digest, name = line.split('  ', 1)
            if sha256((extracted/name).read_bytes()).hexdigest() != digest:
                raise ValueError(f'Checksum mismatch: {name}')
        for args in (['-m', 'unittest', 'discover', '-s', 'tests'], ['tools/install.py', '--dest', str(Path(tmp)/'preview')]):
            subprocess.run([sys.executable, '-B', '-X', 'utf8', *args], cwd=extracted, check=True)
        distribute(archive,files)
        publish(archive, ARCHIVE)
    print(ARCHIVE, sha256(ARCHIVE.read_bytes()).hexdigest())


if __name__ == '__main__':
    main()
