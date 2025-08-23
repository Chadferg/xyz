import React from "react";
import PropTypes from "prop-types";

const FinanceStateNavigation = ({ activeState, setActiveState }) => {
  return (
    <div className="state-navigation">
      {/* Navigation Container - matches 00435 structure */}
      <div className="finance-navigation-container">
        <div className="finance-nav-row">
          {/* State Buttons */}
          <button
            type="button"
            className={`state-button ${activeState === "agents" ? "active" : ""}`}
            onClick={() => setActiveState("agents")}
          >
            Agents
          </button>
          <button
            type="button"
            className={`state-button ${activeState === "upsert" ? "active" : ""}`}
            onClick={() => setActiveState("upsert")}
          >
            Upserts
          </button>
          <button
            type="button"
            className={`state-button ${activeState === "workspace" ? "active" : ""}`}
            onClick={() => setActiveState("workspace")}
          >
            Workspace
          </button>
        </div>
        <button className="nav-button primary">Finance</button>
      </div>
    </div>
  );
};

FinanceStateNavigation.propTypes = {
  activeState: PropTypes.string.isRequired,
  setActiveState: PropTypes.func.isRequired,
};

export default FinanceStateNavigation;
