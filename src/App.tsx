/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from "motion/react";
import { 
  Bell, 
  UserCircle, 
  Heart, 
  Users, 
  Sprout, 
  ArrowRight,
  Menu,
  X,
  LogOut,
  Mail,
  Lock,
  User as UserIcon,
  CircleAlert,
  Search,
  Map as MapIcon,
  Award,
  TrendingUp,
  ShieldCheck,
  MessageSquare,
  QrCode,
  CheckCircle2,
  Share2,
  ChevronRight,
  ArrowLeft,
  ChevronDown,
  HelpCircle
} from "lucide-react";
import { useState, useEffect, FormEvent, useMemo } from "react";
import { 
  HashRouter as Router, 
  Routes, 
  Route, 
  useParams, 
  useNavigate, 
  Link, 
  useLocation 
} from "react-router-dom";
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  updateProfile,
  User,
  GoogleAuthProvider,
  signInWithPopup
} from "firebase/auth";
import { 
  doc, 
  setDoc, 
  getDoc, 
  getDocs,
  serverTimestamp, 
  collection, 
  addDoc, 
  updateDoc, 
  increment, 
  onSnapshot,
  query,
  where,
  writeBatch
} from "firebase/firestore";
import { auth, db, handleFirestoreError, OperationType } from "./lib/firebase";

const handleShare = async (title: string, text: string) => {
  const shareData = {
    title,
    text,
    url: window.location.href,
  };

  try {
    if (navigator.share) {
      await navigator.share(shareData);
    } else {
      await navigator.clipboard.writeText(window.location.href);
      alert("Link disalin ke papan klip!");
    }
  } catch (err) {
    console.error("Error sharing:", err);
  }
};

const IMAGES = {
  hero: "https://lh3.googleusercontent.com/aida-public/AB6AXuB6dUqPyJyIeWgmeNQkAeteJMQqVLg9F7LxIaTE5IGv_bqvZsWRp95wPbELI3xcVDsqkcZh9uh-zW6-4jjPw1EH3p_VYkrcPYfyrVryCrMcDiSyOYJw4lioAXf_-rrFIGLzcXjqVbBxnsD644l7-FIs9FT_HB1dM40Jwv-hlhVxL6Wi_SIDFyzkk8JNF4Ul7DDWrSkzJVzJUKfbiaOLqNH-olVaiYEjWvrujYYfUTXHCg64wLoNLTmZq3ER5QqWRKeSe9adwNT1DHY",
};

const REAL_CAMPAIGNS = [
  {
    id: "campaign-bungkul",
    title: "Penghijauan Taman Bungkul 2.0",
    description: "Mari kembalikan kehijauan ikon kota Surabaya. Kami membutuhkan dana untuk 500 bibit pohon tabebuya baru.",
    image: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=800",
    category: "Lingkungan",
    target: 50000000,
    collected: 45000000,
    authorId: "system"
  },
  {
    id: "campaign-kenjeran",
    title: "Buku untuk Pesisir Kenjeran",
    description: "Donasi buku bacaan untuk anak nelayan di pesisir Surabaya agar memiliki akses literasi yang lebih baik.",
    image: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&q=80&w=800",
    category: "Pendidikan",
    target: 10000000,
    collected: 4500000,
    authorId: "system"
  },
  {
    id: "campaign-lansia-cek",
    title: "Cek Kesehatan Lansia Gratis",
    description: "Pemeriksaan rutin untuk warga pra-sejahtera. Memastikan kesehatan mereka terjaga di masa tua.",
    image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=800",
    category: "Kesehatan",
    target: 20000000,
    collected: 16000000,
    authorId: "system"
  },
  {
    id: "campaign-banjir",
    title: "Bantuan Bencana Banjir Surabaya",
    description: "Bantuan darurat untuk warga tertimpa musibah banjir. Paket sembako, obat-obatan, dan selimut.",
    image: "https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&q=80&w=800",
    category: "Darurat",
    target: 100000000,
    collected: 25000000,
    authorId: "system"
  },
  {
    id: "campaign-dhuafa",
    title: "Beasiswa Anak Dhuafa Surabaya",
    description: "Wujudkan cita-cita anak-anak harapan bangsa melalui bantuan biaya pendidikan yang layak.",
    image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=800",
    category: "Pendidikan",
    target: 75000000,
    collected: 12000000,
    authorId: "system"
  },
  {
    id: "campaign-lansia-makan",
    title: "Bantuan Lansia Kelaparan",
    description: "Penyaluran nasi kotak bergizi setiap hari untuk lansia terlantar di seluruh penjuru kota Surabaya.",
    image: "https://images.unsplash.com/photo-1544333346-64e4fe1f8c2f?auto=format&fit=crop&q=80&w=800",
    category: "Sosial",
    target: 50000000,
    collected: 8000000,
    authorId: "system"
  },
  {
    id: "campaign-air-bersih",
    title: "Akses Air Bersih Surabaya Timur",
    description: "Membangun sistem filter air sederhana untuk 100 KK di kawasan pinggiran yang masih bergantung pada air yang tidak layak konsumsi.",
    image: "https://images.unsplash.com/photo-1541256942802-7b29531f0df8?auto=format&fit=crop&q=80&w=800",
    category: "Infrastruktur",
    target: 120000000,
    collected: 15000000,
    authorId: "system"
  },
  {
    id: "campaign-bank-sampah",
    title: "Modernisasi Bank Sampah Mandiri",
    description: "Pengadaan alat press sampah plastik untuk meningkatkan nilai ekonomi sampah yang dikumpulkan oleh komunitas warga.",
    image: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=800",
    category: "Lingkungan",
    target: 45000000,
    collected: 22000000,
    authorId: "system"
  }
];

const REAL_VOLUNTEER_OPS = [
  {
    id: "volunteer-cleaning",
    title: "Bersih-Bersih Pantai Kenjeran",
    description: "Aksi bersih-bersih sampah plastik di pesisir pantai Kenjeran bersama komunitas lokal.",
    date: "15 Mei 2026",
    location: "Pantai Kenjeran, Surabaya",
    spots: 50,
    registeredCount: 12,
    category: "Lingkungan",
    authorId: "system"
  },
  {
    id: "volunteer-teaching",
    title: "Mengajar Kreatif di Rumah Belajar",
    description: "Membantu anak-anak belajar keterampilan baru di akhir pekan.",
    date: "20 Mei 2026",
    location: "Gubeng, Surabaya",
    spots: 10,
    registeredCount: 8,
    category: "Pendidikan",
    authorId: "system"
  },
  {
    id: "volunteer-medical",
    title: "Pendamping Cek Kesehatan",
    description: "Membantu tenaga medis dalam pelaksanaan cek kesehatan gratis bagi lansia.",
    date: "25 Mei 2026",
    location: "Rungkut, Surabaya",
    spots: 20,
    registeredCount: 5,
    category: "Kesehatan",
    authorId: "system"
  },
  {
    id: "volunteer-mangrove",
    title: "Penanaman Bakau Wonorejo",
    description: "Aksi restorasi ekosistem pesisir dengan menanam bibit bakau di kawasan konservasi Wonorejo.",
    date: "2 Juni 2026",
    location: "Wonorejo, Surabaya",
    spots: 100,
    registeredCount: 45,
    category: "Lingkungan",
    authorId: "system"
  },
  {
    id: "volunteer-kitchen",
    title: "Relawan Dapur Umum",
    description: "Membantu menyiapkan paket makanan bergizi untuk didistribusikan ke warga yang membutuhkan.",
    date: "Setiap Hari",
    location: "Pusat Kota, Surabaya",
    spots: 15,
    registeredCount: 9,
    category: "Sosial",
    authorId: "system"
  },
  {
    id: "volunteer-mentoring",
    title: "Pendamping Belajar Anak Pesisir",
    description: "Memberikan bimbingan belajar tambahan untuk anak-anak sekolah dasar di wilayah pesisir.",
    date: "Sabtu & Minggu",
    location: "Tambak Lorok, Surabaya",
    spots: 12,
    registeredCount: 4,
    category: "Pendidikan",
    authorId: "system"
  }
];


