/**
 * ScamShield Frontend Application
 *
 * Fully integrated with backend server for live Gemini fraud analysis:
 * - Direct AI analysis for custom messages and uploaded screenshots
 * - Fast local sample demonstrations for instant educational testing
 * - Bilingual support: English and Nepali (Devanagari)
 * - Support for Romanized Nepali ("tapai ko account block hunchha...")
 * - Anonymous rate limit handling (10 checks/hour) and daily cap handling
 */

(function () {
  'use strict';

  const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
  const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

  let currentLang = 'en';
  let selectedSampleId = null;
  let uploadedFile = null;
  let lastRenderedResult = null;
  let previewObjectUrl = null;

  // Distinct Accessible Verdict Icons (Color + Shape + Words for color-blind users)
  const VERDICT_ICONS = {
    'Likely Scam': `
      <svg width="52" height="52" viewBox="0 0 52 52" fill="none" aria-hidden="true">
        <path d="M18 5H34L47 18V34L34 47H18L5 34V18L18 5Z" fill="#B42318"/>
        <path d="M26 15V29" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="26" cy="37.5" r="2.8" fill="#FFFFFF"/>
      </svg>
    `,
    Suspicious: `
      <svg width="52" height="52" viewBox="0 0 52 52" fill="none" aria-hidden="true">
        <path d="M26 6L49 45H3L26 6Z" fill="#B54708" stroke="#B54708" stroke-width="3" stroke-linejoin="round"/>
        <path d="M26 19V31" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="26" cy="39" r="2.6" fill="#FFFFFF"/>
      </svg>
    `,
    'Looks OK': `
      <svg width="52" height="52" viewBox="0 0 52 52" fill="none" aria-hidden="true">
        <circle cx="26" cy="26" r="22" fill="#067647"/>
        <path d="M16.5 26.5L23 33L36 19.5" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `
  };

  // Plain-language UI translations
  const UI_STRINGS = {
    en: {
      skipToMain: 'Skip to message checker',
      stagePill: 'AI ACTIVE',
      stageNotice:
        'Live Gemini cyber fraud analysis enabled. Zero data storage — your messages are analyzed in memory only.',
      tagline: 'AI-powered cyber safety assistant',
      heroTitle:
        'Not sure if a message or payment request is real? Check here before you click or pay.',
      heroSubtitle:
        'Paste any SMS, WhatsApp, Messenger, Viber, or email message — in English, नेपाली, or Romanized Nepali — or add a screenshot.',
      neStageNoteTitle: 'Nepali Language Support:',
      neStageNoteBody:
        'You can type in English, Devanagari Nepali, or Romanized Nepali (e.g. "tapai ko account block hunchha"). Gemini responds in the chosen language.',
      tryExamplesHeading: 'Try an example message:',
      tryExamplesHint: 'Tap one below to see how ScamShield explains it',
      sample1Tag: 'Sample Scam • Romanized Nepali',
      sample1Title: 'Fake eSewa account block link',
      sample2Tag: 'Sample Scam • Prize Fee',
      sample2Title: 'Fake Ncell Rs. 2,50,000 lucky draw',
      sample3Tag: 'Sample Scam • Overseas Job',
      sample3Title: 'Urgent Dubai job asking for visa fee',
      sample4Tag: 'Genuine Example',
      sample4Title: 'Normal login code saying “Do not share”',
      inputLabel: 'Paste the message or link here',
      clearBtn: 'Clear text',
      inputPlaceholder:
        "Example: 'Tapai ko account block hunchha, yo link ma click garnus...' or paste any suspicious message or website link here.",
      uploadBtn: 'Upload screenshot',
      uploadHelper: 'JPG, PNG, or WEBP (max 5 MB) — works with phone camera or gallery',
      screenshotStageNote: 'Ready for AI visual scam inspection',
      removeScreenshotBtn: 'Remove',
      privacyNotice: 'Your message is analyzed and not saved.',
      checkBtn: 'Check This Message',
      loadingTitle: 'Checking carefully for scam signs…',
      loadingBody:
        'Take a calm breath — pausing to check before clicking or paying is the safest habit.',
      demoResultBadge: 'AI Analysis',
      demoResultExplanation:
        'Analyzed with Gemini fraud detection. Remember that automated checks cannot offer absolute certainty — verify independently.',
      sampleBadge: 'Educational Sample',
      sampleExplanation:
        'This is a verified example of how common Nepal scams look and how to protect yourself.',
      redFlagsHeading: 'Warning signs we noticed',
      okNotesHeading: 'Helpful things we noticed',
      whatToDoHeading: 'What to do now',
      checklistHelper: 'You can tap each step below to tick it off as you go:',
      whatNotToDoHeading: 'What NOT to do',
      verifySafelyHeading: 'How to check safely',
      copySummaryBtn: 'Copy summary to share with family',
      copiedBtn: 'Summary copied!',
      copySuccessMessage:
        'Copied! You can now paste and share this safety summary on WhatsApp, Messenger, Viber, or SMS.',
      checkAnotherBtn: 'Check another message',
      reportHeading: 'Report this scam',
      reportIntro:
        'If someone tried to trick you or if you already sent money or a secret code, contact official support right away. (Official contact details below are placeholders to be verified before launch):',
      reportPoliceLabel: 'Police cyber support:',
      reportBankLabel: 'Wallet or bank helpline:',
      reportTelecomLabel: 'Mobile network support:',
      footerDisclaimer:
        'ScamShield gives helpful safety guidance, but no automated check is 100% certain. When in doubt, pause and verify directly using your official bank or wallet app.',
      emptyInputAlert:
        'Please paste a message or link first, upload a screenshot, or tap one of the example messages above.',
      invalidFileTypeAlert:
        'Please choose a JPG, PNG, or WEBP image file.',
      fileTooLargeAlert:
        'That image is larger than 5 MB. Please choose a smaller screenshot or crop it first.',
      verdictLabels: {
        'Likely Scam': 'Likely Scam',
        Suspicious: 'Suspicious',
        'Looks OK': 'Looks OK'
      },
      confidenceLabels: {
        High: 'Confidence: High',
        Medium: 'Confidence: Medium',
        Low: 'Confidence: Low'
      }
    },
    ne: {
      skipToMain: 'सन्देश जाँच्ने ठाउँमा जानुहोस्',
      stagePill: 'AI सक्रिय',
      stageNotice:
        'प्रत्यक्ष Gemini साइबर ठगी विश्लेषण सक्रिय छ। कुनै पनि डाटा सुरक्षित राखिँदैन — तपाईंका सन्देशहरू मेमोरीमा मात्र जाँचिन्छन्।',
      tagline: 'AI-संचालित साइबर सुरक्षा सहयोगी',
      heroTitle:
        'कुनै सन्देश वा पैसा पठाउने अनुरोध साँचो हो कि होइन भनी शंका लाग्यो? क्लिक गर्नु वा पैसा पठाउनुअघि यहाँ जाँच्नुहोस्।',
      heroSubtitle:
        'SMS, WhatsApp, Messenger, Viber वा इमेलमा आएको सन्देश (अंग्रेजी, नेपाली वा रोमनाइज्ड नेपालीमा) यहाँ पेस्ट गर्नुहोस् वा स्क्रिनसट राख्नुहोस्।',
      neStageNoteTitle: 'नेपाली भाषा सहयोग:',
      neStageNoteBody:
        'तपाईंले नेपाली वा रोमनाइज्ड नेपाली (जस्तै: "tapai ko account block hunchha") मा सन्देश वा स्क्रिनसट राख्न सक्नुहुन्छ। AI ले नेपालीमै सुरक्षित सल्लाह दिनेछ।',
      tryExamplesHeading: 'उदाहरण सन्देश जाँचेर हेर्नुहोस्:',
      tryExamplesHint: 'ScamShield ले कसरी बुझाउँछ हेर्न तलको कुनै एक बटन थिच्नुहोस्',
      sample1Tag: 'ठगीको उदाहरण • रोमनाइज्ड नेपाली',
      sample1Title: 'नक्कली eSewa खाता ब्लक हुने लिंक',
      sample2Tag: 'ठगीको उदाहरण • पुरस्कार शुल्क',
      sample2Title: 'नक्कली Ncell रु. २,५०,००० उपहार सन्देश',
      sample3Tag: 'ठगीको उदाहरण • वैदेशिक रोजगारी',
      sample3Title: 'दुबई रोजगारीको नाममा तुरुन्त भिसा शुल्क माग',
      sample4Tag: 'सामान्य सन्देशको उदाहरण',
      sample4Title: '“कसैलाई नदिनुहोस्” लेखिएको सामान्य OTP कोड',
      inputLabel: 'शंकास्पद सन्देश वा लिंक यहाँ पेस्ट गर्नुहोस्',
      clearBtn: 'मेटाउनुहोस्',
      inputPlaceholder:
        "उदाहरण: 'Tapai ko account block hunchha, yo link ma click garnus...' वा अन्य कुनै शंकास्पद सन्देश यहाँ राख्नुहोस्।",
      uploadBtn: 'स्क्रिनसट अपलोड गर्नुहोस्',
      uploadHelper: 'JPG, PNG वा WEBP (अधिकतम 5 MB) — फोनको क्यामेरा वा ग्यालरीबाट छान्न मिल्छ',
      screenshotStageNote: 'AI द्वारा दृश्य जाँचका लागि तयार',
      removeScreenshotBtn: 'हटाउनुहोस्',
      privacyNotice: 'तपाईंको सन्देश जाँच मात्र गरिन्छ, कतै सेभ गरिँदैन।',
      checkBtn: 'यो सन्देश जाँच्नुहोस्',
      loadingTitle: 'सन्देशमा ठगीका संकेतहरू जाँचिँदैछ…',
      loadingBody:
        'ढुक्क हुनुहोस् — हतारमा क्लिक गर्नु वा पैसा पठाउनुअघि जाँच्नु नै सबैभन्दा सुरक्षित बानी हो।',
      demoResultBadge: 'AI प्रत्यक्ष जाँच',
      demoResultExplanation:
        'Gemini साइबर विश्लेषणद्वारा जाँच गरिएको। स्वचालित जाँचले १००% सुनिश्चितता प्रदान गर्न सक्दैन — सधैं आधिकारिक स्रोतबाट पक्का गर्नुहोस्।',
      sampleBadge: 'जानकारीमूलक उदाहरण',
      sampleExplanation:
        'यो नेपालमा हुने सामान्य ठगीको प्रमाणित उदाहरण र सुरक्षित रहने उपाय हो।',
      redFlagsHeading: 'हामीले देखेका शंकास्पद संकेतहरू',
      okNotesHeading: 'हामीले देखेका मुख्य कुराहरू',
      whatToDoHeading: 'अब के गर्ने',
      checklistHelper: 'तपाईंले पूरा गर्दै जाँदा प्रत्येक बुँदामा टिक लगाउन सक्नुहुन्छ:',
      whatNotToDoHeading: 'के नगर्ने',
      verifySafelyHeading: 'सुरक्षित तरिकाले कसरी पक्का गर्ने',
      copySummaryBtn: 'परिवारलाई पठाउन सारांश कपी गर्नुहोस्',
      copiedBtn: 'सारांश कपी भयो!',
      copySuccessMessage:
        'कपी भयो! अब तपाईंले यो जानकारी परिवार वा साथीलाई WhatsApp, Messenger, Viber वा SMS मा पेस्ट गरी पठाउन सक्नुहुन्छ।',
      checkAnotherBtn: 'अर्को सन्देश जाँच्नुहोस्',
      reportHeading: 'यो ठगीबारे उजुरी गर्नुहोस्',
      reportIntro:
        'यदि कसैले तपाईंलाई झुक्याउन खोज्यो वा तपाईंले पैसा वा गोप्य कोड पठाइसक्नुभयो भने तुरुन्त आधिकारिक निकायमा सम्पर्क गर्नुहोस् (तलका सम्पर्क विवरणहरू प्रमाणित गर्न बाँकी प्लेसहोल्डर हुन्):',
      reportPoliceLabel: 'प्रहरी साइबर सहायता:',
      reportBankLabel: 'वालेट वा बैंक हेल्पलाइन:',
      reportTelecomLabel: 'मोबाइल सेवा प्रदायक सहायता:',
      footerDisclaimer:
        'ScamShield ले सुरक्षाको लागि उपयोगी सुझाव दिन्छ, तर कुनै पनि स्वचालित जाँच १००% पक्का हुँदैन। शंका लागेमा आफ्नो आधिकारिक बैंक वा वालेट एप खोलेर मात्र पक्का गर्नुहोस्।',
      emptyInputAlert:
        'कृपया पहिले कुनै सन्देश वा लिंक पेस्ट गर्नुहोस्, स्क्रिनसट छान्नुहोस्, वा माथिका उदाहरणमध्ये एउटा थिच्नुहोस्।',
      invalidFileTypeAlert:
        'कृपया JPG, PNG वा WEBP फोटो मात्र छान्नुहोस्।',
      fileTooLargeAlert:
        'यो फोटो 5 MB भन्दा ठूलो छ। कृपया सानो साइजको स्क्रिनसट छान्नुहोस्।',
      verdictLabels: {
        'Likely Scam': 'ठगी हुन सक्ने उच्च सम्भावना (Likely Scam)',
        Suspicious: 'शंकास्पद (Suspicious)',
        'Looks OK': 'सामान्य देखिन्छ (Looks OK)'
      },
      confidenceLabels: {
        High: 'विश्वसनीयता: उच्च (High)',
        Medium: 'विश्वसनीयता: मध्यम (Medium)',
        Low: 'विश्वसनीयता: कम (Low)'
      }
    }
  };

  // Educational Samples (with pre-computed translations)
  const SAMPLE_MESSAGES = {
    'scam-esewa-roman': {
      text: 'Namaste! Tapai ko eSewa account KYC update nabhayera aaja rati 12 baje dekhi block hunchha. Account chalauna turunta yo link ma click garera aafno MPIN ra OTP verify garnus: http://esewa-kyc-nepal-verify.xyz',
      result: {
        en: {
          verdict: 'Likely Scam',
          confidence: 'High',
          summary:
            'This message tries to scare you about your eSewa account closing tonight so you will enter your secret PIN and verification code on a fake look-alike website.',
          red_flags: [
            {
              title: 'Asks for your secret MPIN and OTP code',
              reason:
                'Real eSewa or bank staff will never ask you to type or share your secret PIN or one-time verification code through a message link.'
            },
            {
              title: 'Creates sudden panic ("blocked tonight at 12")',
              reason:
                'Scammers rush you with a midnight deadline so you panic and click before checking carefully.'
            },
            {
              title: 'Suspicious website address (.xyz)',
              reason:
                'The link "esewa-kyc-nepal-verify.xyz" is a fake look-alike address designed to steal your login details, not eSewa’s official app.'
            }
          ],
          what_to_do: [
            'Do not tap the link — close the message right away.',
            'Open your official eSewa app directly on your phone (not from the message link) to see if there is any real KYC notice inside the app.',
            'Block and delete the sender number so you do not tap the link by accident later.',
            'If you already typed your MPIN or OTP on that page, immediately change your MPIN in the official eSewa app and call official customer support.'
          ],
          what_not_to_do: [
            'Never enter your MPIN, password, or OTP on a link sent by SMS, WhatsApp, or Messenger.',
            'Do not call back the phone number that sent this message.'
          ],
          verify_safely:
            'Open the official eSewa app from your phone home screen and check your profile status there, or call the verified customer care number printed inside the official app.'
        },
        ne: {
          verdict: 'Likely Scam',
          confidence: 'High',
          summary:
            'यो सन्देशले आज राति १२ बजे eSewa खाता बन्द हुन्छ भनी डर देखाएर नक्कली वेबसाइटमा तपाईंको गोप्य MPIN र OTP चोर्न खोजेको छ।',
          red_flags: [
            {
              title: 'गोप्य MPIN र OTP कोड मागेको छ',
              reason:
                'सक्कली eSewa वा बैंकका कर्मचारीले कहिल्यै पनि म्यासेजको लिंकबाट तपाईंको गोप्य पिन (MPIN) वा OTP कोड माग्दैनन्।'
            },
            {
              title: 'तुरुन्त डर र हतार पैदा गरेको छ ("आज राति १२ बजे ब्लक")',
              reason:
                'तपाईंले सोच्ने मौका नपाउनुहोस् भनेर ठगहरूले खाता बन्द हुने झुटो समयसीमा दिन्छन्।'
            },
            {
              title: 'शंकास्पद वेबसाइट ठेगाना (.xyz)',
              reason:
                '"esewa-kyc-nepal-verify.xyz" आधिकारिक ठेगाना होइन — यो पासवर्ड चोर्न बनाइएको नक्कली वेबसाइट हो।'
            }
          ],
          what_to_do: [
            'त्यो लिंकमा बिल्कुलै नथिच्नुहोस् र सन्देश बन्द गर्नुहोस्।',
            'म्यासेजको लिंकबाट होइन, आफ्नो फोनमा रहेको आधिकारिक eSewa एप सिधै खोलेर KYC बारे कुनै सूचना छ कि छैन हेर्नुहोस्।',
            'झुक्किएर पछि क्लिक नहोस् भन्नका लागि पठाउने नम्बर ब्लक वा डिलिट गर्नुहोस्।',
            'यदि तपाईंले झुक्किएर पिन वा OTP लेखिसक्नुभएको छ भने तुरुन्त आधिकारिक एपबाट MPIN परिवर्तन गर्नुहोस् र ग्राहक सेवामा खबर गर्नुहोस्।'
          ],
          what_not_to_do: [
            'SMS वा च्याटमा आएको लिंक खोलेर कहिल्यै आफ्नो MPIN, पासवर्ड वा OTP नराख्नुहोस्।',
            'यो सन्देश पठाउने अपरिचित नम्बरमा फोन वा रिप्लाई नगर्नुहोस्।'
          ],
          verify_safely:
            'आफ्नो फोनको होम स्क्रिनबाट आधिकारिक eSewa एप खोली प्रोफाइल जाँच्नुहोस्, वा एपभित्रै दिइएको आधिकारिक ग्राहक सेवा नम्बरमा मात्र सम्पर्क गर्नुहोस्।'
        }
      }
    },

    'scam-ncell-prize': {
      text: 'CONGRATULATIONS! Your mobile number won Rs. 2,50,000 in the Ncell Lucky Draw 2083! To claim your cash prize today, send Rs. 3,500 tax & processing charge via Khalti or eSewa to agent wallet and reply with screenshot.',
      result: {
        en: {
          verdict: 'Likely Scam',
          confidence: 'High',
          summary:
            'Real mobile companies and genuine contests never ask winners to send money first to receive a prize. Paying a "tax" or "processing charge" upfront is a classic lottery scam.',
          red_flags: [
            {
              title: 'Asks you to pay money to get a prize',
              reason:
                'Asking you to send Rs. 3,500 first to unlock a Rs. 2,50,000 prize is one of the clearest signs of fraud.'
            },
            {
              title: 'Payment requested to a personal "agent wallet"',
              reason:
                'Official companies like Ncell never collect taxes or fees through personal eSewa or Khalti accounts on chat.'
            },
            {
              title: 'Unexpected big cash prize for a contest you never entered',
              reason:
                'Random lucky draw messages promising huge cash rewards are sent in bulk to trick people into paying fees.'
            }
          ],
          what_to_do: [
            'Ignore the message and do not send the Rs. 3,500 fee.',
            'Warn older or younger family members at home if similar prize messages are arriving on WhatsApp, imo, or SMS.',
            'Block the sender and delete the conversation.',
            'If you want peace of mind, check offers directly inside the official Ncell App.'
          ],
          what_not_to_do: [
            'Do not send any "tax", "registration", or "delivery" fee — scammers usually ask for even more fees once you pay once.',
            'Do not send photos of your citizenship card, passport, or bank details to claim a prize.'
          ],
          verify_safely:
            'Check official promotions inside the official Ncell App or dial Ncell’s verified customer care shortcode directly from your SIM — never trust numbers inside prize messages.'
        },
        ne: {
          verdict: 'Likely Scam',
          confidence: 'High',
          summary:
            'सक्कली कम्पनीको उपहार जित्दा कहिल्यै पनि पहिले नै पैसा पठाउनु पर्दैन। उपहार पाउन "कर" वा "प्रक्रिया शुल्क" माग्नु ठगीको प्रमुख संकेत हो।',
          red_flags: [
            {
              title: 'उपहार पाउन पहिले पैसा पठाउन भनिएको छ',
              reason:
                'रु. २,५०,००० पुरस्कार पाउन पहिले रु. ३,५०० पठाउनुस् भन्नु स्पष्ट रूपमा ठगी हो।'
            },
            {
              title: 'व्यक्तिगत "एजेन्ट वालेट" मा पैसा मागिएको छ',
              reason:
                'Ncell जस्ता आधिकारिक संस्थाले व्यक्तिगत eSewa वा Khalti खातामा कर वा शुल्क माग्दैनन्।'
            },
            {
              title: 'भाग नै नलिएको चिठ्ठामा ठूलो रकम परेको दाबी',
              reason:
                'यस्ता चिठ्ठा सन्देशहरू धेरै मानिसलाई एकैपटक पठाएर शुल्क असुल्ने प्रयास गरिन्छ।'
            }
          ],
          what_to_do: [
            'यो सन्देशलाई बेवास्ता गर्नुहोस् र रु. ३,५०० शुल्क नपठाउनुहोस्।',
            'घरका परिवारका सदस्यहरूलाई पनि यस्ता उपहार सन्देशबाट सतर्क रहन जानकारी दिनुहोस्।',
            'पठाउने व्यक्तिलाई ब्लक गरी सन्देश डिलिट गर्नुहोस्।',
            'पक्का हुन मन लागे आधिकारिक Ncell एप भित्र मात्र अफरहरू हेर्नुहोस्।'
          ],
          what_not_to_do: [
            'कुनै पनि नाममा "कर" वा "दर्ता शुल्क" नपठाउनुहोस् — एकपटक पठाएपछि ठगले अझ थप पैसा मागिरहन्छन्।',
            'पुरस्कार पाउने नाममा नागरिकता, पासपोर्ट वा बैंक विवरणको फोटो कसैलाई नपठाउनुहोस्।'
          ],
          verify_safely:
            'आफ्नो फोनमा रहेको आधिकारिक Ncell एप खोलेर मात्र आधिकारिक योजना र उपहारबारे बुझ्नुहोस्।'
        }
      }
    },

    'scam-overseas-job': {
      text: 'Urgent hiring for Dubai Airport packaging staff! Salary NPR 1,45,000/month + free food & room. No interview needed. Only 3 seats left today! Send passport photo and Rs. 12,000 medical/visa booking fee within 2 hours to confirm your ticket.',
      result: {
        en: {
          verdict: 'Likely Scam',
          confidence: 'High',
          summary:
            'This message combines unrealistic overseas job promises ("high salary, no interview") with a 2-hour deadline to make you pay Rs. 12,000 before verifying whether the job or agency is legally registered in Nepal.',
          red_flags: [
            {
              title: 'Demands Rs. 12,000 upfront within 2 hours',
              reason:
                'Scammers invent "only 3 seats left today" deadlines so you transfer booking money before checking government labor records.'
            },
            {
              title: 'High salary with "no interview needed"',
              reason:
                'Genuine airport employers do not hire foreign workers by chat message without proper interviews and official labor approval.'
            },
            {
              title: 'Requests your passport photo by chat right away',
              reason:
                'Sending your passport photo to unverified strangers puts you at risk of identity misuse or fake visa documents.'
            }
          ],
          what_to_do: [
            'Do not transfer the Rs. 12,000 fee or send your passport photo.',
            'Ask for the recruitment agency’s official license number and Lot/LT approval number from Nepal’s Department of Foreign Employment (DoFE).',
            'Verify any foreign job demand directly through Nepal’s official Department of Foreign Employment office or official portal before paying a single rupee.',
            'Talk it over with a trusted family member before making any urgent overseas job payment.'
          ],
          what_not_to_do: [
            'Never send visa, medical, or ticket booking money to personal mobile wallets or unverified social media agents.',
            'Do not hand over your original passport or citizenship photos on WhatsApp, Messenger, or TikTok chats.'
          ],
          verify_safely:
            'Check whether the manpower company and job demand (LT number) are officially approved by Nepal’s Department of Foreign Employment (DoFE), and only take official receipts from a licensed office.'
        },
        ne: {
          verdict: 'Likely Scam',
          confidence: 'High',
          summary:
            'यसमा "अन्तर्वार्ता बिना उच्च तलब" को लोभ र "२ घण्टाभित्र ३ सिट मात्र बाँकी" भन्ने हतार देखाएर वैदेशिक रोजगार विभागमा दर्ता भए-नभएको जाँच्न नदिई रु. १२,००० माग्न खोजिएको छ।',
          red_flags: [
            {
              title: '२ घण्टाभित्र रु. १२,००० अग्रिम शुल्क मागिएको छ',
              reason:
                'तपाईंले सरकारी रेकर्ड जाँच्न नभ्याउनुहोस् भनेर "आज ३ सिट मात्र बाँकी" भन्दै हतार लगाइएको छ।'
            },
            {
              title: '"अन्तर्वार्ता बिना" एयरपोर्टमा उच्च तलबको वाचा',
              reason:
                'सक्कली एयरपोर्ट रोजगारीमा च्याटको भरमा बिना अन्तर्वार्ता र बिना श्रम स्वीकृति भर्ना हुँदैन।'
            },
            {
              title: 'तुरुन्त पासपोर्टको फोटो मागिएको छ',
              reason:
                'अपरिचित व्यक्तिलाई पासपोर्टको फोटो पठाउँदा तपाईंको विवरण दुरुपयोग हुन वा नक्कली भिसा कागज बन्न सक्छ।'
            }
          ],
          what_to_do: [
            'रु. १२,००० पैसा र आफ्नो पासपोर्टको फोटो बिल्कुलै नपठाउनुहोस्।',
            'म्यानपावर कम्पनीको दर्ता नम्बर र वैदेशिक रोजगार विभागको पूर्व-स्वीकृति (LT नम्बर) माग्नुहोस्।',
            'कुनै पनि शुल्क बुझाउनुअघि वैदेशिक रोजगार विभागको आधिकारिक कार्यालय वा प्रणालीबाट मागपत्र साँचो हो कि होइन पक्का गर्नुहोस्।',
            'हतारमा पैसा पठाउनुअघि परिवारका भरपर्दा सदस्यसँग सल्लाह गर्नुहोस्।'
          ],
          what_not_to_do: [
            'व्यक्तिगत वालेट वा सामाजिक सञ्जालमा भेटिएका अपरिचित एजेन्टलाई भिसा वा मेडिकल शुल्क नपठाउनुहोस्।',
            'च्याटमा कसैलाई पनि पासपोर्ट वा नागरिकताको फोटो नदिनुहोस्।'
          ],
          verify_safely:
            'वैदेशिक रोजगार विभागबाट इजाजतप्राप्त म्यानपावर र स्वीकृत डिमान्ड (LT नम्बर) जाँचेर आधिकारिक रसिद लिएर मात्र कारोबार गर्नुहोस्।'
        }
      }
    },

    'genuine-otp': {
      text: 'Your eSewa login verification code is 482910. Valid for 5 minutes. Do NOT share this OTP or your MPIN with anyone, including eSewa staff.',
      result: {
        en: {
          verdict: 'Looks OK',
          confidence: 'High',
          summary:
            'This looks like a standard one-time verification code (OTP) message that rightly warns you NOT to share the code. Remember that automated checks cannot offer absolute certainty — always double-check whether YOU just tried to log in.',
          red_flags: [
            {
              title: 'No dangerous links or requests to hand over the code',
              reason:
                'Simply receiving a verification code with a "Do NOT share" warning is normal when you log into your own wallet or bank.'
            },
            {
              title: 'Important check: Did YOU request this login right now?',
              reason:
                'If you did NOT just try to log in, someone else may have typed your phone number — never share this code if anyone calls or messages asking for it.'
            }
          ],
          what_to_do: [
            'If YOU just opened your official eSewa app to log in, you can type this code directly inside your official app.',
            'If you did NOT try to log in right now, simply ignore the message and do not share the code with anyone.',
            'If someone calls or messages saying "I sent that code to your phone by mistake, please read it to me", hang up immediately — that caller is a scammer.'
          ],
          what_not_to_do: [
            'Never read, forward, or screenshot this 6-digit code for anyone — even if they claim to be bank or wallet staff.',
            'Never type this code into a website link someone sent you on chat.'
          ],
          verify_safely:
            'Only enter verification codes inside the official app that you opened yourself on your own phone.'
        },
        ne: {
          verdict: 'Looks OK',
          confidence: 'High',
          summary:
            'यो सामान्य लगइन प्रमाणीकरण कोड (OTP) सन्देश जस्तो देखिन्छ जसमा कोड "कसैलाई नदिनुहोस्" भनी सही चेतावनी दिइएको छ। तर कुनै पनि जाँच १००% पक्का हुँदैन — तपाईं आफैंले अहिले लगइन गर्न खोज्नुभएको हो कि होइन विचार गर्नुहोस्।',
          red_flags: [
            {
              title: 'कुनै शंकास्पद लिंक छैन र कोड माग्ने काम भएको छैन',
              reason:
                'आफूले एप खोल्दा "कसैलाई नदिनुहोस्" लेखिएको OTP आउनु सामान्य प्रक्रिया हो।'
            },
            {
              title: 'महत्त्वपूर्ण कुरा: के तपाईं आफैंले अहिले लगइन गर्न खोज्नुभएको हो?',
              reason:
                'यदि तपाईंले लगइन गर्न खोज्नुभएको होइन र कसैले फोन वा च्याटमा यो कोड माग्यो भने कहिल्यै नदिनुहोस्।'
            }
          ],
          what_to_do: [
            'यदि तपाईं आफैंले आधिकारिक eSewa एपमा लगइन गर्दै हुनुहुन्छ भने यो कोड सोही आधिकारिक एपमा प्रयोग गर्न सक्नुहुन्छ।',
            'यदि तपाईंले अहिले लगइन गर्न खोज्नुभएको होइन भने यो सन्देशलाई यत्तिकै छोड्नुहोस् र कोड कसैलाई नबताउनुहोस्।',
            'यदि कसैले "मेरो कोड झुक्किएर तपाईंको नम्बरमा गएछ, भनिदिनुस् न" भनी फोन वा म्यासेज गर्यो भने तुरुन्त फोन काट्नुहोस् — त्यो ठगी हो।'
          ],
          what_not_to_do: [
            'बैंक वा वालेटको कर्मचारी हुँ भने पनि यो ६-अंकको कोड कसैलाई नभन्नुहोस् र स्क्रिनसट पनि नपठाउनुहोस्।',
            'अर्काले पठाएको लिंक खोलेर यो कोड कहिल्यै नराख्नुहोस्।'
          ],
          verify_safely:
            'आफ्नो फोनमा आफैंले खोलेको आधिकारिक एपभित्र मात्र OTP कोड प्रयोग गर्नुहोस्।'
        }
      }
    }
  };

  // DOM Elements
  const langButtons = document.querySelectorAll('.lang-btn');
  const langStageNote = document.getElementById('lang-stage-note');
  const exampleChips = document.querySelectorAll('.example-chip');
  const checkerForm = document.getElementById('checker-form');
  const messageInput = document.getElementById('message-input');
  const clearTextBtn = document.getElementById('clear-text-btn');
  const screenshotInput = document.getElementById('screenshot-input');
  const screenshotPreview = document.getElementById('screenshot-preview');
  const screenshotThumb = document.getElementById('screenshot-thumb');
  const screenshotName = document.getElementById('screenshot-name');
  const screenshotSize = document.getElementById('screenshot-size');
  const removeScreenshotBtn = document.getElementById('remove-screenshot-btn');
  const inputFeedback = document.getElementById('input-feedback');
  const loadingSection = document.getElementById('loading-section');
  const resultSection = document.getElementById('result-section');
  const demoResultBadge = document.getElementById('demo-result-badge');
  const demoResultExplanation = document.getElementById('demo-result-explanation');
  const verdictBanner = document.getElementById('verdict-banner');
  const verdictIcon = document.getElementById('verdict-icon');
  const verdictTitle = document.getElementById('verdict-title');
  const verdictConfidence = document.getElementById('verdict-confidence');
  const verdictSummary = document.getElementById('verdict-summary');
  const redFlagsHeading = document.getElementById('red-flags-heading');
  const redFlagsList = document.getElementById('red-flags-list');
  const whatToDoList = document.getElementById('what-to-do-list');
  const whatNotToDoList = document.getElementById('what-not-to-do-list');
  const verifySafelyText = document.getElementById('verify-safely-text');
  const copySummaryBtn = document.getElementById('copy-summary-btn');
  const copySummaryLabel = document.getElementById('copy-summary-label');
  const copyFeedback = document.getElementById('copy-feedback');
  const checkAnotherBtn = document.getElementById('check-another-btn');

  function formatBytes(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function showFeedback(message) {
    inputFeedback.textContent = message;
    inputFeedback.hidden = false;
  }

  function clearFeedback() {
    inputFeedback.textContent = '';
    inputFeedback.hidden = true;
  }

  function updateClearButtonVisibility() {
    clearTextBtn.hidden = messageInput.value.trim().length === 0;
  }

  function setActiveSampleChip(sampleId) {
    selectedSampleId = sampleId;
    exampleChips.forEach((chip) => {
      const isMatch = chip.getAttribute('data-sample-id') === sampleId;
      chip.classList.toggle('is-selected', isMatch);
      chip.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });
  }

  function applyLanguage(lang) {
    currentLang = lang;
    document.documentElement.lang = lang === 'ne' ? 'ne' : 'en';
    const dict = UI_STRINGS[lang];

    langButtons.forEach((btn) => {
      const active = btn.getAttribute('data-lang') === lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    langStageNote.hidden = lang !== 'ne';

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (dict[key]) {
        el.setAttribute('placeholder', dict[key]);
      }
    });

    // Re-render open sample result in the newly selected language if active
    if (lastRenderedResult && !resultSection.hidden) {
      if (lastRenderedResult.sourceType === 'sample' && lastRenderedResult.sampleId) {
        renderResultData(SAMPLE_MESSAGES[lastRenderedResult.sampleId].result[currentLang], 'sample', false);
      }
    }
  }

  function renderResultData(data, sourceType, shouldScroll) {
    const dict = UI_STRINGS[currentLang];
    lastRenderedResult = { sourceType, data, sampleId: selectedSampleId };

    if (sourceType === 'sample') {
      demoResultBadge.textContent = dict.sampleBadge || 'Educational Sample';
      demoResultExplanation.textContent = dict.sampleExplanation || 'Verified educational sample.';
    } else {
      demoResultBadge.textContent = dict.demoResultBadge || 'AI Analysis';
      demoResultExplanation.textContent = dict.demoResultExplanation;
    }

    // Verdict styling + icon + words
    verdictBanner.classList.remove(
      'verdict-banner--scam',
      'verdict-banner--suspicious',
      'verdict-banner--ok'
    );

    const verdictVal = data.verdict || 'Suspicious';
    if (verdictVal === 'Likely Scam') {
      verdictBanner.classList.add('verdict-banner--scam');
    } else if (verdictVal === 'Suspicious') {
      verdictBanner.classList.add('verdict-banner--suspicious');
    } else {
      verdictBanner.classList.add('verdict-banner--ok');
    }

    verdictIcon.innerHTML = VERDICT_ICONS[verdictVal] || VERDICT_ICONS.Suspicious;
    verdictTitle.textContent = dict.verdictLabels[verdictVal] || verdictVal;
    verdictConfidence.textContent =
      dict.confidenceLabels[data.confidence] || 'Confidence: ' + (data.confidence || 'Medium');
    verdictSummary.textContent = data.summary;

    // Heading adjusts calmly for "Looks OK"
    redFlagsHeading.textContent =
      verdictVal === 'Looks OK' ? dict.okNotesHeading : dict.redFlagsHeading;

    // Red flag cards
    redFlagsList.innerHTML = '';
    (data.red_flags || []).forEach((flag) => {
      const card = document.createElement('div');
      card.className =
        'red-flag-card' + (verdictVal === 'Looks OK' ? ' red-flag-card--ok' : '');

      const title = document.createElement('h4');
      title.className = 'red-flag-card__title';
      title.textContent = flag.title;

      const reason = document.createElement('p');
      reason.className = 'red-flag-card__reason';
      reason.textContent = flag.reason;

      card.appendChild(title);
      card.appendChild(reason);
      redFlagsList.appendChild(card);
    });

    // Interactive What-To-Do Checklist
    whatToDoList.innerHTML = '';
    (data.what_to_do || []).forEach((step, idx) => {
      const li = document.createElement('li');
      li.className = 'checklist-item';

      const label = document.createElement('label');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.id = 'todo-step-' + idx;

      const span = document.createElement('span');
      span.textContent = step;

      label.appendChild(checkbox);
      label.appendChild(span);
      li.appendChild(label);
      whatToDoList.appendChild(li);
    });

    // What NOT to do
    whatNotToDoList.innerHTML = '';
    (data.what_not_to_do || []).forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      whatNotToDoList.appendChild(li);
    });

    // Verify safely
    verifySafelyText.textContent = data.verify_safely || '';

    // Reset copy feedback
    copyFeedback.hidden = true;
    copySummaryLabel.textContent = dict.copySummaryBtn;

    resultSection.hidden = false;

    if (shouldScroll) {
      resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      resultSection.focus({ preventScroll: true });
    }
  }

  // Convert File to Base64 String
  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const resultStr = reader.result;
        const commaIdx = resultStr.indexOf(',');
        resolve(commaIdx !== -1 ? resultStr.slice(commaIdx + 1) : resultStr);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // Call Server-side API for Live Gemini Analysis
  async function runServerAnalysis(text, file) {
    clearFeedback();
    resultSection.hidden = true;
    loadingSection.hidden = false;
    loadingSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    let screenshotPayload = null;
    if (file) {
      const base64 = await fileToBase64(file);
      screenshotPayload = {
        base64,
        mimeType: file.type
      };
    }

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: text || '',
          screenshot: screenshotPayload,
          language: currentLang
        })
      });

      const json = await response.json();
      loadingSection.hidden = true;

      if (!response.ok || !json.success) {
        showFeedback(json.error || 'Unable to complete analysis. Please try again.');
        return;
      }

      renderResultData(json.data, 'live_ai', true);
    } catch (err) {
      loadingSection.hidden = true;
      showFeedback('Network error: Unable to contact safety analysis server. Please check your connection.');
    }
  }

  function buildShareableSummary() {
    if (!lastRenderedResult || !lastRenderedResult.data) return '';
    const dict = UI_STRINGS[currentLang];
    const data = lastRenderedResult.data;

    const lines = [
      '🛡️ ScamShield Safety Summary',
      (dict.verdictLabels[data.verdict] || data.verdict) + ' (' + (dict.confidenceLabels[data.confidence] || data.confidence) + ')',
      '',
      data.summary,
      '',
      dict.redFlagsHeading + ':'
    ];

    (data.red_flags || []).forEach((flag) => {
      lines.push('• ' + flag.title + ' — ' + flag.reason);
    });

    lines.push('');
    lines.push(dict.whatToDoHeading + ':');
    (data.what_to_do || []).forEach((step, idx) => {
      lines.push(idx + 1 + '. ' + step);
    });

    lines.push('');
    lines.push(dict.verifySafelyHeading + ': ' + data.verify_safely);
    return lines.join('\n');
  }

  function clearScreenshot() {
    uploadedFile = null;
    screenshotInput.value = '';
    if (previewObjectUrl) {
      URL.revokeObjectURL(previewObjectUrl);
      previewObjectUrl = null;
    }
    screenshotThumb.removeAttribute('src');
    screenshotPreview.hidden = true;
  }

  // Event Listeners: Language toggle
  langButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const lang = btn.getAttribute('data-lang');
      if (lang && lang !== currentLang) {
        applyLanguage(lang);
      }
    });
  });

  // Event Listeners: Sample messages
  exampleChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const sampleId = chip.getAttribute('data-sample-id');
      const sample = SAMPLE_MESSAGES[sampleId];
      if (!sample) return;

      messageInput.value = sample.text;
      updateClearButtonVisibility();
      setActiveSampleChip(sampleId);

      // Fast display of educational sample data
      clearFeedback();
      resultSection.hidden = true;
      loadingSection.hidden = false;
      loadingSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      window.setTimeout(() => {
        loadingSection.hidden = true;
        renderResultData(sample.result[currentLang], 'sample', true);
      }, 300);
    });
  });

  // Event Listener: Typing/pasting custom text
  messageInput.addEventListener('input', () => {
    clearFeedback();
    updateClearButtonVisibility();

    if (selectedSampleId && SAMPLE_MESSAGES[selectedSampleId]) {
      if (messageInput.value.trim() !== SAMPLE_MESSAGES[selectedSampleId].text.trim()) {
        setActiveSampleChip(null);
      }
    }
  });

  // Event Listener: Clear text button
  clearTextBtn.addEventListener('click', () => {
    messageInput.value = '';
    setActiveSampleChip(null);
    updateClearButtonVisibility();
    clearFeedback();
    messageInput.focus();
  });

  // Event Listener: Screenshot file picker
  screenshotInput.addEventListener('change', () => {
    clearFeedback();
    const file = screenshotInput.files && screenshotInput.files[0];
    if (!file) return;

    const dict = UI_STRINGS[currentLang];

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      clearScreenshot();
      showFeedback(dict.invalidFileTypeAlert);
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      clearScreenshot();
      showFeedback(dict.fileTooLargeAlert);
      return;
    }

    if (previewObjectUrl) {
      URL.revokeObjectURL(previewObjectUrl);
    }
    uploadedFile = file;
    previewObjectUrl = URL.createObjectURL(file);
    screenshotThumb.src = previewObjectUrl;
    screenshotName.textContent = file.name;
    screenshotSize.textContent = formatBytes(file.size);
    screenshotPreview.hidden = false;
  });

  // Event Listener: Remove screenshot
  removeScreenshotBtn.addEventListener('click', () => {
    clearScreenshot();
  });

  // Event Listener: Form submit ("Check This Message")
  checkerForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const dict = UI_STRINGS[currentLang];
    const trimmed = messageInput.value.trim();

    if (!trimmed && !uploadedFile) {
      showFeedback(dict.emptyInputAlert);
      messageInput.focus();
      return;
    }

    // Call live server-side AI analysis
    await runServerAnalysis(trimmed, uploadedFile);
  });

  // Event Listener: Copy summary to share with family
  copySummaryBtn.addEventListener('click', async () => {
    const summaryText = buildShareableSummary();
    if (!summaryText) return;
    const dict = UI_STRINGS[currentLang];

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(summaryText);
      } else {
        const temp = document.createElement('textarea');
        temp.value = summaryText;
        temp.style.position = 'fixed';
        temp.style.left = '-9999px';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      copySummaryLabel.textContent = dict.copiedBtn;
      copyFeedback.textContent = dict.copySuccessMessage;
      copyFeedback.hidden = false;
    } catch (_err) {
      copyFeedback.textContent = summaryText;
      copyFeedback.hidden = false;
    }
  });

  // Event Listener: Check another message
  checkAnotherBtn.addEventListener('click', () => {
    messageInput.value = '';
    setActiveSampleChip(null);
    updateClearButtonVisibility();
    clearScreenshot();
    clearFeedback();
    resultSection.hidden = true;
    lastRenderedResult = null;
    checkerForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    messageInput.focus({ preventScroll: true });
  });
})();
