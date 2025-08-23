import React from "react";
import PropTypes from "prop-types";
import { Button, Container, Row, Col } from "react-bootstrap";

const FinanceStateNavigation = ({ activeState, setActiveState }) => {
  return (
    <Container fluid className="state-navigation py-3">
      <Row className="justify-content-center">
        <Col xs="auto">
          <Button
            variant={activeState === "agents" ? "primary" : "outline-primary"}
            onClick={() => setActiveState("agents")}
            className="state-button me-2"
          >
            <i className="bi bi-cpu me-2"></i>
            Agents
          </Button>
        </Col>
        <Col xs="auto">
          <Button
            variant={activeState === "upsert" ? "primary" : "outline-primary"}
            onClick={() => setActiveState("upsert")}
            className="state-button me-2"
          >
            <i className="bi bi-cloud-arrow-up me-2"></i>
            Upload
          </Button>
        </Col>
        <Col xs="auto">
          <Button
            variant={activeState === "workspace" ? "primary" : "outline-primary"}
            onClick={() => setActiveState("workspace")}
            className="state-button"
          >
            <i className="bi bi-briefcase me-2"></i>
            Workspace
          </Button>
        </Col>
      </Row>
    </Container>
  );
};

FinanceStateNavigation.propTypes = {
  activeState: PropTypes.string.isRequired,
  setActiveState: PropTypes.func.isRequired,
};

export default FinanceStateNavigation;
