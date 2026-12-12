document.addEventListener('DOMContentLoaded', () => {
  const introduction = {
    pl: "Zacznij nowy pasjans. Przenieś wszystkie karty na osiem środkowych stosów, od asa do króla w tym samym kolorze. Wybierz kartę na końcu rzędu, a potem miejsce docelowe. Gdy brakuje ruchów, odsłoń kartę z zakrytego stosu.",
    en: "Start a new solitaire. Build the eight centre piles from ace to king in suit. Select a card at the end of a row, then its destination. Turn up a stock card when you run out of moves.",
    de: "Beginne eine neue Patience. Baue die acht mittleren Stapel in derselben Farbe vom Ass bis zum König auf. Wähle eine Karte am Reihenende und dann ihr Ziel. Decke eine Vorratskarte auf, wenn dir die Züge ausgehen.",
    es: "Empieza un solitario. Completa las ocho pilas centrales del as al rey, por palo. Selecciona una carta al final de una fila y luego el destino. Descubre una carta del mazo si te quedas sin jugadas.",
    fr: "Commencez une partie. Complétez les huit piles centrales de l’as au roi, par couleur. Sélectionnez une carte en bout de rangée, puis sa destination. Retournez une carte de la pioche si vous êtes bloqué.",
    it: "Inizia un solitario. Completa le otto pile centrali dall’asso al re, per seme. Seleziona una carta in fondo a una fila, poi la destinazione. Scopri una carta del mazzo quando non puoi più muovere.",
    uk: "Почніть новий пасьянс. Зберіть вісім центральних стопок від туза до короля в одній масті. Виберіть карту в кінці ряду, а потім місце призначення. Якщо ходів немає, відкрийте карту з колоди.",
    ar: "ابدأ لعبة سوليتير جديدة. أكمل الأكوام الثمانية في الوسط من الآس إلى الملك لكل نوع. اختر بطاقة من آخر الصف ثم مكان وضعها. اكشف بطاقة من الرزمة إن نفدت النقلات.",
    hi: "नया सॉलिटेयर शुरू करें। बीच के आठ ढेरों में एक ही सूट के पत्ते इक्के से बादशाह तक रखें। पंक्ति के सिरे से पत्ता चुनें, फिर उसकी जगह चुनें। चाल न बचे तो बंद ढेर से पत्ता पलटें।",
    "zh-Hans": "开始一局接龙。把牌按花色从 A 到 K 放到中央八个牌堆。先选行末的牌，再选目标位置。无牌可移时，从牌库翻一张牌。",
  };

  window.GamesChestWelcome.mount({
    game: "eight-aces",
    destination: document.querySelector("dialog.shared-settings .settings-body"),
    getContent: language => introduction[language] ?? introduction.en,
  });
});
