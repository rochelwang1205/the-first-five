import { useMessages } from "../../i18n";

function FaqCard({ label, title, className, labelClassName, children }) {
  return (
    <section
      className={`${className} text-white p-4 my-3 rounded-4`}
      data-aos="fade-up"
      data-aos-duration="1000"
      data-aos-easing="ease-in-sine"
    >
      <div
        className={`${labelClassName} rounded-circle d-inline-flex justify-content-center align-items-center text-24 fw-bold m-2`}
        style={{ width: "3rem", height: "3rem" }}
      >
        {label}
      </div>
      <h2 className="fw-bold">{title}</h2>
      <p className="font-sans fw-regular text-16 text-lg-20">{children}</p>
    </section>
  );
}

export default function FaqPage() {
  const { faq } = useMessages();
  const faqBg = `${import.meta.env.BASE_URL}background/desktop/home-1440.png`;

  return (
    <div style={{ backgroundImage: `url(${faqBg})`, backgroundSize: "contain", backgroundPosition: "center top", backgroundRepeat: "repeat" }}>
      <div className="p-1 p-sm-3 mx-sm-5">
        <h1 className="text-center py-4">{faq.title}</h1>
        {faq.items.map(({ question, answer }, index) => (
          <FaqCard key={question} label={index + 1} title={question} className="bg-primary" labelClassName="bg-dark">
            {answer}
          </FaqCard>
        ))}
        <FaqCard label="#" title={faq.teamTitle} className="bg-dark" labelClassName="bg-light text-dark">
          {faq.team[0]}
          <br />
          {faq.team[1]}
        </FaqCard>
      </div>
    </div>
  );
}
