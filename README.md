# Collsuspina

[Obre el plànol i la visita 3D](https://aaronfortuno.github.io/Collsuspina/)

La web inclou un editor a escala, una maqueta i un recorregut per les dues plantes. Funciona amb WebGL 2. Pots baixar `index.html` i obrir-lo sense xarxa. Les textures i Three.js estan integrats al fitxer.

## Visita des del mòbil

1. Gira el mòbil en horitzontal i toca **Entra a la casa**.
2. Mou el cercle amb el polze esquerre per caminar. Llisca el polze dret sobre l’escena per mirar al voltant. També pots tocar el terra.
3. Toca la icona d’ampliar per amagar les barres. Torna-la a tocar per recuperar-les. El tauler lateral permet saltar d’estança i canviar la llum.
4. Si tens una versió pròpia a l’ordinador, exporta-la en JSON, envia el fitxer al mòbil i importa’l amb **Projecte**. Els canvis es desen al navegador i no se sincronitzen entre dispositius.

## Llum i ombres

A **Il·luminació** tria el moment del dia. Amb **Gir de la llum** pots canviar la direcció i comprovar quines parets o mobles intercepten la llum. La posició solar és il·lustrativa i no correspon a una efemèride ni a l’orientació topogràfica de la parcel·la.

- **Fluida** és l’opció inicial en pantalles tàctils. **Detall** augmenta la resolució i el nombre de raigs, amb penombra solar variable segons la distància entre la superfície i l’obstacle.
- Les ombres de contacte s’apliquen a cada fotograma dibuixat. Per a la visita, un procés en segon pla traça raigs sobre la geometria de la casa convertida en vòxels. Calcula la visibilitat del cel, l’aportació dels llums interiors i un rebot difús del sol.
- El càlcul es reutilitza quan et mous. Després d’editar la casa, canviar la qualitat o girar la llum, espera que aparegui **Traçat de raigs actiu** al tauler abans de fer la foto. Si el navegador bloqueja el procés, es mantenen les ombres solars i de contacte.
- Aquesta aproximació interactiva pot suavitzar massa les ombres de peces molt fines. Els reflexos dels materials provenen d’un mapa d’entorn.

## Provar una distribució

1. Obre **Plànol** i tria la planta. Activa **Distribució inicial** per comparar els canvis amb el plànol de partida. En la còpia local amb fotografies, el control s’anomena **Croquis original**. Per veure millor el dibuix, desactiva el mobiliari.
2. Amb la fletxa selecciona una paret, una obertura o un moble. Mou-lo arrossegant o introdueix les mides del tauler. Les coordenades es mesuren des del racó interior superior esquerre, amb X cap a la dreta i Y cap avall.
3. Per crear un envà arrossega entre els extrems. Alt permet diagonals i precisió d’1 cm. La quadrícula sempre és de 25 cm. Les portes i les finestres s’insereixen clicant sobre un tram de paret lliure. Es mouen al llarg de la paret mare.
4. Per afegir mobiliari tria la peça del catàleg i clica on vols posar-la. Gira-la amb R. Supr elimina la selecció. Ctrl+Z desfà i Ctrl+Y refà.
5. Obre **Maqueta 3D**. Gira amb el ratolí, apropa amb la roda i desplaça amb el botó dret. A **Conjunt**, posa la separació addicional a zero i els murs a l’alçada completa per veure l’edifici.
6. A **Visita** pots clicar una estança, el mapa o el terra. Arrossega per mirar, camina amb W A S D i gira amb les fletxes. El recorregut en L puja des del passadís cap a l’esquerra del plànol i gira cap avall fins al replà de l’altell. Esc torna a la maqueta.
7. Obre **Projecte → Versions del projecte** per desar i recuperar variants amb nom. Cada versió desa les dues plantes, els mobles i els ajustos de la casa. El navegador també conserva l’estat actual i, si hi ha espai, fins a dotze accions anteriors i quatre de posteriors en reobrir la sessió.
8. **Exporta el projecte (JSON)** genera un fitxer editable que pots recuperar amb **Importa un projecte (JSON)**. **Desa la web amb els canvis (HTML)** crea una web autònoma amb la distribució actual i un historial propi. **Exporta la vista** genera un SVG del plànol o un PNG de la imatge 3D.

Les versions amb nom i el desament automàtic depenen del navegador, el perfil i la ubicació del fitxer. Si canvies d’ordinador, mous la web o neteges dades, conserva abans una còpia JSON o una còpia HTML de cada versió important. L’HTML generat des de la còpia privada també incorpora els croquis. La versió pública només en mostra la reconstrucció vectorial. El JSON conté les dades del model i no inclou fotografies.

## Visita i fotografia

- **Ratolí**. Arrossega cap a la dreta per mirar a la dreta i cap amunt per mirar amunt. El gest amb el dit continua desplaçant el panorama. A la maqueta 3D es manté l’òrbita al voltant de la casa.
- **F** o **FPS**. Captura el ratolí per mirar al voltant sense prémer cap botó. Mou-te amb W A S D. Torna a prémer F o Esc per recuperar el cursor. Si el navegador impedeix la captura, arrossega amb el botó esquerre.
- **Càmera**. El botó amb els mil·límetres obre els objectius i la sensibilitat. Les tecles 1 a 6 trien 14, 18, 24, 35, 50 i 85 mm. La roda o el lliscador permeten ajustar de 12 a 85 mm. La projecció és rectilínia i pren 36 mm com a costat llarg. Els angles indicats corresponen al costat llarg de la imatge.
- **H**. Anivella l’horitzó perquè les verticals de l’arquitectura quedin paral·leles. En espais petits comença amb 18 mm. Utilitza 14 mm si necessites més amplitud i 35–85 mm per veure detalls.
- **Enquadrament**. Tria un format fix (3∶2, 16∶9, 1∶1 o 4∶5) si vols repetir la composició en pantalles diferents. El mode lliure s’adapta al visor. La foto PNG només inclou la imatge enquadrada.
- **Desa la vista**. Emmagatzema fins a 36 punts de vista al projecte, amb la planta, la posició, la direcció, l’alçada, la llum, l’objectiu i el format. Els trobaràs al menú de la càmera i també viatgen amb les versions, els JSON i les còpies HTML. Si després desplaces una paret, la càmera conserva la ubicació anterior. Pots tornar-hi per comparar les dues distribucions.

Els ajustos de la darrera focal, format i sensibilitat es recorden en aquest navegador.


## Abast i supòsits

- Calibratge per cotes escrites i quadrícula de 25 cm. La planta principal s’ha girat per alinear-la amb l’altell. Les fotos i les anotacions tenen petites discrepàncies. S’ha unificat la geometria de les dues plantes prenent com a referència el buit d’escala, el pilar i la reculada del balcó.
- Murs exteriors de 30 cm. La caixa exterior fa aproximadament 7,75 × 10,29 m abans de la reculada. Alçada lliure inicial de 2,60 m i forjat de 25 cm, modificables a **Projecte → Ajustos de la casa**.
- Els noms i les superfícies són referències dels croquis. No es recalculen quan canvia la distribució. Els forjats, la petjada de l’escala, les zones de paviment i les baranes són fixes en planta. Quan es mouen parets, cal revisar les unions amb les altres parets i amb els paviments. Les peces de mobiliari es poden superposar.
- S’han interpretat l’accés a màquines, les obertures poc clares, la posició de les frontisses, els ampits, l’escala i la llar de foc. Els mobles, materials i la il·luminació són una proposta. El paisatge és un fons provisional. La coberta i la jardineria queden pendents de les imatges exteriors.
- La visita limita el pas a través de parets i pilars. Els mobles no bloquegen la càmera. És una visualització orientativa per estudiar la distribució.

## Desenvolupament

Amb Node.js i les dependències de package.json instal·lades, executa `npm run build` per regenerar el fitxer autònom. La compilació pública crea `index.html` amb els mapes locals i exclou les fotos. Si disposes de les dues fotos calibrades a `src/ref0.jpg` i `src/ref1.jpg`, pots fer `npm run local` per crear la còpia privada. Mantén les imatges i les còpies amb dades personals fora del repositori.

- src/model.js conté la geometria inicial i el catàleg.
- src/plan.js conté el dibuix vectorial i la interacció de l’editor.
- src/house.js i src/furniture.js generen les malles. src/materials.js i src/occlusion.js defineixen els acabats i les ombres.
- src/rays.js i src/lighting.js calculen i apliquen la llum indirecta.
- src/render.js controla les càmeres i la visita. src/app.js gestiona la interfície i el desament.

Els set mapes de `src/maps` ja estan generats. Si vols modificar el patró de la fusta, els teixits, la pedra o el guix, edita `surfaces.cjs`, executa `npm run textures` amb `sharp` instal·lat i torna a compilar. El navegador calcula la rugositat i el relleu dels materials a partir dels mapes.

Three.js r180, amb llicència MIT inclosa a l'HTML.
