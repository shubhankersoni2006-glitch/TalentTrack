import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import {
  BarChart3,
  BookOpen,
  Brain,
  CheckCircle2,
  Circle,
  FileText,
  Filter,
  Bolt,
  MonitorPlay,
  Rocket,
  Search,
  ShieldCheck,
  Star,
  Trophy,
  UserCheck,
} from 'lucide-react'
import { Logo } from '../components/common/Logo'

const heroStats = [
  { value: '12,500+', label: 'Students' },
  { value: '350+', label: 'Courses' },
  { value: '150+', label: 'Trainers' },
  { value: '97%', label: 'Completion' },
]

const companyLogos = ['Google', 'Microsoft', 'Amazon', 'Infosys', 'TCS', 'Coforge', 'Accenture']

const tabItems = ['Trending', 'Popular', 'Newest', 'AI Recommended']

const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'Courses', href: '#courses' },
  { label: 'Learning Paths', href: '#learning-paths' },
  { label: 'For Trainers', href: '#for-trainers' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
]

const courseCards = [ 
  {
    title: 'React Full Stack Developer',
    trainer: 'Aanya Sharma',
    students: '3.8k',
    duration: '8h 20m',
    level: 'Advanced',
    price: '₹2,499',
    badge: 'AI Recommended',
    color: 'from-cyan-500/20 to-emerald-500/10',
  },
  {
    title: 'Java Spring Boot Mastery',
    trainer: 'Rahul Mehta',
    students: '2.9k',
    duration: '9h 10m',
    level: 'Intermediate',
    price: '₹1,999',
    badge: 'Trending',
    color: 'from-slate-700/50 to-slate-800/80',
  },
  {
    title: 'Python for Data Science',
    trainer: 'Nidhi Kapoor',
    students: '4.2k',
    duration: '10h 15m',
    level: 'Beginner',
    price: 'Free',
    badge: 'Popular',
    color: 'from-cyan-500/15 to-slate-800/80',
  },
  {
    title: 'UI/UX Design Fundamentals',
    trainer: 'Maya Patel',
    students: '1.7k',
    duration: '6h 45m',
    level: 'Beginner',
    price: '₹999',
    badge: 'New',
    color: 'from-violet-500/15 to-slate-800/80',
  },
]

const learningPaths = [
  {
    title: 'Frontend Developer',
    items: ['HTML', 'CSS', 'JavaScript', 'React', 'Tailwind'],
    color: 'from-emerald-500/20 to-cyan-500/10',
  },
  {
    title: 'Backend Developer',
    items: ['Node.js', 'Express', 'PostgreSQL', 'Docker', 'API'],
    color: 'from-cyan-500/20 to-slate-700/60',
  },
  {
    title: 'Full Stack Developer',
    items: ['React', 'Node.js', 'GraphQL', 'CI/CD', 'Cloud'],
    color: 'from-violet-500/20 to-slate-800/70',
  },
  {
    title: 'Data Science',
    items: ['Python', 'Pandas', 'ML', 'Statistics', 'Dashboard'],
    color: 'from-emerald-500/10 to-cyan-500/10',
  },
]

const benefitItems = [
  'AI Personalized Learning',
  'Adaptive Assessments',
  'Live Skill Analytics',
  'Hands-on Projects',
  'Industry Certificates',
  'Learning Streaks',
  'XP & Gamification',
  'Career Ready Courses',
]

const features = [
  {
    icon: Bolt,
    title: 'Adaptive Learning',
    description: 'Content adapts to your strengths and growth path with intelligent pacing.',
  },
  {
    icon: Brain,
    title: 'AI Question Generator',
    description: 'Create tailored assessments instantly with smart AI question generation.',
  },
  {
    icon: BarChart3,
    title: 'Skill Gap Analytics',
    description: 'See which skills need focus and follow a data-driven learning strategy.',
  },
  {
    icon: ShieldCheck,
    title: 'Smart Certificates',
    description: 'Earn verified credentials as you complete courses and learning paths.',
  },
  {
    icon: Trophy,
    title: 'Gamification',
    description: 'Build momentum with streaks, XP, badges, and achievement milestones.',
  },
  {
    icon: MonitorPlay,
    title: 'Personalized Dashboard',
    description: 'A central view of progress, analytics, and next best actions for learners.',
  },
]

