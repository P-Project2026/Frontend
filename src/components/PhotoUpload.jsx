import { useRef, useState } from "react";
import PhotoRegisterModal from "./PhotoRegisterModal.jsx";
import "../styles/photo.css";

const MAX_MB = 10;
const TYPES = ["image/jpeg", "image/png", "image/webp"]; // 서버가 받는 형식

// 재료 추가 팝업 맨 위: 영수증·화면 캡처로 등록 버튼
// 사진을 고르면 '사진으로 재료 등록' 창이 열림
export default function PhotoUpload({ onAddMany }) {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");

  function handleFile(e) {
    const picked = e.target.files?.[0];
    e.target.value = ""; // 같은 파일 다시 골라도 동작하게
    if (!picked) return;

    if (!TYPES.includes(picked.type)) {
      setMessage("JPG, PNG, WebP 사진만 올릴 수 있어요.");
      return;
    }
    if (picked.size > MAX_MB * 1024 * 1024) {
      setMessage(`${MAX_MB}MB 이하 사진만 올릴 수 있어요.`);
      return;
    }
    setMessage("");
    setFile(picked);
  }

  return (
    <div className="photo-upload">
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="photo-input" onChange={handleFile} />

      <button type="button" className="photo-btn" onClick={() => inputRef.current?.click()}>
        <span className="photo-icon">📷</span>
        <span>
          <b>영수증 · 화면 캡처로 등록</b>
          <small>사진을 올리면 재료 이름·수량·단위를 자동으로 채워 줘요</small>
        </span>
      </button>
      {message && <p className="photo-msg">{message}</p>}

      {file && (
        <PhotoRegisterModal
          file={file}
          onRetake={() => {
            setFile(null);
            inputRef.current?.click();
          }}
          onClose={() => setFile(null)}
          onAddMany={onAddMany}
        />
      )}
    </div>
  );
}