import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";
import Ingredients from "./pages/Ingredients.jsx";
import Recipes from "./pages/Recipes.jsx";
import RecipeDetail from "./pages/RecipeDetail.jsx";
import AuthPage from "./pages/AuthPage.jsx";

// 주소별로 어떤 페이지를 보여줄지 정하는 곳
export default function App() {
  return (
    <Routes>
      {/* Layout 안의 페이지들은 위에 헤더가 공통으로 붙음 */}
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />                       {/* 01 홈 */}
        <Route path="/ingredients" element={<Ingredients />} />     {/* 02 냉장고 관리 */}
        <Route path="/recipes" element={<Recipes />} />             {/* 04 AI 레시피 추천 */}
        <Route path="/recipes/:id" element={<RecipeDetail />} />    {/* 05 레시피 상세 */}
        <Route path="/login" element={<AuthPage initialMode="login" />} />   {/* 07 */}
        <Route path="/signup" element={<AuthPage initialMode="signup" />} /> {/* 06 */}
      </Route>
      <Route path="*" element={<p style={{ padding: 40 }}>페이지를 찾을 수 없어요.</p>} />
    </Routes>
  );
}
