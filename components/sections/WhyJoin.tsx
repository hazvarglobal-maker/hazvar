'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  GraduationCap,
  Sparkles,
  ShieldCheck,
  Star,
  Briefcase,
  Users,
  TrendingUp,
  Target,
  ChevronRight,
} from 'lucide-react';

const WHO_CAN_JOIN = [
  {
    icon: GraduationCap,
    title: 'Students',
    description:
      'Gain hands-on practical project experience, tackle semester and Final Year Projects (FYPs), and bridge academic theory with real engineering & tech execution.',
    badge: 'Undergrads & College',
  },
  {
    icon: Sparkles,
    title: 'Fresh Graduates',
    description:
      'Build a strong portfolio of verified work, bridge the experience gap, collaborate with industry mentors, and stand out in competitive job markets.',
    badge: 'Emerging Talent',
  },
  {
    icon: ShieldCheck,
    title: 'Professionals',
    description:
      'Lead cross-disciplinary initiatives, consult on cutting-edge systems, share domain expertise, and expand your network with top emerging talent.',
    badge: 'Specialists & Mentors',
  },
];

const BENEFITS = [
  {
    icon: Star,
    title: 'Showcase Your Expertise',
    detail: 'Demonstrate your capabilities on real challenges with peer validation.',
  },
  {
    icon: Briefcase,
    title: 'Work on Exciting Projects',
    detail: 'Engage with meaningful commercial, academic, and research applications.',
  },
  {
    icon: Users,
    title: 'Collaborate with Professionals',
    detail: 'Work alongside skilled peers across engineering, software, and creative fields.',
  },
  {
    icon: TrendingUp,
    title: 'Grow Your Portfolio & Skills',
    detail: 'Add verified, tangible deliverables that impress clients and employers.',
  },
  {
    icon: Target,
    title: 'Be Part of a Visionary Team',
    detail: 'Shape a transformative multidisciplinary innovation platform from Pakistan to the world.',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' as const },
  },
};

export default function WhyJoin() {
  return (
    <section
      id="why-join"
      className="relative py-24 px-4 sm:px-6 lg:px-8 bg-navy-950/70 overflow-hidden"
    >
      {/* Decorative ambient lights */}
      <div
        className="absolute top-1/4 right-0 w-80 h-80 bg-blue-electric/10 blur-[120px] rounded-full pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-1/4 left-0 w-80 h-80 bg-blue-glow/10 blur-[120px] rounded-full pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <h2 className="section-title mb-4">
            Why Join <span className="glow-text">HAZVAR?</span>
          </h2>
          <p className="section-subtitle mx-auto">
            Whether you are starting out or are already an established specialist,
            our ecosystem provides the ideal launchpad to innovate, collaborate,
            and create lasting impact.
          </p>
        </motion.div>

        {/* Two-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Who Can Join (5 cols on lg) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="mb-6">
              <span className="text-xs uppercase tracking-widest font-semibold text-blue-glow bg-blue-electric/10 border border-blue-electric/30 px-3 py-1 rounded-full">
                Eligibility
              </span>
              <h3 className="text-2xl font-display font-bold text-white mt-3">
                Who Can Join
              </h3>
              <p className="text-sm text-gray-400 mt-1">
                Open to individuals committed to quality, collaboration, and continuous learning.
              </p>
            </div>

            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="space-y-4"
            >
              {WHO_CAN_JOIN.map((item) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.title}
                    variants={cardVariants}
                    whileHover={{ x: 4, transition: { duration: 0.2 } }}
                    className="glass-card p-5 group hover:border-blue-electric/60 transition-all duration-300"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-electric/20 to-blue-glow/10 border border-blue-electric/30 flex items-center justify-center flex-shrink-0 group-hover:border-blue-glow group-hover:shadow-glow-sm transition-all duration-300">
                        <Icon className="w-6 h-6 text-blue-glow" />
                      </div>

                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <h4 className="font-display font-bold text-lg text-white group-hover:text-blue-glow transition-colors duration-200">
                            {item.title}
                          </h4>
                          <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-navy-800 border border-blue-electric/25 text-blue-soft">
                            {item.badge}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>

            {/* Quick Action Button */}
            <div className="pt-2">
              <a
                href="#join"
                className="btn-primary w-full flex items-center justify-center gap-2 group"
              >
                <span>Apply to Join Network</span>
                <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </a>
            </div>
          </div>

          {/* Right Column: Benefits (7 cols on lg) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="mb-6">
              <span className="text-xs uppercase tracking-widest font-semibold text-blue-glow bg-blue-electric/10 border border-blue-electric/30 px-3 py-1 rounded-full">
                Value Proposition
              </span>
              <h3 className="text-2xl font-display font-bold text-white mt-3">
                Key Benefits &amp; Opportunities
              </h3>
              <p className="text-sm text-gray-400 mt-1">
                What you gain by becoming an active member of the HAZVAR ecosystem.
              </p>
            </div>

            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="space-y-3.5"
            >
              {BENEFITS.map((b, idx) => {
                const Icon = b.icon;
                return (
                  <motion.div
                    key={b.title}
                    variants={cardVariants}
                    whileHover={{ scale: 1.01, transition: { duration: 0.2 } }}
                    className="glass-card p-4 sm:p-5 flex items-center gap-4 group hover:border-blue-electric/60 transition-all duration-300"
                  >
                    <div className="w-10 h-10 rounded-xl bg-blue-electric/10 border border-blue-electric/30 flex items-center justify-center flex-shrink-0 group-hover:border-blue-glow group-hover:shadow-glow-sm transition-all duration-300">
                      <Icon className="w-5 h-5 text-blue-glow" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-blue-soft/70">
                          0{idx + 1}.
                        </span>
                        <h4 className="font-display font-bold text-base sm:text-lg text-white group-hover:text-blue-glow transition-colors duration-200">
                          {b.title}
                        </h4>
                      </div>
                      <p className="text-xs sm:text-sm text-gray-400 mt-0.5 truncate sm:whitespace-normal">
                        {b.detail}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
