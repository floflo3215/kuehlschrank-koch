// Kassenbon-Wörterbuch: Kürzel, Eigenmarken/Marken und Sonderfälle der Märkte (REWE, Edeka, Lidl, Aldi, Netto, Penny, Kaufland, Norma, dm …).
// Schlüssel ohne Umlaute, klein. Wird von app.js (matchCore) benutzt; geprüft mit tests/bon-test.js.

// ---------- 1. Kürzel -> ausgeschriebenes Wort ----------
// BONA gilt immer (kein normales Wort sieht so aus)
const BONA=(s=>Object.fromEntries(s.trim().split(/\s*[;\n]\s*/).filter(Boolean).map(x=>x.split('=').map(y=>y.trim()))))(`
haehn=haehnchen; haehnch=haehnchen; haehnchenbr=haehnchenbrust; haehnchenbrustf=haehnchenbrustfilet; haehnbrust=haehnchenbrust; haebr=haehnchenbrust; hfil=haehnchenbrustfilet; brustf=brustfilet; brustfil=brustfilet
hackfl=hackfleisch; hackfleis=hackfleisch; rinderhackfl=rinderhackfleisch; rinderh=rinderhackfleisch; gemhack=hackfleisch; schweinefl=schweinefleisch; rindfl=rindfleisch; gulas=gulasch; geschn=geschnetzeltes; geschnetz=geschnetzeltes; schnitz=schnitzel; nackenst=nackensteak; minutenst=minutensteak; rueckenst=rueckensteak
putenbr=putenbrust; putenschn=putenschnitzel; gefl=gefluegel; gefluegelw=gefluegelwurst; gefluegelwuer=gefluegelwuerstchen; wuerstch=wuerstchen; bratw=bratwurst; rostbr=rostbratwurst; rostbratw=rostbratwurst; rostbratwur=rostbratwurst; bockw=bockwurst; fleischw=fleischwurst; leberw=leberwurst; mettw=mettwurst; bierw=bierwurst; biersch=bierschinken; teew=teewurst
kochsch=kochschinken; kochschi=kochschinken; hinterkoch=kochschinken; rohsch=rohschinken; schinkenw=schinkenwuerfel; schinkenwuerf=schinkenwuerfel; bauchsp=bauchspeck; fruehstuecksp=fruehstuecksspeck; aufschn=aufschnitt; mortad=mortadella; sal=salami
raeucherl=raeucherlachs; thunf=thunfisch; fischst=fischstaebchen; fischstaeb=fischstaebchen; garn=garnelen; seel=seelachs; heringsf=heringsfilet
frischk=frischkaese; doppelr=frischkaese; mozz=mozzarella; mozza=mozzarella; reibek=reibekaese; emment=emmentaler; emm=emmentaler; parm=parmesan; parmig=parmesan; hirtenk=hirtenkaese; schafsk=schafskaese; ziegenk=ziegenkaese; camemb=camembert; schmelzk=schmelzkaese; bergk=bergkaese; edam=edamer; chedd=cheddar; mascarp=mascarpone; huettenk=huettenkaese; koern=koerniger; scheibl=scheibletten
jogh=joghurt; joghu=joghurt; jog=joghurt; naturj=naturjoghurt; naturjogh=naturjoghurt; fruchtj=fruchtjoghurt; fruchtjog=fruchtjoghurt; fruchtjogh=fruchtjoghurt; sahnejogh=sahnejoghurt; sojajogh=sojajoghurt; magerq=magerquark; magerqu=magerquark; speiseq=speisequark; spquark=speisequark; kraeuterq=kraeuterquark; schmandcr=schmand; schlefi=schlemmerfilet; schlemmerf=schlemmerfilet; bfil=brustfilet; edels=edelsuess; schlags=schlagsahne; schlagsa=schlagsahne; sauerr=saure sahne; srahm=saure sahne; butterm=buttermilch; buttermi=buttermilch; vollm=vollmilch; vollmi=vollmilch; vollmil=vollmilch; weidem=weidemilch; hmilch=milch; frischm=frischmilch; markenb=butter; markenbutt=butter; kraeuterb=kraeuterbutter; pudd=pudding; griessp=griesspudding; milchr=milchreis
bodenh=bodenhaltung eier; freil=freilandeier; freilandei=freilandeier; freilandh=freilandeier
kart=kartoffeln; kartof=kartoffeln; kartoff=kartoffeln; speisek=speisekartoffeln; speisekart=speisekartoffeln; suessk=suesskartoffeln; suesskart=suesskartoffeln; tom=tomaten; tomat=tomaten; rispent=rispentomaten; rispentom=rispentomaten; cherryt=cherrytomaten; cherrytom=cherrytomaten; cocktailt=cocktailtomaten; strauchtom=strauchtomaten; romat=romatomaten; schaelt=geschaelte tomaten; zwieb=zwiebeln; zwb=zwiebeln; speisezw=zwiebeln; roestzw=roestzwiebeln; lauchzw=lauchzwiebeln; fruehlz=fruehlingszwiebeln; fruehlingszw=fruehlingszwiebeln; knobl=knoblauch; pap=paprika; papr=paprika; papri=paprika; spitzp=spitzpaprika; spitzpapr=spitzpaprika; gurk=gurke; salatg=salatgurke; gewuerzg=gewuerzgurken; moehr=moehren; karott=karotten; brok=brokkoli; brokk=brokkoli; brocc=brokkoli; blumenk=blumenkohl; rosenk=rosenkohl; rotk=rotkohl; sauerk=sauerkraut; weissk=weisskohl; spitzk=spitzkohl; chinak=chinakohl; kohlr=kohlrabi; spin=spinat; blattsp=blattspinat; rahmsp=rahmspinat; rahmspin=rahmspinat; eisb=eisbergsalat; eisbergs=eisbergsalat; eisbergsal=eisbergsalat; kopfs=kopfsalat; feldsal=feldsalat; feldsa=feldsalat; roman=romanasalat; romasal=romanasalat; zucch=zucchini; aubg=aubergine; auberg=aubergine; champ=champignons; champi=champignons; champign=champignons; spargelk=spargel; avoc=avocado; ingw=ingwer; rucol=rucola; petersil=petersilie; schnittl=schnittlauch; basil=basilikum; radiesch=radieschen; kuerb=kuerbis; suppengr=suppengruen
banan=bananen; aepf=aepfel; apf=apfel; zitr=zitronen; zitron=zitronen; limett=limetten; orang=orangen; clem=clementinen; clement=clementinen; clementin=clementinen; mandar=mandarinen; mandari=mandarinen; weintr=weintrauben; traub=trauben; tafeltr=tafeltrauben; birn=birnen; heidelb=heidelbeeren; himb=himbeeren; himbeer=himbeeren; erdb=erdbeeren; johannisb=johannisbeeren; brombeer=brombeeren; nektar=nektarinen; pfirs=pfirsich; pflaum=pflaumen; wasserm=wassermelone; wassermel=wassermelone; honigm=honigmelone; anan=ananas; granatapf=granatapfel
toastbr=toastbrot; vollkt=vollkorntoast; vollkorntst=vollkorntoast; buttert=buttertoast; vollkbrot=vollkornbrot; vollkornbr=vollkornbrot; roggenbr=roggenbrot; roggenmischbr=roggenmischbrot; mischbr=mischbrot; bauernbr=bauernbrot; koernerbr=koernerbrot; dinkelbr=dinkelbrot; eiweissbr=eiweissbrot; fladenbr=fladenbrot; knaeckebr=knaeckebrot; knaecke=knaeckebrot; knoblauchbag=knoblauch baguette; bag=baguette; bagu=baguette; ciab=ciabatta; ciabat=ciabatta; broetch=broetchen; broet=broetchen; aufbackbr=aufbackbroetchen; laugenbr=laugenbroetchen; laugenst=laugenstange; laugengeb=laugengebaeck; kaiserbr=kaiserbroetchen; koernerbroe=koernerbroetchen; buttercr=buttercroissant; croiss=croissant; schokocr=schokocroissant
spag=spaghetti; spagh=spaghetti; spaghet=spaghetti; bandn=bandnudeln; bandnud=bandnudeln; nud=nudeln; eiernud=eiernudeln; vollkornnud=vollkornnudeln; tortell=tortellini; maultasch=maultaschen; gnoc=gnocchi; basm=basmati; basmatir=basmatireis; langk=langkorn; langkornr=langkornreis; risott=risotto; weizenm=weizenmehl; dinkelm=dinkelmehl; roggenm=roggenmehl; haferfl=haferflocken; haferflo=haferflocken; muesl=muesli; cornfl=cornflakes
zuck=zucker; puderz=puderzucker; puderzuck=puderzucker; vanillez=vanillezucker; vanillinz=vanillinzucker; gelierz=gelierzucker; backpulv=backpulver; speisest=speisestaerke; salzst=salzstangen
kichere=kichererbsen; kichererb=kichererbsen; kidneyb=kidneybohnen; passt=passierte tomaten; tomatenm=tomatenmark; stueckt=stueckige tomaten; kokosm=kokosmilch; kokosmil=kokosmilch; roteb=rote bete; gurkent=gewuerzgurken; olivenoe=olivenoel; olivenoel=olivenoel; olivenol=olivenoel; rapsoe=rapsoel; sonnenbl=sonnenblumenoel; sonnenblk=sonnenblumenkerne; sonnenblumenoe=sonnenblumenoel; bratoe=bratoel; gemuesebr=gemuesebruehe; huehnerbr=huehnerbruehe; rinderbr=rinderbruehe; ketch=ketchup; mayon=mayonnaise; remoul=remoulade; bolog=bolognese; bologn=bolognese; bolognes=bolognese; carbon=carbonara
marm=marmelade; konf=konfituere; konfit=konfituere; bluetenhon=bluetenhonig; schok=schokolade; vollmilchsch=vollmilchschokolade; zartb=zartbitter schokolade; alpenm=alpenmilch schokolade; butterk=butterkekse; gummib=gummibaerchen; fruchtg=fruchtgummi; erdn=erdnuesse; erdnuess=erdnuesse; cashewk=cashewkerne; walnuss=walnuesse; walnuessk=walnusskerne; haseln=haselnuesse; stud=studenten; studentenf=studentenfutter; rieg=riegel; muesliri=muesliriegel
minw=mineralwasser; mineralw=mineralwasser; mineralwass=mineralwasser; orangens=orangensaft; osaft=orangensaft; apfels=apfelsaft; apfelsch=apfelschorle; multiv=multivitaminsaft; multivit=multivitaminsaft; multivitam=multivitaminsaft; traubens=traubensaft; hefew=hefeweizen; weissb=weissbier; weizenb=weizenbier; alkfr=alkoholfrei; rotw=rotwein; weissw=weisswein; gluehw=gluehwein; kaff=kaffee; kaffeeb=kaffeebohnen; kaffeep=kaffeepads; espr=espresso; cappu=cappuccino; kraeutert=kraeutertee; fruechtet=fruechtetee; pfefferm=pfefferminztee; haferdr=haferdrink; haferdri=haferdrink; sojadr=sojadrink; mandeldr=mandeldrink; energyd=energy drink
pomm=pommes; krok=kroketten; kartoffelp=kartoffelpueree; reibek=reibekaese; vanilleeisc=vanilleeis; eiscr=eiscreme; steinof=steinofen; flammk=flammkuchen; falaf=falafel; vegg=veggie
toipa=toilettenpapier; toilettenp=toilettenpapier; toilpapier=toilettenpapier; kuechenr=kuechenrolle; haush=haushalt; taschent=taschentuecher; spuelm=spuelmittel; geschirrsp=geschirrspueltabs; waschm=waschmittel; vollwaschm=waschmittel; colorwaschm=waschmittel; weichsp=weichspueler; zahnp=zahnpasta; zahncr=zahncreme; zahnb=zahnbuerste; shamp=shampoo; duschg=duschgel; handcr=handcreme; muellb=muellbeutel; muellbeut=muellbeutel; alufol=alufolie; frischhaltef=frischhaltefolie; backpap=backpapier; gefrierb=gefrierbeutel; allzweckt=allzwecktuecher; reinig=reiniger; katzenf=katzenfutter; hundef=hundefutter
prot=protein; protei=protein; highprot=high protein; hiprot=high protein; eiweissdr=eiweissdrink; proteindr=proteindrink; proteinr=proteinriegel; proteinpulv=proteinpulver
salatgurk=salatgurke; balsam=balsamico; paprikap=paprikapulver; paprikach=paprikachips; speisefruehk=speisefruehkartoffeln; lachsschink=lachsschinken; doppelrahmfr=doppelrahm frischkaese`);
// BOND gilt nur mit Punkt („Schw.“) oder auf Bons in Großbuchstaben (REWE, Penny) – sonst wären es normale Wörter
const BOND=(s=>Object.fromEntries(s.trim().split(/\s*[;\n]\s*/).filter(Boolean).map(x=>x.split('=').map(y=>y.trim()))))(`
hae=haehnchen; haen=haehnchen; pu=puten; ri=rinder; rd=rind; schw=schweine; sw=schwein; leb=leberwurst; lebk=lebkuchen; ost=ostmann; schwa=schwartau; bitb=bitburger; schweineb=schweinebraten; wien=wiener; wuerst=wuerstchen; schink=schinken; schwarzw=schwarzwaelder; bra=braten; ger=gerieben; gerieb=gerieben; geraeu=geraeuchert; gesch=geschaelt; gem=gemischt; gef=gefuellt; gebr=gebraten; mar=mariniert
kae=kaese; cam=camembert; schl=schlag; cr=creme; fr=fraiche; sp=speise; nat=natur; griech=griechischer; dt=deutsche; suessr=suessrahm; schm=schmand; but=butter; ei=eier
zwie=zwiebeln; ban=bananen; bio=bio; avo=avocado; sal=salat; wildkr=wildkraeuter; vorger=vorgereift; anger=angereift; festk=festkochend; mehligk=mehlig kochend; dkl=dunkel; gurken=gurken
pass=passierte; stueck=stueckige; lins=linsen; erbs=erbsen; bohn=bohnen; gemuesem=gemuesemix; margh=margherita; sup=suppe; inst=instant; ram=ramen; tort=tortilla; pfeff=pfeffer; oliv=oliven; vollk=vollkorn; mehrk=mehrkorn; rogg=roggen; aufb=aufback; flock=flocken; frost=frosties
van=vanille; mandeln=mandeln; coff=coffee; min=mineral; pep=pepsi; krom=krombacher; pils=pils; tr=trocken; hp=high protein; mm=muellermilch; drk=drink; dri=drink; veg=vegan; vegan=vegan; toi=toiletten; zb=zip; cranb=cranberry; roestk=roestkaffee; puff=puffer; spuelt=spueltabs; wuer=wuerstchen`);

