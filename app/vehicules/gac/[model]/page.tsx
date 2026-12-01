import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, CarFront } from "lucide-react";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import VehicleDetailHero from "@/components/VehicleDetailHero";

const models: Record<string, { name: string; image: string }> = {
  gs3: { name: "GS3", image: "/images/gac/models/gs3.png" },
  "gs4-max": { name: "GS4 MAX", image: "/images/gac/models/gs4-max.png" },
  gs8: { name: "GS8", image: "/images/gac/models/gs8.png" },
  s7: { name: "S7", image: "/images/gac/models/s7.png" },
};

export function generateStaticParams() {
  return Object.keys(models).map((model) => ({ model }));
}

export async function generateMetadata({ params }: { params: Promise<{ model: string }> }): Promise<Metadata> {
  const car = models[(await params).model];
  return car ? { title: `GAC ${car.name} | Caribe Motors`, description: `Découvrez le GAC ${car.name} chez Caribe Motors.` } : {};
}

export default async function GacModelPage({ params }: { params: Promise<{ model: string }> }) {
  const car = models[(await params).model];
  if (!car) notFound();

  return <div className="min-h-screen bg-white text-[#102a56]">
    <Navbar />
    <main>
      <Suspense fallback={null}>
        <VehicleDetailHero brand="GAC" name={car.name} category="GAC chez Caribe Motors" logo="/images/brands/GAC.png" vehicle={car.image} description={`Découvrez le GAC ${car.name} chez Caribe Motors.`} brandFirst />
      </Suspense>
      <section className="bg-[#f8fafc] px-5 py-16 sm:px-8 sm:py-24 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#54b834]">GAC chez Caribe Motors</p>
            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">Découvrez le GAC {car.name}.</h2>
            <p className="mt-5 max-w-xl text-base leading-8 text-slate-600">Contactez notre équipe pour connaître la disponibilité et les équipements, ou planifier un essai.</p>
          </div>
          <Link href="/contact" className="inline-flex items-center gap-2 self-start bg-[#54b834] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#469f2d]"><CarFront className="h-4 w-4" /> Prendre rendez-vous <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </main>
    <Footer />
  </div>;
}
