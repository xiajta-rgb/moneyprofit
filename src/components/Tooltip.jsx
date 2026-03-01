import React from 'react';

const Tooltip = ({ text, children }) => {
  return (
    <div className="tooltip">
      {children}
      <div className="tooltip-icon">?</div>
      <div className="tooltip-text">{text}</div>
    </div>
  );
};

export default Tooltip;