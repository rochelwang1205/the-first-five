import { useMessages } from "../../i18n";

export default function AboutPage() {
  const { about } = useMessages();

  return (
    <div className="p-3">
      <div className="mb-5">
        <h1 className="fw-semibold text-48 text-dark">{about.title}</h1>
        <p className="font-sans fw-regular text-20">{about.text}</p>
      </div>
      <div>
        <h2 className="fw-semibold text-48 text-dark">{about.disclaimerTitle}</h2>
        <p className="font-sans fw-regular text-20">{about.disclaimer}</p>
      </div>
    </div>
  );
}
