# Рипа 1603, этап 2, шаг 1: текст разрезан на статьи

Нарезаны все **662 статьи из 662**: у каждой есть `text_it` и `text_it_dipl` с одинаковой разбивкой на абзацы. Весь основной текст книги разошёлся по статьям, необъяснённых расхождений при посимвольной сверке нет. 16 мест с неоднозначной границей помечены в `note_split` и перечислены ниже: их стоит посмотреть вам.

Сайт, код, названия статей, перевод и привязка гравюр не менялись.

## Что решить

1. **Tribulatione и Tristitia (скан 0513).** В книге это отдельные статьи, но в Tavola их нет, поэтому среди 662 записей им нет места. Сейчас их текст лежит в конце r624 (Tranquillità). Можно завести отдельные записи.
2. **`title_printed` неверен у 19 статей и пуст у 61.** Это поле заполняла прежняя автопривязка. Я его не менял; правильный заголовок стоит первой строкой `text_it`.
3. **Две правки транскрипции.** На сканах 0070 и 0280 в поле «Маргиналии» попали слова самого текста (подробно ниже). В статьях они уже на месте, в `pages/` – ещё нет.
4. Остальные неоднозначные границы – в таблице ниже.

## Неоднозначные границы

| id | статья | с. по Tavola | скан | в чём сомнение |
|---|---|---|---|---|
| r180 | Età dell'Oro | 136, 138 | 0157, 0159 | Скан 0159: общий заголовок «ETA DELL'ORO, ARGENTO, BRONZO, & ferro; come rappresentate in Parigi» относится к r180–r183; положен в r180, где серия начинается. |
| r233 | Fortuna | 169 | 0190–0191, 0192 | Скан 0192: «Fortuna.» стоит после Fortuna pacifica (r237), отдельно от основного текста статьи; присоединена как второй отрезок. |
| r270 | Giustitia | 187, 188, 189 | 0208–0209, 0209–0210, 0210 | Скан 0210: «Giustitia nelle Medaglie d'Adriano…» стоит после Giustitia rigorosa (r273); отнесена к r270 отдельным отрезком. |
| r337 | Instabilità, ouero incostanza | 237 | 0258 | Скан 0258: два заголовка подряд – «INSTABILITA.» (стр. 8 файла) и «Instabilità, ouero Incostanza.» (стр. 12); в Tavola одна статья. Оба текста отнесены сюда. |
| r339 | Intelligenza | 239 | 0260 | Скан 0260: два заголовка «INTELLIGENZA»; в Tavola две статьи с этим названием (r339 и r341), между ними Intrepidità. Первый текст отдан r339, второй – r341. |
| r341 | Intelligenza | 240 | 0260 | Второй текст «Intelligenza.» на скане 0260 стоит до Intrepidità; Tavola указывает следующую страницу (скан 0261), где только гравюра. Связь r341 с ним – по порядку, не по странице. |
| r372 | Libidine | 294, 295 | 0315–0316 | См. r373: текст «Libidine, ò Lussuria.» (скан 0316) может принадлежать этой статье. |
| r373 | Lussuria | 295 | 0316 | Скан 0316: перед «Lussuria.» стоит «Libidine, ò Lussuria.» Граница с r372 (Libidine) может проходить и после этого текста; сейчас он отнесён к r373. |
| r399 | Mesi | 315 | 0336–0341, 0345–0347 | Скан 0345–0347: «MESI. Come dipinti da Eustachio Filosofo» стоят между r400 и r401; в Tavola отдельной строки нет. Отнесены к r399 как второй отрезок. |
| r445 | Notte con le sue 4. parti | 360 | 0381–0382 | Скан 0382: общий заголовок «Le quattro parti de la Notte.» положен сюда, а не в r446. |
| r592 | Speranza | 469, 470 | 0490–0491, 0492 | Скан 0492: «SPERANZA. come dipinta da gli antichi» стоит после r593; отнесена к r592 вторым отрезком, но может быть продолжением r593. |
| r597 | Stagioni dell'anno | 473 | 0494, 0497 | Скан 0497–0498: серии «STAGIONI» (медаль Каракаллы; Флоренция). Общие вступления отнесены сюда; четыре времени года флорентийской серии – к r598–r601. |
| r621 | Tormento d'amore | 488 | 0509 | Скан 0509: «TORMENTO.» стоит после Tormento d'Amore; в Tavola такой статьи нет, отнесён сюда. |
| r624 | Tranquillità | 491 | 0512–0513 | Скан 0513: «TRIBVLATIONE», «Tribulatione.» и «TRISTITIA, OVERO Rammarico del ben'altrui» в Tavola не названы. Стоят между r624 и r625, по смыслу – отдельные статьи; отнесены сюда, чтобы не потерять текст. |
| r645 | Virtù heroica | 506, 507, 508 | 0527–0529 | Скан 0529: «VIRTV' DELL' ANIMO, ET DEL CORPO» (медаль Траяна) в Tavola отдельно не названа; отнесена сюда (Tavola даёт для Virtù heroica с. 508), но может принадлежать r646. |
| r654 | Vittoria | 515, 516, 517, 518 | 0536–0537, 0538–0539 | Скан 0538: «Vittoria della Medaglia di Tito» идёт сразу после Vittoria nauale (r655); отнесена к r654, но может быть вариантом r655. |

Без сомнений в границе, но с пометкой в `note_split`:

