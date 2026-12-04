import { ImageResponse } from "next/og";
import { INFOGRAPHICS } from "@/data/infographics";
import { CASE_STUDIES } from "@/data/content";

export const alt =
  "GreenInformatics — Teknologi canggih, sumber daya lebih sedikit. Galeri Green Computing & Sustainable AI Informatika.";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#FAFBF9",
          color: "#1F261F",
          padding: "64px 72px",
          fontFamily: "Georgia, serif",
          border: "16px solid #F2F4F0",
        }}
      >
        {/* Top bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "2px solid #DDE2DA",
            paddingBottom: "24px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "16px",
                height: "16px",
                borderRadius: "999px",
                backgroundColor: "#7FA06D",
              }}
            />
            <span style={{ fontSize: "34px", fontWeight: 600 }}>
              GreenInformatics
            </span>
          </div>

          <span
            style={{
              fontFamily: "sans-serif",
              fontSize: "20px",
              color: "#3F5D37",
              backgroundColor: "#E3EDDC",
              padding: "10px 20px",
              borderRadius: "4px",
              fontWeight: 600,
            }}
          >
            Green Computing & Sustainable AI
          </span>
        </div>

        {/* Center headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "24px",
            marginTop: "24px",
            marginBottom: "24px",
          }}
        >
          <div
            style={{
              fontSize: "74px",
              lineHeight: 1.06,
              fontWeight: 500,
              letterSpacing: "-0.02em",
              color: "#1F261F",
              maxWidth: "960px",
            }}
          >
            Teknologi canggih, sumber daya lebih sedikit.
          </div>

          <div
            style={{
              fontFamily: "sans-serif",
              fontSize: "28px",
              lineHeight: 1.4,
              color: "#596359",
              maxWidth: "880px",
            }}
          >
            Kumpulan infografis solusi terbaik mahasiswa Informatika tentang
            teknologi hemat energi dan kecerdasan buatan berkelanjutan.
          </div>
        </div>

        {/* Bottom metadata bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid #DDE2DA",
            paddingTop: "24px",
            fontFamily: "sans-serif",
            fontSize: "22px",
            color: "#596359",
          }}
        >
          <div style={{ display: "flex", gap: "36px" }}>
            <span>
              <strong style={{ color: "#3F5D37" }}>
                {INFOGRAPHICS.length}
              </strong>{" "}
              Infografis Mahasiswa
            </span>
            <span>
              <strong style={{ color: "#3F5D37" }}>
                {CASE_STUDIES.length}
              </strong>{" "}
              Studi Kasus Nyata
            </span>
          </div>
          <span style={{ color: "#3F5D37", fontWeight: 600 }}>
            Program Studi Informatika
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
