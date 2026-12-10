# From Tap to Trust

## Gegevens en keuzes

`/privacy` beschrijft de actieve opslagmodus (Supabase-account, serveraccount of browseraccount), zelftests, optionele opslag en ontbrekende onderzoeksafspraken. Registratie vraagt alleen e-mail en wachtwoord (met bevestiging); login vraagt geen nieuwe toestemmingen. Er is geen algemene privacy-akkoordcheckbox.

- Het optionele profiel bevat alleen een weergavenaam. Nieuwe profielopslag negeert adres/wooncontext en wist de oude locatievelden in die profielrij. Bestaande meetrecords worden niet automatisch verwijderd of gemigreerd; hun oude profielkopieën zijn via recordverwijdering te wissen.
- Nieuwe meetrecords kopiëren geen profiel. Smaak, geur, impact en foto’s zijn optioneel. Foto-upload vereist afzonderlijk `savePhotos: true`; onbekende velden worden niet opgeslagen. De opslagroute accepteert uitsluitend handmatige referentiewaarden en markeert ze als ongeverifieerd.
- Beide zelftests vragen een aangemeld account. De server controleert bevestigde accounts; zonder serverprovider controleert de browser zijn bestaande sessie. Registratie en login keren via een vaste lijst toegestane bestemmingen terug naar de gekozen test. Deze browsertoegang vervangt nooit serverautorisatie voor gegevensopslag.
- De chloorflow volgt kit → ervaring met onbehandeld water → voorbereiding → timer → DPD1-foto → DPD3-foto → overzicht. Antwoorden en foto’s blijven bij teruggaan behouden. Een nieuw monster wist beide foto’s en zet de timer klaar om opnieuw te starten; een bevestigde nieuwe eerste foto maakt een eerdere tweede foto ongeldig. Aanvullende uitleg blijft onderaan beschikbaar.
- Foto’s en antwoorden blijven in tijdelijke paginastaat; er is geen camera-analyse of automatische upload. De resultaatweergave toont ontbrekende waarden in afwachting van analyse; de oude kitcode-afhankelijke cijfergenerator is verwijderd. De gebruikersteksten bevatten geen demo-aanduidingen.
- Het gedeelde resultatenscherm toont interactieve, zwevende waardeblobjes met daaronder uitleg in gewone taal en een zonebalk voor vrije chloor ten opzichte van de Vlaamse indicatorwaarde van 0,25 mg/L. De begeleide test toont na afronding willekeurige voorbeeldwaarden met het label `Simulated results`, zonder keuzeschakelaar. Die blijven bij heropenen gelijk en worden niet opgeslagen of afgeleid uit foto's/antwoorden. Opgeslagen echte metingen behouden hun aangeleverde waarden. Bestaande meetberekeningen en adviesregels blijven in `lib/data/test-validation.ts` ongewijzigd. Kleur wordt aangevuld met tekst en een streeppatroon. Health Canada, de VMM en de geconsolideerde Vlaamse regelgeving zijn bereikbaar vanuit de verdieping. De ervaringsvragen gebruiken optionele sliders; de kleine illustratie gebruikt de oorspronkelijke mascottevorm en ovale ogen.
- Bij het expliciet bewaren van een loodzelfcheck worden huishoudcontext en de afgeleide urgentie zowel vóór het verzenden als op de server uitgesloten. Alleen leidingantwoorden, optionele woonstatus, score/categorie, recordtijd en accountkoppeling worden bewaard.
- Citizen-science-, marketing- en contacttoestemming worden niet verzameld: de bijbehorende verwerkingen bestaan nog niet. Accountopslag is geen onderzoekstoestemming. Open vóór echte deelname de afspraken over verantwoordelijke/contact, protocol, rechtsgrond, ontvangers, bewaartermijn, hosting/doorgiften, intrekken en minderjarigen. Introduceer dan pas aparte, niet vooraf geselecteerde keuzes met versie/tijdstip en een werkende intrekroute.

Serveraccountverwijdering, export, backuptermijnen en beheerderstoegang zijn nog niet uitgewerkt. Maak daarvan geen toezegging in productteksten. De opslag op Vercel blijft uitgeschakeld totdat een ondersteunde persistente opslag is ingericht.

## Aanpasbare QR-bestemming

De gedrukte QR-code verwijst naar `https://from-tap-to-trust.vercel.app/qr`.
Deze vaste link stuurt voorlopig door naar `/kaart`. Wijzig later alleen de
`destination` van `/qr` in `next.config.ts` en publiceer de wijziging om dezelfde
QR-code een andere bestemming te geven. Houd `permanent: false` zodat bezoekers
geen permanente doorverwijzing opslaan. Behoud altijd de vaste `/qr`-link.

## Zelf inhoud aanpassen