// ---------- 2. Marken & Eigenmarken -> Zutat ----------
// Greifen, wenn der Bon nur die Marke nennt oder dahinter bloß eine Sorte steht („Almigh. Marille“). Mehrheitlich aus der mitgelieferten
// Barcode-Liste (Marken, bei denen mind. 80 % der Produkte dieselbe Zutat sind), dazu Eigenmarken der Märkte.
const BONB=(s=>{const o={};for(const l of s.trim().split('\n')){const i=l.indexOf(':');for(const b of l.slice(i+1).split(','))if(b.trim())o[b.trim()]=l.slice(0,i).trim()}return o})(`
schokolade: lindt,milka,ritter sport,choceur,schogetten,moser roth,hachez,vivani,fin carre,sarotti,alpia,feodora,zotter,excelsior,frey,lauenstein,marabou,heilemann,tonys chocolonely,riegelein,lovechock,j d gross,jd gross,ichoc,cailler,toblerone,nucao,merci,reber,wawi,leysieffer,callebaut,weinrich,after eight,meybona,suchard,trumpf,rotstern,schokoliebe,kinder country,snickers,twix,bounty,kitkat,kit kat,duplo,ferrero kuesschen,rocher,yogurette,celebrations,daim,maltesers,smarties,mars,milky way,lion riegel,balisto,m m s
muesli: mymuesli,my muesli,crownfield,kelloggs,golden bridge,knusperone,barnhouse,vitalis,seitenbacher,koelln muesli,nestle cini minis,lion cereals,corny,weetabix,millville,heyho
limo: coca cola,pepsi,fanta,schweppes,freeway,river cola,sinalco,deit,stardrink,bionade,thomas henry,sprite,fritz kola,almdudler,mio mio,orangina,bizzl,dr pepper,uludag,7up,7 up,seven up,up free,vita cola,libella,fever tree,rivella,red bull,monster,monster energy,rockstar,effect energy,flying power,topstar,kong strong,oran soda,lemon soda,charitea,club mate,mezzo mix,paulaner spezi,capri sun,capri sonne,durstloescher,gatorade,powerade,karamalz,malzbier,near water
marmelade: schwartau,muehlhaeuser,maintal,allfrucht,den gamle fabrik,darbo,menz gasser,tante klara,annes feinste,st dalfour,bonne maman,zentis,grandessa,maribel
brot: goldaehren,harry,mestemacher,pema,brotland,lieken,lieken urkorn,kronenbrot,graefschafter,aerzener,poensgen,oelz,grafschafter,harry rogg,roggenkumpel,bauernschnitten,vital und fit
tee: messmer,teekanne,lord nelson,westminster,yogi tea,westcliff,bad heilbrunner,milford,twinings,pukka,cupper,kusmi,buenting,goldmaennchen,salus
fisch: almare,sea gold,appel,berida,golden seafood,ocean sea,nixe,saupiquet,dreimaster,nautica,hawesta,ruegenfisch,larsen,fischerstolz,fjord krone,deutsche see,nordsee,escal,followfish,friedrichs,vier diamanten,norfisk,laschinger,lysell,homann fisch,nadler
chips: funny frisch,snack day,pringles,lays,sun snacks,chio,zweifel,heimatgut,doritos,kellys,trafo,crunchips,takis,ueltje flips,lorenz,saltletts,clancys,wasabi nuesse,tuc,pom baer,erdnusslocken,knusperdschungel
nudeln: combino,de cecco,rummo,la molisana,garofalo,bernbacher,birkel,riesa,agnesi,recheis,alb gold,3 glocken,drei glocken,barilla,buitoni,granoro,delverde,cucina nudeln,mirri
kekse: bahlsen,biscotto,sondey,biscoteria,lambertz,wicklein,leibniz,schulte,manner,griesson,coppenrath,choco bistro,de beukelaer,debeukelaer,kambly,delicia,loacker,knoppers,hanuta,wernli,wikana,kinkartz,prinzenrolle,prinzen rolle,milka tender,milch snack,milchschnitte,kinder pingui,bebivita keks
gummi: haribo,trolli,katjes,nimm2,nimm zwei,tic tac,wrigleys,airwaves,orbit,mentos,ricola,fishermans friend,maoam,storck riesen,werthers,sweetland,em eukal,campino,vivil,hitschler,chupa chups,mamba,red band,sour patch
ketchup: hela,werder,heinz ketchup,kraft bbq,bulls eye,curry gewuerz ketchup,hamburger sauce,burger sauce,barbecue sauce,bbq sauce
eis: eisbaer eis,gelatelli,magnum,bon gelati,mucci,cremissimo,ben jerrys,ben jerry,haeagen dazs,haagen dazs,ice fantasy,florida eis,cornetto,nuii,grandessa eis,plombir,langnese,schoeller,nogger,capri eis,grandella
kaffee: jacobs,bellarom,barissimo,nespresso,tchibo,nescafe,lavazza,melitta,eduscho,amaroy,moreno,tassimo,senseo,mount hagen,cafet,segafredo,dolce gusto,cafissimo,illy,dallmayr,prodomo,dallmayr prodomo,moevenpick kaffee,kimbo,caffee crema,caffe crema
saft: rio d oro,innocent,albi,true fruits,beckers bester,rabenhorst,rapps,solevita,wolfra,granini,hohes c,valensina,punica,eckes,vita fit,direktsaft
trockenobst: ueltje,meienburg,clarkys,alesto,trader joes nuesse,seeberger,farmers snack,maryland,sweet valley,kernenergie,sun gold
pflanzendrink: alpro,oatly,provamel,natumi,velike,vemondo drink,vly,joya drink,berief,not mlk,not milk
pizza: original wagner,wagner,trattoria alfredo,gustavo gusto,ristorante,dr oetker ristorante,die ofenfrische,tradizionale,casa di mama,big pizza,alfredo,riggano
honig: breitsamer,bihophar,langnese honig,goldland,summstoff,agavendicksaft,ahornsirup
wasser: saskia,quellbrunn,evian,volvic,vittel,gerolsteiner,apollinaris,rhoensprudel,roemerquelle,rheinfels,bad harzburger,hassia,adelholzener,rosbacher,vilsa,san pellegrino,residenz,christinen,bad liebenzeller,franken brunnen,naturalis,aqua culinaris,elisabethen,teinacher,ensinger,selters,tafelwasser
reis: bens original,uncle bens,oryza,reis fit,reisfit,golden sun,bon ri,riso gallo,tilda
bier: bitburger,veltins,schoefferhofer,warsteiner,karlsberg,heineken,stoertebeker,perlenbacher,goesser,jever,erdinger,becks,carlsberg,augustiner,luebzer,moenchshof,desperados,karlskrone,licher,astra,budvar,staropramen,franziskaner,leffe,holsten,berliner kindl,rothaus,einbecker,schultenbraeu,clausthaler,stiegl,krombacher,paulaner,koenig pilsener,radeberger,hasseroeder,oettinger,wernesgruener,grafenwalder,5 0 original,fruegh,reissdorf,frueh koelsch,gaffel,koelsch,altbier,diebels,rueggeberg
babynahrung: aptamil,hipp,milumil,bebivita,alete,milasan,beba,humana
wein: rotkaeppchen,freixenet,doppio passo,mumm,copertino,merlot,riesling,dornfelder,primitivo,rioja,chianti,chardonnay,prosecco,henkell,fuerst metternich,soehnlein,gerstacker,cabernet,sauvignon,grauburgunder,weissburgunder,spaetburgunder,mueller thurgau,portugieser,trollinger,silvaner,lambrusco,hugo,aperol spritz,lillet
gouda: leerdammer,gruenlaender,fol epi,milram kaese,old amsterdam,babybel,frico,bergbauern,kaesetheke,kerrygold cheddar,castello hoehle,hoehlenkaese,cheese tigers,cheese tiger,ziegenkaese,ziege,pestokaese,ruecker,gutshofer,cheestrings,scheibletten,tilsiter,maasdamer,butterkaese,appenzeller,gruyere,esrom,havarti,steppenkaese,leckerrom
margarine: laetta,becel,rama,sanella,deli reform,deli ref,botterram,vita d or margarine,goldina,margarella
tofu: taifun,tofutown,lord of tofu
sojasauce: kikkoman,healthy boy
senf: loewensenf,haendlmaier,bautzner
joghurt: elinas,activia,actimel,almighurt,ehrmann,froop,fruchtzwerge,landliebe joghurt,mueller ecke,joghurt mit der ecke,yakult,bauer joghurt,der grosse bauer,obstgarten,zott sahne
paniermehl: leimer,croutons
oel: bio planete,mazola,thomy sonnenblumen,vita d or,rapsgold,biskin,livio,becht,bertolli,palmin
essig: ponti,mazzetti,surig,kuehne essig,hengstenberg essig
spirituosen: bacardi,captain morgan,havana club,gordons,bombay sapphire,tanqueray,jaegermeister,baileys,absolut,gorbatschow,smirnoff,jack daniels,jim beam,ramazzotti,berentzen,kleiner feigling,asbach,chantre,ouzo 12,aperol,campari,martini
feta: salakis,patros,gazi
frischkaese: almette,miree,philadelphia,exquisa,bresso,brunch,boursin,ziegenfrischkaese
nussnougat: nutella,nusspli,nudossi,nusskati,nuss nougat creme,choco nussa,nugateria
pommes: mccain,agrarfrost,kartoffelpuffer,reibekuchen,roestinchen,roesti,wedges,twister,harvest basket,tillmans
fleischersatz: billie green,wheaty,vegetarian butcher,ruegenwalder vegan,ruegenwalder veg,greenforce,vemondo hack,like meat,beyond meat,garden gourmet,endori,valess,next level
eier: columbus eier,kwetters
parmesan: grana padano,parmigiano,parmareggio,pecorino
camembert: caprice des dieux,rotkaeppchen kaese,geramont,rougette,coeur de lion,saint albray,st albray
salami: bifi,bi fi,cabanossi,landjaeger,pfefferbeisser
mayo: kuner,miracel whip,miracle whip,miracel,kewpie,thomy mayo,delikatess mayonnaise,remoulade
suessstoff: eurovera,suessli,huxol,natreen,xucker,stevia
gewuerz: bad reichenhaller,saldoro,fuchs,ostmann,ubena,kotanyi,le gusto,maggi fix,knorr fix,maggi wuerze,just spices,ankerkraut
fertigsauce: lukull,hollandaise,bratensosse,bratensauce,uncle bens sauce,miracoli sauce
bruehe: bratenfond,braten fond,fond,fette bruehe,bouillon,gekoernte bruehe
fertiggericht: miracoli,yum yum,cup noodles,5 minuten terrine,minuten terrine,buldak,indomie,nissin,samyang,erasco,sonnen bassermann,pfanni,mirácoli,chef select,frosta,eintopf,suppenliebe,heisse tasse,little lunch,ravioli,maruchan,shin ramyun
dosengemuese: bonduelle,heinz beanz,beanz,baked beans,freshona,king s crown
milch: baerenmarke,weihenstephan milch,muellermilch,muh,landliebe milch,haltbare,sternenfair,hamfelder hof,bergbauern milch,kakaotrunk,kondensmilch,kaffeesahne milch,milchmaedchen,schwarzwaldmilch,minusl milch
obstkonserve: fruchtquetsche,quetschie,quetschbeutel
salat: lollo bionda,lollo rosso,lollo,mini romana,eichblatt,batavia,wildkraeuter,salatmix
kiwi: zespri
apfel: pink lady,kanzi,elstar,jonagold,braeburn,gala,boskoop,granny smith,royal gala,fuji
beeren: driscolls
pudding: monte,landliebe griess,dany sahne,paula,puddis,gustin pudding,goetterspeise,wackelpudding,grand dessert,tiramisu,panna cotta
quark: exquisa quark,quarkcreme,fruchtquark
nonfood: palmolive,adidas,nivea men,schaumbad,badezusatz,bodyspray,topfpflanze,zimmerpflanze,katzenstreu,pampers,persil,ariel,lenor,nivea,zewa,tempo,hakle,charmin,whiskas,felix katze,sheba,pedigree,cesar,frolic,purina,kitekat,somat,finish,calgon,pril,fairy,frosch,domestos,meister proper,sagrotan,odol,colgate,elmex,aronal,blend a med,dentagard,signal,listerine,always,obs,carefree,axe,rexona,dove,balea,cien,duschdas,fa dusch,schauma,head shoulders,garnier,gillette,wilkinson,lacura,kokett,floralys,formil,tandil,w5,denkmit,saubaer,babylove,lupilu,toujours,mamia,coshida,orlando hund,dreamies,marlboro,camel,pall mall,lucky strike,winston,gauloises,zigaretten,tabak,gizeh,ocb,feuerzeug,batterien,varta,duracell,blumenstrauss,rosen,tulpen,blumenerde,kerzen,teelichte,grablicht,servietten,serviett,springform,backform,kompostbeutel,muellsack,zip beutel,zipbeutel,tiefkuehltasche,einkaufstasche,papiertasche,mehrwegtasche,permanenttragetasche,tuete,mehrweg deckel,eiskratzer,strumpfhose,socken,geschenkpapier,gutscheinkarte,zeitung,zeitschrift,bild zeitung,allzwecktuecher,allzwecktuch,schwammtuch,schwaemme,topfreiniger,cremeseife,fluessigseife,seife,kondome,durex,pflaster,wattestaebchen`);

