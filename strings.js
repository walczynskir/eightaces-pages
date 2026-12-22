const foundationLabels = {
  pl: 'Na stosach', en: 'Foundations', es: 'En las bases', de: 'Zielstapel',
  'zh-Hans': '已收集', hi: 'लक्ष्य पर', fr: 'Fondations', ar: 'على الأكوام', it: 'Basi', uk: 'У стосах'
};

const solitaireStrings = {
  pl: ['Cofnij','Dobierz','Odrzuć','Talia','Odkryta karta','Odrzucone','Rząd','Stos docelowy','Puste','Wygrywasz!','Wybierz kartę, a potem miejsce, na które chcesz ją położyć.','Ten sam kolor i ponowne użycie odrzuconych ustawiasz od nowej partii.','W rzędach tylko ten sam kolor','Ponowne użycie kart odrzuconych','Ułóż osiem stosów od asa do króla w jednym kolorze. Przenoś po jednej dostępnej karcie. W rzędach układaj malejąco. Dobieraj po jednej karcie, a z odrzuconych korzystaj od góry. Wierzch stosu docelowego możesz przenieść do rzędu.'],
  en: ['Undo','Draw','Discard','Stock','Drawn card','Waste','Row','Foundation','Empty','You win!','Select a card, then select its destination.','Same-suit building and recycling apply to the next game.','Same suit in rows','Recycle the waste','Build eight foundations from ace to king in suit. Move one available card at a time. Build rows downward. Draw one card at a time and play from the top of the waste. You may move a foundation’s top card back to a row.'],
  es: ['Deshacer','Robar','Descartar','Mazo','Carta robada','Descarte','Fila','Base','Vacío','¡Has ganado!','Elige una carta y luego su destino.','El mismo palo y la reutilización se aplican en la próxima partida.','Mismo palo en las filas','Reutilizar el descarte','Completa ocho bases del as al rey del mismo palo. Mueve una carta cada vez. Ordena las filas en orden descendente. Roba de una en una y usa la carta superior del descarte. Puedes devolver la carta superior de una base a una fila.'],
  de: ['Rückgängig','Ziehen','Ablegen','Talon','Gezogene Karte','Ablage','Reihe','Zielstapel','Leer','Gewonnen!','Wähle eine Karte und dann ihr Ziel.','Gleiche Kartenfarbe und Wiederverwendung gelten ab dem nächsten Spiel.','Gleiche Kartenfarbe in Reihen','Ablage erneut verwenden','Baue acht Zielstapel vom Ass bis zum König in gleicher Kartenfarbe. Bewege jeweils eine Karte. Baue Reihen absteigend. Ziehe einzeln und spiele die oberste Karte der Ablage. Die oberste Karte eines Zielstapels darf zurück in eine Reihe.'],
  'zh-Hans': ['撤销','抽牌','弃牌','牌库','抽出的牌','弃牌堆','牌列','目标牌堆','空','你赢了！','先选一张牌，再选择放置位置。','同花色和循环弃牌设置从下一局起生效。','牌列须同花色','循环使用弃牌','将八个目标牌堆按同一花色从 A 排到 K。每次移动一张可用牌。牌列按点数递减排列。每次抽一张牌，可使用弃牌堆顶牌。目标堆顶牌也可移回牌列。'],
  hi: ['पूर्ववत करें','पत्ता खींचें','पत्ता छोड़ें','गड्डी','खींचा हुआ पत्ता','छोड़े हुए पत्ते','पंक्ति','लक्ष्य ढेर','खाली','आप जीत गए!','पहले पत्ता चुनें, फिर उसकी जगह चुनें।','एक ही सूट और पत्तों का फिर उपयोग अगले खेल से लागू होता है।','पंक्तियों में एक ही सूट','छोड़े हुए पत्तों का फिर उपयोग करें','इक्के से बादशाह तक एक ही सूट के आठ ढेर बनाएँ। एक बार में एक पत्ता चलें। पंक्तियों में घटते क्रम में रखें। एक बार में एक पत्ता खींचें और छोड़े हुए ढेर से सबसे ऊपर वाला पत्ता खेलें। लक्ष्य ढेर का ऊपरी पत्ता पंक्ति में वापस रख सकते हैं।'],
  fr: ['Annuler','Piocher','Défausser','Pioche','Carte piochée','Défausse','Rangée','Fondation','Vide','Vous avez gagné !','Choisissez une carte, puis sa destination.','La même enseigne et le recyclage s’appliquent à la prochaine partie.','Même enseigne dans les rangées','Recycler la défausse','Construisez huit fondations de l’as au roi de même enseigne. Déplacez une carte à la fois. Construisez les rangées en ordre décroissant. Piochez une carte à la fois et jouez le dessus de la défausse. Le dessus d’une fondation peut retourner dans une rangée.'],
  ar: ['تراجع','اسحب','استبعد','الرزمة','البطاقة المسحوبة','المستبعدة','صف','كومة الهدف','فارغ','لقد فزت!','اختر بطاقة ثم اختر مكانها.','يُطبّق خيار النوع نفسه وإعادة الاستخدام من اللعبة التالية.','نفس النوع في الصفوف','إعادة استخدام البطاقات المستبعدة','كوّن ثماني كومات من الآس إلى الملك من النوع نفسه. انقل بطاقة متاحة واحدة في كل مرة. رتب الصفوف تنازليًا. اسحب بطاقة واحدة واستخدم أعلى كومة المستبعدة. يمكنك إعادة أعلى بطاقة من كومة الهدف إلى صف.'],
  it: ['Annulla','Pesca','Scarta','Mazzo','Carta pescata','Scarti','Fila','Base','Vuoto','Hai vinto!','Scegli una carta e poi la sua destinazione.','Lo stesso seme e il riuso valgono dalla prossima partita.','Stesso seme nelle file','Riutilizza gli scarti','Costruisci otto basi dall’asso al re dello stesso seme. Sposta una carta alla volta. Costruisci le file in ordine decrescente. Pesca una carta alla volta e usa la cima degli scarti. Puoi riportare la cima di una base in una fila.'],
  uk: ['Скасувати','Взяти','Скинути','Колода','Взята карта','Скинуті карти','Ряд','Цільова стопка','Порожньо','Ви перемогли!','Виберіть карту, а потім місце для неї.','Одна масть і повторне використання діють з наступної гри.','Одна масть у рядах','Повторно використати скинуті карти','Зберіть вісім стопок від туза до короля однієї масті. Переміщуйте по одній доступній карті. Складайте ряди за спаданням. Беріть по одній карті та грайте верхню скинуту карту. Верхню карту цільової стопки можна повернути в ряд.']
};

