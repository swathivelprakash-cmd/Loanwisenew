/* =====================================================================
   LoanWise Pro: first-time welcome screens and WhatsApp link
   Edit this file only. You do not need to touch loanwise.html.

   HOW TO EDIT
   - Every text is a pair: [English, Tamil]. Change the words between the
     backticks ` ` .
   - Do not use a backtick or the characters $ and { together inside a text.
     An apostrophe like Don't is fine.
   - icon: any menu key, for example ov, fc, si, fr, se, gu, ad, bg
   - t = title, d = description
   - To add a screen, copy one whole {icon:...} line, paste it below and edit.
     To remove a screen, delete that whole line.
   - Save the file as UTF-8, or Tamil letters will break.
   - If this file has a mistake, the app still works and shows its built-in
     default text.
   ===================================================================== */
window.INTRO_CONTENT={
 whatsapp:``, // paste your WhatsApp Channel link between the backticks, like https://whatsapp.com/channel/XXXXXXXX
 langTitle:[`Choose your language`,`உங்கள் மொழியைத் தேர்ந்தெடுங்கள்`],
 slides:[
  {icon:`ad`,t:[`Why LoanWise Pro?`,`LoanWise Pro ஏன்?`],d:[`The loan app built to take you debt-free, faster. Everything you need is on your phone.`,`கடனிலிருந்து வேகமாக விடுபட உருவாக்கப்பட்ட கடன் ஆப். தேவையான அனைத்தும் உங்கள் போனிலேயே.`]},
  {icon:`ov`,t:[`All your debts in one place`,`உங்கள் எல்லா கடன்களும் ஒரே இடத்தில்`],d:[`Loans, credit cards, EMI purchases, gold loans and home loans together. See what you owe, what you pay every month and the month you become debt-free.`,`தனிநபர், கிரெடிட் கார்டு, தவணைப் பொருட்கள், தங்கக் கடன், வீட்டுக் கடன் எல்லாம் ஒன்றாக. எவ்வளவு கடன், மாதம் எவ்வளவு கட்டுகிறீர்கள், எந்த மாதம் கடனில்லாமல் ஆவீர்கள் என்று பாருங்கள்.`]},
  {icon:`fc`,t:[`Know the real cost, to the day`,`உண்மையான செலவு, நாள் வரை துல்லியமாக`],d:[`Enter the loan taken date and see exactly what to pay to close a loan today: day-by-day interest, foreclosure fee with GST and other charges.`,`கடன் எடுத்த தேதியை உள்ளிட்டால், இன்றே கடனை முடிக்க எவ்வளவு கட்ட வேண்டும் என்று தெரியும்: நாள்வாரி வட்டி, GST உடன் முன்கூட்டி முடிக்கும் கட்டணம், பிற கட்டணங்கள்.`]},
  {icon:`si`,t:[`Find the fastest way out`,`கடனிலிருந்து வெளியேற வேகமான வழி`],d:[`Try extra payments, a debt-free goal, balance transfer and offer comparison. See which one saves the most interest before you spend a rupee.`,`கூடுதல் தொகை, கடனில்லா இலக்கு, கடன் மாற்றம், சலுகை ஒப்பீடு ஆகியவற்றை முயன்று பாருங்கள். ஒரு ரூபாய் செலவழிக்கும் முன்பே எது அதிக வட்டியைச் சேமிக்கும் என்று தெரியும்.`]},
  {icon:`fr`,t:[`Built for Indian loans`,`இந்தியக் கடன்களுக்காக உருவாக்கப்பட்டது`],d:[`When RBI cuts or raises the repo rate, see the new EMI or new closing month before you decide. Gold loan renewals, an EMI calendar, and a check that your bank has enough balance before the EMI is debited.`,`RBI ரெப்போ வட்டி குறைந்தாலோ உயர்ந்தாலோ, முடிவெடுக்கும் முன் புதிய EMI அல்லது முடியும் மாதத்தைப் பாருங்கள். தங்கக் கடன் புதுப்பித்தல், EMI நாட்காட்டி, EMI பிடிக்கப்படும் முன் வங்கியில் போதுமான பணம் இருக்கிறதா என்ற சோதனையும் உண்டு.`]},
  {icon:`se`,t:[`Private by design`,`தனியுரிமைக்கு முன்னுரிமை`],d:[`Your data stays on your phone. No login, no ads, no tracking. Take a backup file any time.`,`உங்கள் தரவு உங்கள் போனிலேயே இருக்கும். லாகின், விளம்பரம், டிராக்கிங் இல்லை. எப்போது வேண்டுமானாலும் காப்புப் பிரதி எடுக்கலாம்.`]},
  {icon:`gu`,t:[`A guide in your language`,`உங்கள் மொழியில் வழிகாட்டி`],d:[`Help and guide in English and தமிழ். Every menu has a simple explanation and an example, so you can learn it in minutes.`,`ஆங்கிலம் மற்றும் தமிழில் உதவி, வழிகாட்டி. ஒவ்வொரு மெனுவுக்கும் எளிய விளக்கமும் உதாரணமும் உண்டு; சில நிமிடங்களில் கற்றுக்கொள்ளலாம்.`]}],
 endT:[`You are ready`,`நீங்கள் தயார்`],
 endD:[`Add your first loan to see your plan. The guide explains every menu.`,`உங்கள் முதல் கடனைச் சேர்த்து உங்கள் திட்டத்தைப் பாருங்கள். ஒவ்வொரு மெனுவையும் வழிகாட்டி விளக்கும்.`],
 ui:{next:[`Next`,`அடுத்து`],back:[`Back`,`பின்னால்`],skip:[`Skip`,`தவிர்`],add:[`Add my first loan`,`என் முதல் கடனைச் சேர்`],guide:[`Read the guide`,`வழிகாட்டியைப் படி`],wa:[`Join our WhatsApp Channel`,`எங்கள் WhatsApp Channel-ல் இணையுங்கள்`],welcome:[`Welcome back!`,`மீண்டும் வருக!`],search:[`Search...`,`தேடு...`],none:[`No menu found`,`மெனு கிடைக்கவில்லை`]}
};