// ---------- 3. Sonderfälle auf dem ausgeschriebenen Bon-Text: [Muster, Zutat, nicht wenn …] – laufen vor den allgemeinen Regeln ----------
const BONR=[
  [/\b(tiefkuehltasche|kompostbeutel|zip beutel|mehrweg deckel|allzwecktuecher|cremeseife|springform|backform)\b/,'nonfood'],
  [/^pita\b|pita ?brot/,'brot'],[/^(ham)?burger ?(sauce|sosse)/,'ketchup'],[/knusper? ?dschungel|knusp dschungel/,'chips'],[/pfeffer ?koerner/,'gewuerz'],[/braten ?fond|^(kalbs|gemuese|gefluegel|wild|fisch|rinder) ?fond/,'bruehe'],
  // Netto: „SG Schlefi Broccoli“ = Schlemmerfilet, „SB HM H-BFil.gebr.“ = gebratene Hähnchenbrust in Scheiben, „Cl. LigeriffeltPaprika“ = Riffelchips
  [/raeucher ?schinke\w*/,'speck',/pizza|vegan|baguette/],[/^altenburger\b/,'camembert',/likoer|schnaps|senf/],
  [/schlemmer ?filet/,'tkfertig'],[/geriffelt|riffelchips/,'chips'],[/haehnchen ?brust ?(filet)? ?(gebraten|geraeuchert|gegart)|gebratene?s? haehnchenbrust/,'aufschnitt',/roh/],
  [/haehnchen.*mini ?schnitz|mini ?schnitz\w* haehnchen/,'haehnchenteile'],[/\bpinsa\b/,'pizza'],[/^(ostmann|fuchs|ubena|kotanyi) /,'gewuerz'],[/pulver (universal|color|sensitiv)|(universal|color|voll|fein) ?waschpulver|^priva\b/,'nonfood'],
  [/\bleberwurst\b/,'leberwurst',/vegan|veggie/],[/^(bistro |steinofen )?baguette\b/,'baguette'],[/^(schweine|schwarzwaelder) ?schinken/,'speck'],[/(spaghetti|nudel|reis|fertig|pfannen|kartoffel)gericht/,'fertiggericht'],
  [/\b(lungo|ristretto|espresso|kaffee|cafe|crema)\b.*\b(kaps\w*|pads?|boh\w*)\b|^crema g/,'kaffee'],[/salsiccia|merguez|cevapcici|chipolata|krainer/,'wuerstchen',/vegan|veggie/],
  [/^(fa|samt|fruchtaufstrich) (r |rote )?(erdbeer|himbeer|aprikose|kirsch|sauerkirsch|brombeer|johannis|heidelbeer|pfirsich|waldfr|fruecht)/,'marmelade'],
  [/(haehnchen|puten?|gefluegel).*cord\w* ?bleu/,'haehnchenteile'],[/cord\w* ?bleu/,'tkfertig',/vegan|veggie/],
  [/sonnenblumen(oel)? ?kerne/,'trockenobst',/brot|broetchen/],[/paprika ?(pulver|edels\w*|rosenscharf|geraeuchert)/,'gewuerz',/chips|salami|wurst|kaese/],
  [/blumen ?brokkoli|blumen ?broccoli/,'blumenkohl'],
  [/thunfisch i(n)? (saft|oel|eigenem|olivenoel|sonnenblumenoel|lake)|thunfisch (saft|oel)$/,'thunfisch'],
  [/kartoffel\w* (vorwiegend|v|festkochend|mehlig|fk|vfk|frischkaese)\b/,'kartoffel',/salat|pueree|kloess|knoedel/],
  [/^(tomaten?|rispentomaten?) (fleisch|rispe\w*|cherry\w*|strauch|roma|mini\w*|bio)\b|fleischtomate/,'tomate'],
  [/geschaelte tomaten|schaeltomaten|(gehackte|stueckige|passierte) tomaten|tomatenmark|tomaten mark|passata|polpa/,'passiert'],
  [/kartoffeln? ?puffer/,'pommes'],[/(vanillin|vanille|puder|gelier) ?zucker/,'zucker'],
  [/(spinat|iglo) ?rahm|rahm ?spinat|\brahm spin\w*/,'spinat'],[/^gefluegel (mortadella|bierschinken|lyoner|fleischwurst|salami|aufschnitt|wurst)|bierschinken|mortadella|lyoner/,'aufschnitt',/vegan|veggie/],
  [/pute\w* ?(brust )?aufschnitt/,'aufschnitt'],[/^puten? ?(innenfilet|schnitzel|filet|steak|gulasch|geschnetzeltes|brust|keule|oberkeule)/,'pute',/aufschnitt|vegan/],
  [/wiener (wuerst|schinkenw|gefl)/,'wuerstchen'],[/schwarzwaelder schinken|rohschinken|serrano|prosciutto|parma ?schinken|katenschinken|nussschinken|lachsschinken/,'speck',/pizza|vegan/],
  [/koerniger? frischkaese|huettenkaese|cottage cheese/,'harzer'],[/kerrygold (cheddar|kaese|scheiben)/,'gouda'],[/(reibe|gratin|pizza|streu)kaese/,'gouda'],[/ziegen? ?(rolle|weichkaese)/,'camembert'],
  [/mirac\w* ?whip/,'mayo'],[/fix (bolognese|lasagne|chili|gulasch|spaghetti|fuer|geschnetz\w*|sauerbraten|carbonara)|^(maggi|knorr) fix/,'gewuerz'],
  [/ramen|instant nudel|instant nu\b/,'fertiggericht'],[/(brokkoli|broccoli|spargel|tomaten|kuerbis|kartoffel|champignon\w*|erbsen|linsen|huehner|gemuese|zwiebel|gulasch|nudel|buchstaben)\W*(creme ?)?(suppe|eintopf|supp)\b|^(brokkoli|broccoli|spargel|champignon|kuerbis) ?creme$/,'fertiggericht',/gewuerz|gruen/],
  [/dampfgemuese|buttergemuese|kaisergemuese|pfannengemuese|rahmgemuese|wokgemuese|suppengemuese tk/,'tkgemuese'],[/^(fettuc\w*|tagliatelle|penne|spaghetti) (lachs|bolognese|carbonara)/,'fertiggericht'],[/^(bio )?zwiebeln? gemuese|gemuesezwiebel/,'zwiebel'],
  [/^tortillas? (salt\w*|chips?|nacho|chili|cheese|natur)/,'chips'],[/salzige? stangen/,'chips'],[/milch ?snack|milchschnitte/,'kekse'],[/corny|muesli ?riegel/,'kekse'],
  [/nuss ?nougat ?cr/,'nussnougat'],[/milka|ritter sport|lindt/,'schokolade',/keks|cookie(?!.*tafel)|eis\b|kuchen|drink|pudding|tender|choco ?wafer|creme|aufstrich|muesli|croissant|joghurt/],
  [/seelachs|lachspastete|mousse lachs|lachs ?mousse|lachsforelle/,'fisch',/staebchen/],[/espresso|kaffee ?bohnen|roestkaffee/,'kaffee',/eis\b|pudding|joghurt|drink|macchiato|likoer/],
  [/(vegan\w*|veggie|vegetarisch\w*) (hack|schink\w*|salami|wurst|schnitzel|burger|nuggets|filet|gyros|aufschnitt|wuerst\w*|bratwurst|leberwurst|streich\w*)/,'fleischersatz'],
  [/(dinkel|hafer|roggen|weizen)(korn)? ?flock/,'haferflocken'],[/koelln (bio )?(hafer|kernige|zarte|bluetenzart|schmelz)/,'haferflocken',/muesli/],
  [/bananen? mark?|bananen? mariniert/,'banane'],[/bio cranberry (kirsche|kir)/,'muesli'],[/mineral ?wasser|\bmineral still|tafelwasser|^near water/,'wasser'],
  [/buttermilch/,'joghurt',/broetchen|brot/],[/speise ?quark|mager ?quark|high protein quark\w*/,'quark'],[/schmelz ?flocken/,'haferflocken'],[/creme fraiche|saure sahne|sauerrahm|\bschmand/,'schmand',/chips|butter/],
  [/schlag ?sahne|h sahne|kochsahne|kochcreme/,'sahne'],[/energy ?drink|\benergy\b|\bmonster\b/,'limo',/riegel|balls/],[/malz ?(bier|trunk)|karamalz/,'limo'],[/monster munch/,'chips']];

