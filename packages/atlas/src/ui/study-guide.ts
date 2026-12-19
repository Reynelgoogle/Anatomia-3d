/*!
 * SPDX-License-Identifier: CPAL-1.0
 */
import type { AtlasCatalog } from '../core/catalog/catalog.js';
import type { IndexedStructure } from '../core/catalog/structure-index.js';
import type { Lang } from '../schema/index.js';
import type { UiLang } from './i18n.js';

export interface StudyGuideInfo {
  readonly summary: string;
  readonly functionText: string;
  readonly relationsText: string;
  readonly clinicalNote?: string;
}

type LocText = Record<UiLang, string>;

interface StudyTopic {
  readonly match: (id: string) => boolean;
  readonly summary: LocText;
  readonly functionText: LocText;
  readonly relationsText?: LocText;
  readonly clinicalNote?: LocText;
}

const TOPICS: readonly StudyTopic[] = [
  {
    match: (id) => id === 'visceral.heart' || id.startsWith('cardiovascular.heart') || /atrium|ventricle|valve_of_heart|tricuspid|mitral|aortic_valve|pulmonary_valve|coronary/.test(id),
    summary: {
      es: 'Órgano muscular hueco de cuatro cavidades situado en el mediastino medio, rodeado por el pericardio.',
      en: 'Hollow four-chambered muscular organ located in the middle mediastinum inside the pericardial sac.',
      uk: 'Порожнистий чотирикамерний м’язовий орган у середньому середостінні, оточений перикардом.',
    },
    functionText: {
      es: 'Impulsa la sangre desoxigenada hacia los pulmones (circulación menor) y la sangre oxigenada hacia todo el organismo (circulación sistémica) mediante ciclos rítmicos de sístole y diástole.',
      en: 'Pumps deoxygenated blood to the lungs (pulmonary circuit) and oxygenated blood throughout the body (systemic circuit) via rhythmic systole and diastole.',
      uk: 'Перекачує венозну кров до легень (мале коло) та артеріальну кров до всього організму (велике коло) завдяки ритмічним циклам систоли й діастоли.',
    },
    relationsText: {
      es: 'Se sitúa entre ambos pulmones, posterior al esternón y superior al centro tendinoso del diafragma.',
      en: 'Positioned between both lungs, posterior to the sternum and resting on the central tendon of the diaphragm.',
      uk: 'Розташоване між обома легенями, позаду груднини й на сухожилковому центрі діафрагми.',
    },
    clinicalNote: {
      es: 'La irrigación depende de las arterias coronarias derecha e izquierda; su obstrucción produce isquemia o infarto de miocardio.',
      en: 'Myocardial perfusion relies on the left and right coronary arteries; occlusion causes ischemia or myocardial infarction.',
      uk: 'Кровопостачання забезпечують ліва і права вінцеві артерії; їхня оклюзія спричиняє ішемію або інфаркт міокарда.',
    },
  },
  {
    match: (id) => id.includes('aorta'),
    summary: {
      es: 'Principal tronco arterial elástico del cuerpo humano, originado en el ventrículo izquierdo del corazón.',
      en: 'The body’s largest elastic arterial trunk, arising directly from the left ventricle of the heart.',
      uk: 'Головний еластичний артеріальний стовбур організму, що виходить із лівого шлуночка серця.',
    },
    functionText: {
      es: 'Distribuye sangre oxigenada a alta presión hacia la cabeza, los miembros y todas las vísceras torácicas y abdominopélvicas, amortiguando el pulso ventricular.',
      en: 'Distributes high-pressure oxygenated blood to the head, limbs, and all thoracic/abdominopelvic organs while damping ventricular pressure waves.',
      uk: 'Розподіляє збагачену киснем кров під високим тиском до голови, кінцівок і внутрішніх органів, згладжуючи пульсові коливання.',
    },
    clinicalNote: {
      es: 'Sus segmentos anatómicos clave son aorta ascendente, cayado aórtico, aorta torácica y aorta abdominal (bifurcación en L4).',
      en: 'Key divisions include ascending aorta, aortic arch, thoracic aorta, and abdominal aorta (bifurcating around L4).',
      uk: 'Основні відділи: висхідна аорта, дуга аорти, грудна та черевна аорта (біфуркація на рівні L4).',
    },
  },
  {
    match: (id) => id.includes('vena_cava'),
    summary: {
      es: 'Gran tronco venoso que recoge el retorno sistémico hacia la aurícula derecha del corazón.',
      en: 'Major venous trunk returning systemic deoxygenated blood directly into the right atrium.',
      uk: 'Магістральна венозна судина, що збирає кров із великого кола кровообігу до правого передсердя.',
    },
    functionText: {
      es: 'Conduce la sangre venosa de la mitad superior (VCS) o inferior (VCI) del cuerpo sin interposición de válvulas centrales hasta el corazón derecho.',
      en: 'Returns venous blood from the upper body (SVC) or lower body and viscera (IVC) directly to the right heart.',
      uk: 'Повертає венозну кров із верхньої (ВПВ) або нижньої (НПВ) половини тіла безпосередньо до правого передсердя.',
    },
  },
  {
    match: (id) => id.includes('female_external_genitalia') || id.includes('vulva') || id.includes('urogenital_region'),
    summary: {
      es: 'Conjunto de estructuras genitales externas del periné anterior que protegen los orificios uretral y vaginal.',
      en: 'External genital complex of the anterior perineum protecting the urethral and vaginal openings.',
      uk: 'Комплекс зовнішніх статевих органів передньої промежини, що захищає вхід до сечівника та піхви.',
    },
    functionText: {
      es: 'Integra tejido eréctil sensitivo, pliegues mucocutáneos lubricantes y protección mecánica para el vestíbulo vaginal y el meato uretral externo.',
      en: 'Provides sensory erectile tissue, protective mucocutaneous folds, lubrication, and anatomical shielding for the vestibule and external urethral meatus.',
      uk: 'Поєднує чутливу еректильну тканину, захисні шкірно-слизові складки та змащення для присінка піхви й зовнішнього вічка сечівника.',
    },
  },
  {
    match: (id) => id === 'visceral.mons_pubis',
    summary: {
      es: 'Prominencia redondeada de tejido adiposo subcutáneo situada anterior a la sínfisis del pubis.',
      en: 'Rounded cushion of subcutaneous adipose tissue lying anterior to the pubic symphysis.',
      uk: 'Округле підвищення підшкірної жирової клітковини попереду лобкового симфізу.',
    },
    functionText: {
      es: 'Amortigua la sínfisis púbica ante impactos mecánicos y continúa inferiormente con ambos labios mayores de la vulva.',
      en: 'Cushions the pubic symphysis against mechanical impact and continues inferiorly into the labia majora.',
      uk: 'Амортизує ділянку лобкового симфізу та донизу переходить у великі статеві губи.',
    },
  },
  {
    match: (id) => id.startsWith('visceral.labium_majus'),
    summary: {
      es: 'Pliegues cutáneos longitudinales externos ricos en tejido adiposo que delimitan lateralmente la hendidura pudenda.',
      en: 'Paired outer longitudinal cutaneous folds rich in adipose tissue bordering the pudendal cleft laterally.',
      uk: 'Парні зовнішні поздовжні шкірні складки з багатою жировою тканиною, що обмежують статеву щілину.',
    },
    functionText: {
      es: 'Protegen los labios menores, el clítoris y el vestíbulo vaginal; son homólogos embriológicos del escroto.',
      en: 'Shield the labia minora, clitoris, and vaginal vestibule; embryologically homologous to the male scrotum.',
      uk: 'Захищають малі статеві губи, клітор і присінок піхви; ембріологічно гомологічні калитці.',
    },
  },
  {
    match: (id) => id.startsWith('visceral.labium_minus'),
    summary: {
      es: 'Pliegues mucocutáneos delgados y altamente vascularizados desprovistos de grasa, mediales a los labios mayores.',
      en: 'Thin, richly vascularized fat-free mucocutaneous folds lying medial to the labia majora.',
      uk: 'Тонкі, рясно васкуляризовані безжирові складки медіальніше великих статевих губ.',
    },
    functionText: {
      es: 'Enmarcan el vestíbulo vaginal y se bifurcan anteriormente para formar el prepucio y el frenillo del clítoris.',
      en: 'Frame the vestibule of the vagina and split anteriorly to form the prepuce and frenulum of the clitoris.',
      uk: 'Обрамлюють присінок піхви та спереду розгалужуються, утворюючи крайню плоть і вуздечку клітора.',
    },
  },
  {
    match: (id) => id === 'visceral.clitoris',
    summary: {
      es: 'Órgano eréctil compuesto por glande expuesto, prepucio, cuerpo y pilares internos fijados a las ramas isquiopubianas.',
      en: 'Erectile sensory organ comprising an exposed glans, prepuce, body, and paired crura anchored to the ischiopubic rami.',
      uk: 'Еректильний чутливий орган, що складається з голівки, крайньої плоті, тіла та парних ніжок, прикріплених до сідничо-лобкових гілок.',
    },
    functionText: {
      es: 'Estructura especializada de máxima densidad sensitiva somática e inervación a través del nervio dorsal del clítoris (ramo del nervio pudendo).',
      en: 'Specialized organ with dense sensory innervation conveyed via the dorsal nerve of the clitoris (pudendal branch).',
      uk: 'Спеціалізований орган високої чутливості, інервований тильним нервом клітора (гілка соромітного нерва).',
    },
  },
  {
    match: (id) => id === 'visceral.glans_of_clitoris',
    summary: {
      es: 'Extremo distal redondeado y visible del clítoris, cubierto por mucosa rica en terminaciones nerviosas sensitivas.',
      en: 'Rounded visible distal tip of the clitoris covered by thin epithelium richly supplied with sensory nerve endings.',
      uk: 'Округла видима дистальна верхівка клітора, вкрита слизовою з високою щільністю чутливих рецепторів.',
    },
    functionText: {
      es: 'Concentra la sensibilidad táctil y erógena del órgano; recibe fibras de los nervios dorsales del clítoris (S2–S4).',
      en: 'Serves as the primary sensory zone of the clitoris, innervated by the paired dorsal nerves of the clitoris (S2–S4).',
      uk: 'Забезпечує провідну тактильну чутливість клітора через парні тильні нерви клітора (S2–S4).',
    },
    relationsText: {
      es: 'Se ubica en el ángulo anterior del vestíbulo vaginal, protegido superiormente por el prepucio y unido inferiormente al frenillo de los labios menores.',
      en: 'Lies at the anterior angle of the vaginal vestibule, hooded superiorly by the prepuce and joined inferiorly by the frenulum of the labia minora.',
      uk: 'Розташована в передньому куті присінка піхви, зверху прикрита крайньою плоттю, знизу з’єднана з вуздечкою малих статевих губ.',
    },
  },
  {
    match: (id) => id === 'visceral.prepuce_of_clitoris',
    summary: {
      es: 'Pliegue mucocutáneo en capuchón formado por la fusión anterior de las hojas laterales de los labios menores.',
      en: 'Hood-like mucocutaneous fold formed where the lateral divisions of the labia minora unite anteriorly.',
      uk: 'Капюшоноподібна шкірно-слизова складка, утворена переднім злиттям бічних ніжок малих статевих губ.',
    },
    functionText: {
      es: 'Protege mecánicamente el glande del clítoris frente a la fricción directa y mantiene su superficie húmeda y sensible.',
      en: 'Shields the glans of the clitoris from direct mechanical friction while preserving mucosal moisture and sensitivity.',
      uk: 'Захищає голівку клітора від механічного тертя та підтримує зволоження й чутливість слизової.',
    },
  },
  {
    match: (id) => id === 'visceral.body_of_clitoris',
    summary: {
      es: 'Porción cilíndrica media del clítoris formada por la unión de ambos cuerpos cavernosos rodeados por la túnica albugínea.',
      en: 'Median cylindrical shaft of the clitoris formed by the fusion of paired corpora cavernosa within a fibrous tunica albuginea.',
      uk: 'Серединна циліндрична частина клітора, сформована злиттям печеристих тіл у фіброзній білковій оболонці.',
    },
    functionText: {
      es: 'Se angula inferiormente formando la rodilla del clítoris y se ingurgita con sangre arterial durante la excitación.',
      en: 'Curves inferiorly at the clitoral knee toward the glans and engorges with arterial blood during arousal.',
      uk: 'Вигинається донизу, формуючи коліно клітора, та наповнюється артеріальною кров’ю під час збудження.',
    },
    relationsText: {
      es: 'Se encuentra inmediatamente inferior a la sínfisis del pubis y está recorrido dorsalmente por los vasos y nervios dorsales del clítoris.',
      en: 'Positioned immediately inferior to the pubic symphysis, carrying the dorsal vessels and nerves along its dorsal aspect.',
      uk: 'Залягає безпосередньо під лобковим симфізом; по спинці проходять тильні судини та нерви клітора.',
    },
  },
  {
    match: (id) => id.startsWith('visceral.crus_of_clitoris'),
    summary: {
      es: 'Prolongación posterior par de tejido cavernoso que fija el clítoris a la rama isquiopubiana correspondiente.',
      en: 'Paired posterior extension of cavernous erectile tissue anchoring the clitoris to the ipsilateral ischiopubic ramus.',
      uk: 'Парний задній відросток печеристої тканини, що фіксує клітор до відповідної сідничо-лобкової гілки.',
    },
    functionText: {
      es: 'Aporta estabilidad estructural profunda al cuerpo del clítoris y está envuelto por el músculo isquiocavernoso, que ayuda a mantener la turgencia.',
      en: 'Provides deep structural anchorage for the clitoral body and is wrapped by the ischiocavernosus muscle to sustain engorgement.',
      uk: 'Забезпечує глибоку фіксацію тіла клітора та охоплюється сіднично-печеристим м’язом для підтримання наповнення.',
    },
  },
  {
    match: (id) => id.startsWith('visceral.greater_vestibular_gland'),
    summary: {
      es: 'Glándula mucosa par (de Bartolino) del tamaño de un guisante situada posterolateralmente al introito vaginal.',
      en: 'Paired pea-sized mucous gland (Bartholin gland) positioned posterolateral to the vaginal introitus.',
      uk: 'Парна слизова залоза (бартолінова) розміром із горошину, розташована задньобічно від входу в піхву.',
    },
    functionText: {
      es: 'Secreta moco lubricante hacia el vestíbulo vaginal mediante un conducto que desemboca a las 4–5 y 7–8 horas; homóloga de las glándulas bulbouretrales masculinas.',
      en: 'Secretes lubricating mucus into the vaginal vestibule (opening at 4–5 and 7–8 o’clock); homologous to the male bulbourethral glands.',
      uk: 'Виділяє змащувальний слиз у присінок піхви; ембріологічно гомологічна цибулинно-сечівниковим залозам чоловіка.',
    },
    clinicalNote: {
      es: 'La obstrucción de su conducto excretor puede originar un quiste o absceso de la glándula de Bartolino.',
      en: 'Blockage of its excretory duct can produce a Bartholin gland cyst or painful abscess.',
      uk: 'Закупорювання вивідної протоки може спричинити кісту або абсцес бартолінової залози.',
    },
  },
  {
    match: (id) => id.startsWith('visceral.paraurethral_gland'),
    summary: {
      es: 'Glándula exocrina par (de Skene) situada a ambos lados de la uretra femenina distal en la pared vaginal anterior.',
      en: 'Paired exocrine gland (Skene gland) flanking the distal female urethra along the anterior vaginal wall.',
      uk: 'Парна залоза (Скіна), що розташована обабіч дистального відділу жіночого сечівника в передній стінці піхви.',
    },
    functionText: {
      es: 'Secreta fluido lubricante y antimicrobiano cerca del meato uretral externo; representa el homólogo embriológico femenino de la próstata.',
      en: 'Produces lubricating fluid draining near the external urethral meatus; embryologically homologous to the male prostate.',
      uk: 'Виділяє захисний секрет біля зовнішнього отвору сечівника; є ембріологічним гомологом передміхурової залози.',
    },
  },
  {
    match: (id) => id === 'visceral.female_uterine_ligaments',
    summary: {
      es: 'Sistema de pliegues peritoneales y condensaciones fibromusculares que sostienen el útero, las trompas y los ovarios dentro de la pelvis menor.',
      en: 'System of peritoneal folds and fibromuscular condensations suspending and stabilizing the uterus, tubes, and ovaries in the lesser pelvis.',
      uk: 'Комплекс очеревинних складок і фіброзно-м’язових зв’язок, що фіксують матку, труби та яєчники в малому тазі.',
    },
    functionText: {
      es: 'Mantiene la anteversión/anteflexión fisiológica uterina y conduce los paquetes neurovasculares ováricos y uterinos.',
      en: 'Maintains normal uterine anteversion/anteflexion and transmits ovarian and uterine neurovascular bundles.',
      uk: 'Підтримує фізіологічне положення матки та проводить судинно-нервові пучки до органів малого таза.',
    },
  },
  {
    match: (id) => id.startsWith('visceral.broad_ligament'),
    summary: {
      es: 'Doble hoja peritoneal coronal que se extiende desde los bordes laterales del útero hasta la pared lateral de la pelvis.',
      en: 'Coronal double-layered peritoneal fold draping from the lateral uterine margins to the lateral pelvic wall.',
      uk: 'Подвійна складка очеревини, що тягнеться від бічних країв матки до бічної стінки таза.',
    },
    functionText: {
      es: 'Se subdivide en mesometrio, mesosálpinx y mesovario; envuelve y protege los vasos uterinos, ligamentos redondos, trompas y uréteres en su base.',
      en: 'Subdivided into mesometrium, mesosalpinx, and mesovarium; conveys uterine vessels, round ligaments, and suspends the uterine tubes.',
      uk: 'Поділяється на мезометрій, мезосальпінкс і мезоварій; охоплює маткові судини, труби та круглу зв’язку.',
    },
  },
  {
    match: (id) => id.startsWith('visceral.round_ligament_of_uterus'),
    summary: {
      es: 'Cordón fibromuscular par que se origina en el ángulo tubárico del útero y desciende hacia el conducto inguinal.',
      en: 'Paired fibromuscular cord extending from each uterine cornu anterolaterally through the inguinal canal.',
      uk: 'Парний фіброзно-м’язовий тяж від рогу матки до пахвинного каналу.',
    },
    functionText: {
      es: 'Tracciona anteriormente del fondo uterino para mantener su posición de anteversión y termina en el tejido subcutáneo del labio mayor.',
      en: 'Helps maintain anterior tilt (anteversion) of the uterine fundus and terminates in the subcutaneous tissue of the labium majus.',
      uk: 'Допомагає утримувати тіло матки в антеверзії та закінчується в тканині великої статевої губи.',
    },
    clinicalNote: {
      es: 'Durante el embarazo, su estiramiento rápido puede provocar el dolor pélvico agudo conocido como dolor del ligamento redondo.',
      en: 'Rapid stretching during pregnancy can cause characteristic sharp groin discomfort (round ligament pain).',
      uk: 'Швидке розтягнення під час вагітності може спричиняти біль у пахвинній ділянці.',
    },
  },
  {
    match: (id) => id.startsWith('visceral.ovarian_ligament'),
    summary: {
      es: 'Ligamento fibromuscular corto que conecta el polo medial del ovario con la cara lateral del útero inferior a la trompa.',
      en: 'Short fibromuscular band connecting the medial pole of the ovary to the lateral uterus just inferior to the uterine tube.',
      uk: 'Коротка фіброзно-м’язова зв’язка між медіальним полюсом яєчника та боковою стінкою матки.',
    },
    functionText: {
      es: 'Estabiliza el ovario junto al útero y forma el trayecto de las ramas anastomóticas entre las arterias ovárica y uterina.',
      en: 'Tethers the ovary to the uterus and carries anastomotic branches between the ovarian and uterine arteries.',
      uk: 'Фіксує яєчник до матки та містить анастомози між яєчниковою і матковою артеріями.',
    },
  },
  {
    match: (id) => id.startsWith('visceral.suspensory_ligament_of_ovary'),
    summary: {
      es: 'Pliegue peritoneal (ligamento infundibulopélvico) que une el polo lateral del ovario con la pared lateral pélvica.',
      en: 'Peritoneal fold (infundibulopelvic ligament) extending from the lateral pole of the ovary toward the pelvic brim.',
      uk: 'Очеревинна складка (лійко-тазова зв’язка) від латерального полюса яєчника до стінки таза.',
    },
    functionText: {
      es: 'Aloja y conduce la arteria y vena ováricas, nervios y vasos linfáticos hacia y desde el ovario.',
      en: 'Encloses and transmits the ovarian artery, ovarian vein, autonomic nerves, and lymphatics supplying the ovary.',
      uk: 'Містить яєчникову артерію, вену, лімфатичні судини та нерви яєчника.',
    },
    clinicalNote: {
      es: 'Referencia quirúrgica clave en ooforectomía por la cercanía del uréter al cruzar los vasos ilíacos.',
      en: 'Key surgical landmark during oophorectomy due to the close proximity of the ureter crossing the pelvic brim.',
      uk: 'Важливий хірургічний орієнтир під час оофоректомії через близьке розташування сечоводу.',
    },
  },
  {
    match: (id) => id.startsWith('visceral.uterosacral_ligament'),
    summary: {
      es: 'Banda fibromuscular par que se extiende desde la cara posterior del cuello uterino hasta el sacro (S2–S3).',
      en: 'Paired fibromuscular band running from the posterior supravaginal cervix laterally around the rectum to the sacrum (S2–S3).',
      uk: 'Парна фіброзно-м’язова зв’язка від задньої поверхні шийки матки до крижової кістки (S2–S3).',
    },
    functionText: {
      es: 'Tracciona posteriormente del cérvix para mantener la anteversión uterina y aporta soporte de nivel I contra el prolapso de órganos pélvicos.',
      en: 'Pulls the cervix posteriorly to maintain anteversion and provides primary Level I apical support against pelvic organ prolapse.',
      uk: 'Утримує шийку матки ззаду, підтримує антеверзію та запобігає пролапсу тазових органів.',
    },
  },
  {
    match: (id) => id.startsWith('visceral.cardinal_ligament'),
    summary: {
      es: 'Condensación densa de tejido conectivo endopélvico (de Mackenrodt o cervical transverso) en la base del ligamento ancho.',
      en: 'Dense condensation of endopelvic fascia (Mackenrodt / transverse cervical ligament) at the base of the broad ligament.',
      uk: 'Щільне ущільнення тазової фасції (Маккенродта) біля основи широкої зв’язки матки.',
    },
    functionText: {
      es: 'Constituye el principal sostén lateral pasivo del cuello uterino y la cúpula vaginal; contiene el pedículo vascular uterino.',
      en: 'Provides the primary passive lateral support of the cervix and upper vagina while enclosing the uterine vessels.',
      uk: 'Головна бічна пасивна опора шийки матки й склепіння піхви; містить маткові судини.',
    },
  },
  {
    match: (id) => id === 'cardiovascular.female_reproductive_vessels',
    summary: {
      es: 'Red vascular pélvica y gonadal dedicada a la irrigación y el drenaje del útero, ovarios, trompas, vagina y clítoris.',
      en: 'Specialized pelvic and gonadal vascular network supplying and draining the uterus, ovaries, tubes, vagina, and clitoris.',
      uk: 'Судинна мережа малого таза й гонад, що забезпечує кровопостачання матки, яєчників, труб, піхви та клітора.',
    },
    functionText: {
      es: 'Combina ramas de la ilíaca interna (uterina, vaginal, pudenda interna) con vasos gonadales directos desde la aorta abdominal, VCI y vena renal izquierda.',
      en: 'Combines internal iliac branches (uterine, vaginal, internal pudendal) with gonadal vessels arising from the aorta, IVC, and left renal vein.',
      uk: 'Поєднує гілки внутрішньої клубової артерії з гонадними судинами від черевної аорти, НПВ і лівої ниркової вени.',
    },
  },
  {
    match: (id) => id.startsWith('cardiovascular.uterine_artery'),
    summary: {
      es: 'Principal arteria del útero (malla anatómica HRA Visible Human Female), rama del tronco anterior de la arteria ilíaca interna.',
      en: 'Primary artery supplying the uterus (real HRA Visible Human Female mesh), arising from the anterior division of the internal iliac artery.',
      uk: 'Головна артерія матки (модель HRA Visible Human Female), гілка переднього стовбура внутрішньої клубової артерії.',
    },
    functionText: {
      es: 'Recorre la base del ligamento ancho hacia el istmo uterino y asciende de forma tortuosa por el borde lateral irrigando miometrio, cérvix, vagina superior y trompas.',
      en: 'Traverses the base of the broad ligament to the uterine isthmus and ascends along the lateral border supplying myometrium, cervix, upper vagina, and tubes.',
      uk: 'Проходить в основі широкої зв’язки до шийки й піднімається вздовж бічного краю матки, живлячи міометрій, шийку й труби.',
    },
    relationsText: {
      es: 'Discurre medialmente dentro del ligamento cardinal y se anastomosa superiormente con las ramas tubárica y ovárica.',
      en: 'Courses medially through the cardinal ligament and anastomoses superiorly with the ovarian and tubal arterial branches.',
      uk: 'Прямує медіально в кардинальній зв’язці й анастомозує з гілками яєчникової артерії.',
    },
    clinicalNote: {
      es: 'Regla quirúrgica clásica ("agua bajo el puente"): la arteria uterina cruza por encima (anterior y superior) del uréter a ~1,5–2 cm lateral del cuello uterino.',
      en: 'Classic surgical rule ("water under the bridge"): the uterine artery crosses superior and anterior to the ureter ~1.5–2 cm lateral to the cervix.',
      uk: 'Класичне хірургічне правило («вода під мостом»): маткова артерія перетинає сечовід зверху й спереду на відстані ~1,5–2 см від шийки матки.',
    },
  },
  {
    match: (id) => id.startsWith('cardiovascular.uterine_vein'),
    summary: {
      es: 'Vena satélite par (malla HRA Visible Human Female) originada en el plexo venoso uterino en los bordes laterales del útero.',
      en: 'Paired satellite vein (real HRA Visible Human Female mesh) arising from the uterine venous plexus along the lateral uterus.',
      uk: 'Парна вена (модель HRA Visible Human Female), що виходить із маткового венозного сплетення.',
    },
    functionText: {
      es: 'Drena la sangre venosa del útero, cérvix y cúpula vaginal a través del ligamento cardinal hacia la vena ilíaca interna.',
      en: 'Drains venous blood from the uterus, cervix, and upper vagina through the cardinal ligament into the internal iliac vein.',
      uk: 'Відводить венозну кров від матки, шийки та верхньої частини піхви у внутрішню клубову вену.',
    },
  },
  {
    match: (id) => id.startsWith('cardiovascular.ovarian_artery'),
    summary: {
      es: 'Arteria gonadal larga y par originada directamente de la cara anterolateral de la aorta abdominal a nivel de L2.',
      en: 'Paired long gonadal artery arising directly from the anterolateral abdominal aorta near L2.',
      uk: 'Парна довга гонадна артерія, що відходить безпосередньо від передньобічної стінки черевної аорти на рівні L2.',
    },
    functionText: {
      es: 'Desciende por el retroperitoneo, cruza el borde pélvico dentro del ligamento suspensorio del ovario e irriga el ovario y la porción ampular/fimbriada de la trompa.',
      en: 'Descends retroperitoneally inside the suspensory ligament of the ovary to perfuse the ovary and lateral uterine tube.',
      uk: 'Спускається заочеревинно в підвішувальній зв’язці яєчника та живить яєчник і ампулу маткової труби.',
    },
  },
  {
    match: (id) => id.startsWith('cardiovascular.ovarian_vein'),
    summary: {
      es: 'Vena gonadal par formada a partir del plexo pampiniforme que rodea el ovario y asciende junto a la arteria ovárica.',
      en: 'Paired gonadal vein arising from the pampiniform venous plexus of the ovary and ascending alongside the ovarian artery.',
      uk: 'Парна гонадна вена, що формується з лозоподібного сплетення яєчника.',
    },
    functionText: {
      es: 'Presenta drenaje asimétrico característico: la vena ovárica derecha drena directamente en la vena cava inferior y la izquierda en la vena renal izquierda.',
      en: 'Exhibits classic asymmetric drainage: the right empties into the inferior vena cava while the left drains into the left renal vein.',
      uk: 'Має асиметричний відтік: права впадає в нижню порожнисту вену, а ліва — у ліву ниркову вену.',
    },
  },
  {
    match: (id) => id.startsWith('cardiovascular.vaginal_artery'),
    summary: {
      es: 'Arteria pélvica par que suele originarse de la división anterior de la ilíaca interna o como rama de la arteria uterina.',
      en: 'Paired pelvic artery arising from the anterior internal iliac division or branching directly from the uterine artery.',
      uk: 'Парна артерія таза, гілка переднього стовбура внутрішньої клубової або маткової артерії.',
    },
    functionText: {
      es: 'Irriga las paredes anterior y posterior de la vagina, la base vesical y el bulbo del vestíbulo formando anastomosis longitudinales mediales.',
      en: 'Supplies the anterior and posterior vaginal walls, bladder base, and vestibular bulbs via longitudinal anastomoses.',
      uk: 'Забезпечує кровопостачання стінок піхви, основи сечового міхура та цибулин присінка.',
    },
  },
  {
    match: (id) => id.startsWith('cardiovascular.dorsal_artery_of_clitoris'),
    summary: {
      es: 'Rama terminal de la arteria pudenda interna que recorre la cara dorsal del cuerpo del clítoris hacia el glande.',
      en: 'Terminal branch of the internal pudendal artery coursing along the dorsal aspect of the clitoral body toward the glans.',
      uk: 'Кінцева гілка внутрішньої соромітної артерії, що йде спинкою тіла клітора до голівки.',
    },
    functionText: {
      es: 'Proporciona el principal aporte arterial al glande, prepucio y tejido eréctil distal del clítoris.',
      en: 'Delivers the primary arterial inflow to the glans, prepuce, and distal erectile tissue of the clitoris.',
      uk: 'Забезпечує основний приплив артеріальної крові до голівки та еректильної тканини клітора.',
    },
  },
  {
    match: (id) => id === 'muscular.female_perineal_muscles',
    summary: {
      es: 'Conjunto de músculos estriados del suelo pélvico y del periné femenino que cierran el estrecho inferior de la pelvis alrededor de uretra, vagina y ano.',
      en: 'Striated pelvic floor and perineal musculature closing the pelvic outlet around the female urethra, vagina, and anal canal.',
      uk: 'Посмуговані м’язи тазового дна й жіночої промежини, що закривають вихід із таза навколо сечівника, піхви та ануса.',
    },
    functionText: {
      es: 'Sostienen activamente las vísceras pélvicas frente a la presión intraabdominal, aseguran la continencia urinaria y fecal y colaboran durante el parto.',
      en: 'Actively support pelvic organs against intra-abdominal pressure, maintain urinary/fecal continence, and participate during childbirth.',
      uk: 'Активно підтримують органи таза, забезпечують утримання сечі й калу та беруть участь у пологах.',
    },
  },
  {
    match: (id) => id.startsWith('muscular.female_puborectalis'),
    summary: {
      es: 'Fascículo medial en forma de asa en U del músculo elevador del ano que se extiende desde el pubis rodeando posteriormente el recto.',
      en: 'U-shaped medial sling of the levator ani arising from the pubis and wrapping posteriorly around the anorectal junction.',
      uk: 'U-подібна петля м’яза — підіймача відхідника, що охоплює ззаду аноректальний перехід.',
    },
    functionText: {
      es: 'Genera el ángulo anorrectal de ~90° en reposo, esencial para la continencia fecal, y se relaja voluntariamente durante la defecación.',
      en: 'Maintains the ~90° anorectal angle essential for fecal continence and relaxes during defecation.',
      uk: 'Формує аноректальний кут (~90°), необхідний для утримання калу, та розслаблюється під час дефекації.',
    },
  },
  {
    match: (id) => id.startsWith('muscular.female_bulbospongiosus'),
    summary: {
      es: 'Músculo par del espacio perineal superficial que envuelve lateralmente el bulbo del vestíbulo y el orificio vaginal.',
      en: 'Paired superficial perineal muscle enveloping each vestibular bulb and encircling the vaginal introitus.',
      uk: 'Парний м’яз поверхневого простору промежини, що охоплює цибулину присінка та вхід у піхву.',
    },
    functionText: {
      es: 'Estrecha el introito vaginal, comprime las glándulas vestibulares mayores (de Bartolino) y favorece la ingurgitación venosa del clítoris.',
      en: 'Constricts the vaginal introitus, compresses the greater vestibular glands, and assists venous engorgement of erectile tissue.',
      uk: 'Звужує вхід у піхву, стискає бартолінові залози та сприяє кровонаповненню клітора.',
    },
  },
  {
    match: (id) => id.startsWith('muscular.female_ischiocavernosus'),
    summary: {
      es: 'Músculo par del periné superficial dispuesto sobre cada pilar del clítoris a lo largo de la rama isquiopubiana.',
      en: 'Paired superficial perineal muscle overlying each crus of the clitoris along the ischiopubic ramus.',
      uk: 'Парний поверхневий м’яз промежини, що покриває ніжку клітора вздовж сідничо-лобкової гілки.',
    },
    functionText: {
      es: 'Comprime los pilares del clítoris contra el hueso isquiopubiano, reduciendo el retorno venoso para sostener la tumescencia.',
      en: 'Compresses the clitoral crus against the ischiopubic ramus, impeding venous outflow to maintain engorgement.',
      uk: 'Притискає ніжку клітора до кістки, сповільнюючи венозний відтік і підтримуючи наповнення.',
    },
  },
  {
    match: (id) => id.startsWith('muscular.female_superficial_transverse_perineal'),
    summary: {
      es: 'Banda muscular estrecha y par que cruza transversalmente desde la tuberosidad isquiática hasta el cuerpo perineal.',
      en: 'Narrow paired muscle spanning transversely from the ischial tuberosity to the central perineal body.',
      uk: 'Вузький парний м’яз, що йде поперечно від сідничного горба до сухожильного центру промежини.',
    },
    functionText: {
      es: 'Estabiliza el centro tendinoso del periné y sirve de punto de anclaje compartido para los músculos perineales superficiales y el esfínter anal externo.',
      en: 'Stabilizes the central perineal body, anchoring surrounding superficial perineal muscles and the external anal sphincter.',
      uk: 'Стабілізує сухожильний центр промежини як спільну точку прикріплення сусідніх м’язів.',
    },
  },
  {
    match: (id) => id.startsWith('muscular.female_deep_transverse_perineal'),
    summary: {
      es: 'Lámina muscular del espacio perineal profundo situada entre las ramas isquiopubianas, atravesada por la uretra y la vagina.',
      en: 'Muscular sheet of the deep perineal pouch spanning the ischiopubic rami around the female urethra and vagina.',
      uk: 'М’язова пластинка глибокого простору промежини між сідничо-лобковими гілками навколо сечівника та піхви.',
    },
    functionText: {
      es: 'Refuerza la estabilidad del diafragma urogenital y colabora con el esfínter uretral en la continencia.',
      en: 'Reinforces the urogenital diaphragm and supports the urethral sphincter mechanism during continence.',
      uk: 'Зміцнює сечостатеву діафрагму та підтримує функцію сфінктера сечівника.',
    },
  },
  {
    match: (id) => id === 'muscular.female_external_urethral_sphincter',
    summary: {
      es: 'Anillo muscular estriado voluntario (rabdoesfínter) que rodea el tercio medio de la uretra femenina.',
      en: 'Voluntary striated muscle ring (rhabdosphincter) encircling the middle segment of the female urethra.',
      uk: 'Довільний посмугований м’язовий сфінктер навколо середнього відділу жіночого сечівника.',
    },
    functionText: {
      es: 'Mantiene la oclusión uretral voluntaria frente a incrementos de presión abdominal (tos, esfuerzo) e inervado por el nervio pudendo (S2–S4).',
      en: 'Provides voluntary urethral closure against rises in intra-abdominal pressure under pudendal nerve control (S2–S4).',
      uk: 'Забезпечує довільне утримання сечі під контролем соромітного нерва (S2–S4).',
    },
  },
  {
    match: (id) => id === 'muscular.female_external_anal_sphincter',
    summary: {
      es: 'Músculo circular estriado voluntario dividido en porciones subcutánea, superficial y profunda alrededor del conducto anal distal.',
      en: 'Voluntary striated circular muscle comprising subcutaneous, superficial, and deep parts around the distal anal canal.',
      uk: 'Довільний коловий посмугований м’яз навколо дистальної частини анального каналу.',
    },
    functionText: {
      es: 'Mantiene el tono basal y el cierre voluntario del orificio anal; se inserta anteriormente en el cuerpo perineal.',
      en: 'Sustains resting tone and voluntary closure of the anal canal, anchoring anteriorly to the perineal body.',
      uk: 'Підтримує тонус і довільне закриття анального каналу; спереду прикріплюється до сухожильного центру промежини.',
    },
  },
  {
    match: (id) => id === 'muscular.female_perineal_body',
    summary: {
      es: 'Nódulo fibromuscular piramidal (centro tendinoso del periné) situado entre la pared vaginal posterior y el conducto anal.',
      en: 'Pyramidal fibromuscular wedge (central tendon of perineum) between the posterior vaginal wall and anal canal.',
      uk: 'Пірамідальний фіброзно-м’язовий вузол (сухожильний центр промежини) між задньою стінкою піхви й анальним каналом.',
    },
    functionText: {
      es: 'Actúa como piedra angular biomecánica del suelo pélvico donde convergen el bulboesponjoso, los transversos del periné, el elevador del ano y el esfínter anal externo.',
      en: 'Serves as the biomechanical keystone anchoring the bulbospongiosus, transverse perineal, levator ani, and external anal sphincter muscles.',
      uk: 'Ключова опорна точка тазового дна, де сходяться основні м’язи промежини та сфінктер ануса.',
    },
    clinicalNote: {
      es: 'Su lesión obstétrica o desgarro perineal profundo aumenta el riesgo de prolapso vaginal posterior (rectocele) e incontinencia fecal.',
      en: 'Obstetric tearing or disruption increases the risk of posterior vaginal prolapse (rectocele) and fecal incontinence.',
      uk: 'Акушерська травма підвищує ризик ректоцеле та порушення утримання калу.',
    },
  },
  {
    match: (id) => id.startsWith('visceral.vestibular_bulb'),
    summary: {
      es: 'Masas pares alargadas de tejido eréctil venoso situadas profundamente a los labios mayores a ambos lados del orificio vaginal.',
      en: 'Paired elongated masses of venous erectile tissue lying deep to the labia majora flanking the vaginal orifice.',
      uk: 'Парні видовжені утворення еректильної венозної тканини з боків від входу в піхву.',
    },
    functionText: {
      es: 'Se ingurgitan durante la excitación estrechando el introito vaginal; equivalen embriológicamente al bulbo del pene.',
      en: 'Engorge with blood during arousal to support and narrow the vaginal introitus; homologous to the bulb of the penis.',
      uk: 'Наповнюються кров’ю під час збудження; ембріологічно відповідають цибулині статевого члена.',
    },
  },
  {
    match: (id) => id === 'visceral.vestibule_of_vagina',
    summary: {
      es: 'Espacio mucoso delimitado lateralmente por los labios menores donde desembocan la uretra y la vagina.',
      en: 'Mucous cleft bounded laterally by the labia minora containing the urethral meatus and vaginal orifice.',
      uk: 'Слизовий простір між малими статевими губами, куди відкриваються зовнішній отвір сечівника та піхва.',
    },
    functionText: {
      es: 'Aloja el meato uretral externo anterior, el orificio vaginal posterior y los conductos excretores de las glándulas vestibulares.',
      en: 'Houses the anterior external urethral orifice, posterior vaginal opening, and vestibular gland ducts.',
      uk: 'Містить зовнішній отвір сечівника спереду, отвір піхви позаду та протоки присінкових залоз.',
    },
  },
  {
    match: (id) => id === 'visceral.vagina',
    summary: {
      es: 'Conducto fibromuscular elástico y distensible que se extiende desde el cuello uterino hasta el vestíbulo vulvar.',
      en: 'Distensible fibromuscular canal extending obliquely from the uterine cervix to the vestibule of the vulva.',
      uk: 'Еластичний фіброзно-м’язовий канал, що тягнеться від шийки матки до присінка піхви.',
    },
    functionText: {
      es: 'Conecta el útero con el exterior, constituye la parte inferior del canal del parto y permite el flujo menstrual.',
      en: 'Connects the uterus to the exterior, forms the inferior birth canal, and channels menstrual flow.',
      uk: 'З’єднує матку із зовнішнім середовищем, утворює нижній відділ пологових шляхів і виводить менструальні виділення.',
    },
    relationsText: {
      es: 'Anteriormente contacta con la vejiga y la uretra femenina; posteriormente se relaciona con el recto y el fondo de saco rectouterino.',
      en: 'Lies posterior to the urinary bladder and female urethra, and anterior to the rectum and rectouterine pouch.',
      uk: 'Спереду прилягає до сечового міхура й жіночого сечівника, позаду — до прямої кишки та прямокишково-маткового заглиблення.',
    },
  },
  {
    match: (id) => id === 'visceral.female_urethra',
    summary: {
      es: 'Conducto urinario corto (~3,5–4 cm) que desciende desde el cuello vesical femenino anterior a la vagina.',
      en: 'Short (~3.5–4 cm) urinary canal descending from the female bladder neck anterior to the anterior vaginal wall.',
      uk: 'Короткий (~3,5–4 см) сечовивідний канал, що спускається від шийки сечового міхура спереду від піхви.',
    },
    functionText: {
      es: 'Evacua la orina desde la vejiga hasta el meato uretral externo situado en el vestíbulo vaginal posterior al clítoris.',
      en: 'Conveys urine from the bladder to the external urethral orifice within the vestibule just posterior to the clitoris.',
      uk: 'Виводить сечу з міхура до зовнішнього отвору в присінку піхви позаду клітора.',
    },
    clinicalNote: {
      es: 'Su menor longitud y proximidad anatómica al periné explican la mayor frecuencia de infecciones del tracto urinario en mujeres.',
      en: 'Its shorter course compared with the male urethra accounts for a higher susceptibility to ascending urinary tract infections.',
      uk: 'Менша довжина порівняно з чоловічим сечівником зумовлює частіші висхідні інфекції сечових шляхів.',
    },
  },
  {
    match: (id) => id === 'visceral.urethra',
    summary: {
      es: 'Conducto urogenital largo (~18–20 cm) dividido en porciones prostática, membranosa y esponjosa en el pene.',
      en: 'Long (~18–20 cm) urogenital conduit divided into prostatic, membranous, and spongy penile segments.',
      uk: 'Довгий (~18–20 см) сечостатевий канал, поділений на передміхурову, перетинчасту та губчасту частини.',
    },
    functionText: {
      es: 'Transporta la orina desde la vejiga y el líquido seminal procedente de los conductos eyaculadores hasta el meato uretral.',
      en: 'Conducts urine from the bladder and semen from the ejaculatory ducts to the external urethral meatus.',
      uk: 'Проводить сечу з міхура та сім’яну рідину з сім’явипорскувальних проток до зовнішнього отвору.',
    },
  },
  {
    match: (id) => id.includes('uterus') || id.includes('cervicovaginal'),
    summary: {
      es: 'Órgano muscular piriforme hueco situado en la pelvis menor femenina entre la vejiga urinaria y el recto.',
      en: 'Hollow pear-shaped muscular organ in the female lesser pelvis between the urinary bladder and rectum.',
      uk: 'Порожнистий грушоподібний м’язовий орган у малому тазі жінки між сечовим міхуром і прямою кишкою.',
    },
    functionText: {
      es: 'Aloja, nutre y protege el embrión y el feto durante la gestación; su miometrio genera las contracciones del parto.',
      en: 'Implants, nourishes, and protects the developing embryo/fetus; smooth muscle contractions of the myometrium drive delivery.',
      uk: 'Забезпечує імплантацію та розвиток плода; скорочення міометрія забезпечують пологи.',
    },
    relationsText: {
      es: 'Presenta fondo, cuerpo, istmo y cuello (cérvix) unido a la cúpula vaginal.',
      en: 'Divided into fundus, body, isthmus, and cervix projecting into the upper vagina.',
      uk: 'Складається з дна, тіла, перешийка та шийки матки, що відкривається в піхву.',
    },
  },
  {
    match: (id) => id.includes('ovary'),
    summary: {
      es: 'Gónada femenina par ovoide ubicada en la fosa ovárica de la pared lateral de la pelvis.',
      en: 'Paired ovoid female gonad positioned within the ovarian fossa on the lateral pelvic wall.',
      uk: 'Парна жіноча статева залоза овальної форми, розташована в яєчниковій ямці малого таза.',
    },
    functionText: {
      es: 'Madura los ovocitos durante el ciclo ovárico y secreta las hormonas sexuales estrógenos y progesterona.',
      en: 'Produces mature oocytes (gametogenesis) and secretes the steroid hormones estrogen and progesterone.',
      uk: 'Забезпечує дозрівання яйцеклітин та секрецію статевих гормонів (естрогенів і прогестерону).',
    },
  },
  {
    match: (id) => id.includes('uterine_tube'),
    summary: {
      es: 'Conducto muscular par que se extiende desde los cuernos uterinos hasta las proximidades de cada ovario.',
      en: 'Paired muscular tube extending laterally from each uterine cornu toward the corresponding ovary.',
      uk: 'Парний м’язовий канал, що тягнеться від рогів матки до відповідного яєчника.',
    },
    functionText: {
      es: 'Capta el ovocito ovulado mediante sus fimbrias, sirve de lugar habitual de la fecundación y lo transporta al útero.',
      en: 'Captures the ovulated oocyte via fimbriae, serves as the usual site of fertilization, and transports the zygote to the uterus.',
      uk: 'Захоплює яйцеклітину фімбріями, є типовим місцем запліднення й транспортує зиготу до матки.',
    },
  },
  {
    match: (id) => id.startsWith('visceral.areola_'),
    summary: {
      es: 'Área cutánea pigmentada circular que rodea la base del pezón, de textura ligeramente rugosa y rica en terminaciones nerviosas sensitivas.',
      en: 'Circular pigmented cutaneous zone encircling the base of the nipple, richly innervated and textured.',
      uk: 'Пігментована кругова ділянка шкіри навколо основи соска, багата на чутливі нервові закінчення.',
    },
    functionText: {
      es: 'Actúa como referencia visual y protectora durante la lactancia; alberga fibras musculares lisas (músculo areolar) que producen su contracción refleja ante el frío o estímulo táctil.',
      en: 'Protects the nipple-areola complex and contains smooth muscle fibers that contract reflexively in response to cold or tactile stimulation.',
      uk: 'Захищає ділянку соска та містить гладком’язові волокна, що рефлекторно скорочуються у відповідь на холод або дотик.',
    },
    relationsText: {
      es: 'Se sitúa en la porción más prominente de la cara anterior de la mama, rodeando el pezón e integrando los tubérculos areolares (glándulas de Montgomery).',
      en: 'Positioned at the apex of the anterior breast surface, surrounding the nipple and bearing the areolar tubercles (Montgomery glands).',
      uk: 'Розташована на верхівці передньої поверхні молочної залози навколо соска та містить горбки Монтгомері.',
    },
  },
  {
    match: (id) => id.startsWith('visceral.areolar_glands_'),
    summary: {
      es: 'Pequeñas prominencias glandulares sebáceas (tubérculos de Montgomery) distribuidas en anillo sobre la superficie de la areola mamaria.',
      en: 'Small sebaceous/areolar glandular elevations (Montgomery tubercles) arranged around the areola.',
      uk: 'Дрібні сальні залозисті підвищення (горбки Монтгомері), розташовані по колу на поверхні ареоли.',
    },
    functionText: {
      es: 'Secretan una emulsión lipídica lubricante y antimicrobiana que protege la piel del pezón y la areola frente a la resequedad y las fisuras durante la lactancia.',
      en: 'Secrete a protective lubricating lipid film that shields the nipple and areola skin against cracking and infection during breastfeeding.',
      uk: 'Виділяють захисний ліпідний секрет, що зволожує шкіру соска й ареоли та запобігає тріщинам під час лактації.',
    },
  },
  {
    match: (id) => id.startsWith('visceral.nipple_'),
    summary: {
      es: 'Prominencia cónica o cilíndrica (papila mamaria) situada en el centro de la areola, con abundante inervación somática y músculo liso.',
      en: 'Conical or cylindrical elevation (mammary papilla) centered within the areola, rich in sensory nerves and smooth muscle.',
      uk: 'Конічне або циліндричне підвищення (сосок) у центрі ареоли з рясною чутливою іннервацією та гладкими м’язами.',
    },
    functionText: {
      es: 'Presenta de 15 a 20 orificios donde desembocan los conductos galactóforos para la eyección de leche materna durante la lactancia (reflejo neuroendocrino de oxitocina).',
      en: 'Contains 15–20 pores receiving the terminal lactiferous ducts for milk ejection driven by the oxytocin-mediated let-down reflex.',
      uk: 'Містить 15–20 отворів молочних проток, крізь які виділяється молоко під дією окситоцинового рефлексу.',
    },
    relationsText: {
      es: 'Rodeado por la areola mamaria y apoyado profundamente sobre los senos galactóforos y el tejido conjuntivo subareolar.',
      en: 'Encircled by the areola and resting directly over the converging lactiferous sinuses and subareolar connective tissue.',
      uk: 'Оточений ареолою та безпосередньо зв’язаний із молочними синусами й субареолярною сполучною тканиною.',
    },
  },
  {
    match: (id) => id.includes('mammary') || id.includes('areola') || id.includes('nipple') || id.includes('lactiferous'),
    summary: {
      es: 'Glándula sudorípara apocrina modificada situada sobre la fascia pectoral, rodeada de estroma adiposo subcutáneo.',
      en: 'Modified apocrine gland resting over the pectoral fascia and embedded within subcutaneous adipose stroma.',
      uk: 'Модифікована потовая залоза на поверхні грудної фасції, оточена підшкірною жировою тканиною.',
    },
    functionText: {
      es: 'Sintetiza, secreta y conduce la leche materna a través de los conductos galactóforos hacia el pezón.',
      en: 'Synthesizes, stores, and ejects milk through lactiferous ducts opening onto the nipple.',
      uk: 'Синтезує й виводить грудне молоко молочними протоками через сосок.',
    },
  },
  {
    match: (id) => id.includes('urinary_bladder'),
    summary: {
      es: 'Víscera hueca distensible con músculo detrusor situada posterior a la sínfisis del pubis.',
      en: 'Distensible hollow muscular reservoir with detrusor smooth muscle situated posterior to the pubic symphysis.',
      uk: 'Порожнистий м’язовий резервуар позаду лобкового симфізу зі стінкою з м’яза-детрузора.',
    },
    functionText: {
      es: 'Almacena temporalmente la orina procedente de ambos uréteres y se contrae coordinadamente durante la micción.',
      en: 'Temporarily stores urine delivered by both ureters and contracts during micturition to expel urine through the urethra.',
      uk: 'Накопичує сечу з обох сечоводів і виштовхує її через сечівник під час сечовипускання.',
    },
  },
  {
    match: (id) => id.includes('kidney'),
    summary: {
      es: 'Órgano retroperitoneal par en forma de haba situado en la región lumbar a ambos lados de T12–L3.',
      en: 'Paired bean-shaped retroperitoneal organ situated along the posterior abdominal wall at T12–L3.',
      uk: 'Парний бобоподібний заочеревинний орган на рівні хребців T12–L3.',
    },
    functionText: {
      es: 'Filtra el plasma sanguíneo mediante nefronas, regula el equilibrio hidroelectrolítico, ácido-base y presión arterial (renina-angiotensina) y forma la orina.',
      en: 'Filters blood plasma via nephrons to excrete metabolic wastes, regulate fluids, electrolytes, pH, and systemic blood pressure.',
      uk: 'Фільтрує плазму крові в нефронах, регулює водно-сольовий баланс, кислотно-лужну рівновагу та артеріальний тиск.',
    },
    clinicalNote: {
      es: 'El riñón derecho suele encontrarse ligeramente más bajo que el izquierdo debido a la presencia del hígado.',
      en: 'The right kidney typically lies slightly lower than the left owing to the mass of the liver above it.',
      uk: 'Права нирка зазвичай розташована дещо нижче за ліву через прилягання печінки.',
    },
  },
  {
    match: (id) => id.includes('lung') || id.includes('bronch'),
    summary: {
      es: 'Órgano principal del sistema respiratorio alojado en la cavidad pleural dentro de la caja torácica.',
      en: 'Primary organ of respiration housed inside each pleural cavity within the thoracic cage.',
      uk: 'Головний орган дихальної системи, розташований у плевральній порожнині грудної клітки.',
    },
    functionText: {
      es: 'Realiza el intercambio gaseoso hematoalveolar captando oxígeno del aire inspirado y eliminando dióxido de carbono.',
      en: 'Carries out alveolar gas exchange, delivering oxygen to pulmonary capillary blood and eliminating carbon dioxide.',
      uk: 'Здійснює газообмін в альвеолах: насичує кров киснем і виводить вуглекислий газ.',
    },
    relationsText: {
      es: 'El pulmón derecho tiene tres lóbulos; el izquierdo presenta dos lóbulos y la escotadura cardíaca.',
      en: 'The right lung possesses three lobes; the left lung has two lobes and the cardiac notch.',
      uk: 'Права легеня має три частки, ліва — дві частки та серцеву вирізку.',
    },
  },
  {
    match: (id) => id.includes('liver') || id.includes('hepatic'),
    summary: {
      es: 'Glándula mixta más voluminosa del organismo, situada bajo la cúpula diafragmática derecha en el hipocondrio derecho.',
      en: 'The body’s largest visceral gland, lying beneath the right hemidiaphragm in the right upper quadrant.',
      uk: 'Найбільша залоза організму, розташована під правим куполом діафрагми в правому підребер’ї.',
    },
    functionText: {
      es: 'Produce bilis para la emulsión de grasas, metaboliza carbohidratos/proteínas/fármacos, almacena glucógeno y sintetiza proteínas plasmáticas.',
      en: 'Produces bile, detoxifies metabolites, stores glycogen, and synthesizes plasma proteins and clotting factors.',
      uk: 'Продукує жовч, знешкоджує токсини, синтезує білки плазми й депонує глікоген.',
    },
  },
  {
    match: (id) => id.includes('stomach') || id.includes('gastric'),
    summary: {
      es: 'Dilatación muscular en forma de J del tubo digestivo ubicada entre el esófago abdominal y el duodeno.',
      en: 'J-shaped muscular dilation of the gastrointestinal tract located between the esophagus and duodenum.',
      uk: 'J-подібне м’язове розширення травного каналу між стравоходом і дванадцятипалою кишкою.',
    },
    functionText: {
      es: 'Mezcla mecánicamente el bolo alimenticio con ácido clorhídrico y pepsina para formar el quimo gástrico.',
      en: 'Mechanically churns food with gastric acid and pepsin to break down proteins and form chyme.',
      uk: 'Механічно перемішує їжу із соляною кислотою та пепсином, утворюючи хімус.',
    },
  },
  {
    match: (id) => id.includes('pancreas'),
    summary: {
      es: 'Órgano retroperitoneal alargado situado transversalmente entre el duodeno y el hilio esplénico.',
      en: 'Elongated retroperitoneal gland extending transversely from the duodenal C-loop to the splenic hilum.',
      uk: 'Видовжена заочеревинна залоза, розташована поперечно від дванадцятипалої кишки до воріт селезінки.',
    },
    functionText: {
      es: 'Función exocrina (enzimas digestivas hacia el duodeno) y endocrina (insulina y glucagón mediante los islotes de Langerhans).',
      en: 'Combines exocrine secretion (digestive enzymes) with endocrine regulation of blood glucose (insulin and glucagon).',
      uk: 'Поєднує зовнішньосекреторну функцію (травні ферменти) та ендокринну (інсулін і глюкагон).',
    },
  },
  {
    match: (id) => id.includes('spleen'),
    summary: {
      es: 'Órgano linfoide secundario intraperitoneal situado en el hipocondrio izquierdo protegido por las costillas IX–XI.',
      en: 'Secondary lymphoid organ located in the left hypochondrium sheltered by the 9th–11th ribs.',
      uk: 'Вторинний лімфоїдний орган у лівому підребер’ї на рівні IX–XI ребер.',
    },
    functionText: {
      es: 'Filtra la sangre eliminando eritrocitos envejecidos (pulpa roja) e inicia respuestas inmunitarias frente a antígenos hemáticos (pulpa blanca).',
      en: 'Filters aged erythrocytes (red pulp) and mounts adaptive immune responses against blood-borne antigens (white pulp).',
      uk: 'Фільтрує кров, руйнує старі еритроцити (червона пульпа) та формує імунну відповідь (біла пульпа).',
    },
  },
  {
    match: (id) => id.includes('prostate'),
    summary: {
      es: 'Glándula fibromuscular accesoria masculina que rodea el cuello de la vejiga y la uretra prostática.',
      en: 'Accessory fibromuscular gland encircling the male bladder neck and prostatic urethra.',
      uk: 'Додаткова залоза чоловічої статевої системи, що охоплює шийку міхура та початковий відділ сечівника.',
    },
    functionText: {
      es: 'Secreta un fluido alcalino rico en enzimas y zinc que compone una proporción importante del volumen seminal.',
      en: 'Secretes a slightly alkaline fluid that nourishes and activates spermatozoa as part of semen.',
      uk: 'Виділяє лужний секрет, який живить та активує сперматозоїди.',
    },
  },
  {
    match: (id) => id.includes('testis') || id.includes('scrotum') || id.includes('epididymis'),
    summary: {
      es: 'Órgano genital masculino encargado de la gametogénesis y la maduración espermática.',
      en: 'Male reproductive organ responsible for spermatogenesis, sperm maturation, and androgen synthesis.',
      uk: 'Орган чоловічої репродуктивної системи, що забезпечує сперматогенез і дозрівання сперматозоїдів.',
    },
    functionText: {
      es: 'Produce espermatozoides en los túbulos seminíferos y secreta testosterona mediante las células intersticiales de Leydig.',
      en: 'Produces spermatozoa within seminiferous tubules and synthesizes testosterone via Leydig interstitial cells.',
      uk: 'Виробляє сперматозоїди в сім’яних канальцях та синтезує тестостерон.',
    },
  },
  {
    match: (id) => id.includes('femur') || id.includes('hip_bone') || id.includes('female_pelvis') || id.includes('ilium') || id.includes('ischium') || id.includes('pubis'),
    summary: {
      es: 'Componente óseo fundamental de la cintura pélvica o del esqueleto proximal del miembro inferior.',
      en: 'Core skeletal element of the pelvic girdle or proximal lower limb.',
      uk: 'Опорна кісткова структура тазового поясу або проксимального відділу нижньої кінцівки.',
    },
    functionText: {
      es: 'Transmite el peso axial del tronco hacia las extremidades inferiores en bipedestación y locomoción, sirviendo de palanca muscular potente.',
      en: 'Transmits upper-body axial load into the lower limbs during stance and gait while anchoring major locomotor muscles.',
      uk: 'Передає вагу тулуба на нижні кінцівки під час стояння й ходи та слугує важелем для потужних м’язів.',
    },
  },
  {
    match: (id) => id.includes('humerus') || id.includes('clavicle') || id.includes('scapula') || id.includes('radius') || id.includes('ulna'),
    summary: {
      es: 'Hueso de la cintura escapular o del esqueleto del miembro superior.',
      en: 'Bone forming part of the pectoral girdle or free upper limb skeleton.',
      uk: 'Кістка плечового поясу або вільної верхньої кінцівки.',
    },
    functionText: {
      es: 'Proporciona amplitud articular de prensión y orientación espacial de la mano mediante palancas óseas de alta movilidad.',
      en: 'Supports high-range upper limb mobility and precise hand positioning through articulated bony levers.',
      uk: 'Забезпечує широкий обсяг рухів верхньої кінцівки та точне позиціонування кисті.',
    },
  },
  {
    match: (id) => id.includes('cranium') || id.includes('skull') || id.includes('mandible') || id.includes('frontal') || id.includes('parietal') || id.includes('temporal') || id.includes('occipital'),
    summary: {
      es: 'Estructura ósea de la cabeza integrada en el neurocráneo o el viscerocráneo.',
      en: 'Cranial or facial skeletal component forming the protective vault or facial framework of the head.',
      uk: 'Кістковий елемент мозкового або лицевого черепа.',
    },
    functionText: {
      es: 'Protege el encéfalo y los órganos de los sentidos, aloja vías respiratorias/digestivas superiores y fija músculos masticatorios y faciales.',
      en: 'Protects the brain and special sense organs while supporting mastication, facial expression, and upper airway patency.',
      uk: 'Захищає головний мозок і органи чуття, підтримує жувальний і мімічний апарат.',
    },
  },
  {
    match: (id) => id.includes('diaphragm') && id.startsWith('muscular.'),
    summary: {
      es: 'Músculo esquelético en forma de doble cúpula que separa la cavidad torácica de la cavidad abdominal.',
      en: 'Dome-shaped skeletal partition separating the thoracic cavity from the abdominal cavity.',
      uk: 'Куполоподібний м’яз, що розділяє грудну та черевну порожнини.',
    },
    functionText: {
      es: 'Principal músculo de la inspiración: al contraerse desciende, aumenta el volumen intratorácico y genera presión negativa para la entrada de aire.',
      en: 'Primary muscle of inspiration; flattening during contraction expands thoracic volume to draw air into the lungs.',
      uk: 'Головний дихальний м’яз: під час скорочення опускається, збільшує об’єм грудної порожнини та забезпечує вдих.',
    },
    clinicalNote: {
      es: 'Inervado por los nervios frénicos (C3–C5) y atravesado por los hiatos aórtico, esofágico y de la vena cava inferior.',
      en: 'Innervated by the phrenic nerves (C3–C5) and pierced by the caval, esophageal, and aortic hiatuses.',
      uk: 'Інервується діафрагмальними нервами (C3–C5) і має отвори для порожнистої вени, стравоходу й аорти.',
    },
  },
  {
    match: (id) => id.includes('pectoralis') || id.includes('deltoid') || id.includes('biceps') || id.includes('triceps') || id.includes('quadriceps') || id.includes('gluteus') || id.includes('gastrocnemius') || id.includes('latissimus') || id.includes('trapezius'),
    summary: {
      es: 'Músculo esquelético estriado principal organizado en haces contráctiles unidos al esqueleto mediante tendones o aponeurosis.',
      en: 'Major striated skeletal muscle composed of contractile fascicles anchored to bone via tendons or aponeuroses.',
      uk: 'Великий посмугований скелетний м’яз, прикріплений до кісток за допомогою сухожилків або апоневрозів.',
    },
    functionText: {
      es: 'Genera movimiento articular, estabilidad postural y equilibrio de fuerzas sobre las articulaciones que cruza.',
      en: 'Produces voluntary joint torque, stabilizes posture, and coordinates limb or trunk motion across the joints it spans.',
      uk: 'Забезпечує довільні рухи в суглобах, стабілізує поставу та координує біомеханіку руху.',
    },
  },
  {
    match: (id) => id.includes('cereb') || id.includes('brain') || id.includes('cortex') || id.includes('thalam') || id.includes('spinal_cord'),
    summary: {
      es: 'Componente central del sistema nervioso protegido por las meninges y el líquido cefalorraquídeo.',
      en: 'Central nervous system structure enclosed within the meninges and bathed by cerebrospinal fluid.',
      uk: 'Структура центральної нервової системи, захищена мозковими оболонками та спинномозковою рідиною.',
    },
    functionText: {
      es: 'Integra información sensitiva, procesa funciones cognitivas o reflejas y coordina las órdenes motoras y autonómicas.',
      en: 'Integrates sensory input, executes higher cognitive or reflex processing, and coordinates motor and autonomic output.',
      uk: 'Інтегрує сенсорну інформацію, забезпечує рефлекторні чи вищі нервові функції й координує рухові реакції.',
    },
  },
  {
    match: (id) => id.includes('nerve') || id.includes('plexus') || id.includes('sciatic') || id.includes('vagus'),
    summary: {
      es: 'Estructura conductora del sistema nervioso periférico formada por fascículos axonales rodeados de tejido conjuntivo (epineuro y perineuro).',
      en: 'Peripheral nervous conduit composed of bundled axons ensheathed by perineurium and epineurium.',
      uk: 'Провідникова структура периферичної нервової системи з пучків аксонів у сполучнотканинній оболонці.',
    },
    functionText: {
      es: 'Conduce potenciales de acción sensitivos hacia el SNC y órdenes motoras o vegetativas hacia músculos, piel y vísceras.',
      en: 'Conducts afferent sensory impulses toward the CNS and efferent motor or autonomic signals to target tissues.',
      uk: 'Проводить чутливі імпульси до ЦНС та рухові й вегетативні сигнали до органів і м’язів.',
    },
  },
];

