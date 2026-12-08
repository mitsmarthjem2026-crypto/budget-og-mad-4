// Budget og Mad – Blomster: plejeguide til planter (version 226).
// Hver plante: id, navn, latin, gruppe, svær (1 let – 3 svær), lys, vand [dage mellem vanding sommer, vinter],
// giftig (for kæledyr/børn), kort, placering, vanding, jord, goedning, vinter, problemer [[tegn, hvad du gør]], tip.
// Fotos: fotos/blomster/<id>.jpg – kilder i BL_FOTO_KILDE (blomster-fotos.js) og kilder.txt.
const BL_GRUPPER = [['alle', '🌿 Alle'], ['start', '⭐ Nemme at starte med'], ['ugiftig', '🐾 Ugiftige for kæledyr'], ['stue', '🪴 Stueplanter'], ['blomst', '🌸 Blomstrende'], ['let', '💪 Næsten umulige at slå ihjel'], ['jul', '🎄 Jul og vinter'], ['have', '🌻 Have og altan'], ['krydder', '🌱 Krydderurter'], ['spis', '🍓 Spiselige']];

const BL_PLANTER = [
{id:'monstera',navn:'Monstera (fingerfilodendron)',latin:'Monstera deliciosa',gruppe:['stue'],svaer:1,lys:'Lyst, men ikke direkte middagssol',vand:[7,14],giftig:'Giftig for katte, hunde og små børn, hvis de tygger på bladene.',
kort:'Den store, populære plante med huller i bladene. Den vokser hurtigt og tilgiver det meste, hvis bare den ikke står i vand.',
placering:'Stil den 1–2 meter fra et vindue mod øst eller vest. Et syd-vindue er fint, hvis der er et tyndt gardin imellem. For lidt lys giver små blade uden huller. Undgå træk fra en dør, der står åben om vinteren, og hold den væk fra radiatoren.',
vanding:'Vand grundigt, til vandet løber ud i bunden af potten, og hæld det overskydende vand ud af underskålen efter 15 minutter. Vand først igen, når de øverste 3–4 cm jord er tørre. Stik en finger ned i jorden og mærk efter. Om sommeren er det ca. hver uge, om vinteren hver 2. uge.',
jord:'Almindelig god pottejord blandet med lidt barkflis eller perlite, så jorden er luftig. Potten SKAL have hul i bunden. Skift til en lidt større potte hvert 2. år om foråret.',
goedning:'Flydende grøn plantegødning hver 2. uge fra april til september. Ingen gødning om vinteren.',
vinter:'Vand mindre og stil den lidt tættere på vinduet, fordi der er mindre lys. Den kan godt lide 18–24 grader.',
problemer:[['Gule blade','For meget vand. Lad jorden tørre mere ud, og tjek at potten har hul i bunden.'],['Brune, sprøde kanter','For tør luft eller for lidt vand. Vand lidt oftere og hold den væk fra radiatoren.'],['Ingen huller i nye blade','For lidt lys. Flyt den tættere på et vindue.'],['Den vælter og bliver lang','Giv den en mospind at klatre op ad.']],
tip:'Tør bladene af med en fugtig klud en gang om måneden. Så kan de tage mere lys ind, og planten ser flottere ud.'},

{id:'gummifigen',navn:'Gummifigen (gummitræ)',latin:'Ficus elastica',gruppe:['stue','let'],svaer:1,lys:'Meget lyst, gerne lidt morgensol',vand:[7,14],giftig:'Mælkesaften er giftig og kan irritere huden. Hold den væk fra katte og hunde.',
kort:'Store, blanke, mørkegrønne blade. Robust og nem, og den kan blive til et helt lille træ.',
placering:'Et lyst sted tæt ved et vindue. Den tåler lidt sol, men ikke stærk middagssol bag glas om sommeren. Når den først har fundet sin plads, så lad den stå. Den hader at blive flyttet rundt.',
vanding:'Lad de øverste 2–3 cm af jorden tørre, før du vander igen. Vand grundigt, og hæld vandet i underskålen ud. Bladene hænger lidt, når den er meget tørstig.',
jord:'Almindelig pottejord. Skift potte hvert 2.–3. år om foråret.',
goedning:'Gødning hver 2.–3. uge fra april til september.',
vinter:'Vand sjældnere. Den kan smide nogle af de nederste blade, hvis den står mørkt eller koldt (under 15 grader).',
problemer:[['Bladene falder af','Den er blevet flyttet, står i træk, eller har fået for meget vand. Giv den ro et fast sted.'],['Gule nederste blade','For meget vand. Vent længere mellem vandingerne.'],['Lang og tynd stamme','For lidt lys. Klip toppen af om foråret, så den bliver buskét.']],
tip:'Tør støv af bladene med en fugtig klud. Brug aldrig bladglans-spray, den lukker bladenes porer.'},

{id:'birkefigen',navn:'Birkefigen',latin:'Ficus benjamina',gruppe:['stue'],svaer:2,lys:'Meget lyst, tåler morgen- og aftensol',vand:[5,10],giftig:'Mælkesaften er giftig for katte og hunde.',
kort:'Et lille indendørs træ med mange små blade. Smuk, men lidt fornærmet, hvis den bliver flyttet.',
placering:'Et lyst sted ved et vindue, gerne mod øst eller vest. Find én god plads, og lad den blive der. Undgå træk og kold luft fra vinduer om vinteren.',
vanding:'Hold jorden let fugtig, men aldrig våd. Vand, når overfladen er tør. Brug vand, der har stuetemperatur.',
jord:'Almindelig pottejord med god dræning. Ompot hvert 2.–3. år.',
goedning:'Hver 2. uge fra april til september.',
vinter:'Den taber tit blade i oktober–november, når lyset bliver mindre. Det er normalt. Vand lidt mindre, og stil den så lyst som muligt.',
problemer:[['Mange blade falder af','Den er blevet flyttet, står i træk eller har fået for lidt lys. Bladene kommer igen, hvis den får ro.'],['Klistrede blade','Skjoldlus eller bladlus. Tør bladene af med sæbevand (1 tsk brun sæbe i 1 liter vand).']],
tip:'Drej ikke potten hele tiden. Den vænner sig til lyset fra én side.'},

{id:'fiolinfigen',navn:'Fiolinfigen',latin:'Ficus lyrata',gruppe:['stue'],svaer:3,lys:'Meget lyst, gerne lidt sol',vand:[7,12],giftig:'Giftig for katte og hunde.',
kort:'Store blade formet som en violin. Meget flot, men kræsen: den vil have masser af lys og stabile forhold.',
placering:'Helt tæt på et stort vindue. Den er en af de planter, der har brug for allermest lys indendørs. Ingen træk, og ikke tæt på radiator.',
vanding:'Vand grundigt, når de øverste 5 cm jord er tørre. Lad den aldrig stå i vand i underskålen, det giver brune pletter.',
jord:'Luftig pottejord. Potten skal have hul i bunden.',
goedning:'Hver 2. uge fra april til september.',
vinter:'Vand mindre. Stil den det lyseste sted i huset. Ingen gødning.',
problemer:[['Brune pletter midt på bladet','For meget vand og våd jord. Lad den tørre mere ud.'],['Brune, tørre kanter','For tør luft eller for lidt vand.'],['Blade falder af','Den er blevet flyttet, eller den står mørkt.']],
tip:'Drej potten en kvart omgang hver 2. uge om sommeren, så den vokser lige.'},

{id:'svigermor',navn:'Svigermors skarpe tunge',latin:'Sansevieria trifasciata (Dracaena)',gruppe:['stue','let'],svaer:1,lys:'Alt fra skygge til fuld sol',vand:[14,30],giftig:'Let giftig for katte og hunde.',
kort:'Høje, stive blade. Nærmest umulig at slå ihjel – den eneste måde er at give den for meget vand.',
placering:'Den kan stå næsten overalt: i et mørkt hjørne, på et badeværelse eller i et solrigt vindue. Den vokser hurtigere med mere lys.',
vanding:'Lad jorden tørre HELT ud, før du vander igen. Om sommeren ca. hver 2. uge, om vinteren kun en gang om måneden eller sjældnere. Vand aldrig ned midt i bladrosetten.',
jord:'Kaktusjord eller pottejord blandet med sand. En tung lerpotte er godt, så den ikke vælter.',
goedning:'Kaktusgødning 1 gang om måneden fra april til september.',
vinter:'Næsten ingen vand. Den kan tåle ned til 12 grader.',
problemer:[['Bløde, gule blade nede ved jorden','Rod-råd fra for meget vand. Tag den op, skær de bløde dele væk, og plant den i tør kaktusjord.'],['Bladene vælter','For lidt lys eller for meget vand.']],
tip:'Perfekt til folk, der glemmer at vande. Den renser også luften og kan stå i soveværelset.'},

{id:'zamie',navn:'Zamioculcas (zamie)',latin:'Zamioculcas zamiifolia',gruppe:['stue','let'],svaer:1,lys:'Halvskygge til lyst, ikke stærk sol',vand:[14,28],giftig:'Giftig, hvis den spises. Hold den væk fra børn og dyr.',
kort:'Blanke, mørkegrønne blade på lange stilke. Tåler mørke og at blive glemt.',
placering:'Godt til mørkere rum og gange. Den vokser bedst et lyst sted uden direkte sol.',
vanding:'Den gemmer vand i sine tykke rødder. Vand først, når jorden er helt tør hele vejen ned. Ca. hver 2.–3. uge om sommeren og en gang om måneden om vinteren.',
jord:'Pottejord blandet med lidt sand eller perlite.',
goedning:'Gødning 1 gang om måneden fra april til september.',
vinter:'Meget lidt vand. Ellers ingen særlige krav.',
problemer:[['Gule blade','Næsten altid for meget vand. Stop med at vande, til jorden er knastør.'],['Stilkene hælder','For lidt lys. Flyt den lidt tættere på et vindue.']],
tip:'Vask hænder efter du har klippet i den – saften kan irritere huden.'},

{id:'pengetrae',navn:'Pengetræ (Crassula)',latin:'Crassula ovata',gruppe:['stue','let'],svaer:1,lys:'Fuld sol og meget lyst',vand:[10,30],giftig:'Let giftig for katte og hunde.',
kort:'En sukkulent med tykke, runde blade som små mønter. Den kan leve i mange år og blive til et lille træ.',
placering:'I et solrigt vindue mod syd eller vest. Om sommeren kan den stå ude på altanen, når der ikke er frost.',
vanding:'Vand grundigt, og lad jorden tørre helt ud, før du vander igen. Bladene bliver lidt rynkede, når den er tørstig.',
jord:'Kaktusjord. Brug en tung potte, for planten bliver topstung.',
goedning:'Kaktusgødning 1 gang om måneden om sommeren.',
vinter:'Køligt (10–15 grader) og næsten tørt. Så kan den få små hvide blomster.',
problemer:[['Bladene falder af','For meget vand eller for koldt.'],['Rynkede blade','For lidt vand. Giv den en grundig vanding.'],['Lange tynde grene','For lidt lys.']],
tip:'Knæk et blad af og læg det på jord. Så får du en ny plante at forære væk.'},

{id:'gyldenranke',navn:'Gyldenranke (pothos)',latin:'Epipremnum aureum',gruppe:['stue','let'],svaer:1,lys:'Halvskygge til lyst',vand:[7,14],giftig:'Giftig for katte og hunde.',
kort:'En hængeplante med hjerteformede, grøn-gule blade. Vokser hurtigt og er god for begyndere.',
placering:'På en hylde eller i en ampel, så rankerne kan hænge ned. Den kan stå et stykke fra vinduet. Mere lys giver flere gule striber i bladene.',
vanding:'Vand, når den øverste halvdel af jorden er tør. Bladene hænger lidt, når den er tørstig, og retter sig igen efter en vanding.',
jord:'Almindelig pottejord.',
goedning:'Hver 2. uge om sommeren.',
vinter:'Vand mindre. Den kan tåle ned til 15 grader.',
problemer:[['Gule blade','For meget vand.'],['Lange ranker med få blade','For lidt lys. Klip rankerne, så den bliver tættere.']],
tip:'Klip et stykke ranke med 2–3 blade og stil det i et glas vand. Efter et par uger har det rødder.'},

{id:'bjergpalme',navn:'Bjergpalme (stuepalme)',latin:'Chamaedorea elegans',gruppe:['stue','let','start'],svaer:1,lys:'Indirekte lys, tåler lidt mørke',vand:[7,14],giftig:'Ikke giftig for katte og hunde.',
kort:'En lille, nem palme med bløde, lysegrønne palmeblade. Den vokser langsomt og klarer sig fint i en almindelig stue.',
placering:'Et lyst sted uden direkte sol, fx 1–3 meter fra et vindue. Den klarer også et sted med mindre lys. Direkte sol giver gule, brændte blade. Hold den væk fra radiatoren.',
vanding:'Vand, når det øverste lag jord (2–3 cm) begynder at tørre. Hæld altid overskydende vand ud af skjulepotten efter 15 minutter. Om vinteren skal den have mindre vand.',
jord:'Almindelig pottejord eller palmejord. Den kan godt lide at stå lidt trangt, så skift kun potte hvert 2.–3. år.',
goedning:'Svag gødning 1 gang om måneden fra april til september.',
vinter:'Vand sjældnere og stil den lyst. Tør luft fra radiatorer giver brune spidser, så spray gerne bladene en gang imellem.',
problemer:[['Brune bladspidser','Tør luft eller for lidt vand.'],['Gule blade','For meget sol eller for meget vand.'],['Fine spind under bladene','Spindemider. Brus planten af i badet.']],
tip:'I potten sidder der tit mange små planter sammen. Det er derfor, den ser så tæt og frodig ud – del den ikke.'},

{id:'aspidistra',navn:'Aspidistra (støbejernsplante)',latin:'Aspidistra elatior',gruppe:['stue','let','start'],svaer:1,lys:'Skygge til halvskygge – også mørke hjørner',vand:[7,14],giftig:'Ikke giftig for katte og hunde.',
kort:'Store, mørkegrønne blade. Den kaldes støbejernsplanten, fordi den tåler næsten alt: mørke, kulde og at blive glemt.',
placering:'Godt i et hjørne med lidt dagslys, i en gang eller i et køligt rum. Aldrig i direkte sol – så får bladene brune pletter.',
vanding:'Hold jorden let fugtig om sommeren. Om vinteren skal den tørre lidt mere ud mellem vandingerne. Den tåler bedre at blive glemt end at stå i vand.',
jord:'Almindelig pottejord. Den vokser langsomt og skal kun have ny potte hvert 3.–4. år.',
goedning:'Svag gødning 1 gang om måneden fra april til september.',
vinter:'Den klarer sig fint køligt, helt ned til 7–10 grader. Vand mindre.',
problemer:[['Brune pletter på bladene','For meget sol.'],['Gule blade','For meget vand eller for meget gødning.'],['Brune, tørre spidser','Tør luft. Tør bladene af med en fugtig klud.']],
tip:'Klip gamle, grimme blade helt nede ved jorden. Der kommer nye op.'},

{id:'voksblomst',navn:'Porcelænsblomst (voksblomst, hoya)',latin:'Hoya carnosa',gruppe:['stue','blomst','let','start'],svaer:1,lys:'Lyst, gerne lidt morgen- eller aftensol',vand:[10,21],giftig:'Ikke giftig for katte og hunde.',ekstra:['voksblomst-2','voksblomst-3','voksblomst-4'],
kort:'En klatre- og hængeplante med tykke, blanke blade og runde klaser af stjerneformede blomster, der ser ud, som om de er lavet af voks. Blomsterne dufter sødt, især om aftenen.',
placering:'Et lyst sted tæt ved et vindue, gerne mod øst eller vest. Lidt sol er godt og giver flere blomster, men undgå brændende middagssol bag glas om sommeren. Den kan hænge i en ampel eller klatre op ad en bøjle. Når den har knopper, må den ikke flyttes eller drejes – så taber den dem.',
vanding:'De tykke blade gemmer vand, så den tåler at blive glemt. Lad jorden tørre næsten helt ud, før du vander grundigt igen, og hæld vandet i underskålen ud. Om sommeren ca. hver 10. dag, om vinteren hver 3. uge.',
jord:'Luftig jord: pottejord blandet med orkidé-bark eller perlite. Den blomstrer bedst, når den står lidt trangt, så skift kun potte hvert 2.–3. år.',
goedning:'Svag blomstergødning hver 3.–4. uge fra april til august.',
vinter:'Køligere (12–16 grader) og mindre vand om vinteren giver flere blomster næste sommer.',
problemer:[['Ingen blomster','For lidt lys, eller for stor potte. Giv den mere lys, og vær tålmodig: unge planter blomstrer først efter et par år.'],['Gule, bløde blade','For meget vand. Lad jorden tørre mere ud.'],['Rynkede blade','Tørstig. Giv den en grundig vanding.'],['Klistrede dråber under blomsterne','Det er nektar fra blomsterne – helt normalt.']],
tip:'Klip ALDRIG de gamle blomsterstilke af, når blomsterne er visnet. Der kommer nye blomster fra de samme stilke år efter år.'},

{id:'laebestift',navn:'Læbestiftplante',latin:'Aeschynanthus (fx A. humilis og A. radicans)',gruppe:['stue','blomst'],svaer:2,lys:'Lyst, men ingen stærk middagssol',vand:[5,10],giftig:'Ikke giftig for katte og hunde.',ekstra:['laebestift-2','laebestift-3'],
kort:'En hængeplante med lange ranker, blanke blade og røde blomster, der kommer ud af en mørk "hylster" – som en læbestift, der skrues op. Den er perfekt i en hængekurv.',
placering:'I en ampel eller på en høj hylde tæt ved et vindue, gerne mod øst eller vest. Den vil have meget lys for at blomstre, men stærk middagssol svider bladene. Den kan godt lide varme (18–25 grader) og fugtig luft, så den trives fint i et lyst køkken eller badeværelse. Undgå træk og kolde vinduer om vinteren.',
vanding:'Vand, når de øverste 2–3 cm jord er tørre. Hold jorden let fugtig, mens den blomstrer, men lad den aldrig stå i vand. Brug lunkent vand, gerne regnvand. Om vinteren skal den have mindre vand.',
jord:'Luftig jord: pottejord blandet med orkidé-bark eller perlite. Den blomstrer bedst, når potten er lidt for lille, så skift kun potte hvert 2.–3. år.',
goedning:'Blomstergødning hver 2. uge fra april til september.',
vinter:'En kølig periode (ca. 15 grader) i et par måneder om vinteren, med mindre vand, får den til at sætte mange blomster om foråret.',
problemer:[['Bladene falder af','Kulde, træk eller for meget vand.'],['Ingen blomster','For lidt lys, eller den har ikke haft en kølig hvileperiode om vinteren.'],['Lange, bare ranker','Klip rankerne ned med en tredjedel efter blomstringen, så bliver den tæt igen.']],
tip:'Stiklinger af rankerne (10 cm) slår nemt rod i et glas vand. Sæt flere i samme potte, så bliver den hurtigt fyldig.'},

{id:'gloxinia',navn:'Gloxinia',latin:'Sinningia speciosa',gruppe:['stue','blomst'],svaer:2,lys:'Lyst, ingen direkte sol',vand:[3,0],giftig:'Ikke giftig for katte og hunde.',ekstra:['gloxinia-2','gloxinia-3','gloxinia-4','gloxinia-5','gloxinia-6','gloxinia-7'],
kort:'Store, fløjlsbløde klokkeblomster i lilla, rosa, rød eller hvid over bløde, lodne blade. Meget flot, men den kræver lidt mere opmærksomhed med vandingen.',
placering:'Et lyst sted uden direkte sol, fx i et vindue mod øst eller nord. Varmt (18–24 grader) og uden træk. Sol giver brune pletter på bladene.',
vanding:'Hold jorden jævnt fugtig, mens den vokser og blomstrer – den må hverken tørre ud eller stå i vand. Vand ved jorden eller nedefra i underskålen, og hæld resten ud efter 20 minutter. Vand på bladene og blomsterne giver pletter og råd. Brug lunkent vand.',
jord:'Luftig, let jord, fx violjord. Potten skal have hul i bunden.',
goedning:'Svag blomstergødning hver 2. uge, mens den vokser og blomstrer.',
vinter:'Efter blomstringen visner bladene, og planten går i hvile. Stop langsomt med at vande, og lad knolden hvile tørt og køligt (ca. 12–15 grader) i 2–3 måneder. Om foråret: ny jord, lidt vand, og den skyder igen.',
problemer:[['Blomsterne og knopperne rådner','Vand på blomsterne eller for våd jord.'],['Lyse eller brune pletter på bladene','Koldt vand på bladene eller direkte sol.'],['Den visner efter blomstringen','Det er normalt – den skal hvile. Smid den ikke ud!'],['Lange stilke og få blomster','For lidt lys.']],
tip:'Pil visne blomster af nede ved stilken. Så kommer der nye knopper i flere måneder.'},

{id:'streptocarpus',navn:'Streptocarpus (kapviol)',latin:'Streptocarpus',gruppe:['stue','blomst'],svaer:2,lys:'Lyst, ingen direkte sol',vand:[5,8],giftig:'Ikke giftig for katte og hunde.',ekstra:['streptocarpus-2','streptocarpus-3','streptocarpus-4','streptocarpus-5','streptocarpus-6','streptocarpus-7','streptocarpus-8','streptocarpus-9','streptocarpus-10','streptocarpus-11','streptocarpus-12'],
kort:'En slægtning til usambaraviolen med lange, rynkede blade og mange tragtformede blomster på tynde stilke – ofte lilla, blå, hvide eller vinrøde. Den kan blomstre fra forår til langt ud på efteråret.',
placering:'I et lyst vindue mod øst eller nord, eller et stykke fra et syd-vindue. Den vil have meget lys for at blomstre, men stærk sol giver brune pletter på bladene. Den trives ved almindelig stuetemperatur (16–22 grader) og kan ikke lide træk.',
vanding:'Lad de øverste 2 cm jord tørre, før du vander igen. Den tåler bedre at blive lidt tør end at stå vådt – for meget vand får rødderne til at rådne. Vand ved jorden eller nedefra i underskålen, og hæld resten ud efter 20 minutter. Brug lunkent vand.',
jord:'Let og luftig jord, fx violjord eller pottejord med perlite. Den vil have en lav, bred potte, for rødderne går ikke dybt.',
goedning:'Svag blomstergødning hver 2. uge fra marts til september.',
vinter:'Vand mindre, og stil den så lyst som muligt. Den kan holde en pause med blomstringen og starter igen i foråret.',
problemer:[['Slappe blade','Både for lidt og for meget vand kan give slappe blade. Mærk på jorden: er den tør, så vand. Er den våd, så lad den tørre.'],['Brune bladspidser','Tør luft eller gamle blade. Klip de brune spidser af med en saks.'],['Ingen blomster','For lidt lys eller mangel på gødning.'],['Lyse eller brune pletter','Direkte sol eller koldt vand på bladene.']],
tip:'Klip de afblomstrede stilke helt nede ved bladet. Så bruger planten kræfterne på nye blomster. Et blad, skåret i stykker og stukket i jord, kan blive til mange nye planter.'},

{id:'filodendron',navn:'Filodendron (hjertebladet)',latin:'Philodendron hederaceum',gruppe:['stue','let'],svaer:1,lys:'Halvskygge til lyst, ingen stærk sol',vand:[7,14],giftig:'Giftig for katte, hunde og små børn, hvis de tygger på bladene.',
kort:'En nem hængeplante med blanke, hjerteformede blade. Den vokser hurtigt og klarer sig også et stykke fra vinduet.',
placering:'På en hylde eller i en ampel, så rankerne kan hænge ned. Lyst, men ikke i direkte sol, der giver blege, brændte blade. Den kan også klatre op ad en mospind.',
vanding:'Vand, når de øverste 2–3 cm jord er tørre. Hæld vandet i underskålen ud. Bladene hænger lidt, når den er tørstig, og retter sig efter en vanding.',
jord:'Almindelig pottejord med lidt perlite.',
goedning:'Hver 2. uge fra april til september.',
vinter:'Vand mindre. Over 15 grader og væk fra kolde ruder.',
problemer:[['Gule blade','For meget vand.'],['Små blade og lange, bare ranker','For lidt lys. Klip rankerne, så den bliver tættere.'],['Brune bladkanter','Tør luft eller for lidt vand.']],
tip:'Klip et stykke ranke med 2–3 blade og stil det i et glas vand. Det slår rod på et par uger.'},

{id:'peperomia',navn:'Peperomia (dværgpeber)',latin:'Peperomia obtusifolia',gruppe:['stue','let','start'],svaer:1,lys:'Lyst til halvskygge, ingen stærk sol',vand:[10,21],giftig:'Ikke giftig for katte og hunde.',
kort:'En lille, kompakt plante med tykke, blanke blade, der gemmer vand. God til vindueskarmen og skrivebordet.',
placering:'Et lyst sted uden direkte middagssol, fx et vindue mod øst eller nord. Den klarer også lidt mindre lys.',
vanding:'Lad jorden tørre næsten helt ud, før du vander igen. De tykke blade gemmer vand, så den tåler bedre at blive glemt end at stå vådt.',
jord:'Luftig jord: pottejord blandet med perlite. En lille potte.',
goedning:'1 gang om måneden fra april til september.',
vinter:'Meget lidt vand.',
problemer:[['Bløde, sorte stængler nederst','Rod-råd fra for meget vand.'],['Rynkede blade','Tørstig.'],['Bladene falder af','Kulde eller for meget vand.']],
tip:'Et blad med stilk, stukket i fugtig jord, bliver til en ny plante.'},

{id:'strelitzia',navn:'Paradisfugl (strelitzia)',latin:'Strelitzia reginae',gruppe:['stue','blomst'],svaer:2,lys:'Meget lyst, gerne sol',vand:[7,14],giftig:'Let giftig for katte og hunde.',
kort:'Store, kraftige blade og orange-blå blomster, der ligner hovedet på en fugl. En flot, stor stueplante.',
placering:'Det lyseste sted i huset, gerne tæt ved et vindue mod syd eller vest. Om sommeren kan den stå ude i læ. Den skal have plads.',
vanding:'Vand grundigt, når de øverste 3–5 cm jord er tørre. Ingen vand i underskålen.',
jord:'Næringsrig pottejord. Den blomstrer bedst i en potte, der er lidt for lille.',
goedning:'Hver 2. uge fra april til september.',
vinter:'Køligere (12–15 grader) og lidt tørrere om vinteren giver flere blomster.',
problemer:[['Ingen blomster','For lidt lys eller for ung plante – den blomstrer først efter 3–5 år.'],['Flækkede blade','Det er normalt – bladene flækker i vinden i naturen.'],['Brune kanter','Tør luft eller for lidt vand.']],
tip:'Vær tålmodig: en paradisfugl blomstrer først, når den er gammel nok, men så kommer der blomster hvert år.'},

{id:'alocasia',navn:'Alocasia (elefantøre)',latin:'Alocasia amazonica',gruppe:['stue'],svaer:3,lys:'Lyst, ingen direkte sol',vand:[5,10],giftig:'Giftig for mennesker, katte og hunde.',
kort:'Store, pilformede blade med lyse nerver. Meget flot, men kræsen med vand, lys og varme.',
placering:'Et lyst og varmt sted (18–25 grader) uden direkte sol. Fugtig luft, fx et lyst badeværelse. Aldrig træk.',
vanding:'Hold jorden let fugtig om sommeren, men aldrig våd. Lad de øverste 2–3 cm tørre før næste vanding. Brug lunkent vand.',
jord:'Meget luftig jord: pottejord med orkidé-bark og perlite.',
goedning:'Svag gødning hver 2. uge om sommeren.',
vinter:'Den kan smide blade og gå i hvile om vinteren. Vand meget lidt, og smid den ikke ud – den kommer igen om foråret fra knolden.',
problemer:[['Gule blade','For meget vand eller for koldt.'],['Bladene hænger','Kulde, træk eller for lidt vand.'],['Fine spind under bladene','Spindemider. Brus den af, og hold luften fugtig.']],
tip:'Det er normalt, at et gammelt blad visner, når et nyt kommer frem.'},

{id:'alpeviol',navn:'Alpeviol (cyclamen)',latin:'Cyclamen persicum',gruppe:['jul','blomst'],svaer:2,lys:'Lyst og køligt',vand:[3,5],giftig:'Knolden er giftig for katte og hunde.',
kort:'En vinterblomst med sommerfugle-agtige blomster i rød, lyserød eller hvid. Den elsker kulde.',
placering:'Et lyst og KØLIGT sted (10–15 grader), fx et køligt soveværelse, en gang eller en kold vindueskarm. I en varm stue visner den hurtigt. Om efteråret kan den stå ude i læ, indtil det fryser.',
vanding:'Vand nedefra: hæld vand i underskålen, og hæld resten ud efter 20 minutter. Hæld aldrig vand ned midt på knolden – så rådner den.',
jord:'Den jord, den kommer i. Knolden skal stikke halvt op over jorden.',
goedning:'Svag blomstergødning hver 2. uge, mens den blomstrer.',
vinter:'Det er dens sæson. Pil visne blomster og blade af ved at dreje dem helt af nede ved knolden.',
problemer:[['Gule blade og slappe stilke','For varmt eller for meget vand.'],['Den visner om foråret','Det er normalt – den går i sommerhvile.']],
tip:'Stil den køligt om natten, fx i et køligt rum, så holder blomsterne meget længere.'},

{id:'stueazalea',navn:'Stueazalea',latin:'Rhododendron simsii',gruppe:['jul','blomst'],svaer:2,lys:'Lyst, ingen stærk sol',vand:[2,3],giftig:'Giftig for mennesker, katte og hunde.',
kort:'En lille busk dækket af blomster i pink, rød eller hvid. Populær til jul. Den må ALDRIG tørre ud.',
placering:'Et lyst og køligt sted (12–16 grader). Varme forkorter blomstringen.',
vanding:'Jorden skal hele tiden være fugtig. Det nemmeste er at sætte potten i en spand vand i 10 minutter 1–2 gange om ugen og lade den dryppe af. Brug regnvand eller kalkfrit vand.',
jord:'Sur jord, fx rhododendronjord.',
goedning:'Rhododendrongødning efter blomstringen og om sommeren.',
vinter:'Det er dens sæson. Hold den kølig og fugtig.',
problemer:[['Blade og blomster falder af','Den har tørret ud, eller den står for varmt.'],['Gule blade','Kalk i vandet.']],
tip:'Efter blomstringen kan den stå ude i skygge om sommeren og blomstre igen næste vinter.'},

{id:'petunia',navn:'Petunia',latin:'Petunia',gruppe:['have','blomst'],svaer:1,lys:'Fuld sol',vand:[1,0],giftig:'Ikke giftig for katte og hunde.',
kort:'Altankassens farverige sommerblomst, der blomstrer fra maj til frost.',
placering:'Den solrigste plads på altanen eller i haven, gerne i læ for vind og regn.',
vanding:'I krukker og altankasser: hver dag i varmt vejr, gerne morgen eller aften. Jorden må ikke tørre ud, men skal kunne komme af med vandet.',
jord:'Næringsrig altankasse-jord.',
goedning:'Flydende blomstergødning hver uge fra juni til august.',
vinter:'Den er en sommerblomst og dør ved frost. Køb nye næste forår.',
problemer:[['Gule blade','Mangel på jern eller næring – giv gødning.'],['Klistrede blomster efter regn','Normalt. Pil de ødelagte blomster af.'],['Lange, bare skud','Klip dem ned til det halve i juli, så bliver den tæt igen.']],
tip:'Pil visne blomster af med frøkapslen. Så blomstrer den meget mere.'},

{id:'fuchsia',navn:'Fuchsia',latin:'Fuchsia',gruppe:['have','blomst'],svaer:2,lys:'Halvskygge',vand:[1,14],giftig:'Ikke giftig for katte og hunde.',
kort:'Hængende blomster som små balletdansere i rød, lilla og hvid. Perfekt til en skyggefuld altan.',
placering:'Halvskygge – morgensol og skygge resten af dagen. Den tåler ikke brændende middagssol eller blæst.',
vanding:'Hold jorden jævnt fugtig hele sommeren. I krukker ofte hver dag i varmt vejr.',
jord:'Næringsrig pottejord.',
goedning:'Blomstergødning hver uge fra maj til august.',
vinter:'Tag den ind før frost. Klip den ned til det halve, og stil den køligt (5–10 grader) og lyst med meget lidt vand. Om foråret skyder den igen.',
problemer:[['Knopperne falder af','For varmt, for tørt eller flyttet.'],['Hvide fluer under bladene','Mellus. Brug gule limplader og sæbevand.']],
tip:'Knib toppen af de unge skud om foråret, så bliver den busket med mange blomster.'},

{id:'tomat',navn:'Tomat',latin:'Solanum lycopersicum',gruppe:['have','spis'],svaer:2,lys:'Fuld sol og varme',vand:[1,0],giftig:'Bladene og stænglerne er giftige for katte og hunde – frugterne er fine.',
kort:'Hjemmedyrkede tomater smager bedre end købte. De kan dyrkes i krukker på en solrig altan.',
placering:'Den varmeste og mest solrige plads, i læ for vind og regn – fx op ad en sydvendt mur eller i et drivhus. Plant ud midt i maj, når der ikke er frost.',
vanding:'Jævnt og meget: i store krukker hver dag, når det er varmt. Ujævn vanding giver flækkede tomater og sorte pletter i bunden. Vand ved jorden, ikke på bladene.',
jord:'Næringsrig jord i en krukke på mindst 10–15 liter.',
goedning:'Tomatgødning 1–2 gange om ugen, når de første tomater er sat.',
vinter:'Den er etårig og dør ved frost.',
problemer:[['Sort plet i bunden af tomaten','Ujævn vanding. Vand fast hver dag.'],['Brune pletter på bladene','Kartoffelskimmel – fjern bladene, og hold bladene tørre.'],['Ingen tomater','For koldt eller for lidt sol.']],
tip:'Knib sideskuddene af mellem blad og stængel (gælder høje sorter). Så går kræfterne til tomaterne.'},

{id:'jordbaer',navn:'Jordbær',latin:'Fragaria × ananassa',gruppe:['have','spis'],svaer:1,lys:'Fuld sol',vand:[2,0],giftig:'Ikke giftig for katte og hunde.',
kort:'Søde bær fra egen have eller altankasse. Planterne giver bær i 3–4 år.',
placering:'Et solrigt sted i bed, krukke eller altankasse.',
vanding:'Hold jorden jævnt fugtig, især når bærrene vokser. Vand ved jorden om morgenen.',
jord:'Næringsrig, muldrig jord.',
goedning:'Bærgødning om foråret og efter høst.',
vinter:'Ude hele året. Krukker sættes i læ.',
problemer:[['Grå, mugne bær','Gråskimmel. Læg halm under bærrene, og pluk dårlige bær væk.'],['Bærrene forsvinder','Fugle eller snegle – brug net.']],
tip:'Klip udløberne af, hvis du vil have store bær. Vil du have flere planter, så lad dem slå rod.'},

{id:'mynte',navn:'Mynte',latin:'Mentha',gruppe:['have','krydder','spis','let'],svaer:1,lys:'Sol til halvskygge',vand:[2,7],giftig:'Kan give mavepine hos katte og hunde i store mængder.',
kort:'Frisk krydderurt til te, drinks, salater og desserter. Meget nem – nogle gange for nem, fordi den breder sig.',
placering:'Sol eller halvskygge. Plant den i en krukke – i et bed spreder den sig over det hele.',
vanding:'Hold jorden fugtig. Den tåler ikke at tørre ud.',
jord:'Almindelig pottejord.',
goedning:'Lidt gødning om foråret.',
vinter:'Visner ned om vinteren ude og kommer igen om foråret.',
problemer:[['Rust (orange pletter)','Svamp. Klip den helt ned, så kommer der nye skud.'],['Den bliver træet','Del den om foråret, og plant den i ny jord.']],
tip:'Klip toppene ofte, så bliver den tæt og frisk. Blomsterne kan spises.'},

{id:'persille',navn:'Persille',latin:'Petroselinum crispum',gruppe:['have','krydder','spis'],svaer:1,lys:'Sol til halvskygge',vand:[2,7],giftig:'Ikke farlig i små mængder.',
kort:'Danmarks mest brugte krydderurt. Kan dyrkes i vindueskarmen, i altankassen eller i haven.',
placering:'Lyst. I vindueskarmen et lyst vindue. Ude sol eller halvskygge.',
vanding:'Hold jorden jævnt fugtig. Den tåler ikke at tørre ud.',
jord:'Næringsrig jord. Supermarked-potter skal deles i 3–4 dele og plantes om, ligesom basilikum.',
goedning:'Svag gødning hver 2. uge.',
vinter:'Den er toårig. Ude kan den overleve en mild vinter og sætte blomster året efter.',
problemer:[['Gule blade','For meget vand eller for lidt næring.']],
tip:'Klip de yderste stilke først, nede ved jorden. Så kommer der nye fra midten.'},

{id:'ranunkel',navn:'Ranunkel',latin:'Ranunculus asiaticus',gruppe:['have','blomst'],svaer:2,lys:'Fuld sol, køligt',vand:[3,0],giftig:'Giftig for katte og hunde.',
kort:'Rosenlignende forårsblomster med mange tynde kronblade i stærke farver. Fås i potte om foråret.',
placering:'Lyst og køligt. Inde holder den længst i et køligt rum. Ude på en solrig altan fra april.',
vanding:'Hold jorden let fugtig, men aldrig våd – knoldene rådner let.',
jord:'Godt drænet jord.',
goedning:'Lidt blomstergødning, mens den blomstrer.',
vinter:'Knoldene tåler ikke frost. Grav dem op om efteråret, og opbevar dem tørt.',
problemer:[['Hængende blomster','For varmt eller for tørt.'],['Rådne stængler','For meget vand.']],
tip:'Klip blomster til vasen, når knoppen lige er farvet. Så holder de over en uge.'},

{id:'klokkeblomst',navn:'Klokkeblomst (campanula)',latin:'Campanula isophylla',gruppe:['stue','have','blomst'],svaer:1,lys:'Lyst, ingen stærk middagssol',vand:[3,10],giftig:'Ikke giftig for katte og hunde.',
kort:'En hængende plante dækket af små blå eller hvide stjerneblomster hele sommeren. Fin i ampel eller altankasse.',
placering:'Lyst, men ikke brændende middagssol. Køligt giver længere blomstring.',
vanding:'Hold jorden jævnt fugtig, mens den blomstrer. Mindre om vinteren.',
jord:'Almindelig pottejord.',
goedning:'Blomstergødning hver 2. uge om sommeren.',
vinter:'Klip den ned om efteråret, og stil den køligt og lyst med lidt vand. Så blomstrer den igen næste sommer.',
problemer:[['Gule blade','For meget vand.'],['Få blomster','For varmt eller for lidt lys.']],
tip:'Pil visne blomster af, så kommer der nye hele sommeren.'},

{id:'fredslilje',navn:'Fredslilje',latin:'Spathiphyllum',gruppe:['stue','blomst'],svaer:1,lys:'Halvskygge, ikke direkte sol',vand:[4,7],giftig:'Giftig for katte og hunde.',
kort:'Mørkegrønne blade og hvide blomster. Den viser tydeligt, når den er tørstig – så er den nem at passe.',
placering:'Et lyst sted uden sol, fx 2 meter fra et vindue. Den tåler skygge, men blomstrer bedre med mere lys.',
vanding:'Hold jorden jævnt fugtig. Når bladene begynder at hænge slapt, er det tid til vand – den retter sig efter en time. Brug vand med stuetemperatur.',
jord:'Almindelig pottejord, der holder godt på fugten.',
goedning:'Hver 2. uge fra marts til september.',
vinter:'Vand lidt mindre, men lad den ikke tørre helt ud. Over 16 grader.',
problemer:[['Hængende blade','Tørstig. Vand den grundigt.'],['Brune bladspidser','Tør luft eller kalk i vandet. Brug regnvand eller vand, der har stået en nat.'],['Ingen blomster','For lidt lys. Flyt den lidt tættere på vinduet.']],
tip:'Klip afblomstrede blomster af nede ved bunden. Så kommer der nye.'},

{id:'orkide',navn:'Orkidé (sommerfugleorkidé)',latin:'Phalaenopsis',gruppe:['stue','blomst','start'],svaer:2,lys:'Lyst, men ingen direkte sol',vand:[7,12],giftig:'Ikke giftig for katte og hunde.',
kort:'Den mest solgte orkidé. Den kan blomstre i 2–3 måneder og blomstre igen år efter år, hvis den bliver passet rigtigt.',
placering:'I et vindue mod øst eller nord, eller et stykke fra et syd-vindue. Brændende sol giver gule pletter på bladene.',
vanding:'Den vigtigste regel: aldrig stående vand! Sæt potten i en skål med lunkent vand i 10 minutter en gang om ugen, og lad den dryppe godt af. Når rødderne er sølvgrå, er den tør. Når de er grønne, har den vand nok.',
jord:'Speciel orkidé-bark, aldrig almindelig jord. En gennemsigtig potte er bedst, for rødderne bruger også lys.',
goedning:'Orkidégødning i hver 2. vanding.',
vinter:'Hvis den står et par grader køligere om natten i et par uger om efteråret, sætter den nye blomsterstængler.',
problemer:[['Blomsterknopperne falder af','Træk, kulde eller den er blevet flyttet. Også frugt i nærheden kan gøre det.'],['Bløde, brune rødder','For meget vand. Klip de rådne rødder af, og plant i ny bark.'],['Rynkede, slappe blade','For lidt vand eller ødelagte rødder.']],
tip:'Når blomsterne er faldet af, så klip stænglen over lige over det 2. "knæ" nedefra. Så kommer der ofte en ny gren med blomster.'},

{id:'aloe',navn:'Aloe vera',latin:'Aloe vera',gruppe:['stue','let'],svaer:1,lys:'Fuld sol og meget lyst',vand:[14,30],giftig:'Let giftig for katte og hunde, hvis de spiser den.',
kort:'En sukkulent med tykke blade fulde af gel. Gelen kan lindre lette forbrændinger og solskoldning.',
placering:'Det mest solrige vindue i huset. Om sommeren kan den stå ude i læ.',
vanding:'Vand grundigt, og vent til jorden er helt tør. Hellere for lidt end for meget.',
jord:'Kaktusjord i en lerpotte med hul i bunden.',
goedning:'Kaktusgødning 2–3 gange om sommeren.',
vinter:'Næsten ingen vand, kun hver 4.–6. uge.',
problemer:[['Brune, bløde blade','For meget vand.'],['Bladene bliver flade og lyse','For lidt lys.'],['Rødbrune blade','For meget stærk sol på én gang. Den vænner sig til det.']],
tip:'Skær et blad af nederst, flæk det og brug gelen direkte på huden.'},

{id:'kaktus',navn:'Kaktus',latin:'Cactaceae',gruppe:['stue','let'],svaer:1,lys:'Fuld sol',vand:[14,45],giftig:'',
kort:'Der findes tusindvis af kaktusser. De fleste kommer fra ørkenen og vil have meget sol og meget lidt vand.',
placering:'I det mest solrige vindue, mod syd. Om sommeren gerne ude.',
vanding:'Om sommeren: vand grundigt, når jorden er helt tør (ca. hver 2. uge). Om vinteren: næsten ingenting – det er deres hvileperiode.',
jord:'Kaktusjord med sand eller grus. Altid hul i potten.',
goedning:'Kaktusgødning 1 gang om måneden om sommeren.',
vinter:'Køligt (8–12 grader) og tørt. Så blomstrer mange kaktusser om foråret.',
problemer:[['Blød og brun nederst','Rod-råd fra for meget vand. Ofte for sent at redde, men den raske top kan skæres af og plantes igen.'],['Vokser lang og tynd','For lidt lys.']],
tip:'Brug en foldet avis eller grillhandsker, når du skal ompotte en kaktus.'},

{id:'elefantfod',navn:'Elefantfod',latin:'Beaucarnea recurvata',gruppe:['stue','let'],svaer:1,lys:'Meget lyst, gerne sol',vand:[14,30],giftig:'',
kort:'En tyk stamme, der gemmer vand, og en top af lange, tynde blade som et hår-pjusk.',
placering:'Et lyst og solrigt sted. Den kan stå ude om sommeren.',
vanding:'Stammen er et vandlager, så den klarer sig længe uden vand. Vand kun, når jorden er helt tør.',
jord:'Kaktusjord. Den vil gerne have en lille potte.',
goedning:'Kaktusgødning 1 gang om måneden om sommeren.',
vinter:'Meget lidt vand.',
problemer:[['Blød stamme','For meget vand – meget alvorligt. Stop med at vande.'],['Brune bladspidser','Tør luft. Det er normalt og ikke farligt. Klip spidserne.']],
tip:'En god plante til ferieboliger og folk, der rejser meget.'},

{id:'dragetrae',navn:'Dragetræ (dracaena)',latin:'Dracaena marginata',gruppe:['stue','let'],svaer:1,lys:'Lyst, ingen stærk sol',vand:[7,14],giftig:'Giftig for katte og hunde.',
kort:'Tynde stammer med pjuskede toppe af smalle blade med røde kanter. Robust og nem.',
placering:'Et lyst sted. Den tåler lidt skygge, men bladene mister farven.',
vanding:'Lad den øverste halvdel af jorden tørre ud. Den er følsom over for fluor og kalk – brug gerne regnvand.',
jord:'Almindelig pottejord.',
goedning:'Hver 3. uge om sommeren.',
vinter:'Vand mindre. Over 15 grader.',
problemer:[['Brune bladspidser','Tør luft eller kalk i vandet.'],['Nederste blade bliver gule og falder af','Det er normalt, at de gamle blade falder af en gang imellem.']],
tip:'Bliver den for høj, så sav stammen over. Der kommer nye skud fra stumpen.'},

{id:'groenlilje',navn:'Grønlilje (grøn luftrenser, væddeløber)',latin:'Chlorophytum comosum',gruppe:['stue','let','start'],svaer:1,lys:'Lyst til halvskygge',vand:[5,10],giftig:'Ikke giftig – sikker for katte og hunde.',
kort:'Lange, stribede blade og små "babyer" på lange stilke. Den gamle klassiker i mormors vindueskarm.',
placering:'Godt i en ampel eller på en høj hylde. Lyst, men ingen stærk middagssol.',
vanding:'Hold jorden let fugtig om sommeren. Den kan klare at blive glemt, for den gemmer vand i sine tykke rødder.',
jord:'Almindelig pottejord.',
goedning:'Hver 2. uge om sommeren.',
vinter:'Vand mindre.',
problemer:[['Brune spidser','Tør luft, for lidt vand eller kalk i vandet.'],['Ingen babyer','Den skal have mere lys og en lidt for lille potte.']],
tip:'Sæt en baby i et glas vand eller direkte i jord. Så har du en ny plante.'},

{id:'bregne',navn:'Sværdbregne',latin:'Nephrolepis exaltata',gruppe:['stue'],svaer:2,lys:'Halvskygge',vand:[3,5],giftig:'Ikke giftig for katte og hunde.',
kort:'En frodig, grøn bregne. Den elsker fugt og er perfekt til badeværelset.',
placering:'Et lyst sted uden sol – gerne på badeværelset, hvis der er et vindue. Langt væk fra radiatorer.',
vanding:'Jorden må aldrig tørre ud. Vand, så den hele tiden er let fugtig. Spray bladene med vand, når luften er tør om vinteren.',
jord:'Pottejord, der holder godt på fugten.',
goedning:'Svag gødning hver 2. uge om sommeren.',
vinter:'Tør luft fra radiatorer er dens største fjende. Stil den på en bakke med småsten og vand.',
problemer:[['Gule og brune, drysende blade','Luften er for tør, eller jorden har været tør.'],['Hvide pletter','Kalk fra sprayvand. Brug regnvand eller kogt, afkølet vand.']],
tip:'Giv den et brusebad i badekarret en gang om måneden.'},

{id:'calathea',navn:'Calathea (bønneplante)',latin:'Calathea / Goeppertia',gruppe:['stue'],svaer:3,lys:'Halvskygge, aldrig sol',vand:[4,7],giftig:'Ikke giftig for katte og hunde.',
kort:'Smukke, mønstrede blade, der folder sig sammen om aftenen. Flot, men den kræver opmærksomhed.',
placering:'Et lyst sted uden direkte sol. Sol bleger mønstret. Gerne fugtigt, fx badeværelse eller køkken.',
vanding:'Hold jorden jævnt fugtig. Den tåler hverken at tørre ud eller stå i vand. Brug regnvand eller vand, der har stået en nat, for den er følsom over for kalk og klor.',
jord:'Luftig pottejord.',
goedning:'Svag gødning hver 2. uge om sommeren.',
vinter:'Stil den væk fra radiatoren og øg luftfugtigheden.',
problemer:[['Bladene krøller sig sammen','For lidt vand eller for tør luft.'],['Brune kanter','Tør luft eller kalkholdigt vand.'],['Blegt mønster','For meget lys.']],
tip:'Om aftenen løfter den bladene op – derfor kaldes den også "bedeplanten".'},

{id:'flamingo',navn:'Flamingoblomst (anthurium)',latin:'Anthurium andraeanum',gruppe:['stue','blomst'],svaer:2,lys:'Lyst, ingen direkte sol',vand:[5,10],giftig:'Giftig for katte og hunde.',
kort:'Blanke, røde "blomster" (det er faktisk et farvet blad), der holder i måneder.',
placering:'Et lyst sted uden middagssol. Varm og gerne lidt fugtig luft.',
vanding:'Vand, når de øverste 2 cm jord er tørre. Ingen vand i underskålen.',
jord:'Luftig jord – gerne blandet med orkidé-bark.',
goedning:'Hver 2. uge fra marts til september.',
vinter:'Over 16 grader. Vand lidt mindre.',
problemer:[['Ingen nye blomster','For lidt lys.'],['Gule blade','For meget vand.'],['Brune pletter på bladene','Sol eller kulde.']],
tip:'Klip blomsten af, når den bliver grøn og falmet.'},

{id:'julestjerne',navn:'Julestjerne',latin:'Euphorbia pulcherrima',gruppe:['jul','blomst'],svaer:2,lys:'Meget lyst',vand:[4,5],giftig:'Mælkesaften irriterer hud og mave. Hold den væk fra katte.',
kort:'Den røde juleplante. De røde "blomster" er farvede blade. Den er meget følsom over for kulde og træk.',
placering:'Et lyst sted, gerne tæt ved et vindue, men ikke klemt op mod den kolde rude. 18–22 grader. Undgå træk fra en dør.',
vanding:'Hold jorden let fugtig. Vand, når overfladen føles tør. Hæld altid overskydende vand ud – den rådner hurtigt i stående vand.',
jord:'Den jord den kommer i, er fin i julen.',
goedning:'Ikke nødvendigt i julen.',
vinter:'VIGTIGT: Pak den ind, når du bærer den hjem fra butikken. Bare 2 minutter i frost kan få bladene til at falde af en uge senere.',
problemer:[['Bladene falder af','Kulde eller træk (fx på vejen hjem), eller for meget vand.'],['Den hænger','Tørstig, eller den har fået kulde.']],
tip:'Køb en julestjerne, der står indendørs i butikken – ikke en, der står ude ved døren.'},

{id:'julekaktus',navn:'Julekaktus',latin:'Schlumbergera',gruppe:['jul','blomst','let','start'],svaer:1,lys:'Lyst, ikke stærk sol',vand:[7,10],giftig:'Ikke giftig for katte og hunde.',
kort:'En kaktus fra regnskoven, ikke ørkenen. Den blomstrer i december med røde, lyserøde eller hvide blomster.',
placering:'Et lyst sted uden stærk sol. Når den har knopper, må den IKKE flyttes eller drejes – så taber den dem.',
vanding:'Mere vand end almindelige kaktusser. Vand, når den øverste del af jorden er tør. Mens den blomstrer, skal jorden være let fugtig.',
jord:'Luftig jord, gerne blandet med orkidé-bark.',
goedning:'Hver 2. uge fra april til august.',
vinter:'Efter blomstringen: hvil den i 6 uger med lidt vand. Om efteråret giver kølige nætter (12–15 grader) og korte dage mange knopper.',
problemer:[['Knopperne falder af','Den er blevet flyttet eller drejet, eller har stået i træk.'],['Slappe, røde led','For meget sol eller for lidt vand.']],
tip:'Den kan leve i 50 år. Mange har en julekaktus, der er gået i arv.'},

{id:'paaskekaktus',navn:'Påskekaktus',latin:'Hatiora gaertneri (Schlumbergera gaertneri)',gruppe:['stue','blomst','let'],svaer:1,lys:'Lyst, ingen stærk middagssol',vand:[7,14],giftig:'Ikke giftig for katte og hunde.',ekstra:['paaskekaktus-2','paaskekaktus-3'],
kort:'En kaktus fra regnskoven – ligesom julekaktussen – med flade, runde led og stjerneformede blomster i rød, lyserød eller hvid. Den blomstrer i marts–maj, omkring påske. Kendes fra julekaktus på de åbne, stjerneformede blomster og de runde led uden takker.',
placering:'Et lyst sted uden stærk middagssol, fx et vindue mod øst eller vest. Når den har knopper, må den IKKE flyttes eller drejes – så taber den dem. Om sommeren kan den stå ude i skygge.',
vanding:'Hold jorden let fugtig, mens den vokser og blomstrer, og vand, når overfladen er tør. Den skal have mere vand end en ørkenkaktus, men aldrig stå i vand. Hæld vandet i underskålen ud.',
jord:'Luftig, let sur jord, fx pottejord blandet med orkidé-bark eller perlite. Ompot efter blomstringen hvert 2.–3. år.',
goedning:'Svag blomstergødning hver 2. uge fra efter blomstringen til august.',
vinter:'Det vigtigste for at få blomster: fra november til februar skal den stå køligt (8–12 grader) og lyst, med meget lidt vand. Når der kommer små knopper i februar, flyttes den varmere, og du vander lidt mere.',
problemer:[['Knopperne falder af','Den er blevet flyttet eller drejet, har stået i træk, eller jorden har været for tør eller våd.'],['Ingen blomster','Den har ikke haft sin kølige vinterpause.'],['Slappe, rynkede led','For meget vand (rådne rødder) eller for lidt vand. Mærk på jorden.'],['Rødlige led','For meget sol.']],
tip:'Knæk et stykke på 2–3 led af efter blomstringen, lad det tørre en dag, og stik det i jord. Så får du en ny plante.'},

{id:'bromelie',navn:'Bromelie (vriesea)',latin:'Vriesea (fx »Candy Corn«), i familie med guzmania',gruppe:['stue','blomst','let'],svaer:1,lys:'Lyst, ingen stærk middagssol',vand:[7,10],giftig:'Ikke giftig for katte og hunde.',ekstra:['bromelie-2'],
kort:'En tropisk plante med en roset af stribede blade og en flot, farvet blomsterstand, der kan holde i flere måneder. Den drikker mest gennem »koppen« midt i bladrosetten – ikke gennem rødderne.',
placering:'Et lyst sted uden stærk middagssol, fx et vindue mod øst eller vest. Varmt (18–25 grader) og uden træk. Den trives godt i et lyst badeværelse eller køkken, hvor luften er fugtig.',
vanding:'Hæld lidt vand i koppen midt i bladrosetten, så den er cirka halvt fuld, og skift vandet hver 1.–2. uge, så det ikke bliver gammelt. Jorden skal kun være let fugtig – vand den lidt, når den er tør. Brug regnvand eller vand, der har stået en nat. Om vinteren: tøm koppen, hvis det er koldt i rummet.',
jord:'Meget luftig jord, fx orkidé-bark blandet med lidt pottejord, i en lille potte. Rødderne er mest til at holde planten fast.',
goedning:'Meget svag gødning (en fjerdedel af det normale) i koppens vand 1 gang om måneden om sommeren.',
vinter:'Mindre vand, og ikke vand i koppen, hvis rummet er under 18 grader. Hold den lyst og væk fra kolde vinduer.',
problemer:[['Den gamle plante visner efter blomstringen','Det er helt normalt – hver roset blomstrer kun én gang. Den laver små »unger« ved foden, som bliver til nye planter.'],['Brun, blød midte','Råd fra gammelt vand i koppen eller for våd jord. Skift vandet oftere.'],['Brune bladspidser','Tør luft eller kalk i vandet.']],
tip:'Når ungerne ved foden er en tredjedel så store som moderplanten, kan du skære dem fri med lidt rod og plante dem i hver sin potte. Så blomstrer de selv om 2–3 år.'},

{id:'amaryllis',navn:'Amaryllis',latin:'Hippeastrum',gruppe:['jul','blomst'],svaer:1,lys:'Meget lyst',vand:[5,7],giftig:'Løget er giftigt for mennesker og dyr.',
kort:'Et stort løg, der giver kæmpe trompetblomster til jul. Nem og meget hurtig.',
placering:'Et lyst og varmt sted. Drej potten hver dag, ellers vokser stænglen skævt mod lyset.',
vanding:'Lidt vand, til den første spids kommer frem. Derefter vand, når jorden er tør på overfladen. Hæld ikke vand ned på løget.',
jord:'Halvdelen af løget skal stikke op over jorden.',
goedning:'Når den er afblomstret og har blade, gødning hver 2. uge til august.',
vinter:'Står den køligt (16–18 grader), holder blomsterne længere.',
problemer:[['Stænglen vælter','For lidt lys eller for varmt. Sæt en pind ved.'],['Kun blade, ingen blomst','Løget fik ikke nok næring og hvile året før.']],
tip:'Vil du have den til at blomstre igen? Lad bladene vokse hele sommeren, stop med vand i september, og lad løget hvile mørkt i 8 uger.'},

{id:'hyacint',navn:'Hyacint',latin:'Hyacinthus orientalis',gruppe:['jul','blomst'],svaer:1,lys:'Lyst, køligt',vand:[3,4],giftig:'Løget er giftigt og kan give kløe på huden.',
kort:'Duftende forårsblomst, der sælges til jul og vinter i potter, glas og skåle.',
placering:'Jo køligere, jo længere holder den. Stil den gerne på et køligt sted om natten.',
vanding:'Hold jorden fugtig. I et hyacintglas skal vandet lige nøjagtig ikke røre løget.',
jord:'Den jord, den kommer i.',
goedning:'Ikke nødvendigt.',
vinter:'Når den er afblomstret, kan løget plantes ud i haven om foråret. Så kommer den igen året efter.',
problemer:[['Blomsten vælter','For varmt og for lidt lys. Bind den op til en lille pind.']],
tip:'Hav handsker på, når du rører ved løgene, hvis du har følsom hud.'},

{id:'begonie',navn:'Begonie',latin:'Begonia',gruppe:['blomst','have'],svaer:2,lys:'Lyst, ingen stærk sol',vand:[3,7],giftig:'Giftig for katte og hunde.',
kort:'Masser af blomster i rød, pink, orange og hvid. Kan stå både inde og ude i skygge om sommeren.',
placering:'Inde: lyst, men ikke i middagssol. Ude: halvskygge, fx på en altan mod øst.',
vanding:'Hold jorden let fugtig, men ikke våd. Vand ved jorden, ikke på blade og blomster, for de får let svamp.',
jord:'Almindelig pottejord.',
goedning:'Hver uge med blomstergødning, mens den blomstrer.',
vinter:'Mange begonier er sommerplanter. Knoldbegonier kan opbevares tørt og frostfrit om vinteren.',
problemer:[['Gråt skimmel på blomster','For fugtigt. Fjern visne blomster med det samme.'],['Hvidt pulver på bladene','Meldug. Sørg for luft omkring planten.']],
tip:'Pil visne blomster af hver uge, så kommer der flere nye.'},

{id:'pelargonie',navn:'Pelargonie (geranium)',latin:'Pelargonium',gruppe:['blomst','have','let'],svaer:1,lys:'Fuld sol',vand:[3,14],giftig:'Let giftig for katte og hunde.',
kort:'Den klassiske altankasse-blomst. Den elsker sol og blomstrer hele sommeren.',
placering:'Den solrigste plads – på altanen, i haven eller i et syd-vindue. Den skal ind, før det bliver frost.',
vanding:'Den tåler tørke bedre end for meget vand. Vand grundigt, når jorden er tør. I hedebølge kan det være hver dag i krukker.',
jord:'Almindelig pottejord.',
goedning:'Blomstergødning hver uge fra maj til august.',
vinter:'Tag den ind før frost. Klip den ned til en tredjedel, og stil den køligt (5–10 grader) og lyst med meget lidt vand. Om foråret skyder den igen.',
problemer:[['Gule blade nederst','For meget vand eller for lidt næring.'],['Ingen blomster','For lidt sol eller for meget gødning.']],
tip:'Klip et skud på 10 cm af i august, og sæt det i jord. Så har du nye planter til næste år.'},

{id:'usambaraviol',navn:'Usambaraviol (afrikansk viol)',latin:'Saintpaulia',gruppe:['stue','blomst','start'],svaer:2,lys:'Lyst, ingen sol',vand:[4,7],giftig:'Ikke giftig for katte og hunde.',
kort:'Små lilla, blå, lyserøde eller hvide blomster over bløde, lodne blade. Kan blomstre næsten hele året.',
placering:'Et vindue mod nord eller øst. Varmt (18–24 grader).',
vanding:'Vand nedefra: hæld vand i underskålen, og hæld resten ud efter 20 minutter. Vand på bladene giver grimme pletter. Brug lunkent vand.',
jord:'Speciel violjord eller luftig pottejord. En lille potte.',
goedning:'Svag blomstergødning hver 2. uge.',
vinter:'Kan stå under en lampe, hvis der er for mørkt.',
problemer:[['Lyse pletter på bladene','Koldt vand eller vand på bladene.'],['Ingen blomster','For lidt lys.']],
tip:'Et blad med stilk, stukket i jord, bliver til en ny plante.'},

{id:'kalanchoe',navn:'Kalanchoe (flammende Käthchen)',latin:'Kalanchoe blossfeldiana',gruppe:['blomst','let'],svaer:1,lys:'Meget lyst, gerne sol',vand:[7,14],giftig:'Giftig for katte og hunde.',
kort:'En sukkulent med tætte blomsterklaser i mange farver. Nem og holdbar.',
placering:'I et lyst vindue. Den tåler sol.',
vanding:'Lad jorden tørre ud mellem vandingerne. Den har tykke blade, der gemmer vand.',
jord:'Kaktusjord eller almindelig pottejord med sand.',
goedning:'1 gang om måneden om sommeren.',
vinter:'Den blomstrer, når dagene er korte. Giv den 14 timers mørke om natten i 6 uger om efteråret, så kommer der nye blomster.',
problemer:[['Bløde stængler','For meget vand.'],['Lang og tynd','For lidt lys.']],
tip:'Klip visne blomster af, så holder den sig pæn.'},

{id:'basilikum',navn:'Basilikum',latin:'Ocimum basilicum',gruppe:['spis','krydder'],svaer:2,lys:'Fuld sol og varme',vand:[2,3],giftig:'',
kort:'Duftende krydderurt til pasta, pizza og salat. Supermarkedets potter dør ofte – sådan holder du den i live.',
placering:'Det mest solrige vindue i køkkenet. Den vil have varme – ingen træk og ingen kulde.',
vanding:'Hold jorden fugtig. Vand om morgenen ved jorden, ikke på bladene. Hæld vandet i underskålen ud.',
jord:'Supermarked-potter har for mange planter i én potte. Del den i 3–4 dele og plant dem i hver sin potte med ny jord.',
goedning:'Svag gødning hver 2. uge.',
vinter:'Svær om vinteren pga. mørke. Køb gerne en ny potte, eller brug en plantelampe.',
problemer:[['Planten hænger','Tørstig, eller for koldt.'],['Sorte blade','Kulde eller for meget vand.'],['Den går i blomst','Klip blomsterne af, ellers bliver bladene bitre.']],
tip:'Høst altid toppen lige over et par blade – aldrig de store blade nederst. Så bliver den buskét.'},

{id:'citrontrae',navn:'Citrontræ',latin:'Citrus limon',gruppe:['spis','stue','have'],svaer:3,lys:'Fuld sol',vand:[4,10],giftig:'Let giftig for katte og hunde.',
kort:'Et lille træ med duftende blomster og rigtige citroner. Kræver lys og den rette vinterplads.',
placering:'Om sommeren: ude på en solrig og lun altan eller terrasse. Om vinteren: inde et lyst og køligt sted (8–12 grader), fx en kold udestue.',
vanding:'Vand grundigt, når de øverste 2–3 cm jord er tørre. Aldrig stående vand.',
jord:'Speciel citrusjord. Stor potte med hul i bunden.',
goedning:'Citrusgødning hver uge fra marts til september.',
vinter:'Står den varmt og mørkt i stuen om vinteren, taber den bladene. Den vil have det køligt og lyst.',
problemer:[['Gule blade med grønne nerver','Mangel på jern. Brug citrusgødning.'],['Bladene falder af om vinteren','For varmt og for mørkt.'],['Klistrede blade','Skjoldlus. Tør af med sæbevand.']],
tip:'Tag den først ud, når der ikke længere er nattefrost (midt i maj), og vænn den langsomt til solen.'},

{id:'lavendel',navn:'Lavendel',latin:'Lavandula angustifolia',gruppe:['have','krydder'],svaer:1,lys:'Fuld sol',vand:[5,0],giftig:'',
kort:'Duftende lilla blomster, der tiltrækker bier og sommerfugle. Kan stå ude hele året i Danmark.',
placering:'Den varmeste og mest solrige plads i haven eller på altanen. Den hader våd jord.',
vanding:'Når den er godt etableret, klarer den sig næsten selv. I krukker: vand, når jorden er tør. Den dør hellere af for meget vand end for lidt.',
jord:'Mager, sandet jord med god dræning. Ingen kompost.',
goedning:'Ikke nødvendigt – den vil helst have mager jord.',
vinter:'Ude hele vinteren. Krukker skal stå i læ og ikke blive stående i vand.',
problemer:[['Gammel og træet nederst','Den er ikke blevet klippet. Klip den hvert år.'],['Gule blade','Våd jord.']],
tip:'Klip den ned med en tredjedel efter blomstringen i august, og ikke ind i det gamle træ.'},

{id:'rose',navn:'Rose',latin:'Rosa',gruppe:['have','blomst'],svaer:2,lys:'Fuld sol – mindst 6 timer om dagen',vand:[4,0],giftig:'',
kort:'Haveklassikeren. Mange sorter blomstrer hele sommeren og dufter dejligt.',
placering:'Et solrigt sted med god luft omkring. Ikke tæt op ad en mur, hvor det er tørt og varmt.',
vanding:'Grundigt 1–2 gange om ugen i tørre perioder (ca. 10 liter pr. busk). Vand ved jorden, ikke på bladene.',
jord:'Muldrig, næringsrig jord. Bland kompost i plantehullet.',
goedning:'Rosengødning i april og igen i juni.',
vinter:'Ude hele året. Skub jord op om foden af nyplantede roser før vinteren.',
problemer:[['Sorte pletter på bladene','Stjernesod (svamp). Fjern bladene og smid dem i skraldespanden, ikke i komposten.'],['Grønne lus på knopperne','Bladlus. Spul med vand eller brug sæbevand.']],
tip:'Klip roserne ned om foråret, når forsythiaen blomstrer.'},

{id:'hortensia',navn:'Hortensia',latin:'Hydrangea macrophylla',gruppe:['have','blomst'],svaer:2,lys:'Halvskygge',vand:[2,0],giftig:'Giftig for katte og hunde.',
kort:'Store kugler af blå, lyserøde eller hvide blomster. Den drikker meget vand.',
placering:'Halvskygge med morgensol og skygge om eftermiddagen. Læ for vind.',
vanding:'Den har et kæmpe vandbehov. Hold jorden fugtig hele tiden. I krukker om sommeren tit hver dag.',
jord:'Sur, muldrig jord. Sur jord giver blå blomster, kalkholdig jord giver lyserøde.',
goedning:'Hortensiagødning fra april til juli.',
vinter:'Klip ikke de visne blomster af om efteråret – de beskytter de nye knopper mod frost. Klip dem af i april.',
problemer:[['Hænger midt på dagen','Tørstig, eller for meget sol.'],['Ingen blomster','Den er klippet for hårdt, eller knopperne frøs.']],
tip:'En potte-hortensia fra butikken kan plantes ud i haven efter blomstringen.'},

{id:'goldpalme',navn:'Goldpalme (areca)',latin:'Dypsis lutescens',gruppe:['stue'],svaer:2,lys:'Meget lyst, ingen middagssol',vand:[5,10],giftig:'Ikke giftig for katte og hunde.',
kort:'En frodig palme med lysegrønne, fjeragtige blade. Giver ferie-stemning i stuen.',
placering:'Tæt ved et stort vindue. Den vil have meget lys, men ikke brændende middagssol. Væk fra radiatoren.',
vanding:'Hold jorden let fugtig om sommeren. Den er følsom over for kalk – brug gerne regnvand.',
jord:'Palmejord eller luftig pottejord.',
goedning:'Hver 2. uge om sommeren.',
vinter:'Tør luft giver brune spidser. Spray bladene eller stil en skål vand ved radiatoren.',
problemer:[['Brune bladspidser','Tør luft eller kalk.'],['Fine spind under bladene','Spindemider (kommer, når luften er tør). Brus planten af.']],
tip:'Klip kun de helt brune blade af. Klip ikke i de grønne.'},

{id:'pilea',navn:'Pilea (kinesisk pengeplante)',latin:'Pilea peperomioides',gruppe:['stue','let'],svaer:1,lys:'Lyst, ikke stærk sol',vand:[7,10],giftig:'Ikke giftig for katte og hunde.',
kort:'Runde blade som små pandekager på lange stilke. Nem og laver mange babyer.',
placering:'Et lyst sted, fx i et vindue mod øst. Drej potten en gang om ugen, så den vokser lige.',
vanding:'Vand grundigt, når den øverste halvdel af jorden er tør. Bladene hænger, når den er tørstig.',
jord:'Almindelig pottejord med lidt perlite.',
goedning:'1 gang om måneden om sommeren.',
vinter:'Vand mindre.',
problemer:[['Bladene hænger og bliver gule','For meget vand.'],['Bladene buer opad','For meget lys.']],
tip:'Babyerne, der kommer op fra jorden, kan graves forsigtigt op og plantes i egen potte.'},

{id:'vedbend',navn:'Vedbend (efeu)',latin:'Hedera helix',gruppe:['stue','have','let'],svaer:1,lys:'Skygge til lyst',vand:[5,10],giftig:'Giftig for mennesker, katte og hunde.',
kort:'En klatreplante, der både kan hænge fra en ampel indenfor og dække en mur udenfor.',
placering:'Inde: køligt og lyst, ingen stærk sol. Den kan ikke lide varm, tør stueluft. Ude: næsten overalt, også i skygge.',
vanding:'Hold jorden let fugtig. Lad den ikke tørre helt ud.',
jord:'Almindelig pottejord.',
goedning:'Hver 2.–3. uge om sommeren.',
vinter:'Indenfor: stil den køligt (10–15 grader). Varm luft giver spindemider.',
problemer:[['Tørre, brune blade','Varmt og tørt. Spray den og flyt den køligere.'],['Grønne blade på en broget sort','For lidt lys.']],
tip:'Udenfor kan den gro ind under tagsten og i mursten – klip den hvert år.'},

{id:'paaskelilje',navn:'Påskelilje',latin:'Narcissus',gruppe:['have','blomst'],svaer:1,lys:'Sol til halvskygge',vand:[4,0],giftig:'Hele planten er giftig. Saften fra stænglerne kan dræbe andre blomster i en vase.',
kort:'Gule forårsblomster, der kommer igen hvert år. Løgene plantes om efteråret.',
placering:'I haven, i græsplænen eller i krukker. Sol eller halvskygge.',
vanding:'Når løgene er plantet, sørger naturen for det meste. Vand i krukker, hvis foråret er tørt.',
jord:'Almindelig havejord med god dræning.',
goedning:'Lidt gødning, når de skyder op om foråret.',
vinter:'Plant løgene i september–november, ca. 10–15 cm dybt med spidsen opad.',
problemer:[['Kun blade, ingen blomster','Bladene blev klippet for tidligt året før.']],
tip:'Klip ikke bladene af, før de er gule. Løget bruger dem til at samle kræfter til næste år.'},

{id:'tulipan',navn:'Tulipan',latin:'Tulipa',gruppe:['have','blomst'],svaer:1,lys:'Fuld sol',vand:[4,0],giftig:'Giftig for katte og hunde.',
kort:'Forårets farvebombe. Løgene plantes om efteråret og blomstrer i april–maj.',
placering:'Et solrigt sted i bed eller krukker.',
vanding:'Vand efter plantning. Om foråret i krukker, når jorden er tør.',
jord:'Godt drænet jord – løgene rådner i våd jord.',
goedning:'Lidt gødning om foråret.',
vinter:'Plant løgene i oktober–november, 15–20 cm dybt.',
problemer:[['Løgene er væk','Mus eller egern har spist dem. Plant dem i en kurv af hønsenet.']],
tip:'Afskårne tulipaner i en vase: skær stilken skråt af, og skift vandet hver dag. De vokser videre i vasen!'}
];

