import { motion, useReducedMotion } from "motion/react";

type Props = {
  stage?: "idle" | "email" | "otp" | "success";
};

export function AuthIllustration({ stage = "idle" }: Props) {
  const reduceMotion = useReducedMotion();
  const isAnimating = stage === "idle" && !reduceMotion;

  return (
    <div className="auth-illustration">
      <img src="/images/signup-page-1.jpg" className="auth-town" alt="" />

      <div className="auth-editorial">
        <span>THE DAILY EDITION</span>
        <h2>Every day has a story.</h2>
        <p>Make curiosity your daily ritual.</p>
      </div>

      <motion.div
        className="newspaper-boy"
        animate={{
          x: isAnimating ? ["-35%", "35%", "-35%"] : "0%",
          rotate: isAnimating ? [-1, 1, -1] : 0,
        }}
        transition={{
          duration: isAnimating ? 8 : 0.4,
          repeat: isAnimating ? Infinity : 0,
          ease: "easeInOut",
        }}
      >
        <img src="/images/signup-page-02.png" alt="Newspaper delivery boy" />
      </motion.div>

      <span className="auth-edition">NewsCanvas · Est. 2026</span>
    </div>
  );
}
