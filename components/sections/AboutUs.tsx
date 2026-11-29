'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ClipboardList, Code2, CheckCircle, Rocket, ArrowRight } from 'lucide-react';

const STEPS = [
  {
    number: '01',
    label: 'Planning & Requirements',
    icon: ClipboardList,
    description:
      'We analyze project goals, define technical specs, and match verified talent with precise domain requirements.',
  },
  {
    number: '02',
    label: 'Development',
    icon: Code2,
    description:
      'Multidisciplinary agile execution, regular progress reviews, and collaborative problem-solving across domains.',
  },
  {
    number: '03',
    label: 'Testing & QA',
    icon: CheckCircle,
    description:
      'Comprehensive verification, quality assurance, performance benchmarking, and peer review prior to release.',
  },
  {
    number: '04',
    label: 'Final Delivery',
    icon: Rocket,
    description:
      'Polished project deployment, complete documentation, seamless handover, and post-delivery success support.',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.18,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: 'easeOut' as const,
    },
  },
};

export default function AboutUs() {
  return (
    <section
      id="about"
      className="relative py-24 px-4 sm:px-6 lg:px-8 bg-navy-950/60 overflow-hidden"
    >
      {/* Decorative gradient glow in background */}
      <div
        className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-blue-electric/10 blur-[120px] rounded-full pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto mb-20"
        >
          <h2 className="section-title mb-6">
            About <span className="glow-text">Us</span>
          </h2>
          <p className="section-subtitle mx-auto text-base sm:text-lg leading-relaxed text-gray-300">
            We bring together a diverse pool of talent — from university students
            to experienced professionals — and match them with projects that need
            their skills. Our mission is to create a collaborative ecosystem
            where innovation thrives.
          </p>
        </motion.div>

        {/* How We Work Section */}
        <div className="relative">
          <div className="text-center mb-12">
            <span className="text-xs uppercase tracking-widest font-semibold text-blue-glow bg-blue-electric/10 border border-blue-electric/30 px-3.5 py-1 rounded-full">
              Workflow Process
            </span>
            <h3 className="text-2xl sm:text-3xl font-display font-bold text-white mt-3">
              How We Work
            </h3>
          </div>

          {/* Desktop Connecting Line */}
          <div
            className="hidden lg:block absolute top-[138px] left-[10%] right-[10%] h-[2px] bg-gradient-to-r from-blue-electric/20 via-blue-electric to-blue-electric/20 z-0"
            aria-hidden="true"
          />

          {/* 4-Step Grid */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10"
          >
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.number}
                  variants={itemVariants}
                  whileHover={{ y: -6, transition: { duration: 0.2 } }}
                  className="glass-card p-6 flex flex-col items-center text-center relative group"
                >
                  {/* Step Number Badge */}
                  <div className="w-8 h-8 rounded-full bg-navy-900 border border-blue-electric/50 text-blue-glow text-xs font-mono font-bold flex items-center justify-center mb-4 shadow-glow-sm group-hover:scale-110 group-hover:border-blue-glow transition-all duration-300">
                    {step.number}
                  </div>

                  {/* Icon Container */}
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-electric/20 to-blue-glow/10 border border-blue-electric/40 flex items-center justify-center mb-5 group-hover:border-blue-glow group-hover:shadow-glow transition-all duration-300">
                    <Icon className="w-8 h-8 text-blue-glow group-hover:scale-110 transition-transform duration-300" />
                  </div>

                  {/* Label */}
                  <h4 className="text-lg font-display font-bold text-white mb-3 group-hover:text-blue-glow transition-colors duration-200">
                    {step.label}
                  </h4>

                  {/* Description */}
                  <p className="text-sm text-gray-400 leading-relaxed">
                    {step.description}
                  </p>

                  {/* Mobile/Tablet indicator */}
                  {index < STEPS.length - 1 && (
                    <div className="lg:hidden mt-6 text-blue-electric/40 flex justify-center">
                      <ArrowRight className="w-5 h-5 rotate-90 md:rotate-0" />
                    </div>
                  )}
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