// ---------- 4. Abgeschnittene Wörter ergänzen ----------
// Kassen kürzen auf 12–20 Zeichen, das letzte Wort bricht oft ab. Ergänzt wird nur, wenn fast alle Wörter mit diesem Anfang zur selben Zutat gehören.
let bonWL=null,bonAl=null;
function bonFill(t){
  if(typeof BONW==='undefined'||t.length<3)return null;
  if(!bonAl){bonAl=new Set();if(typeof K!=='undefined')for(const k of Object.values(K))for(const a of k.al)bonAl.add(a)}
  if(bonAl.has(t)||/^(fass|fein|mild|gold|rose|rund|kurz|lang|hell|leicht|klein|gross|stark|pur|neu|box|mix|set|topf|netz|bund|kiste|herz|mini|maxi)$/.test(t))return null;                                               // schon ein bekanntes ganzes Wort
  if(!bonWL){bonWL=[];for(const l of BONW.split('\n')){const i=l.indexOf(':'),id=l.slice(0,i);for(const x of l.slice(i+1).split(' ')){const m=x.match(/^([a-z]+)(\d+)$/);if(m)bonWL.push([m[1],+m[2],id])}}bonWL.sort((a,b)=>a[0]<b[0]?-1:1)}
  const look=(q,min)=>{let lo=0,hi=bonWL.length;while(lo<hi){const m=(lo+hi)>>1;if(bonWL[m][0]<q)lo=m+1;else hi=m}
    const S={},B={};let n=0;for(let k=lo;k<bonWL.length&&bonWL[k][0].startsWith(q);k++){const[w,c,id]=bonWL[k];if(w===q)return'';n+=c;S[id]=(S[id]||0)+c;if(!B[id]||c>B[id][1])B[id]=[w,c]}
    if(n<min)return null;const top=Object.keys(S).sort((a,b)=>S[b]-S[a])[0];return S[top]/n>=(q.length>=5?.6:.75)?B[top][0]:null};
  const a=look(t,t.length<5?15:5);if(a!=null)return a||null;                              // '' = steht so schon in der Liste, ist also ein ganzes Wort
  for(let i=3;i<=t.length-4;i++){const b=look(t.slice(i),20);if(b)return t.slice(0,i)+' '+b}   // zusammengesetzt: „RUEBENZUCK“ -> rueben zucker
  return null}

