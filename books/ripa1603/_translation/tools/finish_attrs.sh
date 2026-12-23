#!/bin/zsh
# Этап 4б: завершение партии. tools/finish_attrs.sh bNN "<отклонённые мотивы: -id -id>" "<отклонённые textfix: -N -N>"
# Мотивы -> словарь, attrs + журнал, исправления текста, entries.json, поля сайта, проверки, PROGRESS_ATTRS.md, коммит и push обоих репозиториев.
set -e -o pipefail
T=${0:A:h:h}; L=$T/../../..; R=~/Projects/ripa-1603; b=$1
cd $T
python3 tools/apply_attrs.py $b --dry > /dev/null
python3 tools/add_motifs.py --accept $b ${=2}
python3 tools/apply_attrs.py $b | tee ../_work/attrs/$b/apply.log | grep "^b\|ВНИМ"
python3 tools/prep_attrs.py $R   # обновить vocab.txt для следующих партий
python3 tools/textfix.py $R $b ${=3}
ids=($(python3 -c "import json;print(*[i for x in json.load(open('batches.json')) if x['batch']=='$b' for i in x['ids']])"))
python3 tools/build_attrs.py $R $ids | tail -1
(cd $L && python3 tools/build_ripa1603.py site > /dev/null)
python3 tools/check_qm.py $R
python3 - $b ../_work/attrs/$b/apply.log <<'P'
import re,sys
b,l=sys.argv[1],open(sys.argv[2],encoding='utf-8').read(); d=eval(re.search(r"\{'ст'.*?\}",l)[0])
p='PROGRESS_ATTRS.md'; s=[x for x in open(p,encoding='utf-8').read().rstrip('\n').split('\n') if not x.startswith(f'| {b} |')]
s.append(f"| {b} | {d['ст']} | {d['вар']} | {d['none']} | {d['прав']} | готово |"); open(p,'w',encoding='utf-8').write('\n'.join(s)+'\n'); print(s[-1])
P
A='Co-Authored-By: Claude Code <noreply@anthropic.com>'
cd $L; git diff --quiet origin/main -- books/iconologie books/cartari books/_motifs/index.json app.js app.css index.html library.json motifs.json || { echo "ЭТАЛОНЫ ИЗМЕНЕНЫ"; exit 1; }
git add books/ripa1603 books/_motifs/motifs_vocab.json; git commit -qm "Рипа 1603, этап 4б: attrs и мотивы, партия $b" -m "$A"; git push -q
cd $R; git add entries.json; git commit -qm "Рипа 1603, этап 4б: attrs и мотивы, партия $b" -m "$A"; git push -q
echo "$b: коммиты $(git -C $L rev-parse --short HEAD) / $(git rev-parse --short HEAD)"
