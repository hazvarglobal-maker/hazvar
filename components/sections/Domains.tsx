'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from 'lucide-react';
import { Search, Info, ChevronRight, Layers } from 'lucide-react';
import { DOMAINS, Domain } from '@/lib/domains';
import Modal from '@/components/ui/Modal';

// Icon Map as specified
const IconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Code2: Icons.Code2,
  Globe: Icons.Globe,
  Smartphone: Icons.Smartphone,
  Brain: Icons.Brain,
  BarChart3: Icons.BarChart3,
  Zap: Icons.Zap,
  Settings: Icons.Settings,
  Building2: Icons.Building2,
  Layers: Icons.Layers,
  Cpu: Icons.Cpu,
  Activity: Icons.Activity,
  FlaskConical: Icons.FlaskConical,
  Shirt: Icons.Shirt,
  Leaf: Icons.Leaf,
  TrendingUp: Icons.TrendingUp,
  Megaphone: Icons.Megaphone,
  Palette: Icons.Palette,
  Video: Icons.Video,
  PenTool: Icons.PenTool,
  Navigation: Icons.Navigation,
  TreePine: Icons.TreePine,
};

type Category = 'All' | 'Tech & AI' | 'Engineering' | 'Creative & Media' | 'Business';

const CATEGORIES: Category[] = [
  'All',
  'Tech & AI',
  'Engineering',
  'Creative & Media',
  'Business',
];

const DOMAIN_CATEGORY_MAP: Record<string, Category> = {
  'software-dev': 'Tech & AI',
  'web-dev': 'Tech & AI',
  'mobile-dev': 'Tech & AI',
  'ai-ml': 'Tech & AI',
  'data-science': 'Tech & AI',

  'electrical-eng': 'Engineering',
  'mechanical-eng': 'Engineering',
  'civil-eng': 'Engineering',
  'architecture': 'Engineering',
  'electronics': 'Engineering',
  'biomedical': 'Engineering',
  'chemical-eng': 'Engineering',
  'textile': 'Engineering',
  'agriculture': 'Engineering',
  'drones-uav': 'Engineering',
  'environmental-eng': 'Engineering',

  'graphic-design': 'Creative & Media',
  'video-production': 'Creative & Media',
  'content-writing': 'Creative & Media',

  'finance-business': 'Business',
  'marketing': 'Business',
};

const cardContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4 },
  },
};

