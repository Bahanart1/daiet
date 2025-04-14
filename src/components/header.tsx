import Link from "next/link";
export default function Header() {
  return (
    <header className="bg-daiet-orange py-3">
      <nav className=" container mx-auto">
        <div className="flex flex-col justify-center gap-4 items-center">
          <h1 className="text-daiet-cream text-4xl font-bold text-center">
            DAIET APP
          </h1>
          <div className="flex justify-center items-center gap-4 text-daiet-cream text-lg">
            <Link href="/">Home</Link>
            <Link href="/">About</Link>
            <Link href="/">Contact</Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