// Expander: „Hä.Brustfilet“ -> „haehnchen Brustfilet“, „PU-INNENFILET“ -> „puten INNENFILET“. Unbekanntes bleibt, wie es ist.
const bonN=s=>s.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z]/g,'');
// Mehrteilige Kürzel: erst als Ganzes auflösen, sonst gewinnt ein falsches Teilwort („Kart.sal.“ ist Kartoffelsalat, keine Salami)
const BONM=[['fri\\.k(?:ae|ä)','Frischkäse'],['sa\\.sahne','saure Sahne'],['h-mi','H-Milch'],['fettarm\\.mi','fettarme Milch'],['tk-gem','TK-Gemüse'],['kart\\.sal','Kartoffelsalat'],['weiz\\.hefe','Hefeweizen'],['kasseler lachs','Kasseler']]
  .map(([a,b])=>[new RegExp('(?<![a-zäöüß0-9])'+a+'(?![a-zäöüß0-9])\\.?','i'),b]);
function bonExpand(name,abbr){
  for(const[r,t]of BONM)name=String(name).replace(r,' '+t+' ');
  const lastW=String(name).trim().match(/[A-Za-zÄÖÜäöüß]+\.?$/),cutLen=String(name).trim().length;
  const s=String(name),up=!/[a-zäöüß]/.test(s)&&/[A-ZÄÖÜ]{3}/.test(s),own=(m,k)=>Object.prototype.hasOwnProperty.call(m,k)?m[k]:null;
  const find=(k,soft)=>own(BONA,k)||(soft?own(BOND,k)||(abbr&&own(abbr,k)):null);
  let hit=false;
  const r=s.replace(/^\s*S\.?\s?Budget\b/i,' ').replace(/\bG\s?&\s?G\b/gi,' ').replace(/\bS\.\s?Rahm/i,'Sauerrahm').replace(/\bO-?Saft\b/i,'Orangensaft').replace(/\bH-?BFil\b\.?/i,'Hähnchenbrustfilet ')
   .replace(/[A-Za-zÄÖÜäöüßéèê']+\.?/g,(t,i)=>{
    const dot=t.endsWith('.'),w=dot?t.slice(0,-1):t,prev=s[i-1];
    if(prev&&/\d/.test(prev)&&w.length<3)return t;                     // Einheiten: 500g, 1l
    let e=find(bonN(w),dot||(up&&w.length>1)||w==='HP'||w==='MM');
    if(e){hit=true;return ' '+e+' '}
    const cm=w.split(/(?<=[a-zäöüß])(?=[A-ZÄÖÜ])/);                      // „HighProt.“ -> High + Prot.
    if(cm.length>1){const l=cm.map((p,j)=>find(bonN(p),dot&&j===cm.length-1));if(l.some(Boolean)){hit=true;return ' '+cm.map((p,j)=>l[j]||p).join(' ')+' '}}
    // letztes Wort auf einem Großbuchstaben-Bon ab 14 Zeichen Länge gilt als möglicherweise abgeschnitten
    if((dot&&w.length>=3)||(up&&cutLen>=14&&lastW&&i>=s.lastIndexOf(lastW[0])&&w.length>=3)){const f=bonFill(bonN(w));if(f){hit=true;return ' '+f+' '}}
    return t});
  const out=r.replace(/\s+/g,' ').trim();
  return out&&(hit||out!==s.trim())?out:s}
