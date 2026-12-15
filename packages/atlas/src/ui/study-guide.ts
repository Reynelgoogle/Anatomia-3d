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
      es: 'Órgano eréctil compuesto por glande expuesto, cuerpo y pilares internos fijados a las ramas isquiopubianas.',
      en: 'Erectile sensory organ comprising an exposed glans, body, and paired crura anchored to the ischiopubic rami.',
      uk: 'Еректильний чутливий орган, що складається з голівки, тіла та парних ніжок, прикріплених до сідничо-лобкових гілок.',
    },
    functionText: {
      es: 'Estructura especializada de máxima densidad sensitiva somática e inervación a través del nervio dorsal del clítoris (ramo del nervio pudendo).',
      en: 'Specialized organ with dense sensory innervation conveyed via the dorsal nerve of the clitoris (pudendal branch).',
      uk: 'Спеціалізований орган високої чутливості, інервований тильним нервом клітора (гілка соромітного нерва).',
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
