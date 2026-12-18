// Nagpur-specific structured content for the trilingual public portal.
// District facts should be reviewed against the official sources in district.js before deployment.

const placeArts = [
  "zero-mile", "deekshabhoomi", "ambazari", "zoo", "ramtek", "khindsi",
  "sitabuldi", "science", "vidhan", "pench", "collector", "kalidas",
];

export const places = {
  mr: [
    { name: "झिरो माईल स्टोन", text: "नागपूरच्या मध्यवर्ती स्थानाशी जोडलेले सर्वेक्षण संदर्भबिंदू; वालुकाश्म स्तंभ आणि चार अश्वशिल्पे ही याची ओळख." },
    { name: "दीक्षाभूमी", text: "१४ ऑक्टोबर १९५६ रोजी डॉ. बाबासाहेब आंबेडकरांनी बौद्ध धम्माचा स्वीकार केलेले महत्त्वाचे बौद्ध तीर्थक्षेत्र." },
    { name: "अंबाझरी तलाव", text: "सेमिनरी हिल्सजवळील नागपुरातील प्रसिद्ध तलाव; हिरवाई, उद्यान आणि फिरण्यासाठीचे मार्ग यासाठी परिचित." },
    { name: "महाराजबाग प्राणिसंग्रहालय", text: "मध्य नागपुरातील ऐतिहासिक प्राणिसंग्रहालय आणि वनस्पती उद्यान; कुटुंबे आणि विद्यार्थी भेट देतात." },
    { name: "रामटेक मंदिर समूह", text: "खिंडसी तलावाजवळील डोंगरावरील मंदिर समूह; रामायण परंपरा आणि कालिदासाच्या मेघदूताशी जोडलेला." },
    { name: "खिंडसी तलाव", text: "रामटेकजवळील तलाव; बोटिंग, जलक्रीडा आणि आजूबाजूच्या वनराईसाठी विदर्भात लोकप्रिय." },
    { name: "सीताबुल्दी किल्ला", text: "१८१७ च्या सीताबुल्दी युद्धाशी संबंधित डोंगरावरील किल्ला; लष्करी नियंत्रणामुळे प्रवेश मर्यादित आहे." },
    { name: "रामण विज्ञान केंद्र", text: "विद्यार्थी आणि अभ्यागतांसाठी परस्परसंवादी प्रदर्शने आणि तारांगण असलेले विज्ञान केंद्र." },
    { name: "विधान भवन", text: "नागपुरातील महाराष्ट्र विधानमंडळ संकुल; राज्याच्या हिवाळी अधिवेशनाचे यजमान स्थान." },
    { name: "पेंच व्याघ्र क्षेत्र", text: "पेंच नदीच्या आसपासचा वनप्रदेश; व्यापक नागपूर प्रदेशात व्याघ्र अधिवास आणि वन्यजीव पर्यटनासाठी प्रसिद्ध." },
    { name: "जिल्हाधिकारी कार्यालय", text: "सिव्हिल लाईन्समधील जिल्हा प्रशासनाचे केंद्र; चौदा तालुक्यांतील महसूल आणि नागरिक सेवांचे समन्वय." },
    { name: "कालिदास महोत्सव", text: "महाकवी कालिदासांच्या स्मृतिप्रीत्यर्थ नागपूर आणि रामटेक येथे होणारा वार्षिक कलाविष्कारांचा उत्सव." },
  ],
  hi: [
    { name: "जीरो माइल स्टोन", text: "नागपुर की केंद्रीय स्थिति से जुड़ा सर्वेक्षण संदर्भ-बिंदु; बलुआ पत्थर का स्तंभ और चार अश्व मूर्तियाँ इसकी पहचान हैं।" },
    { name: "दीक्षाभूमि", text: "14 अक्टूबर 1956 को डॉ. बी. आर. आंबेडकर द्वारा बौद्ध धम्म अपनाने का प्रमुख बौद्ध तीर्थस्थल।" },
    { name: "अंबाझरी झील", text: "सेमिनरी हिल्स के पास नागपुर की प्रसिद्ध झील; हरियाली, उद्यान और टहलने के मार्गों के लिए जानी जाती है।" },
    { name: "महाराजबाग चिड़ियाघर", text: "मध्य नागपुर का ऐतिहासिक चिड़ियाघर और वनस्पति उद्यान; परिवारों और विद्यार्थियों का प्रिय स्थल।" },
    { name: "रामटेक मंदिर समूह", text: "खिंदसी झील के पास पहाड़ी पर स्थित मंदिर समूह; रामायण परंपरा और कालिदास के मेघदूत से जुड़ा।" },
    { name: "खिंदसी झील", text: "रामटेक के पास की झील; नौकायन, जलक्रीड़ा और वनाच्छादित परिवेश के लिए विदर्भ में लोकप्रिय।" },
    { name: "सीताबुल्दी किला", text: "1817 के सीताबुल्दी युद्ध से जुड़ा पहाड़ी किला; सैन्य नियंत्रण के कारण प्रवेश सीमित है।" },
    { name: "रमण विज्ञान केंद्र", text: "विद्यार्थियों और आगंतुकों के लिए इंटरैक्टिव प्रदर्शनियों और तारामंडल वाला विज्ञान केंद्र।" },
    { name: "विधान भवन", text: "नागपुर का महाराष्ट्र विधानमंडल परिसर; राज्य के शीतकालीन सत्र का आयोजन स्थल।" },
    { name: "पेंच टाइगर क्षेत्र", text: "पेंच नदी के आसपास का वन क्षेत्र; व्यापक नागपुर क्षेत्र में बाघ आवास और वन्यजीव पर्यटन के लिए प्रसिद्ध।" },
    { name: "जिला कलेक्टर कार्यालय", text: "सिविल लाइंस में जिला प्रशासन का केंद्र; चौदह तालुकों में राजस्व और नागरिक सेवाओं का समन्वय।" },
    { name: "कालिदास महोत्सव", text: "महाकवि कालिदास की स्मृति में नागपुर और रामटेक में आयोजित वार्षिक कला एवं संस्कृति उत्सव।" },
  ],
  en: [
    { name: "Zero Mile Stone", text: "A sandstone pillar and four horse sculptures marking the survey reference point associated with Nagpur’s central location." },
    { name: "Deekshabhoomi", text: "A major Buddhist pilgrimage centre where Dr. B. R. Ambedkar embraced Buddhism on 14 October 1956." },
    { name: "Ambazari Lake", text: "One of Nagpur’s best-known lakes, with green surroundings and walking paths near Seminary Hills." },
    { name: "Maharajbagh Zoo", text: "A historic zoo and botanical garden in central Nagpur, popular with families and school groups." },
    { name: "Ramtek Temple Complex", text: "A hilltop temple complex near Khindsi Lake, associated with Ramayana traditions and Kalidasa’s Meghaduta." },
    { name: "Khindsi Lake", text: "A lake near Ramtek known for boating, water sports and its forested surroundings." },
    { name: "Sitabuldi Fort", text: "A hill fort associated with the 1817 Battle of Sitabuldi; access is restricted because it is under military control." },
    { name: "Raman Science Centre", text: "A science centre and planetarium with interactive exhibits for students and visitors." },
    { name: "Vidhan Bhavan", text: "The Maharashtra Legislative Assembly complex in Nagpur, which hosts the state’s winter session." },
    { name: "Pench Tiger Landscape", text: "Forest around the Pench river, known for tiger habitat and wildlife tourism in the wider Nagpur region." },
    { name: "District Collector Office", text: "The seat of district administration in Civil Lines, coordinating revenue and citizen services across 14 talukas." },
    { name: "Kalidas Festival", text: "An annual performing-arts celebration honouring Kalidasa, held in Nagpur and Ramtek." },
  ],
};

