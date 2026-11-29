'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Send, Sparkles, Layers, Users, Lightbulb, Globe } from 'lucide-react';

const STATS = [
  {
    icon: Layers,
    title: 'Domains: 21+',
    subtitle: 'Comprehensive Multidisciplinary Scope',
  },
  {
    icon: Users,
    title: 'Collaborative Community',
    subtitle: 'Students, Graduates & Specialists',
  },
  {
    icon: Lightbulb,
    title: 'Innovative Projects',
    subtitle: 'Real-World Solutions & Development',
  },
  {
    icon: Globe,
    title: 'Global Opportunities',
    subtitle: 'High-Impact Career Growth',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: 'easeOut' as const,
    },
  },
};

const statsContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.6,
    },
  },
};

const statCardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: 'easeOut' as const,
    },
  },
};

export default function Hero() {
  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center pt-28 pb-16 px-4 sm:px-6 lg:px-8 bg-gradient-hero overflow-hidden"
    >
      {/* Decorative Radial Ambient Glows */}
      <div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-blue-electric/15 blur-[120px] rounded-full pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute top-2/3 right-10 w-[350px] h-[350px] bg-blue-glow/10 blur-[100px] rounded-full pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-6xl mx-auto w-full text-center">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col items-center"
        >
          {/* Tagline / Pill */}
          <motion.div variants={itemVariants} className="mb-6">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold tracking-wide uppercase bg-blue-electric/10 border border-blue-electric/30 text-blue-glow shadow-glow-sm">
              <Sparkles className="w-4 h-4 text-blue-electric animate-pulse" />
              Skills. Ideas. Innovation.
            </span>
          </motion.div>

          {/* Large Heading */}
          <motion.h1
            variants={itemVariants}
            className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-display font-extrabold tracking-tight text-white max-w-5xl leading-[1.1] mb-6"
          >
            Turning Ideas <span className="glow-text">Into Reality</span>
          </motion.h1>

          {/* Intro Paragraph */}
          <motion.p
            variants={itemVariants}
            className="text-base sm:text-lg md:text-xl text-gray-300 max-w-3xl leading-relaxed mb-10 font-normal"
          >
            HAZVAR Projects is a multidisciplinary platform that brings together
            students, fresh graduates, and skilled professionals to collaborate
            on innovative, real-world projects. We connect talent with opportunity
            across 21+ domains.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            variants={itemVariants}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto mb-16"
          >
            <a
              href="#join"
              className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto min-w-[200px] group"
            >
              <span>Join Our Network</span>
              <ChevronRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </a>

            <a
              href="#submit"
              className="btn-secondary flex items-center justify-center gap-2 w-full sm:w-auto min-w-[200px] group"
            >
              <span>Submit Your Project</span>
              <Send className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </a>
          </motion.div>

          {/* Animated Stats Strip */}
          <motion.div
            variants={statsContainerVariants}
            initial="hidden"
            animate="visible"
            className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {STATS.map((stat) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.title}
                  variants={statCardVariants}
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                  className="glass-card p-5 text-left flex items-center gap-4 group"
                >
                  <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-blue-electric/20 to-blue-glow/10 border border-blue-electric/30 flex items-center justify-center group-hover:border-blue-electric/60 group-hover:shadow-glow-sm transition-all duration-300">
                    <Icon className="w-6 h-6 text-blue-glow" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-white text-base sm:text-lg group-hover:text-blue-glow transition-colors duration-200">
                      {stat.title}
                    </h3>
                    <p className="text-xs text-gray-400 leading-snug">
                      {stat.subtitle}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
