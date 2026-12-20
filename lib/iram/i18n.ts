export type Lang = "ar" | "en" | "fr" | "zh" | "es"

export const LANGS: { id: Lang; label: string; native: string; dir: "rtl" | "ltr" }[] = [
  { id: "ar", label: "Arabic", native: "العربية", dir: "rtl" },
  { id: "en", label: "English", native: "English", dir: "ltr" },
  { id: "fr", label: "French", native: "Français", dir: "ltr" },
  { id: "zh", label: "Chinese", native: "中文", dir: "ltr" },
  { id: "es", label: "Spanish", native: "Español", dir: "ltr" },
]

export const LANG_IDS: Lang[] = ["ar", "en", "fr", "zh", "es"]
export const LANG_SET = new Set<Lang>(LANG_IDS)

type Dict = Record<string, Record<Lang, string>>

// UI string table. Keys grouped by area.
export const DICT: Dict = {
  appName: { ar: "إرم في آر", en: "IRAM VR", fr: "IRAM VR", zh: "伊拉姆 VR", es: "IRAM VR" },
  tagline: {
    ar: "استكشف مدينة إرم ذات العماد المفقودة",
    en: "Explore the lost city of Iram of the Pillars",
    fr: "Explorez la cité perdue d'Iram aux Piliers",
    zh: "探索失落的千柱之城伊拉姆",
    es: "Explora la ciudad perdida de Iram de los Pilares",
  },
  welcomeIntro: {
    ar: "مدينة أسطورية بناها قوم عاد، مدفونة تحت رمال الربع الخالي. ادخل عالمها الغامر واكتشف أسرارها المنسية.",
    en: "A legendary city built by the people of 'Ad, buried beneath the sands of the Empty Quarter. Enter its immersive world and uncover its forgotten secrets.",
    fr: "Une cité légendaire bâtie par le peuple de 'Ad, ensevelie sous les sables du Rub' al-Khali. Entrez dans son monde immersif et découvrez ses secrets oubliés.",
    zh: "由阿德人建造的传奇之城，埋藏在鲁卜哈利沙漠之下。进入其沉浸世界，揭开被遗忘的秘密。",
    es: "Una ciudad legendaria construida por el pueblo de 'Ad, enterrada bajo las arenas del Cuarto Vacío. Entra en su mundo inmersivo y descubre sus secretos olvidados.",
  },
  chooseLanguage: { ar: "اختر لغتك", en: "Choose your language", fr: "Choisissez votre langue", zh: "选择语言", es: "Elige tu idioma" },
  begin: { ar: "ابدأ", en: "Begin", fr: "Commencer", zh: "开始", es: "Comenzar" },
  next: { ar: "التالي", en: "Next", fr: "Suivant", zh: "下一步", es: "Siguiente" },
  back: { ar: "رجوع", en: "Back", fr: "Retour", zh: "返回", es: "Atrás" },
  yourName: { ar: "اسم المستكشف", en: "Explorer name", fr: "Nom d'explorateur", zh: "探索者名字", es: "Nombre de explorador" },
  namePlaceholder: { ar: "أدخل اسمك", en: "Enter your name", fr: "Entrez votre nom", zh: "输入你的名字", es: "Ingresa tu nombre" },
  chooseAvatar: { ar: "خصّص هيئتك", en: "Customize your avatar", fr: "Personnalisez votre avatar", zh: "自定义头像", es: "Personaliza tu avatar" },
  avatarColor: { ar: "اللون", en: "Color", fr: "Couleur", zh: "颜色", es: "Color" },
  avatarSymbol: { ar: "الرمز", en: "Symbol", fr: "Symbole", zh: "符号", es: "Símbolo" },
  tutorialTitle: { ar: "كيف تستكشف", en: "How to explore", fr: "Comment explorer", zh: "如何探索", es: "Cómo explorar" },
  tutMove: {
    ar: "استخدم عصا التحكم في الأسفل للتحرك داخل المدينة.",
    en: "Use the joystick at the bottom to move through the city.",
    fr: "Utilisez le joystick en bas pour vous déplacer dans la cité.",
    zh: "使用底部的摇杆在城中移动。",
    es: "Usa el joystick de abajo para moverte por la ciudad.",
  },
  tutInteract: {
    ar: "اقترب من نقاط الاكتشاف المضيئة واضغط زر التفاعل لكشف معلومة.",
    en: "Approach the glowing discovery points and press interact to reveal knowledge.",
    fr: "Approchez-vous des points de découverte lumineux et appuyez sur interagir pour révéler un savoir.",
    zh: "靠近发光的发现点并按互动键揭示知识。",
    es: "Acércate a los puntos de descubrimiento luminosos y pulsa interactuar para revelar conocimiento.",
  },
  tutChat: {
    ar: "تحدث مع رفاق الرحلة عبر الدردشة والإشارة إلى المعالم.",
    en: "Talk with your companions through chat and point at landmarks.",
    fr: "Discutez avec vos compagnons via le chat et pointez les monuments.",
    zh: "通过聊天与同伴交流并指向地标。",
    es: "Habla con tus compañeros por el chat y señala los monumentos.",
  },
  finishTutorial: { ar: "لنبدأ الرحلة", en: "Start the journey", fr: "Commencer le voyage", zh: "开始旅程", es: "Iniciar el viaje" },

  // Home
  home: { ar: "الرئيسية", en: "Home", fr: "Accueil", zh: "主页", es: "Inicio" },
  greeting: { ar: "مرحباً", en: "Welcome", fr: "Bienvenue", zh: "欢迎", es: "Bienvenido" },
  newTour: { ar: "جولة جديدة", en: "New tour", fr: "Nouvelle visite", zh: "新旅程", es: "Nueva visita" },
  newTourDesc: {
    ar: "ولّد مدينة إرم فريدة وادعُ أصدقاءك",
    en: "Generate a unique Iram and invite friends",
    fr: "Générez un Iram unique et invitez vos amis",
    zh: "生成独特的伊拉姆并邀请好友",
    es: "Genera un Iram único e invita amigos",
  },
  joinTour: { ar: "انضم لجولة", en: "Join a tour", fr: "Rejoindre une visite", zh: "加入旅程", es: "Unirse a una visita" },
  joinTourDesc: {
    ar: "أدخل رمز الجولة للانضمام إلى رفاقك",
    en: "Enter a tour code to join your companions",
    fr: "Entrez un code pour rejoindre vos compagnons",
    zh: "输入旅程代码加入同伴",
    es: "Ingresa un código para unirte a tus compañeros",
  },
  tourCode: { ar: "رمز الجولة", en: "Tour code", fr: "Code de visite", zh: "旅程代码", es: "Código de visita" },
  join: { ar: "انضمام", en: "Join", fr: "Rejoindre", zh: "加入", es: "Unirse" },
  maxPlayers: { ar: "عدد المشاركين", en: "Participants", fr: "Participants", zh: "参与人数", es: "Participantes" },
  recentJourneys: { ar: "رحلاتك الأخيرة", en: "Recent journeys", fr: "Voyages récents", zh: "近期旅程", es: "Viajes recientes" },
  noJourneys: {
    ar: "لم تبدأ أي رحلة بعد. ابدأ جولتك الأولى.",
    en: "No journeys yet. Start your first tour.",
    fr: "Aucun voyage. Commencez votre première visite.",
    zh: "还没有旅程。开始你的第一次旅程。",
    es: "Aún no hay viajes. Comienza tu primera visita.",
  },

  // Lobby
  waitingRoom: { ar: "غرفة الانتظار", en: "Waiting room", fr: "Salle d'attente", zh: "等候室", es: "Sala de espera" },
  companions: { ar: "الرفاق", en: "Companions", fr: "Compagnons", zh: "同伴", es: "Compañeros" },
  waitingDesc: {
    ar: "استعد للدخول إلى مدينة إرم المولّدة",
    en: "Get ready to enter the generated Iram",
    fr: "Préparez-vous à entrer dans l'Iram généré",
    zh: "准备进入生成的伊拉姆",
    es: "Prepárate para entrar al Iram generado",
  },
  enterCity: { ar: "ادخل المدينة", en: "Enter the city", fr: "Entrer dans la cité", zh: "进入城市", es: "Entrar a la ciudad" },
  cancel: { ar: "إلغاء", en: "Cancel", fr: "Annuler", zh: "取消", es: "Cancelar" },
  you: { ar: "أنت", en: "You", fr: "Vous", zh: "你", es: "Tú" },
  host: { ar: "المضيف", en: "Host", fr: "Hôte", zh: "房主", es: "Anfitrión" },

  // Explore
  exploring: { ar: "استكشاف", en: "Exploring", fr: "Exploration", zh: "探索中", es: "Explorando" },
  progress: { ar: "التقدم", en: "Progress", fr: "Progression", zh: "进度", es: "Progreso" },
  interact: { ar: "تفاعل", en: "Interact", fr: "Interagir", zh: "互动", es: "Interactuar" },
  chat: { ar: "الدردشة", en: "Chat", fr: "Chat", zh: "聊天", es: "Chat" },
  menu: { ar: "القائمة", en: "Menu", fr: "Menu", zh: "菜单", es: "Menú" },
  point: { ar: "إشارة", en: "Point", fr: "Pointer", zh: "指向", es: "Señalar" },
  voice: { ar: "صوت", en: "Voice", fr: "Voix", zh: "语音", es: "Voz" },
  holdToTalk: { ar: "اضغط للتحدث", en: "Hold to talk", fr: "Maintenir pour parler", zh: "按住说话", es: "Mantén para hablar" },
  talking: { ar: "يتحدث...", en: "Talking...", fr: "En train de parler...", zh: "讲话中...", es: "Hablando..." },
  sendMessage: { ar: "اكتب رسالة", en: "Type a message", fr: "Écrire un message", zh: "输入消息", es: "Escribe un mensaje" },
  send: { ar: "إرسال", en: "Send", fr: "Envoyer", zh: "发送", es: "Enviar" },
  minimap: { ar: "الخريطة", en: "Map", fr: "Carte", zh: "地图", es: "Mapa" },
  leaveTour: { ar: "إنهاء الجولة", en: "Leave tour", fr: "Quitter la visite", zh: "离开旅程", es: "Salir de la visita" },
  cameraMode: { ar: "زاوية الكاميرا", en: "Camera view", fr: "Vue caméra", zh: "视角", es: "Vista de cámara" },
  modeMap: { ar: "خريطة ثنائية الأبعاد", en: "2D map", fr: "Carte 2D", zh: "2D 地图", es: "Mapa 2D" },
  modeWalk: { ar: "منظور المشي", en: "First-person walk", fr: "Marche à la première personne", zh: "第一人称漫步", es: "Caminata en primera persona" },
  modeGyro: { ar: "نظرة 360° بالجيروسكوب", en: "360° gyroscope look", fr: "Regard 360° gyroscope", zh: "陀螺仪 360° 环视", es: "Mirada 360° con giroscopio" },
  modeVr: { ar: "واقع افتراضي (كاردبورد)", en: "Cardboard VR", fr: "VR Cardboard", zh: "Cardboard VR", es: "VR Cardboard" },
  modeMapDesc: { ar: "منظر علوي كلاسيكي للمدينة", en: "Classic top-down view of the city", fr: "Vue classique de dessus de la cité", zh: "经典的城市俯视图", es: "Vista clásica desde arriba de la ciudad" },
  modeWalkDesc: { ar: "امشِ بين الأعمدة واسحب للنظر", en: "Walk among the pillars, drag to look", fr: "Marchez entre les piliers, glissez pour regarder", zh: "在石柱间漫步，拖动屏幕环顾", es: "Camina entre los pilares y arrastra para mirar" },
  modeGyroDesc: { ar: "حرّك هاتفك لتنظر حولك", en: "Move your phone to look around", fr: "Bougez votre téléphone pour regarder", zh: "转动手机环顾四周", es: "Mueve tu teléfono para mirar alrededor" },
  modeVrDesc: { ar: "شاشة مقسومة لنظارة كاردبورد", en: "Split screen for a Cardboard headset", fr: "Écran partagé pour casque Cardboard", zh: "适用于 Cardboard 头显的分屏", es: "Pantalla dividida para visor Cardboard" },
  loading3d: { ar: "جارٍ تحميل عالم إرم ثلاثي الأبعاد...", en: "Loading the 3D world of Iram...", fr: "Chargement du monde 3D d'Iram...", zh: "正在加载 3D 的伊拉姆世界...", es: "Cargando el mundo 3D de Iram..." },
  gyroDenied: { ar: "تم رفض الوصول إلى مستشعر الحركة", en: "Motion sensor access was denied", fr: "L'accès au capteur de mouvement a été refusé", zh: "运动传感器权限被拒绝", es: "Se denegó el acceso al sensor de movimiento" },
  gyroUnavailable: { ar: "لا يوجد مستشعر حركة، اسحب للنظر", en: "No motion sensor found, drag to look", fr: "Aucun capteur de mouvement, glissez pour regarder", zh: "未检测到运动传感器，请拖动屏幕环顾", es: "No hay sensor de movimiento, arrastra para mirar" },
  webglUnavailable: { ar: "جهازك لا يدعم العرض ثلاثي الأبعاد", en: "Your device does not support 3D rendering", fr: "Votre appareil ne prend pas en charge la 3D", zh: "您的设备不支持 3D 渲染", es: "Tu dispositivo no admite renderizado 3D" },
  dragToLook: { ar: "اسحب الشاشة للنظر حولك", en: "Drag the screen to look around", fr: "Glissez sur l'écran pour regarder", zh: "拖动屏幕环顾四周", es: "Arrastra la pantalla para mirar" },
  gyroHint: { ar: "حرّك هاتفك للنظر في كل الاتجاهات", en: "Move your phone to look in every direction", fr: "Bougez votre téléphone dans toutes les directions", zh: "转动手机向任意方向观看", es: "Mueve tu teléfono en todas direcciones" },
  vrHint: { ar: "ضع الهاتف في نظارة كاردبورد. المس الشاشة للمشي وحدّق للتفاعل", en: "Place your phone in a Cardboard headset. Tap to walk, gaze to interact", fr: "Placez votre téléphone dans le casque. Touchez pour marcher, fixez pour interagir", zh: "将手机放入 Cardboard 头显。轻触行走，注视互动", es: "Coloca el teléfono en el visor. Toca para caminar, mira para interactuar" },
  exitVr: { ar: "الخروج من الواقع الافتراضي", en: "Exit VR", fr: "Quitter la VR", zh: "退出 VR", es: "Salir de VR" },
  autoWalkOn: { ar: "المشي التلقائي: تشغيل", en: "Auto-walk: on", fr: "Marche auto : activée", zh: "自动行走：开", es: "Caminar auto: sí" },
  muteSound: { ar: "كتم الصوت", en: "Mute sound", fr: "Couper le son", zh: "静音", es: "Silenciar sonido" },
  unmuteSound: { ar: "تشغيل الصوت", en: "Unmute sound", fr: "Activer le son", zh: "开启声音", es: "Activar sonido" },
  autoWalkOff: { ar: "المشي التلقائي: إيقاف", en: "Auto-walk: off", fr: "Marche auto : désactivée", zh: "自动行走：关", es: "Caminar auto: no" },
  pointed: { ar: "أشار إلى معلم", en: "pointed at a landmark", fr: "a pointé un monument", zh: "指向了一个地标", es: "señaló un monumento" },
  newDiscovery: { ar: "اكتشاف جديد", en: "New discovery", fr: "Nouvelle découverte", zh: "新发现", es: "Nuevo descubrimiento" },
  alreadyKnown: { ar: "استعرضت هذا من قبل", en: "You have seen this before", fr: "Vous avez déjà vu ceci", zh: "你之前见过这个", es: "Ya has visto esto" },
  close: { ar: "إغلاق", en: "Close", fr: "Fermer", zh: "关闭", es: "Cerrar" },
  approachPoint: { ar: "اقترب من نقطة اكتشاف", en: "Approach a discovery point", fr: "Approchez un point de découverte", zh: "靠近发现点", es: "Acércate a un punto" },
  tourComplete: { ar: "اكتملت الجولة!", en: "Tour complete!", fr: "Visite terminée !", zh: "旅程完成！", es: "¡Visita completa!" },
  tourCompleteDesc: {
    ar: "لقد استكشفت مدينة إرم بالكامل",
    en: "You have fully explored this Iram",
    fr: "Vous avez exploré tout cet Iram",
    zh: "你已完全探索了这座伊拉姆",
    es: "Has explorado por completo este Iram",
  },

  // Profile
  profile: { ar: "الملف", en: "Profile", fr: "Profil", zh: "档案", es: "Perfil" },
  stats: { ar: "الإحصائيات", en: "Statistics", fr: "Statistiques", zh: "统计", es: "Estadísticas" },
  journeys: { ar: "الرحلات", en: "Journeys", fr: "Voyages", zh: "旅程", es: "Viajes" },
  areasDiscovered: { ar: "اكتشافات", en: "Discoveries", fr: "Découvertes", zh: "发现", es: "Descubrimientos" },
  timeExplored: { ar: "وقت الاستكشاف", en: "Time explored", fr: "Temps d'exploration", zh: "探索时间", es: "Tiempo explorado" },
  badges: { ar: "الشارات", en: "Badges", fr: "Badges", zh: "徽章", es: "Insignias" },
  noBadges: { ar: "لا شارات بعد — استكشف لتكسبها", en: "No badges yet — explore to earn them", fr: "Aucun badge — explorez pour les gagner", zh: "还没有徽章——探索以获得", es: "Sin insignias — explora para ganarlas" },
  collection: { ar: "سجل المعرفة", en: "Knowledge log", fr: "Journal du savoir", zh: "知识记录", es: "Registro de saber" },
  locked: { ar: "مقفل", en: "Locked", fr: "Verrouillé", zh: "未解锁", es: "Bloqueado" },

  // Showcase
  showcase: { ar: "السجل", en: "Codex", fr: "Codex", zh: "图鉴", es: "Códice" },
  communityCreations: { ar: "إبداعات المجتمع", en: "Community Creations", fr: "Créations Communautaires", zh: "社区创作", es: "Creaciones Comunitarias" },
  showFeatured: { ar: "المختارة", en: "Featured", fr: "À la Une", zh: "精选", es: "Destacados" },
  filterBy: { ar: "تصفية حسب", en: "Filter by", fr: "Filtrer par", zh: "过滤", es: "Filtrar por" },
  typePattern: { ar: "أنماط", en: "Patterns", fr: "Motifs", zh: "图案", es: "Patrones" },
  typeDiscovery: { ar: "اكتشافات", en: "Discoveries", fr: "Découvertes", zh: "发现", es: "Descubrimientos" },
  typeArchitecture: { ar: "معمار", en: "Architecture", fr: "Architecture", zh: "建筑", es: "Arquitectura" },
  createdBy: { ar: "من إبداع", en: "Created by", fr: "Créé par", zh: "由...创作", es: "Creado por" },
  likes: { ar: "إعجابات", en: "Likes", fr: "J'aime", zh: "喜欢", es: "Me gusta" },
  saved: { ar: "محفوظ", en: "Saved", fr: "Enregistré", zh: "已保存", es: "Guardado" },
  viewCreations: { ar: "عرض الإبداعات", en: "View creations", fr: "Voir les créations", zh: "查看创作", es: "Ver creaciones" },
  noCreations: { ar: "لا توجد إبداعات بعد", en: "No creations yet", fr: "Aucune création", zh: "还没有创作", es: "Sin creaciones aún" },

  // Wallet
  wallet: { ar: "المحفظة", en: "Wallet", fr: "Portefeuille", zh: "钱包", es: "Billetera" },
  piBalance: { ar: "رصيد Pi", en: "Pi Balance", fr: "Solde Pi", zh: "Pi余额", es: "Saldo Pi" },
  nftCollection: { ar: "مجموعة الرموز الرقمية", en: "NFT Collection", fr: "Collection NFT", zh: "NFT收藏", es: "Colección NFT" },
  walletAddress: { ar: "عنوان المحفظة", en: "Wallet Address", fr: "Adresse du Portefeuille", zh: "钱包地址", es: "Dirección de Billetera" },
  transactions: { ar: "المعاملات", en: "Transactions", fr: "Transactions", zh: "交易", es: "Transacciones" },
  transactionHistory: { ar: "سجل المعاملات", en: "Transaction History", fr: "Historique des Transactions", zh: "交易历史", es: "Historial de Transacciones" },
  syncBlockchain: { ar: "مزامنة البلوكتشين", en: "Sync Blockchain", fr: "Synchroniser Blockchain", zh: "同步区块链", es: "Sincronizar Blockchain" },
  syncing: { ar: "جارٍ المزامنة...", en: "Syncing...", fr: "Synchronisation...", zh: "正在同步...", es: "Sincronizando..." },
  synced: { ar: "متزامن", en: "Synced", fr: "Synchronisé", zh: "已同步", es: "Sincronizado" },
  discoveryReward: { ar: "مكافأة اكتشاف", en: "Discovery Reward", fr: "Récompense de Découverte", zh: "发现奖励", es: "Recompensa de Descubrimiento" },
  badgeReward: { ar: "مكافأة شارة", en: "Badge Reward", fr: "Récompense de Badge", zh: "徽章奖励", es: "Recompensa de Insignia" },
  noTransactions: { ar: "لا توجد معاملات بعد", en: "No transactions yet", fr: "Aucune transaction", zh: "还没有交易", es: "Sin transacciones aún" },
  copyAddress: { ar: "نسخ العنوان", en: "Copy address", fr: "Copier l'adresse", zh: "复制地址", es: "Copiar dirección" },
  addressCopied: { ar: "تم النسخ", en: "Copied", fr: "Copié", zh: "已复制", es: "Copiado" },
  pending: { ar: "قيد الانتظار", en: "Pending", fr: "En attente", zh: "待处理", es: "Pendiente" },
  completed: { ar: "مكتمل", en: "Completed", fr: "Terminé", zh: "已完成", es: "Completado" },

  // Settings
  settings: { ar: "الإعدادات", en: "Settings", fr: "Paramètres", zh: "设置", es: "Ajustes" },
  language: { ar: "اللغة", en: "Language", fr: "Langue", zh: "语言", es: "Idioma" },
  sound: { ar: "الأصوات", en: "Sound", fr: "Son", zh: "声音", es: "Sonido" },
  appStudio: { ar: "App Studio", en: "App Studio", fr: "App Studio", zh: "App Studio", es: "App Studio" },
  about: { ar: "عن التطبيق", en: "About", fr: "À propos", zh: "关于", es: "Acerca de" },
  aboutText: {
    ar: "إرم في آر تجربة استكشاف غامرة تعيد إحياء حضارة إرم ذات العماد بمعمار مولّد بالذكاء الاصطناعي.",
    en: "IRAM VR is an immersive exploration experience reviving the civilization of Iram of the Pillars with AI-generated architecture.",
    fr: "IRAM VR est une expérience immersive faisant revivre la civilisation d'Iram aux Piliers avec une architecture générée par IA.",
    zh: "IRAM VR 是一段沉浸式探索体验，以 AI 生成的建筑重现千柱之城伊拉姆的文明。",
    es: "IRAM VR es una experiencia inmersiva que revive la civilización de Iram de los Pilares con arquitectura generada por IA.",
  },

  // Categories
  cat_history: { ar: "التاريخ", en: "History", fr: "Histoire", zh: "历史", es: "Historia" },
  cat_myth: { ar: "الأساطير", en: "Myth", fr: "Mythe", zh: "神话", es: "Mito" },
  cat_architecture: { ar: "العمارة", en: "Architecture", fr: "Architecture", zh: "建筑", es: "Arquitectura" },
  cat_daily: { ar: "الحياة اليومية", en: "Daily life", fr: "Vie quotidienne", zh: "日常生活", es: "Vida diaria" },
  cat_culture: { ar: "الثقافة", en: "Culture", fr: "Culture", zh: "文化", es: "Cultura" },

  // Tiers
  tier_basic: { ar: "مبتدئ", en: "Basic", fr: "Basique", zh: "基础", es: "Básico" },
  tier_intermediate: { ar: "متوسط", en: "Intermediate", fr: "Intermédiaire", zh: "中级", es: "Intermedio" },
  tier_advanced: { ar: "نادر", en: "Rare", fr: "Rare", zh: "稀有", es: "Raro" },

  // Co-op gate puzzles
  gateSealed: { ar: "بوابة مختومة", en: "Sealed gate", fr: "Porte scellée", zh: "封印之门", es: "Puerta sellada" },
  gateOpen: { ar: "البوابة مفتوحة", en: "Gate open", fr: "Porte ouverte", zh: "门已开启", es: "Puerta abierta" },
  gateCoopHint: {
    ar: "قفوا معاً على اللوحتين المتطابقتين",
    en: "Stand together on the two matching plates",
    fr: "Tenez-vous ensemble sur les deux dalles identiques",
    zh: "与同伴同时站在两块相同的石板上",
    es: "Colóquense juntos sobre las dos losas iguales",
  },
  gateSoloHint: {
    ar: "قف على لوحة وسيقف مرشدك الروحي على الأخرى",
    en: "Step on one plate. Your spirit guide takes the other",
    fr: "Posez le pied sur une dalle. Votre guide spirituel prend l'autre",
    zh: "踩上一块石板，灵魂向导会站上另一块",
    es: "Pisa una losa. Tu guía espiritual ocupará la otra",
  },
  gateCharging: { ar: "الرموز تتوهج...", en: "The symbols awaken...", fr: "Les symboles s'éveillent...", zh: "符文正在觉醒...", es: "Los símbolos despiertan..." },
  gateRumbling: { ar: "الحجر يتحرك!", en: "The stone is moving!", fr: "La pierre bouge !", zh: "巨石正在移动！", es: "¡La piedra se mueve!" },
  platesLit: { ar: "اللوحات", en: "Plates", fr: "Dalles", zh: "石板", es: "Losas" },
  spiritGuide: { ar: "المرشد الروحي", en: "Spirit guide", fr: "Guide spirituel", zh: "灵魂向导", es: "Guía espiritual" },
  gatesOpened: { ar: "البوابات المفتوحة", en: "Gates opened", fr: "Portes ouvertes", zh: "已开启的门", es: "Puertas abiertas" },
  rareLoreCard: { ar: "بطاقة معرفة نادرة", en: "Rare lore card", fr: "Carte de savoir rare", zh: "稀有传说卡", es: "Carta de saber rara" },
  teamProgressBoost: { ar: "تقدّم الفريق +1", en: "Team progress +1", fr: "Progression d'équipe +1", zh: "团队进度 +1", es: "Progreso del equipo +1" },
  sharedWithTeam: { ar: "مشتركة مع الفريق", en: "Shared with the team", fr: "Partagée avec l'équipe", zh: "与团队共享", es: "Compartida con el equipo" },
  gateSolvedToast: { ar: "فُتحت البوابة!", en: "The gate is open!", fr: "La porte est ouverte !", zh: "大门开启了！", es: "¡La puerta se ha abierto!" },
  guideJoined: { ar: "المرشد الروحي وقف على اللوحة الثانية", en: "Your spirit guide stepped on the second plate", fr: "Votre guide spirituel est sur la seconde dalle", zh: "灵魂向导已站上第二块石板", es: "Tu guía espiritual pisó la segunda losa" },

  // Rank & mastery
  rank: { ar: "الرتبة", en: "Rank", fr: "Rang", zh: "等级", es: "Rango" },
  rankProgress: { ar: "التقدّم نحو الرتبة التالية", en: "Progress to next rank", fr: "Progression vers le rang suivant", zh: "距下一等级", es: "Progreso al siguiente rango" },
  rankMax: { ar: "بلغت أعلى رتبة", en: "Highest rank reached", fr: "Rang maximal atteint", zh: "已达最高等级", es: "Rango máximo alcanzado" },
  rankUp: { ar: "ترقية! رتبتك الآن", en: "Rank up! You are now", fr: "Promotion ! Vous êtes", zh: "晋升！你现在是", es: "¡Ascenso! Ahora eres" },
  zones: { ar: "المناطق التاريخية", en: "Historical zones", fr: "Zones historiques", zh: "历史区域", es: "Zonas históricas" },
  zoneUnlocked: { ar: "مفتوحة", en: "Unlocked", fr: "Débloquée", zh: "已解锁", es: "Desbloqueada" },
  zoneRequires: { ar: "تتطلب رتبة", en: "Requires rank", fr: "Requiert le rang", zh: "需要等级", es: "Requiere rango" },
  zoneSealed: { ar: "منطقة مغلقة، ارتقِ برتبتك لفتحها", en: "Sealed zone. Raise your rank to enter", fr: "Zone scellée. Montez en rang pour entrer", zh: "区域已封印，提升等级后进入", es: "Zona sellada. Sube de rango para entrar" },
  zoneHeart: { ar: "ختم الحارس الذهبي", en: "Golden Guardian seal", fr: "Sceau d'or du Gardien", zh: "守护者金印", es: "Sello dorado del Guardián" },
  discoveriesCount: { ar: "اكتشافات", en: "discoveries", fr: "découvertes", zh: "项发现", es: "descubrimientos" },

  // Narration
  narrationPlay: { ar: "استمع إلى الرواية", en: "Listen to narration", fr: "Écouter la narration", zh: "收听解说", es: "Escuchar narración" },
  narrationPause: { ar: "إيقاف مؤقت", en: "Pause", fr: "Pause", zh: "暂停", es: "Pausa" },
  narrationResume: { ar: "متابعة", en: "Resume", fr: "Reprendre", zh: "继续", es: "Continuar" },
  narrationNoVoice: {
    ar: "لا يتوفر صوت عربي على جهازك، قد يختلف النطق",
    en: "No matching voice on this device, pronunciation may differ",
    fr: "Aucune voix correspondante sur cet appareil, la prononciation peut varier",
    zh: "此设备没有匹配的语音，发音可能不同",
    es: "No hay una voz coincidente en este dispositivo, la pronunciación puede variar",
  },

  // Codex
  codexTitle: { ar: "سجل الآثار", en: "Archaeological Codex", fr: "Codex archéologique", zh: "考古图鉴", es: "Códice arqueológico" },
  codexArtifacts: { ar: "القطع الأثرية", en: "Artifacts", fr: "Artefacts", zh: "文物", es: "Artefactos" },
  codexManuscripts: { ar: "المخطوطات", en: "Manuscripts", fr: "Manuscrits", zh: "手稿", es: "Manuscritos" },
  codexRecords: { ar: "سجلات الفريق", en: "Team records", fr: "Archives d'équipe", zh: "团队记录", es: "Registros" },
  codexCommunity: { ar: "المجتمع", en: "Community", fr: "Communauté", zh: "社区", es: "Comunidad" },
  codexEmptyArtifacts: { ar: "اكتشف نقاط المعرفة في المدينة لتملأ سجلك", en: "Find discovery points in the city to fill your codex", fr: "Trouvez des points de découverte pour remplir votre codex", zh: "在城市中发现知识点以充实图鉴", es: "Encuentra puntos de descubrimiento para llenar tu códice" },
  codexEmptyManuscripts: { ar: "افتح بوابات الألغاز للحصول على مخطوطات نادرة", en: "Open puzzle gates to earn rare manuscripts", fr: "Ouvrez les portes énigmes pour obtenir des manuscrits rares", zh: "开启谜题之门以获得稀有手稿", es: "Abre las puertas-enigma para obtener manuscritos raros" },
  codexNoGates: { ar: "لم تُفتح أي بوابة بعد", en: "No gates opened yet", fr: "Aucune porte ouverte pour l'instant", zh: "尚未开启任何大门", es: "Aún no has abierto ninguna puerta" },
  codexGateRecords: { ar: "إنجازات البوابات", en: "Gate completions", fr: "Portes ouvertes", zh: "开门记录", es: "Puertas abiertas" },
  codexSolo: { ar: "منفرد مع المرشد", en: "Solo with guide", fr: "Seul avec le guide", zh: "与向导单人", es: "En solitario con guía" },
  codexTeamOf: { ar: "فريق من", en: "Team of", fr: "Équipe de", zh: "团队人数", es: "Equipo de" },
  codexSummary: { ar: "ملخص رحلتك", en: "Your expedition summary", fr: "Résumé de votre expédition", zh: "你的探索摘要", es: "Resumen de tu expedición" },
  codexShare: { ar: "مشاركة الملخص", en: "Share summary", fr: "Partager le résumé", zh: "分享摘要", es: "Compartir resumen" },
  codexCopied: { ar: "تم نسخ الملخص", en: "Summary copied", fr: "Résumé copié", zh: "摘要已复制", es: "Resumen copiado" },
  codexViewAll: { ar: "افتح سجل الآثار", en: "Open the Codex", fr: "Ouvrir le Codex", zh: "打开图鉴", es: "Abrir el Códice" },
  codexShareLine: { ar: "في IRAM VR اكتشفت", en: "In IRAM VR I unlocked", fr: "Dans IRAM VR j'ai débloqué", zh: "在 IRAM VR 中我解锁了", es: "En IRAM VR desbloqueé" },
  artifactsWord: { ar: "قطعة", en: "artifacts", fr: "artefacts", zh: "件文物", es: "artefactos" },
  manuscriptsWord: { ar: "مخطوطة", en: "manuscripts", fr: "manuscrits", zh: "份手稿", es: "manuscritos" },
  gatesWord: { ar: "بوابة", en: "gates", fr: "portes", zh: "扇门", es: "puertas" },

  storageWarn: {
    ar: "تعذّر حفظ تقدمك الآن، سنحاول مجدداً",
    en: "Couldn't save your progress right now, retrying",
    fr: "Impossible de sauvegarder maintenant, nouvelle tentative",
    zh: "暂时无法保存进度，正在重试",
    es: "No se pudo guardar ahora, reintentando",
  },
}

export function makeT(lang: Lang) {
  return (key: string): string => {
    const row = DICT[key]
    if (!row) return key
    return row[lang] ?? row.en ?? key
  }
}

export type TFn = (key: string) => string
