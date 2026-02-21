import * as React from "react";

const TabsContext = React.createContext();

export function Tabs({ children, defaultValue }) {
  const [active, setActive] = React.useState(defaultValue);

  return (
    <TabsContext.Provider value={{ active, setActive }}>
      <div>{children}</div>
    </TabsContext.Provider>
  );
}

export function TabsList({ children, className = "" }) {
  return <div className={`flex ${className}`}>{children}</div>;
}

export function TabsTrigger({ value, children, className = "" }) {
  const { active, setActive } = React.useContext(TabsContext);

  return (
    <button
      onClick={() => setActive(value)}
      className={`px-4 py-2 rounded-md ${
        active === value ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-700"
      } ${className}`}
    >
      {children}
    </button>
  );
}

export function TabsContent({ value, children, className = "" }) {
  const { active } = React.useContext(TabsContext);

  if (active !== value) return null;

  return <div className={className}>{children}</div>;
}