for (const lang of Object.keys(places)) {
  places[lang] = places[lang].map((place, index) => ({ ...place, art: placeArts[index] }));
}

const famousArts = ["orange", "forest", "zero-mile", "deekshabhoomi", "kalidas", "ambazari"];

export const famous = {
  mr: [
    { title: "नारिंगी नगरी", text: "नागपूर आणि आसपासचा प्रदेश नागपुरी संत्रीसाठी प्रसिद्ध आहे; कातोल, नरखेड, कळमेश्वर, सावनेर आणि भिवापुर हे महत्त्वाचे उत्पादक तालुके आहेत." },
    { title: "व्याघ्र भूमी आणि पेंच", text: "पेंच नदी, वनक्षेत्र आणि व्याघ्र अधिवासामुळे नागपूरला ‘व्याघ्र राजधानी’ अशी ओळख मिळाली आहे." },
    { title: "झिरो माईल आणि मध्यवर्ती स्थान", text: "झिरो माईल स्टोन नागपुराची ऐतिहासिक सर्वेक्षण खूण आहे; शहर रस्ते, रेल्वे आणि लॉजिस्टिक्सचे महत्त्वाचे केंद्र आहे." },
    { title: "दीक्षाभूमी आणि बौद्ध वारसा", text: "डॉ. बाबासाहेब आंबेडकर आणि लाखो अनुयायांनी १९५६ मध्ये धम्मस्वीकार केलेल्या स्थळाचे ही १९५६ मधील ऐतिहासिक घटना दर्शवणारे स्थळ आहे." },
    { title: "कालिदास, रामटेक आणि कला", text: "रामटेकचा निसर्गसौंदर्य आणि कालिदासाची साहित्यपरंपरा संगीत, नृत्य आणि नाट्य महोत्सवातून साजरी होते." },
    { title: "तलाव, उद्याने आणि हिरवाई", text: "अंबाझरी, फुटाळा, गांधीसागर आणि सेमिनरी हिल्स नागपुराच्या शहरी जीवनाला हिरवा आणि मोकळा श्वास देतात." },
  ],
  hi: [
    { title: "ऑरेंज सिटी", text: "नागपुर और आसपास का क्षेत्र नागपुरी संतरे के लिए प्रसिद्ध है; काटोल, नरखेड़, कलमेश्वर, सौनर और भीवापुर प्रमुख उत्पादक तालुके हैं।" },
    { title: "टाइगर लैंड और पेंच", text: "पेंच नदी, वन क्षेत्र और बाघ आवास के कारण नागपुर को ‘टाइगर कैपिटल’ की पहचान मिली है।" },
    { title: "जीरो माइल और केंद्रीय स्थिति", text: "जीरो माइल स्टोन नागपुर का ऐतिहासिक सर्वेक्षण चिह्न है; शहर सड़क, रेल और लॉजिस्टिक्स का महत्वपूर्ण केंद्र है।" },
    { title: "दीक्षाभूमि और बौद्ध विरासत", text: "यह वह स्थल है जहाँ 1956 में डॉ. बी. आर. आंबेडकर और उनके लाखों अनुयायियों ने बौद्ध धम्म अपनाया।" },
    { title: "कालिदास, रामटेक और कला", text: "रामटेक की प्राकृतिक सुंदरता और कालिदास की साहित्यिक परंपरा संगीत, नृत्य और नाटक महोत्सव में जीवंत होती है।" },
    { title: "झीलें, उद्यान और हरियाली", text: "अंबाझरी, फुताला, गांधीसागर और सेमिनरी हिल्स नागपुर के शहरी जीवन को हरियाली और खुला स्थान देते हैं।" },
  ],
  en: [
    { title: "The Orange City", text: "Nagpur and its surrounding district are renowned for Nagpur mandarins. Katol, Narkhed, Kalmeshwar, Saoner and Bhiwapur are important orange-growing talukas." },
    { title: "Tiger Land & Pench", text: "The Pench river, forest tracts and tiger habitat contribute to Nagpur’s identity as the ‘Tiger Capital of India’." },
    { title: "Zero Mile & Central Location", text: "The Zero Mile Stone is Nagpur’s historic survey marker. The city is also a major road, rail and logistics hub." },
    { title: "Deekshabhoomi & Buddhist Heritage", text: "This is the place where Dr. B. R. Ambedkar and hundreds of thousands of followers embraced Buddhism in 1956." },
    { title: "Kalidasa, Ramtek & the Arts", text: "Ramtek’s landscape and Kalidasa’s literary legacy come alive through annual music, dance and theatre celebrations." },
    { title: "Lakes, Gardens & Greenery", text: "Ambazari, Futala, Gandhisagar and Seminary Hills bring green, open spaces into everyday life in Nagpur." },
  ],
};

