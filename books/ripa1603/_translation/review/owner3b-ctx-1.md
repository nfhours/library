# Этап 3б, контекстная часть: r1–r170 (EN/FR)

Правки: `owner3b_ctx_1.txt`, 187 строк. Скрипт проверил, что каждое «было» при последовательном применении правок встречается в файле ровно один раз. Длина «было» от 3 до 15 слов, номеров [?N] нет. Строки `#`, `[1] §`, абзацы `§…` и служебные разделы не затронуты. Пересечений с `owner3b_fixes.txt` (r149 estoc, r100, r65) нет. Британская орфография (`owner3b_maps.en_brit`) в EN-строках ничего не меняет, поэтому правки применимы и после `owner3b.py`.

## Сколько правок

| Задача | EN | FR |
|---|---|---|
| 1. Aurora / dawn | 6 строк (7 замен) | — |
| 2. Прописные по RU | 72 | 40 |
| 3. Местоимения о Боге и Христе | 27 строк (≈34 местоимения) | 25 строк (≈30 местоимений) |
| 4. FR *in atto di* | — | 17 |
| **Всего** | **105** | **82** |

### 1. Aurora / dawn
- r46 [4] «the dawn is a great friend of poets» → «Aurora is…». В итальянском тут *l'aurora è molto amica de i poeti*, в r76 [7] та же мысль: *l'Aurora amica de i poeti*. Это фигура статьи, она едет на Пегасе.
- r76 [7]: четыре замены Dawn → Aurora (*amica de i poeti*, *nascendo l'Aurora dal Sole*, *l'Aurora parte*, *la partenza dell'Aurora*).
- r78 [3] «guided by Dawn» → «guided by Aurora»: в RU «ведёт Аврора».
- Оставлено dawn (время суток или свечение неба): r76 [7] «brightness of the sky which is called dawn» (IT *che si chiama Aurora*, но речь о самом свечении) и r136 [5] «the dawn that appears in the east».
- Названия r46 (§Dawn) и r76 (Chariot of Dawn) не трогал, их правит скрипт по таблице.

### 2. Прописные
Основное:
- Олицетворение-фигура или понятие, действующее как лицо, сделано прописным, как в RU. FR: r2 la Paresse ×3, r4 l'Adolescence, r119 la Charité, r138 la Crapule. EN: r95 [9] of Clemency.
- Понятие в общем смысле сделано строчным, как в RU:
  - EN: r16 ambition, r27 spring/autumn, r30 architecture/arithmetic/geometry (×7), r33 arms, r36 arithmetic, r48 beatitude ×2, r100 old/new comedy (×9) и tragedy, r149 dialectic ×3, r162 learning ×2, r165 almsgiving;
  - FR: r16 l'ambition ×2, r36 l'arithmétique, r37 l'art, r95 la clémence ×3, r162 la doctrine ×2.
- Солнце и луна как светила: FR r77, r80, r137 Soleil; r149 la Lune. EN r137 Sun ×3.
- *Kingdom of Heaven / royaume des Cieux*: r47 [6], r48 [5], r48 [49].
- Строчными по RU:
  - ciel/heaven вне устойчивых выражений: FR r49 ×2, r63, r70; EN r94, r162;
  - enfer/underworld: r16, r29;
  - нимфы, наяды, весталки: r81, r169, r90 ×2;
  - должности без имени: EN r42 clerk, r47 pontiff/vicar/apostle, r53 cardinal, r84, r89 auditor/secretary/cardinals, r112 king, r128 duke, r131 kings/emperors, r166 king/lord;
  - прочее: r48 republic и cross; r61 ibis; r68 kingdom ×2 (EN/FR); r87 evangelists; r89 disciples; r96 pontificate; r122 poet; r126 theologians; r136 east/orient ×2 (EN/FR); r166 four elements ×2; r170 poles ×2, earth/terre (стих).
- Животное в стихах: r5 chameleon / caméléon.

### 3. Местоимения о Боге и Христе
EN He/Him/His/Himself, FR Il/Lui/L'/Sa/Ses/Lui-même в r28, r47, r48 ([15], [34] только EN, [40], [50]), r49 ([2]; [4] — сонет о Творце: «temples sacred to Him», «all that He expressed»), r51, r52 (His will), r89, r101, r114, r126, r157 (только EN), r165. В FR r48 [34] местоимения нет («il ne peut s'agir» безлично), в r157 [5] тоже нет.

