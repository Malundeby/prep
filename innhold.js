// Alt innhold på siden. Ny fane: legg til et objekt. Nytt punkt: legg til en linje i punkter.
// id må være unik og bør ikke endres, for avkryssingen lagres på den.
// dato: true gir felt for utløpsdato. tips: true betyr at punktet er et eget forslag, ikke myndighetenes råd.
// personer: true på en fane viser valget av antall personer der.
// {vann}, {personer} og {måltider} regnes ut fra antall personer.
const FANER = [
  { id: "medisiner", navn: "Medisiner",
    ingress: "Ha viktige medisiner for minst en uke, og utstyr til å stelle sår og småskader.",
    punkter: [
      { id: "med-faste", navn: "Faste medisiner", tekst: "Nok til minst en uke for alle som bruker dem.", dato: true },
      { id: "med-jod", navn: "Jodtabletter", tekst: "Til alle under 40 år, gravide og ammende. Reseptfritt på apotek.", dato: true },
      { id: "med-forste", navn: "Førstehjelpsutstyr", tekst: "Plaster, bandasjer, kompresser og sårrens.", dato: true },
      { id: "med-smerte", navn: "Smertestillende og febernedsettende", tekst: "Også til barna, i riktig form for alder og vekt.", dato: true, tips: true },
      { id: "med-liste", navn: "Medisinliste på papir", tekst: "Navn, styrke, dose og allergier for hver person.", tips: true },
      { id: "med-kjol", navn: "Plan for medisiner som må stå kaldt", tekst: "Kjølebag og kjøleelementer. Spør apoteket om holdbarhet uten kjøling.", tips: true },
      { id: "med-term", navn: "Febertermometer", tekst: "Med ekstra batteri.", tips: true }
    ],
    merk: "Jodtabletter skal bare tas når myndighetene gir beskjed om det. Følg doseringen i pakningen." },
  { id: "mat", navn: "Mat", personer: true,
    ingress: "Nok mat til {personer} i en uke, omtrent {måltider} måltider. Velg mat dere liker, og bruk av lageret så det rullerer.",
    punkter: [
      { id: "mat-bror", navn: "Knekkebrød og kjeks", tekst: "Kan spises uten varme.", dato: true },
      { id: "mat-pal", navn: "Holdbart pålegg", tekst: "Syltetøy, honning, makrell i tomat og annen påleggshermetikk.", dato: true },
      { id: "mat-nott", navn: "Nøtter, tørket frukt og sjokolade", tekst: "Mye energi på liten plass.", dato: true },
      { id: "mat-herm", navn: "Middagshermetikk", tekst: "Bør varmes. Sjekk at dere har boksåpner.", dato: true },
      { id: "mat-torr", navn: "Pasta, ris og posesuppe", tekst: "Krever kokeapparat og ekstra vann.", dato: true },
      { id: "mat-spes", navn: "Spesialmat", tekst: "Barnemat, morsmelkerstatning og mat ved allergi.", dato: true },
      { id: "mat-dyr", navn: "Mat til kjæledyr", tekst: "For en uke, hvis dere har dyr.", dato: true },
      { id: "mat-apner", navn: "Boksåpner", tekst: "En som virker uten strøm.", tips: true }
    ] },
  { id: "vann", navn: "Vann", personer: true,
    ingress: "Rundt 20 liter per person for en uke. For {personer} blir det {vann} liter.",
    punkter: [
      { id: "vann-lager", navn: "{vann} liter drikkevann", tekst: "Kaldt vann fra springen på rene flasker eller kanner." },
      { id: "vann-kanner", navn: "Kanner med tappekran", tekst: "Gjør det lettere å bruke lite og å hente mer.", tips: true },
      { id: "vann-dyr", navn: "Vann til kjæledyr", tekst: "Kommer i tillegg til vannet til dere." },
      { id: "vann-merk", navn: "Dato på kannene", tekst: "Skriv når de ble fylt, og lukt og smak på vannet av og til.", tips: true }
    ] },
  { id: "varme", navn: "Varme og lys",
    ingress: "Samle alle i ett rom og hold det varmt. Avtal på forhånd hvor dere kan sove hvis huset blir for kaldt.",
    punkter: [
      { id: "var-klar", navn: "Varme klær, pledd og soveposer", tekst: "Til alle i huset." },
      { id: "var-ved", navn: "Ved", tekst: "Hvis dere har ildsted. Husk opptenning." },
      { id: "var-ovn", navn: "Ovn på gass eller parafin", tekst: "Den må være godkjent for bruk innendørs." },
      { id: "var-kok", navn: "Kokeapparat, stormkjøkken eller grill", tekst: "Med nok brensel til en uke." },
      { id: "var-lykt", navn: "Lommelykter eller hodelykter", tekst: "Med ekstra batterier." },
      { id: "var-lys", navn: "Stearinlys og fyrstikker", tekst: "Eller lighter." },
      { id: "var-brann", navn: "Røykvarsler, CO-varsler og slokkeutstyr", tekst: "Test at alt virker før dere trenger det.", tips: true }
    ],
    merk: "Bruk aldri grill eller stormkjøkken innendørs. Det gir fare for brann og kullosforgiftning." },
  { id: "info", navn: "Info og strøm",
    ingress: "Når nettet er nede, er radioen viktigst.",
    punkter: [
      { id: "inf-radio", navn: "DAB-radio på batteri", tekst: "Med ekstra batterier." },
      { id: "inf-bank", navn: "Ladet batteribank", tekst: "Og ladekabler som passer til telefonene." },
      { id: "inf-tlf", navn: "Telefonnumre på papir", tekst: "Familie, naboer, legevakt og veterinær." },
      { id: "inf-kont", navn: "Kontanter og flere betalingskort", tekst: "Litt kontanter holder." },
      { id: "inf-kart", navn: "Papirkart over området", tekst: "Kart på telefonen kan falle ut.", tips: true }
    ],
    numre: [["Brann", "110"], ["Politi", "112"], ["Ambulanse", "113"], ["Legevakt", "116117"], ["Giftinformasjonen", "22591300"]] },
  { id: "hygiene", navn: "Hygiene",
    ingress: "Vask hendene etter dobesøk og før mat, også når springen er tom.",
    punkter: [
      { id: "hyg-sprit", navn: "Håndsprit", tekst: "", dato: true },
      { id: "hyg-serv", navn: "Våtservietter", tekst: "" },
      { id: "hyg-papir", navn: "Ekstra dopapir", tekst: "" },
      { id: "hyg-poser", navn: "Poser", tekst: "Til søppel, og til toalettet hvis det ikke kan spyles." },
      { id: "hyg-bind", navn: "Bind og tamponger", tekst: "" },
      { id: "hyg-bleier", navn: "Bleier", tekst: "Hvis dere trenger det." }
    ] },
  { id: "plan", navn: "Plan",
    ingress: "Avtal dette mens alt er som normalt.",
    punkter: [
      { id: "pla-venn", navn: "Beredskapsvenner", tekst: "Bli enige med familie, venner eller naboer om hvordan dere hjelper hverandre." },
      { id: "pla-sove", navn: "Et annet sted å sove", tekst: "Hvis huset blir for kaldt eller dere må ut." },
      { id: "pla-mote", navn: "Møteplass", tekst: "Hvor dere møtes hvis telefonene ikke virker, og hvem som henter barna.", tips: true },
      { id: "pla-bag", navn: "Bag som er lett å ta med", tekst: "Medisiner, varme klær, lader og viktige papirer.", tips: true },
      { id: "pla-dok", navn: "Kopi av viktige papirer", tekst: "Pass, forsikring og medisinliste.", tips: true },
      { id: "pla-sjekk", navn: "Fast dag for å sjekke lageret", tekst: "For eksempel når klokka stilles.", tips: true }
    ] }
];