const BL_GALT = [
['🟡','Gule blade','Det mest almindelige tegn på FOR MEGET vand. Stik en finger i jorden: er den våd, så stop med at vande og tjek, at potten har hul i bunden. Er kun de allernederste, gamle blade gule, og resten grønne, er det helt normalt.'],
['🤎','Brune, sprøde spidser og kanter','Tør luft fra radiatorer, for lidt vand eller kalk i vandet. Stil planten væk fra radiatoren, vand lidt oftere, og brug regnvand eller vand, der har stået en nat.'],
['😩','Planten hænger slapt','Oftest tørstig – mærk på jorden. Er jorden våd, og planten alligevel hænger, er rødderne ved at rådne af for meget vand. Det er alvorligt.'],
['🍂','Bladene falder af','Planten er blevet flyttet, står i træk eller har fået kulde. Mange planter smider også blade, når lyset bliver mindre om efteråret. Giv den ro et fast, lyst sted.'],
['🦒','Lang, tynd og hælder mod vinduet','For lidt lys. Flyt den tættere på et vindue, og drej potten en gang om ugen.'],
['🤍','Hvide pletter eller hvidt pulver','Hvide prikker: kalk fra vand. Hvidt pulver: meldug (svamp). Sørg for luft omkring planten, og vand ved jorden.'],
['🕸️','Fine spind og små prikker under bladene','Spindemider. De elsker varm, tør luft. Brus planten af i badet, og gentag hver uge i en måned.'],
['🍯','Klistrede blade','Bladlus eller skjoldlus. Tør bladene af med sæbevand (1 tsk brun sæbe i 1 liter vand).'],
['🪰','Små sorte fluer omkring jorden','Sørgemyg. De kommer, når jorden er for våd. Lad jorden tørre mere ud mellem vandingerne, og sæt gule limplader i potten.'],
['☁️','Mug på jorden','Jorden er for våd, og der er for lidt luft. Skrab det øverste lag af, og vand mindre.'],
['🌸','Ingen blomster','For lidt lys, for meget gødning, eller planten mangler sin hvileperiode om vinteren. Læs om din plante under »Alle planter«.']
];

