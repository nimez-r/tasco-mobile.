import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, LocateFixed, MapPin, Search, ShieldCheck, Star } from 'lucide-react';
import type {
  CategoryItem,
  HomepageConfig,
  PlatformAnnouncement,
  PublicUser,
  ReviewItem,
} from '../../shared/types.ts';
import { findNearestDistrict, SRI_LANKA_DISTRICTS } from '../../shared/sriLankaLocations.ts';
import { ProviderCard, type ProviderCardData } from './ProviderCard.tsx';

interface HomeViewProps {
  categories: CategoryItem[];
  homepageConfig: HomepageConfig;
  announcements: PlatformAnnouncement[];
  featuredProviders: ProviderCardData[];
  nearbyProviders: ProviderCardData[];
  recentlyViewed: ProviderCardData[];
  publicReviews: ReviewItem[];
  currentUser: PublicUser | null;
  selectedDistrict: string;
  onSelectDistrict: (district: string) => void;
  onUpdateCoords: (coords: { lat: number; lng: number } | null) => void;
  onSearch: (query: string, district?: string) => void;
  onBrowseCategory: (categoryId: string) => void;
  onViewProfile: (provider: ProviderCardData) => void;
  onRequestService: (provider: ProviderCardData) => void;
  onToggleFavorite: (providerId: string) => void;
  onOpenBecomeProvider: () => void;
}

