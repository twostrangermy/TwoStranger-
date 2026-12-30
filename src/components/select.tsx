import { input } from "./form";

export function Select({ name, label, options, value, empty = "Any" }: { name: string; label: string; options: string[][]; value?: string; empty?: string }) {
  return (
    <label className="block">{label}
      <select name={name} defaultValue={value ?? ""} className={input}>
        <option value="">{empty}</option>
        {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
      </select>
    </label>
  );
}