function CampaignDetailPage({ campaigns, user, onDonate }: { campaigns: any[], user: User | null, onDonate: (campaign: any) => void }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const campaign = useMemo(() => campaigns.find(c => c.id === id), [campaigns, id]);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const faqItems = useMemo(() => {
    if (!campaign) return [];
    return [
      {
        q: `Bagaimana dana kampanye "${campaign.title}" akan disalurkan?`,
        a: `Seluruh dana yang terkumpul dari kampanye "${campaign.title}" akan disalurkan secara transparan langsung untuk membiayai ${campaign.description.toLowerCase()}. Kami bekerja sama dengan organisasi mitra lapangan tepercaya di Surabaya dan merilis laporan pertanggungjawaban secara berkala.`
      },
      {
        q: "Apakah saya akan mendapatkan pembaruan laporan penggunaan dana?",
        a: "Ya, tentu saja. Setiap laporan alokasi dana serta progres realisasi program di lapangan akan dikirim secara otomatis ke alamat email yang Anda gunakan saat berdonasi, serta dipublikasikan langsung kapan saja di platform EcoCare."
      },
      {
        q: "Bagaimana cara memastikan transaksi donasi saya aman?",
        a: "EcoCare mengintegrasikan sistem gerbang pembayaran terenkripsi (mendukung QRIS, dompet digital, dan transfer bank langsung) yang terverifikasi aman. Seluruh data transaksi dijamin kerahasiaannya dengan standar enkripsi terbaik."
      },
      {
        q: "Apakah ada potongan biaya administrasi pada donasi saya?",
        a: "EcoCare berkomitmen menyalurkan donasi secara maksimal. Biaya administrasi minimal hanya dikenakan oleh penyedia gerbang pembayaran (Payment Gateway) berkisar antara 0.7% s.d. 1.5% tergantung metode pembayaran yang Anda pilih guna memproses transaksi."
      }
    ];
  }, [campaign]);

  if (!campaign) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-32 text-center">
        <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6 text-emerald-200">
          <CircleAlert className="w-10 h-10" />
        </div>
        <h2 className="text-3xl font-serif font-black text-primary mb-4">Inisiatif Tidak Ditemukan</h2>
        <p className="text-emerald-900/50 mb-8">Maaf, program yang Anda cari mungkin telah berakhir atau tidak tersedia.</p>
        <button 
          onClick={() => navigate('/')}
          className="bg-secondary text-white px-8 py-3 rounded-2xl font-bold shadow-lg"
        >
          Kembali ke Beranda
        </button>
      </div>
    );
  }

  const progress = (campaign.collected / campaign.target) * 100;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-4xl mx-auto px-6 py-8"
    >
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-emerald-900/40 hover:text-secondary transition-colors font-bold text-[10px] uppercase tracking-widest mb-6 group"
      >
        <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
        Kembali
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 md:gap-14">
        <div className="space-y-6">
          <div className="relative aspect-[4/5] rounded-[2rem] overflow-hidden shadow-ambient border border-emerald-50">
            <img 
              src={campaign.image} 
              alt={campaign.title} 
              className="w-full h-full object-cover"
            />
            <div className="absolute top-6 left-6">
              <span className="px-3 py-1 bg-white/90 backdrop-blur-md text-emerald-600 text-[9px] font-black uppercase tracking-[0.2em] rounded-full border border-white shadow-sm">
                # {campaign.category}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-center">
          <div className="space-y-4 mb-8">
            <h1 className="text-3xl md:text-4xl font-serif font-black text-primary leading-tight">
              {campaign.title}
            </h1>
            <p className="text-base text-emerald-900/50 leading-relaxed font-light italic opacity-90">
              {campaign.description}
            </p>
          </div>

          <div className="bg-white p-6 md:p-8 rounded-[1.5rem] border border-emerald-50 shadow-elegant space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-0.5">
                <span className="text-[9px] font-black text-emerald-900/30 uppercase tracking-[0.15em] block">Terkumpul</span>
                <span className="text-xl font-black text-secondary italic">Rp {campaign.collected?.toLocaleString()}</span>
              </div>
              <div className="space-y-0.5 text-right">
                <span className="text-[9px] font-black text-emerald-900/30 uppercase tracking-[0.15em] block">Target</span>
                <span className="text-xl font-black text-primary italic">Rp {campaign.target?.toLocaleString()}</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-end">
                <span className="text-[9px] font-black text-emerald-900/30 uppercase tracking-[0.15em]">Progress Capaian</span>
                <span className="text-xs font-black text-secondary">{Math.round(progress)}%</span>
              </div>
              <div className="w-full bg-emerald-50 h-2 rounded-full overflow-hidden p-[0.5px]">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, progress)}%` }}
                  transition={{ duration: 1.5, ease: "circOut" }}
                  className="h-full bg-gradient-to-r from-primary to-secondary rounded-full shadow-sm" 
                />
              </div>
            </div>

            <button 
              onClick={() => onDonate(campaign)}
              className="w-full py-3.5 bg-secondary text-white rounded-xl font-black text-base shadow-md shadow-secondary/10 hover:bg-secondary/90 transition-all active:scale-[0.98] flex items-center justify-center gap-2 group"
            >
              Donasi Sekarang
              <Heart className="w-5 h-5 fill-white group-hover:scale-110 transition-transform" />
            </button>
          </div>

          <div className="mt-8 flex items-center gap-4 p-4 bg-emerald-50/30 rounded-2xl border border-emerald-50">
            <div className="w-10 h-10 bg-white rounded-lg shadow-sm flex items-center justify-center text-secondary flex-shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-primary mb-0.5">Transaksi Aman & Transparan</p>
              <p className="text-[9px] text-emerald-900/40 font-medium">Laporan penggunaan dana dikirim real-time ke email donatur.</p>
            </div>
          </div>
        </div>
      </div>

      {/* FAQ Accordion Section */}
      <div className="mt-14 pt-10 border-t border-slate-100">
        <h3 className="text-lg font-serif font-black text-primary mb-2 flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-secondary" /> FAQ Mengenai Program Ini
        </h3>
        <p className="text-xs text-emerald-950/60 mb-6 leading-relaxed">
          Punya pertanyaan seputar program kampanye ini? Temukan jawaban di bawah untuk membantu Anda melangkah dengan penuh keyakinan.
        </p>

        <div className="space-y-3">
          {faqItems.map((item, index) => {
            const isExpanded = expandedIndex === index;
            return (
              <div 
                key={index} 
                className="bg-white rounded-2xl border border-emerald-50 shadow-sm overflow-hidden transition-all duration-300"
              >
                <button
                  type="button"
                  onClick={() => setExpandedIndex(isExpanded ? null : index)}
                  className="w-full flex items-center justify-between p-4 text-left font-extrabold text-primary hover:text-secondary transition-colors"
                >
                  <span className="text-xs md:text-sm pr-4 select-none">{item.q}</span>
                  <motion.div
                    animate={{ rotate: isExpanded ? 180 : 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="p-1 hover:bg-emerald-55 rounded-lg text-emerald-600 flex-shrink-0"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </motion.div>
                </button>
                
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                    >
                      <div className="px-4 pb-4 pt-1 text-[11px] md:text-xs text-emerald-900/60 leading-relaxed border-t border-emerald-50/50 bg-emerald-50/10">
                        {item.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

function EcoCareApp() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const currentView = useMemo(() => {
    const path = location.pathname;
    if (path === '/') return 'initiatives';
    if (path.startsWith('/campaign/')) return 'campaign';
    if (path === '/volunteer') return 'volunteer';
    if (path === '/about') return 'about';
    if (path === '/profile') return 'profile';
    return 'initiatives';
  }, [location.pathname]);
  const [loading, setLoading] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState<any | null>(null);
  const [showDonationModal, setShowDonationModal] = useState(false);
  
  const [showAllCampaigns, setShowAllCampaigns] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [sortBy, setSortBy] = useState<string>('Terbaru');
  const [volunteerOps, setVolunteerOps] = useState<any[]>([]);
  const [selectedVolunteerOp, setSelectedVolunteerOp] = useState<any | null>(null);
  const [showVolunteerModal, setShowVolunteerModal] = useState(false);

  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0);

  useEffect(() => {
    if (!user) return;

    const checkWelcome = async () => {
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      const userData = userDoc.data();
      
      // If user joined recently and has no notifications, send welcome
      const q = query(collection(db, 'notifications'), where('userId', '==', user.uid));
      const snap = await getDocs(q);
      
      if (snap.empty) {
        await addDoc(collection(db, 'notifications'), {
          title: "Selamat Datang di EcoCare!",
          message: "Terima kasih telah bergabung. Mari kita buat Surabaya lebih hijau bersama-sama.",
          type: "success",
          isRead: false,
          userId: user.uid,
          createdAt: serverTimestamp()
        });

        // Also notify about a "new" opportunity based on interests (simulated)
        await addDoc(collection(db, 'notifications'), {
          title: "Aksi Baru: Penanaman Bakau",
          message: "Ada aksi relawan baru di Wonorejo yang sesuai dengan minat lingkungan Anda.",
          type: "info",
          isRead: false,
          userId: user.uid,
          createdAt: serverTimestamp()
        });
      }
    };

    checkWelcome();
  }, [user]);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    const campaignsQuery = query(collection(db, 'campaigns'));
    const unsubscribeCampaigns = onSnapshot(campaignsQuery, (snapshot) => {
      const fetchedCampaigns = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      // Check for missing system campaigns
      if (auth.currentUser) {
        REAL_CAMPAIGNS.forEach(async (c) => {
          if (!fetchedCampaigns.find(fc => fc.id === c.id)) {
            try {
              const { id, ...campaignData } = c;
              await setDoc(doc(db, 'campaigns', id), {
                ...campaignData,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
            } catch (err) {
              console.error("Seeding error", err);
            }
          }
        });
      }

      setCampaigns(fetchedCampaigns);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'campaigns');
    });

    const vOpsQuery = query(collection(db, 'volunteer_opportunities'));
    const unsubscribeVOps = onSnapshot(vOpsQuery, (snapshot) => {
      const fetchedVOps = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      // Check for missing system VOps
      if (auth.currentUser) {
        REAL_VOLUNTEER_OPS.forEach(async (v) => {
          if (!fetchedVOps.find(fv => fv.id === v.id)) {
            try {
              const { id, ...vData } = v;
              await setDoc(doc(db, 'volunteer_opportunities', id), {
                ...vData,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
            } catch (err) {
              console.error("VOps Seeding error", err);
            }
          }
        });
      }

      setVolunteerOps(fetchedVOps);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'volunteer_opportunities');
    });

    let unsubscribeNotifications: () => void = () => {};
    if (user) {
      const notificationsQuery = query(
        collection(db, 'notifications'),
        where('userId', '==', user.uid)
      );
      unsubscribeNotifications = onSnapshot(notificationsQuery, (snapshot) => {
        const fetchedNotifications = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setNotifications(fetchedNotifications.sort((a: any, b: any) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)));
        setUnreadNotificationsCount(fetchedNotifications.filter((n: any) => !n.isRead).length);
      }, (error) => {
        handleFirestoreError(error, OperationType.LIST, 'notifications');
      });
    }

    return () => {
      unsubscribeAuth();
      unsubscribeCampaigns();
      unsubscribeVOps();
      unsubscribeNotifications();
    };
  }, [user]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setShowProfileMenu(false);
    } catch (error) {
      console.error("Logout error", error);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      await updateDoc(doc(db, 'notifications', notificationId), {
        isRead: true
      });
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const batch = writeBatch(db);
      notifications.filter(n => !n.isRead).forEach(n => {
        batch.update(doc(db, 'notifications', n.id), { isRead: true });
      });
      await batch.commit();
    } catch (error) {
      console.error("Error marking all as read:", error);
    }
  };

  const openDonationModal = (campaign: any) => {
    if (!user) {
      setAuthMode('login');
      setShowAuthModal(true);
      return;
    }
    setSelectedCampaign(campaign);
    setShowDonationModal(true);
  };

  const openVolunteerModal = (vOp: any) => {
    if (!user) {
      setAuthMode('login');
      setShowAuthModal(true);
      return;
    }
    setSelectedVolunteerOp(vOp);
    setShowVolunteerModal(true);
  };

  const filteredCampaigns = campaigns
    .filter(c => selectedCategory === 'Semua' || c.category === selectedCategory)
    .sort((a, b) => {
      if (sortBy === 'Terbaru') {
        return (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);
      }
      if (sortBy === 'Terpopuler') {
        const percA = (a.collected / a.target) * 100;
        const percB = (b.collected / b.target) * 100;
        return percB - percA;
      }
      if (sortBy === 'Target Tertinggi') {
        return b.target - a.target;
      }
      return 0;
    });

  return (
    <div className="min-h-screen flex flex-col pt-20">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 h-20 bg-white/80 backdrop-blur-xl z-50 border-b border-slate-100/50">
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
          <div className="text-2xl font-serif font-black tracking-tight text-primary flex items-center gap-2">
            <Sprout className="w-6 h-6 text-secondary" />
            EcoCare
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-10">
            <Link 
              to="/"
              className={`text-sm font-semibold tracking-wide transition-all uppercase ${location.pathname === '/' ? 'text-secondary font-bold' : 'text-slate-400 hover:text-primary'}`}
            >
              Inisiatif
            </Link>
            {user && (
              <Link 
                to="/profile"
                className={`text-sm font-semibold tracking-wide transition-all uppercase ${location.pathname === '/profile' ? 'text-secondary font-bold' : 'text-slate-400 hover:text-primary'}`}
              >
                Profil
              </Link>
            )}
            <Link 
              to="/about"
              className={`text-sm font-semibold tracking-wide transition-all uppercase ${location.pathname === '/about' ? 'text-secondary font-bold' : 'text-slate-400 hover:text-primary'}`}
            >
              Tentang Kami
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className={`p-2.5 hover:bg-emerald-50 rounded-full text-emerald-900/60 transition-all relative ${showNotifications ? 'bg-emerald-50 text-primary' : ''}`}
              >
                <Bell className="w-5 h-5" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 bg-secondary rounded-full shadow-sm ring-2 ring-white" />
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-3 w-80 sm:w-96 bg-white rounded-3xl shadow-ambient-high border border-emerald-50 p-6 z-[60] overflow-hidden"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-black text-primary">Notifikasi</h3>
                      {unreadNotificationsCount > 0 && (
                        <button 
                          onClick={markAllAsRead}
                          className="text-xs font-bold text-secondary hover:underline"
                        >
                          Tandai semua dibaca
                        </button>
                      )}
                    </div>

                      <div className="max-h-96 overflow-y-auto space-y-4 pr-1 scrollbar-thin scrollbar-thumb-emerald-100">
                      {notifications.length > 0 ? (
                        notifications.map((notification) => (
                          <div 
                            key={notification.id}
                            onClick={() => markAsRead(notification.id)}
                            className={`p-4 rounded-2xl border transition-all cursor-pointer group ${notification.isRead ? 'bg-white border-emerald-50 opacity-70' : 'bg-sage border-emerald-100 shadow-sm'}`}
                          >
                            <div className="flex gap-4">
                              <div className={`w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center ${
                                notification.type === 'success' ? 'bg-emerald-100 text-emerald-600' :
                                notification.type === 'alert' ? 'bg-red-100 text-red-600' :
                                'bg-emerald-50 text-emerald-600'
                              }`}>
                                {notification.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> :
                                 notification.type === 'alert' ? <CircleAlert className="w-5 h-5" /> :
                                 <Bell className="w-5 h-5" />}
                              </div>
                              <div className="flex-1 min-w-0">
                                <h4 className={`text-sm font-bold truncate mb-0.5 ${notification.isRead ? 'text-emerald-900/60' : 'text-primary'}`}>
                                  {notification.title}
                                </h4>
                                <p className="text-xs text-emerald-900/50 line-clamp-2 mb-2 leading-relaxed font-light">
                                  {notification.message}
                                </p>
                                <span className="text-[10px] font-bold text-emerald-900/30 uppercase tracking-tighter">
                                  {notification.createdAt?.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {notification.createdAt?.toDate().toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="py-12 text-center">
                          <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-200">
                            <Bell className="w-8 h-8" />
                          </div>
                          <p className="text-emerald-900/40 font-medium">Belum ada notifikasi baru.</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            {user ? (
              <div className="relative">
                <button 
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="flex items-center gap-2 p-1 pl-3 hover:bg-emerald-50 rounded-full text-primary transition-colors border border-emerald-100"
                >
                  <span className="text-sm font-bold hidden sm:block">{user.displayName || user.email?.split('@')[0]}</span>
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-white font-bold">
                    {user.displayName?.[0] || user.email?.[0].toUpperCase()}
                  </div>
                </button>
                <AnimatePresence>
                  {showProfileMenu && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-ambient-high border border-emerald-50 p-2 z-[60]"
                    >
                      <button className="w-full flex items-center gap-3 px-4 py-2 hover:bg-emerald-50 rounded-lg text-sm font-semibold transition-colors">
                        <UserCircle className="w-4 h-4" /> Profile
                      </button>
                      <button 
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-2 hover:bg-red-50 text-red-600 rounded-lg text-sm font-semibold transition-colors"
                      >
                        <LogOut className="w-4 h-4" /> Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => { setShowAuthModal(true); setAuthMode('login'); }}
                  className="flex items-center gap-2 px-4 py-2 hover:bg-emerald-50 rounded-full text-primary transition-colors"
                >
                  <UserCircle className="w-5 h-5" />
                  <span className="text-sm font-bold hidden sm:block">Login</span>
                </button>
                <button 
                  onClick={() => { setShowAuthModal(true); setAuthMode('register'); }}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-primary rounded-full hover:bg-emerald-100 transition-colors border border-emerald-100"
                >
                  <UserIcon className="w-5 h-5" />
                  <span className="text-sm font-bold hidden sm:block">Daftar</span>
                </button>
              </div>
            )}

            {!user && (
              <button 
                onClick={() => { setAuthMode('register'); setShowAuthModal(true); }}
                className="hidden sm:block bg-secondary text-white px-6 py-2.5 rounded-lg font-bold shadow-ambient hover:bg-secondary/90 transition-all active:scale-95 ml-2"
              >
                Join Movement
              </button>
            )}
            
            <button 
              className="md:hidden p-2 text-primary" 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </nav>
      
      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-[60] bg-white pt-24 px-6 md:hidden"
          >
            <div className="flex flex-col gap-6">
              <Link 
                to="/"
                onClick={() => setIsMenuOpen(false)}
                className={`text-2xl font-bold flex items-center justify-between group ${location.pathname === '/' ? 'text-secondary' : 'text-primary'}`}
              >
                Inisiatif
                <div className={`w-2 h-2 rounded-full bg-secondary ${location.pathname === '/' ? 'opacity-100' : 'opacity-0'}`} />
              </Link>
              {user && (
                <Link 
                  to="/profile"
                  onClick={() => setIsMenuOpen(false)}
                  className={`text-2xl font-bold flex items-center justify-between group ${location.pathname === '/profile' ? 'text-secondary' : 'text-primary'}`}
                >
                  Profil Saya
                  <div className={`w-2 h-2 rounded-full bg-secondary ${location.pathname === '/profile' ? 'opacity-100' : 'opacity-0'}`} />
                </Link>
              )}
              <Link 
                to="/about"
                onClick={() => setIsMenuOpen(false)}
                className={`text-2xl font-bold flex items-center justify-between group ${location.pathname === '/about' ? 'text-secondary' : 'text-primary'}`}
              >
                Tentang Kami
                <div className={`w-2 h-2 rounded-full bg-secondary ${location.pathname === '/about' ? 'opacity-100' : 'opacity-0'}`} />
              </Link>
              
              <div className="h-px bg-slate-100 my-4" />
              
              {!user ? (
                <div className="flex flex-col gap-4">
                  <button 
                    onClick={() => { setAuthMode('login'); setShowAuthModal(true); setIsMenuOpen(false); }}
                    className="w-full py-4 bg-emerald-50 text-primary font-bold rounded-2xl"
                  >
                    Login
                  </button>
                  <button 
                    onClick={() => { setAuthMode('register'); setShowAuthModal(true); setIsMenuOpen(false); }}
                    className="w-full py-4 bg-secondary text-white font-bold rounded-2xl shadow-lg"
                  >
                    Daftar Sekarang
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-4 p-4 bg-emerald-50 rounded-2xl">
                    <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center text-white font-bold text-xl">
                      {user.displayName?.[0] || user.email?.[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-primary">{user.displayName || user.email?.split('@')[0]}</p>
                      <p className="text-xs text-slate-500 font-medium">{user.email}</p>
                    </div>
                  </div>
                  <button 
                    onClick={handleLogout}
                    className="w-full py-4 bg-red-50 text-red-600 font-bold rounded-2xl text-center"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Auth Modal */}
      <AnimatePresence>
        {showAuthModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAuthModal(false)}
              className="absolute inset-0 bg-primary/20 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white w-full max-w-sm rounded-3xl shadow-ambient-high p-5 md:p-6 overflow-hidden"
            >
              <button 
                onClick={() => setShowAuthModal(false)}
                className="absolute top-4 right-4 p-1.5 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="mb-5">
                <h2 className="text-lg md:text-xl font-extrabold mb-0.5">
                  {authMode === 'login' ? 'Selamat Datang Kembali' : 'Bergabunglah'}
                </h2>
                <p className="text-[10px] text-slate-500">
                  {authMode === 'login' 
                    ? 'Masuk untuk mengelola kontribusi Anda.' 
                    : 'Mulailah perjalanan Anda untuk Surabaya yang lebih baik.'}
                </p>
              </div>

              <AuthForm 
                mode={authMode} 
                onSuccess={() => setShowAuthModal(false)} 
              />

              <div className="mt-5 pt-5 border-t border-slate-100 text-center">
                <p className="text-[10px] text-slate-500">
                  {authMode === 'login' ? 'Belum punya akun?' : 'Sudah punya akun?'}
                  <button 
                    onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                    className="ml-1.5 text-secondary font-bold hover:underline"
                  >
                    {authMode === 'login' ? 'Daftar Sekarang' : 'Masuk sekarang'}
                  </button>
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-grow max-w-7xl mx-auto w-full px-6 py-8">
        <AnimatePresence mode="wait">
          <Routes location={location}>
            <Route path="/" element={
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <InitiativesPage 
                  campaigns={campaigns}
                  filteredCampaigns={filteredCampaigns}
                  showAllCampaigns={showAllCampaigns}
                  setShowAllCampaigns={setShowAllCampaigns}
                  selectedCategory={selectedCategory}
                  setSelectedCategory={setSelectedCategory}
                  sortBy={sortBy}
                  setSortBy={setSortBy}
                  onDonate={openDonationModal}
                  onCampaignClick={(id: string) => navigate(`/campaign/${id}`)}
                  volunteerOps={volunteerOps}
                  onRegister={openVolunteerModal}
                />
              </motion.div>
            } />
            
            <Route path="/campaign/:id" element={
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <CampaignDetailPage 
                  campaigns={campaigns}
                  user={user}
                  onDonate={openDonationModal}
                />
              </motion.div>
            } />

            <Route path="/about" element={
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <AboutPage />
              </motion.div>
            } />

            <Route path="/profile" element={
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3 }}
              >
                <ProfilePage user={user} />
              </motion.div>
            } />
          </Routes>
        </AnimatePresence>
        <AnimatePresence>
          {showDonationModal && selectedCampaign && (
            <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowDonationModal(false)}
                className="absolute inset-0 bg-primary/20 backdrop-blur-sm" 
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative bg-white w-full max-w-md rounded-3xl shadow-ambient-high p-6 md:p-8 overflow-hidden"
              >
                <button 
                  onClick={() => setShowDonationModal(false)}
                  className="absolute top-4 right-4 p-2 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="mb-6 text-center md:text-left">
                  <h2 className="text-2xl font-extrabold mb-1">Berdonasi</h2>
                  <p className="text-xs text-slate-500">
                    Mendukung: <span className="text-primary font-bold">{selectedCampaign.title}</span>
                  </p>
                </div>

                <DonationForm 
                  campaign={selectedCampaign}
                  user={user}
                  onSuccess={() => setShowDonationModal(false)}
                />
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Volunteer Modal */}
        <AnimatePresence>
          {showVolunteerModal && selectedVolunteerOp && (
            <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowVolunteerModal(false)}
                className="absolute inset-0 bg-primary/20 backdrop-blur-sm" 
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative bg-white w-full max-w-lg rounded-3xl shadow-ambient-high p-8 md:p-12 overflow-hidden"
              >
                <button 
                  onClick={() => setShowVolunteerModal(false)}
                  className="absolute top-6 right-6 p-2 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>

                <div className="mb-8">
                  <h2 className="text-3xl font-extrabold mb-2">Daftar Relawan</h2>
                  <p className="text-slate-500">
                    Posisi: <span className="text-primary font-bold">{selectedVolunteerOp.title}</span>
                  </p>
                </div>

                <VolunteerRegistrationForm 
                  opportunity={selectedVolunteerOp}
                  user={user}
                  onSuccess={() => setShowVolunteerModal(false)}
                />
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-100 py-10 mt-16">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <Link to="/" className="text-2xl font-extrabold text-primary cursor-pointer">
            EcoCare
          </Link>
          <nav className="flex flex-wrap justify-center gap-8 text-sm font-medium text-slate-500">
            <Link to="/" className="hover:text-secondary transition-colors">Initiatives</Link>
            <Link to="/about" className="hover:text-secondary transition-colors">About</Link>
            <Link to="/profile" className="hover:text-secondary transition-colors">Profile</Link>
            <a href="#" className="hover:text-secondary transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-secondary transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-secondary transition-colors">Volunteer Portal</a>
            <a href="#" className="hover:text-secondary transition-colors">Partner with Us</a>
            <a href="#" className="hover:text-secondary transition-colors">Contact</a>
          </nav>
          <div className="text-sm text-slate-400">
            © 2026 EcoCare. Empowering a sustainable future.
          </div>
        </div>
      </footer>
    </div>
  );
}

function StatCard({ icon, label, value, color, delay }: { icon: any, label: string, value: string, color: string, delay: number }) {
  const bgColor = color === 'secondary' ? 'bg-secondary/10' : 'bg-primary/10';
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="bg-white/80 backdrop-blur-md p-4 rounded-2xl shadow-ambient border border-emerald-50"
    >
      <div className="flex items-center gap-3 mb-3">
        <div className={`p-2 rounded-lg ${bgColor}`}>
          {icon}
        </div>
        <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500">{label}</span>
      </div>
      <div className="text-2xl font-bold text-primary">{value}</div>
    </motion.div>
  );
}

function CampaignSmallCard({ image, tag, tagColor, title, desc, progress, target, collected, onClick }: any) {
  return (
    <motion.article 
      whileHover={{ y: -6 }}
      onClick={onClick}
      className="bg-white rounded-[2rem] overflow-hidden shadow-elegant hover:shadow-ambient transition-all duration-700 flex flex-col h-full group cursor-pointer border border-slate-100/50"
    >
      <div className="relative h-60 overflow-hidden">
        <img 
          src={image} 
          alt={title} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
          referrerPolicy="no-referrer"
        />
        <div className={`absolute top-5 left-5 px-4 py-1.5 ${tagColor} text-white text-[9px] font-black uppercase tracking-[0.2em] rounded-full backdrop-blur-md shadow-lg border border-white/20`}>
          {tag}
        </div>
        <button 
          onClick={(e) => { e.stopPropagation(); handleShare(title, desc); }}
          className="absolute top-5 right-5 p-2.5 bg-white/40 hover:bg-white/60 backdrop-blur-md text-primary rounded-full transition-all border border-white/20"
          title="Bagikan"
        >
          <Share2 className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="p-8 flex-grow flex flex-col justify-between space-y-6">
        <div>
          <h4 className="font-serif font-bold text-2xl mb-3 group-hover:text-secondary transition-colors leading-tight text-primary">{title}</h4>
          <p className="text-sm text-emerald-900/60 leading-relaxed font-light line-clamp-2 italic opacity-80">{desc}</p>
        </div>
        
        <div className="space-y-4 pt-4 border-t border-emerald-50">
          <div className="flex justify-between items-end">
            <div className="flex flex-col">
              <span className="text-[9px] font-black text-emerald-900/30 uppercase tracking-[0.2em] mb-1">Terkumpul</span>
              <span className="text-sm font-bold text-primary">Rp {collected?.toLocaleString()}</span>
            </div>
            <div className="text-right">
              <span className="text-xl font-serif font-bold text-secondary italic">{Math.round(progress)}%</span>
            </div>
          </div>
          <div className="w-full bg-emerald-50 h-2 rounded-full overflow-hidden p-[1px]">
            <motion.div 
              initial={{ width: 0 }}
              whileInView={{ width: `${Math.min(100, progress)}%` }}
              viewport={{ once: true }}
              transition={{ duration: 1.5, ease: "circOut" }}
              className="h-full bg-gradient-to-r from-primary to-secondary rounded-full shadow-sm shadow-secondary/20" 
            />
          </div>
        </div>
      </div>
    </motion.article>
  );
}

function AuthForm({ mode, onSuccess }: { mode: 'login' | 'register', onSuccess: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setError(null);
    setIsLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      
      const userDocRef = doc(db, 'users', result.user.uid);
      const userDoc = await getDoc(userDocRef);
      if (!userDoc.exists()) {
        await setDoc(userDocRef, {
          uid: result.user.uid,
          displayName: result.user.displayName,
          email: result.user.email,
          photoURL: result.user.photoURL,
          createdAt: serverTimestamp(),
        });
      }
      onSuccess();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      if (mode === 'login') {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: name });
        // Create user doc in Firestore
        try {
          await setDoc(doc(db, 'users', userCredential.user.uid), {
            uid: userCredential.user.uid,
            displayName: name,
            email: email,
            createdAt: serverTimestamp(),
          });
        } catch (dbErr) {
          handleFirestoreError(dbErr, OperationType.WRITE, `users/${userCredential.user.uid}`);
        }
      }
      onSuccess();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {error && (
        <div className="p-3 bg-red-50 text-red-600 rounded-xl flex items-start gap-2.5 text-[11px] font-medium">
          <CircleAlert className="w-4 h-4 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={isLoading}
        className="w-full flex items-center justify-center gap-2.5 py-2.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 hover:bg-slate-50 transition-all active:scale-95 mb-3 shadow-sm text-xs"
      >
        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
          <path
            fill="currentColor"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="currentColor"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="currentColor"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
          />
          <path
            fill="currentColor"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
        Masuk dengan Google
      </button>

      <div className="relative flex items-center justify-center my-4">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-100"></div>
        </div>
        <span className="relative px-3 bg-white text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">Atau gunakan email</span>
      </div>

      {mode === 'register' && (
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-slate-700 ml-1">Nama Lengkap</label>
          <div className="relative">
            <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input 
              required
              type="text" 
              placeholder="Joko Suroboyo"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-secondary transition-all text-xs"
            />
          </div>
        </div>
      )}

      <div className="space-y-1.5">
        <label className="text-[10px] font-bold text-slate-700 ml-1">Email</label>
        <div className="relative">
          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <input 
            required
            type="email" 
            placeholder="nama@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-secondary transition-all text-xs"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-[10px] font-bold text-slate-700 ml-1">Password</label>
        <div className="relative">
          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <input 
            required
            type="password" 
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-secondary transition-all text-xs"
          />
        </div>
      </div>

      <button 
        disabled={isLoading}
        type="submit"
        className="w-full py-2.5 bg-secondary text-white rounded-xl font-bold text-sm shadow-ambient hover:bg-secondary/90 transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100 mt-1"
      >
        {isLoading ? 'Memproses...' : (mode === 'login' ? 'Masuk' : 'Daftar')}
      </button>
    </form>
  );
}

function InitiativesPage({ 
  campaigns, 
  filteredCampaigns, 
  showAllCampaigns, 
  setShowAllCampaigns, 
  selectedCategory, 
  setSelectedCategory, 
  sortBy, 
  setSortBy, 
  onDonate,
  onCampaignClick,
  volunteerOps,
  onRegister
}: any) {
  return (
    <motion.div
      key="initiatives"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-20"
    >
      {/* Hero Section */}
      <section className="relative min-h-[70vh] flex items-center pt-8">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-emerald-50/30 -skew-x-12 translate-x-1/4 rounded-bl-[10rem] pointer-events-none" />
        
        <div className="relative z-10 flex flex-col lg:flex-row items-center gap-16 w-full">
          {/* Hero Content */}
          <div className="lg:w-3/5 space-y-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-100/50 text-secondary rounded-full text-[10px] font-black uppercase tracking-[0.3em] border border-emerald-200/50">
              <Sprout className="w-4 h-4" /> Gotong Royong Digital
            </div>
            <motion.h1 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-4xl md:text-6xl font-serif font-black text-primary leading-[0.9] tracking-tighter"
            >
              Together for a <span className="text-secondary italic font-light serif text-[0.95em]">Greener Future</span>, <br />
              Empowering Communities.
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-lg md:text-xl text-slate-500 max-w-xl leading-relaxed font-light"
            >
              Wadah gotong royong warga Surabaya untuk menciptakan dampak positif bagi lingkungan, pendidikan, dan kesehatan kota tercinta.
            </motion.p>
            <motion.div 
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex flex-wrap gap-5"
            >
              <button 
                onClick={() => onDonate(campaigns[0])}
                className="bg-primary text-white px-10 py-5 rounded-2xl font-bold text-base shadow-ambient hover:bg-emerald-deep transition-all active:scale-95 flex items-center gap-3"
              >
                Mulai Berdonasi <ArrowRight className="w-4 h-4" />
              </button>
              <button 
                onClick={() => document.getElementById('volunteer')?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-white border border-slate-200 text-primary px-10 py-5 rounded-2xl font-bold text-base hover:bg-slate-50 transition-all active:scale-95"
              >
                Jelajahi Aksi
              </button>
            </motion.div>
          </div>

                  {/* Quick Stats */}
          <div className="lg:w-2/5 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
            <StatCard 
              icon={<Heart className="w-5 h-5 text-secondary" />}
              label="Total Donasi"
              value="Rp 12.4B+"
              color="secondary"
              delay={0.3}
            />
            <StatCard 
              icon={<Users className="w-5 h-5 text-primary" />}
              label="Volunteer Aktif"
              value="1,240"
              color="primary"
              delay={0.4}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
              className="sm:col-span-2 bg-white/80 backdrop-blur-md p-6 rounded-2xl shadow-ambient border border-emerald-50"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-emerald-100 rounded-lg">
                  <Sprout className="w-5 h-5 text-primary" />
                </div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Aksi Berhasil</span>
              </div>
              <div className="text-3xl font-bold mb-4">85 Program</div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  whileInView={{ width: "75%" }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.2, ease: "easeOut", delay: 0.2 }}
                  className="h-full bg-gradient-to-r from-secondary to-accent"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Why Surabaya Section */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-pattern-dots opacity-50 z-0" />
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <div>
              <h2 className="text-4xl font-extrabold text-primary mb-4">Mengapa Warga Surabaya Beraksi?</h2>
              <p className="text-slate-600 text-lg leading-relaxed">
                Semangat <span className="font-bold italic">Suroboyoan</span> adalah semangat keberanian dan kepedulian. 
                Melalui EcoCare, setiap warga memiliki kesempatan untuk menjaga warisan kita dan membangun masa depan yang lebih hijau, cerdas, dan sehat.
              </p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="p-6 bg-white rounded-2xl shadow-ambient border border-emerald-50">
                <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-4">
                  <Sprout className="w-6 h-6 text-primary" />
                </div>
                <h4 className="font-bold mb-2">Ekosistem Hijau</h4>
                <p className="text-xs text-slate-500">Mendukung revitalisasi taman dan pembersihan pesisir pantai.</p>
              </div>
              <div className="p-6 bg-white rounded-2xl shadow-ambient border border-emerald-50">
                <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center mb-4">
                  <Award className="w-6 h-6 text-amber-600" />
                </div>
                <h4 className="font-bold mb-2">Transparansi Penuh</h4>
                <p className="text-xs text-slate-500">Setiap rupiah yang didonasikan terlacak secara real-time.</p>
              </div>
            </div>
          </div>
          
          <div className="relative group">
            <div className="absolute -inset-4 bg-secondary/10 rounded-[40px] blur-3xl opacity-50 group-hover:opacity-100 transition-opacity" />
            <div className="relative bg-white p-6 rounded-[32px] shadow-ambient-high overflow-hidden border border-slate-100 h-full">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-primary uppercase tracking-tight">Program Galang Dana</h3>
                <div className="flex gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-secondary" />
                  <div className="w-1.5 h-1.5 rounded-full bg-secondary/30" />
                  <div className="w-1.5 h-1.5 rounded-full bg-secondary/30" />
                </div>
              </div>
              
              <div className="space-y-3">
                {campaigns.slice(0, 3).map((campaign: any, idx: number) => (
                  <motion.div 
                    key={campaign.id}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    viewport={{ once: true }}
                    onClick={() => onCampaignClick(campaign.id)}
                    className="p-3 bg-slate-50 hover:bg-white hover:shadow-md border border-transparent hover:border-slate-100 rounded-2xl cursor-pointer transition-all flex items-center gap-4 group/item"
                  >
                    <div className="w-14 h-14 rounded-xl overflow-hidden flex-shrink-0">
                      <img src={campaign.image} className="w-full h-full object-cover" alt="" referrerPolicy="no-referrer" />
                    </div>
                    <div className="flex-grow min-w-0">
                      <p className="text-[10px] font-black tracking-widest text-secondary uppercase mb-0.5">{campaign.category}</p>
                      <h4 className="font-bold text-sm text-primary truncate group-hover/item:text-secondary transition-colors">{campaign.title}</h4>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover/item:text-secondary transition-colors" />
                  </motion.div>
                ))}
              </div>

              <div className="mt-6 pt-6 border-t border-slate-100">
                <button 
                  onClick={() => {
                    setShowAllCampaigns(true);
                    document.getElementById('campaigns')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="w-full py-4 bg-primary text-white rounded-2xl font-black tracking-tight hover:bg-primary/90 transition-all flex items-center justify-center gap-2 group"
                >
                  Jelajahi Semua Program
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Campaigns Section */}
      <section id="campaigns" className="space-y-12 scroll-mt-32 mt-12 pt-12 border-t border-emerald-50">
        <div className="flex flex-col sm:flex-row justify-between items-end gap-6">
          <div className="max-w-2xl">
            <h2 className="text-4xl font-serif font-black text-primary mb-4">
              {showAllCampaigns ? 'Jelajahi Semua Inisiatif' : 'Inisiatif Unggulan'}
            </h2>
            <p className="text-emerald-900/50 font-light leading-relaxed">
              {showAllCampaigns 
                ? 'Telusuri seluruh inisiatif aktif di komunitas Surabaya. Setiap kontribusi membawa perubahan hijau.' 
                : 'Dukung inisiatif yang sedang hangat diperbincangkan dan membutuhkan perhatian segera.'}
            </p>
          </div>
          <button 
            onClick={() => setShowAllCampaigns(!showAllCampaigns)}
            className="flex items-center gap-3 text-secondary font-bold hover:gap-4 transition-all text-sm uppercase tracking-widest px-6 py-3 bg-white border border-emerald-50 rounded-full shadow-elegant"
          >
            {showAllCampaigns ? 'Lihat Unggulan' : 'Lihat Semua'} 
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {showAllCampaigns && (
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 py-4 border-b border-emerald-50/50">
            <div className="flex flex-wrap gap-2 justify-center md:justify-start">
              {['Semua', 'Lingkungan', 'Pendidikan', 'Kesehatan', 'Sosial', 'Infrastruktur', 'Darurat'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                    selectedCategory === cat 
                      ? 'bg-primary text-white shadow-md' 
                      : 'bg-white text-emerald-900/40 hover:bg-emerald-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3 bg-white border border-emerald-50 px-4 py-2 rounded-2xl shadow-sm">
              <span className="text-[10px] font-black text-emerald-900/30 uppercase tracking-widest">Urutkan:</span>
              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent text-xs font-bold text-primary outline-none cursor-pointer"
              >
                <option value="Terbaru">Terbaru</option>
                <option value="Terpopuler">Terpopuler</option>
                <option value="Target Tertinggi">Target Tertinggi</option>
              </select>
            </div>
          </div>
        )}

        <AnimatePresence mode="wait">
          {!showAllCampaigns ? (
            <motion.div 
              key="featured"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-8"
            >
              {/* Big Card - First Campaign */}
              {campaigns.length > 0 && (
                <motion.article 
                  whileHover={{ y: -4 }}
                  onClick={() => onCampaignClick(campaigns[0].id)}
                  className="lg:col-span-2 bg-white rounded-2xl overflow-hidden shadow-ambient group cursor-pointer"
                >
                  <div className="relative h-80 overflow-hidden">
                    <img 
                      src={campaigns[0].image} 
                      alt={campaigns[0].title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
                    />
                    <div className="absolute top-6 left-6 flex gap-2">
                       <span className="px-3 py-1 bg-white/90 backdrop-blur-sm text-emerald-600 text-[10px] font-bold uppercase tracking-widest rounded-full border border-white">
                        # {campaigns[0].category}
                      </span>
                    </div>
                  </div>
                  <div className="p-10 flex flex-col justify-between">
                    <div>
                      <h3 className="text-3xl font-serif font-black text-primary mb-4 leading-tight group-hover:text-secondary transition-colors">
                        {campaigns[0].title}
                      </h3>
                      <p className="text-slate-500 font-light line-clamp-2 leading-relaxed">
                        {campaigns[0].description}
                      </p>
                    </div>
                    <div className="mt-10 pt-8 border-t border-slate-50">
                       <div className="flex justify-between items-end mb-4">
                        <div className="space-y-1">
                          <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest block">Terkumpul</span>
                          <span className="text-xl font-bold text-primary">Rp {campaigns[0].collected?.toLocaleString()}</span>
                        </div>
                        <div className="text-right">
                           <span className="text-sm font-bold text-secondary">
                            {Math.round((campaigns[0].collected / campaigns[0].target) * 100)}% Capaian
                           </span>
                        </div>
                       </div>
                       <div className="w-full bg-slate-50 h-2.5 rounded-full overflow-hidden p-[1px]">
                        <motion.div 
                          initial={{ width: 0 }}
                          whileInView={{ width: `${Math.min(100, (campaigns[0].collected / campaigns[0].target) * 100)}%` }}
                          transition={{ duration: 1.5, ease: "circOut" }}
                          className="h-full bg-gradient-to-r from-primary to-secondary rounded-full" 
                        />
                       </div>
                    </div>
                  </div>
                </motion.article>
              )}

              {/* Smaller Cards for Remaining Featured */}
              {campaigns.slice(1, 3).map((campaign: any, idx: number) => (
                <CampaignSmallCard 
                  key={campaign.id}
                  {...campaign}
                  progress={(campaign.collected / campaign.target) * 100}
                  onClick={() => onCampaignClick(campaign.id)}
                />
              ))}
            </motion.div>
          ) : (
            <motion.div 
              key="all-grid"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {filteredCampaigns.map((campaign: any) => (
                <CampaignSmallCard 
                  key={campaign.id}
                  {...campaign}
                  progress={(campaign.collected / campaign.target) * 100}
                  onClick={() => onCampaignClick(campaign.id)}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Volunteer Section */}
      <section id="volunteer" className="space-y-16 py-12">
        <div className="max-w-2xl">
          <h2 className="text-4xl font-serif font-black text-primary mb-4 italic">Jadilah <span className="text-secondary">Pahlawan</span> Kota.</h2>
          <p className="text-emerald-900/50 font-light leading-relaxed">
            Berikan dampak melalui keahlian dan waktu Anda. Temukan aksi yang paling sesuai dengan panggilan jiwa Anda hari ini.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {volunteerOps.map((op: any, i: number) => (
            <VolunteerCard 
              key={op.id}
              opportunity={op}
              onRegister={() => onRegister(op)}
            />
          ))}
        </div>
      </section>

      {/* Social Impact / Communities Preview */}
      <section id="communities" className="bg-emerald-900 text-white rounded-[3rem] p-12 md:p-24 overflow-hidden relative shadow-ambient-high">
        <div className="absolute top-0 right-0 w-96 h-96 bg-secondary/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2" />
        
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <div className="space-y-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full text-[10px] font-black uppercase tracking-[0.2em] text-emerald-300 border border-white/5">
              <Users className="w-4 h-4" /> Community First
            </div>
            <h2 className="text-5xl md:text-7xl font-serif font-black leading-[0.95]">Ruang Temu <br /> Pejuang Lingkungan.</h2>
            <p className="text-emerald-100/70 text-lg leading-relaxed max-w-xl font-light">
              EcoCare bukan sekadar alat pembayaran. Ini adalah tempat di mana komunitas lokal Surabaya berkumpul, berbagi ide, dan meluncurkan inisiatif nyata.
            </p>
            <div className="flex flex-wrap gap-4 pt-4">
              <div className="px-6 py-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 text-center">
                <div className="text-3xl font-bold text-secondary mb-1">120+</div>
                <div className="text-[10px] font-black uppercase tracking-widest text-emerald-300">Komunitas Terdaftar</div>
              </div>
              <div className="px-6 py-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 text-center">
                <div className="text-3xl font-bold text-secondary mb-1">45k</div>
                <div className="text-[10px] font-black uppercase tracking-widest text-emerald-300">Aksi Berbagi</div>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-6 pt-12">
              <div className="bg-white/5 p-4 rounded-3xl border border-white/10 aspect-square overflow-hidden hover:bg-white/10 transition-all flex items-center justify-center grayscale hover:grayscale-0">
                <img src="https://images.unsplash.com/photo-1544928147-79aac8fd2762?auto=format&fit=crop&q=80&w=300" className="opacity-50 group-hover:opacity-100" alt="" />
              </div>
              <div className="bg-white/5 p-4 rounded-3xl border border-white/10 aspect-square overflow-hidden hover:bg-white/10 transition-all flex items-center justify-center grayscale hover:grayscale-0">
                <img src="https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&q=80&w=300" className="opacity-50 group-hover:opacity-100" alt="" />
              </div>
            </div>
            <div className="space-y-6">
              <div className="bg-white/5 p-4 rounded-3xl border border-white/10 aspect-square overflow-hidden hover:bg-white/10 transition-all flex items-center justify-center grayscale hover:grayscale-0">
                <img src="https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&q=80&w=300" className="opacity-50 group-hover:opacity-100" alt="" />
              </div>
              <div className="bg-white/5 p-4 rounded-3xl border border-white/10 aspect-square overflow-hidden hover:bg-white/10 transition-all flex items-center justify-center grayscale hover:grayscale-0">
                <img src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=300" className="opacity-50 group-hover:opacity-100" alt="" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Top Contributors Section */}
      <section className="mt-16 py-12 bg-[#1b4332] rounded-[2.5rem] text-white overflow-hidden relative shadow-ambient">
        <div className="absolute top-0 right-0 w-80 h-80 bg-secondary/15 rounded-full blur-[90px] -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-accent/10 rounded-full blur-[90px] translate-y-1/2 -translate-x-1/2" />
        
        <div className="relative z-10 px-8 md:px-12 flex flex-col items-center text-center space-y-10">
          <div className="space-y-3 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full text-[9px] font-bold uppercase tracking-widest text-emerald-300 border border-white/10">
              <Award className="w-3 h-3" /> Pahlawan Kota
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold italic">Surabaya <span className="text-emerald-400">Punya Kita</span> Bersama</h2>
            <p className="text-emerald-100/70 text-base">Apresiasi bagi warga yang telah mendedikasikan waktu, tenaga, dan materi untuk kota tercinta.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl">
            {[
              { name: "Ahmad Zulfikar", role: "Top Donor", text: "Senang bisa melihat bibit tabebuya yang saya donasikan tumbuh cantik di Kenjeran.", icon: "A" },
              { name: "Siti Maria Ulfa", role: "Elite Volunteer", text: "Tiap akhir pekan adalah waktu berharga bisa mengajar adik-adik di Rumah Belajar.", icon: "S" },
              { name: "Budi Santoso", role: "Health Guardian", text: "Membantu lansia cek kesehatan adalah kebahagiaan tersendiri bagi saya.", icon: "B" }
            ].map((hero, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.6 }}
                className="bg-white/10 backdrop-blur-md p-6 md:p-8 rounded-[2rem] border border-white/10 flex flex-col items-center text-center group hover:bg-white/15 transition-all"
              >
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-secondary to-accent mb-4 flex items-center justify-center font-bold text-xl shadow-lg ring-2 ring-white/10 group-hover:scale-105 transition-transform">
                  {hero.icon}
                </div>
                <h4 className="font-bold text-lg mb-1">{hero.name}</h4>
                <span className="text-emerald-400 text-[10px] font-bold uppercase tracking-widest mb-4">{hero.role}</span>
                <p className="text-emerald-50/60 text-xs leading-relaxed italic line-clamp-3">"{hero.text}"</p>
              </motion.div>
            ))}
          </div>
          
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            className="flex flex-col items-center gap-6 pt-8"
          >
            <div className="flex -space-x-4">
              {[1,2,3,4,5].map(i => (
                <div key={i} className="w-12 h-12 rounded-full border-2 border-[#1b4332] bg-slate-200 flex items-center justify-center text-[#1b4332] font-bold text-xs ring-2 ring-white/10 overflow-hidden">
                  <img src={`https://i.pravatar.cc/100?img=${i+10}`} alt="User" />
                </div>
              ))}
              <div className="w-12 h-12 rounded-full border-2 border-[#1b4332] bg-secondary flex items-center justify-center text-white font-bold text-xs">
                +1.2k
              </div>
            </div>
            <p className="text-emerald-200 font-medium">Bergabung dengan ribuan warga Surabaya lainnya.</p>
          </motion.div>
        </div>
      </section>
    </motion.div>
  );
}