const previewCards = [
  { title: 'Dashboard', label: 'Progress & Analytics' },
  { title: 'Browse Courses', label: 'Course Catalog' },
  { title: 'Assessment', label: 'Smart Testing' },
  { title: 'Performance Analytics', label: 'Skill Insights' },
  { title: 'Certificates', label: 'Verified Awards' },
  { title: 'Leaderboard', label: 'Top Learners' },
]

const testimonials = [
  {
    name: 'Sakshi Verma',
    role: 'UI Designer',
    rating: 5,
    feedback: 'TalentTrack transformed my learning journey with smart course recommendations and live progress insights.',
  },
  {
    name: 'Amit Sinha',
    role: 'Backend Engineer',
    rating: 5,
    feedback: 'The AI assessments were spot on and helped me focus on the skills that matter most.',
  },
  {
    name: 'Naina Gupta',
    role: 'Data Analyst',
    rating: 5,
    feedback: 'The platform feels polished, premium, and truly career-oriented. It boosted my confidence fast.',
  },
]

const faqs = [
  {
    question: 'How does adaptive learning work?',
    answer: 'TalentTrack tracks your performance and adapts content difficulty so every path stays personalized and efficient.',
  },
  {
    question: 'Can trainers create courses?',
    answer: 'Yes — trainers can build courses, add modules, and use AI to generate assessments on the fly.',
  },
  {
    question: 'Are certificates downloadable?',
    answer: 'Certificates are issued digitally and can be downloaded or shared once you complete a course or learning path.',
  },
  {
    question: 'How is progress tracked?',
    answer: 'Progress is tracked automatically across courses, assessments, skills, and completion milestones.',
  },
  {
    question: 'Is AI used in assessments?',
    answer: 'Absolutely — AI generates adaptive questions and creates tailored assessment paths for every learner.',
  },
]

