import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

export default function Layout({ children, current, setCurrent }) {
  return (
    <div className="flex">

      <Sidebar current={current} setCurrent={setCurrent} />

      <div className="flex-1 bg-acesse-purpleXLight min-h-screen">
        <Navbar />
        <main className="p-10">{children}</main>
      </div>
    </div>
  );
}