const SYSTEM_DEFAULTS: Record<string, { summary: LocText; functionText: LocText }> = {
  skeletal: {
    summary: {
      es: 'Elemento del sistema esquelético formado por tejido óseo mineralizado o cartílago estructural.',
      en: 'Component of the skeletal system composed of mineralized bone or structural cartilage.',
      uk: 'Елемент скелетної системи, сформований кістковою або хрящовою тканиною.',
    },
    functionText: {
      es: 'Brinda sostén mecánico al cuerpo, protege órganos internos, actúa como palanca muscular y sirve de depósito mineral (calcio y fósforo).',
      en: 'Provides mechanical support, shields internal organs, serves as levers for muscles, and stores calcium and phosphorus.',
      uk: 'Забезпечує опору, захист внутрішніх органів, роботу м’язових важелів і мінеральне депо.',
    },
  },
  joints: {
    summary: {
      es: 'Complejo articular y ligamentoso que conecta dos o más piezas del esqueleto.',
      en: 'Articular or ligamentous complex uniting two or more adjacent skeletal elements.',
      uk: 'Суглобово-зв’язковий комплекс, що з’єднує суміжні кістки скелета.',
    },
    functionText: {
      es: 'Permite o limita los grados de libertad del movimiento, absorbe cargas compresivas y estabiliza la congruencia ósea.',
      en: 'Guides and constrains joint degrees of freedom, absorbs compressive loads, and preserves bony alignment.',
      uk: 'Спрямовує та обмежує обсяг рухів, амортизує навантаження й стабілізує зчленування кісток.',
    },
  },
  muscular: {
    summary: {
      es: 'Estructura contráctil o aponeurótica perteneciente al sistema muscular.',
      en: 'Contractile skeletal muscle belly or fascial component of the muscular system.',
      uk: 'Скоротлива або фасціальна структура м’язової системи.',
    },
    functionText: {
      es: 'Genera fuerza activa al acortarse entre sus inserciones, manteniendo la postura, el movimiento articular y la termogénesis.',
      en: 'Generates active tension between its skeletal attachments to drive posture, movement, and thermogenesis.',
      uk: 'Створює активну тягу між точками прикріплення, забезпечуючи рух і підтримання постави.',
    },
  },
  cardiovascular: {
    summary: {
      es: 'Vaso o cámara integrante del aparato circulatorio encargado del transporte sanguíneo.',
      en: 'Vascular conduit or cardiac structure forming part of the circulatory network.',
      uk: 'Судина або камера серцево-судинної системи.',
    },
    functionText: {
      es: 'Transporta oxígeno, nutrientes, hormonas y metabolitos entre el corazón y los lechos capilares tisulares.',
      en: 'Transports oxygen, nutrients, hormones, and metabolic byproducts between the heart and capillary beds.',
      uk: 'Забезпечує транспорт кисню, поживних речовин, гормонів і продуктів обміну між серцем і тканинами.',
    },
  },
  visceral: {
    summary: {
      es: 'Órgano o subdivisión visceral perteneciente a los sistemas digestivo, respiratorio, urinario, endocrino o reproductor.',
      en: 'Visceral organ or subdivision belonging to the digestive, respiratory, urinary, endocrine, or reproductive tracts.',
      uk: 'Внутрішній орган або частина травної, дихальної, сечової чи репродуктивної системи.',
    },
    functionText: {
      es: 'Ejecuta funciones vitales de intercambio, digestión, metabolismo, excreción, regulación hormonal o reproducción.',
      en: 'Performs specialized homeostatic functions in gas exchange, digestion, filtration, hormone balance, or reproduction.',
      uk: 'Виконує спеціалізовані функції газообміну, травлення, виділення, гормональної регуляції чи репродукції.',
    },
  },
  nervous: {
    summary: {
      es: 'Elemento neural central o periférico especializado en la excitabilidad y conducción sináptica.',
      en: 'Central or peripheral neural structure specialized for signal integration and axonal conduction.',
      uk: 'Елемент центральної чи периферичної нервової системи.',
    },
    functionText: {
      es: 'Recibe estímulos internos y externos, procesa respuestas integradas y coordina la actividad muscular y visceral.',
      en: 'Detects internal and external stimuli, processes neural information, and coordinates somatic and visceral activity.',
      uk: 'Сприймає подразники, обробляє нервові сигнали та координує діяльність органів і м’язів.',
    },
  },
  lymphoid: {
    summary: {
      es: 'Órgano, ganglio o conducto perteneciente al sistema linfático e inmunitario.',
      en: 'Lymphoid organ, node, or lymphatic vessel belonging to the immune and fluid-return network.',
      uk: 'Лімфоїдний орган, вузол або лімфатична судина імунної системи.',
    },
    functionText: {
      es: 'Drena el exceso de líquido intersticial hacia la circulación venosa y filtra patógenos mediante linfocitos y macrófagos.',
      en: 'Returns excess interstitial fluid to the venous system while filtering pathogens via lymphocytes and macrophages.',
      uk: 'Дренує надлишок міжклітинної рідини у венозне русло та забезпечує імунний захист.',
    },
  },
  regions: {
    summary: {
      es: 'Región topográfica de la anatomía de superficie utilizada como referencia clínica y de exploración.',
      en: 'Topographic surface-anatomy region used as a clinical landmark for physical examination and localization.',
      uk: 'Топографічна ділянка поверхневої анатомії, що слугує орієнтиром для клінічного огляду.',
    },
    functionText: {
      es: 'Delimita áreas corporales externas bajo las cuales se proyectan planos fasciales, paquetes vasculonerviosos y vísceras.',
      en: 'Defines external body landmarks over underlying fascial planes, neurovascular bundles, and visceral projections.',
      uk: 'Визначає зовнішні межі ділянок тіла, на які проєктуються глибші органи й судинно-нервові пучки.',
    },
  },
  insertions: {
    summary: {
      es: 'Zona ósea de entesis (origen o inserción) donde el tendón muscular transmite su tracción al esqueleto.',
      en: 'Bony enthesis zone (origin or insertion) where a muscle tendon anchors into bone.',
      uk: 'Ділянка кісткового прикріплення (початок або місце фіксації) сухожилка м’яза.',
    },
    functionText: {
      es: 'Concentra la carga mecánica del músculo correspondiente sobre un punto preciso del relieve óseo.',
      en: 'Concentrates tensile force from the corresponding skeletal muscle onto a specific bony landmark.',
      uk: 'Передає механічну тягу відповідного м’яза безпосередньо на певну ділянку кістки.',
    },
  },
};

