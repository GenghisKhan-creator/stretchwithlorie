import { useState, useRef, useEffect } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  X,
  Sparkles,
  Gift,
  Calendar,
  CreditCard,
  ShieldCheck,
  Check,
  ArrowRight,
  Copy,
  Download,
  Send,
  User,
  Phone,
  Mail,
  RotateCw,
  Wifi,
  Clock,
  Palette,
  AlertCircle
} from 'lucide-react';
import MobileMoneyLogo from './MobileMoneyLogo';
import { PaystackIcon } from './RegistrationForm';
import { exportGiftPassPDF } from '../utils/pdfExport';
import { api } from '../services/api';
import { studioSocket } from '../services/websocket';
import { DEFAULT_WELLNESS_CATALOG } from '../data/wellnessCatalog';
import loriePoseImg from '../assets/lorie_pose_seated.png';

// SACRED LOTUS FLOWER SVG EMBLEM
export function LotusEmblem({ className = 'h-6 w-6 text-[#C8A253]' }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      {/* Central Petal */}
      <path
        d="M50 14C50 14 59 34 59 55C59 69 50 79 50 79C50 79 41 69 41 55C41 34 50 14 50 14Z"
        fill="currentColor"
        fillOpacity="0.9"
      />
      {/* Inner Petals */}
      <path
        d="M48 23C48 23 31 39 31 60C31 71 41 78 48 78C48 78 42 66 44 52C45 42 48 23 48 23Z"
        fill="currentColor"
        fillOpacity="0.75"
      />
      <path
        d="M52 23C52 23 69 39 69 60C69 71 59 78 52 78C52 78 58 66 56 52C55 42 52 23 52 23Z"
        fill="currentColor"
        fillOpacity="0.75"
      />
      {/* Outer Petals */}
      <path
        d="M43 38C43 38 18 47 16 67C15 76 27 80 37 78C37 78 27 72 29 60C31 50 43 38 43 38Z"
        fill="currentColor"
        fillOpacity="0.55"
      />
      <path
        d="M57 38C57 38 82 47 84 67C85 76 73 80 63 78C63 78 73 72 71 60C69 50 57 38 57 38Z"
        fill="currentColor"
        fillOpacity="0.55"
      />
      {/* Sacred Water Ripples Base */}
      <path d="M22 84C34 88 66 88 78 84" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.65" />
      <path d="M32 90C41 92 59 92 68 90" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.45" />
    </svg>
  );
}

// MANDALA SACRED GEOMETRY WATERMARK
function MandalaWatermark({ className = 'h-40 w-40 text-white/10' }) {
  return (
    <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      <circle cx="100" cy="100" r="90" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" />
      <circle cx="100" cy="100" r="70" stroke="currentColor" strokeWidth="1" />
      <circle cx="100" cy="100" r="50" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="100" cy="100" r="30" stroke="currentColor" strokeWidth="0.8" />
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
        <line
          key={deg}
          x1="100"
          y1="10"
          x2="100"
          y2="190"
          stroke="currentColor"
          strokeWidth="0.75"
          transform={`rotate(${deg} 100 100)`}
          strokeOpacity="0.6"
        />
      ))}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <circle
          key={deg}
          cx="100"
          cy="45"
          r="14"
          stroke="currentColor"
          strokeWidth="0.9"
          transform={`rotate(${deg} 100 100)`}
          strokeOpacity="0.5"
        />
      ))}
    </svg>
  );
}

// METALLIC GOLD NFC KEYCARD CHIP SVG
function SanctuaryChipSVG({ className = 'h-8 w-10' }) {
  return (
    <svg viewBox="0 0 48 36" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      <rect x="1" y="1" width="46" height="34" rx="6" fill="url(#chipGold)" stroke="#F7E7C4" strokeWidth="1" strokeOpacity="0.65" />
      <path d="M16 1V35M32 1V35M1 12H16M32 12H47M1 24H16M32 24H47" stroke="#695019" strokeWidth="0.9" strokeOpacity="0.55" />
      <rect x="19" y="9" width="10" height="18" rx="3" stroke="#695019" strokeWidth="0.9" strokeOpacity="0.5" />
      <defs>
        <linearGradient id="chipGold" x1="0" y1="0" x2="48" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F5DFAD" />
          <stop offset="0.45" stopColor="#C8A253" />
          <stop offset="1" stopColor="#9A7832" />
        </linearGradient>
      </defs>
    </svg>
  );
}

// RE-IMAGINED YOGA SUBSCRIPTION PLANS WITH 3D CARD STYLING & PERK PILLS
const SUBSCRIPTION_PLANS = [
  {
    id: 'plan-starter',
    name: 'The Seed Flow',
    subtitle: 'Awaken Consistency',
    badge: 'Gentle Start',
    tierCode: 'SEED-02',
    classesPerMonth: 2,
    price: 380,
    savings: 'Save GH₵ 20',
    description: 'Bi-weekly mindful practice to gently loosen tight joints and restore nervous system calm.',
    themeColor: '#7A8B71',
    cardGradient: 'from-[#223020] via-[#31452E] to-[#192318]',
    borderAccent: 'border-[#96AD8B]/60',
    badgeStyle: 'bg-[#E5ECE2] text-[#232D21]',
    cardPerks: [
      '2 Studio Flows / Mo',
      'Manduka Pro Mat',
      'Herbal Tea Ritual',
      '35-Day Flex Grace'
    ],
    features: [
      '2 Studio Group Classes per month (GH₵ 190/class)',
      'Valid for all weekly studio group classes',
      'Complimentary Manduka Pro mat & blocks',
      'Fresh organic herbal tea ritual after flow',
      '35-day flexibility grace period',
      'Flexible reschedule up to 24h prior'
    ]
  },
  {
    id: 'plan-sanctuary',
    name: 'The Lotus Sanctuary',
    subtitle: 'Deepen Mobility & Calm',
    badge: 'Most Cherished Practice',
    tierCode: 'LOTUS-04',
    isPopular: true,
    classesPerMonth: 4,
    price: 700,
    savings: 'Save GH₵ 100',
    description: 'Weekly rhythmic practice for lasting flexibility, spine decompression & emotional grounding.',
    themeColor: '#C8A253',
    cardGradient: 'from-[#1C251B] via-[#2B3829] to-[#131A12]',
    borderAccent: 'border-[#C8A253]/75',
    badgeStyle: 'bg-gradient-to-r from-[#E6C981] to-[#C8A253] text-[#1C231A]',
    cardPerks: [
      '4 Studio Flows / Mo',
      'Priority Mat Spot',
      '10% Off Private Stretch',
      'Quarterly Guest Pass',
      '1 Class Rollover'
    ],
    features: [
      '4 Studio Classes per month (GH₵ 175/class)',
      'Priority Sanctuary mat spot reservation',
      'Complimentary mat & organic herbal tea ritual',
      '10% off any 1-on-1 Private Stretch session',
      '1 Free guest pass every quarter',
      'Roll over up to 1 unused class to next month'
    ]
  },
  {
    id: 'plan-vip',
    name: 'The Prana Immersion',
    subtitle: 'Full Body Transformation',
    badge: 'Ultimate Sanctuary Access',
    tierCode: 'PRANA-VIP',
    classesPerMonth: 8,
    price: 1350,
    savings: 'Save GH₵ 250',
    description: 'Complete studio immersion + dedicated 1-on-1 private assisted stretch session with Lorie.',
    themeColor: '#A44A4A',
    cardGradient: 'from-[#2D1D1E] via-[#232D21] to-[#141A13]',
    borderAccent: 'border-[#E2B86B]/85',
    badgeStyle: 'bg-gradient-to-r from-[#A44A4A] via-[#B85757] to-[#C8A253] text-white',
    cardPerks: [
      '8 Studio Flows / Mo',
      '1 Free Private 1-on-1',
      'Monthly Free Guest',
      'Front-Row Mat + Towel',
      'VIP WhatsApp Concierge'
    ],
    features: [
      '8 Studio Classes per month',
      '1 Private 1-on-1 Assisted Stretch session included',
      'Bring 1 guest free each month',
      'Personal postural & alignment consultation with Lorie',
      'Reserved front-row mat & complimentary studio towel',
      'VIP WhatsApp Concierge booking'
    ]
  }
];

// CUSTOMIZABLE SANCTUARY RITUAL PERKS FOR LIVE KEYCARD
const SANCTUARY_RITUAL_OPTIONS = [
  { id: 'tea-lemongrass', label: '🍵 Lemongrass & Ginger Tea', short: 'Lemongrass Tea Ritual' },
  { id: 'tea-hibiscus', label: '🌺 Hibiscus & Mint Infusion', short: 'Hibiscus Mint Ritual' },
  { id: 'aroma-lavender', label: '🌿 Lavender Cold Towel', short: 'Lavender Oil Cooldown' },
  { id: 'props-bolster', label: '🧘‍♀️ Extra Spine Bolster & Blocks', short: 'Restorative Bolster Set' }
];

// PREFERRED PRACTICE SESSIONS FOR KEYCARD
const PRACTICE_SCHEDULES = [
  'Wednesdays • 7:00 PM (Candlelight Flow)',
  'Saturdays • 8:00 AM (Morning Vinyasa)',
  'Sundays • 4:00 PM (Deep Yin & Stretch)',
  'Flexible Schedule (Any Open Session)'
];

// 4 WELLNESS PALETTES FOR THE MINDFUL GIFT CARD GENERATOR
const WELLNESS_PALETTES = [
  {
    id: 'sage',
    name: 'Eucalyptus Sanctuary',
    tagline: 'Botanical Forest & Soft Sage',
    swatchBg: 'bg-gradient-to-br from-[#7A8B71] to-[#232D21]',
    cardGradient: 'bg-gradient-to-br from-[#232D21] via-[#2F3C2C] to-[#182017]',
    borderClass: 'border-[#C8A253]/55',
    accentText: 'text-[#F7E7C4]',
    pillBg: 'bg-[#7A8B71]/30 border-[#C8A253]/40 text-[#F7E7C4]'
  },
  {
    id: 'gold',
    name: 'Champagne Sunlight',
    tagline: 'Warm Amber & Golden Lotus',
    swatchBg: 'bg-gradient-to-br from-[#E5C67B] to-[#8C6D27]',
    cardGradient: 'bg-gradient-to-br from-[#7D6020] via-[#9E7B2F] to-[#574112]',
    borderClass: 'border-[#F7E7C4]/80',
    accentText: 'text-[#FFF6E0]',
    pillBg: 'bg-black/25 border-[#F7E7C4]/45 text-[#FFF6E0]'
  },
  {
    id: 'blush',
    name: 'Terracotta Sunset',
    tagline: 'Earthy Rose & Warm Clay',
    swatchBg: 'bg-gradient-to-br from-[#C46868] to-[#7D4545]',
    cardGradient: 'bg-gradient-to-br from-[#7A3E3E] via-[#944F4F] to-[#542828]',
    borderClass: 'border-[#F2D5D7]/60',
    accentText: 'text-[#FCECEF]',
    pillBg: 'bg-black/25 border-[#F2D5D7]/35 text-[#FCECEF]'
  },
  {
    id: 'midnight',
    name: 'Midnight Nirvana',
    tagline: 'Obsidian Zen & Starlight Gold',
    swatchBg: 'bg-gradient-to-br from-[#2A3329] to-[#0D120C]',
    cardGradient: 'bg-gradient-to-br from-[#10160F] via-[#1C261A] to-[#090C08]',
    borderClass: 'border-[#C8A253]/75',
    accentText: 'text-[#E8C87A]',
    pillBg: 'bg-[#C8A253]/20 border-[#C8A253]/50 text-[#F7E7C4]'
  }
];

// GIFT CARD PRESETS
const GIFT_PRESETS = [
  { amount: 200, label: 'Single Flow', desc: '1 Group Studio Session', icon: '🌱' },
  { amount: 380, label: 'Starter Duet', desc: '2 Group Studio Sessions', icon: '🌿' },
  { amount: 700, label: 'Lotus Month', desc: '4 Classes + Tea Ritual', icon: '🪷' },
  { amount: 850, label: 'Private Sanctuary', desc: '1-on-1 Private Stretch', icon: '✨' },
  { amount: 1350, label: 'VIP Immersion', desc: '8 Classes + 1 Private', icon: '👑' }
];

// QUICK CUSTOM AMOUNT INCREMENTS
const CUSTOM_AMOUNT_QUICK_PICKS = [250, 500, 1000, 1500, 2000];

// 1-CLICK MINDFUL AFFIRMATION BUTTONS FOR PERSONALIZING GIFT MESSAGES
const MINDFUL_AFFIRMATIONS = [
  {
    id: 'peace-grounding',
    label: 'Inner peace & grounding',
    icon: '🪷',
    message: 'May this time on the mat bring you inner peace, deep grounding, and gentle physical renewal.'
  },
  {
    id: 'vitality-breath',
    label: 'Radiant vitality & deep breath',
    icon: '✨',
    message: 'Wishing you radiant vitality, deep restorative breath, and effortless flexibility in body and mind.'
  },
  {
    id: 'mindful-stillness',
    label: 'Mindful stillness & calm',
    icon: '🌿',
    message: 'A sanctuary of mindful stillness and warm herbal calm, specially chosen to rejuvenate your spirit.'
  },
  {
    id: 'strength-grace',
    label: 'Strength & grace on the mat',
    icon: '☀️',
    message: 'Here is to finding quiet strength in your movement, release in every stretch, and grace in your soul.'
  }
];

// HELPER: Calculate what a gift voucher amount unlocks
function getGiftExperienceEquivalent(amount) {
  const val = Number(amount) || 0;
  if (val >= 1350) return 'Unlocks VIP 8-Class Immersion + 1 Private Stretch';
  if (val >= 850) return 'Unlocks 1-on-1 Private Assisted Stretch + Group Flow';
  if (val >= 700) return 'Unlocks 4-Class Lotus Sanctuary Pass + Tea Ritual';
  if (val >= 380) return 'Unlocks 2-Class Seed Flow Pass + Tea Ritual';
  if (val >= 200) return 'Unlocks 1 Full Studio Yoga Flow + Tea Ritual';
  return 'Full Sanctuary Credit Toward Any Yoga Experience';
}

