import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { profileStatic } from "@/lib/cvData";

export const alt = "Benjamín Schindler · Senior AI Engineer at Itaú";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  // ImageResponse needs a JPEG version of the WebP used in the hero.
  const andes = await readFile(join(process.cwd(), "app/andes-social.jpg"), "base64");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          padding: "72px 32px 72px 72px",
          display: "flex",
          alignItems: "center",
          background: "#fff",
          color: "#211f1b",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            height: "100%",
            width: 424,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 25 }}>
            <div style={{ width: 18, height: 18, borderRadius: 9, background: "#df4814" }} />
            Santiago, Chile
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <div style={{ fontSize: 90, lineHeight: 1.04, letterSpacing: "-0.05em" }}>
              {profileStatic.name}
            </div>
            <div style={{ fontSize: 32 }}>Senior AI Engineer at Itaú</div>
          </div>
          <div style={{ fontSize: 22, color: "#46443e" }}>benjaminschindler.vercel.app</div>
        </div>
        <img alt="" src={`data:image/jpeg;base64,${andes}`} width={672} height={448} />
      </div>
    ),
    size,
  );
}
