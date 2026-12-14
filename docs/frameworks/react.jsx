import { useRef, useState } from "react";

const TABS = [
  { id: "general", label: "General", body: "Name, language and time zone." },
  { id: "billing", label: "Billing", body: "Plan and invoices." },
];

export default function Settings() {
  const [active, setActive] = useState(0);
  const tabs = useRef([]);
  const dialog = useRef(null);

  function onKeyDown(event) {
    const next = {
      ArrowRight: (active + 1) % TABS.length,
      ArrowLeft: (active - 1 + TABS.length) % TABS.length,
      Home: 0,
      End: TABS.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    tabs.current[next].focus();
  }

  return (
    <>
      <div className="ui-tabs ui-soft" role="tablist" aria-label="Settings">
        {TABS.map((tab, index) => (
          <button
            key={tab.id}
            ref={(el) => {
              tabs.current[index] = el;
            }}
            className="ui-tab"
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-controls={`panel-${tab.id}`}
            aria-selected={index === active}
            tabIndex={index === active ? 0 : -1}
            onClick={() => setActive(index)}
            onKeyDown={onKeyDown}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {TABS.map((tab, index) => (
        <div key={tab.id} role="tabpanel" id={`panel-${tab.id}`} aria-labelledby={`tab-${tab.id}`} hidden={index !== active}>
          {tab.body}
        </div>
      ))}

      <button className="ui-button ui-danger" type="button" onClick={() => dialog.current.showModal()}>
        Delete project
      </button>
      <dialog ref={dialog} className="ui-modal" aria-label="Delete project">
        <div className="ui-modal-box ui-danger">
          <p>This cannot be undone.</p>
          <form method="dialog">
            <button className="ui-button ui-ghost">Cancel</button>
            <button className="ui-button ui-danger">Delete</button>
          </form>
        </div>
      </dialog>
    </>
  );
}
