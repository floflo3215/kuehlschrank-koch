// „Isst nicht“ im Profil: Gruppen, Ersatzregeln und Erkennungswörter. Reine Daten, die Logik steht in app.js (viewNo).
// Gruppe: n = Name, a = Suchwörter, ids = Zutaten, die wegfallen, w = Wörter in Rezeptname/Gewürzen,
// v = Zutaten, von denen es eine passende Sorte gibt (bleiben drin, mit Hinweis)
const NO_GRP={
 ei:{n:'Ei',a:['ei','eier','huehnerei'],ids:['eier','pfannkuchen','tortellini','maultaschen'],w:['eier','ei'],v:{mayo:'Mayo ohne Ei',nudeln:null}},
 kokos:{n:'Kokos',a:['kokos','kokosnuss','kokosmilch','kokosraspel'],ids:['kokosmilch'],w:['kokos']},
 fisch:{n:'Fisch & Meeresfrüchte',a:['fisch','lachs','thunfisch','meeresfruechte','garnelen'],ids:['fisch','sushi','lachs','thunfisch','garnelen','fischstaebchen'],w:['fisch','lachs','thunfisch','garnele','sardelle']},
 fleisch:{n:'Fleisch & Wurst',a:['fleisch','wurst'],ids:['haehnchen','hack','speck','kochschinken','wuerstchen','salami','aufschnitt','leberwurst','pute','schwein','rind','haehnchenteile','fleisch_sonst','maultaschen'],w:[]},
 schwein:{n:'Schweinefleisch',a:['schwein','schweinefleisch'],ids:['schwein','leberwurst'],w:['schwein'],v:{hack:'reines Rinderhack',kochschinken:'Putenschinken',speck:'Putenspeck',wuerstchen:'Geflügelwürstchen',salami:'Rinder- oder Geflügelsalami',aufschnitt:'Geflügelaufschnitt',maultaschen:'Maultaschen ohne Schwein'}},
 milch:{n:'Milchprodukte',a:['milch','milchprodukte','laktose','kaese','sahne','joghurt'],ids:['butter','gouda','mozzarella','feta','frischkaese','joghurt','quark','schmand','milch','sahne','pudding','parmesan','camembert','harzer','eis','pizza','fertigsauce','pfannkuchen','tortellini','blauschimmel','halloumi','ricotta'],w:['butter','parmesan','sahne','milch'],v:{pesto:'Pesto ohne Käse'}},
 nuesse:{n:'Nüsse',a:['nuesse','nuss','erdnuss','mandeln','walnuss','haselnuss'],ids:['trockenobst','erdnussbutter','nussnougat','marzipan'],w:['nuss','nuesse','erdnuss','mandel'],v:{pesto:'Pesto ohne Nüsse'}},
 huelsen:{n:'Hülsenfrüchte',a:['huelsenfruechte'],ids:['linsen','kidney','kichererbsen','bohnen','erbsen','dosengemuese','dips'],w:['linse','bohne','kichererbse','erbse']},
 soja:{n:'Soja',a:['soja','tofu'],ids:['tofu','sojasauce','fleischersatz','proteinpulver'],w:['sojasauce','tofu']},
 scharf:{n:'Scharfes',a:['scharf','scharfes','chili','peperoni'],ids:['chili'],w:['chili','jalape','cayenne']},
 alkohol:{n:'Alkohol',a:['alkohol','wein','bier'],ids:['wein','bier','spirituosen'],w:['weisswein','rotwein','bier','wein']}
};
const NO_QUICK=['ei','kokos','fisch','schwein','milch','nuesse'];
// Ersatz aus dem Katalog, der erste erlaubte zählt (auch Ernährungs-Filter und andere Abneigungen werden geprüft)
const NO_SWAP={kokosmilch:['sahne','pflanzendrink'],sahne:['frischkaese','pflanzendrink'],milch:['pflanzendrink'],butter:['margarine'],margarine:['butter'],pflanzendrink:['milch'],
 schmand:['joghurt','frischkaese'],joghurt:['quark','schmand'],quark:['joghurt'],frischkaese:['schmand','quark'],feta:['mozzarella'],mozzarella:['gouda','feta'],gouda:['mozzarella','parmesan'],parmesan:['gouda'],
 haehnchen:['pute'],haehnchenteile:['haehnchen'],pute:['haehnchen'],schwein:['pute','haehnchen'],rind:['pute'],speck:['kochschinken'],
 zucchini:['aubergine','paprika'],aubergine:['zucchini'],paprika:['zucchini','moehre'],brokkoli:['blumenkohl','bohnen'],blumenkohl:['brokkoli'],spinat:['brokkoli'],pilze:['zucchini'],lauch:['zwiebel','fruehlingszwiebel'],
 zwiebel:['lauch'],fruehlingszwiebel:['kraeuter'],kidney:['kichererbsen'],kichererbsen:['kidney'],mais:['bohnen','paprika'],bohnen:['brokkoli'],reis:['couscous'],couscous:['reis'],kartoffel:['suesskartoffel'],suesskartoffel:['kartoffel'],
 moehre:['paprika'],sellerie:['moehre'],gurke:['radieschen'],kohlrabi:['moehre'],salat:['spinat'],tomate:['paprika'],beeren:['apfel','banane'],apfel:['birne','banane'],birne:['apfel'],banane:['apfel'],orange:['apfel'],trauben:['apfel'],exoten:['orange','apfel'],mango:['orange','apfel'],ananas:['orange','apfel'],kirschen:['beeren'],erbsen:['mais','bohnen'],
 toast:['brot'],brot:['toast'],broetchen:['brot'],baguette:['brot']};
// Würzzutaten: werden einfach weggelassen. Text: was man stattdessen nimmt
const NO_OMIT={knoblauch:'',ingwer:'',kraeuter:'',chili:'',zitrone:'',oliven:'',senf:'',trockenobst:'',zwiebel:'',fruehlingszwiebel:'',honig:'Zucker',sojasauce:'Salz und etwas Brühe'};
// Steckt die Zutat im Rezeptnamen, ist sie die Hauptsache und wird nicht ersetzt (Ausnahmen in NO_FREE)
const NO_HERO={eier:/\b(ei|eier\w*|omelett|ruehrei|spiegelei|shakshuka|frittata|carbonara|kaiserschmarrn|french toast|bauernfruehstueck)\b/,reis:/\breis|risotto/,kohl:/weisskohl|krautsalat/,rind:/\brind/,hack:/hack|frikadell|burger/,
 kidney:/bohnen|kidney/,tomate:/tomate/,kochschinken:/schinken|hawaii/,gouda:/kaese/,trockenobst:/nuess|nuss/,zwiebel:/zwiebel/,mais:/\bmais/,fisch:/fisch|lachs/,beeren:/beeren/,orange:/orange/,kraeuter:/kraeuter/};
const NO_FREE=new Set(['kokosmilch','sahne','milch','butter','margarine','pflanzendrink','haehnchen','haehnchenteile','pute','schwein']);
