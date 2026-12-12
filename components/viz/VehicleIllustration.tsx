import { useId } from "react";
import { motion } from "framer-motion";

// All details and the scan share one coordinate space, including on narrow screens.
export function VehicleIllustration({
  inspecting,
  reduced,
  label,
}: {
  inspecting: boolean;
  reduced: boolean;
  label: string;
}) {
  const id = useId();
  const paint = (name: string) => `url(#${id}-${name})`;
  const shell = `M26 114L31 98L30 84L37 76L32 70Q55 70 81 64
        C123 53 146 31 202 29C254 27 276 35 333 67
        C366 70 415 78 438 93L451 107L453 120L448 128L451 141L409 144
        C416 108 396 87 369 87C340 87 321 110 328 145L154 145
        C162 112 142 87 113 87C87 87 68 107 71 137L34 128Z`;
  return (
    <svg viewBox="0 0 480 186" role="img" aria-label={label} className="block w-full">
      <defs>
        <linearGradient id={`${id}-body`} x2="0" y2="1">
          <stop stopColor="#fbfaf5" />
          <stop offset=".24" stopColor="#dfdcd1" />
          <stop offset=".4" stopColor="#fbfaf5" />
          <stop offset=".52" stopColor="#dfdcd1" />
          <stop offset=".82" stopColor="#989589" />
          <stop offset="1" stopColor="#504d46" />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1=".15" y1="0" x2=".3" y2="1">
          <stop stopColor="#989589" />
          <stop offset=".5" stopColor="#312f29" />
          <stop offset="1" stopColor="#211f1b" />
        </linearGradient>
        <linearGradient id={`${id}-rim`} x1="0" y1="0" x2=".35" y2="1">
          <stop stopColor="#fbfaf5" />
          <stop offset=".44" stopColor="#989589" />
          <stop offset=".62" stopColor="#504d46" />
          <stop offset="1" stopColor="#dfdcd1" />
        </linearGradient>
        <linearGradient id={`${id}-scan`}>
          <stop stopColor="#df4814" stopOpacity="0" />
          <stop offset="1" stopColor="#df4814" stopOpacity=".5" />
        </linearGradient>
        <pattern
          id={`${id}-hatch`}
          width="3"
          height="3"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(32)"
        >
          <path d="M0 0V3" stroke="#211f1b" strokeWidth="1.1" />
        </pattern>
        <pattern id={`${id}-ground`} width="6" height="2.5" patternUnits="userSpaceOnUse">
          <path d="M0 0H6" stroke="#211f1b" strokeWidth="1.4" />
        </pattern>
        <g id={`${id}-wheel`}>
          <circle r="38" fill="#211f1b" stroke="#312f29" strokeWidth="2" />
          <circle r="34" fill="none" stroke="#504d46" />
          <circle r="28.5" fill="#211f1b" stroke={paint("rim")} strokeWidth="2.5" />
          <circle r="21" fill="#504d46" stroke="#312f29" strokeWidth="2" />
          <path d="M-21 -10q-5 10 1 20l5-2q-3-8 0-16Z" fill="#df4814" />
          {Array.from({ length: 5 }, (_, i) => (
            <path
              key={i}
              transform={`rotate(${i * 72})`}
              d="M-3 -5L-9 -26L-6 -27L0 -12L6 -27L9 -26L3 -5Z"
              fill={paint("rim")}
              stroke="#fbfaf5"
              strokeWidth=".5"
            />
          ))}
          <circle r="7.5" fill="#312f29" stroke="#dfdcd1" strokeWidth="1.5" />
          <circle r="3.5" fill="#dfdcd1" />
        </g>
      </defs>
      <ellipse cx="242" cy="165" rx="220" ry="11" fill={paint("ground")} opacity=".7" />
      <path d="M42 169H442" stroke="#504d46" strokeOpacity=".45" />
      <path d="M40 112L108 79H390L441 122L436 145H70Z" fill="#211f1b" />
      <use href={`#${id}-wheel`} x="113" y="130" />
      <use href={`#${id}-wheel`} x="369" y="130" />

      {/* Fastback silhouette, with the wheel openings cut into the lower edge. */}
      <path d={shell} fill={paint("body")} stroke="#211f1b" strokeWidth="1.2" strokeLinejoin="round" />
      <path d={shell} fill={paint("hatch")} opacity=".35" />
      <path
        d="M33 78Q99 68 150 74Q233 80 332 70Q389 75 423 89
        C376 77 351 79 307 83L158 85Q111 70 33 83Z"
        fill="#fbfaf5"
        opacity=".85"
      />
      <path d="M156 140L285 119Q309 113 321 100L309 136Z" fill="#504d46" />
      <path d="M155 138L285 119Q304 115 321 100Q308 117 288 122L162 142Z" fill="#dfdcd1" />
      <path d="M150 144L328 139L329 147H150Z" fill="#211f1b" />
      <path d="M151 146H328" stroke="#dfdcd1" strokeWidth="2" />
      <path
        d="M64 117C78 66 142 70 157 115M323 116C339 66 401 70 414 116"
        stroke="#fbfaf5"
        strokeWidth="2"
        fill="none"
        opacity=".72"
      />

      {/* Tinted glass, window trim, pillar and reflections. */}
      <path
        d="M106 65C150 44 167 34 208 34C249 33 270 38 322 68L167 70Z"
        fill={paint("glass")}
        stroke="#211f1b"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M122 64L172 43L151 66ZM185 66L213 36H228L201 66ZM214 66L241 37L247 38L224 66Z"
        fill="#fbfaf5"
        opacity=".13"
      />
      <path d="M172 69L191 35L201 35L184 69Z" fill="#211f1b" />
      <path d="M98 65L166 71L327 69" fill="none" stroke="#fbfaf5" strokeWidth="2" />
      <path d="M177 72Q168 100 179 128L285 116Q301 108 304 71" fill="none" stroke="#504d46" />
      <path d="M184 83H199" stroke="#504d46" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M184 82H198" stroke="#fbfaf5" strokeWidth="1.2" />
      <path d="M305 72L296 65L281 64L285 73L300 76Z" fill="#211f1b" />
      <path d="M279 66Q277 56 291 57Q302 58 300 66Z" fill={paint("rim")} stroke="#504d46" />

      {/* Lamp clusters, air intakes and lower trim. */}
      <path d="M29 83L87 79L73 90L31 96Z" fill="#312f29" />
      <path d="M32 86L76 83L69 87L32 91Z" fill="#df4814" />
      <path d="M27 111L56 116L63 134L32 126Z" fill="#312f29" />
      <path d="M400 86L436 94L449 106L417 100Z" fill="#312f29" />
      <path d="M407 89L435 96L443 102L418 97Z" fill="#fbfaf5" />
      <path d="M418 112L452 111L448 130L419 136L426 125Z" fill="#211f1b" />
      <path d="M430 118H449M432 123H448" stroke="#989589" strokeWidth="1.3" />
      <path d="M408 140L454 136L456 142L408 145Z" fill="#211f1b" stroke="#dfdcd1" />

      {inspecting && (
        <>
          {!reduced && (
            <motion.g
              initial={{ x: 20 }}
              animate={{ x: 510 }}
              transition={{ duration: 2, ease: "easeInOut" }}
            >
              <rect x="-50" y="14" width="50" height="157" fill={paint("scan")} />
              <path d="M0 14V171" stroke="#df4814" strokeWidth="2" />
            </motion.g>
          )}
          {[
            [113, 130],
            [245, 53],
            [312, 94],
          ].map(([x, y], i) => (
            <motion.g
              key={x}
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: reduced ? 0 : 0.2, delay: reduced ? 0 : 0.6 + i * 0.28 }}
            >
              <circle cx={x} cy={y} r="10" fill="#fbfaf5" stroke="#df4814" strokeWidth="2" />
              <circle cx={x} cy={y} r="4" fill="#df4814" />
            </motion.g>
          ))}
        </>
      )}
    </svg>
  );
}