// Marke im Text finden; abgekürzte Marken mit Punkt („Leerd.“, „Philad.“) über den eindeutigen Wortanfang
let bonBI=null;
function bonBrand(name){
  if(!bonBI){bonBI={first:{},all:new Map()};for(const b in BONB){const k=b.normalize('NFD').replace(/[^a-z0-9 ]/g,'');bonBI.all.set(k,BONB[b]);const f=k.split(' ')[0];(bonBI.first[f]=bonBI.first[f]||[]).push(k)}}
  const raw=String(name).replace(/(?<=[a-zäöüß])(?=[A-ZÄÖÜ])/g,'').split(/(?<=\.)|[\s\-/,&]+/).filter(Boolean).map(t=>({t:t.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').normalize('NFD').replace(/[^a-z0-9]/g,''),d:/\.$/.test(t)})).filter(x=>x.t);
  for(let i=0;i<raw.length;i++)for(let n=Math.min(3,raw.length-i);n>0;n--){const id=bonBI.all.get(raw.slice(i,i+n).map(x=>x.t).join(' '));if(id)return{id,i,n}}
  for(let i=0;i<raw.length;i++)if(raw[i].d&&raw[i].t.length>=4&&!BONA[raw[i].t]&&!BOND[raw[i].t]){const ids=new Set();for(const f in bonBI.first)if(f.startsWith(raw[i].t)&&f!==raw[i].t)for(const k of bonBI.first[f])ids.add(bonBI.all.get(k));if(ids.size===1)return{id:[...ids][0],i,n:1}}
  return null}
// Protein-Produkte: trinkfertig (Flasche/Becher) oder Pulver (Dose/Beutel)? null = gehört woandershin (Riegel, Pudding, Joghurt, Brot …)
function bonProtein(nk,size){
  if(/\b(yfood|y food|huel|sportness shake|barebells milk ?shake|barebells shake|muellermilch protein|protein muellermilch)\b/.test(nk)&&!/pulver|riegel|\bbar\b/.test(nk))return size&&size.unit==='g'&&size.amt>=300?'proteinpulver':'proteindrink';
  const P=/protein|eiweiss|\bwhey|\bcasein|\bisolat/;if(!P.test(nk))return null;
  if(/pudding|mousse|dessert|riegel|\bbars?\b|joghurt|skyr|quark|brot|broetchen|toast|wrap|knaecke|muesli|granola|porridge|flocken|chips|flips|nudel|pasta|pizza|keks|cookie|waffel|kaese|schinken|wurst|aufschnitt|creme\b|eis\b|crisp|ball|suppe|milchreis|griess|pancake|pfannkuchen|mehl|snack|hafer|erdnuss|tofu|soja(?!.*(drink|shake))|sojadrink/.test(nk))return null;
  const flues=size&&(size.unit==='ml'||size.unit==='l'),schwer=size&&(size.unit==='kg'||(size.unit==='g'&&size.amt>=200));
  if(/pulver|\bwhey|\bcasein|\bisolat/.test(nk))return flues?'proteindrink':'proteinpulver';
  if(schwer)return'proteinpulver';
  if(/drink|shake|trunk|milch|\bmilk|kakao|iced|latte|coffee|kaffee|water|clear/.test(nk)||flues)return'proteindrink';
  if(/\b(esn|weider|myprotein|foodspring|body attack|multipower|more nutrition|optimum|powerstar|gymqueen)\b/.test(nk))return'proteinpulver';
  if(/protein/.test(nk)&&/schoko|vanill|erdbeer|banane|himbeer|karamell|caramel|cookie|\bmueller|ehrmann|milbona|milsani|high protein$/.test(nk))return'proteindrink';
  return null}
