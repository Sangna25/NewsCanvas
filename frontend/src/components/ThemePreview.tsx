import type { Theme } from "../api/user.api";

export const themes: { id: Theme; name: string; description: string }[] = [
  { id: "Light", name: "Light", description: "Crisp white pages with blue accents." },
  { id: "Dark", name: "Dark", description: "Soft white type on charcoal." },
  { id: "VintageGazette", name: "Vintage Gazette", description: "Warm paper and classic newspaper columns." },
  { id: "Editorial", name: "Editorial", description: "Sculptural shapes and expressive magazine type." },
  { id: "Midnight", name: "Midnight", description: "Deep navy with luminous cyan details." },
  { id: "Swipe", name: "Swipe", description: "One story at a time in a stack of cards." },
];

export function ThemePreview({ id, detailed = false }: { id: Theme; detailed?: boolean }) {
  return (
    <span className="miniature" data-preview={id} aria-hidden="true">
      <span className="paper">
        <b>NewsCanvas</b>
        <em>The morning edition</em>
        {detailed && <span className="proof-rubric">Culture &nbsp; / &nbsp; Society &nbsp; / &nbsp; Ideas</span>}
        <span className="columns"><i /><i /><i /></span>
        {detailed && <span className="proof-stories"><span>In focus</span><span>Latest stories</span></span>}
      </span>
    </span>
  );
}