export default function Domains() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category>('All');
  const [selectedDomain, setSelectedDomain] = useState<Domain | null>(null);

  // Filter domains based on category and search query
  const filteredDomains = useMemo(() => {
    return DOMAINS.filter((domain) => {
      // Category check
      if (
        selectedCategory !== 'All' &&
        DOMAIN_CATEGORY_MAP[domain.id] !== selectedCategory
      ) {
        return false;
      }

      // Search query check
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const matchesLabel = domain.label.toLowerCase().includes(query);
        const matchesDesc = domain.description.toLowerCase().includes(query);
        const matchesSubfield = domain.subfields.some((sub) =>
          sub.label.toLowerCase().includes(query)
        );
        return matchesLabel || matchesDesc || matchesSubfield;
      }

      return true;
    });
  }, [searchQuery, selectedCategory]);

  return (
    <section
      id="domains"
      className="relative py-24 px-4 sm:px-6 lg:px-8 bg-navy-900 overflow-hidden"
    >
      {/* Background ambient lighting */}
      <div
        className="absolute top-1/3 -left-32 w-96 h-96 bg-blue-electric/10 blur-[130px] rounded-full pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-1/4 -right-32 w-96 h-96 bg-blue-glow/10 blur-[130px] rounded-full pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto mb-12"
        >
          <h2 className="section-title mb-4">
            Our <span className="glow-text">Domains</span>
          </h2>
          <p className="section-subtitle mx-auto">
            Explore 21+ specialised multidisciplinary fields. From deep-tech engineering
            to creative production and enterprise finance, we cover the full innovation spectrum.
          </p>
        </motion.div>

        {/* Search & Category Filter Controls */}
        <div className="max-w-4xl mx-auto mb-12 space-y-6">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search domains, technologies, or subfields (e.g. AI, React, Robotics, Altium)..."
              className="input-field pl-12 pr-4 py-3.5 text-sm sm:text-base bg-navy-800/80"
              aria-label="Search domains"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-white bg-navy-700 px-2 py-1 rounded"
              >
                Clear
              </button>
            )}
          </div>

          {/* Category Chips */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            {CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 outline-none focus:ring-2 focus:ring-blue-electric/50 ${
                    isActive
                      ? 'bg-gradient-blue text-white shadow-glow-sm scale-105'
                      : 'bg-navy-800/80 border border-blue-electric/20 text-gray-300 hover:text-white hover:border-blue-electric/50 hover:bg-navy-700/60'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between text-xs text-gray-400 mb-6 px-1">
          <span>
            Showing {filteredDomains.length} of {DOMAINS.length} domains
          </span>
          {searchQuery && (
            <span>
              Matches for &ldquo;<span className="text-blue-soft">{searchQuery}</span>&rdquo;
            </span>
          )}
        </div>

        {/* Responsive Grid of Domain Cards */}
        {filteredDomains.length === 0 ? (
          <div className="glass-card p-12 text-center max-w-md mx-auto">
            <Info className="w-10 h-10 text-blue-glow mx-auto mb-3" />
            <h4 className="font-display font-bold text-white text-lg mb-1">
              No domains found
            </h4>
            <p className="text-gray-400 text-sm mb-4">
              Try adjusting your search terms or selecting another category filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="btn-secondary text-sm py-2 px-4"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <motion.div
            variants={cardContainerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredDomains.map((domain) => {
              const IconComponent = IconMap[domain.icon] || Layers;

              return (
                <motion.div
                  key={domain.id}
                  variants={cardVariants}
                  whileHover={{ y: -5, transition: { duration: 0.2 } }}
                  onClick={() => setSelectedDomain(domain)}
                  className="glass-card p-6 flex flex-col justify-between cursor-pointer group hover:border-blue-electric/60 hover:shadow-card-hover transition-all duration-300"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedDomain(domain);
                    }
                  }}
                  aria-label={`View subfields for ${domain.label}`}
                >
                  <div>
                    {/* Top Row: Icon circle + Subfields badge */}
                    <div className="flex items-center justify-between mb-5">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-electric/20 to-blue-glow/10 border border-blue-electric/30 flex items-center justify-center group-hover:border-blue-electric/70 group-hover:shadow-glow-sm transition-all duration-300">
                        <IconComponent className="w-6 h-6 text-blue-glow group-hover:scale-110 transition-transform duration-300" />
                      </div>

                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-electric/10 border border-blue-electric/30 text-blue-soft group-hover:border-blue-electric/60 group-hover:text-white transition-colors duration-200">
                        {domain.subfields.length} Subfields
                      </span>
                    </div>

                    {/* Domain Label */}
                    <h3 className="font-display font-bold text-xl text-white mb-2 group-hover:text-blue-glow transition-colors duration-200">
                      {domain.label}
                    </h3>

                    {/* Description */}
                    <p className="text-sm text-gray-400 leading-relaxed mb-6">
                      {domain.description}
                    </p>
                  </div>

                  {/* Card Footer: View Subfields prompt */}
                  <div className="pt-4 border-t border-blue-electric/10 flex items-center justify-between text-xs font-semibold text-blue-soft group-hover:text-blue-glow transition-colors duration-200">
                    <span>View all subfields</span>
                    <ChevronRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* Note Text at Bottom */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-14 max-w-3xl mx-auto text-center"
        >
          <div className="inline-flex items-center gap-2 p-3 sm:px-6 rounded-2xl bg-navy-800/60 border border-blue-electric/20 text-xs sm:text-sm text-gray-300">
            <Info className="w-4 h-4 text-blue-glow flex-shrink-0" />
            <span>
              These are our targeted domains. Actual services depend on available
              expertise and project requirements.
            </span>
          </div>
        </motion.div>
      </div>

      {/* Subfields Modal */}
      {selectedDomain && (
        <Modal
          isOpen={!!selectedDomain}
          onClose={() => setSelectedDomain(null)}
          title={selectedDomain.label}
          description={selectedDomain.description}
        >
          <div className="space-y-6">
            <div>
              <h4 className="text-xs uppercase tracking-wider font-semibold text-gray-400 mb-3">
                Key Specialisations &amp; Subfields ({selectedDomain.subfields.length})
              </h4>

              <div className="flex flex-wrap gap-2 max-h-60 overflow-y-auto pr-1">
                {selectedDomain.subfields.map((sub) => (
                  <span
                    key={sub.id}
                    className="domain-chip py-1.5 px-3.5 text-xs sm:text-sm"
                  >
                    {sub.label}
                  </span>
                ))}
              </div>
            </div>

            {/* Quick Actions within Modal */}
            <div className="pt-4 border-t border-blue-electric/15 flex flex-col sm:flex-row items-center justify-end gap-3">
              <a
                href="#submit"
                onClick={() => setSelectedDomain(null)}
                className="btn-secondary w-full sm:w-auto text-center text-xs py-2.5 px-4"
              >
                Submit Project in this Domain
              </a>
              <a
                href="#join"
                onClick={() => setSelectedDomain(null)}
                className="btn-primary w-full sm:w-auto text-center text-xs py-2.5 px-4"
              >
                Join as Specialist
              </a>
            </div>
          </div>
        </Modal>
      )}
    </section>
  );
}
