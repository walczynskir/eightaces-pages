(function () {
  'use strict';

  const copy = {
    pl: [
      'Ikona aplikacji, logo nagłówka i favicony',
      'Silnik pasjansa i własne elementy interfejsu należą do projektu. Gra używa fontów systemowych i nie dołącza plików fontów.',
      'Ilustracje motywów',
      'Ilustracje powstały dla Ośmiu Asów w OpenAI ImageGen. Games Chest udostępnia je także w innych grach.'
    ],
    en: [
      'App icon, header logo and favicons',
      'The solitaire engine and the game-specific interface are part of this project. The game uses system fonts and bundles no font files.',
      'Theme illustrations',
      'The illustrations were created for Eight Aces with OpenAI ImageGen. Games Chest also uses them in other games.'
    ],
    es: [
      'Icono de la aplicación, logotipo de la cabecera e iconos del sitio',
      'El motor de solitario y los elementos propios de la interfaz forman parte del proyecto. El juego usa fuentes del sistema y no incluye archivos de fuentes.',
      'Ilustraciones de los temas',
      'Las ilustraciones se crearon para Ocho Ases con OpenAI ImageGen. Games Chest también las utiliza en otros juegos.'
    ],
    de: [
      'App-Symbol, Logo im Kopfbereich und Favicons',
      'Die Solitaire-Engine und die spielspezifische Oberfläche gehören zum Projekt. Das Spiel verwendet Systemschriften und enthält keine Schriftdateien.',
      'Illustrationen der Designs',
      'Die Illustrationen wurden für Acht Asse mit OpenAI ImageGen erstellt. Games Chest verwendet sie auch in anderen Spielen.'
    ],
    'zh-Hans': [
      '应用图标、页首标志和网站图标',
      '接龙引擎和游戏专用界面属于本项目。游戏使用系统字体，不附带字体文件。',
      '主题插图',
      '这些插图使用 OpenAI ImageGen 为《八张王牌》制作。Games Chest 的其他游戏也使用这些插图。'
    ],
    hi: [
      'ऐप आइकन, शीर्षक का लोगो और फ़ेविकॉन',
      'सॉलिटेयर इंजन और खेल के इंटरफ़ेस के अपने हिस्से इस परियोजना का भाग हैं। खेल सिस्टम फ़ॉन्ट का उपयोग करता है और इसमें फ़ॉन्ट फ़ाइलें शामिल नहीं हैं।',
      'थीम के चित्र',
      'ये चित्र आठ इक्के के लिए OpenAI ImageGen से बनाए गए हैं। Games Chest इन्हें अन्य खेलों में भी इस्तेमाल करता है।'
    ],
    fr: [
      'Icône de l’application, logo d’en-tête et favicônes',
      'Le moteur du solitaire et les éléments propres à son interface font partie du projet. Le jeu utilise les polices système et ne fournit aucun fichier de police.',
      'Illustrations des thèmes',
      'Les illustrations ont été créées pour Huit As avec OpenAI ImageGen. Games Chest les utilise aussi dans d’autres jeux.'
    ],
    ar: [
      'أيقونة التطبيق وشعار الترويسة وأيقونات الموقع',
      'محرك السوليتير وعناصر الواجهة الخاصة باللعبة جزء من المشروع. تستخدم اللعبة خطوط النظام ولا تتضمن ملفات خطوط.',
      'رسوم السمات',
      'أُنشئت هذه الرسوم للعبة الآسات الثمانية باستخدام OpenAI ImageGen. وتستخدمها Games Chest أيضًا في ألعاب أخرى.'
    ],
    it: [
      'Icona dell’app, logo dell’intestazione e favicon',
      'Il motore del solitario e gli elementi specifici dell’interfaccia fanno parte del progetto. Il gioco usa i caratteri di sistema e non include file di font.',
      'Illustrazioni dei temi',
      'Le illustrazioni sono state create per Otto Assi con OpenAI ImageGen. Games Chest le usa anche in altri giochi.'
    ],
    uk: [
      'Іконка застосунку, логотип шапки й іконки сайту',
      'Рушій пасьянсу та власні елементи інтерфейсу належать до проєкту. Гра використовує системні шрифти й не додає файлів шрифтів.',
      'Ілюстрації тем',
      'Ілюстрації створено для «Восьми тузів» за допомогою OpenAI ImageGen. Games Chest використовує їх також в інших іграх.'
    ]
  };
  const language = document.documentElement.lang;
  const content = document.querySelector('[data-gc-credits-content]');
  const fields = ['artwork', 'own', 'illustrations', 'source'];
  const translations = copy[language] ?? copy.en;

  for (const [index, field] of fields.entries()) {
    content.querySelector('[data-text="' + field + '"]').textContent = translations[index];
  }
  const license = content.querySelector('[data-text="licenseNote"]');
  license.textContent = DominoI18n.text(license.textContent, language);

  const catalogue = GamesChestThemeGallery.catalogue;
  for (const label of content.querySelectorAll('[data-credits-theme]')) {
    label.textContent = catalogue.name(label.dataset.creditsTheme, language);
  }
})();
