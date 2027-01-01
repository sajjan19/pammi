import Link from "next/link";
import { isPlaceholder, textUrl } from "@/lib/content";
import { getDictionary } from "@/lib/dictionary";
import { getLang } from "@/lib/i18n-server";
import { getContent } from "@/lib/localize";
import { StepsNeedle } from "@/components/steps-needle";
import { Icon } from "@/components/icon";
import { Illustration } from "@/components/illustration";
import { SuitOpening } from "@/components/suit-opening";
import styles from "./page.module.css";

export default async function Home() {
  const lang = await getLang();
  const t = getDictionary(lang);
  const { business, garments, steps } = getContent(lang);

  const textHref = textUrl(t.contact.textMessage);

  const punjabiSuit =
    garments.find((garment) => garment.slug === "salwar-kameez") ?? garments[0];

  return (
    <>
      <SuitOpening
        lang={lang}
        intro={business.intro}
        suitDays={punjabiSuit.turnaroundDays}
      />

      <section className="section">
        <div className="container">
          <h2 className={styles.sectionTitle}>{t.home.makesTitle}</h2>

          {/* Everything she makes, once: suits first, then turbans and
              alterations. Each card shows how long it takes. */}
          <div className={styles.garmentGrid}>
            {garments.map((garment) => (
              <Link
                key={garment.slug}
                href={`/services#${garment.slug}`}
                className={styles.garmentCard}
              >
                <div className={styles.garmentArt}>
                  <Illustration src={garment.image} alt="" />
                </div>
                <h3 className={styles.garmentName}>{garment.name}</h3>
                <span className={styles.garmentFoot}>
                  {t.common.aboutDays(garment.turnaroundDays)} →
                </span>
              </Link>
            ))}
          </div>

          <p className={styles.turnaroundNote}>{t.home.turnaroundNote}</p>
        </div>
      </section>

      <section className="section section-tinted">
        <div className="container">
          <h2 className={styles.sectionTitle}>{t.common.howItWorks}</h2>

          <ol className={styles.steps}>
            {steps.map((step, i) => (
              <li
                key={step.title}
                className={styles.step}
                style={{ "--i": i } as React.CSSProperties}
              >
                <span
                  className={styles.stepIcon}
                  aria-hidden="true"
                  data-step-icon
                >
                  <Icon name={step.icon} size={30} />
                  <span className={styles.stepNumber}>{i + 1}</span>
                </span>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p className={styles.stepBody}>{step.body}</p>
              </li>
            ))}
            <StepsNeedle />
          </ol>
        </div>
      </section>

      <section className={styles.band}>
        <div className="container">
          <h2 className={styles.bandTitle}>{t.home.bandTitle}</h2>
          <p className={styles.bandLede}>{t.home.bandText}</p>
          <div className={styles.bandActions}>
            <Link href="/order" className="btn">
              {t.common.startOrder}
            </Link>
            <Link href="/measuring" className="btn btn-outline">
              {t.home.howMeasuring}
            </Link>
          </div>

          {/* Tap to call or email, so a question never needs the form. */}
          <p className={styles.bandContact}>
            <strong>{t.home.questions}</strong> {t.home.callOrEmail}
          </p>
          <div className={styles.bandContactLinks}>
            {textHref && (
              <a href={textHref}>
                <Icon name="camera" size={18} /> {t.contact.textQuote}
              </a>
            )}
            {business.phone && (
              <a href={`tel:${business.phone.replace(/\D/g, "")}`}>
                <Icon name="phone" size={18} /> {business.phone}
              </a>
            )}
            {!isPlaceholder(business.email) && (
              <a href={`mailto:${business.email}`}>
                <Icon name="mail" size={18} /> {business.email}
              </a>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
