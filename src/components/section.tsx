import type { ReactNode } from "react";
import { motion } from "framer-motion";

export function Section({
  eyebrow,
  title,
  intro,
  children,
  className = "",
  id,
}: {
  eyebrow?: string;
  title?: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={`container-page py-20 md:py-28 ${className}`}>
      {(eyebrow || title || intro) && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="mx-auto mb-12 max-w-3xl"
        >
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          {title && (
            <h2 className="mt-3 font-display text-3xl leading-tight text-brand md:text-5xl">{title}</h2>
          )}
          {intro && <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{intro}</p>}
        </motion.div>
      )}
      {children}
    </section>
  );
}

export function PageHeader({
  eyebrow,
  title,
  intro,
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
}) {
  return (
    <div className="border-b border-border bg-secondary/40">
      <div className="container-page py-20 md:py-28">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl"
        >
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-3 font-display text-4xl leading-[1.05] text-brand md:text-6xl">{title}</h1>
          {intro && <p className="mt-6 text-lg leading-relaxed text-muted-foreground">{intro}</p>}
        </motion.div>
      </div>
    </div>
  );
}