function AboutPage() {
  return (
    <motion.div
      key="about"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      transition={{ duration: 0.5, ease: "circOut" }}
      className="max-w-5xl mx-auto py-20"
    >
      <div className="space-y-32">
        {/* Mission */}
        <section className="text-center space-y-10">
          <div className="inline-flex items-center gap-3 px-5 py-2 bg-secondary/5 text-secondary rounded-full text-[10px] font-black uppercase tracking-[0.3em] border border-secondary/10">
            <ShieldCheck className="w-4 h-4" /> Visi & Misi Kami
          </div>
          <h2 className="text-5xl md:text-7xl font-serif font-black text-primary tracking-tight leading-[1.1]">
            Gotong Royong <span className="text-secondary italic font-light serif text-[0.95em]">Modern</span> <br /> 
            Untuk Surabaya.
          </h2>
          <p className="text-xl text-emerald-900/50 leading-relaxed max-w-2xl mx-auto font-light italic">
            EcoCare adalah platform yang menjembatani kepedulian warga dengan aksi nyata. Kami percaya bahwa perubahan besar dimulai dari kontribusi kecil yang terorganisir dengan transparan.
          </p>
        </section>

        {/* Strategy Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {[
            { title: "Transparansi", desc: "Setiap aliran dana dan aksi dapat dipantau langsung oleh publik secara real-time.", icon: <TrendingUp className="w-6 h-6 text-emerald-600" />, color: "bg-emerald-50/50" },
            { title: "Efisiensi", desc: "Menghilangkan hambatan birokrasi agar bantuan tepat sasaran dan berdampak cepat.", icon: <TrendingUp className="w-6 h-6 text-amber-600" />, color: "bg-amber-50/50" },
            { title: "Integritas", desc: "Menjaga kepercayaan warga Surabaya dengan laporan akuntabel dan jujur.", icon: <ShieldCheck className="w-6 h-6 text-secondary" />, color: "bg-emerald-100/50" }
          ].map((item, idx) => (
            <div key={idx} className="p-10 bg-white rounded-[2.5rem] border border-emerald-50 shadow-elegant hover:shadow-ambient transition-all duration-500 group">
              <div className={`w-16 h-16 ${item.color} rounded-2xl flex items-center justify-center mb-10 group-hover:scale-110 transition-transform duration-500 shadow-sm border border-white`}>
                {item.icon}
              </div>
              <h4 className="text-2xl font-serif font-bold text-primary mb-4">{item.title}</h4>
              <p className="text-sm text-emerald-900/40 leading-relaxed font-light">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Story Section */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center py-20 border-t border-emerald-50">
          <div className="space-y-10">
            <div className="space-y-6">
              <h3 className="text-4xl font-serif font-black text-primary leading-tight">Sejarah Singkat <br /> EcoCare</h3>
              <p className="text-emerald-900/50 leading-relaxed font-light text-lg italic opacity-80">
                Lahir dari inisiatif pemuda Surabaya pada tahun 2026, EcoCare awalnya hanya sebuah grup komunikasi kecil yang berfokus pada kebersihan taman kota. Kini, kami telah tumbuh menjadi ekosistem aksi sosial terbesar di Jawa Timur.
              </p>
              <p className="text-emerald-900/50 leading-relaxed font-light">
                Kami berkomitmen untuk terus berinovasi menggunakan teknologi demi menciptakan Surabaya yang lebih hijau, cerdas, dan manusiawi bagi setiap warganya.
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-6">
              <div className="p-8 bg-emerald-50/30 rounded-[2rem] border border-emerald-50 shadow-sm text-center">
                <div className="text-5xl font-serif font-black text-secondary mb-2 italic">12K+</div>
                <p className="text-[10px] font-black text-emerald-900/30 uppercase tracking-[0.2em]">Donatur Setia</p>
              </div>
              <div className="p-8 bg-emerald-50/30 rounded-[2rem] border border-emerald-50 shadow-sm text-center">
                <div className="text-5xl font-serif font-black text-primary mb-2 italic">250+</div>
                <p className="text-[10px] font-black text-emerald-900/30 uppercase tracking-[0.2em]">Proyek Selesai</p>
              </div>
            </div>
          </div>
          <div className="relative">
            <div className="absolute inset-0 bg-secondary/10 rounded-[3.5rem] rotate-6 translate-x-4 translate-y-4" />
            <div className="relative rounded-[3.5rem] overflow-hidden shadow-elegant-high transition-all duration-700 hover:rotate-0 hover:scale-[1.02]">
              <img 
                src="https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=80&w=800" 
                className="w-full h-[600px] object-cover" 
                alt="Team Collaborating" 
              />
            </div>
          </div>
        </section>
      </div>
    </motion.div>
  );
}

function ProfilePage({ user }: { user: User | null }) {
  const [donations, setDonations] = useState<any[]>([]);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchHistory = async () => {
      setLoading(true);
      try {
        // This is a simplified approach. In a real app, you might want to use collectionGroup queries 
        // if your indexes allow it, or maintain a user-specific activity collection.
        // For now, we'll implement it by scanning the relevant collections.
        
        // Fetch User Donations (Note: This assumes a simple structure or needs a collectionGroup index)
        const campaignsSnap = await getDocs(collection(db, 'campaigns'));
        const allDonations: any[] = [];
        
        for (const campDoc of campaignsSnap.docs) {
          const donsSnap = await getDocs(query(collection(db, 'campaigns', campDoc.id, 'donations'), where('userId', '==', user.uid)));
          donsSnap.forEach(d => allDonations.push({ ...d.data(), campaignTitle: campDoc.data().title, id: d.id }));
        }
        setDonations(allDonations.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)));

        // Fetch User Volunteer Registrations
        const volunteerOpsSnap = await getDocs(collection(db, 'volunteer_opportunities'));
        const allRegs: any[] = [];
        
        for (const opDoc of volunteerOpsSnap.docs) {
          const regsSnap = await getDocs(query(collection(db, 'volunteer_opportunities', opDoc.id, 'registrations'), where('userId', '==', user.uid)));
          regsSnap.forEach(r => allRegs.push({ ...r.data(), opTitle: opDoc.data().title, id: r.id }));
        }
        setRegistrations(allRegs.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)));

      } catch (error) {
        console.error("Error fetching history:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [user]);

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-6 text-slate-400">
          <UserIcon className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold text-primary mb-2">Silakan Login</h2>
        <p className="text-slate-500 max-w-sm">Anda harus masuk ke akun Anda untuk melihat profil dan riwayat aktivitas.</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto"
    >
      {/* Header Profil */}
      <div className="bg-white rounded-[2rem] p-8 md:p-12 shadow-ambient border border-slate-100 mb-12 flex flex-col md:flex-row items-center gap-8">
        <div className="relative group">
          <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-emerald-50 shadow-inner">
            <img 
              src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName || user.email}&background=059669&color=fff`} 
              className="w-full h-full object-cover" 
              alt={user.displayName || "User"} 
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="absolute -bottom-2 -right-2 bg-secondary text-white p-2 rounded-full shadow-lg">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>
        
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-3xl font-black text-primary mb-1">{user.displayName || "Warga Surabaya"}</h1>
          <p className="text-slate-500 font-medium mb-4">{user.email}</p>
          <div className="flex flex-wrap justify-center md:justify-start gap-3">
            <div className="px-4 py-2 bg-emerald-50 text-secondary text-xs font-bold rounded-full">
              Pahlawan Lingkungan
            </div>
            <div className="px-4 py-2 bg-slate-50 text-slate-500 text-xs font-bold rounded-full">
              ID: {user.uid.substring(0, 8)}
            </div>
          </div>
        </div>
        
        <div className="flex gap-4 md:flex-col lg:flex-row">
          <div className="text-center p-4 bg-slate-50 rounded-2xl min-w-[100px]">
            <p className="text-2xl font-black text-primary">{donations.length}</p>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Donasi</p>
          </div>
          <div className="text-center p-4 bg-slate-50 rounded-2xl min-w-[100px]">
            <p className="text-2xl font-black text-primary">{registrations.length}</p>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Aksi</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Riwayat Donasi */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-100 rounded-lg">
                <Heart className="w-5 h-5 text-secondary" />
              </div>
              <h3 className="text-xl font-bold text-primary">Riwayat Donasi</h3>
            </div>
            <span className="text-xs font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-full">{donations.length} Transaksi</span>
          </div>
          
          <div className="space-y-4">
            {loading ? (
              <div className="p-12 text-center text-slate-400 font-medium">Memuat data...</div>
            ) : donations.length > 0 ? (
              donations.map((don) => (
                <div key={don.id} className="bg-white p-6 rounded-[2rem] border border-emerald-50 shadow-sm hover:shadow-elegant transition-all group overflow-hidden relative">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50/30 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:bg-emerald-100/40 transition-colors" />
                  
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className="font-bold text-primary text-base line-clamp-1 mb-1 group-hover:text-secondary transition-colors">{don.campaignTitle}</h4>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                            ID: {don.id}
                          </span>
                          <span className="text-[9px] font-black uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                            {don.paymentMethod?.toUpperCase() || 'QRIS'}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-secondary font-black text-lg block">Rp {don.amount?.toLocaleString()}</span>
                        <span className="text-[10px] font-bold text-slate-300 uppercase tracking-tighter">
                          {don.createdAt?.toDate().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                      </div>
                    </div>
                    
                    <div className="pt-4 border-t border-emerald-50/50">
                      <p className="text-sm text-emerald-900/60 leading-relaxed font-light italic opacity-80">
                        "{don.message || 'Berbagi tanpa batas, berdampak selamanya.'}"
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-slate-50 border-2 border-dashed border-slate-200 p-8 rounded-[2rem] text-center">
                <Heart className="w-8 h-8 text-slate-200 mx-auto mb-3" />
                <p className="text-slate-400 text-sm font-medium">Belum ada donasi yang dilakukan.</p>
                <button 
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="mt-4 text-xs font-bold text-secondary hover:underline"
                >
                  Mulai donasi sekarang
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Riwayat Relawan */}
        <section>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-primary">Registrasi Relawan</h3>
          </div>

          <div className="space-y-4">
            {loading ? (
              <div className="p-12 text-center text-slate-400 font-medium">Memuat data...</div>
            ) : registrations.length > 0 ? (
              registrations.map((reg) => (
                <div key={reg.id} className="bg-white p-5 rounded-3xl border border-slate-50 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="font-bold text-primary text-sm line-clamp-1">{reg.opTitle}</h4>
                    <div className="px-2 py-1 bg-blue-50 text-blue-600 text-[10px] font-black uppercase rounded-lg">
                      {reg.status}
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-slate-500 font-medium">"{reg.skills?.join(', ') || 'General'}"</p>
                    <p className="text-[10px] font-bold text-slate-300 uppercase">
                      {reg.registeredAt?.toDate().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-slate-50 border-2 border-dashed border-slate-200 p-8 rounded-3xl text-center">
                <p className="text-slate-400 text-sm font-medium">Belum ada pendaftaran relawan.</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </motion.div>
  );
}

function DonationForm({ campaign, user, onSuccess }: { campaign: any, user: any, onSuccess: () => void }) {
  const [step, setStep] = useState<'amount' | 'payment' | 'success'>('amount');
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [transactionId, setTransactionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const paymentMethods = [
    { id: 'qris', name: 'QRIS / E-Wallet', icon: <QrCode className="w-5 h-5 text-secondary" /> },
    { id: 'gopay', name: 'GoPay', icon: <img src="https://upload.wikimedia.org/wikipedia/commons/8/86/Gopay_logo.svg" className="w-8 h-8 object-contain" alt="" referrerPolicy="no-referrer" /> },
    { id: 'ovo', name: 'OVO', icon: <img src="https://upload.wikimedia.org/wikipedia/commons/e/eb/Logo_ovo_purple.svg" className="w-8 h-8 object-contain" alt="" referrerPolicy="no-referrer" /> },
    { id: 'bca', name: 'BCA Virtual Account', icon: <div className="p-1 bg-blue-50 rounded text-[10px] font-bold text-blue-800">BCA</div> },
  ];

  const handleNextToPayment = (e: FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      setError("Masukkan jumlah donasi yang valid.");
      return;
    }
    setError(null);
    setStep('payment');
  };

  const handleProcessPayment = async () => {
    if (!paymentMethod) {
      setError("Pilih metode pembayaran.");
      return;
    }
    
    setError(null);
    setIsLoading(true);

    try {
      const donationAmount = Number(amount);
      const batch = writeBatch(db);
      
      const donationRef = doc(collection(db, 'campaigns', campaign.id, 'donations'));
      setTransactionId(donationRef.id);
      batch.set(donationRef, {
        amount: donationAmount,
        campaignId: campaign.id,
        userId: user.uid,
        paymentMethod: paymentMethod,
        message: message.trim(),
        createdAt: serverTimestamp(),
      });

      const campaignRef = doc(db, 'campaigns', campaign.id);
      batch.update(campaignRef, {
        collected: increment(donationAmount),
        updatedAt: serverTimestamp(),
      });

      await batch.commit();

      // Send notification
      await addDoc(collection(db, 'notifications'), {
        title: "Donasi Berhasil!",
        message: `Terima kasih! Donasi sebesar Rp ${donationAmount.toLocaleString()} untuk ${campaign.title} telah kami terima.`,
        type: "success",
        isRead: false,
        userId: user.uid,
        createdAt: serverTimestamp()
      });

      setStep('success');
    } catch (err: any) {
      setError("Gagal memproses donasi. Silakan coba lagi.");
      handleFirestoreError(err, OperationType.WRITE, `campaigns/${campaign.id}/donations`);
    } finally {
      setIsLoading(false);
    }
  };

  if (step === 'success') {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center text-center space-y-4 py-4"
      >
        <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center animate-bounce">
          <CheckCircle2 className="w-8 h-8 text-secondary" />
        </div>
        <div className="space-y-1">
          <h3 className="text-xl font-black text-primary">Terima Kasih!</h3>
          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            Donasi Anda sebesar <span className="font-bold text-primary">Rp {Number(amount).toLocaleString()}</span> telah berhasil diterima.
          </p>
          {transactionId && (
            <div className="mt-4 p-2 bg-slate-50 rounded-lg border border-slate-100 inline-block">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">ID Transaksi</span>
              <span className="text-xs font-mono font-bold text-slate-600">{transactionId}</span>
            </div>
          )}
        </div>
        <div className="pt-4 w-full">
          <button 
            onClick={onSuccess}
            className="w-full py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-all shadow-lg text-sm"
          >
            Selesai
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Flow Progress */}
      <div className="flex items-center gap-2 mb-6">
        <div className={`h-1 flex-grow rounded-full ${step === 'amount' ? 'bg-secondary' : 'bg-secondary/40'}`} />
        <div className={`h-1 flex-grow rounded-full ${step === 'payment' ? 'bg-secondary' : 'bg-slate-100'}`} />
      </div>

      {error && (
        <div className="p-3 bg-red-50 text-red-600 rounded-xl flex items-start gap-3 text-xs font-medium">
          <CircleAlert className="w-4 h-4 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {step === 'amount' ? (
        <form onSubmit={handleNextToPayment} className="space-y-4">
          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-400 block ml-1">Pilih Nominal</label>
            <div className="grid grid-cols-2 gap-2">
              {['50000', '100000', '250000', '500000'].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAmount(val)}
                  className={`py-3 px-2 rounded-xl font-black text-sm transition-all border-2 flex items-center justify-center
                    ${amount === val ? 'bg-secondary border-secondary text-white shadow-md shadow-secondary/10' : 'bg-white border-slate-50 text-slate-600 hover:border-secondary/30'}`}
                >
                  Rp {Number(val).toLocaleString()}
                </button>
              ))}
            </div>
            
            <div className="space-y-2 pt-1">
              <label className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-400 block ml-1">Atau Nominal Sendiri</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-slate-300 text-lg">Rp</span>
                <input 
                  required
                  type="number" 
                  placeholder="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-secondary transition-all font-black text-xl text-primary placeholder:text-slate-200"
                />
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <label className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-400 block ml-1">Pesan (Opsional)</label>
              <textarea 
                placeholder="Tulis pesan penyemangat..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={500}
                className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-secondary transition-all text-sm text-primary placeholder:text-slate-300 resize-none h-24"
              />
            </div>
          </div>

          <button 
            type="submit"
            className="w-full py-4 bg-secondary text-white rounded-2xl font-black text-base shadow-lg shadow-secondary/10 hover:bg-secondary/90 transition-all active:scale-95 mt-2 group"
          >
            Lanjut Pembayaran
            <ArrowRight className="inline-block ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>
      ) : (
        <div className="space-y-4">
          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-400 block ml-1">Metode Pembayaran</label>
            <div className="space-y-1.5">
              {paymentMethods.map((method) => (
                <button
                  key={method.id}
                  onClick={() => setPaymentMethod(method.id)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border-2 transition-all group
                    ${paymentMethod === method.id ? 'bg-emerald-50 border-secondary' : 'bg-white border-slate-50 hover:border-emerald-100'}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center shadow-sm">
                      {method.icon}
                    </div>
                    <span className={`font-bold text-xs ${paymentMethod === method.id ? 'text-primary' : 'text-slate-600'}`}>
                      {method.name}
                    </span>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all
                    ${paymentMethod === method.id ? 'bg-secondary border-secondary' : 'bg-slate-100 border-slate-100'}`}>
                    {paymentMethod === method.id && <ChevronRight className="w-3 h-3 text-white" />}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-400">Total Donasi</span>
              <span className="text-lg font-black text-primary">Rp {Number(amount).toLocaleString()}</span>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => setStep('amount')}
                className="flex-shrink-0 p-4 bg-slate-50 text-slate-500 rounded-xl font-bold hover:bg-slate-100 transition-all"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button 
                disabled={isLoading}
                onClick={handleProcessPayment}
                className="flex-grow py-4 bg-secondary text-white rounded-xl font-black text-base shadow-lg shadow-secondary/10 hover:bg-secondary/90 transition-all active:scale-95 disabled:opacity-50"
              >
                {isLoading ? 'Memproses...' : 'Bayar Sekarang'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function VolunteerCard({ opportunity, onRegister }: { opportunity: any, onRegister: () => void, key?: any }) {
  const progress = (opportunity.registeredCount / opportunity.spots) * 100;
  
  return (
    <motion.div 
      whileHover={{ y: -6 }}
      className="bg-white rounded-[2rem] p-10 shadow-elegant hover:shadow-ambient border border-emerald-50 flex flex-col h-full group transition-all duration-500"
    >
      <div className="flex justify-between items-start mb-8">
        <div className="px-4 py-1.5 bg-secondary/5 text-secondary text-[9px] font-black uppercase tracking-[0.25em] rounded-full border border-secondary/10">
          {opportunity.category}
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={(e) => { e.stopPropagation(); handleShare(opportunity.title, opportunity.description); }}
            className="p-2.5 hover:bg-emerald-50 text-emerald-900/30 hover:text-secondary rounded-full transition-all border border-transparent hover:border-emerald-100"
            title="Bagikan"
          >
            <Share2 className="w-3.5 h-3.5" />
          </button>
          <div className="flex items-center gap-1.5 text-[9px] font-bold text-emerald-900/20 uppercase tracking-[0.2em]">
            <TrendingUp className="w-3.5 h-3.5 opacity-30" />
            {opportunity.date}
          </div>
        </div>
      </div>
      
      <h4 className="text-2xl font-serif font-bold mb-4 group-hover:text-secondary transition-colors leading-tight text-primary">{opportunity.title}</h4>
      <p className="text-sm text-emerald-900/50 mb-10 flex-grow leading-relaxed line-clamp-3 font-light italic">{opportunity.description}</p>
      
      <div className="space-y-8">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-50/50 rounded-2xl text-emerald-900/40 border border-emerald-100/50">
            <MapIcon className="w-4 h-4" />
          </div>
          <span className="text-xs font-semibold text-emerald-900/70 tracking-tight">{opportunity.location}</span>
        </div>
        
        <div className="space-y-4 pt-8 border-t border-emerald-50">
          <div className="flex justify-between items-end text-[9px] font-black uppercase tracking-[0.2em]">
            <span className="text-emerald-900/30"><span className="text-emerald-deep font-black">{opportunity.registeredCount}</span> Relawan Terdaftar</span>
            <span className="text-emerald-900/30">{opportunity.spots - opportunity.registeredCount} Slot Terbuka</span>
          </div>
          <div className="w-full bg-emerald-50 h-2 rounded-full overflow-hidden p-[1px]">
            <motion.div 
              initial={{ width: 0 }}
              whileInView={{ width: `${Math.min(100, progress)}%` }}
              viewport={{ once: true }}
              transition={{ duration: 1.5, ease: "circOut" }}
              className="h-full bg-primary rounded-full shadow-sm" 
            />
          </div>
        </div>
        
        <button 
          onClick={onRegister}
          className="w-full py-4.5 bg-primary text-white rounded-2xl font-bold text-xs uppercase tracking-[0.25em] shadow-ambient hover:bg-emerald-deep transition-all active:scale-95"
        >
          Ambil Peran
        </button>
      </div>
    </motion.div>
  );
}

function VolunteerRegistrationForm({ opportunity, user, onSuccess }: { opportunity: any, user: any, onSuccess: () => void }) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const batch = writeBatch(db);
      
      const regRef = doc(collection(db, 'volunteer_opportunities', opportunity.id, 'registrations'));
      batch.set(regRef, {
        opportunityId: opportunity.id,
        userId: user.uid,
        userName: user.displayName || user.email,
        reason,
        status: 'pending',
        createdAt: serverTimestamp(),
      });

      const opRef = doc(db, 'volunteer_opportunities', opportunity.id);
      batch.update(opRef, {
        registeredCount: increment(1),
        updatedAt: serverTimestamp(),
      });

      await batch.commit();
      
      // Send notification
      await addDoc(collection(db, 'notifications'), {
        title: "Pendaftaran Relawan Berhasil!",
        message: `Anda telah terdaftar sebagai relawan untuk ${opportunity.title}. Tunggu konfirmasi selanjutnya.`,
        type: "success",
        isRead: false,
        userId: user.uid,
        createdAt: serverTimestamp()
      });

      onSuccess();
    } catch (err: any) {
      setError(err.message);
      handleFirestoreError(err, OperationType.WRITE, `volunteer_opportunities/${opportunity.id}/registrations`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-4 bg-red-50 text-red-600 rounded-xl flex items-start gap-3 text-sm font-medium">
          <CircleAlert className="w-5 h-5 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <div className="space-y-2">
        <label className="text-sm font-bold text-slate-700 ml-1">Mengapa Anda ingin bergabung?</label>
        <textarea 
          required
          rows={4}
          placeholder="Ceritakan motivasi singkat Anda..."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="w-full p-4 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-secondary transition-all resize-none"
        />
      </div>

      <div className="bg-emerald-50 p-4 rounded-xl text-xs text-emerald-800 leading-relaxed">
        <strong>Catatan:</strong> Pendaftaran Anda akan ditinjau oleh panitia. Pastikan data profil Anda sudah lengkap dan benar.
      </div>

      <button 
        disabled={isLoading}
        type="submit"
        className="w-full py-4 bg-secondary text-white rounded-xl font-bold text-lg shadow-ambient hover:bg-secondary/90 transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100 mt-4"
      >
        {isLoading ? 'Mengirim Lamaran...' : 'Kirim Pendaftaran'}
      </button>
    </form>
  );
}

export default function App() {
  return (
    <Router>
      <EcoCareApp />
    </Router>
  );
}
