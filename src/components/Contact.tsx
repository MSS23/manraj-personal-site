import { ContactForm } from "@/components/ContactForm";
import { CopyEmail } from "@/components/CopyEmail";

const EMAIL = "contact@manrajssidhu.com";

export function Contact() {
  return (
    <section id="contact" className="section">
      <div className="container contact">
        <h2>Get in touch.</h2>
        <p className="lead contact-lede">Curious about Atlaria or trying to figure out where AI could help your team? Tell me what you’re working on.</p>

        <div className="contact-split">
          <ContactForm />
          <div className="contact-channels">
            <p className="label">Or write directly</p>
            <a href={`mailto:${EMAIL}?subject=${encodeURIComponent("Hello from your site")}`} className="email-line">
              <span>{EMAIL}</span>
            </a>
            <CopyEmail email={EMAIL} />
            <p className="contact-channel-note">
              Prefer LinkedIn?{" "}
              <a href="https://www.linkedin.com/in/manraj-sidhu/" target="_blank" rel="noopener noreferrer">
                Message me there
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