const BL_RAAD = [
['💧','Mærk, før du vander','Stik en finger 2–3 cm ned i jorden. Er den tør, så vand. Er den fugtig, så vent. Flere planter dør af FOR MEGET vand end for lidt.'],
['🕳️','Hul i bunden af potten','Uden hul kan vandet ikke løbe væk, og rødderne rådner. Brug en plastpotte med huller inde i en pæn skjulepotte.'],
['🚰','Vand grundigt – og hæld ud','Vand, til vandet løber ud i bunden. Hæld det vand, der står i underskålen, ud efter 15 minutter.'],
['🌡️','Lunkent vand','Koldt vand fra hanen kan chokere rødderne. Brug vand med stuetemperatur – gerne en kande, der har stået fremme en nat.'],
['☀️','Lys er mad','Planter laver deres mad af lys. Mod syd er der mest sol, mod nord mindst. Få planter klarer sig mere end 2–3 meter fra et vindue.'],
['❄️','Mindre vand om vinteren','Fra oktober til marts vokser planterne langsomt og drikker meget mindre. Halvér vandingen, og stop med gødning.'],
['🔥','Væk fra radiatoren','Varm, tør luft giver brune spidser og skadedyr. Stil ikke planter lige over en radiator.'],
['🌬️','Ingen træk','Kold luft fra en dør eller et åbent vindue om vinteren får mange planter til at smide bladene.'],
['🧪','Gødning om sommeren','Fra april til september: flydende gødning i vandet hver 2. uge. Om vinteren: ingen gødning.'],
['🪴','Ny potte om foråret','Når rødderne vokser ud af hullet i bunden, er det tid til en potte, der er 2–4 cm bredere. Gør det i marts–maj.'],
['✈️','Når du er på ferie','Vand grundigt, før du tager af sted, og stil planterne lidt længere fra vinduet. Til lange ferier: stil potterne i badekarret på et vådt håndklæde.'],
['🐱','Kæledyr','Mange stueplanter er giftige for katte og hunde. Under hver plante står det, om den er giftig.']
];

