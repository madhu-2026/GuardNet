import React from "react";

export const Alert = ({ children, className = "", ...props }) => {
  return (
    <div
      className={`flex items-center space-x-2 p-3 rounded border ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const AlertDescription = ({ children, className = "" }) => {
  return <p className={`text-sm ${className}`}>{children}</p>;
};