- только общий заголовок раздела, своего текста в книге нет: r59 Carri de i setti Pianeti, r69 Carri de i quattro Elementi, r102 Complessioni, r210 Fiumi, r435 Ninfe dell'Aria, r560 Sentimenti;
- r95 Clemenza: Скан 0094: абзац «Donna che calchi vn monte d'armi…» – второй вариант Clemenza без заголовка; оставлен здесь.
- r631 Venti: Скан 0516–0517: «VENTI.» напечатано дважды – перед Эолом (только заголовок) и после него (с текстом); оба отрезка здесь.
- r632 Eolo Re de venti: Скан 0516–0517: у Эола два текста («Eolo Re de Venti.» и «EOLO. Come si possa dipingere d'altra maniera»); оба отнесены сюда.

## Проверки

Скрипт [check_articles.py](../books/ripa1603/_text/tools/check_articles.py) сравнивает результат с `TEXT_reading.md` и `TEXT_diplomatic.md`, а не с тем, что читал скрипт нарезки.

| проверка | результат |
|---|---|
| `text_it` и `text_it_dipl` не пустые | 662 из 662 |
| одинаковое число абзацев в двух слоях | да, у всех; текст различается в 52 абзацах (опечатки печатника) |
| порядок статей = порядок в книге | да, кроме 3 мест (ниже) |
| текст статей = текст книги, reading | 877 705 знаков в книге, 877 328 в статьях; вся разница объяснена, необъяснённых расхождений 0 |
| то же, diplomatic | 877 698 и 877 321; необъяснённых 0 |
| начало и конец книги | 28 228 и 9 794 знаков, расхождений 0 |
| заголовок = `title_printed` | совпал у 575, не совпал у 87 (ниже) |
| прежние поля entries.json, включая `img` и `img_candidates` | не изменились |
| колонтитулы, кустоды, сигнатуры, разметка транскрипции в тексте | не найдены (кроме 14 заголовков из колонтитула, ниже) |

При сверке не учитываются пробелы, знаки курсива и дефисы: перенос слова на новую строку страницы в статьях склеен.

### Из чего складывается разница в знаках

- **Снято 60 повторов на стыке страниц.** Конец страницы был записан в транскрипции вместе с кустодом, и те же буквы шли первыми на следующей странице. Каждый случай сверен с полем «Кустод»; по снимкам проверены пять (0086, 0095, 0135, 0285, 0315), там повтор действительно есть только в транскрипции.
- **Вынесено 25 надписей над гравюрами.** Гравюра с названием часто стоит посреди чужого текста. Надпись лежит в поле `plate_titles` своей статьи и в чужой текст не вставлена.
- **Добавлено 14 заголовков**, которые в книге стоят только в колонтитуле или в подписи гравюры. Они отмечены в поле `head_src`: r154 «DISPREGIO DEL MONDO.», r171 «Eloquenza.», r173 «Equità del Reuerendiss. Padre Fr. Ignatio.», r249 «FVRORE.», r252 «FVROR POETICO.», r318 «INCOSTANZA.», r360 «FRIVLI.», r361 «CORSICA.», r407 «MONDO. Come dipinto nel primo libro de i Commenti Hieroglifici di Pierio Valeriano.», r411 «AMERICA.», r568 «SERVITV'», r581 «SOCCORSO.», r582 «SOLITVDINE.», r584 «SOLSTITIO ESTIVO.».
- **Возвращены два куска текста**, которые в транскрипции записаны как маргиналии. На снимках это обычный текст: скан 0070 – «Dauid nel suo **1.** Salmo» (r53), скан 0280 – конец стиха «…pascens Meccania Taurum **Dona Ioui.**» (r350). Настоящих помет на полях в основном тексте транскрипция не содержит, поэтому поля для них нет.

<details><summary>Все снятые повторы</summary>

| сканы | снято | было на стыке |
|---|---|---|
| 0082/0083 | `& sta` | …tiene vn Tridente, & sta ‖ & sta detta figura sopra… |
| 0086/0087 | `queste` | …le balene, perche queste ‖ queste così scorrono tut… |
| 0095/0096 | `& diuer-` | …,nota le varie, & diuer- ‖ & diuerse attioni,che s'… |
| 0135/0136 | `bità` | …ono legati dall'acerbità ‖ bità del dolore, non si … |
| 0139/0140 | `gimento` | …a cura, & il reggimento- ‖ gimento,che deue tenere … |
| 0144/0145 | `ti , che` | …si mostrino i venti, che ‖ ti , che soffiano; sotto… |
| 0152/0153 | `gni,` | … corso de i detti segni, ‖ gni,il bianco dal pie de… |
| 0153/0154 | `che` | …altra figura,essendo che ‖ che in essa significa il… |
| 0155/0156 | `costa` | …detto appetito s'acosta- ‖ costa tutta volta,che da… |
| 0161/0162 | `ue si` | …opra alla testa, doue si ‖ ue si vniscono insieme, … |
| 0162/0163 | `tori` | …uatori, & anco nutritori ‖ tori di tutte le cose cr… |
| 0164/0165 | `do,` | … fama peruiene al mondo, ‖ do, quanto quella delle … |
| 0166/0167 | `massime` | …di molta fatica, massime ‖ massime, che si fanno ne… |
| 0170/0171 | `necessa-` | … in questa vita necessa- ‖ necessariamente . Questa… |
| 0173/0174 | `sua mo-` | …voile la curiosa sua mo- ‖ sua moglie interuenire a… |
| 0174/0175 | `nate` | …e tenere membra sbranate ‖ nate trouò il fanciullo … |
| 0175/0176 | `felicità` | …e , che la vera felicità ‖ felicità , che solo in c… |
| 0176/0177 | `che sor-` | …ondi vna zucca, che sor- ‖ che sorga dal terreno vi… |
| 0179/0180 | `Dipin-` | …o con [?] corna . Dipin- ‖ Dipingesi in questa guis… |
| 0188/0189 | `tanti` | …& essendo ambi spettanti ‖ tanti alla felicità dell… |
| 0195/0196 | `coso,` | …ano , il veleno ascoso , ‖ coso, che fomenta contin… |
| 0201/0202 | `{ranto¦tanto}` | … portauano dell'amaranto ‖ {ranto¦tanto} , acciòche… |
| 0207/0208 | `molto` | …Giudice deue esser molto ‖ molto ben perito , circu… |
| 0239/0240 | `bia` | …e spiega la sua superbia ‖ bia con le lodi altrui, … |
| 0252/0253 | `ritia` | …o Giudice per l'auaritia ‖ ritia riuolti, alla vagh… |
| 0253/0254 | `rauano` | …e gl'Antichi adoperauano ‖ rauano ancora l'vnghie d… |
| 0260/0261 | `allora` | …ltà,e codardia, & allora ‖ allora si dice vn'huomo … |
| 0262/0263 | `core` | …rico c'hà sempre al core ‖ core l'inuidioso del ben… |
| 0263/0264 | `cap.8.` | …linio nel lib.25. cap.8. ‖ cap,8.che sentendosi il … |
| 0264/0265 | `no vna` | …rà nella destra mano vna ‖ no vna spada ignuda, & n… |
| 0267/0268 | `all'al-` | …ene all'habito e all'al- ‖ & all'altre cose che son… |
| 0280/0281 | `di bel-` | …guarnito in cima di bel- ‖ di belle penne, & nella … |
| 0285/0286 | `chi` | …portuni monti, d'aprichi ‖ chi colli, & di amenissi… |
| 0287/0288 | `ce esser` | …sta, onde si dice esser- ‖ ce esserui pena della vi… |
| 0295/0296 | `fertile,` | …sa esser ameno, fertile, ‖ fertile, abondante di vi… |
| 0308/0309 | `come` | … gemme significano, come ‖ come li Sciliani siano d… |
| 0310/0311 | `che` | …al corpo, di maniera che ‖ che l'vso del ventaglio … |
| 0314/0315 | `me à` | …lore, & virtù conforme à ‖ me à quello che si è det… |
| 0315/0316 | `po, &` | …ro, la fama, il corpo, & ‖ po, & l'anima istessa ci… |
| 0321/0322 | `fitio` | …ltà per altrui benefitio ‖ fitio,è non per vanità,&… |
| 0323/0324 | `te in` | …humida è molte volte in- ‖ te instromento d'accende… |
| 0324/0325 | `perche` | … à la maledicenza perche ‖ perche come l'ortica pun… |
| 0325/0326 | `cicatrici` | …ore , & con le cicatrici ‖ cicatrici che sono auten… |
| 0326/0327 | `tenendo` | … d'oro in dito , tenendo ‖ tenendo nella medesima m… |
| 0328/0329 | `nifestarla` | … dell'altri manifestarla ‖ nifestarla in qualche mo… |
| 0344/0345 | `meno` | …iade seminate, nondimeno ‖ meno per la varietà dell… |
| 0367/0368 | `lande` | …uano alle Muse ghirlande ‖ lande di fiori, per espr… |
| 0381/0382 | `più` | … ; il quale è notato più ‖ più particolarmente nel … |
| 0386/0387 | `pensie-` | …osi per queste i pensie- ‖ pensieri dell'animo spar… |
| 0387/0388 | `che` | …ndo della differenza che ‖ che è frà l'odio,& inuid… |
| 0414/0415 | `nostro` | …erpetua del voler nostro ‖ nostro,retta,e gouernata… |
| 0433/0434 | `sare` | … quando si vuol riposare ‖ sare all'aria, hà la cod… |
| 0436/0437 | `no` | …che con la sinistra mano ‖ no tiene vn Corno di diu… |
| 0437/0438 | `cuno` | …simo, non potendo alcuno ‖ cuno regolare le sue att… |
| 0453/0454 | `destra` | …i, & d'oro, nella destra ‖ destra mano hà vna tazza… |
| 0463/0464 | `tuosa` | …r sè,& operare virtuosa- ‖ tuosamente ; il che più … |
| 0483/0484 | `mente` | …tempo il Sole similmente ‖ mente tale effetro , rit… |
| 0487/0488 | `dipinge` | …vna,& l'altra si dipinge ‖ dipinge cieca, perche no… |
| 0502/0503 | `ueua,` | …vno Elefante,che haueua, ‖ ueua, il seruitore per m… |
| 0505/0506 | `l'animo` | …le quale impiega l'animo ‖ l'animo vn'huomo, che da… |

</details>

### Порядок

Записи в `entries.json` идут по Tavola, я их не переставлял. В трёх местах Tavola и книга расходятся:

- r108 Concordia militare и r109 Concordia: в книге наоборот (скан 0105).
- r241 Forza minore da maggior forza superata и r242 Forza d'amore, sì nell'acqua, come in terra: в книге наоборот (скан 0192).
- r340 Intrepidità, & costanza и r341 Intelligenza: в книге наоборот (скан 0260).

У 34 статей текст стоит в книге в нескольких местах (например, r166–r170 «Elementi» или r180–r183 «Età»). Он собран в одну статью по порядку; откуда взят каждый кусок, записано в `text_src` (сканы, строки, номера абзацев).

<details><summary>Статьи из нескольких отрезков</summary>

- r12 Allegrezza: 0035, 0037
- r90 Castità: 0091, 0092
- r108 Concordia militare: 0105, 0106
- r109 Concordia: 0105, 0106
- r120 Costanza: 0111, 0111
- r123 Contento: 0112, 0112
- r131 Correttione: 0116, 0117
- r166 Elementi: 0141, 0143, 0145, 0146
- r167 Fuoco: 0141, 0144, 0145
- r168 Aria: 0142, 0144, 0145
- r169 Acqua: 0142, 0144, 0145
- r170 Terra: 0142, 0143, 0145
- r180 Età dell'Oro: 0157, 0159
- r181 Età dell'Argento: 0157, 0159
- r182 Età del Rame: 0158, 0159
- r183 Età del Ferro: 0158, 0159
- r233 Fortuna: 0190, 0192
- r239 Forza: 0192, 0193
- r270 Giustitia: 0208, 0209, 0210
- r275 Gloria: 0213, 0214
- r289 Guerra: 0218, 0219
- r306 Infamia: 0241, 0248
- r399 Mesi: 0336, 0345
- r450 Obedienza: 0384, 0386
- r549 Sapienza: 0461, 0463
- r592 Speranza: 0490, 0492
- r597 Stagioni dell'anno: 0494, 0497
- r598 Primauera: 0494, 0497
- r599 Estate: 0495, 0498
- r600 Autunno: 0496, 0498
- r601 Inuerno: 0496, 0498
- r631 Venti: 0516, 0517
- r646 Virtù: 0529, 0531
- r654 Vittoria: 0536, 0538

</details>

### Заголовок и `title_printed`

**Неверный `title_printed` (19):**

| id | в тексте | title_printed | Tavola |
|---|---|---|---|
| r7 | AFFANNO, CORDOGLIO, RAMMARICO. | Adulatione . | Affanno, cordoglio, ramarico |
| r22 | AMORE VERSO IDDIO. | AMMAESTRAMENTO. | Amor verso Iddio |
| r32 | Ardire vltimo, & necessario. | ARDIRE MAGNANIMO & generoso. | Ardire vltimo, e necessario |
| r57 | CALVNNIA. | CALAMITA. | Calunia |
| r59 | CARRI DE I SETTE PIANETI. | CAPRICCIO. | Carri de i setti Pianeti |
| r111 | CONCORDIA DEGL' ANTICHI. | CONCORDIA DI PACE. | Concordia de gl'antichi |
| r116 | COSCIENZA. | CONFERMATIONE, | Conscienza |
| r126 | CONTRITIONE. | Contrasto. | Contrittione |
| r149 | DIALETTICA. | DETRATTIONE. | Dialetica |
| r279 | GRAMMATICA. | GOVERNO DELLA REPVBLICA. | Gramatica |
| r430 | Ninfe di Diana. | Ninnedi, & Napee. | Ninfe de Diana |
| r433 | THETHI. Ninfa del Mare. | NAIADI. | Theti Ninfa del Mare |
| r435 | NINFE DE L'ARIA. | RVGIADA. | Ninfe dell'Aria |
| r471 | PELLEGRINAGGIO. | PECVNIA. | Peregrinaggio |
| r491 | PIACERE VANO. | PIACERE HONESTO. | Piacer vano |
| r523 | PVRITA, ET SINCERITA' D'ANIMO. | PVERITIA. | Purità, & sincerità d'animo |
| r573 | SICVREZZA, ET TRANQVILLITA' | Seruitù. | Sicurezza, & tranquillità |
| r594 | SPERANZA DIVINA, ET CERTA. | SPERANZA. come dipinta da gli antichi. | Speranza diuina, & certa |
| r627 | VBRIACHEZZA. | VANITA' | Vbriacchezza |

**Другой вариант написания или второй заголовок той же статьи (7), в тексте / в `title_printed`:** r145 «DESIDERIO VERSO IDDIO.» / «DESIDERIO VERS'IDDIO.»; r337 «INSTABILITA.» / «Instabilità, ouero Incostanza.»; r347 «ITALIA CON LE SVE PROVINCIE, ET PARTI DE L' ISOLE.» / «ITALIA CON LE SVE PROVINCIE, E PARTI DE L' ISOLE.»; r391 «MATHEMATICA.» / «MATEMATICA.»; r441 «COMETA. Ninfa dell'Aria.» / «COMETA.»; r547 «SALVTE DI PAVSANIA.» / «SALVTE.»; r575 «SILENTIO APPVLEIO.» / «Silentio.».

<details><summary>`title_printed` пуст (61): какой заголовок стоит в тексте</summary>

- r13: «Allegrezza d'amore .» (Tavola: Allegrezza d'amore)
- r25: «AMORE.» (Tavola: Amore)
- r29: «Anima dannata.» (Tavola: Anima dannata)
- r33: «ARME» (Tavola: Arme)
- r48: «BEATITVDINI INSEGNATECI DA CHRISTO S. N.» (Tavola: Beatitudini)
- r52: «BIASIMO VITIOSO.» (Tavola: Biasimo)
- r70: «FVOCO.» (Tavola: Carro del Fuoco)
- r102: «COMPLESSIONI.» (Tavola: Complessioni)
- r103: «COLERICO PER IL FVOCO.» (Tavola: Collerico)
- r104: «SANGVIGNO PER L' ARIA.» (Tavola: Sanguigno)
- r105: «FLEMMATICO PER L' ACQVA.» (Tavola: Flematico)
- r106: «MALENCONICO PER LA TERRA.» (Tavola: Malenconico)
- r154: «DISPREGIO DEL MONDO.» (Tavola: Dispregio del mondo)
- r185: «Eternità, ò Perpetuità.» (Tavola: Eternità, ò perpetuità)
- r190: «Fama cattiua di Claudiano.» (Tavola: Fama cattiua)
- r191: «Fama chiara nella medaglia di Antinoo.» (Tavola: Fama chiara)
- r194: «Fatica estiua.» (Tavola: Fatica estiua)
- r198: «FEDE NELLA MEDAGLIA di Plautilla.» (Tavola: Fede)
- r204: «FELICITA NELLA MEDAGLIA DI Giulia Mammea con queste lettere .» (Tavola: Felicità)
- r208: «FERMEZZA ET GRAVITA dell' Oratione .» (Tavola: Fermezza, & grauità dell'oratione)
- r220: «ACHERONTE.» (Tavola: Acheronte fiume infernale)
- r221: «COCITO.» (Tavola: Cocito fiume infernale)
- r222: «STIGE.» (Tavola: Stige palude infernale)
- r223: «FLEGETONTE.» (Tavola: Flegetonte fiume infernale)
- r244: «Fragilità Humana.» (Tavola: Fragilità humana)
- r252: «FVROR POETICO.» (Tavola: Furor poetico)
- r256: «GENIO BVONO.» (Tavola: Genio buono)
- r260: «Giorno artifitiale .» (Tavola: Giorno artificiale)
- r263: «GIVBILO.» (Tavola: Giubilo)
- r266: «Giuditio giusto.» (Tavola: Giuditio giusto)
- r271: «Giustitia Diuina.» (Tavola: Giustitia diuina)
- r310: «IGNORANZA in vn ricco senza lettere.» (Tavola: Ingnoranza in vn ricco senza lettere)
- r311: «Ignoranza come dipinta da l'Alciati, nelle sue Emblemi.» (Tavola: Ingnoranza come depinta dall' Alciati)
- r333: «INNOCENZA.» (Tavola: Innocenza)
- r342: «INVENTIONE.» (Tavola: Inuentione)
- r360: «FRIVLI.» (Tavola: Friuli)
- r361: «CORSICA.» (Tavola: Corsica)
- r373: «Libidine, ò Lussuria.» (Tavola: Lussuria)
- r410: «AFRICA.» (Tavola: Africa)
- r411: «AMERICA.» (Tavola: America)
- r431: «NAIADI. Ninfe de fiumi.» (Tavola: Naiadi Ninfe de fiumi)
- r437: «Serenità del Giorno. Ninfa dell'aria.» (Tavola: Serenità del giorno Ninfa dell'Aria)
- r439: «Pioggia. Ninfa dell'Aria.» (Tavola: Pioggia Ninfa dell'aria)
- r440: «RVGIADA. Ninfa dell'Aria.» (Tavola: Rugiada Ninfa dell'aria)
- r445: «NOTTE.» (Tavola: Notte con le sue 4. parti)
- r446: «Parte prima .» (Tavola: Parte prima della notte)
- r447: «Se conda parte .» (Tavola: Seconda parte della notte)
- r451: «Obedienza verso Dio.» (Tavola: Obedienza verso Dio)
- r458: «OPINIONE.» (Tavola: Openione)
- r503: «POVERTA' In vno c'habbia bello ingegno.» (Tavola: Pouertà in vno ch'habbia bello ingegno)
- r517: «Profetia, come dipinta in vna facciate della Libraria di N.S. nel Vaticano .» (Tavola: Profetia)
- r550: «Sapienza humana .» (Tavola: Sapienza humana)
- r568: «SERVITV'» (Tavola: Seruitio)
- r582: «SOLITVDINE.» (Tavola: Solitudine)
- r590: «SOTTILITA'.» (Tavola: Sottilità)
- r591: «SPAVENTO.» (Tavola: Spauento)
- r606: «SVPPLICATIONE. Nelle Medaglie di Nerone .» (Tavola: Supplicatione)
- r612: «Tentatione .» (Tavola: Tentatione)
- r632: «Eolo Re de Venti.» (Tavola: Eolo Re de venti)
- r647: «VIRTV' INSVPERABILE.» (Tavola: Virtù insuperabile)
- r657: «Voluttà.» (Tavola: Voluttà)

</details>

### Очень короткие и очень длинные

Медиана – 1 112 знаков. Короче 150 знаков 35 статей; почти все – отсылки «Vedi…» или общие заголовки разделов:

- r210 Fiumi – 7: (только заголовок)
- r560 Sentimenti – 12: (только заголовок)
- r102 Complessioni – 14: (только заголовок)
- r435 Ninfe dell'Aria – 17: (только заголовок)
- r527 Rabbia – 23: Vedi à Furore .
- r578 Signoria – 24: Vedi Imperio .
- r368 Letitia – 25: Vedi Allegrezza.
- r404 Miseria – 25: Vedi à Calamità.
- r59 Carri de i setti Pianeti – 26: (только заголовок)
- r263 Giubilo – 26: Vedi Allegrezza .
- r481 Perpetuità – 26: Vedi Eternità.
- r659 Vsanza – 27: Vedi Consuetudine .
- r69 Carri de i quattro Elementi – 28: (только заголовок)
- r653 Vitio – 28: VEDI à Sceleratezza .
- r492 Piaceuolezza – 30: Vedi Affabilità.
- r413 Mormoratione – 33: Vedi à Detrattione.
- r262 Gioia d'amore – 37: Vedi Contento Amoroso.
- r319 Inditio d' Amore – 41: Vedi à giuditio d'Amore.
- r604 Studio dell'agricoltura – 43: Vedi Agricoltura .
- r610 Tempesta Ninfa dell'aria – 43: Vedi à Grandine .
- r464 Pacifico – 44: Vedi alle Beatitudini la settima .
- r570 Sete di giustitia – 47: Vedi la quarta Beatitudine .
- r504 Pouertà de spirito – 49: Vedi alla prima Beatitudine.
- r288 Grauita dell'oratione – 67: Vedi à fermezza , & grauità dell'oratione .
- r546 Rumore – 90: HVOMO armato ,che mandi saette ; cosi lo dipingeuano gli Egittij in Oro Apolline .
- r198 Fede – 107: VN huomo con vna donna, che si danno la fede stringendosi la destra mano.
- r222 Stige palude infernale – 107: Palude Infernale. VNA Ninfa di color tanè oscuro , & che versi con l'vrna acqua del medesimo colore .
- r640 Vigilanza per difendersi, & oppugnar altri – 114: DONNA, che nella destra tiene vn serpe , & con la sinistra vn dardo .
- r202 Fede maritale – 116: DONNA vestita di bianco, con le prime due dita della destra mano tiene vn'anello,cioè vna fede d'oro.
- r367 Leggierezza – 116: DONNA che habbi l'ali alle mani, a' piedi à gl'homeri, & alla testa, & sarà vestita di piuma finissima.
- r79 Carro dell'Anno – 119: Dell'istesso Vescouo. HVomo sopra vn carro con quattro caualli bianchi guidati dalle quattro stagioni.
- r174 Equalità – 125: Come dipinta nella Libraria Vaticana . DONNA , che tiene in ciascuna mano vna torcia , accendendo l'vna con l'
- r276 Gloria, & honore – 131: DOnna,riccamente vestita,che tenga molte corone d'oro, & ghirlande in mano, come premio di molte attioni virtu
- r87 Carro della Diuinità – 132: Del Petrarca. IL Padre, Figliuolo, & sopra d'essi lo Spirito santo in vn carro tirato da i quattro Euangelisti
- r565 Tatto – 142: DONNA col braccio sinistro ignudo sopra del quale tiene vn Falcone, che con gl'artigli lo stringe , & per terr

Самые длинные:

- r399 Mesi – 19 384
- r297 Hore del Giorno – 16 857
- r424 Muse – 11 636
- r48 Beatitudini – 11 234
- r298 Hore della Notte – 9 545
- r400 Mesi secondo l'agricoltura – 8 884
- r350 Vmbria – 8 709
- r463 Pace – 8 170
- r42 Auaritia – 8 107
- r171 Eloquenza – 7 399
- r349 Toscana – 7 366
- r170 Terra – 6 936
- r360 Friuli – 6 907
- r358 Lombardia – 6 812
- r359 Marca Triuisana – 6 602

r48 «Beatitudini», r297/r298 «Hore», r399/r400 «Mesi» и r424 «Muse» длинные потому, что это серии: отдельных строк для каждого часа, месяца или музы в Tavola нет, они остались подзаголовками внутри статьи.

## Формат текста

Как `text_fr` в iconologie: массив абзацев; подзаголовок – отдельный абзац с `§`; стихи и цитаты отдельной строкой присоединены к предыдущему абзацу через `¶`, строки разделены ` / `. Первый абзац – заголовок статьи.

- **Курсив снят** в обоих слоях: в эталонах его нет, а сайт показал бы звёздочки буквально.
- **Двухколоночные стихи** (например, r103–r106, r343, r347) оставлены в порядке транскрипции: две колонки читаются подряд через строку. Переставить их можно только по снимкам, на этом шаге я этого не делал.
- **Пометки `[?]` (72) и `[знак]` (59) сохранены.** В статьях о часах `[знак]` – знаки планет, а на сканах 0460–0489 это, судя по снимку 0463, просто росчерк последней буквы (на остальных страницах не сверял). Перед публикацией росчерки стоит убрать.
- **Абзацы.** На сканах 0280–0299 и 0460–0489 проза была записана построчно, я склеил её в абзацы по концу предложения; по снимкам проверены 0282, 0294, 0296 и 0463, там абзацы совпали. На остальных из этих страниц и на стыках страниц возможен лишний или пропущенный отступ.
- Замеченные огрехи транскрипции, которые я не правил: 0330 «Ipiedi» (нужно «I piedi»), 0382 «Se conda parte», 0085 «in bianco, & & l’altro» (союз повторён).

## Начало и конец книги

Записи устроены как вступительные тексты cartari (`textOnly`, `group`, `scans`), но с `text_it` и `text_it_dipl`.

**front.json**

- `r1603_title` Titolo – титульный лист, скан 0002, 469 знаков
- `r1603_dedic` Dedica a Lorenzo Saluiati – посвящение Лоренцо Сальвиати, сканы 0004–0005, 1 677 знаков
- `r1603_sonetti` Sonetti in lode dell'autore – два сонета автору, скан 0006, 1 161 знаков
- `r1603_anagramma` Anagramma – анаграмма Донноло, скан 0007, 310 знаков
- `r1603_proemio` Proemio a' lettori – вступление к читателям, сканы 0008–0015, 16 518 знаков
- `r1603_avvertimento` Avvertimento – предупреждение об опечатках, скан 0016, 472 знаков
- `r1603_tavola` Tavola delle figure che si descriuono nell'opera – указатель фигур, сканы 0017–0025, 12 031 знаков

**back.json**

- `r1603_fine` Laus Deo. Finis – конец текста, скан 0544, 40 знаков
- `r1603_imprimatur` Imprimatur – одобрение цензуры, скан 0545, 421 знаков
- `r1603_errori_intaglio` Errori commessi nell'intaglio – ошибки в гравюрах, скан 0546, 3 584 знаков
- `r1603_errori` Errori di stampa – опечатки, сканы 0547–0548, 6 698 знаков
- `r1603_registro` Registro – регистр тетрадей и колофон, скан 0549, 216 знаков

Скан 0003 – гравюра без текста, поэтому в `front.json` его нет.

## Коммиты и ветки

**nfhours/library, ветка `ripa1603-stage2`** (от origin/main 26490837), запушена:

- `fdb308f2` ripa1603: PROVENANCE — рукописные пометы
- `c369a471` ripa1603: split_articles.py and check_articles.py — cut transcription into 662 articles
- `828c32fb` ripa1603: split_articles.py — catchword ending in &
- и коммит с этим отчётом

**nfhours/ripa-1603, ветка `stage2-texts`** (от main 337456d), запушена:

- `30c503a` stage 2: split transcription into 662 articles (text_it, text_it_dipl), front/back matter
- `68e6109` entries: fix page join 0315/0316 (duplicated catchword with &)

В main ничего не слито, force-push не делался, `~/Projects/library` и ветка `seo-quick` не тронуты.

`git diff --stat origin/main` в library вместе с этим отчётом:

```
 _docs/ripa1603-stage2-articles.md            |  485 +++++++
 books/ripa1603/_text/PROVENANCE.md           |   11 +
 books/ripa1603/_text/split_log.json          | 1919 ++++++++++++++++++++++++++
 books/ripa1603/_text/tools/check_articles.py |  208 +++
 books/ripa1603/_text/tools/split_articles.py |  608 ++++++++
 5 files changed, 3231 insertions(+)
```

В `books/iconologie/`, `books/cartari/`, `app.js`, `app.css`, `index.html`, `library.json`, `motifs.json`, общих `tools/` и других книгах изменений нет.

## Три статьи целиком

Выбраны случайно из длинных, коротких и статей со стихами. Слой reading, абзацы как в данных.

### Длинная: r638 Verità (скан 0520–0523, 4 817 знаков)

> §VERITA'.
>
> VNA bellissima donna ignuda , tiene nella destra mano alta il Sole, il quale rimira , & con l'altra vn libro aperto,con vn ramo di palma,& sotto al destro piede , il globo del mondo .
>
> Verità è vn'habito dell'animo disposto à non torcere la lingua dal dritto , & proprio essere delle cose,di che egli parla,& scriue , affermando solo quello che è , & negando quello, che non è senza mutar pensiero .
>
> Ignuda si rappresenta , per dinotare, che la simplicità gli è naturale ; onde Euripide in Phænissis,dice esser semplice il parlare della verità, ne li fà bisogno di vane interpretationi ; percioche ella per se sola è opportuna . Il medesimo dice Eschilo, & Senica nell'epistola quinta,che la verità è semplice oratione,però si fà nuda , come habbiamo detto , & non deue hauere adornamento alcuno .
>
> Tiene il sole,per significare, che la verità è amica della luce, anzi ella è luce chiarissima, che dimostra quel che è .
>
> Si può anco dire che riguarda il sole cioè Dio, senza la cui luce non è verità alcuna;anzi egli è l'istessa verità ; dicendo Christo N. S. Io sono Via , Verità, & Vita .
>
> Il libro aperto,accenna,che ne i libri si suona la verità delle cose,& per ciò è lo studio delle scienze .
>
> Il ramo della palma , ne può significare la sua forza , percioche si come è noto,che la palma nō cede al peso,cosi la veritàō cede alle cose cōtrarie,& ben che molti le impugnano, nondimeno si solleua,& cresce in alto.
>
> Oltre ciò significa la fortezza,& la vittoria ; Et chine poi cōtra Timarco dice la verità hauer tanta forza , che supera tutti i pensieri humani .
>
> Bacchilide chiama la verità onnipotente, sapienza nell'Esdra al 4.cap.
>
> Et la senteza di Zerobabel Giudeo dice la verità esser più forte d'ogni altra cosa , & che volse più di tutte l'altre presso al Rè Dario .
>
> Ma che dica io delle sentenze, puoi che li fatti de i nostri Christiani amplissimamente ciò hanno prouato , essendosi molte migliaia di persone d'ogni età,d'ogni sesso,& quasi d'ogni paese esposto al spargere il sangue , & la vita per mantenere la verità della fede Christiana; onde riputando glorioso trionfo de i crudelissimi tiranni d'infinite palme , & corone , hanno la verità Christiana adornata .
>
> Il mondo sotto il piè , denota, che ella è superiore à tutte le cose del mondo , & di loro più pretiosa , anzi che è cosa diuina , onde Menandro in Nannis,dice che la verità è cittadina del cielo , & che gode solo stare tra'Dei .
>
> §Verità .
>
> DOnna risplendente, & di nobile aspetto, vestita di color bianco pomposamente, con chioma d'oro, nella destra mano tenendo vn specchio ornato di gioie, nell'altra vna bilancia d'oro .
>
> La conformità,che hà l'intelletto con le cose intelligibili si dimanda da filosofi con questo nome di verità , & perche quel che è vero è buono, & il buono è priuo di macchia , & di lordura, però si veste di bianco la verità , aggiungendosi che è simile alla luce, & la bugia alle tenebre,& à questo alludeuano le parole di Christo S.N. quando disse,quel che vi dico nelle tenebre , narrate nella luce, cioè,quel che dico inanzi alla pianezza del tempo,che sia scoperta la verità delle profetie in me ditelo voi,quando sarò salito al cielo, che sarà riuelato, & aperto il tutto, & però egli ancora è dimandato , & luce , & verità : onde lo splendore di questa figura , & il vestito si può dire che si conformino nel medesimo significato .
>
> Et lo specchio insegna, che la verità allora,è in sua perfettione , quando,come si è detto,l'intelletto si conferma con le cose intelligibili, come lo specchio è buono quando rende la vera forma della cosa, che vi risplende,& è la bilancia indicio di questa egualità .
>
> §Verità .
>
> FAnciulla ignuda, con alcuni veli bianchi d'intorno, per dimostrare, che essa deue esser ricoperta , & adornata in modo con le parole, che non si leui l'apparenza del corpo suo bello , & delicato , & di se stesso più che d'ogn'altra cosa s'adorna,& s'arricchisce .
>
> §Verità .
>
> IGnuda, come si è detto , nella destra mano il Sole, & nella sinistra vn tempo d'horologio .
>
> Il Sole le si dà in mano, per l'istessa ragione che si è detta di sopra dello splendore ; & il tempo nella man sinistra significa,che à lungo andare la verità necessariamente si scopre, & apparisce, & però è dimandata figliuola del tempo, & in lingua Greca hà il significato di cosa,che non stà occulta .
>
> §Verità .
>
> GIouanetta ignuda, tiene nella destra mano vicino al cuore vn Persico, con vna sola foglia,& nella sinistra vn'horologio da poluere .
>
> Il persico è antico ieroglifico del cuore,come la sua foglia della lingua,& si è vsato sempre in molti simili propositi la similitudine che hanno con l'vno,& con l'altra , & insegna che deue esser congionto il cuore, & la lingua , come il persico , & la sua foglia , accioche quello che si dice habbia forma , & apparenza di verità .
>
> Et l'horologio è in luogo del tempo, che si è detto nell'altra .
>

Дипломатический слой отличается в 2 абзацах.

### Короткая: r82 Carro d'Amore (скан 0087, 293 знаков)

> §CARRO D' AMORE.
>
> Come dipinto dal Petrarca. ¶QVattro destrier via più che neue biãchi / Sopra vn carro di foco vn garzõ crudo / Con arco in mano, e con saette a i fianchi / Contro del qual non val elmo, ne scudo / Sopra gl'omeri hauea sol due grand'ali / Di color mille, e tutto l'altro ignudo.
>

Дипломатический слой совпадает.

### Со стихами: r615 Terrore (скан 0505–0507, 1 966 знаков)

> §TERRORE.
>
> HVOMO con la testa di Leone, vestito di cangiante,tenendo in mano vn flagello,perche par proprietà del Leone atterire chi lo riguarda, però gl'antichi vsorno al terrore far la faccia di questo animale .
>
> Il flagello, è indicio, che il terrore sforza gl'animi , & gli guida à modo suo , & i colori ancora significano le varie passioni, alle quale impiega l'animo vn'huomo, che dal terrore si lascia spauentare .
>
> Sono ancora queste le tre cagioni, che atterriscono gli huomini,cioè gli aspetti formidabili, i successi nociui, & le subitanee mutationi delle cose; l'vno è nel viso, l'altro nella sferza ; il terzo nella veste di cangiante .
>
> Pausania finge, che Marte per commissione di Gioue vada à suscitar guerra fra gl'Argiui, & i Thebani,& dice che pigliò lo spauento, & il terrore, & gli fece andare auanti , & lo disegna in parte, & in parte descriue gli effetti,che da lui vengono, & si è voltato in lingua nostra così . ¶Della plebe crudel, che hà intorno elegge / Il terror , e à i destrier lo manda inanzi , / Al cui poter non è , che il suo pareggi , / In far temer altrui, non che l'auanzi, / Per costui pur che l'huom, il ver dispregge . / Se nel timido petto, auuien, che stanzi / Il mostro horrendo, che hà voce infinite, / Et mani sempre al mal poste, & ardite . / Vna sola non è sempre la faccia, / Ma molte , e tutte in variati aspetti . / Che si cangiano ogn'hor, pur che à lui piaccia / Di accordar quei co' spauentosi detti. / Quelli ne' cuori humani si forte caccia, / Che à dar loro ogni fede sono astretti . / Et con tanto spauento spesso assale / Le Città, che poi credono ogni male .
>
> Il Terrore depinto con la faccia di Leone,racconta Pausania,che si vedea scolpito presso à gl'Elei nello Scudo di Agamennone, ma che in molte altre occasione si dipingeua donna infuriata , & terribile, forse per memoria di Medusa , la testa della quale era da Domitiano portata inanz' al petto nell'armatura, per dare terrore, & spauento à chi lo miraua .
>

Дипломатический слой совпадает.
