// Pytania do przykładów „Fachowiec”, „Podaj mi majzel!”, „Podaj mi zalotkę!” i „Mejk-Ap”. f:1 = wersja rodzinna.
// P = pinezki wymyślonych graczy: każdy pokazuje jakieś miejsce z listy (dom/miejsca.js, buzia/miejsca.js), czasem dobre, czasem nie.
window.ZQ_PRZ13={
dom:[
 {cel:'rynna',f:1,text:'Gdzie jest rynna?',nazwa:'Rynna',note:'Biegnie poziomo pod dachem i zbiera deszczówkę. Ta pionowa to rura spustowa.',P:{p2:'rynna',p3:'rura',p4:'rynna',p5:'kosz'}},
 {cel:'kalenica',text:'Gdzie jest kalenica?',nazwa:'Kalenica',note:'Sam szczyt dachu, tam gdzie schodzą się obie strony. Nie mylić ze skalaniem.',P:{p2:'kalenica',p3:'komin',p4:'wiatrownica',p5:'podbitka'}},
 {cel:'nadproze',f:1,text:'Gdzie jest nadproże?',nazwa:'Nadproże',note:'Belka nad oknem albo drzwiami. Trzyma ścianę, żeby nie siadła na okno.',P:{p2:'nadproze',p3:'prog',p4:'daszek',p5:'murlata'}},
 {cel:'murlata',text:'Gdzie jest murłata?',nazwa:'Murłata',note:'Belka na samej górze ściany. To na niej siedzi cały dach.',P:{p2:'krokiew',p3:'platew',p4:'cokol',p5:'murlata'}},
 {cel:'podbitka',f:1,text:'Gdzie jest podbitka?',nazwa:'Podbitka',note:'Deski od spodu dachu, tam gdzie wystaje za ścianę. Trzeba zajrzeć od dołu.',P:{p2:'podbitka',p3:'cokol',p4:'wiatrownica',p5:'balkon'}},
 {cel:'jetka',text:'Gdzie jest jętka?',nazwa:'Jętka',note:'Pozioma belka, która spina dwie krokwie. Dzięki niej dach się nie rozjeżdża.',P:{p2:'jetka',p3:'miecz',p4:'lata',p5:'slup'}},
 {cel:'kosz',text:'Gdzie jest kosz? Ale nie ten na śmieci',nazwa:'Kosz dachowy',note:'Rowek tam, gdzie schodzą się dwa dachy. Jak cieknie, to zawsze tutaj.',P:{p2:'taras',p3:'kosz',p4:'rynna',p5:'gaz'}},
 {cel:'lawa',f:1,text:'Gdzie jest ława? Ale nie ta do kawy',nazwa:'Ława fundamentowa',note:'Beton na samym dole. Stoi na niej cały dom.',P:{p2:'lawa',p3:'taras',p4:'lawa_kom',p5:'fundament'}},
 {cel:'syfon',text:'Gdzie jest syfon?',nazwa:'Syfon',note:'Rurka pod umywalką. Trzyma wodę, żeby nie jebało z kanalizacji.',P:{p2:'syfon',p3:'wc',p4:'kociol',p5:'zlew'}},
 {cel:'rozdzielnica',f:1,text:'Gdzie idziesz, jak wywali korki?',nazwa:'Rozdzielnica',note:'Skrzynka z bezpiecznikami, najczęściej przy wejściu.',P:{p2:'rozdzielnica',p3:'gaz',p4:'domofon',p5:'rozdzielacz'}}
],
buzia:[
 {cel:'roz',f:1,text:'Gdzie idzie róż?',nazwa:'Róż na policzki',note:'Na szczyty policzków i trochę w stronę skroni. Uśmiechnij się, to je znajdziesz.',P:{p2:'roz',p3:'bronzer',p4:'szminka',p5:'roz'}},
 {cel:'bronzer',text:'Gdzie idzie bronzer?',nazwa:'Bronzer',note:'Pod kości policzkowe, na skronie, przy włosach i wzdłuż żuchwy. Chłopy myślały, że to do solarium.',P:{p2:'bronzer',p3:'strefa_t',p4:'korektor',p5:'roz'}},
 {cel:'rozswietlacz',f:1,text:'Gdzie idzie rozświetlacz?',nazwa:'Rozświetlacz',note:'Tam, gdzie pada światło: szczyty kości policzkowych, nos, pod brwiami i nad ustami.',P:{p2:'rozswietlacz',p3:'dolina_lez',p4:'lwia',p5:'kupidyn'}},
 {cel:'korektor',text:'Gdzie idzie korektor po takiej imprezie?',nazwa:'Korektor pod oczy',note:'Pod oczy, żeby nie było widać, że spałaś dwie godziny.',P:{p2:'korektor',p3:'brwi',p4:'korektor',p5:'nosowa'}},
 {cel:'zalamanie',f:1,text:'Gdzie jest załamanie powieki?',nazwa:'Załamanie powieki',note:'Fałdka nad okiem. Tam idzie ciemniejszy cień.',P:{p2:'zalamanie',p3:'kurze',p4:'korektor',p5:'lwia'}},
 {cel:'kupidyn',f:1,text:'Gdzie jest łuk Kupidyna?',nazwa:'Łuk Kupidyna',note:'Dołek na środku górnej wargi. Odrobina rozświetlacza i usta wyglądają na większe.',P:{p2:'kupidyn',p3:'brwi',p4:'luk_brwiowy',p5:'kupidyn'}},
 {cel:'dolina_lez',text:'Gdzie jest dolina łez?',nazwa:'Dolina łez',note:'Bruzda od kącika oka w dół. Za wypełnienie płaci się jak za remont łazienki.',P:{p2:'dolina_lez',p3:'nosowa',p4:'kurze',p5:'marionetka'}},
 {cel:'lwia',f:1,text:'Gdzie jest lwia zmarszczka?',nazwa:'Lwia zmarszczka',note:'Między brwiami. Robi się od marszczenia czoła.',P:{p2:'lwia',p3:'nosowa',p4:'kurze',p5:'lwia'}},
 {cel:'konturowka',text:'Gdzie idzie konturówka?',nazwa:'Konturówka',note:'Po samym brzegu ust. Kto pokazał oko, ten śpi na kanapie.',P:{p2:'konturowka',p3:'eyeliner',p4:'cien',p5:'brwi'}},
 {cel:'tragus',f:1,text:'Gdzie się robi kolczyk tragus?',nazwa:'Tragus',note:'Mała chrząstka przed dziurką w uchu. Trzeba obrócić głowę.',P:{p2:'tragus',p3:'septum',p4:'monroe',p5:'helix'}}
],
majzel:[
 {co:'majzel',f:1,op:['dluto','majzel','kerner','lom'],nz:['Dłuto','Majzel, czyli przecinak','Punktak','Łom'],ok:1,note:'Walisz w niego młotkiem i kujesz beton albo ścinasz śruby.'},
 {co:'waserwagę',f:1,op:['szublera','pion','waserwaga','paca'],nz:['Suwmiarka','Pion murarski','Waserwaga, czyli poziomica','Paca'],ok:2,note:'Bąbelek na środku znaczy, że jest prosto. U niektórych nigdy nie jest.'},
 {co:'gumówkę',op:['flex','bormaszyna','walek','szpachelka'],nz:['Gumówka, czyli szlifierka kątowa','Wiertarka','Wałek do włosów','Szpachelki'],ok:0,note:'Tnie wszystko, palce też. Nie ma nic wspólnego z tym, co masz w portfelu.'},
 {co:'szublerę',f:1,op:['waserwaga','cwinga','kielnia','szublera'],nz:['Poziomica','Ścisk stolarski','Kielnia','Szublera, czyli suwmiarka'],ok:3,note:'Mierzy grubość z dokładnością do dziesiątych części milimetra.'},
 {co:'laubzegę',f:1,op:['pilka','laubzega','hebel','nozyce'],nz:['Piłka do metalu','Laubzega, czyli piłka włosowa','Strug','Nożyce do blachy'],ok:1,note:'Do wycinania wzorków w sklejce. Kto miał ZPT w szkole, ten pamięta.'},
 {co:'śrubsztak',op:['cwinga','francuz','morsa','imadlo'],nz:['Ścisk stolarski','Klucz nastawny','Klucz do rur','Śrubsztak, czyli imadło'],ok:3,note:'Przykręcasz do stołu i trzyma mocniej niż teściowa.'},
 {co:'cwingę',f:1,op:['cwinga','imadlo','obcegi','laubzega'],nz:['Cwinga, czyli ścisk stolarski','Imadło','Obcęgi','Piłka włosowa'],ok:0,note:'Ściska deski, dopóki klej nie złapie.'},
 {co:'lutlampę',op:['bormaszyna','flex','lutlampa','lokowka'],nz:['Wiertarka','Szlifierka kątowa','Lutlampa, czyli lampa lutownicza','Lokówka'],ok:2,note:'Wali ogniem. Dziadek odmrażał tym rury i opalał świniaka.'},
 {co:'sztamajzę',f:1,op:['majzel','kerner','dluto','szpachelka'],nz:['Przecinak','Punktak','Sztamajza, czyli dłuto','Szpachelki'],ok:2,note:'Do drewna. Jak wujek kuje nią beton, to zabierz mu ją.'}
],
zalotka:[
 {co:'zalotkę',f:1,op:['peseta','zalotka','pilniczek','depilator'],nz:['Pęseta','Zalotka','Pilniczek','Depilator'],ok:1,note:'Podkręca rzęsy. Wygląda jak do tortur, ale nie boli.'},
 {co:'konturówkę',f:1,op:['eyeliner','korektor','konturowka','szminka'],nz:['Eyeliner','Korektor','Konturówka','Szminka'],ok:2,note:'Kredka, którą się obrysowuje usta.'},
 {co:'kopertówkę',f:1,op:['listonoszka','shopperka','kosmetyczka','kopertowka'],nz:['Listonoszka','Shopperka','Kosmetyczka','Kopertówka'],ok:3,note:'Mała torebka bez paska, na wesele. Mieści telefon i nic więcej.'},
 {co:'czółenka',op:['czolenka','mokasyny','botki','baleriny'],nz:['Czółenka','Mokasyny','Botki','Baleriny'],ok:0,note:'Klasyczne buty na obcasie. Po północy i tak lądują pod stołem.'},
 {co:'karbownicę',f:1,op:['prostownica','karbownica','lokowka','walek'],nz:['Prostownica','Karbownica','Lokówka','Wałek do włosów'],ok:1,note:'Robi na włosach drobne fale. Hit z lat 90.'},
 {co:'koturny',f:1,op:['botki','espadryle','koturny','czolenka'],nz:['Botki','Espadryle','Koturny','Czółenka'],ok:2,note:'Buty na wysokiej podeszwie, która jest obcasem na całej długości.'},
 {co:'korektor',op:['konturowka','puder','roz','korektor'],nz:['Konturówka','Puder','Róż','Korektor'],ok:3,note:'Zakrywa pryszcze i wory pod oczami. Wczorajszego wieczoru nie zakryje.'},
 {co:'espadryle',f:1,op:['mokasyny','baleriny','espadryle','koturny'],nz:['Mokasyny','Baleriny','Espadryle','Koturny'],ok:2,note:'Letnie buty z materiału na podeszwie ze sznurka.'}
]};
