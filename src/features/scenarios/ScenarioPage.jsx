import { useState } from "react";
import { Row, Col, Card, Button, Alert } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { scenarios } from "../../data/scenarios";
import { useGameStore } from "../../store/useGameStore";
import { useMessages } from "../../i18n";
import { illustrationMap } from "@/assets/illustrations";

export default function ScenarioPage({ id }) {
  const navigate = useNavigate();
  const { choices, setChoice } = useGameStore();

  const { scenario: ui, scenarios: texts } = useMessages();
  const s = scenarios.find(x => x.id === id);
  const text = texts[id];
  const [selected, setSelected] = useState(choices[id] ?? null);

  const total = scenarios.length;
  const current = id;

  const handleSubmit = () => {
    if (!selected) return;
    setChoice(id, selected);
    if (id < total) navigate(`/scenario/${id + 1}`);
    else navigate("/summary");
  };

  return (
    <Row className="g-4 my-3">
      <Col md={6}>
        <div className="p-5 bg-light rounded h-100">
          <small className="d-inline-block mb-2 bg-dark px-4 py-2 mb-4 rounded-5 text-light">
            {current}/{total}
          </small>

          <div className="d-lg-flex align-items-start gap-3 mb-2">
            <img src={illustrationMap[s.imageKey]} alt="" style={{ maxWidth: "120px", height: "auto" }} className="d-block d-lg-inline m-auto" />
            <div>
              <h2 className="mb-2 text-24 text-md-48">{text.title}</h2>
              <p className="mb-0 font-sans">{text.description}</p>
            </div>
          </div>

          <p className="text-24 mb-0 font-sans">{text.prompt}</p>
        </div>
      </Col>

      {/* 右欄（同樣用內層 wrapper） */}
      <Col md={6}>
        <div className="p-4 bg-light rounded h-100 d-flex flex-column">
          <h2 className="mt-2 mb-4 text-center">{ui.decision}</h2>
          <div className="d-grid gap-3 mb-3 font-sans" role="radiogroup" aria-label={text.prompt}>
            {s.options.map(key => (
              <Card
                key={key}
                as="label"
                border={selected === key ? "primary" : "light"}
                className="scenario-option"
              >
                <input
                  type="radio"
                  className="visually-hidden"
                  name={`scenario-${id}`}
                  value={key}
                  checked={selected === key}
                  onChange={() => setSelected(key)}
                />
                <Card.Body className="d-flex justify-content-between align-items-center">
                  <span>
                    <strong>{key}</strong>）{text.options[key]}
                  </span>
                  {selected === key && <span className="badge bg-primary">{ui.selected}</span>}
                </Card.Body>
              </Card>
            ))}
          </div>
          {!!selected && (
            <Alert variant="primary" className="mt-3 mb-0 font-sans" role="status">
              <strong>💡</strong> {text.feedback[selected]}
            </Alert>
          )}
          <div className="mb-auto pt-2 d-flex">
            <Button className="ms-auto btn-outlined d-flex align-items-center" variant="primary" onClick={handleSubmit} disabled={!selected}>
              {id < total ? ui.next : ui.summary}<span className="material-symbols-outlined">arrow_right_alt</span>
            </Button>
          </div>
        </div>
      </Col>
    </Row>
  );
}
