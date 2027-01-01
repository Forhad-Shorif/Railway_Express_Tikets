import Navbar from "@/components/Sheare/Navbar";
import Footer from "@/components/Sheare/Footer";

export default function ServiceLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-1 flex-col">
      <Navbar />
      <main className="flex-1 bg-dark-background">{children}</main>
      <Footer />
    </div>
  );
}
