// Familiar Italian and Romanian items: generic estimates, not label-specific data.
// name|kcal|protein|carbs|fat|portion g|synonyms
const LOCAL_FOOD_ROWS = `
Cornetto alla crema|390|7|48|18|80|cornetto crema,brioche alla crema
Cornetto alla panna|415|6|48|22|90|cornetto panna,brioche alla panna
Cornetto al cioccolato|425|7|49|22|85|cornetto cioccolato,brioche al cioccolato
Cornetto integrale|370|8|48|16|75|brioche integrale
Cornetto alla marmellata|375|6|52|16|80|cornetto ai frutti di bosco,cornetto marmellata
Fagottino al cioccolato|420|7|49|22|85|saccottino,fagottino
Muffin al cioccolato|410|6|52|20|60|muffin
Pandoro|390|7|49|19|80|
Panettone|350|7|54|13|80|
Taralli|460|9|66|17|30|tarallo,taragli
Pufuleți|423|6|80|9|30|pufuleti
Kaiser rumeno (pancetta affumicata)|330|17|1|29|50|kaiser,kaizer,caiser
Plăcintă alla vaniglia|420|7|53|20|100|placinta,placinta alla vaniglia
Mici rumeni|260|17|2|20|60|mici,mititei
Sarmale|165|8|12|9|80|sarmale rumene
Mămăligă|80|2|17|0.5|180|mamaliga,polenta cotta
Ciorbă di verdure|45|2|7|1|300|ciorba
Arrosticini di pecora|280|20|0|22|20|arrosticini,arrosticino
Arrosticini di fegato|180|24|2|8|20|arrosticini di fegato,arrosticino di fegato
Pizza margherita|250|11|31|9|300|margherita
Pizza bianca con patate|260|7|40|8|200|pizza con patate,pizza patate
Pizza patate e salsiccia|290|11|34|12|300|pizza con patate e salsiccia
Pizza con prosciutto|260|13|31|9|300|pizza prosciutto
Pizza ai carciofi|245|10|31|8|300|pizza carciofi
Pizza al taglio|270|10|34|10|130|trancio di pizza,pizza a tranci
Kebab in panino|245|12|26|10|320|kebab,panino kebab
Piadina kebab|240|12|24|11|320|dürüm,durum
Piadina romagnola|320|8|52|9|100|piadina
Panino con prosciutto crudo|270|15|37|8|160|panino al prosciutto crudo
Panino con prosciutto cotto|245|13|35|6|160|panino al prosciutto cotto
Panino hamburger|270|13|28|12|220|hamburger con pane
Patatine fritte|310|4|41|14|120|patatine,patate fritte
Nuggets di pollo|270|14|17|16|22|nugget,nuggets,mcnuggets
McChicken (stima)|250|12|26|11|180|mcchicken
Sushi nigiri salmone|160|9|22|4|35|nigiri,nigiri salmone
Sushi nigiri tonno|145|10|22|2|35|nigiri tonno
Sushi maki salmone|150|8|25|3|25|maki,hosomaki salmone
Sushi uramaki salmone avocado|190|8|23|8|40|uramaki,uramaki salmone
Sushi assortito (stima)|170|8|25|4|35|sushi
Sashimi salmone|180|20|0|11|25|sashimi,sashimi salmone
Ramen con pollo|110|7|13|3|450|ramen
Pasta al pomodoro|135|5|24|2.5|300|pasta e sugo,pasta col sugo,pasta con sugo
Pasta al tonno|165|10|24|4|300|pasta col tonno,pasta con tonno
Pasta alla carbonara|195|9|23|7|300|carbonara
Pasta al pesto|200|6|25|9|300|pasta con pesto
Pasta al ragù|160|8|23|4|300|pasta al ragu
Lasagne al ragù|160|9|15|7|300|lasagne,lasagna
Risotto ai funghi|140|4|22|4|300|risotto funghi
Risotto al tartufo|160|4|26|5|300|
Riso nero cotto|130|3|27|1|180|riso venere,riso nero
Gnocchi di patate|150|4|32|0.6|200|gnocchi
Ravioli ricotta e spinaci|220|9|30|7|200|ravioli
Roast beef|170|28|0|6|150|
Lombata di suino|185|23|0|10|200|lombata di maiale,lombata suino
Hamburger di pollo e tacchino|160|19|3|8|100|hamburger pollo tacchino
Tagliata di pollo|165|31|0|4|200|tagliata pollo
Petto di pollo cotto|165|31|0|4|150|pollo cotto,pollo alla piastra
Prosciutto crudo|270|27|0.5|18|50|prosciutto di parma
Fesa di tacchino affettata|105|20|2|2|60|fesa di tacchino
Bresaola|150|32|0|2.5|50|
Mortadella|310|16|1|27|50|
Speck|300|29|1|20|50|
Parmigiano reggiano|400|33|0|30|20|parmigiano,grana,grana padano
Mozzarella vaccina|250|18|2|19|125|mozzarella
Mozzarella di bufala|280|16|1|23|125|bufala
Skyr naturale|63|11|4|0.2|150|skyr
Yogurt bianco|65|4|5|3|125|yogurt naturale
Corn flakes|370|7|83|1|40|cornflakes
Pane bianco|265|9|50|3|70|pane comune,pane
Pane di segale|250|8|48|3|70|pane segale
Pan carré|270|9|48|5|25|pancarre,pancarré
Arancia|47|0.9|12|0.1|150|arance,arancio
Mandarino|53|0.8|13|0.3|90|mandarini
Anguria|30|0.6|7.5|0.2|250|cocomero
Funghi trifolati|80|3|4|6|150|funghi
Piselli cotti|84|5.4|15|0.4|150|piselli
Tonno e fagioli|165|12|11|8|160|tonno con fagioli
Tonno sott olio sgocciolato|200|26|0|11|80|tonno sott olio,tonno in olio
Sugo al pomodoro|45|1.5|6|2|100|sugo,salsa di pomodoro
Pomodorini|20|1|4|0.2|100|
Rucola|25|2.6|3.7|0.7|50|
Caffè espresso|2|0.1|0.2|0|30|caffe,caffè
Cappuccino|48|3|4.5|2|180|
Tè senza zucchero|1|0|0|0|200|te,tè
Acqua|0|0|0|0|250|acqua naturale
Cioccolato fondente|550|6|46|37|25|cioccolato
Cioccolato al latte|535|7|59|30|25|
Gelato alla crema|210|4|25|11|100|gelato
Tiramisù|290|6|30|16|120|tiramisu
`.trim().split('\n').map((line,i)=>{const [name,kcal,p,c,f,portion,alias='']=line.split('|');return {id:'local_'+(i+1),name,kcal:+kcal,p:+p,c:+c,f:+f,portion:+portion,unit:'kg',price:8,state:'pronto',source:'Stima generica GROVIA',aliases:alias.split(',').filter(Boolean)}});
