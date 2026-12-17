from doctor import ROOT, OUT, run

def main():
    folder = ROOT/'benchmarks/hardware'
    for case in sorted(folder.iterdir()):
        if not case.is_dir(): continue
        for test in sorted((case/'tests').glob('*.test.mjs')):
            run('node',test)
        for runner in sorted((case/'tests').glob('representations.mjs')):
            run('node',runner,OUT/case.name)

if __name__=='__main__':main()
