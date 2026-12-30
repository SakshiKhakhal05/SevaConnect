const hindi = {
      "Choose a future date and time": "आगे की तारीख और समय चुनें",
      "Email": "ईमेल",
  "Password": "पासवर्ड",
  "Wrong email or password": "ईमेल या पासवर्ड गलत है",
  "Enter email and password": "ईमेल और पासवर्ड डालें",
      "Book appointment": "अपॉइंटमेंट बुक करें",
  "Booked! ID:": "बुक हो गया! ID:",
  "Slot already taken": "यह समय पहले ही बुक है",
  "Choose service, date and time": "सेवा, तारीख और समय चुनें",
  "Please log in": "कृपया लॉग इन करें",
  "Server not reachable": "सर्वर से संपर्क नहीं हो पा रहा",
  // screen
  "Hello": "नमस्ते",
  "What do you need?": "क्या काम है?",
  "Log in": "लॉग इन",
  "Log out": "लॉग आउट",
  "Log in to book": "बुक करने के लिए लॉग इन करें",
  "Search a service": "सेवा खोजें",
  "Home": "होम",
  "My requests": "मेरे आवेदन",
  "Back": "वापस",
  "Missing": "बाकी दस्तावेज़",

  // services
  "Residence certificate": "निवास प्रमाण पत्र",
  "Income certificate": "आय प्रमाण पत्र",
  "PAN card": "पैन कार्ड",
  "Exam form": "परीक्षा फ़ॉर्म",
  "Bill payment": "बिल भुगतान",
  "Proof of where you live": "आपके निवास का प्रमाण",
  "Proof of family income": "पारिवारिक आय का प्रमाण",
  "New PAN card application": "नए पैन कार्ड का आवेदन",
  "Help filling exam forms": "परीक्षा फ़ॉर्म भरने में मदद",
  "Electricity and water bills": "बिजली और पानी के बिल",

  // documents
  "Identity proof": "पहचान प्रमाण",
  "Address proof": "पते का प्रमाण",
  "Salary slip or income declaration": "वेतन पर्ची या आय घोषणा",
  "Date of birth proof": "जन्म तिथि प्रमाण",
  "Passport size photo": "पासपोर्ट साइज़ फ़ोटो",
  "Previous marksheet": "पिछली मार्कशीट",
  "Old bill or consumer number": "पुराना बिल या उपभोक्ता नंबर",
};

export function translate(lang, text) {
  return lang === "hi" ? hindi[text] || text : text;
}