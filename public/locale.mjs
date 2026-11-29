export const languages={ar:'العربية',en:'English',fr:'Français',zh:'简体中文',es:'Español',de:'Deutsch'};
const rows=`
solo|لاعب واحد|Single player|Un joueur|单人|Un jugador|Ein Spieler
strike|ضرب / استخدام الأداة|Strike / use item|Frapper / utiliser un objet|攻击 / 使用道具|Golpear / usar objeto|Schlagen / Item nutzen
touchRope|على الحبل، دوس مطوّل على ↑ عشان تتسلق، أو دوس نقرة سريعة عشان تنط منه.|On the rope, hold ↑ to climb or tap it to jump off.|Sur la corde, maintenez ↑ pour monter ou touchez pour lâcher.|在绳上长按 ↑ 攀爬，轻点跳离。|En la cuerda, mantén ↑ para subir o toca para saltar.|Am Seil ↑ zum Klettern halten oder zum Abspringen antippen.
difficulty|مستوى الكمبيوتر|CPU difficulty|Difficulté|电脑难度|Dificultad|Schwierigkeit
easy|سهل|Easy|Facile|简单|Fácil|Leicht
normal|عادي|Normal|Normal|普通|Normal|Normal
hard|صعب|Hard|Difficile|困难|Difícil|Schwer
legend|أسطوري|Legendary|Légendaire|传奇|Legendario|Legendär
best|أفضل نتيجة|Personal best|Record personnel|个人最佳|Récord personal|Bestwert
score|السكور|Score|Score|分数|Puntos|Punkte
record|رقم قياسي جديد!|New personal best!|Nouveau record !|新纪录！|¡Nuevo récord!|Neuer Rekord!
endless|اجري لأبعد مسافة. الوقعة بتنهي الجولة.|Go the distance. One fall ends the run.|Allez le plus loin possible. Une chute termine la partie.|跑得越远越好，摔落即结束。|Llega lo más lejos posible. Una caída termina la partida.|Laufe so weit wie möglich. Ein Sturz beendet die Runde.
pause|إيقاف مؤقت|Pause|Pause|暂停|Pausa|Pause
resume|كمّل السباق|Resume|Reprendre|继续|Continuar|Fortsetzen
environment|أصوات البيئة|Ambient sounds|Ambiance|环境音|Ambiente|Umgebung
effects|المؤثرات|Effects|Effets|音效|Efectos|Effekte
title|قفزة|Qafza|Qafza|跃动竞速|Qafza|Qafza
tag|سباق باركور من السطوح للشط.|Race across rooftops, streets and shores.|Des toits à la plage, à toute vitesse.|从屋顶到海滩的跑酷竞速。|Corre por azoteas, calles y playas.|Parkour über Dächer, Straßen und Strände.
friends|العب مع صحابك|Play with friends|Jouer entre amis|好友竞赛|Jugar con amigos|Mit Freunden spielen
bot|تحدّى الكمبيوتر|Race the computer|Défier l’ordinateur|挑战电脑|Contra la máquina|Gegen den Computer
career|Carear mode|Carear mode|Carrière|生涯|Carrera|Karriere
free|الساحة الحرة|Free roam|Exploration libre|自由探索|Exploración libre|Freies Spiel
settings|الإعدادات|Settings|Réglages|设置|Ajustes|Einstellungen
map|اختار الخريطة|Choose a map|Choisir une carte|选择地图|Elegir mapa|Karte wählen
roof|فوق السطوح|Rooftops|Les toits|屋顶|Azoteas|Dächer
street|شارع السوق|Market Street|Rue du marché|集市街道|Calle del mercado|Marktstraße
beach|شاطئ النخيل|Palm Beach|Plage des palmiers|棕榈海滩|Playa de palmeras|Palmenstrand
local|اتنين على نفس الجهاز|Two on one device|Deux sur un appareil|同屏双人|Dos en un dispositivo|Zwei an einem Gerät
create|إنشاء غرفة|Create room|Créer un salon|创建房间|Crear sala|Raum erstellen
join|انضم بكود|Join with a code|Rejoindre par code|输入房间码|Entrar con código|Mit Code beitreten
code|كود الغرفة|Room code|Code du salon|房间码|Código de sala|Raumcode
enter|ادخل كلاعب|Join as racer|Rejoindre la course|作为选手加入|Entrar como corredor|Als Läufer beitreten
watch|اتفرّج|Spectate|Regarder|观战|Ver carrera|Zuschauen
back|رجوع|Back|Retour|返回|Volver|Zurück
ready|جاهز|Ready|Prêt|准备|Listo|Bereit
stage|المضمار|Course|Parcours|赛道|Circuito|Strecke
player|لاعب|Player|Joueur|玩家|Jugador|Spieler
rules|٣ محاولات. أول واحد يوصل أو آخر واحد يفضل يكسب.|Three lives. Reach the flag first or survive your rivals.|Trois vies. Atteignez le drapeau en premier ou restez le dernier.|三次机会。最先到旗帜或最后留下的选手获胜。|Tres vidas. Llega primero o queda en pie.|Drei Leben. Erreiche zuerst die Flagge oder bleib zuletzt übrig.
ropeTip|انط ناحية الحبل، مرجح يمين وشمال، اطلع وانزل، واقفز عشان تسيبه.|Jump to grab. Steer to swing, climb up or down, then jump to release.|Sautez pour saisir la corde. Balancez-vous, grimpez ou descendez, puis sautez pour lâcher.|跳起抓绳，左右摆动，上下攀爬，再跳松手。|Salta para agarrarte. Balancéate, sube o baja y salta para soltarte.|Zum Greifen springen. Seitlich schwingen, klettern und zum Loslassen springen.
explore|اجمع البلورات بمحاولات غير محدودة.|Collect crystals with unlimited lives.|Ramassez les cristaux, vies illimitées.|无限生命，收集水晶。|Recoge cristales con vidas ilimitadas.|Sammle Kristalle mit unbegrenzten Leben.
spectating|بتتابع اللاعب المتقدم.|Following the lead racer.|Suivi du joueur en tête.|跟随领先选手。|Siguiendo al líder.|Du folgst der Spitze.
waiting|في انتظار لاعب تاني|Waiting for another racer|En attente d’un adversaire|等待其他选手|Esperando otro corredor|Warten auf Mitspieler
win|فاز|Winner|Vainqueur|胜者|Ganador|Gewinner
end|انتهى السباق|Race over|Course terminée|比赛结束|Fin de carrera|Rennen beendet
again|إعادة السباق|Race again|Rejouer|再赛一场|Volver a correr|Erneut spielen
next|المضمار التالي|Next course|Parcours suivant|下一赛道|Siguiente circuito|Nächste Strecke
out|خرج|Out|Éliminé|出局|Eliminado|Aus
left|شمال|Left|Gauche|左|Izquierda|Links
right|يمين|Right|Droite|右|Derecha|Rechts
jump|قفز|Jump|Saut|跳跃|Saltar|Springen
up|تسلّق|Climb|Monter|上爬|Subir|Hoch
down|نزول|Descend|Descendre|下降|Bajar|Runter
item|استخدم أداة|Use item|Utiliser un objet|使用道具|Usar objeto|Item nutzen
turbo|تربو|Turbo|Turbo|加速|Turbo|Turbo
shoe|جزمة|Shoe|Chaussure|飞鞋|Zapato|Schuh
banana|موزة|Banana|Banane|香蕉|Plátano|Banane
language|اللغة|Language|Langue|语言|Idioma|Sprache
keys|أزرار الكيبورد|Keyboard bindings|Touches du clavier|键盘按键|Teclas|Tasten
touch|أماكن أزرار التاتش|Touch layout|Disposition tactile|触控布局|Controles táctiles|Touch-Anordnung
drag|اسحب كل زر للمكان المناسب، ثم احفظ.|Drag each button into position, then save.|Déplacez chaque bouton puis enregistrez.|拖动按钮后保存。|Arrastra cada botón y guarda.|Ziehe die Tasten an ihre Position und speichere.
save|احفظ|Save|Enregistrer|保存|Guardar|Speichern
reset|استرجع الافتراضي|Reset defaults|Réinitialiser|恢复默认|Restablecer|Zurücksetzen
press|اضغط الزر الجديد|Press a new key|Appuyez sur une touche|按下新按键|Pulsa una tecla|Neue Taste drücken
taken|الزر مستخدم بالفعل|Key already in use|Touche déjà utilisée|按键已占用|Tecla en uso|Taste bereits belegt
mixer|مستوى الأصوات|Audio mixer|Mixage audio|音量调节|Mezclador|Lautstärke
birds|عصافير|Birds|Oiseaux|鸟鸣|Pájaros|Vögel
ducks|بط|Ducks|Canards|鸭鸣|Patos|Enten
music|موسيقى|Music|Musique|音乐|Música|Musik
land|هبوط|Landing|Atterrissage|着地|Aterrizaje|Landung
spring|ترامبولين|Spring|Trampoline|弹跳|Trampolín|Trampolin
fall|وقوع|Fall|Chute|跌落|Caída|Sturz
rope|الحبل|Rope|Corde|绳索|Cuerda|Seil
start|البداية|Start|Départ|起跑|Salida|Start
combo|كومبو|Combo|Combo|连击|Combo|Kombo
checkpoint|نقطة رجوع|Checkpoint|Point de contrôle|检查点|Punto de control|Kontrollpunkt
lose|خسارة|Loss|Défaite|失败|Derrota|Niederlage
sound|الصوت|Sound|Son|声音|Sonido|Ton
full|ملء الشاشة|Fullscreen|Plein écran|全屏|Pantalla completa|Vollbild
exit|خروج|Exit|Quitter|退出|Salir|Verlassen
offline|شغّل START-WINDOWS.cmd أو node server.mjs للعب أونلاين.|Start START-WINDOWS.cmd or node server.mjs for online rooms.|Lancez START-WINDOWS.cmd ou node server.mjs pour jouer en ligne.|联机请运行 START-WINDOWS.cmd 或 node server.mjs。|Inicia START-WINDOWS.cmd o node server.mjs para jugar en línea.|Für Online-Räume START-WINDOWS.cmd oder node server.mjs starten.
error|تعذّر الاتصال أو الغرفة غير متاحة.|Connection failed or room unavailable.|Connexion impossible ou salon indisponible.|连接失败或房间不可用。|Conexión fallida o sala no disponible.|Verbindung fehlgeschlagen oder Raum nicht verfügbar.
pickup|التقاط أداة|Pick-up|Objet ramassé|拾取|Recoger|Einsammeln
use|تفعيل أداة|Activate item|Objet activé|启用道具|Activar objeto|Item aktivieren
hit|عرقلة|Stumble|Choc|绊倒|Tropiezo|Treffer
`.trim().split('\n').map(r=>r.split('|'));
const dictionary=new Map(rows.map(r=>[r[0],r.slice(1)]));
export function translate(lang,key){return dictionary.get(key)?.[Object.keys(languages).indexOf(lang)]||key;}
