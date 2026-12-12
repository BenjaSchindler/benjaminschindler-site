import Image from "next/image";

// Sources: Itaú Unibanco (2023, Wikimedia Commons), WiseConn's footer,
// Unitti's site icon and the public brand assets of the three apps.
const marks: Record<string, { file: string; style: string }> = {
  "Itaú": { file: "itau.svg", style: "object-contain" },
  Doctor911: { file: "doctor911.png", style: "object-contain grayscale contrast-125" },
  "WiseConn Latam": { file: "wiseconn.svg", style: "object-contain brightness-0 scale-125 opacity-85" },
  Unitti: { file: "unitti.png", style: "object-contain invert scale-125 opacity-85" },
  MiAutoCheck: { file: "miautocheck.png", style: "object-contain grayscale contrast-125" },
  EPE: { file: "epe.png", style: "object-cover object-top grayscale brightness-75" },
};

export function BrandHeading({ name }: { name: string }) {
  const mark = marks[name];
  return (
    <h3 className="flex items-center gap-3">
      {mark && (
        <Image
          src={`/brands/${mark.file}`}
          alt=""
          width={32}
          height={32}
          className={`size-7 shrink-0 mix-blend-multiply sm:size-8 ${mark.style}`}
        />
      )}
      {name}
    </h3>
  );
}
