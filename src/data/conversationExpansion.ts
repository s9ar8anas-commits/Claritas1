import { ConversationScenario } from './skillsData';

export const CONVERSATION_EXPANSION: ConversationScenario[] = [
  {
    id: 'cv_a1_market',
    level: 'A1',
    title: 'At the Local Market',
    context: 'Asking prices and buying fresh fruit politely',
    usefulExpressions: [
      { en: 'How much are these apples?', ar: 'بكم هذا التفاح؟' },
      { en: 'Can I have one kilo, please?', ar: 'هل يمكنني أخذ كيلو واحد من فضلك؟' },
    ],
    dialogue: [
      { speaker: 'Vendor', en: 'Good morning! Fresh apples and oranges today.', ar: 'صباح الخير! تفاح وبرتقال طازج اليوم.' },
      { speaker: 'Sara', en: 'Hello! How much are the red apples?', ar: 'مرحباً! بكم التفاح الأحمر؟' },
      { speaker: 'Vendor', en: 'Three dollars per kilo. Would you like a bag?', ar: 'ثلاثة دولارات للكيلو. هل تريدين كيساً؟' },
      { speaker: 'Sara', en: 'Yes, one kilo, please. Thank you!', ar: 'نعم، كيلو واحد من فضلك. شكراً لك!' },
    ],
    roleplayPromptEn: 'The vendor asks: "Anything else for you today?"',
    roleplayChoices: [
      { textEn: 'No, that is all. Thank you so much!', isNatural: true, feedbackAr: 'رد مهذب وطبيعي جداً لإنهاء عملية الشراء.' },
      { textEn: 'Finish no more.', isNatural: false, feedbackAr: 'تركيب غير سليم. الأفضل: No, that is all, thank you.' },
    ],
  },
  {
    id: 'cv_a2_clinic',
    level: 'A2',
    title: 'Booking a Clinic Appointment',
    context: 'Scheduling a doctor visit and confirming times',
    usefulExpressions: [
      { en: 'I would like to book an appointment.', ar: 'أود حجز موعد.' },
      { en: 'Is Thursday afternoon available?', ar: 'هل فترة بعد ظهر الخميس متاحة؟' },
    ],
    dialogue: [
      { speaker: 'Receptionist', en: 'City Clinic, how can I help you?', ar: 'عيادة المدينة، كيف يمكنني مساعدتك؟' },
      { speaker: 'Omar', en: 'Hi, I would like to see Dr. Nabil this week.', ar: 'مرحباً، أود مقابلة الدكتور نبيل هذا الأسبوع.' },
      { speaker: 'Receptionist', en: 'He has an opening on Thursday at 3:30 PM.', ar: 'لديه موعد متاح يوم الخميس الساعة الثالثة والنصف.' },
      { speaker: 'Omar', en: 'That works perfectly. Should I arrive ten minutes early?', ar: 'هذا مناسب تماماً. هل ينبغي أن أصل قبل عشر دقائق؟' },
    ],
    roleplayPromptEn: 'Receptionist asks: "May I confirm your full name and phone number?"',
    roleplayChoices: [
      { textEn: 'Sure, it is Omar Hassan, and I can spell my last name if needed.', isNatural: true, feedbackAr: 'رد واضح واحترافي ومناسب جداً للمكالمات الرسمية.' },
      { textEn: 'Yes my phone give later.', isNatural: false, feedbackAr: 'الأفضل تقديم الاسم ورقم الهاتف بوضوح أو التوضيح بأسلوب مهذب.' },
    ],
  },
  {
    id: 'cv_b1_flight_delay',
    level: 'B1',
    title: 'Resolving a Delayed Flight',
    context: 'Asking calmly about connections and rebooking',
    usefulExpressions: [
      { en: 'Will I miss my connecting flight?', ar: 'هل سأفقد رحلة المتابعة؟' },
      { en: 'Are there any alternative routes today?', ar: 'هل توجد مسارات بديلة اليوم؟' },
    ],
    dialogue: [
      { speaker: 'Traveler', en: 'Excuse me, my flight is delayed by ninety minutes.', ar: 'عفواً، تأخرت رحلتي تسعين دقيقة.' },
      { speaker: 'Agent', en: 'I see. Let me check your connection to Amman right away.', ar: 'فهمت. دعني أتحقق من رحلة المتابعة إلى عمّان فوراً.' },
      { speaker: 'Traveler', en: 'If I miss it, could you place me on the evening flight?', ar: 'إذا فاتتني، هل يمكنك نقلي إلى رحلة المساء؟' },
      { speaker: 'Agent', en: 'Yes, I have held a window seat on the 8:15 departure just in case.', ar: 'نعم، حجزت لك مقعداً بجانب النافذة على رحلة الثامنة والربع احتياطياً.' },
    ],
    roleplayPromptEn: 'Agent asks: "Would you prefer a meal voucher while waiting?"',
    roleplayChoices: [
      { textEn: 'Yes, that would be very helpful. Thank you for rebooking me so quickly.', isNatural: true, feedbackAr: 'تقدير مهذب يعزّز التعاون ويبدو طبيعياً جداً.' },
      { textEn: 'Give voucher fast.', isNatural: false, feedbackAr: 'نبرة حادة وغير مهذبة في السياق المهني.' },
    ],
  },
  {
    id: 'cv_b1_team_deadline',
    level: 'B1',
    title: 'Collaborating on a Team Deadline',
    context: 'Flagging a blocker early and agreeing on priorities',
    usefulExpressions: [
      { en: 'I wanted to flag a small delay early.', ar: 'أردت التنبيه مبكراً إلى تأخير بسيط.' },
      { en: 'Which section should we prioritize first?', ar: 'أي قسم يجب أن نعطيه الأولوية أولاً؟' },
    ],
    dialogue: [
      { speaker: 'Lina', en: 'Hey Sam, the design edits are taking longer than expected.', ar: 'أهلاً سام، تعديلات التصميم تستغرق وقتاً أطول من المتوقع.' },
      { speaker: 'Sam', en: 'Thanks for telling me early. Which part is blocking you?', ar: 'شكراً لإخباري مبكراً. ما الجزء الذي يسبّب التعطيل؟' },
      { speaker: 'Lina', en: 'The Arabic table spacing needs one extra review pass.', ar: 'تنسيق الجداول العربية يحتاج مراجعة إضافية.' },
      { speaker: 'Sam', en: 'Let us finish that first and push the bonus icons to Monday.', ar: 'لننهِ ذلك أولاً ونؤجل الأيقونات الإضافية ليوم الاثنين.' },
    ],
    roleplayPromptEn: 'Sam asks: "Can you share the updated draft by 4 PM?"',
    roleplayChoices: [
      { textEn: 'Yes, I can share the draft by 4 PM and flag any open questions.', isNatural: true, feedbackAr: 'إجابة مسؤولة وواضحة تحدد الوقت والخطوة التالية.' },
      { textEn: 'Maybe yes maybe no.', isNatural: false, feedbackAr: 'غامض وغير عملي في التنسيق المهني.' },
    ],
  },
  {
    id: 'cv_b2_client_scope',
    level: 'B2',
    title: 'Negotiating Scope with a Client',
    context: 'Protecting quality while staying polite and constructive',
    usefulExpressions: [
      { en: 'That adds scope beyond our initial plan.', ar: 'هذا يضيف نطاق عمل يتجاوز خطتنا الأولية.' },
      { en: 'We can either extend the deadline or phase it in.', ar: 'يمكننا إما تمديد الموعد أو تنفيذها على مراحل.' },
    ],
    dialogue: [
      { speaker: 'Client', en: 'Could we also include a full analytics export before Friday?', ar: 'هل يمكننا أيضاً إضافة تصدير كامل للتحليلات قبل الجمعة؟' },
      { speaker: 'Lead', en: 'We would love to build that, though it falls outside our Phase 1 scope.', ar: 'يسعدنا بناء ذلك، لكنه خارج نطاق المرحلة الأولى.' },
      { speaker: 'Client', en: 'What trade-off would you suggest so we avoid delaying launch?', ar: 'ما المفاضلة التي تقترحها لتجنّب تأخير الإطلاق؟' },
      { speaker: 'Lead', en: 'Let us ship the core release on Friday and deliver exports in a two-week follow-up.', ar: 'لنطلق النسخة الأساسية الجمعة ونسلّم التصدير بعد أسبوعين.' },
    ],
    roleplayPromptEn: 'The client asks: "Can you guarantee zero extra cost for the follow-up phase?"',
    roleplayChoices: [
      { textEn: 'I can send a clear estimate tomorrow outlining both time and budget options.', isNatural: true, feedbackAr: 'رد تفاوضي متوازن يحفظ المصداقية دون وعود متسرعة.' },
      { textEn: 'No money never ask.', isNatural: false, feedbackAr: 'غير واضح وغير مناسب لمناقشة عقود مهنية.' },
    ],
  },
  {
    id: 'cv_c1_policy_debate',
    level: 'C1',
    title: 'Debating Urban Remote-Work Policy',
    context: 'Weighing economic trade-offs with hedging and register',
    usefulExpressions: [
      { en: 'While the benefits are tangible, we cannot overlook equity.', ar: 'رغم أن الفوائد ملموسة، لا يمكننا إغفال العدالة.' },
      { en: 'The data remains somewhat inconclusive.', ar: 'البيانات لا تزال غير حاسمة إلى حد ما.' },
    ],
    dialogue: [
      { speaker: 'Panelist A', en: 'Remote work visibly reduces congestion and lowers commute emissions.', ar: 'يقلل العمل عن بُعد الازدحام وانبعاثات التنقل بوضوح.' },
      { speaker: 'Panelist B', en: 'Arguably, though city centers depend on foot traffic to sustain small retailers.', ar: 'صحيح إلى حد ما، غير أن مراكز المدن تعتمد على حركة المشاة لدعم المتاجر الصغيرة.' },
      { speaker: 'Panelist A', en: 'A hybrid three-day model could alleviate both pressures simultaneously.', ar: 'النموذج الهجين لثلاثة أيام قد يخفف الضغطين معاً.' },
      { speaker: 'Panelist B', en: 'Notwithstanding early friction, piloted data from Munich corroborates that balance.', ar: 'رغم الاحتكاك الأولي، تؤكد بيانات تجربة ميونيخ ذلك التوازن.' },
    ],
    roleplayPromptEn: 'Moderator asks: "How would you summarize your nuanced position in one sentence?"',
    roleplayChoices: [
      { textEn: 'Hybrid work offers the most pragmatic compromise, albeit requiring transit investment.', isNatural: true, feedbackAr: 'تلخيص أكاديمي رفيع يستخدم hedge و albeit بدقة عالية.' },
      { textEn: 'Remote good, office bad, finish.', isNatural: false, feedbackAr: 'تسطيح مفرط لا يليق بحوار سياسات من مستوى C1.' },
    ],
  },
  {
    id: 'cv_c2_thesis_defense',
    level: 'C2',
    title: 'Defending a Research Thesis',
    context: 'Responding gracefully to rigorous methodological critique',
    usefulExpressions: [
      { en: 'That is a cogent observation.', ar: 'تلك ملاحظة منطقية ووجيهة للغاية.' },
      { en: 'Within the scope of this study, the inference holds.', ar: 'ضمن نطاق هذه الدراسة، يبقى الاستنتاج متماسكاً.' },
    ],
    dialogue: [
      { speaker: 'Examiner', en: 'Your sample favors urban universities; ostensibly, generalizability is limited.', ar: 'عيّنتك تميل للجامعات الحضرية؛ ظاهرياً، قابلية التعميم محدودة.' },
      { speaker: 'Candidate', en: 'That is a cogent critique. I stipulate in Chapter 4 that rural cohorts require separate replication.', ar: 'نقد وجيه ومنطقي. لقد نصصت في الفصل الرابع على أن الفئات الريفية تحتاج تكراراً مستقلاً.' },
      { speaker: 'Examiner', en: 'Did you control for prior bilingual exposure across participants?', ar: 'هل ضبطت متغير التعرّض المسبق لثنائية اللغة لدى المشاركين؟' },
      { speaker: 'Candidate', en: 'I did so via a baseline diagnostic, which corroborates the primary retention curve.', ar: 'فعلت ذلك عبر اختبار تشخيصي أولي يعزّز منحنى التذكّر الأساسي.' },
    ],
    roleplayPromptEn: 'Examiner asks: "What would you reconsider in hindsight if starting over?"',
    roleplayChoices: [
      { textEn: 'In hindsight, stratifying rural sites early would have yielded a far more resilient dataset.', isNatural: true, feedbackAr: 'اعتراف علمي متواضع ودقيق يعكس نضجاً لغوياً ومنهجياً بمستوى C2.' },
      { textEn: 'Nothing, my paper is 100% perfect.', isNatural: false, feedbackAr: 'رد دفاعي يفتقر للتواضع الأكاديمي وللتحفظ العلمي.' },
    ],
  },
  {
    id: 'cv_c2_mediation',
    level: 'C2',
    title: 'Diplomatic Mediation Between Departments',
    context: 'De-escalating tension with precision, tact, and neutrality',
    usefulExpressions: [
      { en: 'Let us address the elephant in the room constructively.', ar: 'لنتناول المشكلة الواضحة المتجاهَلة بروح بنّاءة.' },
      { en: 'Both mandates are defensible yet imperfectly aligned.', ar: 'كلا الهدفين مبرَّر لكنهما غير متسقين تماماً.' },
    ],
    dialogue: [
      { speaker: 'Mediator', en: 'To be candid, timeline compression is the elephant in the room today.', ar: 'لنكن صريحين، ضغط الجدول الزمني هو القضية التي نتجنّب طرحها اليوم.' },
      { speaker: 'Engineering', en: 'Speed without verification introduces unacceptable risk.', ar: 'السرعة دون تحقق تفرض مخاطرة غير مقبولة.' },
      { speaker: 'Product', en: 'Equally troubling is missing the seasonal enrollment window.', ar: 'وما لا يقل إثارةً للقلق هو تفويت موسم التسجيل.' },
      { speaker: 'Mediator', en: 'Then let us decouple core stability from optional polish—preserving both rigor and launch timing.', ar: 'إذن لنفصل استقرار الجوهر عن التحسينات الثانوية حفاظاً على الدقة وموعد الإطلاق.' },
    ],
    roleplayPromptEn: 'Both directors look to you for a closing statement.',
    roleplayChoices: [
      { textEn: 'If both teams endorse phased sign-off, we protect quality without forfeiting our market window.', isNatural: true, feedbackAr: 'صياغة دبلوماسية رفيعة توفّق بين الطرفين بلغة دقيقة ومقنعة.' },
      { textEn: 'Just stop arguing and listen to me.', isNatural: false, feedbackAr: 'أسلوب غير دبلوماسي يفاقم التوتر بدلاً من احتوائه.' },
    ],
  },
];
