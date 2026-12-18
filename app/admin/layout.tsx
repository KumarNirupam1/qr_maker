import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Owner console",
    template: "%s · QR Studio Admin",
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="flex min-h-screen flex-1 flex-col">{children}</div>;
}