const solitaireOptionNotes = {
  pl: ['Po włączeniu w rzędach możesz położyć kartę tylko na karcie o jedno oczko wyższej w tym samym kolorze, np. 7♥ na 8♥. Domyślnie pasuje dowolna ósemka.', 'Po wyczerpaniu talii możesz odwrócić stos odrzuconych i przejść przez niego ponownie, bez tasowania. Domyślnie talię przeglądasz tylko raz.'],
  en: ['When enabled, a row accepts a card one rank lower only if the suit matches, such as 7♥ on 8♥. By default, any suit works.', 'When the stock runs out, turn the waste over and go through it again without shuffling. By default, the stock is used only once.'],
  es: ['Si se activa, la carta debe ser un valor menor y del mismo palo, como 7♥ sobre 8♥. Por defecto se admite cualquier palo.', 'Al agotar el mazo puedes voltear el descarte y recorrerlo de nuevo sin barajar. Por defecto solo hay una pasada.'],
  de: ['Bei dieser Option muss die Karte einen Rang niedriger sein und dieselbe Kartenfarbe haben, etwa 7♥ auf 8♥. Standardmäßig ist jede Kartenfarbe erlaubt.', 'Ist der Talon leer, kannst du die Ablage umdrehen und ohne Mischen erneut durchgehen. Standardmäßig gibt es nur einen Durchgang.'],
  'zh-Hans': ['开启后，牌列只能接同花色且小一点的牌，例如 7♥ 放在 8♥ 上。默认不限花色。', '牌库用完后可翻转弃牌堆，不洗牌并重新抽取。默认只能抽一轮。'],
  hi: ['इसे चालू करने पर पंक्ति में केवल उसी सूट का एक अंक छोटा पत्ता रख सकते हैं, जैसे 8♥ पर 7♥। सामान्यतः कोई भी सूट चलता है।', 'गड्डी खाली होने पर छोड़े हुए पत्तों को पलटकर बिना फेंटे फिर खेल सकते हैं। सामान्यतः गड्डी एक बार चलती है।'],
  fr: ['Si cette option est activée, la carte doit être du rang inférieur et de la même enseigne, par exemple 7♥ sur 8♥. Par défaut, toute enseigne convient.', 'Lorsque la pioche est vide, retournez la défausse et parcourez-la de nouveau sans la mélanger. Par défaut, un seul passage est permis.'],
  ar: ['عند التفعيل يجب أن تكون البطاقة أقل بدرجة واحدة ومن النوع نفسه، مثل وضع 7♥ فوق 8♥. افتراضيًا يقبل أي نوع.', 'عند نفاد الرزمة يمكنك قلب كومة المستبعدة والمرور عليها مجددًا دون خلط. افتراضيًا يسمح بمرور واحد.'],
  it: ['Se attiva, la carta deve avere un valore inferiore di uno e lo stesso seme, come 7♥ su 8♥. Di norma va bene qualsiasi seme.', 'Esaurito il mazzo, puoi girare gli scarti e ripassare senza mescolarli. Di norma è consentito un solo passaggio.'],
  uk: ['Якщо ввімкнено, карта має бути на один ранг нижчою й тієї самої масті, наприклад 7♥ на 8♥. Типово підходить будь-яка масть.', 'Коли колода закінчиться, можна перевернути скинуті карти й пройти їх знову без тасування. Типово доступний один прохід.']
};

