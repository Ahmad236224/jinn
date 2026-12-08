import { useId } from "react";

// JINN "JN" monogram. The artwork (public/images/jinn-monogram.png, white on black) is used
// as a mask, so the logo takes the text colour: black on light pages, white on Black Edition.
type Props = { className?: string; title?: string };

const W = 828;
const H = 1044;
const SRC = `${import.meta.env.BASE_URL}images/jinn-monogram.png`;

export default function Logo({ className, title = "JINN" }: Props) {
  const id = `jn${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <svg className={`logo ${className ?? ""}`} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={title} xmlns="http://www.w3.org/2000/svg">
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
        <image href={SRC} width={W} height={H} />
      </mask>
      <rect width={W} height={H} fill="currentColor" mask={`url(#${id})`} />
    </svg>
  );
}