// ---- Fotokilder (Wikimedia Commons, hentet 8-12-2026): [fotograf, licens, side]
const BL_FOTO_KILDE = {
"monstera": [
"Smatu",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Monstera_deliciosa_DSC02605.jpg"
],
"gummifigen": [
"Maja Dumat",
"CC BY 2.0",
"https://commons.wikimedia.org/wiki/File:Gummibaum_(Ficus_elastica_Robusta).jpg"
],
"birkefigen": [
"PierreSelim",
"CC BY 3.0",
"https://commons.wikimedia.org/wiki/File:BBG_-_Ficus_benjamina_-_Forrest.jpg"
],
"fiolinfigen": [
"Photo by David J. Stang",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Ficus_lyrata_13zz.jpg"
],
"svigermor": [
"Nativeplants garden",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Sansevieria_trifasciata_(36268).jpg"
],
"zamie": [
"User:WeFt",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Zamioculcas_zamiifolia_1.jpg"
],
"pengetrae": [
"W.carter",
"CC0",
"https://commons.wikimedia.org/wiki/File:Among_the_branches_of_a_potted_jade_plant.jpg"
],
"gyldenranke": [
"Joydeep",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Epipremnum_aureum_31082012.jpg"
],
"fredslilje": [
"JJ Harrison (https://www.jjharrison.com.au/)",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Spathiphyllum_cochlearispathum_RTBG.jpg"
],
"orkide": [
"Billede sendt af Søren",
"",
""
],
"aloe": [
"Mokkie",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Aloe_vera_in_pot.jpg"
],
"kaktus": [
"Ukman12345",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Cactus-plant-pot-stand-1599155636.jpg"
],
"elefantfod": [
"Georges Seguin (Okki)",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Bambouseraie_de_Prafrance_20100904_120.jpg"
],
"dragetrae": [
"H. Zell",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Dracaena_reflexa_var._angustifolia_-_Jard%C3%ADn_Bot%C3%A1nico_Canario_Viera_y_Clavijo_-_Gran_Canaria.jpg"
],
"groenlilje": [
"Billede sendt af Søren",
"",
""
],
"bregne": [
"Nathaly 1106",
"CC0",
"https://commons.wikimedia.org/wiki/File:Helecho_de_Boston_(Nephrolepis_exaltata).jpg"
],
"calathea": [
"Yercaud-elango",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Calathea_ornata-1-JNTBGRI-palode-kerala-India.jpg"
],
"flamingo": [
"Agnes Monkelbaan",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Anthurium_(Flamingoplant)_12-08-2019_(actm)_01.jpg"
],
"julestjerne": [
"Carlos Valenzuela",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Euphorbia_pulcherrima_Yellow_and_red_Mexico2019.jpg"
],
"julekaktus": [
"Billede sendt af Søren",
"",
""
],
"amaryllis": [
"Agnes Monkelbaan",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Amaryllis_(Hippeastrum)_18-01-2025._(actm.)_04.jpg"
],
"hyacint": [
"Uoaei1",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Hyacinthus_orientalis_Bl%C3%BCte_01.JPG"
],
"begonie": [
"Agnes Monkelbaan",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Begonia_grandis_%27claret_jug%27_01.jpg"
],
"pelargonie": [
"Agnes Monkelbaan\nStaande geranium Pelargonium zonale wit. 20-06-2025. (actm.) 03",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Staande_geranium_Pelargonium_zonale_wit._20-06-2025._(actm.)_02.jpg"
],
"usambaraviol": [
"Billede sendt af Søren",
"",
""
],
"kalanchoe": [
"Sabalo22",
"CC0",
"https://commons.wikimedia.org/wiki/File:Kalanchoe_blossfeldiana_(Florist_Kalanchoe).jpg"
],
"basilikum": [
"Netha Hussain",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Basil_plant_in_a_pot_03.jpg"
],
"citrontrae": [
"H. Zell",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Citrus_x_limon_001.JPG"
],
"lavendel": [
"Isiwal",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Vanessa_cardui_on_Lavandula_angustifolia-2459.jpg"
],
"rose": [
"Acabashi",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:A_red_rose_in_Great_Waltham,_Essex,_England_01.JPG"
],
"hortensia": [
"Raul654",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Hydrangea_macrophylla_-_Hortensia_hydrangea.jpg"
],
"goldpalme": [
"KENPEI",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Dypsis_lutescens1.jpg"
],
"pilea": [
"Didier Descouens",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:(MHNT)_Pilea_peperomioides_Foliage.jpg"
],
"vedbend": [
"Photo by and (c)2006 Derek Ramsey (Ram-Man).  Location credit to the Chanticleer",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Hedera_helix_Leaves_3008px.jpg"
],
"paaskelilje": [
"JackyM59",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Fleur_de_narcisse_jaune_(Narcissus_pseudonarcissus).jpg"
],
"tulipan": [
"John O'Neill",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Tulipa_suaveolens_floriade_to_Canberra.jpg"
],
"bjergpalme": [
"Billede sendt af Søren",
"",
""
],
"aspidistra": [
"Billede sendt af Søren",
"",
""
],
"voksblomst": [
"Billede sendt af Søren",
"",
""
],
"laebestift": [
"Billede sendt af Søren",
"",
""
],
"gloxinia": [
"Billede sendt af Søren",
"",
""
],
"streptocarpus": [
"Billede sendt af Søren",
"",
""
],
"paaskekaktus": [
"Billede sendt af Søren",
"",
""
],
"bromelie": [
"Billede sendt af Søren",
"",
""
],
"filodendron": [
"Moheen Reeyad",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Philodendron_hederaceum,_Singapore_Botanic_Gardens_(141542).jpg"
],
"peperomia": [
"Diego Delso",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Peperomia_obtusifolia,_Conservatorio_bot%C3%A1nico,_Fort_Wayne,_Indiana,_Estados_Unidos,_2012-11-12,_DD_01.jpg"
],
"strelitzia": [
"This Photo was taken by Timothy A. Gonsalves.  Feel free to use my photos, but p",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Bird_Of_Paradise_Flower_Backlit_Ooty_Oct22_A7C_04689.jpg"
],
"alocasia": [
"Wiki Farazi",
"CC0",
"https://commons.wikimedia.org/wiki/File:Alocasia_mortfontanensis_at_Taman_Rekreasi_Taman_Sutera,_Kajang_20230708_170622.jpg"
],
"alpeviol": [
"Mrmatiko",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Assorted_Cyclamen_in_pot.JPG"
],
"stueazalea": [
"YvoBentele",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:2018-04-29_Bl%C3%BCte_einer_Gartenazalee_(Rhododendron_simsii).jpg"
],
"petunia": [
"Anik Sarker",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Petunia_flowers_in_BD.jpg"
],
"fuchsia": [
"Dominicus Johannes Bergsma",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Fuchsia_%27Twinny%27._Bloeiwijze_01.jpg"
],
"tomat": [
"Wilfredo Rodríguez (Wilfredor)",
"CC0",
"https://commons.wikimedia.org/wiki/File:Cherry_tomatoes_ripening_on_the_vine_on_the_%C3%8Ele_d%27Orl%C3%A9ans.jpg"
],
"jordbaer": [
"Ivar Leidus",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Garden_strawberry_(Fragaria_%C3%97_ananassa)_single2.jpg"
],
"mynte": [
"W. Bulach",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:00_1984_Gr%C3%BCne_Minze_(Mentha_Spicata)_-_Schmetterling_(Weissling).jpg"
],
"persille": [
"H. Zell",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Petroselinum_crispum_003.JPG"
],
"ranunkel": [
"T.sujatha",
"CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Flower_feld_11.jpg"
],
"klokkeblomst": [
"Commander-pirx",
"CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:2013-07_Verezzi_Campanula-isophylla_004.jpg"
]
};