const solitaireDisplayOptions = {
  "pl": ["Pokaż liczbę kart", "Pokazuje, ile kart jest w zakrytej talii i na stosie odrzuconych. Działa od razu.", "Cofnij i Przywróć", "Od razu pokazuje lub ukrywa przyciski Cofnij i Przywróć w bieżącej partii. Bez odpowiedniej historii przyciski są nieaktywne. Nowy ruch usuwa możliwość przywrócenia.", "Przywróć"],
  "en": ["Show card counts", "Shows the number of cards in the stock and waste. Takes effect immediately.", "Undo and Redo", "Immediately shows or hides Undo and Redo for the current game. Buttons are disabled when the corresponding history is empty. Making a new move clears redo history.", "Redo"],
  "es": ["Mostrar el número de cartas", "Muestra cuántas cartas quedan en el mazo y el descarte. Se aplica de inmediato.", "Deshacer y Rehacer", "Muestra u oculta de inmediato Deshacer y Rehacer en la partida actual. Los botones se desactivan si no hay historial correspondiente. Una nueva jugada borra el historial para rehacer.", "Rehacer"],
  "de": ["Kartenzahl anzeigen", "Zeigt die Kartenzahl im Talon und in der Ablage. Gilt sofort.", "Rückgängig und Wiederholen", "Zeigt oder verbirgt die Tasten für die aktuelle Partie sofort. Ohne passenden Verlauf sind sie deaktiviert. Ein neuer Zug löscht den Wiederholungsverlauf.", "Wiederholen"],
  "zh-Hans": ["显示牌数", "显示牌库和弃牌堆的牌数。立即生效。", "撤销与重做", "立即显示或隐藏当前牌局的撤销和重做按钮。没有相应历史记录时，按钮不可用。执行新操作会清除重做记录。", "重做"],
  "hi": ["पत्तों की संख्या दिखाएँ", "गड्डी और छोड़े हुए ढेर में पत्तों की संख्या दिखाता है। तुरंत लागू होता है।", "पूर्ववत और फिर से करें", "मौजूदा खेल में पूर्ववत और फिर से करें बटन तुरंत दिखाता या छिपाता है। संबंधित इतिहास न होने पर बटन निष्क्रिय रहते हैं। नई चाल से फिर से करने का इतिहास मिट जाता है।", "फिर से करें"],
  "fr": ["Afficher le nombre de cartes", "Affiche le nombre de cartes dans la pioche et la défausse. Effet immédiat.", "Annuler et Rétablir", "Affiche ou masque immédiatement Annuler et Rétablir pour la partie en cours. Les boutons sont désactivés sans historique correspondant. Un nouveau coup efface l’historique de rétablissement.", "Rétablir"],
  "ar": ["إظهار عدد البطاقات", "يعرض عدد البطاقات في الرزمة وكومة المستبعدة. يسري فورًا.", "التراجع والإعادة", "يُظهر زري التراجع والإعادة أو يخفيهما فورًا في اللعبة الحالية. يتعطّل الزر إذا لم يوجد سجل مناسب. تؤدي الحركة الجديدة إلى مسح سجل الإعادة.", "إعادة"],
  "it": ["Mostra il numero di carte", "Mostra quante carte ci sono nel mazzo e negli scarti. Ha effetto immediato.", "Annulla e Ripristina", "Mostra o nasconde subito Annulla e Ripristina per la partita attuale. I pulsanti sono disattivati senza la cronologia corrispondente. Una nuova mossa cancella la cronologia di ripristino.", "Ripristina"],
  "uk": ["Показувати кількість карт", "Показує кількість карт у колоді й у стопці скинутих. Діє одразу.", "Скасувати й повторити", "Одразу показує або приховує кнопки скасування й повторення в поточній партії. Без відповідної історії кнопки неактивні. Новий хід очищає історію повторення.", "Повторити"]
};

