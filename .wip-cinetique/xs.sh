#!/bin/bash
# extrait chaque <script> inline et lance node --check
f=$1; python3 - "$f" <<'PY'
import re,sys,subprocess
s=open(sys.argv[1]).read()
for i,m in enumerate(re.finditer(r'<script>(.*?)</script>',s,re.S)):
    open('/tmp/claude-0/s/590461873582/scratchpad/_x.js','w').write(m.group(1))
    r=subprocess.run(['node','--check','/tmp/claude-0/s/590461873582/scratchpad/_x.js'],capture_output=True,text=True)
    print(i, 'OK' if r.returncode==0 else r.stderr[:800])
PY
