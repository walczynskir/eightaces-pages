# Osiem Asów

## Ikony gier · standard 3

- Rysuj na kwadracie SVG 96 × 96 z pełnym, nieprzezroczystym tłem do krawędzi. Znak ma być czytelny w 32 px także w skali szarości. Nie zmieniaj go z motywem gry. Zachowuj charakterystyczny element rozgrywki, kontrast i delikatną głębię.
- W pasjansach pokaż po lewej granatowo-złoty wzorzysty rewers spod odkrytej karty. Na awersie umieść rangę, kolor i motyw konkretnego pasjansa. W grach karcianych z przeciwnikiem pokazuj wyłącznie awersy w wachlarzu z czytelnymi indeksami. W grach planszowych i logicznych pokaż fragment planszy lub piony, w kościanych rozpoznawalny układ kości.
- Używaj tego samego PNG 192 × 192 w nagłówku (zwykle 40 px), katalogu (64 px) i „Innych grach” (32–64 px). Promień 19% nadaj w CSS, bez dodatkowego marginesu. Synchronizuj wersjonowane ikony i `games.json` z modułem `catalog` w Games Chest UI oraz sprawdzaj kopię offline. Podgląd Texas Hold’em pozostaje poza katalogiem.
- Przygotuj favicon SVG i PNG 16/32 px, dla iOS pełny PNG 180 × 180 jako `apple-touch-icon`. We wszystkich manifestach językowych i instalacyjnych podaj PNG 192 i 512 px z `purpose: any` oraz oddzielny PNG 512 px z `purpose: maskable`. W tym ostatnim zachowaj kluczowe szczegóły w środkowym kole o średnicy 80% boku. Nie zaokrąglaj plików instalacyjnych. Przy zmianie rysunku zmień adresy ikon, zachowaj adresy i tożsamość manifestów. Sprawdź maski i odczyt po aktualizacji bez sieci.

## Zasady projektu

- Od Games Chest UI 1.35.0 moduł `dialog-window` automatycznie pokazuje przycisk ↓ do przewijania, gdy poniżej pozostała treść. Przycisk mieści się w wolnym miejscu stopki lub przy tytule. Używaj wspólnego obszaru treści, a niezależnie przewijaną listę oznaczaj `data-gc-dialog-scroll`. Zachowaj widoczność akcji. Sprawdź znikanie strzałki na końcu, powrót po przewinięciu w górę, obrót, A+ i RTL.

- Od Games Chest UI 1.34.0 `bindGamePageFullscreen` włącza Screen Wake Lock w widoku gry na pełnym ekranie. `mountSettingsDialog` dodaje lokalną opcję „Nie wygaszaj ekranu podczas gry” na obsługiwanych urządzeniach. Pauzę i koniec pomiaru zgłasza `game-clock`. Sprawdź zmianę opcji, pauzę, wznowienie, powrót z tła i wyjście z pełnego ekranu. Nie ponawiaj automatycznie żądania odrzuconego przez system.