for (const lang of Object.keys(famous)) {
  famous[lang] = famous[lang].map((item, index) => ({ ...item, art: famousArts[index] }));
}

export const faqs = {
  mr: [
    { q: "नमुना तक्रार प्रवाह कसा पाहायचा?", a: "‘तक्रार नोंदवा’मधील स्थानिक नमुना प्रवाह वापरा. कोणताही तपशील सरकारी कार्यालयात पाठवला जात नाही; फक्त बनावट चाचणी माहिती वापरा." },
    { q: "नमुना नोंद कशी पाहायची?", a: "‘तक्रार पाहा’मध्ये NGP नमुना क्रमांक वापरून या प्रोटोटाइपमधील काल्पनिक टाइमलाइन उघडा. ही सरकारी तक्रार नाही." },
    { q: "३० दिवसांची मुदत अधिकृत आहे का?", a: "नाही. ३० दिवस आणि इतर वेळा केवळ इंटरफेसमधील उदाहरणे आहेत; अधिकृत सेवा-मुदत किंवा हमी नाही." },
    { q: "हा मोबाइल क्रमांक सुरक्षितपणे पडताळतो का?", a: "नाही. या प्रोटोटाइपमध्ये OTP पायरी स्थानिकरीत्या सिम्युलेट होते; कोणताही SMS पाठवला जात नाही आणि ही ओळख पडताळणी नाही." },
    { q: "OTP मिळाला नाही तर काय करावे?", a: "कोणताही OTP/SMS पाठवला जात नाही. नमुना प्रवाह पुढे नेण्यासाठी सहा अंक टाका; खरा मोबाइल क्रमांक वापरू नका." },
    { q: "नमुना तक्रार पुन्हा उघडता येते का?", a: "या प्रोटोटाइपमध्ये १५ दिवसांची पुनःउघडण्याची पायरी दाखवली आहे. ती वास्तविक सेवा-नियम किंवा सरकारी निर्णय नाही." },
    { q: "तालुका केंद्रावर प्रत्यक्ष मदत मिळते का?", a: "हा प्रोटोटाइप कोणत्याही प्रत्यक्ष सहायता केंद्राची पुष्टी करत नाही. अधिकृत माहिती जिल्हा प्रशासनाकडून तपासा." },
    { q: "हे अधिकृत सरकारी संकेतस्थळ आहे का?", a: "नाही. हा स्वतंत्र नागपूर जिल्हा कार्यप्रवाह प्रोटोटाइप आहे. वापरकर्ते, तक्रारी, आकडे आणि परिणाम नमुना आहेत." },
  ],
  hi: [
    { q: "नमूना शिकायत प्रवाह कैसे देखें?", a: "‘शिकायत दर्ज करें’ में स्थानीय नमूना प्रवाह आज़माएँ। कोई विवरण सरकारी कार्यालय को नहीं भेजा जाता; केवल काल्पनिक परीक्षण जानकारी दें।" },
    { q: "नमूना रिकॉर्ड कैसे देखें?", a: "‘शिकायत ट्रैक करें’ में NGP नमूना नंबर से इस प्रोटोटाइप की काल्पनिक टाइमलाइन खोलें। यह सरकारी शिकायत नहीं है।" },
    { q: "क्या 30 दिन की अवधि आधिकारिक है?", a: "नहीं। 30 दिन और अन्य समय केवल इंटरफेस के उदाहरण हैं; वे आधिकारिक सेवा-अवधि या गारंटी नहीं हैं।" },
    { q: "क्या यह मोबाइल नंबर को सुरक्षित रूप से सत्यापित करता है?", a: "नहीं। इस प्रोटोटाइप में OTP चरण स्थानीय रूप से सिमुलेट होता है; कोई SMS नहीं भेजा जाता और यह पहचान सत्यापन नहीं है।" },
    { q: "OTP न मिले तो क्या करें?", a: "कोई OTP/SMS नहीं भेजा जाता। नमूना प्रवाह आगे बढ़ाने के लिए छह अंक डालें; असली मोबाइल नंबर न दें।" },
    { q: "क्या नमूना शिकायत फिर से खोली जा सकती है?", a: "इस प्रोटोटाइप में 15 दिन के भीतर फिर खोलने का चरण दिखता है। यह वास्तविक सेवा नियम या सरकारी निर्णय नहीं है।" },
    { q: "क्या तालुका केंद्र पर वास्तविक सहायता मिलती है?", a: "यह प्रोटोटाइप किसी वास्तविक सहायता केंद्र की पुष्टि नहीं करता। आधिकारिक जानकारी जिला प्रशासन से जाँचें।" },
    { q: "क्या यह आधिकारिक सरकारी वेबसाइट है?", a: "नहीं। यह स्वतंत्र नागपुर जिला कार्यप्रवाह प्रोटोटाइप है। उपयोगकर्ता, शिकायतें, आंकड़े और परिणाम नमूना हैं।" },
  ],
  en: [
    { q: "How do I explore the complaint sample?", a: "Use the local sample flow on Raise Complaint. No details are sent to a government office; enter invented test data only." },
    { q: "How do I view a sample record?", a: "Open Track Complaint and use an NGP sample ID to view a fictional timeline in this prototype. It is not a government complaint." },
    { q: "Is the 30-day timeline official?", a: "No. The 30-day example and other dates are interface illustrations, not official service standards or guarantees." },
    { q: "Does the phone step securely verify my number?", a: "No. The OTP step is simulated locally; no SMS is sent and it is not identity verification." },
    { q: "What if I do not receive an OTP?", a: "No OTP or SMS is sent. Enter six digits to continue the sample; do not use a real mobile number." },
    { q: "Can a sample complaint be reopened?", a: "The sample illustrates a 15-day reopening step. It is not a real service rule or government decision." },
    { q: "Is real help available at a taluka centre?", a: "This prototype does not confirm any real help centre. Check the official district administration for current information." },
    { q: "Is this an official government website?", a: "No. This is an independent Nagpur District workflow prototype. Users, complaints, metrics and outcomes are synthetic." },
  ],
};

export const galleryVideos = [];

export const galleryImages = [
  { art: "zero-mile", name: "Zero Mile Stone" },
  { art: "deekshabhoomi", name: "Deekshabhoomi" },
  { art: "ambazari", name: "Ambazari Lake" },
  { art: "zoo", name: "Maharajbagh Zoo" },
  { art: "ramtek", name: "Ramtek Temple Complex" },
  { art: "khindsi", name: "Khindsi Lake" },
  { art: "sitabuldi", name: "Sitabuldi Fort" },
  { art: "science", name: "Raman Science Centre" },
  { art: "vidhan", name: "Vidhan Bhavan" },
  { art: "pench", name: "Pench Tiger Landscape" },
  { art: "collector", name: "District Collector Office" },
  { art: "kalidas", name: "Kalidas Festival" },
];
