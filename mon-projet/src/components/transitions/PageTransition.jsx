import { motion, useIsPresent, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { transition } from '../../data/transition.js'

const wrapperVariants = {
  rest: {},
  covered: {},
  idle: {},
  exit: {
    transition: { when: 'afterChildren' },
  },
}

const pageVariants = {
  rest: {
    scale: 1,
    transformOrigin: '50% 0%',
  },
  covered: {
    scale: 1.06,
    transformOrigin: '50% 0%',
  },
  idle: {
    scale: 1,
    transformOrigin: '50% 0%',
    transition: {
      duration: transition.timings.settle,
      ease: transition.easing.settle,
    },
  },
  exit: {
    scale: 1.03,
    transformOrigin: '50% 0%',
    transition: {
      duration: transition.timings.close,
      ease: transition.easing.close,
    },
  },
}

function createBarVariants(origin) {
  return {
    rest: {
      scaleY: 0,
      transformOrigin: origin,
    },
    covered: {
      scaleY: 1,
      transformOrigin: origin,
    },
    idle: {
      scaleY: 0,
      transformOrigin: origin,
      transition: {
        duration: transition.timings.open,
        delay: transition.timings.cut,
        ease: transition.easing.open,
      },
    },
    exit: {
      scaleY: 1,
      transformOrigin: origin,
      transition: {
        duration: transition.timings.close,
        ease: transition.easing.close,
      },
    },
  }
}

const topBarVariants = createBarVariants('top')
const bottomBarVariants = createBarVariants('bottom')

const streakVariants = {
  rest: {
    scaleX: 0,
    opacity: 0,
  },
  covered: {
    scaleX: 0,
    opacity: 0,
  },
  idle: {
    scaleX: [0, 1, 1],
    opacity: [0, 1, 0],
    transition: {
      duration: transition.timings.cut,
      ease: transition.easing.cut,
    },
  },
  exit: {
    scaleX: 0,
    opacity: 0,
  },
}

const titleVariants = {
  rest: { opacity: 0 },
  covered: { opacity: 0 },
  idle: {
    opacity: [0, 1, 0],
    transition: {
      duration: transition.timings.cut,
      ease: transition.easing.cut,
    },
  },
  exit: { opacity: 0 },
}

function PageTransition({
  children,
  initialLoad,
  title,
  focusAfterReveal,
  onRevealed,
}) {
  const reducedMotion = useReducedMotion()
  const isPresent = useIsPresent()
  const [isInitialPage] = useState(initialLoad)
  const shouldAnimate = !reducedMotion

  useEffect(() => {
    if (reducedMotion && isPresent && focusAfterReveal) onRevealed()
  }, [focusAfterReveal, isPresent, onRevealed, reducedMotion])

  const handleOpenComplete = () => {
    if (isPresent && focusAfterReveal) onRevealed()
  }

  return (
    <motion.div
      variants={wrapperVariants}
      initial={shouldAnimate ? (isInitialPage ? 'rest' : 'covered') : false}
      animate={shouldAnimate && isInitialPage ? 'rest' : 'idle'}
      exit={shouldAnimate ? 'exit' : undefined}
    >
      {!reducedMotion && (
        <div className="fixed inset-0 z-[200] pointer-events-none" aria-hidden="true">
          <motion.div
            variants={topBarVariants}
            className="absolute inset-x-0 top-0 h-1/2"
            style={{
              backgroundColor: transition.colors.bar,
              willChange: 'transform',
            }}
            onAnimationComplete={handleOpenComplete}
          />
          <motion.div
            variants={bottomBarVariants}
            className="absolute inset-x-0 bottom-0 h-1/2"
            style={{
              backgroundColor: transition.colors.bar,
              willChange: 'transform',
            }}
          />
          <motion.div
            variants={streakVariants}
            className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2"
            style={{
              backgroundColor: transition.colors.streak,
              boxShadow: transition.streakGlow,
              willChange: 'transform',
            }}
          />
          <motion.div
            variants={titleVariants}
            className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center whitespace-nowrap text-center"
            style={{ color: transition.colors.title }}
          >
            <span
              className="mb-4 h-[2px] w-10"
              style={{ backgroundColor: transition.colors.streak }}
            />
            <span className="font-[Bebas_Neue] text-5xl uppercase tracking-[0.16em] md:text-7xl">
              {title}
            </span>
            <span
              className="mt-3 font-sans text-xs tracking-[0.28em]"
              style={{ color: transition.colors.subtitle }}
            >
              ACR CAR RENTAL
            </span>
          </motion.div>
        </div>
      )}
      <motion.div
        variants={reducedMotion ? undefined : pageVariants}
        initial={shouldAnimate ? (isInitialPage ? 'rest' : 'covered') : false}
        animate={shouldAnimate && isInitialPage ? 'rest' : 'idle'}
        exit={shouldAnimate ? 'exit' : undefined}
      >
        {children}
      </motion.div>
    </motion.div>
  )
}

export default PageTransition