function toUiLang(lang: Lang): UiLang {
  return lang === 'uk' || lang === 'es' ? lang : 'en';
}

export function getStudyGuide(catalog: AtlasCatalog, node: IndexedStructure, lang: Lang): StudyGuideInfo {
  const ui = toUiLang(lang);
  const name = catalog.names.label(node.id, lang);
  const sysName = catalog.names.label(node.system, lang);
  const parentName = node.parent ? catalog.names.label(node.parent.id, lang) : null;
  const sysDef = SYSTEM_DEFAULTS[node.system] ?? SYSTEM_DEFAULTS.visceral!;
  const topic = TOPICS.find((t) => t.match(node.id));

  let summary = topic?.summary[ui] ?? sysDef.summary[ui];
  if (node.children.length > 0 && !topic) {
    const n = node.children.length;
    if (ui === 'es') summary = `${summary} Agrupa ${n} subestructuras anatómicas dentro de ${sysName.toLowerCase()}.`;
    else if (ui === 'uk') summary = `${summary} Об’єднує ${n} анатомічних елементів у межах розділу «${sysName}».`;
    else summary = `${summary} Groups ${n} anatomical subdivisions within the ${sysName.toLowerCase()}.`;
  }

  const functionText = topic?.functionText[ui] ?? sysDef.functionText[ui];

  let relationsText = topic?.relationsText?.[ui];
  if (!relationsText) {
    const sideNote =
      node.side === 'left'
        ? { es: 'lado izquierdo', en: 'left side', uk: 'лівий бік' }[ui]
        : node.side === 'right'
          ? { es: 'lado derecho', en: 'right side', uk: 'правий бік' }[ui]
          : null;
    if (ui === 'es') {
      relationsText = parentName
        ? `${name}${sideNote ? ` (${sideNote})` : ''} forma parte de ${parentName}, integrado en ${sysName.toLowerCase()}.`
        : `${name} representa una división principal de ${sysName.toLowerCase()}.`;
    } else if (ui === 'uk') {
      relationsText = parentName
        ? `${name}${sideNote ? ` (${sideNote})` : ''} входить до складу відділу «${parentName}» (${sysName}).`
        : `${name} — основний розділ системи «${sysName}».`;
    } else {
      relationsText = parentName
        ? `${name}${sideNote ? ` (${sideNote})` : ''} belongs to ${parentName} within the ${sysName.toLowerCase()}.`
        : `${name} forms a primary division of the ${sysName.toLowerCase()}.`;
    }
  }

  return {
    summary,
    functionText,
    relationsText,
    clinicalNote: topic?.clinicalNote?.[ui],
  };
}
