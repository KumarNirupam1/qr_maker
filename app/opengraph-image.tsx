import { ImageResponse } from "next/og";

export const alt = "Qora — QR codes that look like your brand";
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
          padding: "64px 76px",
          color: "#17122b",
          backgroundColor: "#f7f6ff",
          backgroundImage:
            "radial-gradient(circle at 12% 8%, rgba(109,74,255,0.28), transparent 44%), radial-gradient(circle at 88% 18%, rgba(155,216,255,0.62), transparent 42%), radial-gradient(circle at 62% 100%, rgba(244,168,255,0.5), transparent 46%)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                display: "flex",
                width: 48,
                height: 48,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 16,
                color: "#ffffff",
                backgroundColor: "#5b3df5",
                fontSize: 30,
                fontWeight: 700,
              }}
            >
              Q
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 32,
                fontWeight: 700,
                letterSpacing: -1,
              }}
            >
              Qora
            </div>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.9)",
              backgroundColor: "rgba(255,255,255,0.62)",
              padding: "12px 22px",
              fontSize: 16,
              fontWeight: 600,
              letterSpacing: 2,
              color: "#5b3df5",
            }}
          >
            STATIC QR · ECC H · 0 UPLOADS
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div
            style={{
              display: "flex",
              color: "#5b3df5",
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: 5,
            }}
          >
            DESIGN · SCANCHECK · PRINT
          </div>
          <div
            style={{
              display: "flex",
              maxWidth: 1000,
              fontSize: 86,
              fontWeight: 700,
              lineHeight: 1.02,
              letterSpacing: -4,
            }}
          >
            QR codes that look like your brand.
          </div>
          <div
            style={{
              display: "flex",
              maxWidth: 820,
              fontSize: 28,
              lineHeight: 1.35,
              color: "#5e5878",
            }}
          >
            Art-directed static codes, scan-tested four ways in your browser.
            Pay once when you print.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          {["Four-pass ScanCheck", "Clean PNG · SVG · PDF", "Own it forever"].map(
            (label) => (
              <div
                key={label}
                style={{
                  display: "flex",
                  borderRadius: 999,
                  backgroundColor: "rgba(255,255,255,0.72)",
                  padding: "12px 20px",
                  fontSize: 18,
                  fontWeight: 600,
                  color: "#2b1d5c",
                }}
              >
                {label}
              </div>
            ),
          )}
        </div>

        <div
          style={{
            display: "flex",
            position: "absolute",
            width: 300,
            height: 300,
            right: -70,
            top: 132,
            borderRadius: 72,
            border: "1px solid rgba(255,255,255,0.9)",
            backgroundColor: "rgba(255,255,255,0.34)",
            transform: "rotate(14deg)",
          }}
        />
        <div
          style={{
            display: "flex",
            position: "absolute",
            width: 214,
            height: 214,
            right: 38,
            top: 262,
            borderRadius: 58,
            border: "1px solid rgba(255,255,255,0.9)",
            backgroundColor: "rgba(109,74,255,0.16)",
            transform: "rotate(-9deg)",
          }}
        />
      </div>
    ),
    size,
  );
}
