'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Eye, Target, Compass, Sparkles } from 'lucide-react';

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: 'easeOut' as const },
  },
};

export default function VisionMission() {
  return (
    <section
      id="vision"
      className="relative py-24 px-4 sm:px-6 lg:px-8 bg-navy-900 overflow-hidden"
    >
      {/* Decorative ambient lights */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[300px] bg-blue-electric/10 blur-[130px] rounded-full pointer-events-none"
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
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-widest text-blue-glow bg-blue-electric/10 border border-blue-electric/30 mb-4">
            <Compass className="w-3.5 h-3.5 text-blue-electric" />
            Strategic Purpose
          </div>
          <h2 className="section-title mb-4">
            Vision &amp; <span className="glow-text">Mission</span>
          </h2>
          <p className="section-subtitle mx-auto">
            Anchored in innovation, driven by multidisciplinary talent, and aimed at creating lasting global impact.
          </p>
        </motion.div>

        {/* Side-by-Side Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Vision Card */}
          <motion.div
            variants={cardVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            whileHover={{ y: -6, transition: { duration: 0.2 } }}
            className="glass-card p-8 sm:p-10 flex flex-col justify-between relative group hover:border-blue-electric/60 hover:shadow-card-hover transition-all duration-300"
          >
            {/* Top accent badge */}
            <div className="absolute top-6 right-6 opacity-20 group-hover:opacity-60 transition-opacity">
              <Sparkles className="w-8 h-8 text-blue-glow" />
            </div>

            <div>
              {/* Gradient Icon */}
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-electric/25 to-blue-glow/10 border border-blue-electric/40 flex items-center justify-center mb-6 group-hover:border-blue-glow group-hover:shadow-glow transition-all duration-300">
                <Eye className="w-8 h-8 text-blue-glow group-hover:scale-110 transition-transform duration-300" />
              </div>

              {/* Title */}
              <h3 className="text-2xl sm:text-3xl font-display font-bold text-white mb-4 group-hover:text-blue-glow transition-colors duration-200">
                Our Vision
              </h3>

              {/* Text */}
              <p className="text-base sm:text-lg text-gray-300 leading-relaxed font-light">
                To build a global platform where talent meets opportunity,
                fostering innovation and collaboration across disciplines to
                solve real-world challenges.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-blue-electric/15 flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-blue-soft">
              <span>Future Oriented</span>
              <span className="w-1.5 h-1.5 rounded-full bg-blue-electric animate-ping" />
            </div>
          </motion.div>

          {/* Mission Card */}
          <motion.div
            variants={cardVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            transition={{ delay: 0.15 }}
            whileHover={{ y: -6, transition: { duration: 0.2 } }}
            className="glass-card p-8 sm:p-10 flex flex-col justify-between relative group hover:border-blue-electric/60 hover:shadow-card-hover transition-all duration-300"
          >
            {/* Top accent badge */}
            <div className="absolute top-6 right-6 opacity-20 group-hover:opacity-60 transition-opacity">
              <Sparkles className="w-8 h-8 text-blue-glow" />
            </div>

            <div>
              {/* Gradient Icon */}
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-electric/25 to-blue-glow/10 border border-blue-electric/40 flex items-center justify-center mb-6 group-hover:border-blue-glow group-hover:shadow-glow transition-all duration-300">
                <Target className="w-8 h-8 text-blue-glow group-hover:scale-110 transition-transform duration-300" />
              </div>

              {/* Title */}
              <h3 className="text-2xl sm:text-3xl font-display font-bold text-white mb-4 group-hover:text-blue-glow transition-colors duration-200">
                Our Mission
              </h3>

              {/* Text */}
              <p className="text-base sm:text-lg text-gray-300 leading-relaxed font-light">
                To empower individuals with project-based opportunities that
                develop their skills, expand their portfolios, and prepare them
                for the future of work.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-blue-electric/15 flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-blue-soft">
              <span>Action Driven</span>
              <span className="w-1.5 h-1.5 rounded-full bg-blue-glow animate-ping" />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
