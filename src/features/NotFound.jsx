import { Button, Container } from "react-bootstrap";
import { Link } from "react-router-dom";
import { useMessages } from "../i18n";

export default function NotFound() {
  const { notFound } = useMessages();
  const notfoundBg = `${import.meta.env.BASE_URL}background/desktop/home-1440.png`;
  return (
    <Container className="d-flex flex-column justify-content-center align-items-center text-center" style={{
        width: "100%",
        backgroundImage: `url(${notfoundBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center top",
        backgroundRepeat: "repeat",
      }} >
      <h2 className="text-96">{notFound.title}</h2>
      <p className="text-48">{notFound.text}</p>
      <Button as={Link} to="/">{notFound.home}</Button>
    </Container>
  );
}