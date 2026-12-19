import { useRef, useCallback, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Icon } from "../../lib/Icon";
import { personalInfo, cvFileName, cvUrl } from "../../data/personal";
import ProfessionalPhoto from "../../assets/ProfessionalPhoto.jpeg";
import Container from "../layout/Container";
import { Link } from "react-router-dom";

export function HeroSection() {
  const { t, i18n } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const setGlowActive = useCallback((active: boolean) => {
    containerRef.current?.classList.toggle("glow-on", active);
  }, []);

  const resetHero = useCallback(() => {
    // Reset the tilt, but leave --hero-mouse-x/y where they are: snapping the
    // glow back to the centre while it fades out looked like a glitch.
    const wrapper = wrapperRef.current;
    if (wrapper) {
      wrapper.style.transform = "rotateX(0deg) rotateY(0deg)";
    }
    containerRef.current?.classList.remove("glow-on");
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const container = containerRef.current;
      const wrapper = wrapperRef.current;
      if (!container || !wrapper) return;

      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      // Chrome keeps dispatching mousemove (with edge-clamped coordinates)
      // while the cursor sits on the browser UI (toolbar/tabs/bookmarks bar).
      // Treat viewport-edge events as "left the page" so the tilt resets and
      // the glow hides instead of freezing in place.
      if (
        e.clientX <= 0 ||
        e.clientY <= 0 ||
        e.clientX >= window.innerWidth - 1 ||
        e.clientY >= window.innerHeight - 1
      ) {
        resetHero();
        return;
      }

      // Ignore anything that isn't genuinely over the illustration so the
      // tilt and glow can never be driven from off-page positions.
      const TOLERANCE = 40;
      if (
        e.clientX < rect.left - TOLERANCE ||
        e.clientX > rect.right + TOLERANCE ||
        e.clientY < rect.top - TOLERANCE ||
        e.clientY > rect.bottom + TOLERANCE
      ) {
        resetHero();
        return;
      }

      const clamp = (value: number, min: number, max: number) =>
        Math.min(max, Math.max(min, value));

      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const mouseX = e.clientX - centerX;
      const mouseY = e.clientY - centerY;

      const rotateX = clamp((mouseY / (rect.height / 2)) * -8, -8, 8);
      const rotateY = clamp((mouseX / (rect.width / 2)) * 8, -8, 8);

      wrapper.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

      // Move the magnetic glow with the cursor (kept outside the tilted subtree
      // so it never flickers while the wrapper rotates).
      const percentX = clamp(
        ((e.clientX - rect.left) / rect.width) * 100,
        0,
        100,
      );
      const percentY = clamp(
        ((e.clientY - rect.top) / rect.height) * 100,
        0,
        100,
      );
      container.style.setProperty("--hero-mouse-x", `${percentX}%`);
      container.style.setProperty("--hero-mouse-y", `${percentY}%`);
    },
    [resetHero],
  );

  const handleMouseLeave = useCallback(() => {
    resetHero();
  }, [resetHero]);

  // When the cursor moves off the page entirely (onto the Chrome toolbar,
  // tabs, bookmarks bar, or another window), the container's own mouseleave/
  // hover is not reliably delivered on every Chrome platform. Catch it at the
  // document/window level so the tilt resets and the glow hides.
  useEffect(() => {
    const handleDocumentMouseOut = (e: MouseEvent) => {
      if (e.relatedTarget) return; // moved to another element inside the page
      resetHero();
    };

    document.addEventListener("mouseout", handleDocumentMouseOut);
    document.documentElement.addEventListener("mouseleave", resetHero);
    window.addEventListener("blur", resetHero);
    return () => {
      document.removeEventListener("mouseout", handleDocumentMouseOut);
      document.documentElement.removeEventListener("mouseleave", resetHero);
      window.removeEventListener("blur", resetHero);
    };
  }, [resetHero]);

  return (
    <section
      id="hero"
      className="relative flex min-h-[921px] items-center  transition-all duration-1000 "
    >
      <Container>
        <div className="hero-gradient absolute inset-0 -z-10" />
        <div className="mx-auto grid w-full  items-center gap-12 md:grid-cols-2">
          <motion.div
            className="space-y-8"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <motion.div
              className="inline-flex items-center rounded-full border border-teal-edge bg-brand-soft-dim px-3 py-1 text-sm font-medium text-primary-ink"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <span className="ltr:mr-2 rtl:ml-2 inline-block h-2 w-2 animate-pulse rounded-full bg-primary" />
              {t("hero.available")}
            </motion.div>

            <div className="space-y-4">
              <h1 className="text-5xl font-extrabold tracking-tight text-foreground md:text-7xl">
                {t("hero.greeting")}
                <span className="text-primary-ink">
                  {i18n.language == "ar"
                    ? personalInfo.nameAr
                    : personalInfo.name}
                </span>
              </h1>

              <h2 className="text-2xl font-semibold text-secondary-ink md:text-3xl">
                {t("hero.title", {
                  title:
                    i18n.language == "ar"
                      ? personalInfo.titleAr
                      : personalInfo.title,
                })}
              </h2>

              <p className="max-w-lg text-lg leading-relaxed text-muted-foreground">
                {t("hero.summary", {
                  summary:
                    i18n.language == "ar"
                      ? personalInfo.summaryAr
                      : personalInfo.summary,
                })}
              </p>
            </div>

            <div className="flex flex-wrap gap-4">
              <Link
                to="/projects"
                className="flex items-center gap-2 rounded-lg bg-primary px-8 py-4 font-bold text-on-primary transition-all duration-200 hover:brightness-110 active:scale-95 w-50"
              >
                {t("hero.viewProjects")}
                <Icon name="FiArrowRight" />
              </Link>
              <a
                href={cvUrl}
                download={cvFileName}
                className="flex items-center justify-center gap-2 rounded-lg border border-input px-8 py-4 font-bold text-foreground transition-all hover:bg-accent w-50"
              >
                <Icon name="FiDownload" className="text-[20px]" />
                {t("hero.downloadCV")}
              </a>
            </div>
          </motion.div>

          <div
            className="relative hidden md:block hero-illustration-container"
            ref={containerRef}
            onMouseEnter={() => setGlowActive(true)}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          >
            {/* Glow lives OUTSIDE the tilted wrapper: keeping it inside the
                preserve-3d subtree made the browser re-composite this negative-z
                layer on every mouse move, so it flickered behind the glass cards. */}
            <div className="hero-magnetic-glow" />

            <div
              className="hero-tilt-wrapper"
              ref={wrapperRef}
              style={{ transform: "rotateX(0deg) rotateY(0deg)" }}
            >
              <div className="relative flex aspect-square w-full items-center justify-center">
                <div className="hero-tilt-inner relative h-4/5 w-4/5 overflow-hidden rounded-2xl border border-glassline shadow-2xl">
                  <img
                    alt="Hamdy Khaled Portrait"
                    className="h-full w-full object-cover transition-all duration-500 "
                    src={ProfessionalPhoto}
                  />
                  <div className="absolute inset-0 " />
                </div>

                <div className="hero-tilt-inner glass-card absolute -left-8 -top-4 max-w-[200px] rounded-xl border border-teal-edge-soft p-4 shadow-xl">
                  <div className="mb-2 flex items-center gap-2">
                    <Icon
                      name="FiTerminal"
                      className="text-xs text-primary-ink"
                    />
                    <span className="text-[10px] uppercase tracking-wider text-primary-ink/70">
                      {t("hero.techStack")}
                    </span>
                  </div>
                  <h4 className="mb-2 text-xs font-bold">
                    {t("hero.coreTechnologies")}
                  </h4>
                  <ul className="space-y-1">
                    {[
                      "ASP.NET Core",
                      "React",
                      "TypeScript",
                      "SQL Server",
                      "Redis",
                    ].map((tech) => (
                      <li
                        key={tech}
                        className="flex items-center gap-2 text-[10px] text-muted-foreground"
                      >
                        <span className="h-1 w-1 rounded-full bg-primary" />
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="hero-tilt-inner glass-card absolute -right-2 top-0 rounded-xl border border-sky-edge p-4 shadow-xl">
                  <div className="mb-1 flex items-start justify-between">
                    <span className="text-[10px] uppercase tracking-wider opacity-60">
                      {t("hero.currentFocus")}
                    </span>
                    <Icon
                      name="FiClock"
                      className="text-sm text-secondary-ink"
                    />
                  </div>
                  <div className="text-[15px] font-extrabold text-secondary-ink">
                    {t("hero.fullStack")}
                  </div>
                  <div className="mb-2 text-[10px] text-muted-foreground">
                    {t("hero.buildingScalable")}
                  </div>
                  <div className="h-1 w-full overflow-hidden rounded-full bg-plate">
                    <div className="h-full w-full bg-secondary" />
                  </div>
                </div>

                <div className="hero-tilt-inner glass-card absolute -left-12 bottom-12 rounded-xl border border-glassline p-4 shadow-xl">
                  <div className="mb-2 flex items-center gap-2">
                    <Icon name="FiZap" className="text-xs text-primary-ink" />
                    <span className="text-[10px] uppercase tracking-wider opacity-60">
                      {t("hero.projects")}
                    </span>
                  </div>
                  <div className="text-2xl font-extrabold text-primary-ink">
                    {personalInfo.projectCount}+
                  </div>
                  <div className="text-[10px] text-muted-foreground">
                    {t("hero.completedFullStackProjects")}
                  </div>
                </div>

                <div className="hero-tilt-inner glass-card absolute -bottom-4 -right-8 rounded-xl border border-orange-edge p-4 shadow-xl">
                  <div className="mb-2 flex items-center gap-2">
                    <Icon
                      name="FiCheckCircle"
                      className="text-sm text-tertiary-ink"
                    />
                    <span className="text-[10px] uppercase tracking-wider opacity-60">
                      {t("hero.specialization")}
                    </span>
                  </div>
                  <ul className="mt-2 space-y-1">
                    {personalInfo.specializations.map((spec) => (
                      <li
                        key={spec}
                        className="flex items-center gap-2 text-[10px] text-muted-foreground"
                      >
                        <span className="h-1 w-1 rounded-full bg-tertiary" />
                        {spec}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