Open [inhoud.json](inhoud.json). Daar staan de teksten van **Start** en **Nieuwsbrief**. Kopieer een bericht in `nieuwsbrief.berichten` om een update, evenement of sponsor toe te voegen. Vul `rubriek`, een unieke `titel` en `tekst` in. Gebruik indien nodig een korte omschrijving in `beeldPlaceholder`. Voeg voor een echte foto `afbeelding` toe met `pad` en `alt`, zoals bij de mascottes. Een foto krijgt voorrang boven de placeholder. Voeg optioneel `link` toe met `adres` en `tekst`. Het label bij de plek voor de startvideo staat onder `start.videoPlaceholder`.

De mascotte is tijdelijk verborgen op de volledige website via `"mascotteActief": false` in `inhoud.json`. De animatie en interacties blijven bewaard. Zet die instelling pas op `true` wanneer de mascotte terug mag verschijnen. Onder `mascottes` zijn er drie beeldplekken: `start`, `nieuwsbrief` en `paginas`. Wanneer de mascotte actief is, verschijnt met `null` de interactieve watermascotte. Een eigen illustratie blijft mogelijk: plaats die in `public/brand` en vervang `null` door bijvoorbeeld `{"pad": "/brand/mascotte.webp", "alt": "Beschrijving van de mascotte"}`.

De watermascotte volgt de muis, reageert op aaien, klikken en ingedrukt houden en begint na twaalf seconden zonder interactie in te dommelen. Rond twintig seconden slaapt hij; een muisbeweging in de buurt, aanraking of toetsenbordactie maakt hem wakker. Twee vlotte muiscirkels maken hem tijdelijk duizelig. Vijf snelle klikjes geven hartjesogen; dubbelklikken op een bubbel maakt hem kort boos. Aaien stelt hem sneller gerust. De mascotte heeft geen achtergrond of losse bedieningsknoppen. Met toetsenbordfocus op de mascotte laten Enter en spatie hem springen; `b` activeert de boze reactie. De animatie respecteert verminderde beweging en stopt wanneer de mascotte buiten beeld of het tabblad verborgen is.

Pas de collectie aan onder `webshop.producten`: `prijs: null` toont overal `€XX,xx` totdat de prijzen vastliggen. Een numerieke prijs is in euro. De vijf producten zijn Dopper x Tap Bottle, Tap Self-Test, Tap Infuser, Bottle + Self-Test en The Complete Tap Kit. Bundels verwijzen naar de losse producten via `bundel`; alleen de zelftest in Bottle + Self-Test heeft `kortingPercentage: 50`. De bundelprijzen volgen automatisch de losse prijzen zodra die zijn ingevuld. Onbekende prijzen worden nooit nul euro. `kleuren` bevat de varianten, `details` de beschrijving en `afbeelding` (`pad` en `alt`) vervangt de illustratie door een eigen foto. Filters, productdetails, aantallen, lokaal mandje, lokale reviews en checkoutvoorbeeld werken zonder echte betalingen of verzending. `npm run test:shop` controleert prijzen, kortingen en mandgegevens.

De watergids antwoordt lokaal op websitevragen, kleine rekensommen en korte gesprekjes in Nederlands of Engels. Hij toont voor een antwoord circa twee seconden drie typepuntjes. Een nieuwe chat annuleert een lopend antwoord; er is geen externe AI- of zoekdienst gekoppeld. `npm run test:guide` controleert de rekenhulp en de website-antwoorden. **Grandmother’s tips** heeft een eigen pagina op `/grandmothers-tips`, bereikbaar via Discover en de testopties.

Open de lokale versie om je aanpassing te bekijken:

```powershell
npm.cmd install
npm.cmd run dev
```

