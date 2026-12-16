import { ImageResponse } from "next/og";

export const alt = "QR Studio — QR codes worth scanning";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          position: "relative",
          width: "100%",
          height: "100%",
          overflow: "hidden",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "68px 76px",
          color: "#141414",
          backgroundColor: "#f4efe6",
          backgroundImage:
            "radial-gradient(circle, rgba(20,20,20,0.12) 1px, transparent 1.5px)",
          backgroundSize: "16px 16px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: 4,
          }}
        >
          <div
            style={{
              display: "flex",
              width: 42,
              height: 42,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 12,
              color: "#f4efe6",
              backgroundColor: "#141414",
              fontSize: 28,
              letterSpacing: 0,
            }}
          >
            Q
          </div>
          QR STUDIO
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              display: "flex",
              color: "#8f2e10",
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: 5,
            }}
          >
            DESIGN · PRINT · SCAN
          </div>
          <div
            style={{
              display: "flex",
              maxWidth: 970,
              fontSize: 78,
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: -4,
            }}
          >
            QR codes worth scanning.
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 26,
              color: "#514b43",
            }}
          >
            Art-directed static QR codes, checked in your browser.
          </div>
        </div>
        <div
          style={{
            display: "flex",
            alignSelf: "flex-start",
            border: "2px solid #141414",
            borderRadius: 999,
            padding: "11px 20px",
            fontSize: 16,
            fontWeight: 700,
            letterSpacing: 2,
          }}
        >
          SCAN CHECK INCLUDED
        </div>
        <div
          style={{
            display: "flex",
            position: "absolute",
            width: 220,
            height: 220,
            right: -56,
            top: -56,
            border: "32px solid rgba(181,67,26,0.2)",
            borderRadius: "50%",
          }}
        />
      </div>
    ),
    size,
  );
}
