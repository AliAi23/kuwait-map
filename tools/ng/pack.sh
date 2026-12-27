#!/bin/bash
# converts every surface file and packs them into web/ng-surf.js for the map's new engine
set -e; cd /home/user/eng; OUT=/home/claude/kmnext/web/ng-surf.js; echo "/* surfaces converted from the old engine's own shader code (ng/gen, ng/build.mjs) */" > $OUT
for f in ng/gen/*.glsl; do n=$(basename $f .glsl); case $n in bld_*|p_*|yd_*|boat_*|cartail_*|std_*) continue;; esac; node ng/build.mjs $f $n /tmp/ngp.js > /dev/null; cat /tmp/ngp.js >> $OUT; done
echo "window.NGS_MAN=$(cat ng/gen/manifest.json | tr -d '\n');window.NGS_SM=$(cat ng/gen/manifest_sm.json | tr -d '\n');" >> $OUT; node -e "new Function(require('fs').readFileSync('$OUT','utf8'))" && ls -la $OUT
