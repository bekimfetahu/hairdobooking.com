'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import Hero from '@/components/search/Hero';
import CardCarousel from '@/components/content/CardCarousel';
import CategoryCarousel from '@/components/content/CategoryCarousel';
import { TestimonialCard } from '@/components/content/Card';
import LaunchOfferModal from '@/components/modals/LaunchOfferModal';

/**
 * Home Page Client Component
 * Marketplace landing page with hero, categories, popular salons, and testimonials
 * Receives initial data from server component
 */

const testimonials = [
  {
    name: 'Sarah M.',
    text: 'I needed a last-minute colour appointment and could compare nearby salons without calling around. Booking with my chosen stylist took less than two minutes.',
    role: 'Hair colour client, London',
  },
  {
    name: 'Emma L.',
    text: 'Being able to see the service, price and available times before booking made it much easier to choose a salon I had not visited before.',
    role: 'First-time HairdoBooking user',
  },
  {
    name: 'Jessica K.',
    text: 'I booked a cut close to work during my lunch break, received the confirmation immediately and knew exactly what the appointment would cost.',
    role: 'Regular haircut client, Bromley',
  },
];


const categories = [
  { name: 'Hair', slug: 'hair', image: '/images/category-hair.png' },
  { name: 'Barbering', slug: 'barbering', image: '/images/category-barber.png' },
  { name: 'Makeup', slug: 'makeup', image: '/images/category-makeup.png' },
  { name: 'Brows & Lashes', slug: 'brows-lashes', image: '/images/category-brows-and-lashes.png' },
  { name: 'Nails', slug: 'nails', image: '/images/category-nails.png' },
  { name: 'Skin Care', slug: 'skin-care', image: '/images/category-skincare.png' },
  { name: 'Face', slug: 'face', image: '/images/category-face.png' },
  { name: 'Massage', slug: 'massage', image: '/images/category-massage.png' },
  { name: 'Body', slug: 'body', image: '/images/category-body.png' },
];

export default function HomeClient({ initialLocation, initialVenues, initialServices }) {
  const router = useRouter();
  const [currentLocation, setCurrentLocation] = React.useState(initialLocation || null);
  const [newSalons, setNewSalons] = React.useState([]);
  const [popularSalons, setPopularSalons] = React.useState([]);
  const [loadingNewSalons, setLoadingNewSalons] = React.useState(false);
  const [loadingPopularSalons, setLoadingPopularSalons] = React.useState(false);

  // Fetch new salons on mount
  React.useEffect(() => {
    const fetchNewSalons = async () => {
      setLoadingNewSalons(true);
      try {
        const response = await fetch('/api/new-salons');
        if (response.ok) {
          const data = await response.json();
          const transformedSalons = (data.data || []).map(salon => ({
            id: salon.venue.uuid,
            name: salon.venue.name,
            slug: salon.venue.slug,
            subtitle: salon.address?.formatted || 'Address not available',
            image: salon.primary_image?.url || '/images/placeholder.jpg',
          }));
          setNewSalons(transformedSalons);
        }
      } catch (error) {
        console.error('Failed to fetch new salons:', error);
      } finally {
        setLoadingNewSalons(false);
      }
    };

    fetchNewSalons();
  }, []);

  React.useEffect(() => {
    const fetchPopularSalons = async () => {
      setLoadingPopularSalons(true);
      try {
        const response = await fetch('/api/popular-salons');
        if (response.ok) {
          const data = await response.json();
          const transformedSalons = (data.data || []).map(salon => ({
            id: salon.venue.uuid,
            name: salon.venue.name,
            slug: salon.venue.slug,
            subtitle: salon.address?.formatted || 'Address not available',
            image: salon.primary_image?.url || '/images/placeholder.jpg',
          }));
          setPopularSalons(transformedSalons);
        }
      } catch (error) {
        console.error('Failed to fetch popular salons:', error);
      } finally {
        setLoadingPopularSalons(false);
      }
    };

    fetchPopularSalons();
  }, []);

  const handleSearch = (searchData) => {
    console.log('Search query:', searchData.query);
    console.log('Location:', searchData.location);
    // TODO: Implement search logic / API call
  };

  const handleLocationChange = (newLocation) => {
    setCurrentLocation(newLocation);
  };

  const handleCategoryClick = (cat) => {
    // Navigate to category search page with category slug and current location
    const params = new URLSearchParams();
    params.set('category', cat.slug);
    
    // Add location parameters if available
    if (currentLocation?.lat) params.set('lat', currentLocation.lat);
    if (currentLocation?.lon) params.set('lon', currentLocation.lon);
    if (currentLocation?.address) params.set('loc', currentLocation.address);
    
    router.push(`/search/category?${params.toString()}`);
  };

  const handleNavigate = (direction) => {
    console.log(`Scrolled ${direction}`);
  };

  const handleCardClick = (salon) => {
    if (!salon?.slug) {
      return;
    }

    router.push(`/salon/${salon.slug}`);
  };

  return (
    <div className="min-h-screen">
      <LaunchOfferModal />
      {/* ===== HERO SECTION ===== */}
      <Hero 
        onSearch={handleSearch}
        onLocationChange={handleLocationChange}
        initialLocation={initialLocation}
        initialVenues={initialVenues}
        initialServices={initialServices}
      />

      {/* ===== CATEGORY CAROUSEL SECTION ===== */}
      <section className="py-6 md:py-16 bg-white" id="categories">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <CategoryCarousel
            title="Popular Categories"
            categories={categories}
            onCategoryClick={handleCategoryClick}
            onNavigate={handleNavigate}
          />
        </div>
      </section>

      {/* ===== NEW TO HAIRDOBOOKING CAROUSEL (REAL DATA) ===== */}
      {!loadingNewSalons && newSalons.length > 0 && (
        <section className="py-6 md:py-16 bg-white" id="new-to-hairdobooking">
          <div className="max-w-6xl mx-auto px-4 md:px-6">
            <CardCarousel
              title="New to Hairdobooking"
              cards={newSalons.slice(0, 6)}
              cardWidth={280}
              onCardClick={handleCardClick}
              onNavigate={handleNavigate}
              cardButtonClassName="focus:ring-0 focus:ring-offset-0"
            />
          </div>
        </section>
      )}

      {/* ===== POPULAR SALONS CAROUSEL ===== */}
      {!loadingPopularSalons && popularSalons.length > 0 && (
        <section className="py-6 md:py-16 bg-white" id="popular">
          <div className="max-w-6xl mx-auto px-4 md:px-6">
            <CardCarousel
              title="Popular Salons"
              cards={popularSalons.slice(0, 6)}
              cardWidth={280}
              onCardClick={handleCardClick}
              onNavigate={handleNavigate}
            />
          </div>
        </section>
      )}

      {/* ===== TESTIMONIALS SECTION ===== */}
      <section className="py-6 md:py-16 bg-[#FDFBF8]" id="testimonials">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          {/* Section Title */}
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-brand-black mb-4">
              What Our Users Say
            </h2>
          </div>

          {/* Testimonials Grid */}
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((testimonial) => (
              <TestimonialCard
                key={testimonial.name}
                name={testimonial.name}
                text={testimonial.text}
                role={testimonial.role}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
