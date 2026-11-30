import React, { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User as FirebaseUser } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import { MessageCircle, Volume2, VolumeX } from 'lucide-react';
import { motion, MotionConfig } from 'motion/react';
import { AdminDashboard } from './components/AdminDashboard';
import { CartDrawer } from './components/CartDrawer';
import { ClientPortal } from './components/ClientPortal';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { LibrarySection } from './components/LibrarySection';
import { Navbar } from './components/Navbar';
import { ProductsCatalog } from './components/ProductsCatalog';
import { ServicesSection } from './components/ServicesSection';
import { SmartSearchBar } from './components/SmartSearchBar';
import {
  DEFAULT_SITE_SETTINGS,
  INITIAL_ARTICLES,
  INITIAL_PRODUCTS,
} from './data/seedData';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  OWNER_EMAIL,
  testFirestoreConnection,
} from './lib/firebase';
import {
  ensureSeedDataAsAdmin,
  saveSiteSettings,
  upsertCustomerProfile,
} from './lib/firestoreService';
import {
  ActiveView,
  Article,
  CartItem,
  CustomerProfile,
  Language,
  Product,
  SiteSettings,
} from './types';

export default function App() {
  const [lang, setLang] = useState<Language>('ar');
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [portalTab, setPortalTab] = useState<'orders' | 'consultations' | 'chat' | 'profile'>('orders');

  // Voice Welcome State
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [hasPlayedWelcome, setHasPlayedWelcome] = useState(false);

  // Auth & Role State
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState('');
  const [customerProfile, setCustomerProfile] = useState<CustomerProfile | null>(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  // Public Data State
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [articles, setArticles] = useState<Article[]>(INITIAL_ARTICLES);

  // Modals & Drawers
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('islam_agro_cart');
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProductModal, setSelectedProductModal] = useState<Product | null>(null);
  const [selectedArticleModal, setSelectedArticleModal] = useState<Article | null>(null);

  // تشغيل الصوت الترحيبي تلقائياً أو مع أول لمسة/ضغطة على الصفحة
  useEffect(() => {
    const audio = new Audio('/welcome.mp3');
    audioRef.current = audio;

    audio.onplay = () => setIsPlayingAudio(true);
    audio.onended = () => setIsPlayingAudio(false);
    audio.onpause = () => setIsPlayingAudio(false);

    const tryPlayWelcome = () => {
      if (hasPlayedWelcome || !audioRef.current) return;
      audioRef.current
        .play()
        .then(() => {
          setHasPlayedWelcome(true);
          window.removeEventListener('click', tryPlayWelcome);
          window.removeEventListener('touchstart', tryPlayWelcome);
          window.removeEventListener('scroll', tryPlayWelcome);
        })
        .catch(() => {
          // المتصفح ينتظر أول لمسة من المستخدم لتشغيل الصوت
        });
    };

    tryPlayWelcome();
    window.addEventListener('click', tryPlayWelcome, { passive: true });
    window.addEventListener('touchstart', tryPlayWelcome, { passive: true });
    window.addEventListener('scroll', tryPlayWelcome, { passive: true });

    return () => {
      window.removeEventListener('click', tryPlayWelcome);
      window.removeEventListener('touchstart', tryPlayWelcome);
      window.removeEventListener('scroll', tryPlayWelcome);
      audio.pause();
    };
  }, [hasPlayedWelcome]);

  const toggleWelcomeAudio = () => {
    if (!audioRef.current) return;
    if (isPlayingAudio) {
      audioRef.current.pause();
    } else {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
      setHasPlayedWelcome(true);
    }
  };

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem('islam_agro_cart', JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart]);

  useEffect(() => {
    testFirestoreConnection();

    const unsubSettings = onSnapshot(
      doc(db, 'site_settings', 'main'),
      (snap) => {
        if (snap.exists()) {
          setSettings(snap.data() as SiteSettings);
        }
      },
      (err) => {
        console.warn('Site settings read fallback:', err.message);
      }
    );

    const unsubProducts = onSnapshot(
      collection(db, 'products'),
      (snap) => {
        if (!snap.empty) {
          setProducts(snap.docs.map((d) => d.data() as Product));
        }
      },
      (err) => {
        console.warn('Products read fallback:', err.message);
      }
    );

    const unsubArticles = onSnapshot(
      collection(db, 'articles'),
      (snap) => {
        if (!snap.empty) {
          setArticles(snap.docs.map((d) => d.data() as Article));
        }
      },
      (err) => {
        console.warn('Articles read fallback:', err.message);
      }
    );

    return () => {
      unsubSettings();
      unsubProducts();
      unsubArticles();
    };
  }, []);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setIsAdmin(false);
        setCustomerProfile(null);
        setUnreadNotifications(0);
        return;
      }

      let adminFlag = Boolean(
        user.emailVerified && user.email?.toLowerCase() === OWNER_EMAIL.toLowerCase()
      );
      if (!adminFlag) {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', user.uid));
          if (adminSnap.exists()) adminFlag = true;
        } catch {
          adminFlag = false;
        }
      }
      setIsAdmin(adminFlag);

      if (adminFlag) {
        ensureSeedDataAsAdmin().catch((e) => console.error(e));
      }

      if (user.emailVerified && user.email) {
        try {
          const custSnap = await getDoc(doc(db, 'customers', user.uid));
          if (!custSnap.exists()) {
            await upsertCustomerProfile({
              uid: user.uid,
              name: user.displayName || user.email.split('@')[0],
              email: user.email,
            });
          } else {
            setCustomerProfile(custSnap.data() as CustomerProfile);
          }
        } catch {
          // Non-fatal profile check
        }
      }
    });

    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!firebaseUser) return;

    const unsubCust = onSnapshot(
      doc(db, 'customers', firebaseUser.uid),
      (snap) => {
        if (snap.exists()) setCustomerProfile(snap.data() as CustomerProfile);
      },
      (err) => handleFirestoreError(err, OperationType.GET, `customers/${firebaseUser.uid}`)
    );

    const ntfQ = query(
      collection(db, 'notifications'),
      where('userId', '==', firebaseUser.uid),
      where('isRead', '==', false)
    );
    const unsubNtf = onSnapshot(
      ntfQ,
      (snap) => setUnreadNotifications(snap.size),
      (err) => handleFirestoreError(err, OperationType.LIST, 'notifications')
    );

    return () => {
      unsubCust();
      unsubNtf();
    };
  }, [firebaseUser]);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Sign-in failed';
      setAuthError(
        lang === 'ar'
          ? 'تعذر إتمام تسجيل الدخول. تأكد من السماح للنوافذ المنبثقة وحاول مرة أخرى.'
          : `Sign-in was interrupted: ${msg}`
      );
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    if (activeView === 'admin') setActiveView('home');
  };

  const handleNavigate = (view: ActiveView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (product: Product, packSize: string, qty: number) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.product.id === product.id && item.packSize === packSize
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + qty };
        return next;
      }
      return [...prev, { product, packSize, qty }];
    });
  };

  const handleUpdateQty = (productId: string, packSize: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId && item.packSize === packSize
            ? { ...item, qty: item.qty + delta }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const handleRemoveCartItem = (productId: string, packSize: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.product.id === productId && item.packSize === packSize))
    );
  };

  const handleUploadPortrait = async (dataUrl: string) => {
    const updated: SiteSettings = { ...settings, portraitUrl: dataUrl };
    setSettings(updated);
    await saveSiteSettings(updated);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const whatsappFloatHref = `https://wa.me/201102655375?text=${encodeURIComponent(
    'السلام عليكم يا باشمهندس إسلام، كنت محتاج استشارة زراعية أو طلب منتجات من المنصة'
  )}`;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#F8F9F7] text-[#111C17]">
        <Navbar
          activeView={activeView}
          onNavigate={handleNavigate}
          lang={lang}
          isAdmin={isAdmin}
          isLoggedIn={Boolean(firebaseUser)}
          unreadNotifications={unreadNotifications}
        />

        <SmartSearchBar
          products={products}
          articles={articles}
          lang={lang}
          onToggleLang={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
          cartCount={cartCount}
          onOpenCart={() => setCartOpen(true)}
          onSelectProduct={(p) => setSelectedProductModal(p)}
          onSelectArticle={(a) => setSelectedArticleModal(a)}
          onNavigate={handleNavigate}
          isAdmin={isAdmin}
          userEmail={firebaseUser?.email}
          onSignIn={handleSignIn}
        />

        {authError && (
          <div className="bg-red-50 border-b border-red-200 px-4 py-2.5 text-center text-xs sm:text-sm text-red-800 no-print">
            {authError}
          </div>
        )}

        <main className="flex-1">
          {activeView === 'home' && (
            <>
              <HeroSection
                settings={settings}
                lang={lang}
                isAdmin={isAdmin}
                onNavigate={handleNavigate}
                onDirectContact={() => {
                  if (firebaseUser) {
                    setPortalTab('chat');
                    handleNavigate('portal');
                  } else {
                    handleNavigate('services');
                  }
                }}
                onUploadPortrait={isAdmin ? handleUploadPortrait : undefined}
              />

              <ProductsCatalog
                products={products}
                lang={lang}
                onAddToCart={handleAddToCart}
                selectedProductModal={selectedProductModal}
                onOpenProductModal={setSelectedProductModal}
                compactPreview
                onViewAll={() => handleNavigate('products')}
              />

              <ServicesSection
                lang={lang}
                settings={settings}
                userId={firebaseUser?.uid || null}
                userName={customerProfile?.name || firebaseUser?.displayName || null}
                onRequireSignIn={handleSignIn}
                onOpenChat={() => {
                  setPortalTab('chat');
                  handleNavigate('portal');
                }}
              />

              <LibrarySection
                articles={articles}
                products={products}
                lang={lang}
                selectedArticleModal={selectedArticleModal}
                onOpenArticleModal={setSelectedArticleModal}
                onSelectProduct={(p) => setSelectedProductModal(p)}
                compactPreview
                onViewAll={() => handleNavigate('library')}
              />
            </>
          )}

          {activeView === 'products' && (
            <ProductsCatalog
              products={products}
              lang={lang}
              onAddToCart={handleAddToCart}
              selectedProductModal={selectedProductModal}
              onOpenProductModal={setSelectedProductModal}
            />
          )}

          {activeView === 'services' && (
            <ServicesSection
              lang={lang}
              settings={settings}
              userId={firebaseUser?.uid || null}
              userName={customerProfile?.name || firebaseUser?.displayName || null}
              onRequireSignIn={handleSignIn}
              onOpenChat={() => {
                setPortalTab('chat');
                handleNavigate('portal');
              }}
            />
          )}

          {activeView === 'library' && (
            <LibrarySection
              articles={articles}
              products={products}
              lang={lang}
              selectedArticleModal={selectedArticleModal}
              onOpenArticleModal={setSelectedArticleModal}
              onSelectProduct={(p) => {
                setSelectedProductModal(p);
                handleNavigate('products');
              }}
            />
          )}

          {activeView === 'portal' && (
            <ClientPortal
              lang={lang}
              settings={settings}
              userId={firebaseUser?.uid || null}
              userName={firebaseUser?.displayName || null}
              userEmail={firebaseUser?.email || null}
              customerProfile={customerProfile}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
              initialTab={portalTab}
            />
          )}

          {activeView === 'admin' && (
            <AdminDashboard
              lang={lang}
              isAdmin={isAdmin}
              userId={firebaseUser?.uid || null}
              userEmail={firebaseUser?.email || null}
              userName={firebaseUser?.displayName || null}
              settings={settings}
              products={products}
              articles={articles}
              onSignIn={handleSignIn}
            />
          )}
        </main>

        <Footer lang={lang} settings={settings} onNavigate={handleNavigate} />

        {/* زر التحكم في الصوت الترحيبي العائم */}
        <motion.button
          type="button"
          onClick={toggleWelcomeAudio}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          title={lang === 'ar' ? 'تشغيل / إيقاف الصوت الترحيبي' : 'Toggle Welcome Voice'}
          className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-[#0D281D]/95 text-[#F0D38E] border border-[#D9B66C]/60 shadow-xl backdrop-blur-md cursor-pointer"
        >
          {isPlayingAudio ? (
            <>
              <Volume2 className="w-4 h-4 text-[#D9B66C] animate-pulse" />
              <span className="text-xs font-bold hidden sm:inline">
                {lang === 'ar' ? 'جاري الترحيب...' : 'Playing...'}
              </span>
            </>
          ) : (
            <>
              <VolumeX className="w-4 h-4 text-[#D9B66C]" />
              <span className="text-xs font-bold hidden sm:inline">
                {lang === 'ar' ? 'الترحيب الصوتي' : 'Welcome Audio'}
              </span>
            </>
          )}
        </motion.button>

        {/* زر واتساب العائم للتواصل السريع */}
        <motion.a
          href={whatsappFloatHref}
          target="_blank"
          rel="noopener noreferrer"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold text-xs sm:text-sm shadow-xl shadow-[#25D366]/30"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="hidden sm:inline">
            {lang === 'ar' ? 'تواصل واتساب' : 'WhatsApp'}
          </span>
        </motion.a>

        <CartDrawer
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          cart={cart}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveCartItem}
          onClearCart={() => setCart([])}
          lang={lang}
          userId={firebaseUser?.uid || null}
          userName={firebaseUser?.displayName || null}
          customerProfile={customerProfile}
          onRequireSignIn={handleSignIn}
          onOrderCreated={() => {
            setPortalTab('orders');
          }}
        />
      </div>
    </MotionConfig>
  );
}