Ga naar [localhost:3000](http://localhost:3000). Als je wijziging naar `main` op GitHub is gepusht, publiceert Vercel ze automatisch.

Werkafspraak: blijf lokaal altijd op poort 3000 werken en publiceer aangevraagde wijzigingen na controle meteen naar de bestaande Vercel-app via `main`. Controleer vervolgens dat de Vercel-deployment geslaagd is en de wijziging live zichtbaar is.

Deze versie is gebouwd en gecontroleerd met Node.js 24. Voer `npm run lint`, `npm run test:auth`, `npm run test:mascot` en `npm run build` uit om code, accounts, mascottegedrag en productiebuild te controleren. De authenticatietests controleren de lokale demo en gebruiken voor Supabase een nagebootste accountdienst; controle met echte accounts volgt na configuratie.

## Werkende lokale accounts en persoonlijke tests

Start met Node.js 24 of nieuwer op localhost:3000. Zonder Supabase-configuratie gebruikt de app nu serveraccounts en de ingebouwde SQLite-driver van Node.js. Er is lokaal geen abonnement, add-on of aparte databaseserver nodig. De database wordt automatisch aangemaakt in .data/tap-to-trust.sqlite; deze map wordt niet door Git gevolgd. Wachtwoorden gebruiken scrypt met een willekeurige salt; sessies staan gehasht op de server en gebruiken HttpOnly/SameSite-cookies met een looptijd van zeven dagen. E-mailadressen zijn in deze lokale modus niet geverifieerd. De oude browserdemo wordt niet gemigreerd: maak een nieuw serveraccount aan.

Account Centre bevat een bewerkbaar profiel, opgeslagen chloormetingen met twee private foto's en opgeslagen loodzelfchecks. Iedere upload, download en verwijdering controleert opnieuw de accountidentiteit. Foto's zijn maximaal 4 MB per bestand, alleen JPEG/PNG/WebP; de server controleert ook de bestandskenmerken. Je kunt je eigen resultaten met foto's verwijderen. Er is geen automatische overdracht naar onderzoekers of waterbedrijven.

Via /testresultaten/start doorloopt de gebruiker kitcode, de subjectieve ervaringsvragen over onbehandeld water en **Get ready** met een expliciete videoplaceholder. Geur en drinkgedrag zijn verplicht; smaak kan onbeantwoord blijven als de gebruiker niet heeft geproefd. De uitvoering volgt de verpakking. De app toont daarna één scherm met de timer, PHOTO 1 en PHOTO 2. More info staat onderaan de inhoud.

De gebruiker start de gedeelde vijfminutentimer wanneer het watermonster wordt verzameld. PHOTO 1 wordt dan beschikbaar; pas na bevestiging daarvan verschijnt PHOTO 2. De timer en afgewerkte fotoknoppen worden licht met een oranje omlijning. Een foto is pas afgewerkt na bevestiging van de fotocontrole. Opnieuw nemen start geen nieuwe timer; een bevestigde vervanging van PHOTO 1 maakt PHOTO 2 ongeldig. Annuleren bewaart de eerdere foto’s. Bij tijdsoverschrijding zonder twee geldige foto's is een nieuw monster nodig. De camera opent via de fotoknop als een schermvullende dialoog met een verticaal uitlijnsjabloon: de vierkante cuvetopening boven de QR-code. De foto komt overeen met de uitsnede in de zoeker. Bij sluiten of verlaten stopt de camerastream. Live camera vereist cameratoestemming en HTTPS of localhost; zonder camera kan een foto expliciet worden overgeslagen en wordt deze als overgeslagen gemarkeerd.

Na afloop loopt de bedankpagina via een wateroppervlak door in de resultaten: de gebruiker scrollt naar **Your results**. Links naar Results, Your contribution, Grandmother’s tips, Lead test en FAQ staan bij de overgang. Resultaatbubbels zijn wit en worden bij selectie middelblauw; het gelijkteken toont dat vrije en gebonden chloor samen de totale chloor vormen. De bestaande Causten- en huisstijlfonts blijven behouden.

De flow genereert geen voorbeeldmetingen. Zolang fotoanalyse niet aangesloten is, blijven de meetwaarden leeg met een duidelijke melding. Foto's en antwoorden blijven alleen in het geopende scherm en worden niet als onderzoeksmetingen opgeslagen of naar de server gestuurd. De bestaande opslag voor eerder opgeslagen echte tests blijft beschikbaar. Voor automatische fotoanalyse ontbreken een gevalideerde referentiekaart, meetbereik, kalibratiedataset, model en validatie van belichting/telefoons. Testkit-retourpunten en waarborgbetalingen zijn nog niet bevestigd en worden niet als werkende diensten voorgesteld.

### Persistent hosten

Op de publieke schoolversie verschijnt zonder aangesloten accountdienst opnieuw de bestaande browserdemo met registratie, inloggen en uitloggen. Deze demo gebruikt lokale gezouten wachtwoordhashes en is herkenbaar als demo; hij geeft geen toegang tot de beveiligde server-API of cloudopslag. Gebruik testgegevens. Wanneer een echte serveraccountdienst beschikbaar is, gebruikt de pagina die dienst.

Deze database is klaar voor de lokale server, niet voor het tijdelijke bestandssysteem van Vercel. Voor productie op een server met een blijvend volume stel je TTT_DATABASE_PATH in op een absoluut SQLite-pad op dat volume en regel je backups en HTTPS. De app maakt in productie geen impliciete tijdelijke database aan. Voor de bestaande Vercel-hosting is een beheerde database plus private objectopslag nodig; zonder een verbonden provider/project kan deze chat geen cloudabonnement activeren of sleutels fabriceren.

De bestaande Supabase-aanmelding blijft beschikbaar met SUPABASE_URL en SUPABASE_PUBLISHABLE_KEY. Stel AUTH_SITE_URL in voor de juiste /auth/callback-link en configureer e-mailbevestiging bij Supabase. Persoonlijke testopslag gebruikt in deze implementatie nog SQLite en vereist ook bij Supabase-aanmelding een blijvend volume. Voor Vercel moeten die records en foto's dus eerst naar een verbonden beheerde opslagprovider worden gemigreerd.

### Controles

npm run test:camera controleert de uitsnede, fotocontrole, opnieuw nemen, het stoppen van de camera en het expliciet overslaan bij een camerafout. node --test tests/test-flow.test.mjs controleert de timer, de volgorde en bevestiging van beide foto's, opnieuw nemen, annuleren, tijdsoverschrijding en de resultaten op de scrollpagina. De footer en de resultatenknop delen een reactief wateroppervlak dat reageert op scrollsnelheid en nabije muisbewegingen, alleen animeert wanneer het zichtbaar is en verminderde beweging respecteert.

npm run test:personal controleert echte SQLite-opslag, scrypt/sessies, accountisolatie, foto-opslag, tijdslimiet, toestemming en de routehandlers. npm run test:auth controleert de bestaande authenticatie-acties met een nagebootste dienst. Een fysieke testkit en verschillende telefoonmodellen zijn nog nodig voor wetenschappelijke/hardwarevalidatie.

## Bronnen en herkomst

De homepage bevat bij “Why drink tap water?” een interactieve jaarcalculator. Methode en bron staan bij de calculator: https://help.dopper.com/en/how-do-you-calculate-my-potential-impact-and-financial-savings. De aannames zijn voor bezoekers alleen leesbaar; vaste referenties zijn €0,66/liter flessenwater en €0,0022/liter kraanwater. Per liter worden twee wegwerpflessen van 500 ml gerekend, elk 30 g plastic en 0,07 kg CO₂e. Dit zijn vooral Nederlandse referentiegegevens. Plastic/CO₂ tonen bruto vermeden wegwerpflessen, geen levenscyclusclaim voor onze conceptproducten; productie en wassen van een herbruikbare fles zijn niet meegerekend. Bij een nieuwe fles wordt de vaste referentieaankoopprijs voor de geldbesparing verdeeld over de gebruiksduur. `node --test tests/refill-impact.test.mjs` controleert de rekensommen en grensgevallen.

De herkomstzoeker toont de gecontroleerde drinkwaterbedrijven voor Antwerpen en zijn districten, Mortsel, Edegem, Schoten en Brasschaat. De koppelingen staan in app/mijn-water/water-companies.ts. De interactieve waterreis staat in app/mijn-water/water-journey.tsx. Bronnen voor de waterwinning en leverancierscontrole staan op de pagina **Bronnen**, bereikbaar via de linkbalk onderaan.

De jaarcalculator is visueel geïntegreerd in de blauwe homepagebalk met een reservoir waarvan het peil reageert op het weekverbruik. De gedeelde watersurface respecteert verminderde beweging en animeert alleen wanneer hij zichtbaar is.

## Belgische watermaatschappijen

`/mijn-water` zoekt lokaal in `app/_data/belgium-water.json`: 2.903 plaatsnamen,
1.151 postcodes en 55 waterbedrijven. De gegevens zijn een snapshot
van 10 december 2026, afkomstig uit de drinkwatertabellen van AquaFlanders,
de postcodezoeker in de officiële Aquawal-kaart en VIVAQUA voor Brussel.
De bpost-gegevens via ODWB en rubenv/belgium-zipcodes vullen deelgemeenten en
alternatieve schrijfwijzen aan. Postcodes van vijf gefuseerde gemeenten worden
expliciet gekoppeld aan hun geverifieerde gemeentelijke leverancier; er worden
geen leveranciers uit numerieke postcodebereiken afgeleid.

De kaart gebruikt de gemeentegrenzen van 2025 uit Statbel via
bmesuere/belgium-topojson (CC0), vereenvoudigd tot SVG-paden in
`app/_data/belgium-water-map.json`. Kleuren geven een gemeentelijk overzicht;
strepen betekenen meerdere leveranciers. Dit zijn geen grenzen van afzonderlijke
leveringszones. Bij gedeelde postcodes of gelijknamige plaatsen kiest de bezoeker
zijn plaats. Bij meerdere leveranciers verwijst het resultaat naar de officiële
bron om de straat te controleren. Het algemene watertraject vermeldt geen
specifieke winning zonder onderbouwing.

Ververs de openbare brongegevens expliciet met `npm run data:water` (netwerk nodig).
De broncache staat in de genegeerde map `tmp/water-sources`; opnieuw genereren
zonder downloaden kan met `node scripts/build-water-directory.mjs --cached`.
Bekijk de wijzigingen en voer `npm run test:water`, `npm run test:guide`, lint en
build uit voordat de nieuwe snapshot wordt gepubliceerd. De importer stopt bij
ontbrekende leveranciers of gemeenten; de zoekfunctie doet geen externe verzoeken.
