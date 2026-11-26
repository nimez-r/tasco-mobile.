import React, { useEffect, useState } from 'react';
import { LocateFixed, Search, SlidersHorizontal, X } from 'lucide-react';
import type { CategoryItem, PublicUser } from '../../shared/types.ts';
import { findNearestDistrict, SRI_LANKA_DISTRICTS } from '../../shared/sriLankaLocations.ts';
import { apiRequest, formatLkr } from '../lib/api.ts';
import { ProviderCard, type ProviderCardData } from './ProviderCard.tsx';

interface ExploreViewProps {
  categories: CategoryItem[];
  currentUser: PublicUser | null;
  initialQuery?: string;
  initialCategory?: string;
  initialSubcategory?: string;
  initialDistrict?: string;
  initialSort?: string;
  userCoords: { lat: number; lng: number } | null;
  onUpdateCoords: (coords: { lat: number; lng: number } | null) => void;
  onToggleFavorite: (providerId: string) => void;
  onViewProfile: (provider: ProviderCardData) => void;
  onRequestService: (provider: ProviderCardData) => void;
  onRecordSearch?: (q: string) => void;
}

export function ExploreView({
  categories,
  currentUser,
  initialQuery = '',
  initialCategory = '',
  initialSubcategory = '',
  initialDistrict = '',
  initialSort = 'recommended',
  userCoords,
  onUpdateCoords,
  onToggleFavorite,
  onViewProfile,
  onRequestService,
  onRecordSearch,
}: ExploreViewProps) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [subcategory, setSubcategory] = useState(initialSubcategory);
  const [district, setDistrict] = useState(initialDistrict);
  const [city, setCity] = useState('');
  const [maxDistanceKm, setMaxDistanceKm] = useState('0');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [minRating, setMinRating] = useState('0');
  const [sort, setSort] = useState(initialSort);

  const [providers, setProviders] = useState<ProviderCardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [locating, setLocating] = useState(false);
  const [locationNote, setLocationNote] = useState<string | null>(null);
  const [compareList, setCompareList] = useState<ProviderCardData[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  useEffect(() => {
    setQuery(initialQuery);
    setCategory(initialCategory);
    setSubcategory(initialSubcategory);
    setDistrict(initialDistrict);
    setSort(initialSort);
  }, [initialQuery, initialCategory, initialSubcategory, initialDistrict, initialSort]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (category) params.set('category', category);
    if (subcategory) params.set('subcategory', subcategory);
    if (district) params.set('district', district);
    if (city) params.set('city', city);
    if (availableOnly) params.set('availableOnly', 'true');
    if (verifiedOnly) params.set('verifiedOnly', 'true');
    if (Number(minRating) > 0) params.set('minRating', minRating);
    if (Number(maxDistanceKm) > 0) params.set('maxDistanceKm', maxDistanceKm);
    if (sort) params.set('sort', sort);
    if (userCoords) {
      params.set('lat', String(userCoords.lat));
      params.set('lng', String(userCoords.lng));
    }

    apiRequest<{ providers: ProviderCardData[] }>(`/api/providers?${params.toString()}`)
      .then((res) => {
        if (active) setProviders(res.providers);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [query, category, subcategory, district, city, availableOnly, verifiedOnly, minRating, maxDistanceKm, sort, userCoords]);

  const selectedCatObj = categories.find((c) => c.id === category);
  const selectedDistObj = SRI_LANKA_DISTRICTS.find((d) => d.name === district);

  function handleLocateMe() {
    if (!navigator.geolocation) {
      setLocationNote('Geolocation is not supported in this browser.');
      return;
    }
    setLocating(true);
    setLocationNote(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        onUpdateCoords(coords);
        const nearest = findNearestDistrict(coords.lat, coords.lng);
        setDistrict(nearest.name);
        setSort('nearest');
        setLocationNote(`Showing distances near ${nearest.name}`);
        setLocating(false);
      },
      () => {
        setLocationNote('Location permission denied. Select your Sri Lanka district manually.');
        setLocating(false);
      },
      { timeout: 6000 }
    );
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim() && onRecordSearch) {
      onRecordSearch(query.trim());
    }
  }

  function toggleCompare(provider: ProviderCardData) {
    setCompareList((prev) => {
      if (prev.some((p) => p.id === provider.id)) {
        return prev.filter((p) => p.id !== provider.id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), provider];
      }
      return [...prev, provider];
    });
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header + Search Bar */}
      <div className="pb-6 border-b border-neutral-200">
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#0A0A0A] tracking-tight">
          Find service professionals
        </h1>
        <p className="text-sm text-neutral-500 mt-1">
          Compare verified profiles, starting LKR prices, and distance across Sri Lanka.
        </p>

        <form onSubmit={handleSearchSubmit} className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search electrician, plumber, photographer, AC repair..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-neutral-200 rounded-xl focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={district}
              onChange={(e) => {
                setDistrict(e.target.value);
                setCity('');
              }}
              aria-label="Filter by district"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-200 rounded-xl focus:outline-none focus:border-[#0A0A0A]"
            >
              <option value="">All Sri Lanka districts</option>
              {SRI_LANKA_DISTRICTS.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.name} District
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <button
              type="button"
              onClick={handleLocateMe}
              disabled={locating}
              className="w-full py-2.5 px-3 text-xs font-medium text-[#0A0A0A] bg-white border border-neutral-200 hover:border-[#0A0A0A] rounded-xl inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <LocateFixed className="w-3.5 h-3.5" />
              <span>{locating ? 'Locating...' : 'Near me'}</span>
            </button>
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full py-2.5 px-4 text-xs font-semibold text-[#0A0A0A] bg-[#A3E600] hover:bg-[#95D600] rounded-xl transition-colors whitespace-nowrap"
            >
              Search
            </button>
          </div>
        </form>

        {locationNote && <p className="text-xs text-neutral-600 mt-2">{locationNote}</p>}
      </div>

      {/* Category & Subcategory Filters */}
      <div className="py-5 border-b border-neutral-200 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setCategory('');
              setSubcategory('');
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              category === ''
                ? 'bg-[#0A0A0A] text-[#A3E600]'
                : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setCategory(cat.id);
                setSubcategory('');
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                category === cat.id
                  ? 'bg-[#0A0A0A] text-[#A3E600]'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {selectedCatObj && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-xs text-neutral-500 mr-1">Subcategories:</span>
            <button
              type="button"
              onClick={() => setSubcategory('')}
              className={`px-2.5 py-1 text-xs rounded-md border transition-colors ${
                subcategory === ''
                  ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white'
                  : 'border-neutral-200 text-neutral-600 hover:border-neutral-400'
              }`}
            >
              All
            </button>
            {selectedCatObj.subcategories.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSubcategory(sub)}
                className={`px-2.5 py-1 text-xs rounded-md border transition-colors ${
                  subcategory.toLowerCase() === sub.toLowerCase()
                    ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white'
                    : 'border-neutral-200 text-neutral-600 hover:border-neutral-400'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Secondary Filter Bar */}
      <div className="py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 text-neutral-500 font-medium">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters:</span>
          </span>

          {selectedDistObj && (
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              aria-label="Filter by city"
              className="px-2.5 py-1.5 border border-neutral-200 rounded-lg bg-white text-neutral-700"
            >
              <option value="">All cities in {selectedDistObj.name}</option>
              {selectedDistObj.cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          )}

          <select
            value={maxDistanceKm}
            onChange={(e) => setMaxDistanceKm(e.target.value)}
            aria-label="Maximum distance"
            className="px-2.5 py-1.5 border border-neutral-200 rounded-lg bg-white text-neutral-700"
          >
            <option value="0">Any distance</option>
            <option value="15">Within 15 km</option>
            <option value="30">Within 30 km</option>
            <option value="60">Within 60 km</option>
          </select>

          <select
            value={minRating}
            onChange={(e) => setMinRating(e.target.value)}
            aria-label="Minimum rating"
            className="px-2.5 py-1.5 border border-neutral-200 rounded-lg bg-white text-neutral-700"
          >
            <option value="0">All ratings</option>
            <option value="4">4.0+ stars</option>
            <option value="4.5">4.5+ stars</option>
          </select>

          <label className="inline-flex items-center gap-1.5 text-neutral-700 cursor-pointer">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => setAvailableOnly(e.target.checked)}
              className="rounded border-neutral-300 accent-[#0A0A0A]"
            />
            <span>Available now</span>
          </label>

          <label className="inline-flex items-center gap-1.5 text-neutral-700 cursor-pointer">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="rounded border-neutral-300 accent-[#0A0A0A]"
            />
            <span>Verified only</span>
          </label>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="text-neutral-500 tabular-nums">{providers.length} professionals</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort results"
            className="px-2.5 py-1.5 border border-neutral-200 rounded-lg bg-white text-[#0A0A0A] font-medium"
          >
            <option value="recommended">Recommended</option>
            <option value="nearest">Nearest location</option>
            <option value="rating">Highest rated</option>
            <option value="price_low">Lowest starting LKR</option>
          </select>
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-56 bg-neutral-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : providers.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-2xl p-12 text-center mt-2">
          <h3 className="font-display font-bold text-base text-[#0A0A0A]">
            No matching service providers found
          </h3>
          <p className="text-sm text-neutral-500 mt-1 max-w-md mx-auto">
            Try clearing one of your location or category filters to explore professionals available across nearby districts.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('');
              setSubcategory('');
              setDistrict('');
              setCity('');
              setMaxDistanceKm('0');
              setAvailableOnly(false);
              setVerifiedOnly(false);
              setMinRating('0');
            }}
            className="mt-4 px-4 py-2 text-xs font-semibold text-[#0A0A0A] bg-[#A3E600] rounded-lg"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-2">
          {providers.map((provider) => (
            <ProviderCard
              key={provider.id}
              provider={provider}
              isFavorite={currentUser?.favorites.includes(provider.id)}
              isCompared={compareList.some((c) => c.id === provider.id)}
              onToggleFavorite={onToggleFavorite}
              onToggleCompare={toggleCompare}
              onViewProfile={onViewProfile}
              onRequestService={onRequestService}
            />
          ))}
        </div>
      )}

      {/* Side-by-side comparison bar */}
      {compareList.length > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-[#0A0A0A] text-white px-5 py-3 rounded-2xl border border-neutral-800 flex items-center gap-4 shadow-lg max-w-[95vw]">
          <span className="text-xs font-medium whitespace-nowrap">
            Compare ({compareList.length}/3):{' '}
            <span className="text-[#A3E600]">
              {compareList.map((p) => p.businessName || p.displayName).join(' vs ')}
            </span>
          </span>
          <button
            type="button"
            onClick={() => setShowCompareModal(true)}
            className="px-3 py-1.5 text-xs font-semibold text-[#0A0A0A] bg-[#A3E600] rounded-lg whitespace-nowrap shrink-0"
          >
            Compare Now
          </button>
          <button
            type="button"
            onClick={() => setCompareList([])}
            aria-label="Clear comparison"
            className="p-1 text-neutral-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {showCompareModal && compareList.length > 0 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-neutral-200 rounded-2xl w-full max-w-4xl overflow-hidden">
            <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-[#0A0A0A]">
                Side-by-side provider comparison
              </h2>
              <button
                type="button"
                onClick={() => setShowCompareModal(false)}
                className="p-1.5 text-neutral-500 hover:text-[#0A0A0A] rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-x-auto p-6">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-neutral-200">
                    <th className="py-2 pr-4 text-xs font-medium text-neutral-500">Attribute</th>
                    {compareList.map((p) => (
                      <th key={p.id} className="py-2 px-4 font-display font-bold text-[#0A0A0A]">
                        {p.businessName || p.displayName}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  <tr>
                    <td className="py-3 pr-4 text-xs text-neutral-500">Verification</td>
                    {compareList.map((p) => (
                      <td key={p.id} className="py-3 px-4 text-xs font-medium">
                        {p.isVerified ? 'Verified Provider' : 'Standard Listing'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-xs text-neutral-500">Rating</td>
                    {compareList.map((p) => (
                      <td key={p.id} className="py-3 px-4 font-mono tabular-nums text-xs">
                        {p.reviewCount > 0 ? `${p.ratingAverage.toFixed(1)} (${p.reviewCount})` : 'New'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-xs text-neutral-500">Starting LKR</td>
                    {compareList.map((p) => (
                      <td key={p.id} className="py-3 px-4 font-mono font-semibold tabular-nums text-xs">
                        {formatLkr(p.startingPriceLkr)} {p.priceUnit}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-xs text-neutral-500">Location</td>
                    {compareList.map((p) => (
                      <td key={p.id} className="py-3 px-4 text-xs">
                        {p.city}, {p.district}
                        {typeof p.distanceKm === 'number' ? ` (${p.distanceKm} km)` : ''}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-xs text-neutral-500">Experience</td>
                    {compareList.map((p) => (
                      <td key={p.id} className="py-3 px-4 text-xs tabular-nums">
                        {p.experienceYears} years · {p.completedJobsCount} jobs
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-xs text-neutral-500">Action</td>
                    {compareList.map((p) => (
                      <td key={p.id} className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => {
                            setShowCompareModal(false);
                            onRequestService(p);
                          }}
                          className="px-3.5 py-1.5 text-xs font-semibold text-[#0A0A0A] bg-[#A3E600] rounded-lg"
                        >
                          Request Service
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