const solitaireTableLabels = {
  pl: ['Pełny ekran', 'Wyjdź z pełnego ekranu', 'Kliknij początek sekwencji i rząd docelowy. Gra przeniesie sekwencję, jeśli można to zrobić pojedynczymi ruchami, korzystając z innych rzędów lub środkowych stosów.'],
  en: ['Full screen', 'Exit full screen', 'Select the start of a sequence and its destination row. The game moves it if legal single-card moves via other rows or foundations suffice.'],
  es: ['Pantalla completa', 'Salir de pantalla completa', 'Elige el inicio de una secuencia y su fila de destino. Se mueve si bastan movimientos individuales por otras filas o bases.'],
  de: ['Vollbild', 'Vollbild verlassen', 'Wähle den Anfang einer Folge und die Zielreihe. Die Folge wird verschoben, wenn Einzelzüge über andere Reihen oder Zielstapel ausreichen.'],
  'zh-Hans': ['全屏', '退出全屏', '选择序列的起点和目标牌列。如果能借助其他牌列或目标牌堆逐张移动，游戏就会移动整个序列。'],
  hi: ['पूर्ण स्क्रीन', 'पूर्ण स्क्रीन से बाहर', 'क्रम का पहला पत्ता और लक्ष्य पंक्ति चुनें। दूसरी पंक्तियों या लक्ष्य ढेरों के ज़रिए एक-एक पत्ता ले जाना संभव हो तो पूरा क्रम चलेगा।'],
  fr: ['Plein écran', 'Quitter le plein écran', 'Choisissez le début d’une suite et sa rangée cible. Elle est déplacée si des coups individuels via les autres rangées ou les fondations suffisent.'],
  ar: ['ملء الشاشة', 'الخروج من ملء الشاشة', 'اختر بداية التسلسل والصف المستهدف. ينتقل التسلسل إذا أمكن نقله بطاقة واحدة في كل مرة عبر صفوف أخرى أو كومات الهدف.'],
  it: ['Schermo intero', 'Esci da schermo intero', 'Scegli l’inizio di una sequenza e la fila di destinazione. La sequenza si sposta se bastano mosse singole tramite altre file o basi.'],
  uk: ['Повний екран', 'Вийти з повного екрана', 'Виберіть початок послідовності й цільовий ряд. Гра перемістить її, якщо це можна зробити по одній карті через інші ряди або цільові стопки.']
};

