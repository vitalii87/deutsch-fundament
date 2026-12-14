/* Original, finite exercises. Stages describe scaffolding, not CEFR certification. */
const TRAINER_T=(uk,en,de,ru)=>(FUNDAMENT_LOCALES[uk]=[en,de],FUNDAMENT_RUSSIAN[uk]=ru,uk);
TRAINER_T('Тренажер речень','Sentence practice','Satztraining','Тренажёр предложений');
TRAINER_T('Від простого речення до власної думки.','From a simple sentence to your own thought.','Vom einfachen Satz zum eigenen Gedanken.','От простого предложения к собственной мысли.');
TRAINER_T('Короткі заняття, повторення помилок і чотири сходинки складності.','Short sessions, review of mistakes and four stages of difficulty.','Kurze Einheiten, Fehler wiederholen und vier Übungsstufen.','Короткие занятия, повторение ошибок и четыре ступени сложности.');
const TRAINER_DATA=(()=>{
 const T=(uk,en,de,ru)=>({uk,en,de,ru});
 const rules={
  v2:T('У розповідному реченні дієслово на другій позиції. Після часу на початку — дієслово, потім підмет.','In a statement the finite verb is second. An initial time phrase is followed by the verb, then the subject.','Im Aussagesatz steht das finite Verb auf Position zwei. Nach einer Zeitangabe am Anfang folgen Verb und Subjekt.','В повествовательном предложении глагол на второй позиции. После времени в начале — глагол, затем подлежащее.'),
  question:T('У запитанні без питального слова дієслово перше. Після питального слова — дієслово й підмет.','In a yes/no question the verb is first. A question word is followed by verb and subject.','In Ja/Nein-Fragen steht das Verb zuerst. Nach einem Fragewort folgen Verb und Subjekt.','В вопросе без вопросительного слова глагол первый. После вопросительного слова — глагол и подлежащее.'),
  bracket:T('Відмінюване дієслово — друге, інфінітив або відокремлювана частина — у кінці.','The finite verb is second; the infinitive or separable prefix goes at the end.','Das finite Verb steht auf Position zwei, Infinitiv oder abtrennbarer Zusatz am Ende.','Спрягаемый глагол — второй, инфинитив или отделяемая часть — в конце.'),
  dat:T('Mit, bei, zu, von вимагають Dativ. Перевір рід: der/das → dem, die → der.','Mit, bei, zu and von take Dativ. Check gender: der/das → dem, die → der.','Mit, bei, zu und von verlangen Dativ: der/das → dem, die → der.','Mit, bei, zu, von требуют Dativ. Проверь род: der/das → dem, die → der.'),
  akk:T('Прямий об’єкт тут має Akkusativ: der → den, ein → einen. Для das форма ein не змінюється.','The direct object here takes Akkusativ: der → den, ein → einen. For das, ein stays unchanged.','Das direkte Objekt steht hier im Akkusativ: der → den, ein → einen. Bei das bleibt ein unverändert.','Прямое дополнение здесь в Akkusativ: der → den, ein → einen. Для das форма ein не меняется.'),
  verb:T('Узгоджуй дієслово з підметом: ich -e, du -st, er/sie/es -t, wir/Sie -en; у модальних є особливі форми.','Match the verb to the subject: ich -e, du -st, er/sie/es -t, wir/Sie -en; modal verbs have special forms.','Passe das Verb ans Subjekt an: ich -e, du -st, er/sie/es -t, wir/Sie -en; Modalverben haben Sonderformen.','Согласуй глагол с подлежащим: ich -e, du -st, er/sie/es -t, wir/Sie -en; у модальных особые формы.'),
  weil:T('Після weil відмінюване дієслово стоїть у кінці підрядного речення. Перед weil ставимо кому.','After weil the finite verb goes to the end of the subordinate clause. Put a comma before weil.','Nach weil steht das finite Verb am Ende des Nebensatzes. Vor weil steht ein Komma.','После weil спрягаемый глагол стоит в конце придаточного. Перед weil ставим запятую.'),
  perfect:T('Perfekt: haben/sein на другій позиції, Partizip II у кінці. Gehen і fahren у цих реченнях — із sein.','Perfekt: haben/sein second, Partizip II at the end. Gehen and fahren use sein in these sentences.','Perfekt: haben/sein auf Position zwei, Partizip II am Ende. Gehen und fahren stehen hier mit sein.','Perfekt: haben/sein на второй позиции, Partizip II в конце. Gehen и fahren в этих предложениях — с sein.'),
  polite:T('Ввічливе прохання: Könnten Sie …? Інфінітив стоїть у кінці. Звертання Sie узгоджується з könnten.','A polite request: Könnten Sie …? The infinitive goes at the end. Sie takes könnten.','Höfliche Bitte: Könnten Sie …? Der Infinitiv steht am Ende. Zu Sie gehört könnten.','Вежливая просьба: Könnten Sie …? Инфинитив стоит в конце. Обращение Sie согласуется с könnten.')
 };
 const topics=[
 {id:'course',title:T('Курси й навчання','Courses and learning','Kurs und Lernen','Курсы и учёба'),tasks:[
  ['o',['Ich','lerne','jeden Tag','Deutsch.'],'v2'],['o',['Wann','beginnt','der Kurs?'],'question'],
  ['f','Ich ___ jeden Tag Deutsch. (lernen)',['lerne'],'verb'],['f','Ich fahre mit ___ Bus zum Kurs. (der)',['dem'],'dat'],
  ['w','Heute / ich / Deutsch / lernen',['Heute lerne ich Deutsch.'],'v2'],['w','Ich lerne Deutsch, weil / ich / hier / arbeiten / möchten',['Ich lerne Deutsch, weil ich hier arbeiten möchte.'],'weil'],
  ['t','Sie können morgen nicht zum Deutschkurs kommen. Schreiben Sie Ihrer Lehrerin: Grund, Bitte um die Hausaufgaben, nächster Kurstag.','Liebe Frau Weber, morgen kann ich nicht zum Kurs kommen, weil ich arbeiten muss. Könnten Sie mir bitte die Hausaufgaben schicken? Am Freitag bin ich wieder im Kurs.','weil']
 ]},
 {id:'work',title:T('Робота','Work','Arbeit','Работа'),tasks:[
  ['o',['Morgen','arbeite','ich','bis fünf Uhr.'],'v2'],['o',['Ich','muss','heute','arbeiten.'],'bracket'],
  ['f','Er ___ heute arbeiten. (müssen)',['muss'],'verb'],['f','Ich spreche mit ___ Kollegin. (die)',['der'],'dat'],
  ['w','Gestern / ich / acht Stunden / arbeiten (Perfekt)',['Gestern habe ich acht Stunden gearbeitet.'],'perfect'],['w','Ich komme später, weil / mein Zug / Verspätung / haben',['Ich komme später, weil mein Zug Verspätung hat.'],'weil'],
  ['t','Ihr Zug hat Verspätung. Schreiben Sie Ihrer Kollegin: Grund, Ankunft um 10 Uhr, Bitte um Information an den Chef.','Guten Morgen, ich komme heute später, weil mein Zug Verspätung hat. Ich bin um zehn Uhr im Büro. Könnten Sie bitte den Chef informieren?','polite']
 ]},
 {id:'health',title:T('Лікар і здоров’я','Doctor and health','Arzt und Gesundheit','Врач и здоровье'),tasks:[
  ['o',['Ich','brauche','einen Termin.'],'v2'],['o',['Können','Sie','mir','helfen?'],'question'],
  ['f','Ich brauche ___ Termin. (ein)',['einen'],'akk'],['f','Ich bin bei ___ Ärztin. (die)',['der'],'dat'],
  ['w','Gestern / ich / zum Arzt / gehen (Perfekt)',['Gestern bin ich zum Arzt gegangen.'],'perfect'],['w','Ich bleibe zu Hause, weil / ich / krank / sein',['Ich bleibe zu Hause, weil ich krank bin.'],'weil'],
  ['t','Sie brauchen einen Arzttermin. Schreiben Sie der Praxis: Seit gestern Kopfschmerzen, Termin am Vormittag, Bitte um Rückruf.','Guten Tag, ich habe seit gestern Kopfschmerzen. Ich brauche einen Termin am Vormittag. Könnten Sie mich bitte zurückrufen?','polite']
 ]},
 {id:'home',title:T('Житло й побут','Home and everyday life','Wohnen und Alltag','Жильё и быт'),tasks:[
  ['o',['Die Heizung','funktioniert','nicht.'],'v2'],['o',['Ich','rufe','heute','den Vermieter','an.'],'bracket'],
  ['f','Ich rufe ___ Vermieter an. (der)',['den'],'akk'],['f','Könnten Sie bitte morgen ___? (kommen)',['kommen'],'polite'],
  ['w','Könnten / Sie / bitte / die Heizung / reparieren',['Könnten Sie bitte die Heizung reparieren?'],'polite'],['w','Ich rufe an, weil / die Heizung / nicht / funktionieren',['Ich rufe an, weil die Heizung nicht funktioniert.'],'weil'],
  ['t','Die Heizung funktioniert seit gestern nicht. Schreiben Sie dem Vermieter: Problem, Bitte um Reparatur, Zeit zu Hause.','Guten Tag, die Heizung funktioniert seit gestern nicht. Könnten Sie bitte eine Reparatur organisieren? Morgen bin ich ab vierzehn Uhr zu Hause.','polite']
 ]},
 {id:'shopping',title:T('Покупки','Shopping','Einkaufen','Покупки'),tasks:[
  ['o',['Ich','möchte','ein Brot','kaufen.'],'bracket'],['o',['Wie viel','kostet','das Brot?'],'question'],
  ['f','Ich möchte ___ Apfel. (ein)',['einen'],'akk'],['f','Ich ___ ein Brot gekauft. (haben, ich)',['habe'],'perfect'],
  ['w','Gestern / ich / ein Brot / kaufen (Perfekt)',['Gestern habe ich ein Brot gekauft.'],'perfect'],['w','Ich möchte die Jacke zurückgeben, weil / sie / zu klein / sein',['Ich möchte die Jacke zurückgeben, weil sie zu klein ist.'],'weil'],
  ['t','Sie haben gestern eine Jacke gekauft. Sie ist zu klein. Schreiben Sie dem Geschäft: Kauf, Problem, Bitte um Umtausch.','Guten Tag, gestern habe ich bei Ihnen eine Jacke gekauft. Sie ist zu klein. Könnte ich die Jacke bitte umtauschen?','polite']
 ]},
 {id:'travel',title:T('Дорога й зустрічі','Travel and appointments','Unterwegs und Termine','Дорога и встречи'),tasks:[
  ['o',['Der Zug','kommt','um neun Uhr','an.'],'bracket'],['o',['Wann','fährt','der Bus','ab?'],'question'],
  ['f','Ich fahre mit ___ Zug. (der)',['dem'],'dat'],['f','Gestern ___ ich nach Berlin gefahren. (sein, ich)',['bin'],'perfect'],
  ['w','Morgen / ich / mit dem Zug / nach Berlin / fahren',['Morgen fahre ich mit dem Zug nach Berlin.','Morgen fahre ich nach Berlin mit dem Zug.'],'v2'],['w','Ich komme später, weil / der Bus / nicht / kommen',['Ich komme später, weil der Bus nicht kommt.'],'weil'],
  ['t','Sie schaffen den vereinbarten Termin nicht. Schreiben Sie einer Freundin: Bus ausgefallen, neuer Vorschlag 15 Uhr am Bahnhof, Frage, ob das passt.','Hallo Anna, ich komme später, weil der Bus nicht fährt. Können wir uns um fünfzehn Uhr am Bahnhof treffen? Passt dir das?','question']
 ]}
 ];
 const links={v2:'satz-basis',question:'satz-basis',bracket:'modalverben',dat:'artikel-basis',akk:'artikel-basis',verb:'praesens',weil:'nebensaetze',perfect:'starke-verben',polite:'konjunktiv-zwei'};
 const tasks=[];for(const topic of topics)topic.tasks.forEach((row,i)=>{const [type,prompt,value]=row,rule=type==='o'?value:row[3];const stage={o:1,f:2,w:3,t:4}[type];tasks.push({id:`sent-${topic.id}-${i+1}`,topic:topic.id,type,stage,prompt,answers:type==='o'?[prompt.join(' ')]:type==='t'?[]:value,model:type==='t'?value:'',rule:rules[rule],link:links[rule]});});
 return {topics:topics.map(({id,title})=>({id,title})),tasks};
})();