### 4. FR *in atto di*
- «Поза» (готовность, жест, *volere*, «держит, чтобы метнуть»), замена на «dans l'attitude de»:
  - r42 [2] и [26], r48 [26], r56 [7], r65 [7] (было «dans le geste de»);
  - r137 [2] («tient une flèche, en train de la lancer» → «dans l'attitude de la lancer», как в r65);
  - r147 [2] и [8], r169 [5] (там *in forma di caminare*, стояло «en posture de»).
- «Действие» (идёт, бросает, ласкает, раздевается, движет руками), замена на «en train de»:
  - r43 [2] (jeter à terre la colonne), r48 [13] (caresser), r144 [2] (ricaner, montrant les dents);
  - r90 [12] и r122 [2] (marcher, как уже было в r3 [2]); r90 [16] — «Le fait d'être en train de marcher»;
  - r126 [9] (se dépouiller), r152 [13] (les mains en train de se mouvoir continuellement).
- Проверены и оставлены «dans l'attitude de»: r9, r90 [10], r116, r121, r124, r125 ×2, r126 [2], r131. Оставлены «en train de»: r3, r16, r23, r136, r137 (voler).

## Спорные случаи
- **r100 old comedy / new comedy (EN, 9 мест).** В английском *Old Comedy / New Comedy* — устоявшийся термин истории литературы. По правилу 8 и RU («древняя комедия») сделано строчными. Если владелец считает это термином-названием, правки r100 «прописная по RU» можно не применять (кроме Tragedy → tragedy).
- **Титулы перед именем** (*Saint Paul, Cardinal Salviati, King Alexander, the Emperor Severus, Monsignor Barberini*) оставлены с прописной по английской норме. В RU они строчные («святой», «кардинал», «император»). Строчными сделаны только должности без имени (*the cardinal of Augsburg, the duke of Parma, secretary to Paul IV*).
- **FR «l'Antiquité»** (r56, r64): оставлено по французской норме (эпоха), хотя в RU «древность» строчная.
- **r87 FR «l'Esprit saint»**: допустимая форма, на «le Saint-Esprit» не менял.
- **r114 «the Tower of Babel»**: оставлено, это имя собственное (во FR «la tour de Babel» тоже норма).
- **r167 [2] «a resplendent Sun»**: солнце здесь предмет на изображении, но в RU «сияющее Солнце» с прописной. Оставлено как в RU.
- **r119 [8] «означает Милосердие»** (в RU с прописной, хотя это скорее понятие): FR подогнан под RU (la Charité).
- ***in atto di*:**
  - r124 [2] (s'ôter les fleurs) и r116 [4] (regarder son cœur) оставлены «dans l'attitude de»: RU и EN описывают это как жест;
  - r126 [9] и r152 [13] переведены как действие, хотя RU даёт «делает движение, словно…» и «в таком положении, будто…»;
  - r26 [2] «comme pour la présenter» и r101 [2] «comme pour parler» оставлены: это не запрещённые формы.
- **r5 [15], сонет: «Flattery» (EN) и «Flatter» (FR).** В RU стоит «льстить» в кавычках. Не менял, но FR «appelle Flatter» стоит перепроверить по итальянскому (вне задач этого прохода).

## Ошибки и непоследовательности RU
1. **Местоимения о Боге в RU в основном строчные.** С прописной только r49 [2] («с Ним», «по Его благости Его созданиям») и r89 [3] («любить Его»). Строчные стоят в r28 [4], r47 [6], r48 [15], [34], [40], [50], r49 [4], r51 [6], r52 [4], r89 [4], r101 [4], r114 [6], r126 [7], [9], r157 [5], r165 [6]. По решению владельца RU стоит привести к прописной, иначе EN/FR будут расходиться с RU.
2. **r46 [4] «потому что заря — большая подруга поэтов».** Здесь фигура: в r76 [7] то же место переведено «Аврора — подруга поэтов». Лучше «Аврора» или «Заря» (с прописной, как в названии статьи).
3. **r76 [7] «ясность неба, которая называется Авророй»**: речь о свечении неба, точнее «зарёй». Мелочь.
4. **r119 [8] «этот цвет означает Милосердие»**: по правилу 21 тут ожидалась бы строчная (понятие, а не фигура статьи). EN/FR подогнаны под RU.
