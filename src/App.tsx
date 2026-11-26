import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronDown, LogOut, Menu, X } from 'lucide-react';
import type {
  CategoryItem,
  HomepageConfig,
  NotificationItem,
  PlatformAnnouncement,
  ProviderProfile,
  PublicUser,
  ReviewItem,
} from '../shared/types.ts';
import { calculateDistanceKm, SRI_LANKA_DISTRICTS } from '../shared/sriLankaLocations.ts';
import { apiRequest, setAuthToken } from './lib/api.ts';
import { TascoLogo } from './components/TascoLogo.tsx';
import { HomeView } from './components/HomeView.tsx';
import { ExploreView } from './components/ExploreView.tsx';
import { ProviderProfileView } from './components/ProviderProfileView.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import { RequestServiceModal } from './components/RequestServiceModal.tsx';
import { CustomerDashboard } from './components/CustomerDashboard.tsx';
import { ProviderDashboard } from './components/ProviderDashboard.tsx';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import { SupportAboutView } from './components/SupportAboutView.tsx';
import { PWAInstallButton } from './components/PWAInstallButton.tsx';
import { OfflineIndicator } from './components/OfflineIndicator.tsx';
import type { ProviderCardData } from './components/ProviderCard.tsx';

type AppView =
  | 'home'
  | 'explore'
  | 'provider_profile'
  | 'customer_dashboard'
  | 'provider_dashboard'
  | 'admin_dashboard'
  | 'support';

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Bootstrap marketplace data
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [homepageConfig, setHomepageConfig] = useState<HomepageConfig>({
    heroHeadline: 'Find the right person. Get it done.',
    heroSubheadline:
      'Connect directly with verified electricians, plumbers, photographers, mechanics, cleaners, and designers across Sri Lanka.',
    frequentlyRequested: [
      'Find an electrician',
      'I need a photographer',
      'Find someone to clean my house',
      'I need a vehicle mechanic',
      'Find a graphic designer',
    ],
  });
  const [announcements, setAnnouncements] = useState<PlatformAnnouncement[]>([]);
  const [allProviders, setAllProviders] = useState<ProviderCardData[]>([]);
  const [publicReviews, setPublicReviews] = useState<ReviewItem[]>([]);

  // Auth & session state (token held strictly in memory via api.ts)
  const [currentUser, setCurrentUser] = useState<PublicUser | null>(null);
  const [myProviderProfile, setMyProviderProfile] = useState<ProviderProfile | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  // Auth Modal
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState<
    'login' | 'register_customer' | 'register_provider' | 'admin'
  >('login');

  // Search & Discovery state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('Colombo');
  const [exploreSort, setExploreSort] = useState('recommended');
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);

  // Selected provider & modals
  const [activeProfileProvider, setActiveProfileProvider] = useState<ProviderCardData | null>(null);
  const [recentlyViewed, setRecentlyViewed] = useState<ProviderCardData[]>([]);
  const [requestTargetProvider, setRequestTargetProvider] = useState<ProviderCardData | null>(null);
  const [customerDashTab, setCustomerDashTab] = useState<
    'bookings' | 'messages' | 'favorites' | 'notifications' | 'profile'
  >('bookings');
  const [messageTargetProvider, setMessageTargetProvider] = useState<ProviderCardData | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const loadBootstrap = useCallback(async () => {
    try {
      const [boot, provRes] = await Promise.all([
        apiRequest<{
          categories: CategoryItem[];
          homepageConfig: HomepageConfig;
          announcements: PlatformAnnouncement[];
          publicReviews: ReviewItem[];
        }>('/api/bootstrap'),
        apiRequest<{ providers: ProviderCardData[] }>('/api/providers'),
      ]);
      setCategories(boot.categories);
      setHomepageConfig(boot.homepageConfig);
      setAnnouncements(boot.announcements);
      setPublicReviews(boot.publicReviews);
      setAllProviders(provRes.providers);
    } catch {
      // ignore transient error
    }
  }, []);

  useEffect(() => {
    loadBootstrap();
  }, [loadBootstrap]);

  const refreshMe = useCallback(async () => {
    if (!currentUser) return;
    try {
      const res = await apiRequest<{
        user: PublicUser;
        providerProfile: ProviderProfile | null;
        notifications: NotificationItem[];
      }>('/api/auth/me');
      setCurrentUser(res.user);
      setMyProviderProfile(res.providerProfile);
      setNotifications(res.notifications || []);
    } catch {
      // ignore
    }
  }, [currentUser]);

  function showToast(msg: string) {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 4000);
  }

  function handleAuthSuccess(user: PublicUser, providerProfile: ProviderProfile | null) {
    setCurrentUser(user);
    setMyProviderProfile(providerProfile);
    if (user.role === 'admin') {
      setView('admin_dashboard');
    } else if (user.role === 'provider') {
      setView('provider_dashboard');
    } else {
      apiRequest<{ notifications: NotificationItem[] }>('/api/auth/me')
        .then((res) => setNotifications(res.notifications || []))
        .catch(() => {});
    }
    showToast(`Signed in as ${user.name}`);
  }

  function handleSignOut() {
    setAuthToken(null);
    setCurrentUser(null);
    setMyProviderProfile(null);
    setNotifications([]);
    setAccountMenuOpen(false);
    setView('home');
  }

  function handleSearch(query: string, district?: string) {
    setSearchQuery(query);
    if (typeof district === 'string') setSelectedDistrict(district);
    setSelectedCategory('');
    setExploreSort('recommended');
    setView('explore');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (currentUser && query.trim()) {
      apiRequest<{ recentSearches: string[] }>('/api/account/search-history', {
        method: 'POST',
        body: JSON.stringify({ query: query.trim() }),
      })
        .then((res) =>
          setCurrentUser((prev) => (prev ? { ...prev, recentSearches: res.recentSearches } : prev))
        )
        .catch(() => {});
    }
  }

  function handleBrowseCategory(categoryId: string) {
    setSelectedCategory(categoryId);
    setSearchQuery('');
    setExploreSort('recommended');
    setView('explore');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleViewProfile(provider: ProviderCardData) {
    setActiveProfileProvider(provider);
    setRecentlyViewed((prev) => [provider, ...prev.filter((p) => p.id !== provider.id)].slice(0, 6));
    setView('provider_profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleToggleFavorite(providerId: string) {
    if (!currentUser) {
      setAuthInitialTab('login');
      setAuthModalOpen(true);
      return;
    }
    try {
      const res = await apiRequest<{ favorites: string[] }>(`/api/account/favorites/${providerId}`, {
        method: 'POST',
      });
      setCurrentUser((prev) => (prev ? { ...prev, favorites: res.favorites } : prev));
    } catch {
      // ignore
    }
  }

  async function handleToggleBlock(providerId: string) {
    if (!currentUser) return;
    try {
      const res = await apiRequest<{ blockedProviderIds: string[] }>(
        `/api/account/block/${providerId}`,
        { method: 'POST' }
      );
      setCurrentUser((prev) =>
        prev ? { ...prev, blockedProviderIds: res.blockedProviderIds } : prev
      );
      showToast('Provider block preference updated.');
      loadBootstrap();
      setView('explore');
    } catch {
      // ignore
    }
  }

  function handleMessageProvider(provider: ProviderCardData) {
    if (!currentUser) {
      setAuthInitialTab('login');
      setAuthModalOpen(true);
      return;
    }
    setMessageTargetProvider(provider);
    setCustomerDashTab('messages');
    setView('customer_dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const nearbyProviders = useMemo(() => {
    const distObj = SRI_LANKA_DISTRICTS.find((d) => d.name === selectedDistrict);
    const refLat = userCoords?.lat ?? distObj?.lat ?? 6.9271;
    const refLng = userCoords?.lng ?? distObj?.lng ?? 79.8612;
    return [...allProviders]
      .map((p) => ({
        ...p,
        distanceKm: calculateDistanceKm(refLat, refLng, p.lat, p.lng),
      }))
      .sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
  }, [allProviders, selectedDistrict, userCoords]);

  const featuredProviders = useMemo(
    () =>
      [...allProviders].sort(
        (a, b) =>
          Number(b.isFeatured) - Number(a.isFeatured) ||
          b.ratingAverage - a.ratingAverage
      ),
    [allProviders]
  );

  const unreadNotifications = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#0A0A0A]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single clean wordmark */}
          <button
            type="button"
            onClick={() => {
              setView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A] rounded-lg"
            aria-label="tasco home"
          >
            <TascoLogo size="md" />
          </button>

          {/* Zone 2: 4 concise single-line navigation links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-neutral-600">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('');
                setView('explore');
              }}
              className={`hover:text-[#0A0A0A] transition-colors whitespace-nowrap shrink-0 ${
                view === 'explore' ? 'text-[#0A0A0A] underline underline-offset-4' : ''
              }`}
            >
              Browse Services
            </button>
            <button
              type="button"
              onClick={() => {
                setExploreSort('rating');
                setView('explore');
              }}
              className="hover:text-[#0A0A0A] transition-colors whitespace-nowrap shrink-0"
            >
              Find Professionals
            </button>
            <button
              type="button"
              onClick={() => {
                setView('home');
                setTimeout(() => {
                  document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
                }, 50);
              }}
              className="hover:text-[#0A0A0A] transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => setView('support')}
              className={`hover:text-[#0A0A0A] transition-colors whitespace-nowrap shrink-0 ${
                view === 'support' ? 'text-[#0A0A0A] underline underline-offset-4' : ''
              }`}
            >
              Support
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-2 shrink-0 relative">
            {!currentUser ? (
              <button
                type="button"
                onClick={() => {
                  setAuthInitialTab('login');
                  setAuthModalOpen(true);
                }}
                className="px-4 py-2 text-xs font-semibold text-[#0A0A0A] bg-[#A3E600] hover:bg-[#95D600] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Sign In
              </button>
            ) : (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((o) => !o)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-[#0A0A0A] hover:bg-neutral-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span className="max-w-[120px] truncate">{currentUser.name}</span>
                  {unreadNotifications > 0 && (
                    <span className="font-mono text-[11px] text-[#A3E600] tabular-nums">
                      ({unreadNotifications})
                    </span>
                  )}
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>

                {accountMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white border border-neutral-200 rounded-xl shadow-lg py-1.5 z-50">
                    {currentUser.role !== 'admin' && (
                      <button
                        type="button"
                        onClick={() => {
                          setCustomerDashTab('bookings');
                          setView('customer_dashboard');
                          setAccountMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-medium text-[#0A0A0A] hover:bg-neutral-100"
                      >
                        Customer Dashboard
                      </button>
                    )}
                    {(currentUser.role === 'provider' || myProviderProfile) && (
                      <button
                        type="button"
                        onClick={() => {
                          setView('provider_dashboard');
                          setAccountMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-medium text-[#0A0A0A] hover:bg-neutral-100"
                      >
                        Provider Dashboard
                      </button>
                    )}
                    {currentUser.role === 'customer' && !myProviderProfile && (
                      <button
                        type="button"
                        onClick={() => {
                          setView('provider_dashboard');
                          setAccountMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-medium text-[#3F6212] hover:bg-neutral-100"
                      >
                        Become a Provider
                      </button>
                    )}
                    {currentUser.role === 'admin' && (
                      <button
                        type="button"
                        onClick={() => {
                          setView('admin_dashboard');
                          setAccountMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-medium text-[#0A0A0A] hover:bg-neutral-100"
                      >
                        Admin Console
                      </button>
                    )}
                    <div className="my-1 border-t border-neutral-100" />
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="w-full text-left px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50 inline-flex items-center gap-2"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 text-neutral-700 hover:text-[#0A0A0A] rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-neutral-200 bg-white px-4 py-3 space-y-1">
            <button
              type="button"
              onClick={() => {
                setView('explore');
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left py-2 text-sm font-medium text-[#0A0A0A]"
            >
              Browse Services
            </button>
            <button
              type="button"
              onClick={() => {
                setExploreSort('rating');
                setView('explore');
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left py-2 text-sm font-medium text-[#0A0A0A]"
            >
              Find Professionals
            </button>
            <button
              type="button"
              onClick={() => {
                setView('support');
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left py-2 text-sm font-medium text-[#0A0A0A]"
            >
              Support
            </button>
            <div className="pt-2">
              <PWAInstallButton variant="light" />
            </div>
          </div>
        )}
      </header>

      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 bg-[#0A0A0A] text-white text-xs font-medium px-4 py-2.5 rounded-xl border border-neutral-800 shadow-lg">
          {toastMessage}
        </div>
      )}

      {/* Main View Viewport */}
      <main className="flex-1">
        {view === 'home' && (
          <HomeView
            categories={categories}
            homepageConfig={homepageConfig}
            announcements={announcements}
            featuredProviders={featuredProviders}
            nearbyProviders={nearbyProviders}
            recentlyViewed={recentlyViewed}
            publicReviews={publicReviews}
            currentUser={currentUser}
            selectedDistrict={selectedDistrict}
            onSelectDistrict={setSelectedDistrict}
            onUpdateCoords={setUserCoords}
            onSearch={handleSearch}
            onBrowseCategory={handleBrowseCategory}
            onViewProfile={handleViewProfile}
            onRequestService={(p) => setRequestTargetProvider(p)}
            onToggleFavorite={handleToggleFavorite}
            onOpenBecomeProvider={() => {
              if (currentUser) {
                setView('provider_dashboard');
              } else {
                setAuthInitialTab('register_provider');
                setAuthModalOpen(true);
              }
            }}
          />
        )}

        {view === 'explore' && (
          <ExploreView
            categories={categories}
            currentUser={currentUser}
            initialQuery={searchQuery}
            initialCategory={selectedCategory}
            initialDistrict={selectedDistrict}
            initialSort={exploreSort}
            userCoords={userCoords}
            onUpdateCoords={setUserCoords}
            onToggleFavorite={handleToggleFavorite}
            onViewProfile={handleViewProfile}
            onRequestService={(p) => setRequestTargetProvider(p)}
            onRecordSearch={(q) => {
              if (currentUser) {
                apiRequest('/api/account/search-history', {
                  method: 'POST',
                  body: JSON.stringify({ query: q }),
                }).catch(() => {});
              }
            }}
          />
        )}

        {view === 'provider_profile' && activeProfileProvider && (
          <ProviderProfileView
            providerId={activeProfileProvider.id}
            initialProvider={activeProfileProvider}
            currentUser={currentUser}
            onBack={() => setView('explore')}
            onRequestService={(p) => setRequestTargetProvider(p)}
            onMessageProvider={handleMessageProvider}
            onToggleFavorite={handleToggleFavorite}
            onToggleBlock={handleToggleBlock}
            onRequireAuth={() => {
              setAuthInitialTab('login');
              setAuthModalOpen(true);
            }}
          />
        )}

        {view === 'customer_dashboard' && currentUser && (
          <CustomerDashboard
            user={currentUser}
            allProviders={allProviders}
            notifications={notifications}
            initialTab={customerDashTab}
            initialMessageProvider={messageTargetProvider}
            onUpdateUser={setCurrentUser}
            onRefreshNotifications={refreshMe}
            onViewProfile={handleViewProfile}
            onRequestService={(p) => setRequestTargetProvider(p)}
            onToggleFavorite={handleToggleFavorite}
            onBecomeProvider={() => setView('provider_dashboard')}
          />
        )}

        {view === 'provider_dashboard' && currentUser && (
          <ProviderDashboard
            user={currentUser}
            providerProfile={myProviderProfile}
            categories={categories}
            onProfileUpdated={(profile, updatedUser, newToken) => {
              setMyProviderProfile(profile);
              if (updatedUser) setCurrentUser(updatedUser);
              if (newToken) setAuthToken(newToken);
              loadBootstrap();
            }}
            onRefreshNotifications={refreshMe}
          />
        )}

        {view === 'admin_dashboard' && currentUser?.role === 'admin' && (
          <AdminDashboard onBootstrapRefresh={loadBootstrap} />
        )}

        {view === 'support' && (
          <SupportAboutView
            currentUser={currentUser}
            onRequireAuth={() => {
              setAuthInitialTab('login');
              setAuthModalOpen(true);
            }}
            onExplore={() => setView('explore')}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="bg-[#0A0A0A] text-white border-t border-neutral-800 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <TascoLogo dark size="md" />
              <p className="text-xs text-neutral-400 mt-3 max-w-sm leading-relaxed">
                Find the right person. Get it done. Sri Lanka&apos;s customer-focused marketplace for discovering trusted technicians, tradespeople, and creative specialists.
              </p>
              <div className="mt-4">
                <PWAInstallButton variant="dark" />
              </div>
            </div>
            <div className="space-y-2 text-xs text-neutral-400">
              <p className="font-semibold text-white">Platform</p>
              <button type="button" onClick={() => setView('explore')} className="block hover:text-[#A3E600]">
                Browse Services
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthInitialTab('register_provider');
                  setAuthModalOpen(true);
                }}
                className="block hover:text-[#A3E600]"
              >
                Register as Provider
              </button>
              <button type="button" onClick={() => setView('support')} className="block hover:text-[#A3E600]">
                About & Support
              </button>
            </div>
            <div className="space-y-2 text-xs text-neutral-400">
              <p className="font-semibold text-white">Sri Lanka Desk</p>
              <p>hello@tasco.lk</p>
              <p>Colombo 03, Sri Lanka</p>
              <button
                type="button"
                onClick={() => {
                  setAuthInitialTab('admin');
                  setAuthModalOpen(true);
                }}
                className="block text-neutral-500 hover:text-[#A3E600] pt-1"
              >
                Administrator Access
              </button>
            </div>
          </div>
          <div className="mt-10 pt-6 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
            <span>© {new Date().getFullYear()} tasco. Sri Lanka. All rights reserved.</span>
            <span>Currency: Sri Lankan Rupees (LKR)</span>
          </div>
        </div>
      </footer>

      <AuthModal
        isOpen={authModalOpen}
        initialTab={authInitialTab}
        categories={categories}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
      />

      <RequestServiceModal
        provider={requestTargetProvider}
        currentUser={currentUser}
        onClose={() => setRequestTargetProvider(null)}
        onRequireAuth={() => {
          setRequestTargetProvider(null);
          setAuthInitialTab('login');
          setAuthModalOpen(true);
        }}
        onSubmitted={(req) => {
          showToast(`Request ${req.id} sent to ${req.providerName}`);
          setCustomerDashTab('bookings');
          setView('customer_dashboard');
          refreshMe();
        }}
      />
      <OfflineIndicator />
    </div>
  );
}