export function HomeView({
  categories,
  homepageConfig,
  announcements,
  featuredProviders,
  nearbyProviders,
  recentlyViewed,
  publicReviews,
  currentUser,
  selectedDistrict,
  onSelectDistrict,
  onUpdateCoords,
  onSearch,
  onBrowseCategory,
  onViewProfile,
  onRequestService,
  onToggleFavorite,
  onOpenBecomeProvider,
}: HomeViewProps) {
  const [searchInput, setSearchInput] = useState('');
  const [locating, setLocating] = useState(false);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSearch(searchInput, selectedDistrict);
  }

  function handleUseMyLocation() {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        onUpdateCoords(coords);
        const nearest = findNearestDistrict(coords.lat, coords.lng);
        onSelectDistrict(nearest.name);
        setLocating(false);
      },
      () => {
        setLocating(false);
      },
      { timeout: 6000 }
    );
  }

  return (
    <div>
      {/* Platform announcement banner (only if active) */}
      {announcements.length > 0 && (
        <div className="bg-[#0A0A0A] text-white border-b border-neutral-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 text-xs flex items-center justify-between gap-4">
            <p className="truncate">
              <span className="text-[#A3E600] font-semibold mr-2">{announcements[0].title}</span>
              <span className="text-neutral-300">{announcements[0].message}</span>
            </p>
            <button
              type="button"
              onClick={() => onSearch('')}
              className="text-[#A3E600] font-medium hover:underline whitespace-nowrap shrink-0"
            >
              Explore now
            </button>
          </div>
        </div>
      )}

      {/* Hero Section with subtle geometric grid backdrop */}
      <section
        className="bg-white border-b border-neutral-200"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(10,10,10,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(10,10,10,0.03) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left Dominant Search Column */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-xs font-medium text-neutral-500">
                Service to your doorsteps · Across 25 districts in Sri Lanka
              </p>
              <h1
                className="font-display font-extrabold text-[#0A0A0A] tracking-tight mt-3 leading-[1.08]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
              >
                {homepageConfig.heroHeadline}
              </h1>
              <p className="text-base text-neutral-600 mt-4 max-w-xl leading-relaxed">
                {homepageConfig.heroSubheadline}
              </p>

              {/* Main Search Form */}
              <form
                onSubmit={handleSearchSubmit}
                className="mt-7 bg-white border border-neutral-300 rounded-2xl p-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
              >
                <div className="flex items-center gap-2.5 px-3 flex-1 min-w-0">
                  <Search className="w-4 h-4 text-neutral-400 shrink-0" />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="What do you need done? (e.g., electrician, photographer)"
                    className="w-full py-2 text-sm text-[#0A0A0A] placeholder:text-neutral-400 focus:outline-none bg-transparent"
                  />
                </div>

                <div className="h-px sm:h-7 sm:w-px bg-neutral-200" />

                <div className="flex items-center gap-1.5 px-2 sm:w-48">
                  <MapPin className="w-4 h-4 text-neutral-400 shrink-0" />
                  <select
                    value={selectedDistrict}
                    onChange={(e) => onSelectDistrict(e.target.value)}
                    aria-label="Select Sri Lanka district"
                    className="w-full py-2 text-sm text-[#0A0A0A] bg-transparent focus:outline-none"
                  >
                    <option value="">All Sri Lanka</option>
                    {SRI_LANKA_DISTRICTS.map((d) => (
                      <option key={d.name} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleUseMyLocation}
                    title="Detect my current district"
                    aria-label="Detect my current district"
                    className="p-1.5 text-neutral-500 hover:text-[#0A0A0A] rounded-lg hover:bg-neutral-100 shrink-0"
                  >
                    <LocateFixed className={`w-4 h-4 ${locating ? 'animate-spin' : ''}`} />
                  </button>
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 text-sm font-semibold text-[#0A0A0A] bg-[#A3E600] hover:bg-[#95D600] rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  Find Services
                </button>
              </form>

              {/* Quick Interactive Search Suggestions */}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-xs text-neutral-500">Popular searches:</span>
                {homepageConfig.frequentlyRequested.slice(0, 5).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => onSearch(item.replace(/^(Find an |Find a |I need an |I need a |Find someone to )/i, ''), selectedDistrict)}
                    className="px-3 py-1 text-xs font-medium text-neutral-700 bg-neutral-100 hover:bg-[#0A0A0A] hover:text-[#A3E600] rounded-lg transition-colors whitespace-nowrap"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {/* Right Editorial Visual Carrier */}
            <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-neutral-200 min-h-[280px] bg-[#0A0A0A]">
              <img
                src="/src/assets/images/hero_tasco_craftsman_1795697181924.jpg"
                alt="Skilled Sri Lankan home technician installing architectural lighting"
                referrerPolicy="no-referrer"
                className="w-full h-full lg:h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-6 text-white">
                <p className="text-xs font-medium text-[#A3E600]">Verified Professionals</p>
                <p className="text-sm font-medium mt-1 leading-snug">
                  Compare profiles, transparent LKR quotations, and verified customer reviews in one place.
                </p>
              </div>
            </div>
          </div>

          {/* Full-width 4-column summary strip directly below hero split */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-10 pt-8 border-t border-neutral-200">
            <div>
              <span className="font-mono font-bold text-xl text-[#0A0A0A] tabular-nums">25 Districts</span>
              <p className="text-xs text-neutral-500 mt-0.5">Island-wide local area discovery</p>
            </div>
            <div>
              <span className="font-mono font-bold text-xl text-[#0A0A0A] tabular-nums">6 Categories</span>
              <p className="text-xs text-neutral-500 mt-0.5">Home, personal, tech, vehicle & creative</p>
            </div>
            <div>
              <span className="font-mono font-bold text-xl text-[#0A0A0A] tabular-nums">LKR Quotes</span>
              <p className="text-xs text-neutral-500 mt-0.5">Clear upfront pricing before confirmation</p>
            </div>
            <div>
              <span className="font-mono font-bold text-xl text-[#0A0A0A] tabular-nums">Verified Only</span>
              <p className="text-xs text-neutral-500 mt-0.5">Reviews tied to completed bookings</p>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Service Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex items-end justify-between gap-4 mb-7">
          <div>
            <h2 className="font-display font-bold text-2xl text-[#0A0A0A] tracking-tight">
              Browse service categories
            </h2>
            <p className="text-sm text-neutral-500 mt-1">
              From household electrical repairs to commercial design and vehicle diagnostics.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSearch('')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A0A0A] hover:underline whitespace-nowrap shrink-0"
          >
            <span>View all providers</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat, idx) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onBrowseCategory(cat.id)}
              className="group text-left bg-white border border-neutral-200 hover:border-[#0A0A0A] rounded-2xl p-6 transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs text-neutral-400 tabular-nums">
                    0{idx + 1}.
                  </span>
                  <span className="text-xs text-neutral-500 tabular-nums">
                    {cat.subcategories.length} services
                  </span>
                </div>
                <h3 className="font-display font-bold text-lg text-[#0A0A0A] mt-2 group-hover:underline">
                  {cat.name}
                </h3>
                <p className="text-xs text-neutral-600 mt-1.5 leading-relaxed">{cat.description}</p>
              </div>
              <p className="text-xs text-neutral-500 mt-4 pt-3 border-t border-neutral-100 truncate">
                {cat.subcategories.slice(0, 4).join(' · ')}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Recommended Service Providers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14">
        <div className="flex items-end justify-between gap-4 mb-7">
          <div>
            <h2 className="font-display font-bold text-2xl text-[#0A0A0A] tracking-tight">
              Recommended professionals
            </h2>
            <p className="text-sm text-neutral-500 mt-1">
              Highly rated service providers across Sri Lanka ready for your next job.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSearch('')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A0A0A] hover:underline whitespace-nowrap shrink-0"
          >
            <span>Compare all</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {featuredProviders.slice(0, 6).map((provider) => (
            <ProviderCard
              key={provider.id}
              provider={provider}
              isFavorite={currentUser?.favorites.includes(provider.id)}
              onToggleFavorite={onToggleFavorite}
              onViewProfile={onViewProfile}
              onRequestService={onRequestService}
            />
          ))}
        </div>
      </section>

      {/* Nearby Service Providers */}
      <section className="bg-white border-y border-neutral-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
            <div>
              <h2 className="font-display font-bold text-2xl text-[#0A0A0A] tracking-tight">
                {selectedDistrict
                  ? `Service providers near ${selectedDistrict}`
                  : 'Nearby service providers'}
              </h2>
              <p className="text-sm text-neutral-500 mt-1">
                Sorted by proximity to your selected Sri Lankan district or current location.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleUseMyLocation}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#0A0A0A] border border-neutral-200 hover:border-[#0A0A0A] rounded-lg whitespace-nowrap"
              >
                <LocateFixed className="w-3.5 h-3.5" />
                <span>Update location</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {nearbyProviders.slice(0, 3).map((provider) => (
              <ProviderCard
                key={provider.id}
                provider={provider}
                isFavorite={currentUser?.favorites.includes(provider.id)}
                onToggleFavorite={onToggleFavorite}
                onViewProfile={onViewProfile}
                onRequestService={onRequestService}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Recently Viewed Providers (conditional) */}
      {recentlyViewed.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14">
          <h2 className="font-display font-bold text-xl text-[#0A0A0A] tracking-tight mb-5">
            Recently viewed
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {recentlyViewed.slice(0, 3).map((provider) => (
              <ProviderCard
                key={provider.id}
                provider={provider}
                isFavorite={currentUser?.favorites.includes(provider.id)}
                onToggleFavorite={onToggleFavorite}
                onViewProfile={onViewProfile}
                onRequestService={onRequestService}
              />
            ))}
          </div>
        </section>
      )}

      {/* How tasco. Works & Why Choose tasco. */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#0A0A0A] tracking-tight">
              How tasco. works
            </h2>
            <p className="text-sm text-neutral-600 mt-3 leading-relaxed">
              Skip asking around on social media groups or calling unverified numbers. Everything from discovery to quotation and review happens in one clean place.
            </p>
            <div className="mt-6 space-y-2.5 text-sm text-[#0A0A0A]">
              <p className="inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#65A30D] shrink-0" />
                <span>Transparent quotations in Sri Lankan Rupees (LKR)</span>
              </p>
              <p className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#65A30D] shrink-0" />
                <span>Admin-verified provider profiles and ID checks</span>
              </p>
              <p className="flex items-center gap-2">
                <Star className="w-4 h-4 text-[#65A30D] shrink-0" />
                <span>Reviews restricted strictly to completed bookings</span>
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-neutral-200 rounded-2xl p-5">
              <span className="font-mono text-xs font-semibold text-[#3F6212]">01.</span>
              <h3 className="font-display font-bold text-base text-[#0A0A0A] mt-2">
                Search & compare
              </h3>
              <p className="text-xs text-neutral-600 mt-2 leading-relaxed">
                Search by service, district, or distance. Compare experience, starting LKR rates, and past work.
              </p>
            </div>
            <div className="bg-white border border-neutral-200 rounded-2xl p-5">
              <span className="font-mono text-xs font-semibold text-[#3F6212]">02.</span>
              <h3 className="font-display font-bold text-base text-[#0A0A0A] mt-2">
                Request & quote
              </h3>
              <p className="text-xs text-neutral-600 mt-2 leading-relaxed">
                Describe what you need with optional photos and preferred time. Receive itemized quotations or confirm directly.
              </p>
            </div>
            <div className="bg-white border border-neutral-200 rounded-2xl p-5">
              <span className="font-mono text-xs font-semibold text-[#3F6212]">03.</span>
              <h3 className="font-display font-bold text-base text-[#0A0A0A] mt-2">
                Get it done & review
              </h3>
              <p className="text-xs text-neutral-600 mt-2 leading-relaxed">
                Message your provider, complete the service at your doorstep, and rate your experience to help others.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      {publicReviews.length > 0 && (
        <section className="bg-white border-t border-neutral-200 py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <h2 className="font-display font-bold text-2xl text-[#0A0A0A] tracking-tight mb-7">
              Recent customer feedback
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {publicReviews.slice(0, 3).map((rev) => (
                <div key={rev.id} className="border border-neutral-200 rounded-2xl p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating ? 'fill-[#A3E600] text-[#65A30D]' : 'text-neutral-200'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-sm text-neutral-700 mt-3 leading-relaxed">"{rev.comment}"</p>
                  </div>
                  <p className="text-xs text-neutral-500 mt-4 pt-3 border-t border-neutral-100">
                    {rev.customerName} · Verified booking
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Become a Service Provider Callout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="bg-[#0A0A0A] text-white rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-xs font-semibold text-[#A3E600]">For skilled professionals & local businesses</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl mt-2 tracking-tight">
              Offer your services on tasco.
            </h2>
            <p className="text-sm text-neutral-300 mt-2.5 leading-relaxed">
              Create your professional profile, set your Sri Lankan service areas and LKR starting rates, and receive direct requests from customers actively searching for your skills.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenBecomeProvider}
            className="px-6 py-3.5 text-sm font-semibold text-[#0A0A0A] bg-[#A3E600] hover:bg-[#95D600] rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            Become a Provider
          </button>
        </div>
      </section>
    </div>
  );
}
