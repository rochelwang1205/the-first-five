import { Button, Card, Container } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useMessages } from "../i18n";

export default function ReminderPage() {
  const navigate = useNavigate();
  const { reminder } = useMessages();

  return (
    <Container className="d-flex justify-content-center align-items-center" data-aos="zoom-in">
      <Card className="p-3 p-md-5 rounded-4 shadow-lg w-75" style={{ maxWidth: "800px" }}>
        <h2 className="text-20 text-md-24">😊{reminder.title}</h2>
        <p className="font-sans my-2 d-none d-md-block text-12 text-sm-16">
          {reminder.purpose}
        </p>
        <p className="font-sans my-2 text-12 text-sm-16">
          {reminder.disclaimer}
        </p>
        <p className="font-sans my-2 d-none d-md-block text-12 text-sm-16">
          {reminder.closing}
        </p>
        <Button variant="primary" onClick={() => navigate("/home")} className="btn-filled text-12 text-sm-20 border-radius-1 py-1 px-2 m-1 px-md-4 py-md-2 mt-md-3">
          {reminder.confirm}
        </Button>
      </Card>
    </Container>
  );
}
