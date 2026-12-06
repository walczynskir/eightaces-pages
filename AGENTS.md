# Osiem Asów

- W pomocy opisz wznowienie partii po ponownym otwarciu gry na tym samym urządzeniu. Mów o grze lub aplikacji, a nazwę przeglądarki podawaj wtedy, gdy instrukcja dotyczy jej funkcji, np. instalacji w Safari.

- W „Innych grach” pobieraj listę tytułów i ikony z `https://games-chest.com/games.json`. Pokazuj od razu ostatnią kompletną kopię lub zasoby dołączone do aplikacji. Dodanie tytułu publikuj w katalogu Games Chest. W poziomie daj menu więcej kolumn, aby siedem ikon mieściło się w dwóch rzędach.

- Przy pierwszym uruchomieniu w sesji pokaż krótkie wprowadzenie z polem „Nie wyświetlaj więcej”. Zapisuj wybór lokalnie i pozwól ponownie otworzyć wprowadzenie w Ustawieniach. Korzystaj ze wspólnego modułu i stylów `shared-welcome` z szablonu Games Chest.

- Galeria motywów korzysta z `shared-theme-gallery.js` i `shared-theme-gallery.css` z szablonu Games Chest. Gra przekazuje miniatury, katalog i warunki odblokowania. Komponent obsługuje podział na motywy zwykłe i nagrody, postęp, wybór i fokus.

- Przycisk aktywnego motywu otwiera pełną galerię. Galeria i miniatury układu kart korzystają z pakietu `@games-chest/ui`. Rozgrywka i podgląd używają tego samego renderera `solitaire-board` i arkuszy stołu. Podgląd przekazuje przykładowe rozdanie oraz używa wspólnego kadru dla wszystkich motywów. Polecenie `npm run check:ui` porównuje wygenerowane zasoby z przypiętą biblioteką.
