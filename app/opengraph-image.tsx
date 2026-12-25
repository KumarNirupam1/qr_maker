import { ImageResponse } from "next/og";

export const alt = "Qora — Design a QR code people want to scan";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const QR_PATTERN = [
  "111111101",
  "100000101",
  "101110101",
  "101010101",
  "101110101",
  "100000101",
  "111111101",
  "000000000",
  "101011101",
];

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          position: "relative",
          width: "100%",
          height: "100%",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "60px 72px",
          color: "#171717",
          backgroundColor: "#ffffff",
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
                width: 56,
                height: 56,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 16,
                color: "#ffffff",
                backgroundColor: "#6d4aff",
                fontSize: 34,
                fontWeight: 700,
              }}
            >
              Q
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 34,
                fontWeight: 700,
                letterSpacing: -1.2,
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
              border: "1px solid #e5e5e5",
              backgroundColor: "#fafafa",
              padding: "12px 22px",
              fontFamily: "monospace",
              fontSize: 16,
              fontWeight: 600,
              letterSpacing: 1.5,
              color: "#525252",
            }}
          >
            STATIC QR · ECC H · 0 UPLOADS
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 22,
            maxWidth: 760,
          }}
        >
          <div
            style={{
              display: "flex",
              fontFamily: "monospace",
              color: "#737373",
              fontSize: 19,
              fontWeight: 600,
              letterSpacing: 3.5,
            }}
          >
            DESIGN · CHECK QR · PRINT
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 80,
              fontWeight: 700,
              lineHeight: 1.03,
              letterSpacing: -3.6,
            }}
          >
            Design a QR code people want to scan.
          </div>
          <div
            style={{
              display: "flex",
              maxWidth: 660,
              fontSize: 27,
              lineHeight: 1.4,
              color: "#737373",
            }}
          >
            Style it, test it four ways in your browser, and print it — pay
            once, with no account and no uploads.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {["Four-pass ScanCheck", "PNG · SVG · PDF", "No subscriptions"].map(
            (label) => (
              <div
                key={label}
                style={{
                  display: "flex",
                  borderRadius: 999,
                  border: "1px solid #e5e5e5",
                  backgroundColor: "#ffffff",
                  padding: "11px 18px",
                  fontSize: 17,
                  fontWeight: 500,
                  color: "#404040",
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
            right: 88,
            top: 196,
            width: 250,
            height: 250,
            padding: 24,
            borderRadius: 28,
            border: "2px solid #e5e5e5",
            backgroundColor: "#ffffff",
            flexDirection: "column",
            gap: 4,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 4,
              width: "100%",
              height: "100%",
            }}
          >
            {QR_PATTERN.map((row, y) => (
              <div
                key={y}
                style={{
                  display: "flex",
                  flex: 1,
                  gap: 4,
                }}
              >
                {Array.from(row).map((cell, x) => (
                  <div
                    key={x}
                    style={{
                      display: "flex",
                      flex: 1,
                      borderRadius: 2,
                      backgroundColor:
                        cell === "1" ? "#171717" : "transparent",
                    }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
