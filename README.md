# Frontend

React + Vite 기반의 JavaScript 초기 프로젝트입니다.
화면 기능과 백엔드 API 연결은 아직 구현하지 않았습니다.

## 준비

Node.js 20.19 이상(20 버전) 또는 22.12 이상이 필요합니다.
Frontend 폴더에서 PowerShell로 실행하세요.

```powershell
npm.cmd install
npm.cmd run dev
```

터미널에 표시되는 Local 주소를 브라우저에서 여세요.
현재는 빈 화면이 정상이며, 화면 작업은 `src/App.jsx`에서 시작합니다.
코드를 저장하면 개발 서버가 변경을 반영합니다.
종료하려면 터미널에서 Ctrl+C를 누릅니다.

PowerShell의 실행 정책 때문에 `npm`이 차단되는 경우를 위해
명령은 `npm.cmd`로 표기했습니다.

## 빌드

```powershell
npm.cmd run build
npm.cmd run preview
```

빌드 결과는 `dist/`에 생성됩니다. preview는 빌드 결과를 로컬에서 확인하는 용도입니다.

## GitHub 업로드

`node_modules/`, `dist/`, `.env`는 Git에서 제외됩니다.
첫 설치 후 생성되는 `package-lock.json`은 Git에 함께 올리세요.
이후 팀원들은 `npm.cmd ci`로 같은 버전의 라이브러리를 설치할 수 있습니다.

GitHub에 빈 저장소를 만든 다음 아래 URL을 실제 저장소 주소로 바꾸세요.

```powershell
git init -b main
git add .
git commit -m "프론트엔드 프로젝트 초기 설정"
git remote add origin https://github.com/P-Project2026/Frontend.git
git push -u origin main
```

Git 작성자 이름과 이메일은 사용하는 계정에 맞게 설정해야 합니다.
백엔드와 프론트엔드는 각각 별도의 터미널에서 실행합니다.

참고: https://vite.dev/guide/
