import { useEffect, useId, useRef, useState } from "react";
import ChevronIcon from "../../icons/ChevronIcon";
import "./dropdown.css";

function normalise(option) {
  return typeof option === "string" ? { value: option, label: option } : option;
}

export default function Dropdown({
  label,
  placeholder = "Select",
  options = [],
  value = "",
  onChange,
  icon = null,
  iconPosition = "left",
  name,
  id,
  disabled = false,
  invalid = false,
  describedBy,
  className = "",
}) {
  const generatedId = useId();
  const baseId = id || `dropdown${generatedId}`;
  const labelId = `${baseId}-label`;
  const listId = `${baseId}-list`;

  const items = options.map(normalise);
  const selectedIndex = items.findIndex((item) => item.value === value);
  const selected = selectedIndex >= 0 ? items[selectedIndex] : null;

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(Math.max(selectedIndex, 0));

  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const optionRefs = useRef([]);

  useEffect(() => {
    if (open) optionRefs.current[activeIndex]?.focus();
  }, [open, activeIndex]);

  useEffect(() => {
    if (!open) return undefined;
    function onPointerDown(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  function openAt(index) {
    setActiveIndex(Math.min(Math.max(index, 0), items.length - 1));
    setOpen(true);
  }

  function close({ refocus = true } = {}) {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  }

  function choose(index) {
    onChange?.(items[index].value);
    close();
  }

  function onTriggerKeyDown(event) {
    if (disabled) return;
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openAt(selectedIndex >= 0 ? selectedIndex : 0);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      openAt(items.length - 1);
    }
  }

  function onListKeyDown(event) {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActiveIndex((index) => (index + 1) % items.length);
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex((index) => (index - 1 + items.length) % items.length);
        break;
      case "Home":
        event.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        event.preventDefault();
        setActiveIndex(items.length - 1);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        choose(activeIndex);
        break;
      case "Escape":
        event.preventDefault();
        close();
        break;
      case "Tab":
        close({ refocus: false });
        break;
      default:
        break;
    }
  }

  return (
    <div className={`dropdown${className ? ` ${className}` : ""}`} ref={rootRef}>
      {label && (
        <span
          className="dropdown__label"
          id={labelId}
          onClick={() => triggerRef.current?.focus()}
        >
          {label}
        </span>
      )}

      <button
        type="button"
        ref={triggerRef}
        id={baseId}
        className={`dropdown__trigger${selected ? " dropdown__trigger--selected" : ""}`}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={label ? `${labelId} ${baseId}` : undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        disabled={disabled}
        onClick={() => (open ? close() : openAt(Math.max(selectedIndex, 0)))}
        onKeyDown={onTriggerKeyDown}
      >
        {icon && iconPosition === "left" && (
          <span className="dropdown__icon dropdown__icon--start">{icon}</span>
        )}

        <span className="dropdown__value">{selected ? selected.label : placeholder}</span>

        <span className="dropdown__end">
          {icon && iconPosition === "right" && (
            <span className="dropdown__icon">{icon}</span>
          )}
          <ChevronIcon
            className={`dropdown__chevron${open ? " dropdown__chevron--open" : ""}`}
          />
        </span>
      </button>

      {open && (
        <ul className="dropdown__list" id={listId} role="listbox" aria-labelledby={labelId}>
          {items.map((item, index) => (
            <li
              key={item.value}
              id={`${baseId}-option-${index}`}
              role="option"
              aria-selected={item.value === value}
              tabIndex={-1}
              ref={(element) => { optionRefs.current[index] = element; }}
              className="dropdown__option"
              onClick={() => choose(index)}
              onKeyDown={onListKeyDown}
              onMouseEnter={() => setActiveIndex(index)}
            >
              {item.label}
            </li>
          ))}
        </ul>
      )}

      {name && <input type="hidden" name={name} value={value} />}
    </div>
  );
}