const solitaireKingOption = {
  pl: ['Tylko król w pustym rzędzie', 'Po wyłączeniu pusty rząd przyjmuje dowolną kartę poza asem.', 'Pusty rząd przyjmuje tylko króla.', 'Pusty rząd przyjmuje dowolną kartę.'],
  en: ['Only kings in empty rows', 'Turn off to allow any card except aces in empty rows.', 'Only kings can fill empty rows.', 'Any card can fill an empty row.'],
  es: ['Solo reyes en filas vacías', 'Desactiva para admitir cualquier carta excepto ases.', 'Solo un rey puede llenar una fila vacía.', 'Una fila vacía admite cualquier carta.'],
  de: ['Nur Könige in leeren Reihen', 'Deaktiviere die Option, um jede Karte außer Assen zu erlauben.', 'In leere Reihen dürfen nur Könige.', 'In leere Reihen passt jede Karte.'],
  'zh-Hans': ['空列仅限 K', '关闭后空列可放除 A 以外的任意牌。', '空列只能放 K。', '空列可放任意牌。'],
  hi: ['खाली पंक्तियों में सिर्फ़ बादशाह', 'बंद करने पर इक्के को छोड़कर कोई भी पत्ता रख सकते हैं।', 'खाली पंक्ति में सिर्फ़ बादशाह रख सकते हैं।', 'खाली पंक्ति में कोई भी पत्ता रख सकते हैं।'],
  fr: ['Rois seuls dans les rangées vides', 'Désactivez pour autoriser toute carte sauf les as.', 'Seul un roi peut remplir une rangée vide.', 'Une rangée vide accepte toute carte.'],
  ar: ['الملوك فقط في الصفوف الفارغة', 'أوقف الخيار للسماح بأي بطاقة عدا الآس.', 'لا يقبل الصف الفارغ إلا ملكًا.', 'يقبل الصف الفارغ أي بطاقة.'],
  it: ['Solo re nelle file vuote', 'Disattiva per consentire qualsiasi carta tranne gli assi.', 'Solo un re può riempire una fila vuota.', 'Una fila vuota accetta qualsiasi carta.'],
  uk: ['Лише король у порожньому ряду', 'Вимкніть, щоб дозволити будь-яку карту, крім тузів.', 'Порожній ряд приймає лише короля.', 'Порожній ряд приймає будь-яку карту.']
};

const solitaireWinRateStrings = {
  pl: ['Łączny odsetek wygranych', '{wins} z {total} partii z zapisanym wynikiem', 'Brak wyników do obliczenia odsetka.', 'Odsetek po każdej partii', 'Partia {game}', 'Pierwszy punkt {first}, ostatni {last}.'],
  en: ['Overall win rate', '{wins} of {total} games with recorded results', 'No results to calculate a win rate yet.', 'Win rate after each game', 'Game {game}', 'First point {first}, last point {last}.'],
  es: ['Porcentaje global de victorias', '{wins} de {total} partidas con resultado registrado', 'Aún no hay resultados para calcular el porcentaje.', 'Porcentaje de victorias tras cada partida', 'Partida {game}', 'Primer punto {first}, último punto {last}.'],
  de: ['Gesamtgewinnquote', '{wins} von {total} Partien mit erfasstem Ergebnis', 'Für die Berechnung liegen noch keine Ergebnisse vor.', 'Gewinnquote nach jeder Partie', 'Partie {game}', 'Erster Punkt {first}, letzter Punkt {last}.'],
  'zh-Hans': ['总胜率', '已记录结果的 {total} 局中获胜 {wins} 局', '暂无可用于计算胜率的结果。', '每局结束后的胜率', '第 {game} 局', '首个数据点 {first}，末个数据点 {last}。'],
  hi: ['कुल जीत का प्रतिशत', 'दर्ज नतीजों वाली {total} बाज़ियों में से {wins} जीतें', 'जीत का प्रतिशत निकालने के लिए अभी नतीजे उपलब्ध नहीं हैं।', 'हर बाज़ी के बाद जीत का प्रतिशत', 'बाज़ी {game}', 'पहला बिंदु {first}, आखिरी बिंदु {last}।'],
  fr: ['Taux de victoire global', '{wins} sur {total} parties avec un résultat enregistré', 'Aucun résultat pour calculer le taux de victoire.', 'Taux de victoire après chaque partie', 'Partie {game}', 'Premier point {first}, dernier point {last}.'],
  ar: ['نسبة الفوز الإجمالية', '{wins} من أصل {total} مباراة مسجّلة النتيجة', 'لا توجد نتائج لحساب نسبة الفوز بعد.', 'نسبة الفوز بعد كل مباراة', 'المباراة {game}', 'النقطة الأولى {first} والأخيرة {last}.'],
  it: ['Percentuale complessiva di vittorie', '{wins} su {total} partite con risultato registrato', 'Non ci sono ancora risultati per calcolare la percentuale.', 'Percentuale di vittorie dopo ogni partita', 'Partita {game}', 'Primo punto {first}, ultimo punto {last}.'],
  uk: ['Загальна частка перемог', '{wins} із {total} партій із записаним результатом', 'Поки що немає результатів для обчислення частки перемог.', 'Частка перемог після кожної партії', 'Партія {game}', 'Перша точка {first}, остання {last}.']
};
