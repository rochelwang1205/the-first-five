import Heading from "@layout/Heading.jsx";
import { Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import { useMessages } from "../../i18n";

export default function HomePage() {
  const { home } = useMessages();
  const bg = `${import.meta.env.BASE_URL}background/desktop/home-1440.png`;

  return (
    <section
      className="d-flex flex-column justify-content-center align-items-center text-center"
      style={{
        width: "100%",
        backgroundImage: `url(${bg})`,
        backgroundSize: "contain",
        backgroundPosition: "center top",
        backgroundRepeat: "repeat",
        overflow: "hidden",
      }}
    >
      <Heading className="mb-4 text-48 text-md-96 fw-semibold">
        <div className="type-multi">
          <span className="type-line" style={{"--dur":"1400ms","--delay":"200ms","--steps":40}}>
            {home.beforeYears}<span className="text-primary">{home.years}</span>{home.afterYears}
          </span>
          <span className="type-line" style={{"--dur":"1200ms","--delay":"1700ms","--steps":28}}>
            {home.line2}
          </span>
          <span className="type-line" style={{"--dur":"1500ms","--delay":"3000ms","--steps":32}}>
            {home.line3}
          </span>
        </div>
      </Heading>
      <Button as={Link} to="/scenario/1" className="btn-outlined d-flex align-items-center start-button">
        <span className="me-1">{home.start}</span>
        <span className="material-symbols-outlined">arrow_right_alt</span>
      </Button>
      <Link to="/life" className="font-sans fw-semibold mt-4 px-3 py-2 rounded-pill bg-white">{home.life}</Link>
    </section>
  );
}
