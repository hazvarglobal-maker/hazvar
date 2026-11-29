'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  GraduationCap,
  Layers,
  Cpu,
  Code2,
  FlaskConical,
  Briefcase,
  Factory,
  ShieldCheck,
  Globe2,
  Milestone,
} from 'lucide-react';

interface RoadmapItem {
  phase: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  tag: string;
}

const ROADMAP: RoadmapItem[] = [
  {
    phase: 'Phase 01',
    title: 'University Semester Projects',
    description:
      'Empowering students during early coursework with guided multidisciplinary collaboration, source code mentorship, and applied learning.',
    icon: GraduationCap,
    tag: 'Academic Foundation',
  },
  {
    phase: 'Phase 02',
    title: 'FYP Support',
    description:
      'End-to-end guidance for Final Year Projects across engineering, computing, and visual domains, bridging research to production.',
    icon: Layers,
    tag: 'Degree Capstone',
  },
  {
    phase: 'Phase 03',
    title: 'Engineering Project Development',
    description:
      'Designing, modeling, and prototyping hardware, IoT, embedded systems, civil structures, and mechanical automation mechanisms.',
    icon: Cpu,
    tag: 'Hardware & Systems',
  },
  {
    phase: 'Phase 04',
    title: 'Software & App Development',
    description:
      'Full-stack web applications, scalable mobile apps, microservices, cloud deployments, and AI-powered digital products.',
    icon: Code2,
    tag: 'Digital Solutions',
  },
  {
    phase: 'Phase 05',
    title: 'Research & Development',
    description:
      'Pioneering applied research in machine learning, renewable energy, bio-technologies, sustainable materials, and robotics.',
    icon: FlaskConical,
    tag: 'Applied Science',
  },
  {
    phase: 'Phase 06',
    title: 'Commercial Projects',
    description:
      'Delivering bespoke market solutions for startups and SMBs, transforming client concepts into revenue-generating applications.',
    icon: Briefcase,
    tag: 'Enterprise Delivery',
  },
  {
    phase: 'Phase 07',
    title: 'Industrial Projects',
    description:
      'Large-scale automation, SCADA systems, industrial facility optimization, process simulation, and enterprise supply chain engineering.',
    icon: Factory,
    tag: 'Heavy Industry',
  },
  {
    phase: 'Phase 08',
    title: 'Consultancy Services',
    description:
      'Strategic technology advisory, code audits, architectural reviews, feasibility studies, and specialized domain mentorship.',
    icon: ShieldCheck,
    tag: 'Advisory & Strategy',
  },
  {
    phase: 'Phase 09',
    title: 'International Expansion',
    description:
      'Scaling the HAZVAR network globally, connecting cross-border talent with international clients and multidisciplinary ventures.',
    icon: Globe2,
    tag: 'Global Scale',
  },
];

export default function FutureExpansion() {
  return (
    <section
      id="future"
      className="relative py-24 px-4 sm:px-6 lg:px-8 bg-navy-950/80 overflow-hidden"
    >
      {/* Decorative ambient gradients */}
      <div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-blue-electric/10 blur-[140px] rounded-full pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto mb-20"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-widest text-blue-glow bg-blue-electric/10 border border-blue-electric/30 mb-4">
            <Milestone className="w-3.5 h-3.5 text-blue-electric" />
            Growth Trajectory
          </div>
          <h2 className="section-title mb-4">
            Future <span className="glow-text">Roadmap</span>
          </h2>
          <p className="section-subtitle mx-auto">
            Our strategic expansion path from foundational university project support
            to full-scale international engineering and technology consultancy.
          </p>
        </motion.div>

        {/* Timeline Container */}
        <div className="relative">
          {/* Vertical Central Line (desktop) / Left Line (mobile) */}
          <div
            className="absolute top-0 bottom-0 left-6 md:left-1/2 -translate-x-1/2 w-[2px] bg-gradient-to-b from-blue-electric/20 via-blue-electric to-blue-electric/20"
            aria-hidden="true"
          />

          <div className="space-y-12 md:space-y-16">
            {ROADMAP.map((item, index) => {
              const isEven = index % 2 === 0;
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className={`relative flex items-center ${
                    isEven ? 'md:flex-row' : 'md:flex-row-reverse'
                  } flex-row`}
                >
                  {/* Timeline Center Glowing Node */}
                  <div
                    className="absolute left-6 md:left-1/2 -translate-x-1/2 z-20 w-8 h-8 rounded-full bg-navy-950 border-2 border-blue-electric flex items-center justify-center shadow-glow-sm"
                    aria-hidden="true"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-glow animate-pulse" />
                  </div>

                  {/* Card wrapper (occupies half width on md/lg) */}
                  <div
                    className={`w-full pl-16 md:pl-0 md:w-1/2 ${
                      isEven ? 'md:pr-12' : 'md:pl-12'
                    }`}
                  >
                    <motion.div
                      initial={{
                        opacity: 0,
                        x: isEven ? -40 : 40,
                        y: 10,
                      }}
                      whileInView={{
                        opacity: 1,
                        x: 0,
                        y: 0,
                      }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{ duration: 0.55, ease: 'easeOut' }}
                      whileHover={{ y: -4, transition: { duration: 0.2 } }}
                      className="glass-card p-6 sm:p-7 relative group hover:border-blue-electric/60 hover:shadow-card-hover transition-all duration-300"
                    >
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-blue-electric/15 border border-blue-electric/30 flex items-center justify-center group-hover:border-blue-glow group-hover:shadow-glow-sm transition-all duration-300">
                            <Icon className="w-5 h-5 text-blue-glow" />
                          </div>
                          <div>
                            <span className="text-xs font-mono font-bold text-blue-soft">
                              {item.phase}
                            </span>
                            <h3 className="font-display font-bold text-lg sm:text-xl text-white group-hover:text-blue-glow transition-colors duration-200">
                              {item.title}
                            </h3>
                          </div>
                        </div>

                        <span className="hidden sm:inline-block text-[11px] font-mono px-2.5 py-1 rounded-full bg-navy-800 border border-blue-electric/20 text-gray-300 flex-shrink-0">
                          {item.tag}
                        </span>
                      </div>

                      <p className="text-sm text-gray-300 leading-relaxed mt-2">
                        {item.description}
                      </p>
                    </motion.div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
