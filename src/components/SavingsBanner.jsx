import { useEffect, useState } from "react";
import { fetchMonthlySavings } from "../api/statistics.js";
import "../styles/savings.css";

// 홈 상단: 이번 달 집밥으로 절약한 금액
// 홈에 들어올 때마다 다시 조회 (요리 완료 후 홈으로 오면 새 금액이 보임)
export default function SavingsBanner({ isLoggedIn }) {
  const [data, setData] = useState(null); // { year, month, total_saved_krw, cooking_count }
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) {
      setData(null);
      return;
    }
    fetchMonthlySavings()
      .then((d) => {
        setData(d);
        setFailed(false);
      })
      .catch(() => setFailed(true));
  }, [isLoggedIn]);

  if (!isLoggedIn) {
    return (
      <div className="savings-banner">
        <span className="savings-emoji">💰</span>
        <div>
          <p className="savings-title">요리할수록 절약 금액이 쌓여요! 🎉</p>
          <p className="savings-sub">로그인하고 이번 달 아낀 금액을 확인해 보세요.</p>
        </div>
      </div>
    );
  }

  const total = data?.total_saved_krw ?? 0;
  const count = data?.cooking_count ?? 0;

  return (
    <div className="savings-banner">
      <span className="savings-emoji">💰</span>
      <div>
        {failed ? (
          <>
            <p className="savings-title">절약 금액을 불러오지 못했어요.</p>
            <p className="savings-sub">잠시 후 다시 확인해 주세요.</p>
          </>
        ) : (
          <>
            <p className="savings-title">
              이번 달 집밥으로 총 <b>{total.toLocaleString("ko-KR")}원</b>을 절약했어요! 🎉
            </p>
            <p className="savings-sub">
              {count > 0 ? `이번 달 요리 ${count}번` : "아직 이번 달 요리 기록이 없어요. 첫 요리를 해 볼까요? 🍳"}
            </p>
            <p className="savings-note">* AI 추정 가격을 기반으로 계산한 예상 절약액입니다.</p>
          </>
        )}
      </div>
    </div>
  );
}