function Landing() {
  const navigate = useNavigate()
  const { isAuthenticated, role } = useAuth()
  const [searchValue, setSearchValue] = useState('')
  const [activeTab, setActiveTab] = useState('Trending')
  const [activeFaq, setActiveFaq] = useState(0)

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const query = searchValue.trim()
    navigate(query ? `/courses?q=${encodeURIComponent(query)}` : '/courses')
  }

  return (
    <div id="home" className="bg-[#07111F] text-slate-100 overflow-x-hidden">
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-slate-950/10 border-b border-slate-800/40">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4 lg:px-8">
          <Link to="/" className="flex items-center gap-3 text-lg font-semibold tracking-tight text-white">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/15 ring-1 ring-emerald-500/20">
              <Logo />
            </span>
            TalentTrack
          </Link>
          <nav className="hidden items-center gap-8 lg:flex">
            {navLinks.map((nav) => (
              <a key={nav.label} href={nav.href} className="text-slate-300 transition hover:text-white">
                {nav.label}
              </a>
            ))}
          </nav>
          <div className="hidden items-center gap-3 lg:flex">
            <form onSubmit={handleSearchSubmit} className="relative hidden md:flex items-center rounded-full border border-slate-700/70 bg-slate-950/80 px-3 py-2 text-slate-400 transition focus-within:border-emerald-500/50">
              <Search className="mr-2 h-4 w-4 text-slate-500" />
              <input
                type="search"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Search courses..."
                className="w-48 bg-transparent text-sm text-slate-200 placeholder:text-slate-500 outline-none"
              />
            </form>
            {isAuthenticated ? (
              <>
                <Link to="/profile" className="rounded-full px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-900 hover:text-white">
                  My Profile
                </Link>
                <Link to={role === 'Trainer' || role === 'Admin' ? '/trainer/dashboard' : '/trainee/dashboard'} className="rounded-full bg-emerald-500 px-5 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400">
                  Dashboard
                </Link>
              </>
            ) : (
              <>
                <Link to="/login" className="rounded-full px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-900 hover:text-white">
                  Sign In
                </Link>
                <Link to="/register" className="rounded-full bg-emerald-500 px-5 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400">
                  Get Started
                </Link>
              </>
            )}
          </div>
          <button className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-slate-300 lg:hidden">
            <Filter className="h-4 w-4" /> Menu
          </button>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden pt-10 lg:pt-14">
          <div className="absolute -right-20 top-20 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />
          <div className="absolute left-0 top-48 h-80 w-80 rounded-full bg-cyan-500/10 blur-3xl" />
          <div className="mx-auto max-w-7xl px-6 pb-20 pt-8 lg:px-8">
            <div className="grid gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
              <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
                <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300">
                  <Rocket className="h-4 w-4" />
                  <span>AI Powered Learning Platform</span>
                </div>
                <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                  Learn <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">Smarter.</span>
                  <br />
                  Grow <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">Faster.</span>
                  <br />
                  Get <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">Hired.</span>
                </h1>
                <p className="mt-6 max-w-xl text-slate-300 leading-8 text-base sm:text-lg">
                  Master industry-ready skills with adaptive learning, AI-generated assessments, personalized learning paths, real-time analytics, and hands-on projects.
                </p>

                <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                  <Link to="/register" className="inline-flex items-center justify-center rounded-2xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400">
                    Start Learning
                  </Link>
                  <Link to="/courses" className="inline-flex items-center justify-center rounded-2xl border border-slate-700 bg-slate-950/80 px-6 py-3 text-sm font-semibold text-white transition hover:border-emerald-500 hover:text-emerald-300">
                    Browse Courses
                  </Link>
                </div>

                <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {heroStats.map((stat) => (
                    <div key={stat.label} className="rounded-3xl border border-slate-800/70 bg-slate-950/70 p-5 backdrop-blur-xl shadow-xl shadow-emerald-500/5">
                      <p className="text-2xl font-semibold text-white">{stat.value}</p>
                      <p className="mt-2 text-sm text-slate-400">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </motion.div>

              <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7 }} className="relative">
                <div className="relative overflow-hidden rounded-4xl border border-slate-800/70 bg-slate-950/90 p-6 shadow-2xl shadow-emerald-500/5">
                  <div className="absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-emerald-400/80 via-cyan-400/80 to-slate-400/60" />
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm uppercase tracking-[0.32em] text-slate-500">TalentTrack Dashboard</p>
                      <h2 className="mt-3 text-2xl font-semibold text-white">Learning progress</h2>
                    </div>
                    <div className="rounded-3xl bg-slate-900/80 px-4 py-2 text-sm text-slate-300">Live</div>
                  </div>

                  <div className="mt-8 rounded-[1.75rem] border border-slate-800/70 bg-slate-900/90 p-5">
                    <div className="flex items-end justify-between gap-4">
                      <div>
                        <p className="text-sm text-slate-400">Course progress</p>
                        <p className="text-3xl font-semibold text-white">72%</p>
                      </div>
                      <div className="rounded-3xl bg-slate-950/80 px-3 py-2 text-xs text-emerald-300">Intermediate</div>
                    </div>
                    <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-800">
                      <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400" />
                    </div>
                    <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                      <span>Completed 24 of 36 lessons</span>
                      <span>4 days ago</span>
                    </div>
                  </div>

                  <div className="mt-7 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-[1.75rem] border border-slate-800/70 bg-slate-900/90 p-5">
                      <p className="text-sm text-slate-400">Learning streak</p>
                      <p className="mt-3 text-2xl font-semibold text-white">14 days</p>
                    </div>
                    <div className="rounded-[1.75rem] border border-slate-800/70 bg-slate-900/90 p-5">
                      <p className="text-sm text-slate-400">XP earned</p>
                      <p className="mt-3 text-2xl font-semibold text-white">1,240</p>
                    </div>
                  </div>

                  <div className="mt-7 grid gap-4 grid-cols-1 sm:grid-cols-2">
                    <div className="rounded-[1.75rem] border border-slate-800/70 bg-slate-900/90 p-5">
                      <p className="text-sm text-slate-400">Skill graph</p>
                      <div className="mt-4 h-24 rounded-3xl bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 p-2">
                        <div className="relative h-full">
                          <div className="absolute bottom-0 left-0 h-3 w-3 rounded-full bg-cyan-400" />
                          <div className="absolute bottom-6 left-12 h-2 w-2 rounded-full bg-emerald-400" />
                          <div className="absolute bottom-10 left-24 h-3 w-3 rounded-full bg-cyan-300" />
                          <div className="absolute bottom-4 left-36 h-2 w-2 rounded-full bg-emerald-300" />
                          <div className="absolute bottom-12 left-48 h-3 w-3 rounded-full bg-cyan-400" />
                        </div>
                      </div>
                    </div>
                    <div className="rounded-[1.75rem] border border-slate-800/70 bg-slate-900/90 p-5">
                      <p className="text-sm text-slate-400">Certificates</p>
                      <div className="mt-4 flex items-center gap-3">
                        <div className="rounded-3xl bg-slate-950/80 p-3 text-emerald-300">
                          <Star className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-xl font-semibold text-white">5 earned</p>
                          <p className="text-sm text-slate-500">Verified by TalentTrack</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        <section id="for-trainers" className="mx-auto max-w-7xl px-6 pb-20 lg:px-8">
          <div className="flex flex-col items-center gap-4 text-center">
            <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Trusted by learners from</p>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
              {companyLogos.map((logo) => (
                <div key={logo} className="rounded-3xl border border-slate-800/60 bg-slate-950/80 px-4 py-3 text-center text-sm text-slate-400 shadow-xl shadow-slate-950/20">
                  {logo}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="courses" className="border-t border-slate-800/70 py-20">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.32em] text-emerald-300">Popular Courses</p>
                <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">Explore premium learning paths</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {tabItems.map((tab) => (
                  <button key={tab} onClick={() => setActiveTab(tab)} className={`rounded-full px-4 py-2 text-sm transition ${activeTab === tab ? 'bg-emerald-500 text-slate-950' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'}`}>
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-2 xl:grid-cols-4">
              {courseCards.map((course) => (
                <motion.div key={course.title} whileHover={{ y: -6 }} className="group overflow-hidden rounded-4xl border border-slate-800/70 bg-slate-950/90 p-6 shadow-xl shadow-slate-950/20 transition">
                  <div className={`rounded-3xl bg-gradient-to-br ${course.color} p-4 shadow-inner shadow-cyan-500/5`}>
                    <div className="mb-4 flex items-center justify-between">
                      <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-slate-200">{course.badge}</span>
                      <div className="h-10 w-10 rounded-3xl bg-slate-900/60" />
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-2">{course.title}</h3>
                    <p className="text-sm text-slate-400">{course.trainer}</p>
                  </div>
                  <div className="mt-5 space-y-4">
                    <div className="flex items-center justify-between text-sm text-slate-400">
                      <span>{course.students} students</span>
                      <span>{course.duration}</span>
                    </div>
                    <div className="flex items-center justify-between rounded-3xl border border-slate-800/80 bg-slate-900/80 px-4 py-3 text-sm text-slate-300">
                      <span>{course.level}</span>
                      <span className="text-emerald-300 font-semibold">{course.price}</span>
                    </div>
                    <button className="w-full rounded-3xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400">
                      Enroll Now
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section id="learning-paths" className="border-t border-slate-800/70 py-20">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="mb-10 max-w-2xl">
              <p className="text-sm uppercase tracking-[0.32em] text-emerald-300">Learning Paths</p>
              <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">Build your modern career roadmap</h2>
            </div>
            <div className="grid gap-6 lg:grid-cols-4">
              {learningPaths.map((path) => (
                <motion.div key={path.title} whileHover={{ y: -6 }} className={`rounded-4xl border border-slate-800/70 bg-slate-950/90 p-6 shadow-xl shadow-slate-950/20 ${path.color}`}>
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-semibold text-white">{path.title}</h3>
                    <div className="rounded-3xl bg-slate-900/80 px-3 py-2 text-xs text-slate-300">Certificate</div>
                  </div>
                  <div className="mt-6 space-y-3">
                    {path.items.map((item) => (
                      <div key={item} className="flex items-center gap-3 text-slate-300">
                        <Circle className="h-2.5 w-2.5 text-emerald-400" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section id="about" className="border-t border-slate-800/70 py-20">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }} className="relative overflow-hidden rounded-4xl border border-slate-800/70 bg-gradient-to-br from-slate-950/80 to-slate-900/95 p-8 shadow-2xl shadow-emerald-500/5">
                <div className="absolute -left-16 top-10 h-40 w-40 rounded-full bg-emerald-500/10 blur-3xl" />
                <div className="relative z-10 grid gap-4 rounded-4xl border border-slate-800/70 bg-slate-950/90 p-6 shadow-lg shadow-slate-950/20">
                  <div className="flex items-center justify-between rounded-3xl bg-slate-900/80 p-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Live View</p>
                      <p className="mt-2 text-sm text-slate-300">Course dashboard</p>
                    </div>
                    <div className="rounded-3xl bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">Active</div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-3xl bg-slate-900/80 p-4">
                      <p className="text-sm text-slate-400">Skill Growth</p>
                      <p className="mt-3 text-xl font-semibold text-white">+18%</p>
                    </div>
                    <div className="rounded-3xl bg-slate-900/80 p-4">
                      <p className="text-sm text-slate-400">Weekly Focus</p>
                      <p className="mt-3 text-xl font-semibold text-white">6h 30m</p>
                    </div>
                  </div>
                  <div className="rounded-[1.75rem] border border-slate-800/70 bg-slate-900/95 p-5">
                    <p className="text-sm text-slate-400">Recent Activity</p>
                    <div className="mt-4 space-y-3">
                      <div className="rounded-3xl bg-slate-950/80 p-3 text-sm text-slate-300">Completed React Hooks Assessment · 2h ago</div>
                      <div className="rounded-3xl bg-slate-950/80 p-3 text-sm text-slate-300">Earned UI Design Certificate · 1d ago</div>
                    </div>
                  </div>
                </div>
              </motion.div>

              <div>
                <p className="text-sm uppercase tracking-[0.32em] text-emerald-300">Why Choose TalentTrack</p>
                <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">A premium platform built for growth</h2>
                <p className="mt-6 text-slate-400 leading-8 sm:text-lg">TalentTrack blends AI, analytics, and career-ready learning into one elegant experience — built for ambitious learners and trainers.</p>
                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                  {benefitItems.map((benefit) => (
                    <div key={benefit} className="flex items-start gap-3 rounded-3xl border border-slate-800/70 bg-slate-950/80 p-5">
                      <div className="mt-1 rounded-2xl bg-emerald-500/10 p-3 text-emerald-300">
                        <CheckCircle2 className="h-5 w-5" />
                      </div>
                      <p className="text-sm text-slate-200">{benefit}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="border-t border-slate-800/70 py-20">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="mb-10 max-w-2xl">
              <p className="text-sm uppercase tracking-[0.32em] text-emerald-300">Platform Features</p>
              <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">Modern tools for smarter learning</h2>
            </div>
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {features.map((feature) => (
                <motion.div key={feature.title} whileHover={{ y: -8 }} className="group rounded-4xl border border-slate-800/70 bg-slate-950/90 p-6 shadow-xl shadow-slate-950/20 transition">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-3xl bg-emerald-500/10 text-emerald-300 mb-4">
                    <feature.icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-3">{feature.title}</h3>
                  <p className="text-slate-400 leading-relaxed">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section id="preview" className="border-t border-slate-800/70 py-20">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="mb-10">
              <p className="text-sm uppercase tracking-[0.32em] text-emerald-300">See TalentTrack in Action</p>
              <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">Preview the platform experience</h2>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {previewCards.map((card) => (
                <motion.div key={card.title} whileHover={{ y: -6 }} transition={{ duration: 0.2 }} className="rounded-4xl border border-slate-800/70 bg-slate-950/90 p-6 shadow-xl shadow-slate-950/20">
                  <div className="mb-5 h-44 rounded-[1.75rem] bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 p-5 text-white shadow-inner shadow-slate-950/30">
                    <div className="flex items-center justify-between text-sm text-slate-300">
                      <span>{card.label}</span>
                      <span className="rounded-full bg-slate-900/80 px-3 py-1">Live</span>
                    </div>
                    <div className="mt-16 h-16 rounded-3xl bg-slate-900/70" />
                  </div>
                  <h3 className="text-lg font-semibold text-white">{card.title}</h3>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section id="achievements" className="border-t border-slate-800/70 py-20">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="grid gap-6 md:grid-cols-5">
              {[
                { number: '150+', label: 'Trainers' },
                { number: '350+', label: 'Courses' },
                { number: '20K+', label: 'Assessments' },
                { number: '12K+', label: 'Students' },
                { number: '95%', label: 'Success Rate' },
              ].map((counter) => (
                <div key={counter.label} className="rounded-4xl border border-slate-800/70 bg-slate-950/90 p-6 text-center shadow-xl shadow-slate-950/20">
                  <p className="text-3xl font-semibold text-white">{counter.number}</p>
                  <p className="mt-3 text-sm text-slate-400">{counter.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="testimonials" className="border-t border-slate-800/70 py-20">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="mb-10">
              <p className="text-sm uppercase tracking-[0.32em] text-emerald-300">Testimonials</p>
              <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">What learners love about TalentTrack</h2>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {testimonials.map((item) => (
                <motion.div key={item.name} whileHover={{ y: -6 }} className="rounded-4xl border border-slate-800/70 bg-slate-950/90 p-6 shadow-xl shadow-slate-950/20">
                  <div className="mb-5 flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-emerald-500/10 text-emerald-300">{item.name.split(' ')[0][0]}</div>
                    <div>
                      <p className="font-semibold text-white">{item.name}</p>
                      <p className="text-sm text-slate-400">{item.role}</p>
                    </div>
                  </div>
                  <div className="mb-4 flex gap-1 text-amber-400">
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4" />
                    ))}
                  </div>
                  <p className="text-slate-300 leading-7">“{item.feedback}”</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="border-t border-slate-800/70 py-20">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="mb-10 max-w-2xl">
              <p className="text-sm uppercase tracking-[0.32em] text-emerald-300">How it works</p>
              <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">A simple path to achievement</h2>
            </div>
            <div className="grid gap-8 lg:grid-cols-5">
              {[
                { title: 'Register', icon: UserCheck },
                { title: 'Choose Course', icon: BookOpen },
                { title: 'Learn', icon: MonitorPlay },
                { title: 'Take Assessment', icon: FileText },
                { title: 'Earn Certificate', icon: Trophy },
              ].map((step, idx) => (
                <div key={step.title} className="relative rounded-4xl border border-slate-800/70 bg-slate-950/90 p-6 text-center shadow-xl shadow-slate-950/20">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-3xl bg-emerald-500/10 text-emerald-300">
                    <step.icon className="h-5 w-5" />
                  </div>
                  <p className="text-lg font-semibold text-white">{step.title}</p>
                  {idx < 4 && <div className="pointer-events-none absolute right-0 top-1/2 hidden h-px w-14 bg-slate-700 md:block" />}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="border-t border-slate-800/70 py-20">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="mb-10 max-w-2xl">
              <p className="text-sm uppercase tracking-[0.32em] text-emerald-300">FAQ</p>
              <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">Frequently asked questions</h2>
            </div>
            <div className="space-y-4">
              {faqs.map((item, index) => (
                <div key={item.question} className="overflow-hidden rounded-4xl border border-slate-800/70 bg-slate-950/90">
                  <button type="button" onClick={() => setActiveFaq(index)} className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-lg font-semibold text-white">
                    {item.question}
                    <span className="text-emerald-300">{activeFaq === index ? '-' : '+'}</span>
                  </button>
                  {activeFaq === index && (
                    <div className="border-t border-slate-800/70 px-6 pb-6 text-slate-400">{item.answer}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="cta" className="border-t border-slate-800/70 py-20">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="rounded-4xl border border-slate-800/70 bg-gradient-to-br from-slate-950/90 to-slate-900/95 p-10 shadow-2xl shadow-emerald-500/10 lg:flex lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <p className="text-sm uppercase tracking-[0.32em] text-emerald-300">Ready to start your learning journey?</p>
                <h2 className="mt-4 text-4xl font-semibold text-white sm:text-5xl">Join thousands of learners improving their careers with TalentTrack.</h2>
                <p className="mt-5 text-slate-300 leading-7">A premium AI-powered learning platform designed to inspire skill growth and career success.</p>
              </div>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:mt-0">
                <Link to="/register" className="rounded-3xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400">
                  Start Learning
                </Link>
                <Link to="/courses" className="rounded-3xl border border-slate-700 px-6 py-3 text-sm font-semibold text-white transition hover:border-emerald-500">
                  Browse Courses
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800/70 bg-slate-950/95 text-slate-400">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-20 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-8">
          <div>
            <Link to="/" className="mb-4 inline-flex items-center gap-3 text-2xl font-semibold text-white">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/15 ring-1 ring-emerald-500/20">
                <Logo />
              </span>
              TalentTrack
            </Link>
            <p className="mt-4 max-w-sm text-slate-400">A premium AI-driven learning and assessment platform for ambitious learners and trainers.</p>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-400">Product</h3>
            <ul className="mt-5 space-y-3 text-sm">
              <li><a href="#courses" className="hover:text-white">Courses</a></li>
              <li><a href="#learning-paths" className="hover:text-white">Learning Paths</a></li>
              <li><a href="#features" className="hover:text-white">Features</a></li>
              <li><a href="#preview" className="hover:text-white">Platform Preview</a></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-400">Company</h3>
            <ul className="mt-5 space-y-3 text-sm">
              <li><a href="#about" className="hover:text-white">About</a></li>
              <li><a href="#for-trainers" className="hover:text-white">Trainers</a></li>
              <li><a href="#contact" className="hover:text-white">Contact</a></li>
              <li><a href="#" className="hover:text-white">Blog</a></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-400">Legal</h3>
            <ul className="mt-5 space-y-3 text-sm">
              <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white">Terms</a></li>
              <li><a href="#" className="hover:text-white">Support</a></li>
              <li><a href="#" className="hover:text-white">Social</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-800/70 px-6 py-6 text-sm text-slate-600 sm:flex sm:items-center sm:justify-between sm:px-8">
          <p>© 2026 TalentTrack. All rights reserved.</p>
          <div className="flex items-center gap-3 mt-4 sm:mt-0">
            <span className="h-9 w-9 rounded-full bg-slate-900/80 text-slate-300 flex items-center justify-center">F</span>
            <span className="h-9 w-9 rounded-full bg-slate-900/80 text-slate-300 flex items-center justify-center">T</span>
            <span className="h-9 w-9 rounded-full bg-slate-900/80 text-slate-300 flex items-center justify-center">L</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Landing
