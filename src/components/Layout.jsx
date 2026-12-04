import { Outlet } from "react-router-dom";
import Header from "./Header.jsx";

// 모든 페이지 공통 틀: 위에 헤더, 아래에 각 페이지 내용(Outlet)
export default function Layout() {
  return (
    <div className="app">
      <Header />
      <main className="page">
        <Outlet />
      </main>
    </div>
  );
}
