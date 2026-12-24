import { Card, Button, Container } from "react-bootstrap";
import { Link } from "react-router-dom";
import { findFirstUnanswered, useGameStore } from "../../store/useGameStore";
import { scenarios } from "../../data/scenarios";
import { useMessages } from "../../i18n";

export default function SummaryPage(){
  const { choices, reset } = useGameStore();
  const { summary, scenarios: texts } = useMessages();
  const nextId = findFirstUnanswered(choices);
  const feedbackBg = `${import.meta.env.BASE_URL}background/desktop/home-1440.png`;
  // 淺色底配深色字，白字在這三種底色上讀不清楚
  const cardColors = [
    { background: "var(--bs-primary)", text: "text-white" },
    { background: "var(--bs-secondary)", text: "text-dark" },
    { background: "var(--bs-info)", text: "text-dark" },
    { background: "var(--bs-success)", text: "text-dark" },
  ];

  return (
    <Container fluid="lg" className="px-3 px-md-4 px-lg-5 py-4 py-md-5">
      <header className="mb-4 mb-md-5" data-aos="fade-up" data-aos-duration="1000" data-aos-easing="ease-in-sine">
        {nextId === null ? (
          <>
            <p className="text-center mb-3 text-24 font-sans fw-semibold">
              {summary.completeTitle}
            </p>
            <p className="font-sans" style={{ maxWidth: 960, margin: "0 auto" }}>
              {summary.completeText}
            </p>
          </>
        ) : (
          <div className="text-center">
            <p className="mb-3 text-24 font-sans fw-semibold">
              {summary.incompleteTitle}
            </p>
            <Button as={Link} to={`/scenario/${nextId}`} className="btn-outlined">
              {summary.continueWith(nextId)}
            </Button>
          </div>
        )}
      </header>

      <section className="mb-4 mb-md-5" data-aos="fade-up" data-aos-duration="1000" data-aos-easing="ease-in-sine">
        <Card className="border-0">
          <Card.Body className="p-3 p-md-4 p-lg-5">
            <h3 className="d-block mb-2 fs-hero fw-semibold">
              {summary.recapTitle[0]}<br/>{summary.recapTitle[1]}
            </h3>
            <p className="font-sans fs-section mb-4">
              {summary.recapText}
            </p>

            {/* 小螢幕 1 欄；md 以上 2 欄 → 自動 1x4 / 2x2 */}
            <div className="row row-cols-1 row-cols-md-2 g-3">
                {scenarios.map((s, index) => {
                  const choiceKey = choices[s.id];
                  const color = cardColors[index % cardColors.length];
                  const text = texts[s.id];

                  return (
                    <div className="col" key={s.id}>
                      <Card
                        border="none"
                        className={`h-100 ${color.text} p-1 p-lg-3 rounded-4`}
                        style={{
                          backgroundColor: color.background,
                          border: "none",
                        }}
                      >
                        <Card.Body className="m-2 m-lg-4">
                          <div className="mb-2 text-32 fw-bold">{text.title}</div>
                          <div>
                            {choiceKey ? (
                              <p className="ms-1 font-sans">
                                {choiceKey}）{text.options[choiceKey]}
                              </p>
                            ) : (
                              <span>{summary.noAnswer}</span>
                            )}
                          </div>
                        </Card.Body>
                      </Card>
                    </div>
                  );
                })}
            </div>


            {/* Restart 按鈕（透明 outline，可隨螢幕撐大一點 padding） */}
            <div className="d-flex align-items-center justify-content-center gap-2 mt-4">
              <Button
                as={Link}
                to="/"
                onClick={reset}
                variant="outline-primary"
                className="d-inline-flex align-items-center justify-content-center btn-outlined"
              >
                <span className="me-1">{summary.restart}</span>
                <span className="material-symbols-outlined">arrow_right_alt</span>
              </Button>
            </div>
          </Card.Body>
        </Card>
      </section>

      <section className="bg-light rounded-4 p-3 p-md-4 p-lg-5 mb-4 mb-md-5">
        <header className="mb-3 mb-md-4" data-aos="fade-up" data-aos-duration="1000" data-aos-easing="ease-in-sine">
          <h2 className="fs-hero fw-semibold mb-2">{summary.resourcesTitle[0]}<br/>{summary.resourcesTitle[1]}</h2>
          <p className="font-sans fs-section mb-0">
            {summary.resourcesText}
          </p>
        </header>

        <div className="font-sans" data-aos="fade-up" data-aos-duration="1000" data-aos-easing="ease-in-sine">
          <div className="mb-3">
            <h3 className="text-primary fs-cardtitle">{summary.officialTitle}</h3>
            <ul className="fs-lead mb-0">
              {summary.official.map(({ href, name, text }) => (
                <li key={href}>
                  <a href={href} target="_blank" rel="noreferrer" className="fw-semibold text-decoration-none">{name}</a>
                  <br />
                  {text}
                </li>
              ))}
            </ul>
          </div>

          <div className="mb-3">
            <h3 className="text-primary fs-cardtitle">{summary.booksTitle}</h3>
            <ul className="fs-lead mb-0">
              {summary.books.map(([title, author]) => (
                <li key={title}><span className="text-primary fw-semibold">{title}</span> – {author}</li>
              ))}
            </ul>
            <p className="mt-2 mb-0">{summary.booksNote}</p>
          </div>

          <div>
            <h3 className="text-primary fs-cardtitle">{summary.supportTitle}</h3>
            <ul className="fs-lead mb-0">
              {summary.support.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </div>
      </section>

      <section
        className={`h-screen-section d-flex flex-column justify-content-center align-items-center text-center p-4 p-md-0 bg-contain-bottom`}
        style={{ backgroundImage: `url(${feedbackBg})` }} data-aos="fade-up" data-aos-duration="1000" data-aos-easing="ease-in-sine"
      >
        <h2 className="fs-hero fw-semibold">{summary.closing}</h2>
        <Link to="/life" className="font-sans fw-semibold mt-4 px-3 py-2 rounded-pill bg-white">{summary.life}</Link>
      </section>
    </Container>
  );
}