export default function WellnessGiftCardModal({
  isOpen,
  onClose,
  initialTab = 'subscription', // 'subscription' | 'gift'
  onSuccessBooking,
  onBookWithPass
}) {
  const [activeTab, setActiveTab] = useState(initialTab); // 'subscription' | 'gift'

  const modalBackdropRef = useRef(null);
  const modalCardRef = useRef(null);
  const memberKeycardRef = useRef(null);
  const giftCertificateRef = useRef(null);
  const giftQuoteBoxRef = useRef(null);

  // Live Admin-Configurable Wellness & Gift Card Catalog
  const [catalog, setCatalog] = useState(DEFAULT_WELLNESS_CATALOG);

  useEffect(() => {
    let mounted = true;
    api.getWellnessCatalog().then((data) => {
      if (mounted && data) {
        setCatalog(data);
        if (data.subscriptionPlans?.length > 0) {
          setSelectedPlanId((prevId) => {
            if (data.subscriptionPlans.some((p) => p.id === prevId)) return prevId;
            const popular = data.subscriptionPlans.find((p) => p.isPopular);
            return popular ? popular.id : data.subscriptionPlans[0].id;
          });
        }
        if (data.giftPresets?.length > 0) {
          setGiftAmount((prevAmt) => {
            if (data.giftPresets.some((g) => g.amount === prevAmt)) return prevAmt;
            return data.giftPresets[Math.min(2, data.giftPresets.length - 1)].amount;
          });
        }
      }
    });

    const unsubCatalog = studioSocket.subscribe('WELLNESS_CATALOG_UPDATED', (updatedCatalog) => {
      if (mounted && updatedCatalog) {
        setCatalog((prev) => ({ ...prev, ...updatedCatalog }));
      }
    });

    return () => {
      mounted = false;
      unsubCatalog();
    };
  }, [isOpen]);

  // Interactive 3D Tilt & Flip States for Member Keycard
  const [keycardTilt, setKeycardTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50, isHovering: false });
  const [isKeycardFlipped, setIsKeycardFlipped] = useState(false);

  // Interactive 3D Tilt & Flip States for Mindful Gift Card
  const [giftCardTilt, setGiftCardTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50, isHovering: false });
  const [isGiftCardFlipped, setIsGiftCardFlipped] = useState(false);

  // Interactive 3D Tilt & Flip State for Issued Pass on Success Screen
  const [completedCardTilt, setCompletedCardTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50, isHovering: false });
  const [isCompletedCardFlipped, setIsCompletedCardFlipped] = useState(false);

  // Subscription state
  const [selectedPlanId, setSelectedPlanId] = useState('plan-sanctuary');
  const [selectedRitualPerks, setSelectedRitualPerks] = useState(['tea-lemongrass', 'aroma-lavender']);
  const [subFormData, setSubFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    startDate: new Date().toISOString().split('T')[0],
    preferredTime: PRACTICE_SCHEDULES[0],
    paymentChannel: 'momo',
    momoNetwork: 'MTN',
    momoNumber: '',
    notes: '',
    agreedToTerms: false
  });

  // Gift Card state
  const [giftAmount, setGiftAmount] = useState(700);
  const [isCustomAmount, setIsCustomAmount] = useState(false);
  const [customAmountValue, setCustomAmountValue] = useState('500');
  const [giftTheme, setGiftTheme] = useState('sage'); // 'sage' | 'gold' | 'blush' | 'midnight'
  const [selectedAffirmationId, setSelectedAffirmationId] = useState(MINDFUL_AFFIRMATIONS[0].id);
  const [giftFormData, setGiftFormData] = useState({
    senderName: '',
    senderEmail: '',
    senderPhone: '',
    recipientName: '',
    recipientPhone: '',
    recipientEmail: '',
    personalNote: MINDFUL_AFFIRMATIONS[0].message,
    deliveryOption: 'whatsapp',
    paymentChannel: 'momo',
    momoNetwork: 'MTN',
    momoNumber: '',
    agreedToTerms: false
  });

  // Flow states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionStep, setSubmissionStep] = useState(0);
  const [completedOrder, setCompletedOrder] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [errors, setErrors] = useState({});

  useGSAP(() => {
    if (!isOpen) return;

    if (modalBackdropRef.current) {
      gsap.fromTo(
        modalBackdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.3, ease: 'power2.out' }
      );
    }

    if (modalCardRef.current) {
      gsap.fromTo(
        modalCardRef.current,
        { scale: 0.92, opacity: 0, y: 24 },
        { scale: 1, opacity: 1, y: 0, duration: 0.45, ease: 'back.out(1.4)', clearProps: 'transform' }
      );
    }
  }, [isOpen]);

  // Animate 3D Member Keycard when tier changes
  useGSAP(() => {
    if (!isOpen || activeTab !== 'subscription' || !memberKeycardRef.current) return;
    gsap.fromTo(
      memberKeycardRef.current,
      { scale: 0.97, y: 6 },
      { scale: 1, y: 0, duration: 0.38, ease: 'back.out(2)' }
    );
  }, [selectedPlanId, activeTab, isOpen]);

  // Animate 3D Gift Certificate when palette or amount changes
  useGSAP(() => {
    if (!isOpen || activeTab !== 'gift' || !giftCertificateRef.current) return;
    gsap.fromTo(
      giftCertificateRef.current,
      { scale: 0.975, y: 5 },
      { scale: 1, y: 0, duration: 0.35, ease: 'back.out(1.8)' }
    );
  }, [giftTheme, giftAmount, isCustomAmount, activeTab, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subscriptionPlans = catalog.subscriptionPlans?.length > 0 ? catalog.subscriptionPlans : SUBSCRIPTION_PLANS;
  const giftPresets = catalog.giftPresets?.length > 0 ? catalog.giftPresets : GIFT_PRESETS;
  const customAmountPicks = catalog.customAmountPicks?.length > 0 ? catalog.customAmountPicks : CUSTOM_AMOUNT_QUICK_PICKS;
  const minCustomGiftAmount = Number(catalog.minCustomGiftAmount) || 100;

  const selectedPlan = subscriptionPlans.find((p) => p.id === selectedPlanId) || subscriptionPlans[0];
  const activePalette = WELLNESS_PALETTES.find((p) => p.id === giftTheme) || WELLNESS_PALETTES[0];
  const finalGiftAmount = isCustomAmount ? (parseInt(customAmountValue, 10) || 0) : giftAmount;
  const currentGiftPreset = giftPresets.find((p) => Number(p.amount) === Number(finalGiftAmount));
  const currentVoucherTierName = currentGiftPreset
    ? currentGiftPreset.label
    : (isCustomAmount ? 'Custom Sanctuary Credit' : 'Mindful Gift Pass');

  // 3D Pointer Tilt Handlers
  const handleCardMouseMove = (e, setTiltState) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -8;
    const rotateY = ((x - centerX) / centerX) * 10;
    const glareX = Math.round((x / rect.width) * 100);
    const glareY = Math.round((y / rect.height) * 100);
    setTiltState({ rotateX, rotateY, glareX, glareY, isHovering: true });
  };

  const handleCardMouseLeave = (setTiltState) => {
    setTiltState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50, isHovering: false });
  };

  // Toggle complimentary sanctuary ritual perk on Member Keycard
  const toggleRitualPerk = (perkId) => {
    setSelectedRitualPerks((prev) =>
      prev.includes(perkId)
        ? prev.length > 1 ? prev.filter((id) => id !== perkId) : prev
        : [...prev, perkId]
    );
  };

  // 1-Click Mindful Affirmation Handler with live quote pulse
  const handleSelectAffirmation = (affirmation) => {
    setSelectedAffirmationId(affirmation.id);
    setGiftFormData((prev) => ({ ...prev, personalNote: affirmation.message }));
    if (giftQuoteBoxRef.current) {
      gsap.fromTo(
        giftQuoteBoxRef.current,
        { scale: 0.96, backgroundColor: 'rgba(200, 162, 83, 0.35)' },
        { scale: 1, backgroundColor: 'rgba(0, 0, 0, 0.22)', duration: 0.45, ease: 'power2.out' }
      );
    }
  };

  // Validation
  const validateForm = () => {
    const errs = {};

    if (activeTab === 'subscription') {
      if (!subFormData.fullName.trim()) errs.subFullName = 'Please provide your full name for membership registration.';
      if (!subFormData.phone.trim()) errs.subPhone = 'WhatsApp or phone number is required.';
      if (!subFormData.email.trim() || !subFormData.email.includes('@')) errs.subEmail = 'Valid email is required for monthly pass receipt.';
      if (subFormData.paymentChannel === 'momo' && !subFormData.momoNumber.trim()) {
        errs.subMomoNumber = 'Mobile Money number is required to push authorization prompt.';
      }
      if (!subFormData.agreedToTerms) {
        errs.subAgreedToTerms = 'Please agree to the Terms & Conditions before proceeding to payment.';
      }
    } else {
      if (isCustomAmount && (!finalGiftAmount || finalGiftAmount < minCustomGiftAmount)) {
        errs.giftAmount = `Minimum gift voucher amount is GH₵ ${minCustomGiftAmount}.`;
      }
      if (!giftFormData.recipientName.trim()) errs.recipientName = 'Please enter the recipient’s name.';
      if (giftFormData.recipientEmail.trim() && !giftFormData.recipientEmail.includes('@')) {
        errs.recipientEmail = 'Please enter a valid recipient email or leave blank.';
      }
      if (!giftFormData.senderName.trim()) errs.senderName = 'Please enter your name as the sender.';
      if (!giftFormData.senderPhone.trim()) errs.senderPhone = 'Your contact number is required.';
      if (!giftFormData.senderEmail.trim() || !giftFormData.senderEmail.includes('@')) {
        errs.senderEmail = 'Valid email is required so we can send your PDF receipt.';
      }
      if (giftFormData.paymentChannel === 'momo' && !giftFormData.momoNumber.trim()) {
        errs.giftMomoNumber = 'Mobile Money number is required to push authorization prompt.';
      }
      if (!giftFormData.agreedToTerms) {
        errs.giftAgreedToTerms = 'Please agree to the Terms & Conditions before proceeding to payment.';
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Process Payment & Generate Official Pass/Card
  const handleProcessOrder = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    setSubmissionStep(1);

    setTimeout(() => setSubmissionStep(2), 700);
    setTimeout(() => setSubmissionStep(3), 1400);

    const activeRitualLabels = SANCTUARY_RITUAL_OPTIONS
      .filter((r) => selectedRitualPerks.includes(r.id))
      .map((r) => r.short);

    try {
      let createdCard = null;
      if (activeTab === 'subscription') {
        createdCard = await api.createPassOrGiftCard({
          cardType: 'subscription',
          planId: selectedPlan.id,
          planName: `${selectedPlan.name} (${selectedPlan.subtitle || 'Monthly Flow Pass'})`,
          totalClasses: selectedPlan.classesPerMonth,
          classesRemaining: selectedPlan.classesPerMonth,
          amount: selectedPlan.price,
          buyerName: subFormData.fullName.trim(),
          buyerPhone: subFormData.phone.trim(),
          buyerEmail: subFormData.email.trim(),
          recipientName: subFormData.fullName.trim(),
          recipientPhone: subFormData.phone.trim(),
          recipientEmail: subFormData.email.trim(),
          personalNote: `Preferred time: ${subFormData.preferredTime || 'Flexible'}. Ritual perks: ${activeRitualLabels.join(', ')}`
        });
      } else {
        createdCard = await api.createPassOrGiftCard({
          cardType: 'gift',
          amount: finalGiftAmount,
          balance: finalGiftAmount,
          buyerName: giftFormData.senderName.trim(),
          buyerPhone: giftFormData.senderPhone.trim(),
          buyerEmail: giftFormData.senderEmail.trim(),
          recipientName: giftFormData.recipientName.trim(),
          recipientPhone: giftFormData.recipientPhone.trim(),
          recipientEmail: giftFormData.recipientEmail.trim(),
          personalNote: giftFormData.personalNote.trim()
        });
      }

      const generatedCode = createdCard?.code || 'SWL-SANCTUARY-PASS';
      const orderId = createdCard?.id || (activeTab === 'subscription' ? 'SUB-FLOW' : 'GFT-CARD');
      const dateIssued = createdCard?.createdAt
        ? new Date(createdCard.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
        : 'Active Today';

      const order = activeTab === 'subscription'
        ? {
          orderId,
          type: 'subscription',
          title: selectedPlan.name,
          subtitle: selectedPlan.subtitle,
          planId: selectedPlan.id,
          tierCode: selectedPlan.tierCode,
          badge: selectedPlan.badge,
          badgeStyle: selectedPlan.badgeStyle,
          savings: selectedPlan.savings,
          cardGradient: selectedPlan.cardGradient,
          borderAccent: selectedPlan.borderAccent,
          cardPerks: selectedPlan.cardPerks || [],
          features: selectedPlan.features || [],
          amount: selectedPlan.price,
          classesCount: selectedPlan.classesPerMonth,
          classesRemaining: selectedPlan.classesPerMonth,
          buyerName: subFormData.fullName,
          buyerPhone: subFormData.phone,
          buyerEmail: subFormData.email,
          recipientName: subFormData.fullName,
          startDate: subFormData.startDate,
          preferredTime: subFormData.preferredTime,
          ritualPerks: activeRitualLabels,
          ritualShortLabels: activeRitualShortLabels,
          voucherCode: generatedCode,
          validityMonths: 3,
          dateIssued,
          paymentMethod: subFormData.paymentChannel === 'momo' ? `${subFormData.momoNetwork} MoMo` : 'Card',
          theme: 'sage'
        }
        : {
          orderId,
          type: 'gift',
          title: `${currentVoucherTierName} (GH₵ ${finalGiftAmount})`,
          amount: finalGiftAmount,
          validityMonths: 3,
          voucherTierName: currentVoucherTierName,
          buyerName: giftFormData.senderName,
          buyerPhone: giftFormData.senderPhone,
          buyerEmail: giftFormData.senderEmail || '',
          recipientName: giftFormData.recipientName,
          recipientPhone: giftFormData.recipientPhone || '',
          recipientEmail: giftFormData.recipientEmail || '',
          personalNote: giftFormData.personalNote,
          voucherCode: generatedCode,
          dateIssued,
          paymentMethod: giftFormData.paymentChannel === 'momo' ? `${giftFormData.momoNetwork} MoMo` : 'Card',
          theme: giftTheme,
          paletteName: activePalette.name
        };

      setTimeout(() => {
        setCompletedOrder(order);
        setIsSubmitting(false);
        setSubmissionStep(0);
        if (onSuccessBooking) onSuccessBooking(order);
      }, 700);
    } catch (err) {
      console.error('Failed to issue pass/card:', err);
      setIsSubmitting(false);
      setSubmissionStep(0);
      setErrors({ form: err.message || 'Payment processing error. Please try again.' });
    }
  };

  const copyVoucherCode = () => {
    if (!completedOrder?.voucherCode) return;
    navigator.clipboard.writeText(completedOrder.voucherCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleShareWhatsApp = () => {
    if (!completedOrder) return;
    const isSub = completedOrder.type === 'subscription';
    const text = isSub
      ? `🌿 *Stretch with Lorie - Sanctuary Pass Activated*\n\nNamaste Lorie! I just activated *${completedOrder.title}* (${completedOrder.orderId}) for GH₵ ${completedOrder.amount}.\n\n*Member:* ${completedOrder.buyerName}\n*Phone:* ${completedOrder.buyerPhone}\n*Preferred Practice:* ${subFormData.preferredTime}\n*Start Date:* ${subFormData.startDate}\n*Voucher:* ${completedOrder.voucherCode}\n\nExcited to deepen my practice in the sanctuary! 🪷`
      : `🪷 *A Mindful Wellness Gift for You!* 🪷\n\nDearest *${completedOrder.recipientName}*,\n\n${completedOrder.buyerName} has blessed you with a *Stretch with Lorie Wellness Card* valued at *GH₵ ${completedOrder.amount}*!\n\n"${completedOrder.personalNote}"\n\n🌿 *Voucher Code:* ${completedOrder.voucherCode}\n🎨 *Theme:* ${completedOrder.paletteName || 'Eucalyptus Sanctuary'}\n📍 *Sanctuary:* Suite 4B, East Legon, Accra\n📞 *Book via WhatsApp:* +233 24 123 4567\n\nEnjoy your rejuvenating stretch journey! ✨`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const handleDownloadGiftPass = async () => {
    if (!completedOrder) return;
    try {
      setIsExportingPdf(true);
      await exportGiftPassPDF(completedOrder);
    } catch (err) {
      console.error('Failed to generate gift pass PDF:', err);
    } finally {
      setIsExportingPdf(false);
    }
  };

  // Active Ritual Short Labels for the Live 3D Keycard
  const activeRitualShortLabels = SANCTUARY_RITUAL_OPTIONS
    .filter((r) => selectedRitualPerks.includes(r.id))
    .map((r) => r.short);

  return (
    <div
      ref={modalBackdropRef}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 overflow-y-auto no-scrollbar bg-[#181B1C]/70 backdrop-blur-md p-2.5 sm:p-4 sm:py-6 overscroll-contain"
    >
      <div className="flex min-h-full items-center justify-center py-2 sm:py-4">
        <div
          ref={modalCardRef}
          className={`relative w-full rounded-[28px] bg-[#FDFCFA] border border-[#E6E1D8] shadow-[0_32px_90px_-24px_rgba(35,45,33,0.38)] overflow-hidden my-auto flex flex-col text-[#2B2E31] transition-all duration-300 ${
            completedOrder
              ? 'max-w-2xl sm:max-w-3xl max-h-[94dvh] sm:max-h-[92vh]'
              : 'max-w-2xl sm:max-w-3xl lg:max-w-5xl xl:max-w-[1160px] max-h-[94dvh] lg:h-[88vh] lg:max-h-[840px]'
          }`}
        >

          {/* SCROLLABLE INNER CONTAINER: Mobile scrolls naturally; Desktop locks into a split-stage atelier */}
          <div className={`flex-1 min-h-0 flex flex-col overflow-y-auto no-scrollbar overscroll-contain ${!completedOrder ? 'lg:overflow-hidden' : ''}`}>

            {/* ========================================================= */}
            {/* EDITORIAL ARCHITECTURAL HEADER (ECHOES HERO SPLIT & ORBIT) */}
            {/* ========================================================= */}
            <div className="relative shrink-0 bg-[#FDFCFA] px-5 py-4 sm:px-7 sm:py-5 border-b border-[#E6E1D8] overflow-hidden">
              {/* Two-tone editorial split background matching Hero */}
              <div
                aria-hidden="true"
                className="pointer-events-none hidden sm:block absolute inset-y-0 left-[55%] lg:left-[41.666%] right-0 bg-[#EEE9E1]/75"
              >
                <div className="absolute left-0 inset-y-0 w-px bg-[#C8A253]/25 overflow-hidden">
                  <div className="hero-seam-filament h-24 w-full bg-gradient-to-b from-transparent via-[#C8A253]/75 to-transparent" />
                </div>
              </div>

              {/* Subtle rotating celestial orbital halo watermark (matches Hero center halo) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-14 h-44 w-44 opacity-55"
              >
                <svg viewBox="0 0 200 200" className="hero-orbit-slow h-full w-full">
                  <circle
                    cx="100"
                    cy="100"
                    r="88"
                    fill="none"
                    stroke="#2B2E31"
                    strokeOpacity="0.09"
                    strokeWidth="1"
                    strokeDasharray="44 12 14 12"
                  />
                  <circle
                    cx="100"
                    cy="100"
                    r="88"
                    fill="none"
                    stroke="#C8A253"
                    strokeOpacity="0.45"
                    strokeWidth="1.2"
                    strokeDasharray="24 220"
                    strokeLinecap="round"
                  />
                  <circle cx="100" cy="12" r="2.5" fill="#C8A253" fillOpacity="0.85" />
                </svg>
              </div>

              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5 text-[9.5px] sm:text-[10px] font-semibold uppercase tracking-[0.28em] text-[#7A8B71]">
                      <span className="h-px w-6 bg-[#C8A253]/85 inline-block" aria-hidden="true" />
                      <LotusEmblem className="h-3.5 w-3.5 text-[#C8A253]" />
                      <span>Sanctuary Atelier • Prāṇa &amp; Śānti</span>
                    </div>
                    <h2 className="font-serif font-normal text-2xl sm:text-[1.75rem] tracking-[0.03em] text-[#2B2E31] leading-tight">
                      Studio Membership{' '}
                      <span className="italic text-[#5A6952]">&amp; Mindful Gifting</span>
                    </h2>
                    <p className="font-serif italic text-xs text-[#7A746B] leading-relaxed max-w-md hidden sm:block">
                      Craft your interactive 3D Sanctuary Member Keycard or compose a bespoke Mindful Gift Voucher.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    className="lg:hidden flex h-9 w-9 items-center justify-center rounded-full bg-white/90 hover:bg-[#232D21] text-[#5C6260] hover:text-[#F7F4EF] transition-all cursor-pointer border border-[#E6E1D8] hover:border-[#C8A253]/60 shadow-2xs shrink-0"
                    aria-label="Close modal"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* ARCHITECTURAL DUAL-PILL SWITCHER + DESKTOP CLOSE */}
                <div className="flex items-center gap-3">
                  {!completedOrder && (
                    <div className="flex-1 lg:flex-initial grid grid-cols-2 gap-1.5 bg-white/85 lg:bg-[#FDFCFA]/90 p-1.5 rounded-2xl border border-[#E6E1D8] shadow-2xs backdrop-blur-xs">
                      <button
                        type="button"
                        onClick={() => { setActiveTab('subscription'); setErrors({}); }}
                        className={`flex items-center justify-center gap-2 rounded-xl py-2 px-3 sm:px-4 text-xs sm:text-[13px] transition-all cursor-pointer ${activeTab === 'subscription'
                          ? 'bg-[#232D21] text-[#F7F4EF] shadow-[0_10px_24px_-10px_rgba(35,45,33,0.55)] ring-1 ring-[#C8A253]/50'
                          : 'text-[#5C6260] hover:text-[#2B2E31] hover:bg-[#EEE9E1]/60'
                          }`}
                      >
                        <LotusEmblem className={`h-4 w-4 shrink-0 ${activeTab === 'subscription' ? 'text-[#C8A253]' : 'text-[#7A8B71]'}`} />
                        <div className="text-left leading-tight">
                          <span className="block font-serif tracking-[0.02em] font-medium whitespace-nowrap">Monthly Flow Pass</span>
                          <span className={`text-[9px] uppercase tracking-[0.16em] ${activeTab === 'subscription' ? 'text-[#C8A253]' : 'text-[#8A8277]'}`}>
                            3D Keycard
                          </span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => { setActiveTab('gift'); setErrors({}); }}
                        className={`flex items-center justify-center gap-2 rounded-xl py-2 px-3 sm:px-4 text-xs sm:text-[13px] transition-all cursor-pointer ${activeTab === 'gift'
                          ? 'bg-[#232D21] text-[#F7F4EF] shadow-[0_10px_24px_-10px_rgba(35,45,33,0.55)] ring-1 ring-[#C8A253]/50'
                          : 'text-[#5C6260] hover:text-[#2B2E31] hover:bg-[#EEE9E1]/60'
                          }`}
                      >
                        <Gift className={`h-4 w-4 shrink-0 ${activeTab === 'gift' ? 'text-[#C8A253]' : 'text-[#A44A4A]'}`} />
                        <div className="text-left leading-tight">
                          <span className="block font-serif tracking-[0.02em] font-medium whitespace-nowrap">Mindful Gift Card</span>
                          <span className={`text-[9px] uppercase tracking-[0.16em] ${activeTab === 'gift' ? 'text-[#C8A253]' : 'text-[#8A8277]'}`}>
                            4 Palettes
                          </span>
                        </div>
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={onClose}
                    className="hidden lg:flex h-10 w-10 items-center justify-center rounded-full bg-white/95 hover:bg-[#232D21] text-[#5C6260] hover:text-[#F7F4EF] transition-all cursor-pointer border border-[#E6E1D8] hover:border-[#C8A253]/60 shadow-2xs shrink-0"
                    aria-label="Close modal"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* ========================================================= */}
            {/* MODAL BODY */}
            {/* ========================================================= */}
            <div className={completedOrder ? 'p-4 sm:p-7 space-y-7 bg-[#FDFCFA]' : 'flex-1 min-h-0 flex flex-col lg:overflow-hidden bg-[#FDFCFA]'}>

              {/* ========================================================= */}
              {/* SUCCESS CELEBRATION SCREEN */}
              {/* ========================================================= */}
              {completedOrder ? (
                <div className="space-y-6 animate-in zoom-in-95 duration-200">
                  <div className="text-center space-y-2.5">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EEE9E1] border border-[#C8A253]/45 text-[#5A6952] shadow-sm">
                      <LotusEmblem className="h-7 w-7 text-[#C8A253]" />
                    </div>
                    <div className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#7A8B71]">
                      <span className="h-px w-5 bg-[#C8A253]/70" />
                      <span>Payment Authorized via Paystack</span>
                      <span className="h-px w-5 bg-[#C8A253]/70" />
                    </div>
                    <h3 className="font-serif font-normal text-2xl sm:text-3xl tracking-[0.03em] text-[#2B2E31]">
                      {completedOrder.type === 'subscription' ? 'Your Sanctuary Keycard is Active' : 'Mindful Gift Pass Issued'}
                    </h3>
                    <p className="font-serif italic text-xs sm:text-sm text-[#7A746B] max-w-md mx-auto">
                      {completedOrder.type === 'subscription'
                        ? `Welcome to consistent yoga and renewal. Your ${completedOrder.title} is now active for ${completedOrder.buyerName}.`
                        : `A digital wellness certificate (${completedOrder.paletteName}) has been lovingly prepared for ${completedOrder.recipientName}.`}
                    </p>
                    {(completedOrder.buyerEmail || completedOrder.recipientEmail) && (
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E5ECE2]/80 border border-[#7A8B71]/30 px-3.5 py-1 text-[11px] font-medium text-[#232D21]">
                        <Mail className="h-3.5 w-3.5 text-[#5A6952] shrink-0" />
                        <span>
                          Official PDF Receipt emailed to <strong>{completedOrder.buyerEmail || completedOrder.recipientEmail}</strong>
                        </span>
                      </div>
                    )}
                  </div>

                  {/* RENDERED LUXURY TACTILE PASS VOUCHER (SAME 3D MODEL AS STUDIO MEMBERSHIP & MINDFUL GIFTING) */}
                  {(() => {
                    const completedPlan =
                      subscriptionPlans.find((p) => p.id === completedOrder.planId) || selectedPlan;
                    const completedPalette =
                      WELLNESS_PALETTES.find((p) => p.id === completedOrder.theme) || WELLNESS_PALETTES[0];
                    const completedCardPerks = completedOrder.cardPerks || completedPlan.cardPerks || [];
                    const completedFeatures = completedOrder.features || completedPlan.features || [];
                    const completedRituals = completedOrder.ritualShortLabels || activeRitualShortLabels || [];
                    const completedTierCode = completedOrder.tierCode || completedPlan.tierCode || 'PASS';
                    const completedBadge = completedOrder.badge || completedPlan.badge || 'ACTIVE PASS';
                    const completedBadgeStyle = completedOrder.badgeStyle || completedPlan.badgeStyle;
                    const completedGradient = completedOrder.cardGradient || completedPlan.cardGradient;
                    const completedBorder = completedOrder.borderAccent || completedPlan.borderAccent;
                    const completedSavings = completedOrder.savings || completedPlan.savings;

                    return (
                      <div className="relative rounded-3xl bg-[#EEE9E1]/65 border border-[#E6E1D8] px-4 py-5 sm:px-6 sm:py-6 overflow-hidden">
                        {/* Rotating Editorial Orbital Ring */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-72 w-72 sm:h-80 sm:w-80 opacity-55"
                        >
                          <svg viewBox="0 0 280 280" className="hero-orbit-slow h-full w-full">
                            <circle cx="140" cy="140" r="132" fill="none" stroke="#2B2E31" strokeOpacity="0.08" strokeWidth="1" strokeDasharray="60 14 20 14" />
                            <circle cx="140" cy="140" r="132" fill="none" stroke="#C8A253" strokeOpacity="0.4" strokeWidth="1.2" strokeDasharray="32 320" strokeLinecap="round" />
                            <circle cx="140" cy="8" r="2.5" fill="#C8A253" fillOpacity="0.85" />
                          </svg>
                        </div>

                        <div className="relative z-10 space-y-2.5 max-w-[360px] sm:max-w-[500px] mx-auto w-full">
                          <div className="flex items-center justify-between gap-2">
                            <label className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#5C6260] flex items-center gap-2">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#C8A253]" />
                              <span>
                                {completedOrder.type === 'subscription'
                                  ? (isCompletedCardFlipped ? 'Back of Keycard' : 'Active 3D Member Keycard')
                                  : (isCompletedCardFlipped ? 'Back of Gift Card' : 'Active 3D Gift Certificate')}
                              </span>
                            </label>
                            <button
                              type="button"
                              onClick={() => setIsCompletedCardFlipped((prev) => !prev)}
                              className="inline-flex items-center gap-1.5 rounded-full bg-white/90 hover:bg-[#232D21] text-[#2B2E31] hover:text-[#F7E7C4] border border-[#E6E1D8] hover:border-[#C8A253]/60 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] shadow-2xs transition-all cursor-pointer"
                            >
                              <RotateCw className={`h-2.5 w-2.5 sm:h-3 sm:w-3 text-[#C8A253] transition-transform duration-500 ${isCompletedCardFlipped ? 'rotate-180' : ''}`} />
                              <span>{isCompletedCardFlipped ? 'Front' : 'Flip 180°'}</span>
                            </button>
                          </div>

                          <div style={{ perspective: '1300px' }} className="w-full select-none">
                            <div
                              onClick={() => setIsCompletedCardFlipped((prev) => !prev)}
                              onMouseMove={(e) => handleCardMouseMove(e, setCompletedCardTilt)}
                              onMouseLeave={() => handleCardMouseLeave(setCompletedCardTilt)}
                              style={{
                                transformStyle: 'preserve-3d',
                                transform: `rotateX(${completedCardTilt.rotateX}deg) rotateY(${(isCompletedCardFlipped ? 180 : 0) + (isCompletedCardFlipped ? -completedCardTilt.rotateY : completedCardTilt.rotateY)}deg)`,
                                transition: 'transform 0.65s cubic-bezier(0.34, 1.56, 0.64, 1)'
                              }}
                              className="relative grid grid-cols-1 cursor-pointer group"
                              title="Tap anywhere on card to flip 180°"
                            >
                              {completedOrder.type === 'subscription' ? (
                                <>
                                  {/* ================= FRONT FACE OF ISSUED 3D MEMBER KEYCARD ================= */}
                                  <div
                                    style={{
                                      backfaceVisibility: 'hidden',
                                      WebkitBackfaceVisibility: 'hidden',
                                      transform: 'rotateY(0deg)'
                                    }}
                                    className={`col-start-1 row-start-1 relative overflow-hidden rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 text-white shadow-2xl border-2 flex flex-col justify-between ${completedBorder} bg-gradient-to-br ${completedGradient}`}
                                  >
                                    {/* Dynamic 3D Metallic Foil Glare Overlay */}
                                    <div
                                      className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
                                      style={{
                                        opacity: completedCardTilt.isHovering ? 0.28 : 0.1,
                                        background: `radial-gradient(circle at ${completedCardTilt.glareX}% ${completedCardTilt.glareY}%, rgba(247, 231, 196, 0.65), transparent 60%)`
                                      }}
                                    />

                                    {/* Background Yoga Pose Silhouette & Sacred Geometry */}
                                    <div className="pointer-events-none absolute right-2 bottom-0 z-0 opacity-15">
                                      <img
                                        src={loriePoseImg}
                                        alt=""
                                        aria-hidden="true"
                                        className="h-28 sm:h-40 w-auto object-contain filter brightness-125 contrast-125"
                                      />
                                    </div>
                                    <div className="pointer-events-none absolute -right-8 -top-8 opacity-20">
                                      <MandalaWatermark className="h-32 sm:h-44 w-32 sm:w-44 text-[#C8A253]" />
                                    </div>

                                    <div className="relative z-10 space-y-2.5 sm:space-y-3.5">
                                      {/* Top Bar: Brand + Dynamic Tier Badge */}
                                      <div className="flex items-center justify-between gap-2 pb-2 sm:pb-2.5 border-b border-white/15">
                                        <div className="flex items-center gap-2 min-w-0">
                                          <div className="flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 border border-[#C8A253]/40">
                                            <LotusEmblem className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#C8A253]" />
                                          </div>
                                          <div className="min-w-0">
                                            <span className="font-serif tracking-widest text-[10px] sm:text-xs uppercase font-bold text-[#F7F4EF] block leading-none truncate">
                                              Stretch with Lorie
                                            </span>
                                            <span className="text-[8px] sm:text-[9px] uppercase tracking-wider text-[#C8A253] font-semibold mt-0.5 block">
                                              Keycard • {completedTierCode}
                                            </span>
                                          </div>
                                        </div>

                                        <span className={`rounded-full px-2 py-0.5 sm:px-2.5 text-[9px] sm:text-[10px] font-bold tracking-wide shadow-sm shrink-0 ${completedBadgeStyle}`}>
                                          {completedBadge}
                                        </span>
                                      </div>

                                      {/* Middle Row: Horizontal Chip, Member Info & Frosted Price Box */}
                                      <div className="flex items-center justify-between gap-2">
                                        <div className="min-w-0 space-y-1">
                                          <div className="flex items-center gap-1.5">
                                            <SanctuaryChipSVG className="h-5 w-7 sm:h-6 sm:w-8 shrink-0" />
                                            <Wifi className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#C8A253]/80 rotate-90" />
                                            <span className="text-[8px] sm:text-[9px] font-mono uppercase tracking-wider text-[#E6E1D8]/70 truncate">
                                              NFC Pass
                                            </span>
                                          </div>

                                          <div className="min-w-0">
                                            <h4 className="text-sm sm:text-xl font-serif font-bold text-[#F7F4EF] tracking-tight truncate">
                                              {completedOrder.recipientName}
                                            </h4>
                                            <p className="text-[10px] sm:text-xs text-[#F7E7C4] font-semibold truncate">
                                              {completedOrder.title} • {completedOrder.classesCount} Sessions/Mo
                                            </p>
                                          </div>
                                        </div>

                                        <div className="shrink-0 text-right bg-black/25 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl border border-white/10">
                                          <span className="text-[8px] sm:text-[9px] uppercase tracking-wider text-[#E6E1D8]/70 block">
                                            Monthly
                                          </span>
                                          <span className="font-serif text-base sm:text-xl font-bold text-[#F7E7C4] block leading-tight">
                                            GH₵ {completedOrder.amount}
                                          </span>
                                          {completedSavings && (
                                            <span className="text-[8px] sm:text-[9px] text-[#96AD8B] font-semibold block">
                                              {completedSavings}
                                            </span>
                                          )}
                                        </div>
                                      </div>

                                      {/* Compact Single-Row Perks Strip */}
                                      <div className="flex items-center gap-1 overflow-hidden py-0.5">
                                        {completedCardPerks.slice(0, 2).map((perk, idx) => (
                                          <span
                                            key={idx}
                                            className="inline-flex items-center gap-1 rounded-full bg-white/12 border border-[#C8A253]/40 px-2 py-0.5 text-[8.5px] sm:text-[10px] font-semibold text-[#F7F4EF] whitespace-nowrap shrink-0"
                                          >
                                            <Check className="h-2.5 w-2.5 text-[#C8A253]" />
                                            {perk}
                                          </span>
                                        ))}
                                        {completedRituals.slice(0, 1).map((ritual, idx) => (
                                          <span
                                            key={`ritual-${idx}`}
                                            className="inline-flex items-center gap-1 rounded-full bg-[#C8A253]/25 border border-[#F7E7C4]/50 px-2 py-0.5 text-[8.5px] sm:text-[10px] font-semibold text-[#F7E7C4] whitespace-nowrap shrink-0"
                                          >
                                            <Sparkles className="h-2.5 w-2.5 text-[#F7E7C4]" />
                                            {ritual}
                                          </span>
                                        ))}
                                      </div>

                                      {/* Bottom Metadata Strip: Active Pass Code & Flip Hint */}
                                      <div className="pt-2 border-t border-white/15 flex items-center justify-between gap-2 text-[9px] sm:text-[10px] text-[#E6E1D8]/85">
                                        <span className="inline-flex items-center gap-1.5 min-w-0">
                                          <span className="text-[8px] uppercase tracking-wider text-[#E6E1D8]/70 shrink-0">Code:</span>
                                          <span className="font-mono text-[10px] sm:text-xs font-bold tracking-wider text-[#F7E7C4] bg-black/35 px-2 py-0.5 rounded-md border border-[#C8A253]/40 truncate">
                                            {completedOrder.voucherCode}
                                          </span>
                                        </span>
                                        <span className="inline-flex items-center gap-1 rounded-full bg-white/10 group-hover:bg-[#C8A253]/30 border border-[#C8A253]/40 px-2 py-0.5 text-[8.5px] sm:text-[9px] font-bold text-[#F7E7C4] shrink-0 transition-colors">
                                          <RotateCw className="h-2.5 w-2.5" />
                                          Flip
                                        </span>
                                      </div>
                                    </div>
                                  </div>

                                  {/* ================= BACK FACE OF ISSUED 3D MEMBER KEYCARD ================= */}
                                  <div
                                    style={{
                                      backfaceVisibility: 'hidden',
                                      WebkitBackfaceVisibility: 'hidden',
                                      transform: 'rotateY(180deg)'
                                    }}
                                    className={`col-start-1 row-start-1 relative overflow-hidden rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 text-white shadow-2xl border-2 flex flex-col justify-between ${completedBorder} bg-gradient-to-br ${completedGradient}`}
                                  >
                                    {/* Magnetic Sanctuary Gold Strip */}
                                    <div className="relative z-10 -mx-3.5 sm:-mx-5 h-6 sm:h-8 bg-gradient-to-r from-[#0F130E] via-[#2B2518] to-[#0F130E] border-y border-[#C8A253]/45 flex items-center justify-between px-4 sm:px-5">
                                      <span className="font-mono text-[8px] sm:text-[9px] tracking-widest text-[#C8A253] uppercase font-bold truncate">
                                        ACTIVE KEYCARD • {completedOrder.voucherCode}
                                      </span>
                                      <span className="font-mono text-[8px] sm:text-[9px] text-[#F7E7C4] shrink-0">
                                        {completedOrder.dateIssued}
                                      </span>
                                    </div>

                                    {/* Horizontal 12-Col Grid */}
                                    <div className="relative z-10 my-2 grid grid-cols-12 gap-2.5 items-center">
                                      <div className="col-span-8 space-y-1">
                                        <span className="text-[9px] sm:text-[10px] uppercase tracking-wider text-[#C8A253] font-bold block truncate">
                                          How to Redeem • {completedOrder.title}
                                        </span>
                                        <p className="text-[9.5px] sm:text-[10.5px] text-[#E6E1D8]/95 leading-snug">
                                          Enter <span className="font-mono font-bold text-[#F7E7C4]">{completedOrder.voucherCode}</span> at checkout to book classes for GH₵ 0.
                                        </p>
                                        <ul className="space-y-0.5 text-[9px] sm:text-[10px] text-[#E6E1D8]/90 leading-tight">
                                          {completedFeatures.slice(0, 2).map((feat, i) => (
                                            <li key={i} className="flex items-start gap-1">
                                              <Check className="h-3 w-3 text-[#C8A253] shrink-0 mt-0.5" />
                                              <span className="line-clamp-1">{feat}</span>
                                            </li>
                                          ))}
                                        </ul>
                                      </div>

                                      <div className="col-span-4 flex flex-col items-center justify-center bg-black/35 rounded-xl p-2 border border-[#C8A253]/30 text-center">
                                        <LotusEmblem className="h-5 w-5 sm:h-7 sm:w-7 text-[#C8A253] mb-0.5" />
                                        <span className="text-[8.5px] sm:text-[10px] font-bold text-[#F7F4EF] truncate max-w-full block">
                                          {completedOrder.recipientName}
                                        </span>
                                        <span className="text-[7.5px] sm:text-[9px] text-[#E6E1D8]/70 block">
                                          East Legon
                                        </span>
                                      </div>
                                    </div>

                                    <div className="relative z-10 pt-2 border-t border-white/15 flex items-center justify-between text-[9px] sm:text-[10px] text-[#E6E1D8]/85">
                                      <span className="truncate">📍 Suite 4B, East Legon, Accra</span>
                                      <span className="inline-flex items-center gap-1 rounded-full bg-white/15 border border-[#C8A253]/50 px-2 py-0.5 text-[8.5px] sm:text-[9px] font-bold text-[#F7E7C4] shrink-0">
                                        <RotateCw className="h-2.5 w-2.5" />
                                        Front
                                      </span>
                                    </div>
                                  </div>
                                </>
                              ) : (
                                <>
                                  {/* ================= FRONT FACE OF ISSUED 3D GIFT CERTIFICATE ================= */}
                                  <div
                                    style={{
                                      backfaceVisibility: 'hidden',
                                      WebkitBackfaceVisibility: 'hidden',
                                      transform: 'rotateY(0deg)'
                                    }}
                                    className={`col-start-1 row-start-1 relative overflow-hidden rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 text-white shadow-2xl border-2 flex flex-col justify-between transition-colors duration-300 ${completedPalette.cardGradient} ${completedPalette.borderClass}`}
                                  >
                                    {/* Dynamic 3D Metallic Foil Glare Overlay */}
                                    <div
                                      className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
                                      style={{
                                        opacity: completedCardTilt.isHovering ? 0.28 : 0.1,
                                        background: `radial-gradient(circle at ${completedCardTilt.glareX}% ${completedCardTilt.glareY}%, rgba(255, 244, 214, 0.65), transparent 60%)`
                                      }}
                                    />

                                    {/* Sacred Geometry & Pose Watermarks */}
                                    <div className="pointer-events-none absolute -right-8 -bottom-8 opacity-25">
                                      <MandalaWatermark className="h-32 sm:h-44 w-32 sm:w-44 text-[#C8A253]" />
                                    </div>
                                    <div className="pointer-events-none absolute right-4 top-8 opacity-12">
                                      <img
                                        src={loriePoseImg}
                                        alt=""
                                        aria-hidden="true"
                                        className="h-28 sm:h-36 w-auto object-contain filter brightness-150"
                                      />
                                    </div>

                                    {/* Top Row: Brand & Palette Badge */}
                                    <div className="relative z-10 flex items-center justify-between gap-2 pb-2 border-b border-white/15">
                                      <div className="flex items-center gap-1.5 min-w-0">
                                        <LotusEmblem className="h-4 w-4 sm:h-5 sm:w-5 text-[#C8A253] shrink-0" />
                                        <div className="min-w-0">
                                          <span className="font-serif tracking-widest uppercase font-bold text-[10px] sm:text-xs text-[#F7F4EF] block leading-none truncate">
                                            Stretch with Lorie
                                          </span>
                                          <span className="text-[8px] sm:text-[9px] uppercase tracking-wider text-[#E6E1D8]/75 block mt-0.5 truncate">
                                            {completedPalette.name}
                                          </span>
                                        </div>
                                      </div>
                                      <span className={`rounded-full px-2 py-0.5 text-[8.5px] sm:text-[10px] font-bold border shrink-0 ${completedPalette.pillBg}`}>
                                        GIFT VOUCHER
                                      </span>
                                    </div>

                                    {/* Certificate Recipient, Gift Value + Tier Name & Affirmation */}
                                    <div className="relative z-10 my-2.5 space-y-2">
                                      <div className="flex items-center justify-between gap-2">
                                        <div className="min-w-0">
                                          <span className="text-[8.5px] sm:text-[10px] uppercase tracking-wider text-[#E6E1D8]/75 block font-medium">
                                            For
                                          </span>
                                          <h4 className="text-base sm:text-xl font-serif font-bold text-[#F7F4EF] tracking-tight truncate">
                                            {completedOrder.recipientName}
                                          </h4>
                                        </div>

                                        <div className="text-right shrink-0">
                                          <span className="text-[8.5px] sm:text-[10px] uppercase tracking-wider text-[#E6E1D8]/75 block font-medium">
                                            Gift Value
                                          </span>
                                          <span className={`text-lg sm:text-2xl font-serif font-bold leading-none block ${completedPalette.accentText}`}>
                                            GH₵ {completedOrder.amount}
                                          </span>
                                          {completedOrder.voucherTierName && (
                                            <span className="text-[8.5px] sm:text-[10.5px] font-semibold tracking-wide text-[#F7E7C4] block mt-0.5">
                                              {completedOrder.voucherTierName}
                                            </span>
                                          )}
                                        </div>
                                      </div>

                                      {completedOrder.personalNote && (
                                        <div className="text-[10px] sm:text-xs italic text-[#F7F4EF]/95 leading-snug bg-black/22 px-2.5 py-2 rounded-xl border border-white/12 shadow-inner line-clamp-2">
                                          &ldquo;{completedOrder.personalNote}&rdquo;
                                        </div>
                                      )}
                                    </div>

                                    {/* Certificate Footer: Sender, Voucher Code & Flip Hint */}
                                    <div className="relative z-10 pt-2 border-t border-white/15 flex items-center justify-between gap-2 text-[9px] sm:text-[10px]">
                                      <span className="text-[#E6E1D8]/85 truncate">
                                        From: <strong className="text-white">{completedOrder.buyerName}</strong>
                                      </span>
                                      <div className="flex items-center gap-1.5 shrink-0">
                                        <span className="font-mono text-[9.5px] sm:text-[11px] font-bold tracking-wider text-[#F7E7C4] bg-black/35 px-2 py-0.5 rounded-md border border-[#C8A253]/40">
                                          {completedOrder.voucherCode}
                                        </span>
                                        <span className="inline-flex items-center gap-1 rounded-full bg-white/10 group-hover:bg-[#C8A253]/30 border border-[#C8A253]/40 px-2 py-0.5 text-[8.5px] sm:text-[9px] font-bold text-[#F7E7C4] transition-colors">
                                          <RotateCw className="h-2.5 w-2.5" />
                                          Flip
                                        </span>
                                      </div>
                                    </div>
                                  </div>

                                  {/* ================= BACK FACE OF ISSUED 3D GIFT CERTIFICATE ================= */}
                                  <div
                                    style={{
                                      backfaceVisibility: 'hidden',
                                      WebkitBackfaceVisibility: 'hidden',
                                      transform: 'rotateY(180deg)'
                                    }}
                                    className={`col-start-1 row-start-1 relative overflow-hidden rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 text-white shadow-2xl border-2 flex flex-col justify-between transition-colors duration-300 ${completedPalette.cardGradient} ${completedPalette.borderClass}`}
                                  >
                                    {/* Artisanal Gold Ribbon Strip */}
                                    <div className="relative z-10 -mx-3.5 sm:-mx-5 h-6 sm:h-8 bg-black/45 border-y border-[#C8A253]/45 flex items-center justify-between px-4 sm:px-5">
                                      <span className="font-mono text-[8px] sm:text-[9px] tracking-widest text-[#F7E7C4] uppercase font-bold truncate">
                                        VOUCHER • {completedOrder.voucherCode}
                                      </span>
                                      <span className="font-mono text-[8px] sm:text-[9px] text-[#E6E1D8]/80 shrink-0">
                                        3 MO VALID
                                      </span>
                                    </div>

                                    <div className="relative z-10 my-2 grid grid-cols-12 gap-2.5 items-center">
                                      <div className="col-span-8 space-y-1">
                                        <span className="text-[9px] sm:text-[10px] uppercase tracking-wider text-[#F7E7C4] font-bold block truncate">
                                          {completedOrder.voucherTierName || 'Gift Pass'} • GH₵ {completedOrder.amount}
                                        </span>
                                        <p className="text-[9.5px] sm:text-[10.5px] text-[#E6E1D8]/95 leading-snug">
                                          Use code <span className="font-mono font-bold text-[#F7E7C4]">{completedOrder.voucherCode}</span> at checkout when booking any studio class to reserve for GH₵ 0.
                                        </p>
                                        <p className="text-[9px] sm:text-[10px] text-[#E6E1D8]/80 leading-tight">
                                          Includes complimentary Manduka Pro mat &amp; organic herbal tea ritual.
                                        </p>
                                      </div>

                                      <div className="col-span-4 flex flex-col items-center justify-center bg-black/30 rounded-xl p-2 border border-white/15 text-center">
                                        <LotusEmblem className="h-5 w-5 sm:h-7 sm:w-7 text-[#C8A253] mb-0.5" />
                                        <span className="text-[8.5px] sm:text-[10px] font-bold text-[#F7F4EF] truncate max-w-full block">
                                          {completedOrder.recipientName}
                                        </span>
                                        <span className="text-[7.5px] sm:text-[9px] text-[#E6E1D8]/75 block">
                                          East Legon
                                        </span>
                                      </div>
                                    </div>

                                    <div className="relative z-10 pt-2 border-t border-white/15 flex items-center justify-between text-[9px] sm:text-[10px] text-[#E6E1D8]/85">
                                      <span className="truncate">📍 Suite 4B, East Legon, Accra</span>
                                      <span className="inline-flex items-center gap-1 rounded-full bg-white/15 border border-[#C8A253]/50 px-2 py-0.5 text-[8.5px] sm:text-[9px] font-bold text-[#F7E7C4] shrink-0">
                                        <RotateCw className="h-2.5 w-2.5" />
                                        Front
                                      </span>
                                    </div>
                                  </div>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* ACTION BUTTONS ON SUCCESS */}
                  <div className="space-y-3">
                    {onBookWithPass && (
                      <button
                        type="button"
                        onClick={() => {
                          onBookWithPass(completedOrder.voucherCode, {
                            studentName: completedOrder.recipientName || completedOrder.buyerName,
                            email: completedOrder.recipientEmail || completedOrder.buyerEmail,
                            phone: completedOrder.recipientPhone || completedOrder.buyerPhone
                          });
                        }}
                        className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#232D21] via-[#2F3C2C] to-[#1C241B] text-[#F7E7C4] border border-[#C8A253]/60 py-3.5 px-4 font-bold text-sm shadow-md hover:border-[#C8A253] transition-all hover:scale-[1.01] cursor-pointer"
                      >
                        <LotusEmblem className="h-4 w-4 text-[#C8A253]" />
                        <span>
                          {completedOrder.type === 'subscription'
                            ? 'Book a Class With This Pass Now (0 GHS)'
                            : 'Redeem Gift Voucher on a Class'}
                        </span>
                        <ArrowRight className="h-4 w-4 text-[#C8A253]" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleShareWhatsApp}
                      className="w-full flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] text-white py-3 px-4 font-bold text-xs sm:text-sm shadow-sm hover:bg-[#20ba5a] transition-all hover:scale-[1.01] cursor-pointer"
                    >
                      <Send className="h-4 w-4" />
                      <span>
                        {completedOrder.type === 'subscription' ? 'Confirm Start Date on WhatsApp' : 'Share Mindful Gift on WhatsApp'}
                      </span>
                    </button>

                    <div className="flex gap-2.5">
                      <button
                        type="button"
                        onClick={copyVoucherCode}
                        className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-[#E6E1D8] bg-white py-2.5 px-3 text-xs font-semibold text-[#2B2E31] hover:bg-[#FAF8F5] transition-colors cursor-pointer"
                      >
                        {copiedCode ? <Check className="h-3.5 w-3.5 text-[#7A8B71]" /> : <Copy className="h-3.5 w-3.5" />}
                        <span>{copiedCode ? 'Code Copied!' : 'Copy Voucher Code'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleDownloadGiftPass}
                        disabled={isExportingPdf}
                        className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-[#E6E1D8] bg-white py-2.5 px-3 text-xs font-semibold text-[#2B2E31] hover:bg-[#FAF8F5] transition-colors disabled:opacity-60 cursor-pointer"
                      >
                        {isExportingPdf ? (
                          <>
                            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#7A8B71] border-t-transparent shrink-0" />
                            <span>Preparing PDF...</span>
                          </>
                        ) : (
                          <>
                            <Download className="h-3.5 w-3.5 text-[#7A8B71]" />
                            <span>Download Pass PDF</span>
                          </>
                        )}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setCompletedOrder(null);
                        onClose();
                      }}
                      className="w-full text-center text-xs text-[#5C6260] hover:text-[#2B2E31] font-semibold py-1.5 transition-colors cursor-pointer"
                    >
                      Close & Return to Studio
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* ========================================================= */}
                  {/* TAB 1: MONTHLY SUBSCRIPTION FLOW & LIVE 3D MEMBER KEYCARD */}
                  {/* ========================================================= */}
                  {activeTab === 'subscription' && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 lg:flex-1 lg:min-h-0 lg:overflow-hidden">

                      {/* ===================================================== */}
                      {/* LEFT STAGE: STICKY 3D SANCTUARY KEYCARD ATELIER GALLERY */}
                      {/* ===================================================== */}
                      <div className="lg:col-span-5 relative bg-gradient-to-br from-[#F4F0E9] via-[#EDE7DC] to-[#E6DFD2] border-b lg:border-b-0 lg:border-r border-[#E6E1D8] px-5 py-6 sm:px-7 lg:py-7 flex flex-col justify-between gap-5 overflow-hidden">
                        {/* Subtle celestial orbital halo behind the 3D card (mirrors Hero center halo) */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-80 w-80 lg:h-96 lg:w-96 opacity-55"
                        >
                          <svg viewBox="0 0 280 280" className="hero-orbit-slow h-full w-full">
                            <circle cx="140" cy="140" r="132" fill="none" stroke="#2B2E31" strokeOpacity="0.08" strokeWidth="1" strokeDasharray="60 14 20 14" />
                            <circle cx="140" cy="140" r="132" fill="none" stroke="#C8A253" strokeOpacity="0.4" strokeWidth="1.2" strokeDasharray="32 320" strokeLinecap="round" />
                            <circle cx="140" cy="8" r="2.5" fill="#C8A253" fillOpacity="0.85" />
                          </svg>
                        </div>

                        {/* Top Atelier Label + Flip Control */}
                        <div className="relative z-10 flex items-center justify-between gap-2">
                          <label className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#5C6260] flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#C8A253]" />
                            <span>Live 3D Keycard Preview</span>
                          </label>

                          <button
                            type="button"
                            onClick={() => setIsKeycardFlipped((prev) => !prev)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-white/95 hover:bg-[#232D21] text-[#2B2E31] hover:text-[#F7E7C4] border border-[#E6E1D8] hover:border-[#C8A253]/60 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] shadow-2xs transition-all cursor-pointer"
                          >
                            <RotateCw className={`h-2.5 w-2.5 sm:h-3 sm:w-3 text-[#C8A253] transition-transform duration-500 ${isKeycardFlipped ? 'rotate-180' : ''}`} />
                            <span>{isKeycardFlipped ? 'Front' : 'Flip 180°'}</span>
                          </button>
                        </div>

                        <div className="relative z-10 max-w-[380px] sm:max-w-[440px] lg:max-w-full mx-auto w-full my-auto">

                          {/* 3D PERSPECTIVE STAGE WITH COMPACT CREDIT-CARD PROPORTIONS */}
                          <div
                            style={{ perspective: '1300px' }}
                            className="w-full select-none"
                          >
                            <div
                              ref={memberKeycardRef}
                              onClick={() => setIsKeycardFlipped((prev) => !prev)}
                              onMouseMove={(e) => handleCardMouseMove(e, setKeycardTilt)}
                              onMouseLeave={() => handleCardMouseLeave(setKeycardTilt)}
                              style={{
                                transformStyle: 'preserve-3d',
                                transform: `rotateX(${keycardTilt.rotateX}deg) rotateY(${(isKeycardFlipped ? 180 : 0) + (isKeycardFlipped ? -keycardTilt.rotateY : keycardTilt.rotateY)}deg)`,
                                transition: 'transform 0.65s cubic-bezier(0.34, 1.56, 0.64, 1)'
                              }}
                              className="relative grid grid-cols-1 cursor-pointer group"
                              title="Tap anywhere on keycard to flip 180°"
                            >
                              {/* ================= FRONT FACE OF 3D MEMBER KEYCARD ================= */}
                              <div
                                style={{
                                  backfaceVisibility: 'hidden',
                                  WebkitBackfaceVisibility: 'hidden',
                                  transform: 'rotateY(0deg)'
                                }}
                                className={`col-start-1 row-start-1 relative overflow-hidden rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 text-white shadow-2xl border-2 flex flex-col justify-between ${selectedPlan.borderAccent} bg-gradient-to-br ${selectedPlan.cardGradient}`}
                              >
                                {/* Dynamic 3D Metallic Foil Glare Overlay */}
                                <div
                                  className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
                                  style={{
                                    opacity: keycardTilt.isHovering ? 0.28 : 0.1,
                                    background: `radial-gradient(circle at ${keycardTilt.glareX}% ${keycardTilt.glareY}%, rgba(247, 231, 196, 0.65), transparent 60%)`
                                  }}
                                />

                                {/* Background Yoga Pose Silhouette & Sacred Geometry */}
                                <div className="pointer-events-none absolute right-2 bottom-0 z-0 opacity-15">
                                  <img
                                    src={loriePoseImg}
                                    alt=""
                                    aria-hidden="true"
                                    className="h-28 sm:h-40 w-auto object-contain filter brightness-125 contrast-125"
                                  />
                                </div>
                                <div className="pointer-events-none absolute -right-8 -top-8 opacity-20">
                                  <MandalaWatermark className="h-32 sm:h-44 w-32 sm:w-44 text-[#C8A253]" />
                                </div>

                                <div className="relative z-10 space-y-2.5 sm:space-y-3.5">
                                  {/* Top Bar: Brand + Dynamic Tier Badge */}
                                  <div className="flex items-center justify-between gap-2 pb-2 sm:pb-2.5 border-b border-white/15">
                                    <div className="flex items-center gap-2 min-w-0">
                                      <div className="flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 border border-[#C8A253]/40">
                                        <LotusEmblem className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#C8A253]" />
                                      </div>
                                      <div className="min-w-0">
                                        <span className="font-serif tracking-widest text-[10px] sm:text-xs uppercase font-bold text-[#F7F4EF] block leading-none truncate">
                                          Stretch with Lorie
                                        </span>
                                        <span className="text-[8px] sm:text-[9px] uppercase tracking-wider text-[#C8A253] font-semibold mt-0.5 block">
                                          Keycard • {selectedPlan.tierCode}
                                        </span>
                                      </div>
                                    </div>

                                    <span className={`rounded-full px-2 py-0.5 sm:px-2.5 text-[9px] sm:text-[10px] font-bold tracking-wide shadow-sm shrink-0 ${selectedPlan.badgeStyle}`}>
                                      {selectedPlan.badge}
                                    </span>
                                  </div>

                                  {/* Middle Row: Always Horizontal on Mobile & Desktop like a Real Card */}
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="min-w-0 space-y-1">
                                      <div className="flex items-center gap-1.5">
                                        <SanctuaryChipSVG className="h-5 w-7 sm:h-6 sm:w-8 shrink-0" />
                                        <Wifi className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#C8A253]/80 rotate-90" />
                                        <span className="text-[8px] sm:text-[9px] font-mono uppercase tracking-wider text-[#E6E1D8]/70 truncate">
                                          NFC Pass
                                        </span>
                                      </div>

                                      <div className="min-w-0">
                                        <h4 className="text-sm sm:text-xl font-serif font-bold text-[#F7F4EF] tracking-tight truncate">
                                          {subFormData.fullName.trim() || 'Your Name on Mat'}
                                        </h4>
                                        <p className="text-[10px] sm:text-xs text-[#F7E7C4] font-semibold truncate">
                                          {selectedPlan.name} • {selectedPlan.classesPerMonth} Sessions/Mo
                                        </p>
                                      </div>
                                    </div>

                                    <div className="shrink-0 text-right bg-black/25 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl border border-white/10">
                                      <span className="text-[8px] sm:text-[9px] uppercase tracking-wider text-[#E6E1D8]/70 block">
                                        Monthly
                                      </span>
                                      <span className="font-serif text-base sm:text-xl font-bold text-[#F7E7C4] block leading-tight">
                                        GH₵ {selectedPlan.price}
                                      </span>
                                      <span className="text-[8px] sm:text-[9px] text-[#96AD8B] font-semibold block">
                                        {selectedPlan.savings}
                                      </span>
                                    </div>
                                  </div>

                                  {/* Compact Single-Row Perks Strip on Mobile (No Scrollbar) */}
                                  <div className="flex items-center gap-1 overflow-hidden py-0.5">
                                    {selectedPlan.cardPerks.slice(0, 2).map((perk, idx) => (
                                      <span
                                        key={idx}
                                        className="inline-flex items-center gap-1 rounded-full bg-white/12 border border-[#C8A253]/40 px-2 py-0.5 text-[8.5px] sm:text-[10px] font-semibold text-[#F7F4EF] whitespace-nowrap shrink-0"
                                      >
                                        <Check className="h-2.5 w-2.5 text-[#C8A253]" />
                                        {perk}
                                      </span>
                                    ))}
                                    {activeRitualShortLabels.slice(0, 1).map((ritual, idx) => (
                                      <span
                                        key={`ritual-${idx}`}
                                        className="inline-flex items-center gap-1 rounded-full bg-[#C8A253]/25 border border-[#F7E7C4]/50 px-2 py-0.5 text-[8.5px] sm:text-[10px] font-semibold text-[#F7E7C4] whitespace-nowrap shrink-0"
                                      >
                                        <Sparkles className="h-2.5 w-2.5 text-[#F7E7C4]" />
                                        {ritual}
                                      </span>
                                    ))}
                                    {(selectedPlan.cardPerks.length + activeRitualShortLabels.length > 3) && (
                                      <span className="rounded-full bg-black/30 border border-white/15 px-1.5 py-0.5 text-[8px] sm:text-[9px] text-[#E6E1D8]/85 whitespace-nowrap shrink-0">
                                        +{selectedPlan.cardPerks.length + activeRitualShortLabels.length - 3} more
                                      </span>
                                    )}
                                  </div>

                                  {/* Bottom Metadata Strip: Preferred Practice & Flip Hint */}
                                  <div className="pt-2 border-t border-white/15 flex items-center justify-between gap-2 text-[9px] sm:text-[10px] text-[#E6E1D8]/85">
                                    <span className="flex items-center gap-1 font-medium truncate">
                                      <Clock className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-[#C8A253] shrink-0" />
                                      <span className="truncate">{subFormData.preferredTime}</span>
                                    </span>
                                    <span className="inline-flex items-center gap-1 rounded-full bg-white/10 group-hover:bg-[#C8A253]/30 border border-[#C8A253]/40 px-2 py-0.5 text-[8.5px] sm:text-[9px] font-bold text-[#F7E7C4] shrink-0 transition-colors">
                                      <RotateCw className="h-2.5 w-2.5" />
                                      Flip
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* ================= BACK FACE OF 3D MEMBER KEYCARD ================= */}
                              <div
                                style={{
                                  backfaceVisibility: 'hidden',
                                  WebkitBackfaceVisibility: 'hidden',
                                  transform: 'rotateY(180deg)'
                                }}
                                className={`col-start-1 row-start-1 relative overflow-hidden rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 text-white shadow-2xl border-2 flex flex-col justify-between ${selectedPlan.borderAccent} bg-gradient-to-br ${selectedPlan.cardGradient}`}
                              >
                                {/* Magnetic Sanctuary Gold Strip */}
                                <div className="relative z-10 -mx-3.5 sm:-mx-5 h-6 sm:h-8 bg-gradient-to-r from-[#0F130E] via-[#2B2518] to-[#0F130E] border-y border-[#C8A253]/45 flex items-center justify-between px-4 sm:px-5">
                                  <span className="font-mono text-[8px] sm:text-[9px] tracking-widest text-[#C8A253] uppercase font-bold">
                                    SANCTUARY-KEYCARD • ACCRA
                                  </span>
                                  <span className="font-mono text-[8px] sm:text-[9px] text-[#F7E7C4]">
                                    {selectedPlan.tierCode}-2026
                                  </span>
                                </div>

                                {/* Horizontal 12-Col Grid on Mobile & Desktop to Keep Height Compact */}
                                <div className="relative z-10 my-2 grid grid-cols-12 gap-2.5 items-center">
                                  <div className="col-span-8 space-y-1">
                                    <span className="text-[9px] sm:text-[10px] uppercase tracking-wider text-[#C8A253] font-bold block truncate">
                                      {selectedPlan.name} Privileges
                                    </span>
                                    <ul className="space-y-0.5 text-[9.5px] sm:text-[11px] text-[#E6E1D8]/95 leading-tight">
                                      {selectedPlan.features.slice(0, 4).map((feat, i) => (
                                        <li key={i} className="flex items-start gap-1">
                                          <Check className="h-3 w-3 text-[#C8A253] shrink-0 mt-0.5" />
                                          <span className="line-clamp-1">{feat}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>

                                  <div className="col-span-4 flex flex-col items-center justify-center bg-black/35 rounded-xl p-2 border border-[#C8A253]/30 text-center">
                                    <LotusEmblem className="h-5 w-5 sm:h-7 sm:w-7 text-[#C8A253] mb-0.5" />
                                    <span className="text-[8.5px] sm:text-[10px] font-bold text-[#F7F4EF] truncate max-w-full block">
                                      {subFormData.fullName.trim() || 'Yogi Pass'}
                                    </span>
                                    <span className="text-[7.5px] sm:text-[9px] text-[#E6E1D8]/70 block">
                                      East Legon
                                    </span>
                                  </div>
                                </div>

                                <div className="relative z-10 pt-2 border-t border-white/15 flex items-center justify-between text-[9px] sm:text-[10px] text-[#E6E1D8]/85">
                                  <span className="truncate">Rituals: {activeRitualShortLabels.join(' • ')}</span>
                                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 border border-[#C8A253]/50 px-2 py-0.5 text-[8.5px] sm:text-[9px] font-bold text-[#F7E7C4] shrink-0">
                                    <RotateCw className="h-2.5 w-2.5" />
                                    Front
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Live Sanctuary Dossier Summary Card (Left Gallery Footer) */}
                        <div className="relative z-10 rounded-2xl bg-white/80 backdrop-blur-md border border-[#E6E1D8] p-4 shadow-[0_12px_30px_-16px_rgba(35,45,33,0.2)] space-y-3">
                          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E6E1D8]/80">
                            <div className="min-w-0">
                              <span className="text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#7A8B71] block">
                                Active Selection
                              </span>
                              <span className="font-serif text-base font-bold text-[#2B2E31] block truncate">
                                {selectedPlan.name}
                              </span>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="font-serif text-xl font-bold text-[#232D21] block leading-none">
                                GH₵ {selectedPlan.price}
                              </span>
                              <span className="text-[9.5px] uppercase tracking-[0.14em] text-[#8A8277]">
                                / month
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-[11px] text-[#5C6260]">
                            <span className="flex items-center gap-1.5">
                              <Sparkles className="h-3.5 w-3.5 text-[#C8A253]" />
                              <span>{selectedPlan.classesPerMonth} sessions • {activeRitualShortLabels.length} free rituals</span>
                            </span>
                            <span className="font-semibold text-[#5A6952]">{selectedPlan.tierCode}</span>
                          </div>

                          <div className="hidden lg:flex items-center justify-center gap-2 pt-1 text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#8A8277]">
                            <span className="h-1 w-1 rounded-full bg-[#C8A253]" />
                            <span>Hover card to tilt • Click to flip 180°</span>
                          </div>
                        </div>
                      </div>

                      {/* ===================================================== */}
                      {/* RIGHT STAGE: SCROLLABLE CUSTOMIZATION ATELIER */}
                      {/* ===================================================== */}
                      <div className="lg:col-span-7 p-5 sm:p-7 lg:overflow-y-auto no-scrollbar space-y-6 bg-[#FDFCFA]">

                      {/* ===================================================== */}
                      {/* STEP 1: CHOOSE YOUR MINDFUL PASS TIER */}
                      {/* ===================================================== */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <label className="flex items-center gap-2.5">
                            <span className="font-serif italic text-base text-[#C8A253]">01</span>
                            <span className="h-px w-5 bg-[#C8A253]/60" aria-hidden="true" />
                            <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#5C6260]">
                              Select Membership Tier
                            </span>
                          </label>
                          <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#7A8B71] bg-[#7A8B71]/10 px-3 py-1 rounded-full border border-[#7A8B71]/20">
                            {selectedPlan.savings}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          {subscriptionPlans.map((plan, idx) => {
                            const isSelected = selectedPlanId === plan.id;
                            const isLastOdd = subscriptionPlans.length % 2 === 1 && idx === subscriptionPlans.length - 1;
                            return (
                              <div
                                key={plan.id}
                                onClick={() => setSelectedPlanId(plan.id)}
                                className={`relative cursor-pointer rounded-2xl sm:rounded-3xl p-5 sm:p-6 transition-all duration-300 border flex flex-col justify-between overflow-hidden ${isLastOdd ? 'sm:col-span-2 min-h-[auto]' : 'min-h-[340px] sm:min-h-[390px]'
                                  } ${isSelected
                                    ? 'bg-white border-[#C8A253] shadow-[0_20px_42px_-14px_rgba(35,45,33,0.24)] ring-2 ring-[#C8A253]/60 -translate-y-1.5'
                                    : 'bg-[#FDFCFA] border-[#E6E1D8] hover:border-[#C8A253]/60 hover:bg-white hover:-translate-y-0.5 shadow-2xs'
                                  }`}
                              >
                                {isSelected && (
                                  <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#C8A253] via-[#E6C981] to-[#C8A253]"
                                  />
                                )}

                                {isLastOdd ? (
                                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 sm:gap-8 items-center w-full">
                                    <div className="sm:col-span-7 flex flex-col justify-between">
                                      <div>
                                        <div className="flex items-center justify-between gap-1.5 mb-2.5">
                                          <span className={`text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] px-3 py-1 rounded-full shadow-2xs ${plan.isPopular
                                            ? 'bg-[#232D21] text-[#F7E7C4] border border-[#C8A253]/60'
                                            : 'bg-[#EEE9E1] text-[#5A6952] border border-[#E6E1D8]'
                                            }`}>
                                            {plan.badge}
                                          </span>
                                          {isSelected && (
                                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#232D21] text-[#C8A253] shadow-xs shrink-0 sm:hidden">
                                              <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                                            </span>
                                          )}
                                        </div>

                                        <div className="flex items-baseline justify-between gap-2">
                                          <h4 className="font-serif font-bold text-lg sm:text-2xl text-[#2B2E31] tracking-[0.01em] leading-snug">
                                            {plan.name}
                                          </h4>
                                          {isSelected && (
                                            <span className="hidden sm:flex h-6 w-6 items-center justify-center rounded-full bg-[#232D21] text-[#C8A253] shadow-xs shrink-0">
                                              <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                                            </span>
                                          )}
                                        </div>
                                        <p className="font-serif italic text-xs sm:text-[13px] text-[#7A8B71] mt-0.5">
                                          {plan.subtitle}
                                        </p>
                                        <p className="text-xs text-[#5C6260] mt-2 leading-relaxed max-w-md">
                                          {plan.description}
                                        </p>

                                        <div className="mt-4 pt-3.5 border-t border-[#E6E1D8]/80 flex items-baseline gap-1.5">
                                          <span className="text-xs sm:text-sm font-semibold text-[#7A746B]">GH₵</span>
                                          <span className="font-serif text-3xl sm:text-4xl font-bold text-[#2B2E31] tracking-tight">
                                            {plan.price}
                                          </span>
                                          <span className="text-xs uppercase tracking-[0.12em] text-[#8A8277] font-medium">/ month</span>
                                        </div>

                                        {plan.savings && (
                                          <span className="inline-block mt-1.5 text-[11px] font-bold text-[#7A8B71] uppercase tracking-wider">
                                            ✦ {plan.savings}
                                          </span>
                                        )}
                                      </div>
                                    </div>

                                    <div className="sm:col-span-5 sm:border-l sm:border-[#E6E1D8]/80 sm:pl-7 pt-4 sm:pt-0 border-t sm:border-t-0 border-[#E6E1D8]/80">
                                      <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#7A8B71] mb-3 flex items-center gap-1.5">
                                        <span className="h-1.5 w-1.5 rounded-full bg-[#C8A253]" />
                                        <span>Included VIP Privileges</span>
                                      </div>
                                      <ul className="space-y-2 text-xs text-[#5C6260]">
                                        {plan.features.slice(0, 4).map((feat, fIdx) => (
                                          <li key={fIdx} className="flex items-start gap-2">
                                            <Check className="h-3.5 w-3.5 text-[#C8A253] shrink-0 mt-0.5" />
                                            <span className="leading-snug">{feat}</span>
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  </div>
                                ) : (
                                  <>
                                    <div>
                                      <div className="flex items-center justify-between gap-1.5 mb-3">
                                        <span className={`text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] px-3 py-1 rounded-full shadow-2xs ${plan.isPopular
                                          ? 'bg-[#232D21] text-[#F7E7C4] border border-[#C8A253]/60'
                                          : 'bg-[#EEE9E1] text-[#5A6952] border border-[#E6E1D8]'
                                          }`}>
                                          {plan.badge}
                                        </span>
                                        {isSelected && (
                                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#232D21] text-[#C8A253] shadow-xs shrink-0">
                                            <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                                          </span>
                                        )}
                                      </div>

                                      <h4 className="font-serif font-bold text-lg sm:text-xl text-[#2B2E31] tracking-[0.01em] leading-snug">
                                        {plan.name}
                                      </h4>
                                      <p className="font-serif italic text-xs sm:text-[13px] text-[#7A8B71] mt-0.5">
                                        {plan.subtitle}
                                      </p>
                                      <p className="text-xs text-[#5C6260] mt-2 leading-relaxed">
                                        {plan.description}
                                      </p>

                                      <div className="mt-4 pt-3.5 border-t border-[#E6E1D8]/80 flex items-baseline gap-1.5">
                                        <span className="text-xs sm:text-sm font-semibold text-[#7A746B]">GH₵</span>
                                        <span className="font-serif text-3xl sm:text-4xl font-bold text-[#2B2E31] tracking-tight">
                                          {plan.price}
                                        </span>
                                        <span className="text-xs uppercase tracking-[0.12em] text-[#8A8277] font-medium">/ month</span>
                                      </div>

                                      {plan.savings && (
                                        <span className="inline-block mt-1.5 text-[11px] font-bold text-[#7A8B71] uppercase tracking-wider">
                                          ✦ {plan.savings}
                                        </span>
                                      )}
                                    </div>

                                    <ul className="mt-4 pt-3.5 border-t border-[#E6E1D8]/80 space-y-2 text-xs text-[#5C6260]">
                                      {plan.features.slice(0, 4).map((feat, fIdx) => (
                                        <li key={fIdx} className="flex items-start gap-2">
                                          <Check className="h-3.5 w-3.5 text-[#C8A253] shrink-0 mt-0.5" />
                                          <span className="leading-snug">{feat}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* ===================================================== */}
                      {/* STEP 2: CUSTOMIZE COMPLIMENTARY SESSION PERKS ON CARD */}
                      {/* ===================================================== */}
                      <div className="rounded-2xl bg-[#EEE9E1]/50 border border-[#E6E1D8] p-4 sm:p-5 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className="font-serif italic text-sm text-[#C8A253]">02</span>
                            <span className="h-px w-4 bg-[#C8A253]/60" aria-hidden="true" />
                            <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#5C6260]">
                              Complimentary Ritual Perks
                            </span>
                          </div>
                          <span className="font-serif italic text-[11px] text-[#7A746B]">
                            Included free • Tap to toggle on keycard
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-0.5">
                          {SANCTUARY_RITUAL_OPTIONS.map((ritual) => {
                            const active = selectedRitualPerks.includes(ritual.id);
                            return (
                              <button
                                key={ritual.id}
                                type="button"
                                onClick={() => toggleRitualPerk(ritual.id)}
                                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer border ${active
                                  ? 'bg-[#232D21] text-[#F7E7C4] border-[#C8A253]/70 shadow-xs'
                                  : 'bg-white text-[#5C6260] border-[#E6E1D8] hover:border-[#C8A253]/60 hover:text-[#2B2E31]'
                                  }`}
                              >
                                <span>{ritual.label}</span>
                                {active && <Check className="h-3 w-3 text-[#C8A253]" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* ===================================================== */}
                      {/* STEP 3: SUBSCRIBER IDENTITY & PRACTICE SCHEDULE */}
                      {/* ===================================================== */}
                      <div className="rounded-2xl border border-[#E6E1D8] bg-white p-4 sm:p-5 space-y-4">
                        <h4 className="flex items-center gap-2.5">
                          <span className="font-serif italic text-sm text-[#C8A253]">03</span>
                          <span className="h-px w-4 bg-[#C8A253]/60" aria-hidden="true" />
                          <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#5C6260]">
                            Personalize Keycard &amp; Schedule
                          </span>
                        </h4>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          <div>
                            <label className="block text-xs font-semibold text-[#2B2E31] mb-1">
                              Your Name on Keycard *
                            </label>
                            <div className="relative">
                              <User className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#7A8B71]" />
                              <input
                                type="text"
                                value={subFormData.fullName}
                                onChange={(e) => setSubFormData({ ...subFormData, fullName: e.target.value })}
                                placeholder="e.g. Ama Mensah"
                                className={`w-full rounded-xl border pl-9 pr-3 py-2 text-xs sm:text-sm outline-none transition-colors ${errors.subFullName ? 'border-[#A44A4A] bg-[#FFF5F5]' : 'border-[#E6E1D8] focus:border-[#7A8B71]'
                                  }`}
                              />
                            </div>
                            {errors.subFullName && (
                              <p className="text-[11px] text-[#A44A4A] mt-1">{errors.subFullName}</p>
                            )}
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-[#2B2E31] mb-1">
                              WhatsApp / Phone Number *
                            </label>
                            <div className="relative">
                              <Phone className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#7A8B71]" />
                              <input
                                type="tel"
                                value={subFormData.phone}
                                onChange={(e) => setSubFormData({ ...subFormData, phone: e.target.value })}
                                placeholder="024 123 4567"
                                className={`w-full rounded-xl border pl-9 pr-3 py-2 text-xs sm:text-sm outline-none transition-colors ${errors.subPhone ? 'border-[#A44A4A] bg-[#FFF5F5]' : 'border-[#E6E1D8] focus:border-[#7A8B71]'
                                  }`}
                              />
                            </div>
                            {errors.subPhone && (
                              <p className="text-[11px] text-[#A44A4A] mt-1">{errors.subPhone}</p>
                            )}
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-[#2B2E31] mb-1">
                              Email Address (For Pass & Session Reminders) *
                            </label>
                            <div className="relative">
                              <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#7A8B71]" />
                              <input
                                type="email"
                                value={subFormData.email}
                                onChange={(e) => setSubFormData({ ...subFormData, email: e.target.value })}
                                placeholder="ama@example.com"
                                className={`w-full rounded-xl border pl-9 pr-3 py-2 text-xs sm:text-sm outline-none transition-colors ${errors.subEmail ? 'border-[#A44A4A] bg-[#FFF5F5]' : 'border-[#E6E1D8] focus:border-[#7A8B71]'
                                  }`}
                              />
                            </div>
                            {errors.subEmail && (
                              <p className="text-[11px] text-[#A44A4A] mt-1">{errors.subEmail}</p>
                            )}
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-[#2B2E31] mb-1">
                              Desired Activation Date
                            </label>
                            <input
                              type="date"
                              value={subFormData.startDate}
                              onChange={(e) => setSubFormData({ ...subFormData, startDate: e.target.value })}
                              className="w-full rounded-xl border border-[#E6E1D8] px-3 py-2 text-xs sm:text-sm outline-none focus:border-[#7A8B71]"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-xs font-semibold text-[#2B2E31] mb-1">
                              Preferred Weekly Practice Session (Shown on Keycard)
                            </label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {PRACTICE_SCHEDULES.map((slot) => (
                                <button
                                  key={slot}
                                  type="button"
                                  onClick={() => setSubFormData({ ...subFormData, preferredTime: slot })}
                                  className={`text-left px-3 py-2 rounded-xl border text-xs font-medium transition-all cursor-pointer flex items-center justify-between ${subFormData.preferredTime === slot
                                    ? 'bg-[#FAF8F5] border-[#7A8B71] text-[#232D21] font-bold ring-1 ring-[#7A8B71]'
                                    : 'border-[#E6E1D8] text-[#5C6260] hover:border-[#7A8B71]/50'
                                    }`}
                                >
                                  <span className="truncate">{slot}</span>
                                  {subFormData.preferredTime === slot && (
                                    <Check className="h-3.5 w-3.5 text-[#7A8B71] shrink-0" />
                                  )}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* PAYMENT METHOD SELECTOR */}
                      <div className="rounded-2xl border border-[#E6E1D8] bg-white p-4 sm:p-5 space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="flex items-center gap-2.5">
                            <span className="font-serif italic text-sm text-[#C8A253]">04</span>
                            <span className="h-px w-4 bg-[#C8A253]/60" aria-hidden="true" />
                            <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#5C6260]">
                              Payment Authorization
                            </span>
                          </h4>
                          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A8B71]">
                            <PaystackIcon className="h-3 w-3" />
                            <span>Paystack Encrypted</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => setSubFormData({ ...subFormData, paymentChannel: 'momo' })}
                            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${subFormData.paymentChannel === 'momo'
                              ? 'bg-[#FAF8F5] border-[#7A8B71] ring-1 ring-[#7A8B71]'
                              : 'border-[#E6E1D8] hover:border-[#7A8B71]/40'
                              }`}
                          >
                            <span className="text-xs font-bold block text-[#2B2E31]">Mobile Money</span>
                            <span className="text-[10px] text-[#5C6260]">MTN, Telecel, AT Money</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setSubFormData({ ...subFormData, paymentChannel: 'card' })}
                            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${subFormData.paymentChannel === 'card'
                              ? 'bg-[#FAF8F5] border-[#7A8B71] ring-1 ring-[#7A8B71]'
                              : 'border-[#E6E1D8] hover:border-[#7A8B71]/40'
                              }`}
                          >
                            <span className="text-xs font-bold block text-[#2B2E31]">Debit / Credit Card</span>
                            <span className="text-[10px] text-[#5C6260]">Visa, Mastercard</span>
                          </button>
                        </div>

                        {/* MOBILE MONEY NETWORK LOGOS */}
                        {subFormData.paymentChannel === 'momo' && (
                          <div className="space-y-3 pt-2 border-t border-[#E6E1D8]">
                            <label className="block text-xs font-semibold text-[#2B2E31]">
                              Select Network:
                            </label>
                            <div className="grid grid-cols-3 gap-2">
                              {[
                                { id: 'MTN', name: 'MTN MoMo' },
                                { id: 'Telecel', name: 'Telecel Cash' },
                                { id: 'AirtelTigo', name: 'AT Money' }
                              ].map((net) => (
                                <button
                                  key={net.id}
                                  type="button"
                                  onClick={() => setSubFormData({ ...subFormData, momoNetwork: net.id })}
                                  className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all cursor-pointer ${subFormData.momoNetwork === net.id
                                    ? 'bg-[#FAF8F5] border-[#7A8B71] shadow-xs ring-1 ring-[#7A8B71]'
                                    : 'border-[#E6E1D8] hover:border-[#7A8B71]/40 bg-white'
                                    }`}
                                >
                                  <div className="h-7 flex items-center justify-center mb-1">
                                    <MobileMoneyLogo network={net.id} variant="image" size="sm" />
                                  </div>
                                  <span className="text-[11px] font-semibold text-[#2B2E31]">{net.name}</span>
                                </button>
                              ))}
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-[#2B2E31] mb-1">
                                {subFormData.momoNetwork} Phone for Prompt *
                              </label>
                              <input
                                type="tel"
                                value={subFormData.momoNumber}
                                onChange={(e) => setSubFormData({ ...subFormData, momoNumber: e.target.value })}
                                placeholder={subFormData.phone || '024 XXX XXXX'}
                                className={`w-full rounded-xl border px-3 py-2 text-xs sm:text-sm outline-none transition-colors ${errors.subMomoNumber ? 'border-[#A44A4A] bg-[#FFF5F5]' : 'border-[#E6E1D8] focus:border-[#7A8B71]'
                                  }`}
                              />
                              {errors.subMomoNumber && (
                                <p className="text-[11px] text-[#A44A4A] mt-1">{errors.subMomoNumber}</p>
                              )}
                              <p className="text-[10px] text-[#5C6260] mt-1">
                                A Paystack mobile money prompt will be pushed directly to this phone to authorize GH₵ {selectedPlan.price}.
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* MANDATORY TERMS & CONDITIONS BEFORE PAYMENT */}
                      <div className={`rounded-2xl border p-4 sm:p-5 transition-all ${errors.subAgreedToTerms
                        ? 'border-[#A44A4A] bg-[#FFF8F8] ring-2 ring-[#A44A4A]/25'
                        : 'border-[#E6E1D8] bg-[#FAF8F5]'
                        }`}>
                        <div className="flex items-center justify-between pb-2.5 border-b border-[#E6E1D8]">
                          <div className="flex items-center gap-2">
                            <LotusEmblem className="h-4 w-4 text-[#7A8B71]" />
                            <h5 className="font-serif text-xs font-bold tracking-wide uppercase text-[#2B2E31]">
                              Terms &amp; Conditions
                            </h5>
                          </div>
                          <span className="text-[10px] uppercase font-bold tracking-wider text-[#7A8B71] bg-[#7A8B71]/10 px-2.5 py-0.5 rounded-full">
                            Required to proceed
                          </span>
                        </div>

                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#2B2E31]">
                          <div className="flex items-start gap-2 bg-white/80 rounded-xl p-2.5 border border-[#E6E1D8]/60">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E5ECE2] text-[#5A6952] text-[10px] font-bold mt-0.5">
                              1
                            </span>
                            <div>
                              <p className="font-semibold text-[#2B2E31] text-[11px] leading-tight">Valid for 3 months from activation</p>
                              <p className="text-[10px] text-[#7A746B] leading-tight mt-0.5">Expires 90 days from activation date.</p>
                            </div>
                          </div>

                          <div className="flex items-start gap-2 bg-white/80 rounded-xl p-2.5 border border-[#E6E1D8]/60">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E5ECE2] text-[#5A6952] text-[10px] font-bold mt-0.5">
                              2
                            </span>
                            <div>
                              <p className="font-semibold text-[#2B2E31] text-[11px] leading-tight">Non-transferable</p>
                              <p className="text-[10px] text-[#7A746B] leading-tight mt-0.5">Tied strictly to the registered subscriber.</p>
                            </div>
                          </div>

                          <div className="flex items-start gap-2 bg-white/80 rounded-xl p-2.5 border border-[#E6E1D8]/60">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E5ECE2] text-[#5A6952] text-[10px] font-bold mt-0.5">
                              3
                            </span>
                            <div>
                              <p className="font-semibold text-[#2B2E31] text-[11px] leading-tight">Book in advance</p>
                              <p className="text-[10px] text-[#7A746B] leading-tight mt-0.5">Advance slot reservation required before arrival.</p>
                            </div>
                          </div>

                          <div className="flex items-start gap-2 bg-white/80 rounded-xl p-2.5 border border-[#E6E1D8]/60">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E5ECE2] text-[#5A6952] text-[10px] font-bold mt-0.5">
                              4
                            </span>
                            <div>
                              <p className="font-semibold text-[#2B2E31] text-[11px] leading-tight">No cash redemption</p>
                              <p className="text-[10px] text-[#7A746B] leading-tight mt-0.5">Not refundable or redeemable for cash.</p>
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 pt-2.5 border-t border-[#E6E1D8]">
                          <label className="flex items-start gap-2.5 cursor-pointer group">
                            <input
                              type="checkbox"
                              checked={subFormData.agreedToTerms || false}
                              onChange={(e) => {
                                setSubFormData((prev) => ({ ...prev, agreedToTerms: e.target.checked }));
                                if (errors.subAgreedToTerms) {
                                  setErrors((prev) => ({ ...prev, subAgreedToTerms: undefined }));
                                }
                              }}
                              className="mt-0.5 h-4 w-4 rounded border-[#D5CEC2] text-[#7A8B71] focus:ring-[#7A8B71] cursor-pointer"
                            />
                            <span className="text-xs font-semibold text-[#2B2E31] leading-snug group-hover:text-[#5A6952] transition-colors">
                              I agree to the Terms &amp; Conditions (Valid for 3 months, non-transferable, advance booking required, no cash redemption) and authorize payment. *
                            </span>
                          </label>

                          {errors.subAgreedToTerms && (
                            <p className="mt-2 text-[11px] font-semibold text-[#A44A4A] flex items-center gap-1.5 bg-[#FFF0F0] px-3 py-1.5 rounded-lg border border-[#A44A4A]/20">
                              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                              {errors.subAgreedToTerms}
                            </p>
                          )}
                        </div>
                      </div>
                      </div>
                    </div>
                  )}

                  {/* ========================================================= */}
                  {/* TAB 2: MINDFUL GIFT CARD GENERATOR (4 PALETTES & AFFIRMATIONS) */}
                  {/* ========================================================= */}
                  {activeTab === 'gift' && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 lg:flex-1 lg:min-h-0 lg:overflow-hidden">

                      {/* ===================================================== */}
                      {/* LEFT STAGE: STICKY 3D MINDFUL GIFT CERTIFICATE GALLERY */}
                      {/* ===================================================== */}
                      <div className="lg:col-span-5 relative bg-gradient-to-br from-[#F4F0E9] via-[#EDE7DC] to-[#E6DFD2] border-b lg:border-b-0 lg:border-r border-[#E6E1D8] px-5 py-6 sm:px-7 lg:py-7 flex flex-col justify-between gap-5 overflow-hidden">
                        {/* Subtle celestial orbital halo behind the 3D gift card */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-80 w-80 lg:h-96 lg:w-96 opacity-55"
                        >
                          <svg viewBox="0 0 280 280" className="hero-orbit-slow h-full w-full">
                            <circle cx="140" cy="140" r="132" fill="none" stroke="#2B2E31" strokeOpacity="0.08" strokeWidth="1" strokeDasharray="60 14 20 14" />
                            <circle cx="140" cy="140" r="132" fill="none" stroke="#C8A253" strokeOpacity="0.4" strokeWidth="1.2" strokeDasharray="32 320" strokeLinecap="round" />
                            <circle cx="140" cy="8" r="2.5" fill="#C8A253" fillOpacity="0.85" />
                          </svg>
                        </div>

                        {/* Top Atelier Label + Flip Control */}
                        <div className="relative z-10 flex items-center justify-between gap-2">
                          <label className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#5C6260] flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#C8A253]" />
                            <span>Live 3D Gift Card Preview</span>
                          </label>

                          <button
                            type="button"
                            onClick={() => setIsGiftCardFlipped((prev) => !prev)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-white/95 hover:bg-[#232D21] text-[#2B2E31] hover:text-[#F7E7C4] border border-[#E6E1D8] hover:border-[#C8A253]/60 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] shadow-2xs transition-all cursor-pointer"
                          >
                            <RotateCw className={`h-2.5 w-2.5 sm:h-3 sm:w-3 text-[#C8A253] transition-transform duration-500 ${isGiftCardFlipped ? 'rotate-180' : ''}`} />
                            <span>{isGiftCardFlipped ? 'Front' : 'Flip 180°'}</span>
                          </button>
                        </div>

                        <div className="relative z-10 max-w-[380px] sm:max-w-[440px] lg:max-w-full mx-auto w-full my-auto">

                            {/* 3D GIFT CARD STAGE WITH COMPACT PHYSICAL CARD PROPORTIONS */}
                            <div style={{ perspective: '1300px' }} className="w-full select-none">
                              <div
                                ref={giftCertificateRef}
                                onClick={() => setIsGiftCardFlipped((prev) => !prev)}
                                onMouseMove={(e) => handleCardMouseMove(e, setGiftCardTilt)}
                                onMouseLeave={() => handleCardMouseLeave(setGiftCardTilt)}
                                style={{
                                  transformStyle: 'preserve-3d',
                                  transform: `rotateX(${giftCardTilt.rotateX}deg) rotateY(${(isGiftCardFlipped ? 180 : 0) + (isGiftCardFlipped ? -giftCardTilt.rotateY : giftCardTilt.rotateY)}deg)`,
                                  transition: 'transform 0.65s cubic-bezier(0.34, 1.56, 0.64, 1)'
                                }}
                                className="relative grid grid-cols-1 cursor-pointer group"
                                title="Tap anywhere on gift card to flip 180°"
                              >
                                {/* ================= FRONT FACE OF 3D GIFT CERTIFICATE ================= */}
                                <div
                                  style={{
                                    backfaceVisibility: 'hidden',
                                    WebkitBackfaceVisibility: 'hidden',
                                    transform: 'rotateY(0deg)'
                                  }}
                                  className={`col-start-1 row-start-1 relative overflow-hidden rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 text-white shadow-2xl border-2 flex flex-col justify-between transition-colors duration-300 ${activePalette.cardGradient} ${activePalette.borderClass}`}
                                >
                                  {/* Dynamic 3D Metallic Foil Glare Overlay */}
                                  <div
                                    className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
                                    style={{
                                      opacity: giftCardTilt.isHovering ? 0.28 : 0.1,
                                      background: `radial-gradient(circle at ${giftCardTilt.glareX}% ${giftCardTilt.glareY}%, rgba(255, 244, 214, 0.65), transparent 60%)`
                                    }}
                                  />

                                  {/* Sacred Geometry & Pose Watermarks */}
                                  <div className="pointer-events-none absolute -right-8 -bottom-8 opacity-25">
                                    <MandalaWatermark className="h-32 sm:h-44 w-32 sm:w-44 text-[#C8A253]" />
                                  </div>
                                  <div className="pointer-events-none absolute right-4 top-8 opacity-12">
                                    <img
                                      src={loriePoseImg}
                                      alt=""
                                      aria-hidden="true"
                                      className="h-28 sm:h-36 w-auto object-contain filter brightness-150"
                                    />
                                  </div>

                                  {/* Certificate Header */}
                                  <div className="relative z-10 flex items-center justify-between gap-2 pb-2 border-b border-white/15">
                                    <div className="flex items-center gap-1.5 min-w-0">
                                      <LotusEmblem className="h-4 w-4 sm:h-5 sm:w-5 text-[#C8A253] shrink-0" />
                                      <div className="min-w-0">
                                        <span className="font-serif tracking-widest uppercase font-bold text-[10px] sm:text-xs text-[#F7F4EF] block leading-none truncate">
                                          Stretch with Lorie
                                        </span>
                                        <span className="text-[8px] sm:text-[9px] uppercase tracking-wider text-[#E6E1D8]/75 block mt-0.5 truncate">
                                          {activePalette.name}
                                        </span>
                                      </div>
                                    </div>
                                    <span className={`rounded-full px-2 py-0.5 text-[8.5px] sm:text-[10px] font-bold border shrink-0 ${activePalette.pillBg}`}>
                                      GIFT VOUCHER
                                    </span>
                                  </div>

                                  {/* Certificate Recipient & Live Personal Affirmation */}
                                  <div className="relative z-10 my-2.5 space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                      <div className="min-w-0">
                                        <span className="text-[8.5px] sm:text-[10px] uppercase tracking-wider text-[#E6E1D8]/75 block font-medium">
                                          For
                                        </span>
                                        <h4 className="text-base sm:text-xl font-serif font-bold text-[#F7F4EF] tracking-tight truncate">
                                          {giftFormData.recipientName.trim() || 'A Cherished Friend'}
                                        </h4>
                                      </div>

                                      <div className="text-right shrink-0">
                                        <span className="text-[8.5px] sm:text-[10px] uppercase tracking-wider text-[#E6E1D8]/75 block font-medium">
                                          Gift Value
                                        </span>
                                        <span className={`text-lg sm:text-2xl font-serif font-bold leading-none block ${activePalette.accentText}`}>
                                          GH₵ {finalGiftAmount || 200}
                                        </span>
                                        <span className="text-[8.5px] sm:text-[10.5px] font-semibold tracking-wide text-[#F7E7C4] block mt-0.5">
                                          {currentVoucherTierName}
                                        </span>
                                      </div>
                                    </div>

                                    <div
                                      ref={giftQuoteBoxRef}
                                      className="text-[10px] sm:text-xs italic text-[#F7F4EF]/95 leading-snug bg-black/22 px-2.5 py-2 rounded-xl border border-white/12 shadow-inner line-clamp-2"
                                    >
                                      &ldquo;{giftFormData.personalNote || 'Wishing you radiant wellness, presence, and calm.'}&rdquo;
                                    </div>
                                  </div>

                                  {/* Certificate Footer: Experience Equivalent, Sender & Flip Hint */}
                                  <div className="relative z-10 pt-2 border-t border-white/15 flex items-center justify-between gap-2 text-[9px] sm:text-[10px]">
                                    <span className="text-[#E6E1D8]/85 truncate">
                                      From: <strong className="text-white">{giftFormData.senderName.trim() || 'Your Name'}</strong>
                                    </span>
                                    <span className="inline-flex items-center gap-1 rounded-full bg-white/10 group-hover:bg-[#C8A253]/30 border border-[#C8A253]/40 px-2 py-0.5 text-[8.5px] sm:text-[9px] font-bold text-[#F7E7C4] shrink-0 transition-colors">
                                      <RotateCw className="h-2.5 w-2.5" />
                                      Flip
                                    </span>
                                  </div>
                                </div>

                                {/* ================= BACK FACE OF 3D GIFT CERTIFICATE ================= */}
                                <div
                                  style={{
                                    backfaceVisibility: 'hidden',
                                    WebkitBackfaceVisibility: 'hidden',
                                    transform: 'rotateY(180deg)'
                                  }}
                                  className={`col-start-1 row-start-1 relative overflow-hidden rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 text-white shadow-2xl border-2 flex flex-col justify-between transition-colors duration-300 ${activePalette.cardGradient} ${activePalette.borderClass}`}
                                >
                                  {/* Artisanal Gold Ribbon Strip */}
                                  <div className="relative z-10 -mx-3.5 sm:-mx-5 h-6 sm:h-8 bg-black/45 border-y border-[#C8A253]/45 flex items-center justify-between px-4 sm:px-5">
                                    <span className="font-mono text-[8px] sm:text-[9px] tracking-widest text-[#F7E7C4] uppercase font-bold truncate">
                                      GIFT PASS • {activePalette.name.toUpperCase()}
                                    </span>
                                    <span className="font-mono text-[8px] sm:text-[9px] text-[#E6E1D8]/80 shrink-0">
                                      3 MO VALID
                                    </span>
                                  </div>

                                  <div className="relative z-10 my-2 grid grid-cols-12 gap-2.5 items-center">
                                    <div className="col-span-8 space-y-1">
                                      <span className="text-[9px] sm:text-[10px] uppercase tracking-wider text-[#F7E7C4] font-bold block truncate">
                                        {currentVoucherTierName} • Unlocks GH₵ {finalGiftAmount || 200}
                                      </span>
                                      <ul className="space-y-0.5 text-[9.5px] sm:text-[11px] text-[#E6E1D8]/95 leading-tight">
                                        <li className="flex items-start gap-1">
                                          <Check className="h-3 w-3 text-[#C8A253] shrink-0 mt-0.5" />
                                          <span className="line-clamp-1 font-semibold">{getGiftExperienceEquivalent(finalGiftAmount || 200)}</span>
                                        </li>
                                        <li className="flex items-start gap-1">
                                          <Check className="h-3 w-3 text-[#C8A253] shrink-0 mt-0.5" />
                                          <span className="line-clamp-1">Book any group flow or private 1-on-1 stretch</span>
                                        </li>
                                        <li className="flex items-start gap-1">
                                          <Check className="h-3 w-3 text-[#C8A253] shrink-0 mt-0.5" />
                                          <span className="line-clamp-1">Free Manduka mat, props & herbal tea ritual</span>
                                        </li>
                                      </ul>
                                    </div>

                                    <div className="col-span-4 flex flex-col items-center justify-center bg-black/30 rounded-xl p-2 border border-white/15 text-center">
                                      <LotusEmblem className="h-5 w-5 sm:h-7 sm:w-7 text-[#C8A253] mb-0.5" />
                                      <span className="text-[8.5px] sm:text-[10px] font-bold text-[#F7F4EF] truncate max-w-full block">
                                        {giftFormData.recipientName.trim() || 'Cherished'}
                                      </span>
                                      <span className="text-[7.5px] sm:text-[9px] text-[#E6E1D8]/75 block">
                                        East Legon
                                      </span>
                                    </div>
                                  </div>

                                  <div className="relative z-10 pt-2 border-t border-white/15 flex items-center justify-between text-[9px] sm:text-[10px] text-[#E6E1D8]/85">
                                    <span className="truncate">📍 Suite 4B, East Legon, Accra</span>
                                    <span className="inline-flex items-center gap-1 rounded-full bg-white/15 border border-[#C8A253]/50 px-2 py-0.5 text-[8.5px] sm:text-[9px] font-bold text-[#F7E7C4] shrink-0">
                                      <RotateCw className="h-2.5 w-2.5" />
                                      Front
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>

                        {/* Live Gift Voucher Dossier Summary Card (Left Gallery Footer) */}
                        <div className="relative z-10 rounded-2xl bg-white/80 backdrop-blur-md border border-[#E6E1D8] p-4 shadow-[0_12px_30px_-16px_rgba(35,45,33,0.2)] space-y-3">
                          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E6E1D8]/80">
                            <div className="min-w-0">
                              <span className="text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#7A8B71] block">
                                Bespoke Voucher
                              </span>
                              <span className="font-serif text-base font-bold text-[#2B2E31] block truncate">
                                {currentVoucherTierName}
                              </span>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="font-serif text-xl font-bold text-[#232D21] block leading-none">
                                GH₵ {finalGiftAmount || 200}
                              </span>
                              <span className="text-[9.5px] uppercase tracking-[0.14em] text-[#8A8277]">
                                {activePalette.name}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-[11px] text-[#5C6260]">
                            <span className="flex items-center gap-1.5 truncate">
                              <span className={`h-2.5 w-2.5 rounded-full shrink-0 border border-white shadow-xs ${activePalette.swatchBg}`} />
                              <span className="truncate">
                                For: <strong className="text-[#2B2E31]">{giftFormData.recipientName.trim() || 'Cherished Guest'}</strong>
                              </span>
                            </span>
                            <span className="font-semibold text-[#5A6952] shrink-0">3-Mo Valid</span>
                          </div>

                          <div className="hidden lg:flex items-center justify-center gap-2 pt-1 text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#8A8277]">
                            <span className="h-1 w-1 rounded-full bg-[#C8A253]" />
                            <span>Hover card to tilt • Click to flip 180°</span>
                          </div>
                        </div>
                      </div>

                      {/* ===================================================== */}
                      {/* RIGHT STAGE: SCROLLABLE GIFT CUSTOMIZATION ATELIER */}
                      {/* ===================================================== */}
                      <div className="lg:col-span-7 p-5 sm:p-7 lg:overflow-y-auto no-scrollbar space-y-6 bg-[#FDFCFA]">

                        {/* ===================================================== */}
                        {/* 4 WELLNESS PALETTES SELECTOR (NAMED SWATCH CARDS) */}
                        {/* ===================================================== */}
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <label className="flex items-center gap-2.5">
                              <span className="font-serif italic text-sm text-[#C8A253]">01</span>
                              <span className="h-px w-4 bg-[#C8A253]/60" aria-hidden="true" />
                              <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#5C6260]">
                                Choose Sanctuary Palette
                              </span>
                            </label>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-2">
                            {WELLNESS_PALETTES.map((palette) => {
                              const isSelected = giftTheme === palette.id;
                              return (
                                <button
                                  key={palette.id}
                                  type="button"
                                  onClick={() => setGiftTheme(palette.id)}
                                  className={`flex items-center gap-2.5 p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${isSelected
                                    ? 'bg-white border-[#C8A253] shadow-[0_10px_24px_-12px_rgba(35,45,33,0.18)] ring-1 ring-[#C8A253]/40 -translate-y-0.5'
                                    : 'bg-[#FDFCFA] border-[#E6E1D8] hover:bg-white hover:border-[#C8A253]/50'
                                    }`}
                                >
                                  <span
                                    className={`h-7 w-7 rounded-full shrink-0 border-2 border-white shadow-sm ${palette.swatchBg}`}
                                  />
                                  <div className="min-w-0">
                                    <span className="font-serif text-xs font-medium text-[#2B2E31] block leading-tight truncate">
                                      {palette.name}
                                    </span>
                                    <span className="text-[9px] text-[#7A746B] block truncate mt-0.5">
                                      {palette.tagline}
                                    </span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                      {/* ===================================================== */}
                      {/* STEP 2: CHOOSE GIFT VALUE OR CUSTOM AMOUNT VOUCHER */}
                      {/* ===================================================== */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <label className="flex items-center gap-2.5">
                            <span className="font-serif italic text-sm text-[#C8A253]">02</span>
                            <span className="h-px w-4 bg-[#C8A253]/60" aria-hidden="true" />
                            <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#5C6260]">
                              Select Voucher Value
                            </span>
                          </label>
                          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7A8B71]">
                            GH₵ {finalGiftAmount || 200} Selected
                          </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                          {giftPresets.map((preset) => {
                            const isSelected = !isCustomAmount && giftAmount === preset.amount;
                            return (
                              <button
                                key={preset.amount}
                                type="button"
                                onClick={() => {
                                  setGiftAmount(preset.amount);
                                  setIsCustomAmount(false);
                                }}
                                className={`relative overflow-hidden p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${isSelected
                                  ? 'bg-white border-[#C8A253] shadow-[0_12px_28px_-14px_rgba(35,45,33,0.18)] ring-1 ring-[#C8A253]/35 -translate-y-0.5'
                                  : 'bg-[#FDFCFA] border-[#E6E1D8] hover:border-[#C8A253]/55 hover:bg-white'
                                  }`}
                              >
                                {isSelected && (
                                  <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-[#C8A253] to-transparent"
                                  />
                                )}
                                <div className="flex items-center justify-between">
                                  <span className="font-serif text-base font-normal text-[#2B2E31]">
                                    GH₵ {preset.amount}
                                  </span>
                                  <span className="text-xs">{preset.icon}</span>
                                </div>
                                <span className="text-xs font-semibold text-[#5A6952] block mt-0.5">
                                  {preset.label}
                                </span>
                                <span className="text-[10px] text-[#7A746B] block mt-0.5">
                                  {preset.desc}
                                </span>
                              </button>
                            );
                          })}

                          {/* CUSTOM AMOUNT BUTTON */}
                          <button
                            type="button"
                            onClick={() => setIsCustomAmount(true)}
                            className={`relative overflow-hidden p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${isCustomAmount
                              ? 'bg-white border-[#C8A253] shadow-[0_12px_28px_-14px_rgba(35,45,33,0.18)] ring-1 ring-[#C8A253]/35 -translate-y-0.5'
                              : 'bg-[#FDFCFA] border-[#E6E1D8] hover:border-[#C8A253]/55 hover:bg-white'
                              }`}
                          >
                            {isCustomAmount && (
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-[#C8A253] to-transparent"
                              />
                            )}
                            <div className="flex items-center justify-between">
                              <span className="font-serif text-base font-normal text-[#2B2E31] block">
                                Custom
                              </span>
                              <span className="text-xs">💎</span>
                            </div>
                            <span className="text-xs font-semibold text-[#5A6952] block mt-0.5">
                              Enter Any Amount
                            </span>
                            <span className="text-[10px] text-[#7A746B] block mt-0.5">
                              Flexible Credit (Min GH₵ {minCustomGiftAmount})
                            </span>
                          </button>
                        </div>

                        {isCustomAmount && (
                          <div className="mt-2 rounded-2xl bg-white border border-[#E6E1D8] p-3.5 space-y-2.5 animate-in fade-in duration-150">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold text-[#2B2E31]">
                                Custom Voucher Amount (GH₵)
                              </span>
                              <span className="text-[10px] font-medium text-[#7A8B71]">
                                {getGiftExperienceEquivalent(finalGiftAmount)}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="rounded-xl bg-[#FAF8F5] border border-[#E6E1D8] px-3 py-2 text-xs font-bold text-[#2B2E31]">
                                GH₵
                              </span>
                              <input
                                type="number"
                                min={minCustomGiftAmount}
                                step="50"
                                placeholder={`Enter custom amount (min ${minCustomGiftAmount})`}
                                value={customAmountValue}
                                onChange={(e) => setCustomAmountValue(e.target.value)}
                                className="flex-1 rounded-xl border border-[#E6E1D8] px-3 py-2 text-xs sm:text-sm font-semibold outline-none focus:border-[#A44A4A]"
                              />
                            </div>

                            {/* Quick-Pick Custom Amount Pills */}
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[10px] text-[#5C6260] mr-1">Quick amounts:</span>
                              {customAmountPicks.map((amt) => (
                                <button
                                  key={amt}
                                  type="button"
                                  onClick={() => setCustomAmountValue(String(amt))}
                                  className={`rounded-lg px-2.5 py-1 text-[10px] font-bold border transition-all cursor-pointer ${Number(customAmountValue) === amt
                                    ? 'bg-[#A44A4A] text-white border-[#A44A4A]'
                                    : 'bg-[#FAF8F5] text-[#5C6260] border-[#E6E1D8] hover:border-[#A44A4A]'
                                    }`}
                                >
                                  GH₵ {amt}
                                </button>
                              ))}
                            </div>

                            {errors.giftAmount && (
                              <p className="text-[11px] text-[#A44A4A] mt-1">{errors.giftAmount}</p>
                            )}
                          </div>
                        )}
                      </div>

                      {/* ===================================================== */}
                      {/* STEP 3: RECIPIENT & 1-CLICK MINDFUL AFFIRMATION BUTTONS */}
                      {/* ===================================================== */}
                      <div className="rounded-2xl border border-[#E6E1D8] bg-white p-4 sm:p-5 space-y-4">
                        <h4 className="flex items-center gap-2.5">
                          <span className="font-serif italic text-sm text-[#C8A253]">03</span>
                          <span className="h-px w-4 bg-[#C8A253]/60" aria-hidden="true" />
                          <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#5C6260]">
                            Recipient &amp; Mindful Affirmations
                          </span>
                        </h4>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          <div>
                            <label className="block text-xs font-semibold text-[#2B2E31] mb-1">
                              Recipient Full Name *
                            </label>
                            <input
                              type="text"
                              value={giftFormData.recipientName}
                              onChange={(e) => setGiftFormData({ ...giftFormData, recipientName: e.target.value })}
                              placeholder="e.g. Efua Darko"
                              className={`w-full rounded-xl border px-3 py-2 text-xs sm:text-sm outline-none transition-colors ${errors.recipientName ? 'border-[#A44A4A] bg-[#FFF5F5]' : 'border-[#E6E1D8] focus:border-[#7A8B71]'
                                }`}
                            />
                            {errors.recipientName && (
                              <p className="text-[11px] text-[#A44A4A] mt-1">{errors.recipientName}</p>
                            )}
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-[#2B2E31] mb-1">
                              Recipient WhatsApp / Phone
                            </label>
                            <input
                              type="tel"
                              value={giftFormData.recipientPhone}
                              onChange={(e) => setGiftFormData({ ...giftFormData, recipientPhone: e.target.value })}
                              placeholder="024 XXX XXXX"
                              className="w-full rounded-xl border border-[#E6E1D8] px-3 py-2 text-xs sm:text-sm outline-none focus:border-[#7A8B71]"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-xs font-semibold text-[#2B2E31] mb-1">
                              Recipient Email <span className="font-normal text-[#7A746B]">(Optional — email gift voucher PDF directly to them)</span>
                            </label>
                            <div className="relative">
                              <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8A8277]" />
                              <input
                                type="email"
                                value={giftFormData.recipientEmail}
                                onChange={(e) => setGiftFormData({ ...giftFormData, recipientEmail: e.target.value })}
                                placeholder="friend@example.com"
                                className={`w-full rounded-xl border pl-9 pr-3 py-2 text-xs sm:text-sm outline-none transition-colors ${errors.recipientEmail ? 'border-[#A44A4A] bg-[#FFF5F5]' : 'border-[#E6E1D8] focus:border-[#7A8B71]'
                                  }`}
                              />
                            </div>
                            {errors.recipientEmail && (
                              <p className="text-[11px] text-[#A44A4A] mt-1">{errors.recipientEmail}</p>
                            )}
                          </div>

                          {/* 1-CLICK MINDFUL AFFIRMATION BUTTONS */}
                          <div className="sm:col-span-2 space-y-2.5 pt-1">
                            <div className="flex items-center justify-between">
                              <label className="block text-xs font-semibold text-[#2B2E31]">
                                1-Click Mindful Affirmation Buttons (Personalize Gift Message)
                              </label>
                              <span className="text-[10px] font-medium text-[#7A8B71]">
                                Tap to apply to card
                              </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {MINDFUL_AFFIRMATIONS.map((aff) => {
                                const isSelected = selectedAffirmationId === aff.id && giftFormData.personalNote === aff.message;
                                return (
                                  <button
                                    key={aff.id}
                                    type="button"
                                    onClick={() => handleSelectAffirmation(aff)}
                                    className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition-all cursor-pointer border ${isSelected
                                      ? 'bg-[#232D21] text-[#F7E7C4] border-[#C8A253] shadow-sm'
                                      : 'bg-[#FAF8F5] text-[#2B2E31] border-[#E6E1D8] hover:border-[#7A8B71] hover:bg-white'
                                      }`}
                                  >
                                    <span className="flex items-center gap-1.5 truncate">
                                      <span>{aff.icon}</span>
                                      <span className="truncate">&ldquo;{aff.label}&rdquo;</span>
                                    </span>
                                    {isSelected && <Check className="h-3.5 w-3.5 text-[#C8A253] shrink-0" />}
                                  </button>
                                );
                              })}
                            </div>

                            <textarea
                              rows={2}
                              value={giftFormData.personalNote}
                              onChange={(e) => setGiftFormData({ ...giftFormData, personalNote: e.target.value })}
                              placeholder="Write or customize your mindful blessing for them..."
                              className="w-full rounded-xl border border-[#E6E1D8] px-3 py-2 text-xs sm:text-sm outline-none focus:border-[#7A8B71]"
                            />
                          </div>
                        </div>

                        <div className="pt-3 border-t border-[#E6E1D8] grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          <div>
                            <label className="block text-xs font-semibold text-[#2B2E31] mb-1">
                              Your Name (Sender) *
                            </label>
                            <input
                              type="text"
                              value={giftFormData.senderName}
                              onChange={(e) => setGiftFormData({ ...giftFormData, senderName: e.target.value })}
                              placeholder="e.g. Kojo Ansah"
                              className={`w-full rounded-xl border px-3 py-2 text-xs sm:text-sm outline-none transition-colors ${errors.senderName ? 'border-[#A44A4A] bg-[#FFF5F5]' : 'border-[#E6E1D8] focus:border-[#7A8B71]'
                                }`}
                            />
                            {errors.senderName && (
                              <p className="text-[11px] text-[#A44A4A] mt-1">{errors.senderName}</p>
                            )}
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-[#2B2E31] mb-1">
                              Your WhatsApp / Phone *
                            </label>
                            <input
                              type="tel"
                              value={giftFormData.senderPhone}
                              onChange={(e) => setGiftFormData({ ...giftFormData, senderPhone: e.target.value })}
                              placeholder="024 XXX XXXX"
                              className={`w-full rounded-xl border px-3 py-2 text-xs sm:text-sm outline-none transition-colors ${errors.senderPhone ? 'border-[#A44A4A] bg-[#FFF5F5]' : 'border-[#E6E1D8] focus:border-[#7A8B71]'
                                }`}
                            />
                            {errors.senderPhone && (
                              <p className="text-[11px] text-[#A44A4A] mt-1">{errors.senderPhone}</p>
                            )}
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-xs font-semibold text-[#2B2E31] mb-1">
                              Your Email Address (For Official PDF Receipt) *
                            </label>
                            <div className="relative">
                              <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8A8277]" />
                              <input
                                type="email"
                                value={giftFormData.senderEmail}
                                onChange={(e) => setGiftFormData({ ...giftFormData, senderEmail: e.target.value })}
                                placeholder="you@email.com"
                                className={`w-full rounded-xl border pl-9 pr-3 py-2 text-xs sm:text-sm outline-none transition-colors ${errors.senderEmail ? 'border-[#A44A4A] bg-[#FFF5F5]' : 'border-[#E6E1D8] focus:border-[#7A8B71]'
                                  }`}
                              />
                            </div>
                            {errors.senderEmail && (
                              <p className="text-[11px] text-[#A44A4A] mt-1">{errors.senderEmail}</p>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* GIFT PAYMENT SELECTOR */}
                      <div className="rounded-2xl border border-[#E6E1D8] bg-white p-4 sm:p-5 space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="flex items-center gap-2.5">
                            <span className="font-serif italic text-sm text-[#C8A253]">04</span>
                            <span className="h-px w-4 bg-[#C8A253]/60" aria-hidden="true" />
                            <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#5C6260]">
                              Payment Option
                            </span>
                          </h4>
                          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A8B71]">
                            <PaystackIcon className="h-3 w-3" />
                            <span>Paystack Ghana</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { id: 'MTN', name: 'MTN MoMo' },
                            { id: 'Telecel', name: 'Telecel Cash' },
                            { id: 'AirtelTigo', name: 'AT Money' }
                          ].map((net) => (
                            <button
                              key={net.id}
                              type="button"
                              onClick={() => setGiftFormData({ ...giftFormData, momoNetwork: net.id })}
                              className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all cursor-pointer ${giftFormData.momoNetwork === net.id
                                ? 'bg-[#FAF8F5] border-[#7A8B71] shadow-xs ring-1 ring-[#7A8B71]'
                                : 'border-[#E6E1D8] hover:border-[#7A8B71]/40 bg-white'
                                }`}
                            >
                              <div className="h-7 flex items-center justify-center mb-1">
                                <MobileMoneyLogo network={net.id} variant="image" size="sm" />
                              </div>
                              <span className="text-[11px] font-semibold text-[#2B2E31]">{net.name}</span>
                            </button>
                          ))}
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#2B2E31] mb-1">
                            {giftFormData.momoNetwork} Phone for Prompt
                          </label>
                          <input
                            type="tel"
                            value={giftFormData.momoNumber}
                            onChange={(e) => setGiftFormData({ ...giftFormData, momoNumber: e.target.value })}
                            placeholder={giftFormData.senderPhone || '024 XXX XXXX'}
                            className={`w-full rounded-xl border px-3 py-2 text-xs sm:text-sm outline-none transition-colors ${errors.giftMomoNumber ? 'border-[#A44A4A] bg-[#FFF5F5]' : 'border-[#E6E1D8] focus:border-[#7A8B71]'
                              }`}
                          />
                          {errors.giftMomoNumber && (
                            <p className="text-[11px] text-[#A44A4A] mt-1">{errors.giftMomoNumber}</p>
                          )}
                        </div>
                      </div>

                      {/* MANDATORY TERMS & CONDITIONS BEFORE PAYMENT */}
                      <div className={`rounded-2xl border p-4 sm:p-5 transition-all ${errors.giftAgreedToTerms
                        ? 'border-[#A44A4A] bg-[#FFF8F8] ring-2 ring-[#A44A4A]/25'
                        : 'border-[#E6E1D8] bg-[#FAF8F5]'
                        }`}>
                        <div className="flex items-center justify-between pb-2.5 border-b border-[#E6E1D8]">
                          <div className="flex items-center gap-2">
                            <LotusEmblem className="h-4 w-4 text-[#C8A253]" />
                            <h5 className="font-serif text-xs font-bold tracking-wide uppercase text-[#2B2E31]">
                              Terms &amp; Conditions
                            </h5>
                          </div>
                          <span className="text-[10px] uppercase font-bold tracking-wider text-[#7A8B71] bg-[#7A8B71]/10 px-2.5 py-0.5 rounded-full">
                            Required to proceed
                          </span>
                        </div>

                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#2B2E31]">
                          <div className="flex items-start gap-2 bg-white/80 rounded-xl p-2.5 border border-[#E6E1D8]/60">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E5ECE2] text-[#5A6952] text-[10px] font-bold mt-0.5">
                              1
                            </span>
                            <div>
                              <p className="font-semibold text-[#2B2E31] text-[11px] leading-tight">Valid for 3 months from activation</p>
                              <p className="text-[10px] text-[#7A746B] leading-tight mt-0.5">Expires 90 days after voucher activation.</p>
                            </div>
                          </div>

                          <div className="flex items-start gap-2 bg-white/80 rounded-xl p-2.5 border border-[#E6E1D8]/60">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E5ECE2] text-[#5A6952] text-[10px] font-bold mt-0.5">
                              2
                            </span>
                            <div>
                              <p className="font-semibold text-[#2B2E31] text-[11px] leading-tight">Non-transferable</p>
                              <p className="text-[10px] text-[#7A746B] leading-tight mt-0.5">Pass/voucher is tied to the recipient.</p>
                            </div>
                          </div>

                          <div className="flex items-start gap-2 bg-white/80 rounded-xl p-2.5 border border-[#E6E1D8]/60">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E5ECE2] text-[#5A6952] text-[10px] font-bold mt-0.5">
                              3
                            </span>
                            <div>
                              <p className="font-semibold text-[#2B2E31] text-[11px] leading-tight">Book in advance</p>
                              <p className="text-[10px] text-[#7A746B] leading-tight mt-0.5">Session reservations required prior to attending.</p>
                            </div>
                          </div>

                          <div className="flex items-start gap-2 bg-white/80 rounded-xl p-2.5 border border-[#E6E1D8]/60">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E5ECE2] text-[#5A6952] text-[10px] font-bold mt-0.5">
                              4
                            </span>
                            <div>
                              <p className="font-semibold text-[#2B2E31] text-[11px] leading-tight">No cash redemption</p>
                              <p className="text-[10px] text-[#7A746B] leading-tight mt-0.5">Not exchangeable or refundable for cash currency.</p>
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 pt-2.5 border-t border-[#E6E1D8]">
                          <label className="flex items-start gap-2.5 cursor-pointer group">
                            <input
                              type="checkbox"
                              checked={giftFormData.agreedToTerms || false}
                              onChange={(e) => {
                                setGiftFormData((prev) => ({ ...prev, agreedToTerms: e.target.checked }));
                                if (errors.giftAgreedToTerms) {
                                  setErrors((prev) => ({ ...prev, giftAgreedToTerms: undefined }));
                                }
                              }}
                              className="mt-0.5 h-4 w-4 rounded border-[#D5CEC2] text-[#7A8B71] focus:ring-[#7A8B71] cursor-pointer"
                            />
                            <span className="text-xs font-semibold text-[#2B2E31] leading-snug group-hover:text-[#5A6952] transition-colors">
                              I agree to the Terms &amp; Conditions (Valid for 3 months, non-transferable, advance booking required, no cash redemption) and authorize payment. *
                            </span>
                          </label>

                          {errors.giftAgreedToTerms && (
                            <p className="mt-2 text-[11px] font-semibold text-[#A44A4A] flex items-center gap-1.5 bg-[#FFF0F0] px-3 py-1.5 rounded-lg border border-[#A44A4A]/20">
                              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                              {errors.giftAgreedToTerms}
                            </p>
                          )}
                        </div>
                      </div>
                      </div>
                    </div>
                  )}
                </>
              )}

            </div>
          </div>

          {/* ========================================================= */}
          {/* MODAL FOOTER (EDITORIAL SANCTUARY BAR) */}
          {/* ========================================================= */}
          {!completedOrder && (
            <div className="bg-[#FDFCFA] border-t border-[#E6E1D8] px-4 py-3.5 sm:px-7 sm:py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shrink-0">
              <div className="hidden sm:flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7A746B]">
                <ShieldCheck className="h-4 w-4 text-[#7A8B71] shrink-0" />
                <span>Paystack Encrypted</span>
                <span className="h-1 w-1 rounded-full bg-[#C8A253]" />
                <span>Instant Digital Issuance</span>
              </div>

              <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="px-4 py-2.5 rounded-full border border-[#E6E1D8] bg-white text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C6260] hover:border-[#2B2E31]/30 hover:text-[#2B2E31] transition-colors cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleProcessOrder}
                  disabled={isSubmitting}
                  className="group flex-1 sm:flex-initial flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[#232D21] text-[#F7F4EF] border border-[#C8A253]/50 hover:border-[#C8A253] text-xs font-semibold tracking-[0.06em] shadow-[0_12px_28px_-10px_rgba(35,45,33,0.55)] hover:bg-[#192118] transition-all active:scale-[0.99] disabled:opacity-75 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#C8A253] border-t-transparent" />
                      <span>
                        {submissionStep === 1 && 'Initiating Paystack...'}
                        {submissionStep === 2 && 'Pushing MoMo prompt...'}
                        {submissionStep === 3 && 'Authorizing Pass...'}
                      </span>
                    </>
                  ) : (
                    <>
                      <LotusEmblem className="h-4 w-4 text-[#C8A253]" />
                      <span>
                        {activeTab === 'subscription'
                          ? `Activate Keycard • GH₵ ${selectedPlan.price}`
                          : `Issue Gift Card • GH₵ ${finalGiftAmount || 200}`}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#C8A253] group-hover:translate-x-0.5 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
