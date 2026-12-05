// Initial catalogue. Prices are deliberately not set (shown as "Contact for Price").
// Descriptions are short, general summaries; edit them anytime from the Admin Dashboard.
// nameHi / descriptionHi are the Hindi versions shown on the Hindi website (/hi).
type Item = { name: string; nameHi: string; description: string; descriptionHi: string };
export const CATALOGUE: { name: string; nameHi: string; description: string; descriptionHi: string; products: Item[] }[] = [
  {
    name: "Artificial Insemination Equipment",
    nameHi: "कृत्रिम गर्भाधान (AI) उपकरण",
    description: "Guns, sheaths, containers and accessories for bovine artificial insemination.",
    descriptionHi: "पशुओं के कृत्रिम गर्भाधान के लिए गन, शीथ, कंटेनर और अन्य सहायक सामान।",
    products: [
      { name: "AI Sheath", nameHi: "एआई शीथ", description: "Disposable sheath for use with an artificial insemination gun.", descriptionHi: "कृत्रिम गर्भाधान गन के साथ उपयोग के लिए डिस्पोज़ेबल शीथ।" },
      { name: "AI Sheath IMP", nameHi: "एआई शीथ IMP", description: "Imported disposable sheath for use with an artificial insemination gun.", descriptionHi: "कृत्रिम गर्भाधान गन के साथ उपयोग के लिए आयातित डिस्पोज़ेबल शीथ।" },
      { name: "AI Gun Steel", nameHi: "एआई गन स्टील", description: "Reusable stainless steel artificial insemination gun.", descriptionHi: "दोबारा उपयोग होने वाली स्टेनलेस स्टील की कृत्रिम गर्भाधान गन।" },
      { name: "AI Gun Steel IMP", nameHi: "एआई गन स्टील IMP", description: "Imported reusable stainless steel artificial insemination gun.", descriptionHi: "आयातित, दोबारा उपयोग होने वाली स्टेनलेस स्टील की कृत्रिम गर्भाधान गन।" },
      { name: "AI Gun Steel Container", nameHi: "एआई गन स्टील कंटेनर", description: "Protective container for storing and carrying a steel AI gun.", descriptionHi: "स्टील एआई गन को सुरक्षित रखने और ले जाने के लिए कंटेनर।" },
      { name: "AI Digital Gun", nameHi: "एआई डिजिटल गन", description: "Digital artificial insemination gun.", descriptionHi: "डिजिटल कृत्रिम गर्भाधान गन।" },
      { name: "Ovulation Gun", nameHi: "ओव्यूलेशन गन", description: "Ovulation gun for veterinary reproductive use.", descriptionHi: "पशु प्रजनन उपचार में उपयोग होने वाली ओव्यूलेशन गन।" },
      { name: "Sheath Container", nameHi: "शीथ कंटेनर", description: "Container for storing and carrying AI sheaths hygienically.", descriptionHi: "एआई शीथ को साफ़-सुथरे तरीके से रखने और ले जाने के लिए कंटेनर।" },
      { name: "Straw Cutter", nameHi: "स्ट्रॉ कटर", description: "Cutter for cleanly opening semen straws before insemination.", descriptionHi: "गर्भाधान से पहले सीमेन स्ट्रॉ को साफ़ काटने के लिए कटर।" },
      { name: "Thawing Card", nameHi: "थॉइंग कार्ड", description: "Reference card for thawing semen straws.", descriptionHi: "सीमेन स्ट्रॉ को पिघलाने (थॉइंग) के लिए संदर्भ कार्ड।" },
    ],
  },
  {
    name: "Veterinary Surgical Equipment",
    nameHi: "पशु चिकित्सा सर्जिकल उपकरण",
    description: "Surgical kits, needles, punchers, speculums and drenchers for veterinary use.",
    descriptionHi: "पशु चिकित्सा के लिए सर्जिकल किट, सुइयाँ, पंचर, स्पेकुलम और ड्रेंचर।",
    products: [
      { name: "Surgical Kit Small", nameHi: "सर्जिकल किट (छोटी)", description: "Compact veterinary surgical kit.", descriptionHi: "छोटी पशु चिकित्सा सर्जिकल किट।" },
      { name: "Rumen Puncher", nameHi: "रूमेन पंचर", description: "Rumen puncher (trocar) for veterinary use.", descriptionHi: "पशु चिकित्सा में उपयोग के लिए रूमेन पंचर (ट्रोकार)।" },
      { name: "Rumen Puncher SS", nameHi: "रूमेन पंचर SS", description: "Stainless steel rumen puncher (trocar) for veterinary use.", descriptionHi: "पशु चिकित्सा में उपयोग के लिए स्टेनलेस स्टील रूमेन पंचर (ट्रोकार)।" },
      { name: "Stitching Needle 8 SS", nameHi: "टांका सुई 8 SS", description: "Stainless steel veterinary stitching needle, size 8.", descriptionHi: "स्टेनलेस स्टील की पशु चिकित्सा टांका सुई, साइज़ 8।" },
      { name: "Stitching Needle 10 SS", nameHi: "टांका सुई 10 SS", description: "Stainless steel veterinary stitching needle, size 10.", descriptionHi: "स्टेनलेस स्टील की पशु चिकित्सा टांका सुई, साइज़ 10।" },
      { name: "Stitching Needle 12 SS", nameHi: "टांका सुई 12 SS", description: "Stainless steel veterinary stitching needle, size 12.", descriptionHi: "स्टेनलेस स्टील की पशु चिकित्सा टांका सुई, साइज़ 12।" },
      { name: "Stitching Needle 10 SS Black Handle", nameHi: "टांका सुई 10 SS (काला हैंडल)", description: "Stainless steel veterinary stitching needle, size 10, with black handle.", descriptionHi: "काले हैंडल वाली स्टेनलेस स्टील की पशु चिकित्सा टांका सुई, साइज़ 10।" },
      { name: "Speculum 6 Inches", nameHi: "स्पेकुलम 6 इंच", description: "Veterinary speculum, 6 inches.", descriptionHi: "पशु चिकित्सा स्पेकुलम, 6 इंच।" },
      { name: "300 ml Drencher", nameHi: "300 मि.ली. ड्रेंचर", description: "300 ml drencher for administering oral liquids to livestock.", descriptionHi: "पशुओं को मुँह से तरल दवा पिलाने के लिए 300 मि.ली. ड्रेंचर।" },
    ],
  },
  {
    name: "Dairy Farm and Animal Care Equipment",
    nameHi: "डेयरी फार्म और पशु देखभाल उपकरण",
    description: "Everyday tools for dairy farms: dehorners, hoof care, markers and measuring tools.",
    descriptionHi: "डेयरी फार्म के रोज़मर्रा के औज़ार: डीहॉर्नर, खुर की देखभाल, मार्कर और नापने के उपकरण।",
    products: [
      { name: "Metal Detector", nameHi: "मेटल डिटेक्टर", description: "Metal detector for livestock use.", descriptionHi: "पशुओं के लिए मेटल डिटेक्टर।" },
      { name: "Electric Dehorn", nameHi: "इलेक्ट्रिक डीहॉर्नर", description: "Electric dehorner for calves.", descriptionHi: "बछड़ों के सींग रोकने (डीहॉर्निंग) के लिए इलेक्ट्रिक डीहॉर्नर।" },
      { name: "Dehorn", nameHi: "डीहॉर्नर", description: "Dehorner for calves.", descriptionHi: "बछड़ों के सींग रोकने (डीहॉर्निंग) के लिए डीहॉर्नर।" },
      { name: "Marker Pen", nameHi: "मार्कर पेन", description: "Livestock marker pen for identifying animals.", descriptionHi: "पशुओं की पहचान के लिए मार्कर पेन।" },
      { name: "Measuring Tape", nameHi: "मापने का टेप", description: "Livestock measuring tape.", descriptionHi: "पशुओं को मापने का टेप।" },
      { name: "Hoof Pick", nameHi: "खुर पिक", description: "Hoof pick for cleaning hooves.", descriptionHi: "खुर साफ़ करने के लिए हूफ़ पिक।" },
      { name: "Hoof Nipper Small", nameHi: "खुर निपर (छोटा)", description: "Small hoof nipper for hoof trimming.", descriptionHi: "खुर काटने/तराशने के लिए छोटा निपर।" },
      { name: "Hoof Cutter IMP", nameHi: "खुर कटर IMP", description: "Imported hoof cutter for hoof trimming.", descriptionHi: "खुर काटने/तराशने के लिए आयातित कटर।" },
    ],
  },
];
