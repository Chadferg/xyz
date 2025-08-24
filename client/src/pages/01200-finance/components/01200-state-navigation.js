import React from "react";

const StateNavigation = ({ activeState, setActiveState }) => {
  return (
    <div className="A-01200-navigation-container">
      <div className="A-01200-nav-row">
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
  );
};

export default StateNavigation;