- [Games Chest UI 1.x](https://github.com/walczynskir/games-chest-ui/blob/v1.0.0/COMPATIBILITY.md) zachowuje udokumentowane interfejsy i sposób użycia komponentów. Wersję gry ustalaj niezależnie. Przypnij pełny SHA wydania UI w `package.json` i `package-lock.json`. Przy aktualizacji zachowaj profil, odtwórz zasoby z pakietu i uruchom `npm run check:ui` oraz testy gry i galerii. Sprawdź odczyt starszego zapisu i kopii, A+, RTL, obrót oraz tryb offline w PWA. Wspólne poprawki wprowadzaj w bibliotece. Wygenerowanych plików `vendor` nie edytuj ręcznie.

- W pomocy opisz wznowienie partii po ponownym otwarciu gry na tym samym urządzeniu. Mów o grze lub aplikacji, a nazwę przeglądarki podawaj wtedy, gdy instrukcja dotyczy jej funkcji, np. instalacji w Safari.

- W „Innych grach” pobieraj listę tytułów i ikony z `https://games-chest.com/games.json`. Pokazuj od razu ostatnią kompletną kopię lub zasoby dołączone do aplikacji. Dodanie tytułu publikuj w katalogu Games Chest. W poziomie daj menu więcej kolumn, aby siedem ikon mieściło się w dwóch rzędach.

- Przy pierwszym uruchomieniu w sesji pokaż krótkie wprowadzenie z polem „Nie wyświetlaj więcej”. Zapisuj wybór lokalnie i pozwól ponownie otworzyć wprowadzenie w Ustawieniach. Korzystaj ze wspólnego modułu i stylów `shared-welcome` z szablonu Games Chest.

- Galeria motywów korzysta z `shared-theme-gallery.js` i `shared-theme-gallery.css` z szablonu Games Chest. Gra przekazuje miniatury, katalog i warunki odblokowania. Komponent obsługuje podział na motywy zwykłe i nagrody, postęp, wybór i fokus.

- Przycisk aktywnego motywu otwiera pełną galerię. Galeria i miniatury układu kart korzystają z pakietu `@games-chest/ui`. Rozgrywka i podgląd używają tego samego renderera `solitaire-board` i arkuszy stołu. Podgląd przekazuje przykładowe rozdanie oraz używa wspólnego kadru dla wszystkich motywów. Polecenie `npm run check:ui` porównuje wygenerowane zasoby z przypiętą biblioteką.

## Wybór motywu i galeria

- Wspólny motyw strony włącz przez `data-gc-page-theme` na kontenerze `game-page`. Na `html` ustaw `data-gc-palette` z identyfikatorem palety oraz `data-scenic-reward` wyłącznie dla aktywnej ilustracji. Biblioteka ustala tło, kadrowanie i zachowanie w pełnym ekranie oraz w wysokim kontraście. Gra styluje stół i planszę.

- Palety motywów edytuj w `assets/base/shared-palettes.css` pakietu Games Chest UI. Rozgrywka i miniatury ustawiają `data-gc-palette` według katalogu. Style gry mapują wspólne zmienne na własne elementy planszy i stołu.

- W motywie Klasyczny kontrolki nagłówka, przyciski belki i pasek „Moje postępy” mają prostokątne narożniki (0 px). W Szałwii promień wspólnych kontrolek wynosi 8 px.

- Galeria motywów ma własne prostokątne kafelki, neutralną paletę i wariant wysokiego kontrastu. Kolory poszczególnych motywów pokazują miniatury plansz i stołów.

- Galeria motywów korzysta z `dialog-window` dla nagłówka, przewijania, powrotu fokusu i wspólnego × 44 × 44 px. Zachowuje neutralną paletę oraz osobny wariant wysokiego kontrastu.

- W nagłówku gry używaj przycisku `GamesChestThemeGallery.mountTrigger` z nazwą i próbką palety. Otwieraj galerię bezpośrednio i dopasuj wielkość tekstu do pola języka także z A+.

- Galeria motywów we wszystkich grach zawiera sekcję standardową. **Standardowe** to dziesięć motywów bez ilustracji dostępnych od razu: Klasyczny, Porcelana, Atrament i papier, Ukraina, Szałwia, Zorza, Forma, Energia, Mandarynka i Granat. Klasyczny jest pierwszy i domyślny. Pracownia pozostaje dostępna w osobnej sekcji, jeśli wcześniej była zapisana jako aktywny motyw. Jeśli gra używa ilustrowanych nagród, sekcja **Za osiągnięcia** zawiera sześć ilustrowanych motywów zawsze w tej kolejności: Ogród, Tropiki, Plaża, Pomarańczowy gaj, Miedź i patyna, Nocne niebo. Gra określa warunek każdej nagrody i chroni zapisane odblokowania. Sudoku wyłącza ilustrowane nagrody opcją `illustratedRewards: false` i zachowuje zapis ich odblokowań. Wysoki kontrast pozostaje osobną opcją dostępności.

- W pasjansach od Games Chest UI 1.33.0 używaj `GamesChestNewGameDialog.mountSolitaire`. „+” lub „Nowa gra” tasuje karty według ostatnich zatwierdzonych zasad. Przy przerwaniu partii pokazuje ostrzeżenie i potwierdzenie. Strzałka udostępnia opcje gry i akcje „Anuluj”, „Powtórz”, „Nowa gra”. „Powtórz” przywraca karty i reguły bieżącego rozdania, pomija zmiany w formularzu i nie zmienia domyślnych ustawień. Gra rozlicza wynik zgodnie z własnymi zasadami. Przy braku początkowego układu pomiń powtórkę przez `canReplay: false`. Sprawdź A+, RTL i obrót z otwartym ⓘ.

- Przycisk „Nowa gra” przenoś do modułu `new-game-button` biblioteki `@games-chest/ui`. Główna część z etykietą lub „+” jest szersza od opcjonalnej strzałki, na wzór Ośmiu Asów. Gra podłącza akcję główną i określa, jakie opcje otwiera strzałka. Obie części mają odrębne tłumaczone nazwy dostępne.
- Wspólny moduł `new-game-dialog` z `@games-chest/ui` odpowiada za układ okna „Nowa gra”, zamykanie i powrót fokusu. Opcje oraz skutki rozpoczęcia nowej partii należą do gry. Reguły układu aktualizuj w bibliotece. Nagłówek zajmuje całą szerokość okna. Jego tło i tekst używają pary kolorów głównego przycisku z aktywnego motywu. Przycisk × ma tę samą geometrię, ikonę i kolory aktywnego motywu co „Ustawienia”. Widoczne akcje w stopce mają jednakową szerokość wyznaczaną przez najdłuższą etykietę. „Anuluj” zajmuje pierwszą pozycję. Wszystkie akcje mieszczą się w jednym wierszu albo przechodzą do jednej kolumny. Zachowują kolejność. Wiersz jest wyrównany do końca w LTR i RTL, a kolumna jest wyśrodkowana.
- W oknie otwieranym strzałką pokaż w stopce „Anuluj”, „Powtórz” z ikoną ↻ i pełną nazwą dostępną oraz „Nowy pasjans”. Skróć „Nowy pasjans” do „Nowa gra”, jeśli pozwoli to zachować jeden wiersz. Opis powtórki wyjaśnia przywrócenie początkowego układu kart.
- Zatwierdzaj trzy reguły przy udanym starcie nowego pasjansa i zapisuj je w jego stanie. Strzałka i szybki start korzystają z konfiguracji następnej gry. „Powtórz” przywraca początkowe karty i kolejność talii z regułami zapisanej partii. Import kopii przywraca wybór następnego pasjansa i zachowuje aktywną partię z jej regułami oraz historią.
- Umieszczaj opisy trzech reguł pod osobnymi przyciskami ⓘ z dostępnymi nazwami. Używaj `bindSettingsInfo` z modułu `settings` i zwijaj opisy przy każdym otwarciu okna. Przycisk ⓘ działa niezależnie od wyboru reguły.

- W układzie ikonowym przyciski belki poza dwuczęściową kontrolką „Nowa gra” mają pola co najmniej 44 × 44 px. W miarę dostępnego miejsca pokazuj etykiety w kolejności „Nowa gra”, „Inne gry”, „Pełny ekran”, „Pomoc”, „Ustawienia”, a potem „Cofnij” i „Przywróć” razem. Przy pomiarze uwzględnij odstępy, język i A+.

- We wspólnej belce `game-toolbar` zachowaj kompaktowy przycisk „+ / strzałka” zgodny z Kierkami (44 + 32 px). Gdy same ikony się nie mieszczą, panel „…” przejmuje razem „Inne gry” i „Pomoc”, następnie w miarę potrzeby „Pełny ekran” i „Ustawienia”. Uwzględnij szerokość „…”. „Nowa gra” i włączona para „Cofnij” oraz „Przywróć” pozostają na belce.

- Promień narożników przycisków wspólnej belki określa aktywny motyw przez `--palette-control-radius`. W panelu „Więcej opcji” pozycje tworzą zwartą listę bez osobnych ramek, z widocznym fokusem klawiatury.

- Przycisk „Kontrast” w nagłówku korzysta z `contrast-control.css` z biblioteki `@games-chest/ui` i atrybutu `data-gc-contrast`. Promień narożników określa aktywna paleta, z osobną wartością dla włączonego wysokiego kontrastu.

- Pasek „Moje postępy” korzysta z tego samego promienia narożników co kontrolki nagłówka, przez `--palette-progress-radius` oparty na `--palette-control-radius`.

- Kolory nagłówka, jego selektorów i paska „Moje postępy” określa aktywna paleta `@games-chest/ui`. Klasyczny używa wspólnego jasnozielonego tła tych elementów.

- Nagłówek korzysta z modułu `game-header` biblioteki `@games-chest/ui`. Zachowuj istniejące elementy marki, identyfikatory kontrolek i zapis preferencji gry. Układ i listę języków z flagami rozwijaj w bibliotece.
- `game-update.js`, `game-update.css` i `game-install.js` generuj z modułu `pwa` przypiętej biblioteki `@games-chest/ui`. Komunikat pobiera kolory i promienie z aktywnej palety. Gra wskazuje `version.json` względem strony i zachowuje własną obsługę service workera.

- Wprowadzenie korzysta z modułu `welcome` przypiętej biblioteki UI. Zachowuj treść gry, zapis wyboru „Nie wyświetlaj więcej” i przywracanie fokusu po zamknięciu.

- Ustawienia montuj przez `mountSettingsDialog(dialog, { opener, sharedWindow: true })` z pakietu `@games-chest/ui`. Wspólna baza `dialog-window` ustala pasek tytułowy w kolorach głównego przycisku motywu, ×, przewijanie i powrót fokusu.
- Przyciski akcji w tym samym wierszu stopki okna mają domyślnie równą szerokość i wysokość. Dopasuj je do najdłuższej etykiety, uwzględniając A+ i RTL. Inny rozmiar stosuj, gdy uzasadnia go funkcja kontrolki. Wspólne reguły rozwijaj w bibliotece UI.

- Etykiety aktywnych pól w Ustawieniach, ich wartości i tekst terminu zastosowania opcji korzystają z głównego koloru tekstu aktywnego motywu. Termin wyróżnia mniejsza czcionka. Arkusz `shared-settings.css` pochodzi z modułu `settings` w `@games-chest/ui`.

- Typografię, obramowania i kolory wspólnych kontrolek nagłówka, paska postępów, belki i okien określa `@games-chest/ui`. Arkusze gry mapują paletę na własną planszę, stół i kontrolki rozgrywki.

- HTML, style i tłumaczenia stopki generuj z modułu `footer` w `@games-chest/ui`. Gra podaje wersję i adres licencji oraz obsługuje błąd zapisu. Sprawdzaj zgodność pakietu, A+ i RTL.

- Efekt zwycięstwa pobieraj z modułu `victory` pakietu `@games-chest/ui`. Gra przekazuje tłumaczenie i element planszy lub stołu do `GameVictory`. Pliki modułu dołącz do pamięci offline.

- Kopie konfiguracji i postępów korzystają z modułu `backup` pakietu `@games-chest/ui`. Gra dostarcza adapter danych i zachowuje zgodność ze starszymi kopiami, bieżącą partię oraz historię ruchów.

- Wprowadzenie montuj przez `GamesChestWelcome.mount`. Moduł `welcome` korzysta z `dialog-window` dla nagłówka, przewijania, stopki i × 44 × 44 px. Zachowuj treść, klucz zapisu „Nie wyświetlaj więcej”, otwieranie z Ustawień i powrót fokusu.

- W module `progress-overview` pokazuj główny licznik z nazwą odpowiadającą jego znaczeniu, a dla gier z nagrodami 🎁 z liczbą odblokowanych i dostępnych nagród. Próg następnej nagrody jest widoczny w oknie „Moje postępy”. Gra przekazuje zapisane dane i własną treść.

- W oknie „Jak grać?” używaj modułu `help-dialog` z `@games-chest/ui`. Gra zachowuje własną treść i przykłady, a biblioteka ustala nagłówek, ×, przewijanie i opcjonalną stopkę. Sprawdzaj A+, RTL i powrót fokusu do belki.
- Okno „Jak grać?” zamykaj przez wspólny × lub Escape. Przywracaj fokus do belki także po otwarciu z „…”. Stopkę okna stosuj przy akcjach lub decyzjach. Przyciski interaktywnego pokazu umieszczaj przy pokazie.

- W zwykłym widoku `game-page` ustala 12 px od widocznego paska „Moje postępy” do belki i 12 px od belki do panelu gry. Kontrola `npm run check:ui` sprawdza oba odstępy. Zachowuj układ pełnego ekranu podczas zmian zwykłego widoku.

- Okno „Moje postępy” z modułu `progress-overview` korzysta z bazy `dialog-window`. Nagłówek używa kolorów głównego przycisku motywu. Gra przekazuje dane i treść. Sprawdzaj ×, Escape, przewijanie i powrót fokusu z A+ i RTL.

- „Inne gry” korzystają z modułu `catalog` w `@games-chest/ui`. Gra przekazuje identyfikator przez `data-game` na skrypcie katalogu i udostępnia pusty `#game-picker`. Pakiet dostarcza okno, obsługę fokusu oraz katalog zapasowy z ikonami do pamięci offline.

- Miniatura motywu korzysta z klasy `gc-theme-preview-scene` i identyfikatora `data-gc-palette` z katalogu. Biblioteka ustala kadr i paletę. Gra rysuje własną przykładową scenę.

- W pionowym pełnym ekranie belka zajmuje szerokość dostępną w głównym panelu. Odstępy boczne ustawia `game-page`. Nie dodawaj poziomego dopełnienia belki. W siatce z jedną kolumną stosuj `minmax(0, 1fr)`. Od UI 0.85.2 `check:ui` sprawdza pola dotykowe, przedwczesne „…” i szerokość po obrocie z A+ w LTR i RTL.

- Od Games Chest UI 0.100.0 moduł `solitaire-panel` udostępnia panel pasjansa z opcjonalnym licznikiem nad kartami i `game-prompt` poza suknem. Dobierz `solitaire-board` lub `solitaire-layout` do układu kart. Pilotaż w Ośmiu Asach zachowuje wielkość kart w pionie, a w niskim poziomie przenosi talię i stos odrzuconych obok rzędów. Sprawdź `check:ui` po obrocie z A+ i RTL. Przykład w `examples/solitaire-panel/`.
- Od UI 0.109.0 format `solitaire` sam pokazuje pełny awers po osiągnięciu 80 × 112 px CSS na całkowicie odsłoniętej karcie. Mniejsze karty i odsłonięte krawędzie stosu pokazują wartość i kolor. Przekazuj standardową rangę w `rank`, lokalne oznaczenie w `index` i opis w `label`. Zachowaj katalog `court/` w pamięci offline i dodaj `court-cards` do `sharedResources` w `credits/page.json`. Położenie licznika `showCount` i indeksów zostaw bibliotece.
- Od Games Chest UI 0.91.0 w pasjansach z kompaktowymi kartami używaj formatu `solitaire` w `playing-card`. Przy własnym układzie dodaj `playing-card-core` i podaj odsłoniętą krawędź oraz `--gc-card-exposed`. Przy układzie Ośmiu Asów i Garibaldki użyj `solitaire-board`, który sam wylicza widoczną część kart. Załaduj CSS i JS `playing-card` przed `solitaire-board` w grze oraz w galerii. Sprawdzaj długie rzędy, dziesiątki, A+, RTL i tryb offline.
- Od Games Chest UI 0.92.0 obsługę wyboru i przeciągania kart w pasjansach podłączaj przez `card-stack`. Kontroler montuj raz na planszy, a przyciski rejestruj przez `stack.bind`. Gra określa długość sekwencji, sprawdza legalność ruchu, zapisuje go i obsługuje cofanie. Sprawdź dotyk, klawiaturę, anulowanie, odrzucenie nielegalnego ruchu, A+ i RTL po obrocie. Przykład i test w bibliotece to `examples/playing-card/` i `npm run test:card-stack`.

- Od wersji 1.26.0 używaj wspólnego modułu `card-motion` z UI 0.96.1 lub nowszej. Rozpoznawaj karty obu talii po identyfikatorze. Zapisuj całą zmianę, łącznie z planem zakończenia i wynikiem, przed uruchomieniem animacji. Sprawdzaj `npm run test:motion -- chromium` oraz `npm run test:motion -- webkit`, w tym przerwany finał, obrót z A+ i RTL oraz ograniczenie ruchu.

## Pełny ekran PWA

- Zachowaj `display: fullscreen` w manifeście oraz stałe id, start_url i scope. W `app.js` używaj `bindGamePageFullscreen` z modułu `game-page` od Games Chest UI 0.98.0. Zainstalowana gra otwiera pełną stronę. Przycisk ⛶ przełącza widok planszy bez wywoływania Fullscreen API. Sprawdź obrót z A+ i RTL, dostęp do nagłówka i „Autorów i licencji”, wznowienie partii, aktualizację i pracę offline.
- Na urządzeniu dotykowym żądaj poziomu przez `lockLandscape`. Biblioteka zwalnia blokadę po wyjściu. Przy braku blokady używaj wspólnych wymiarów kart dla obu widoków pionowych. Ograniczenie rozmiaru według wysokości stosuj w poziomym pełnym ekranie.

- Od Games Chest UI 0.105.0 w Ustawieniach dla dwóch lub trzech odrębnych wariantów stosuj `mountSettingsRadio` z modułu `settings`. Dla uporządkowanej skali, np. tempa, użyj `level-slider`. Zapisuj identyfikator wartości po zdarzeniu `input`. Sprawdź odtworzenie ustawień po imporcie starszej kopii.
- Pole „Sterowanie w poziomie” montuj przez `<div data-gc-settings-side></div>` w Ustawieniach. Po lewej i po prawej oznaczają fizyczną stronę obsługi także w RTL. Bez zapisu lub przy dawnym `auto` zaznacz faktyczną stronę. Użyj `data-gc-settings-side="start"` dla ręki w Kierkach, a pustego atrybutu dla stosów w pasjansach. Po ręcznym wyborze zachowaj fizyczną stronę także po zmianie języka. W pasjansach ze statycznym szablonem na `body` podłącz `bindGamePageOrientation(document.body)` przy uruchomieniu, aby po obrocie WebKit przywracał układ pionowy. Ustawienie pozostaje na urządzeniu w obrębie gry. Sprawdź zmianę stron i obrót z A+ przez `npm run check:ui`. W poziomym układzie bocznym `solitaire-panel` przenosi razem talię i stos odrzuconych.

- Od Games Chest UI 0.110.1 w service workerze gry PWA ładuj `vendor/games-chest-ui/pwa-manifest.js` przez `importScripts`. Wywołaj obsługę z `self.createGameManifestHandler(cacheName, files)` przed odczytem pozostałych zasobów. Zachowuj adresy manifestów między wydaniami. Umieść wszystkie wersje językowe i skrypt w pamięci offline. Przed publikacją uruchom `npm run check:ui`, który przez `verifyGamePage` sprawdza aktualizację manifestów z sieci i ostatnią poprawną kopię po utracie połączenia, błędzie HTTP oraz błędnej odpowiedzi.

- W całym interfejsie gry, także w „Nowej grze” i „Ustawieniach”, nie używaj standardowych list rozwijanych przeglądarki (combobox, `<select>`). Korzystaj ze wspólnych kontrolek Games Chest UI dopasowanych do motywu. Dla kilku wariantów użyj przycisków radiowych lub kafelków z opcjami radiowymi, dla uporządkowanych wartości suwaka z widoczną wartością, a dla opcji tak/nie pola wyboru lub przełącznika. Przy długiej liście użyj wspólnego menu lub okna wyboru. Natywny `<select>` może pozostać wewnątrz komponentu, który wyświetla własne menu, jak wybór języka w nagłówku. Sprawdź obsługę klawiaturą i dotykiem, A+ oraz RTL.
- W „Nowej grze” i „Ustawieniach” objaśnienia opcji umieszczaj pod ⓘ z modułu `settings`. Jedna grupa wyboru ma jedno ⓘ obok wspólnej etykiety. Przy niezależnych opcjach umieść je przy każdej objaśnianej opcji. Użyj `data-gc-info-for="id-opisu"` na wierszu z etykietą oraz `.setting-description#id-opisu[hidden]` w tym samym oknie. W „Nowej grze” po utworzeniu treści wywołaj `bindSettingsInfo(dialog)`, w „Ustawieniach” robi to `mountSettingsDialog`. Dla suwaków użyj `help` i `helpLabel`. Kafelki zawierają nazwy, wartości i postępy. Ostrzeżenia, terminy działania, błędy i bieżące instrukcje pozostają widoczne. Sprawdź `npm run check:ui`, dotyk, klawiaturę, ponowne otwarcie, A+ i RTL. Przykład w `@games-chest/ui/examples/starter/web` od 1.2.0.

- W każdym pasjansie przekaż do `GamesChestCardStack.mount` synchroniczne `canDrop(from, to)` bez zmiany zapisu, zaznaczenia ani stanu partii. Uwzględnij sekwencje i ruchy specjalne, np. odłożenie karty do Kosza. Przy upuszczeniu sprawdzaj reguły także w `onMove`. W pasjansach ustaw `touchTarget: 'card'` razem z `canDrop`. Przy dotyku biblioteka najpierw sprawdza, które dozwolone miejsce przykrywa największą część pierwszej przenoszonej karty (ponad 25% jej pola), następnie środek tej karty i pozycję palca. Mysz i rysik zachowują pierwszeństwo wskaźnika. Oznacz przez `data-gc-stack-pile` wyłącznie stos ze wspólnym celem na wierzchu. Każda baza jest niezależnym celem. Złotą ramkę legalnego celu zapewnia wspólny `card-stack` od UI 1.2.1. Zachowaj domyślne 400 ms na dwuklik. Sprawdź dozwolony i zabroniony cel, upuszczenie z palcem poza celem, anulowanie, cofnięcie, dotyk i mysz z A+ oraz RTL po obrocie. Przykład w `examples/solitaire/`, testy w `npm run test:card-stack` i w grze.

- W pasjansach wygląd wyboru karty lub sekwencji, podpowiedzi i celu przeciągania określa moduł `card-stack` od Games Chest UI 1.6.0. Przekazuj `selected`, `legal`, opcjonalne `showTargets` i walidator `canDrop`. Zachowaj kolejność kart od spodu do wierzchu w `[data-gc-stack-pile]`. Nie nadpisuj lokalnie stylów tych stanów. Sprawdź dotyk, klawiaturę, dwuklik, A+, RTL i wysoki kontrast po obrocie.

- Od Games Chest UI 1.7.0 grubość stosów, liczniki i puste miejsca w pasjansach rysuje biblioteka. W `solitaire-layout` przekaż liczbę kart przez `count`, a widoczność licznika przez `showCount`. W `solitaire-board.playerPiles` przekaż `size` także przy ukrytym liczniku (`count: null`). Gra dostarcza symbole wymagane przez zasady. Przy zmianach sprawdź `test:solitaire-piles` z A+, RTL i wysokim kontrastem w obu orientacjach.

Od Games Chest UI 1.11.1 opisy pod ⓘ w Ustawieniach i Nowej grze otwierają się i zwijają po kliknięciu, dotknięciu, Enter lub spacji. Najechanie i sam fokus zachowują stan. Używaj `bindSettingsInfo` oraz `help` i `helpLabel` suwaka. Wysokość okna i przewijanie obsługuje wspólna biblioteka. Sprawdź `npm run check:ui`.

- Od UI 1.15.0 uruchom `game-ui.mjs sync` po przygotowaniu plików strony i przed obliczeniem rewizji PWA. Polecenie ustawia `v` w adresach CSS, JS i MJS biblioteki według manifestu UI. Przy własnym budowaniu przez `games-chest-ui.mjs` wywołaj `versionUIAssets` z `@games-chest/ui/bin/asset-versions.mjs`. Zachowaj stabilne adresy manifestów PWA i klucze pamięci offline bez zapytania. Uruchom `npm run check:ui` i sprawdź ponowne otwarcie gry offline po aktualizacji.
- Od Games Chest UI 1.14.0 zachowaj typografię z `game-page`. Dłuższe podpowiedzi oznacz `data-gc-page-copy`. Do belki dołącz `shell`. Style lokalnych akcji ogranicz do ich kontenera. Z włączonym `gamesChestUI.pageLayout` uruchom `npm run check:ui` dla kontroli tekstu, ikon belki i edytowalnych awatarów.

- Od Games Chest UI 1.17.1 umieść pusty `<div data-gc-toolbar-anchor></div>` bezpośrednio w `.gc-solitaire-panel`. Ustawienie `data-gc-settings-toolbar` zachowuje identyfikator gry i `data-gc-toolbar-default="auto"`. Biblioteka obsługuje położenie ☰, ⓘ i zapis preferencji. Sprawdź pierwsze kliknięcie po anulowaniu przeciągania, obrót w pełnym ekranie z A+ i RTL, dostęp do kart i ponowne otwarcie offline.

- Od Games Chest UI 1.18.3 przypięta belka w pionowym pełnym ekranie ma przezroczyste tło. Jej przyciski używają wypełnienia, obramowania i narożników aktywnej palety. Pola motywu i języka używają powierzchni z biblioteki. Sprawdzaj `npm run check:ui` po zmianie motywu i obrocie z A+ oraz RTL.

- Od Games Chest UI 1.20.0 w pasjansach podłącz statystyki przez `metricsList` i `solitaire: () => ({ outcomes })` w `progress-overview`. Przekazuj po jednym `win` lub `loss` na rozliczoną partię, od najstarszej. Zachowuj reguły gry, nagrody i starsze kopie. Liczniki bez historii przekaż osobno w `wins` i `losses`. Sprawdź pusty widok, ostatni punkt wykresu, ponowny import, A+ i RTL po obrocie.

- W module `game-clock` od Games Chest UI 1.21.0 używaj `mountSolitaireClock` i `createClockStore`. Przechowuj `timing` przy bieżącej partii. Sprawdzaj pierwszą akcję, pauzę, ponowne otwarcie, starszy zapis i obrót z A+ oraz RTL.

- Od Games Chest UI 1.31.0 moduł `pwa` pobiera aktualizacje w tle. Zachowaj `game-update.js`, `game-update.css`, `dialog-window`, stały adres `sw.js`, import `pwa-manifest.js`, osobną pamięć każdego wydania i instalację całego zestawu plików. Zwykle gotowa wersja zaczyna działać po zamknięciu ostatniej karty gry. Pięć szybkich dotknięć numeru w stopce (`#footer-version` lub `#app-version`) otwiera ukrytą diagnostykę. Tylko jawna akcja „Aktualizuj i uruchom ponownie” pozwala wcześniej zastosować gotową wersję, gdy pozostałe okna gry są zamknięte. Nie dodawaj stałego przycisku, automatycznego przeładowania ani aktywacji w `install`. Zachowaj `game-update-version`, obsługę `game-update-activate` dla starszych klientów oraz `clients.claim()`. Sprawdź `npm run check:ui`, przerwane pobieranie, powrót z tła, dwie karty, ręczny restart i zapis offline.

- Od Games Chest UI 1.22.0 zachowaj test aktualizacji PWA w `npm run check:ui`. W `gamesChestUI.pageLayout.pwaUpdate` lub w opcjach `verifyGamePage` podaj `saveKey` zapisu JSON, opcjonalne pole `field`, ruchy `moves` i czas na odpowiedź komputera `settleMs`. Sprawdź też aktualizację z prawdziwej poprzedniej wersji i starszą kopię.

- Od Games Chest UI 1.27.1 filtry „Inne gry” dostarcza moduł `catalog`. Zachowaj `data-game`, pełny katalog z ikonami offline i stały rozmiar okna przy zmianie kategorii. Sprawdź A+, RTL i obrót także bez sieci.

- Od Games Chest UI 1.31.1 wygląd pauzy i wznowienia określa `game-clock`. Zachowaj pole dotykowe 44 × 44 px, widoczny fokus klawiatury i kontrast ikony z tłem zegara. Sprawdź obie akcje z A+ i RTL po obrocie.
