import { useEffect } from "react";
import { Outlet, Link, ScrollRestoration, useMatches } from "react-router-dom";
import { Container, Navbar, Nav } from "react-bootstrap";
import AOSProvider from "../../styles/AOSProvider";
import { htmlLang, useLanguage, useMessages } from "../../i18n";

export default function AppLayout() {
  const matches = useMatches();
  const { language, setLanguage } = useLanguage();
  const { documentTitle, nav, footer } = useMessages();
  const otherLanguage = language === "zh" ? "en" : "zh";
  const fullBleed = !!matches.at(-1)?.handle?.fullBleed;
  const logo = `${import.meta.env.BASE_URL}logo-typography.svg`;

  useEffect(() => {
    document.documentElement.lang = htmlLang[language];
    document.title = documentTitle;
  }, [language, documentTitle]);

  return (
    <AOSProvider>
      <ScrollRestoration />
      <div
        className={`layout d-flex flex-column min-vh-100 ${
          fullBleed ? "layout--fullbleed" : ""
        }`}
      >
        <Navbar
          expand="md"
          className={`layout__nav ${
            fullBleed
              ? "bg-transparent position-absolute top-0 start-0 end-0 z-3"
              : "bg-body sticky-top"
          }`}
        >
          <Container>
            <Navbar.Brand as={Link} to="/">
              <img src={logo} alt="The First Five" height={32} />
            </Navbar.Brand>
            <Nav className="ms-auto flex-row gap-3">
              <Nav.Link as={Link} to="/about">
                {nav.about}
              </Nav.Link>
              <Nav.Link as={Link} to="/faq">
                {nav.faq}
              </Nav.Link>
              <Nav.Link
                as="button"
                type="button"
                lang={htmlLang[otherLanguage]}
                onClick={() => setLanguage(otherLanguage)}
              >
                {otherLanguage === "zh" ? "中文" : "English"}
              </Nav.Link>
            </Nav>
          </Container>
        </Navbar>
        <main className="layout__main flex-grow-1">
          <Container fluid={fullBleed} className={fullBleed ? "p-0" : "py-4"}>
            <Outlet />
          </Container>
        </main>
        <footer
          className="bg-dark py-4 font-sans fw-regular mt-auto"
        >
          <Container>
            <p className="text-center mb-0 text-white text-12 text-sm-16">
              {footer[0]}
              <br />
              {footer[1]}
            </p>
          </Container>
        </footer>
      </div>
    </AOSProvider>
  );
}
