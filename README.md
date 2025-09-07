# ChatGPT 워터마크 감지 및 제거 도구

AI가 생성한 텍스트에 숨겨진 보이지 않는 워터마크를 감지하고 제거하는 웹 도구입니다.

## 기능

- **워터마크 감지**: AI 텍스트에 포함된 숨겨진 특수 문자 감지
- **워터마크 제거**: 감지된 워터마크를 안전하게 제거
- **상세 분석**: 워터마크 종류, 위치, 유니코드 정보 제공
- **결과 복사**: 정리된 텍스트를 클립보드로 쉽게 복사

## 지원하는 워터마크 종류

1. **제로 너비 문자** (Zero Width Characters)
   - U+200B ~ U+200F, U+2060 ~ U+2064, U+FEFF
   - 화면에 보이지 않는 공백이나 제어 문자

2. **특수 공백** (Special Spaces)
   - U+00A0, U+2000 ~ U+200A, U+202F, U+205F, U+3000
   - 일반 공백과 다른 특수 유니코드 공백

3. **이모지 변형 선택자** (Emoji Variation Selectors)
   - U+FE00 ~ U+FE0F
   - 이모지 뒤에 붙어 변형을 주는 특수 문자

## 사용 방법

1. 웹 브라우저에서 `index.html` 파일을 열기
2. 확인하고 싶은 텍스트를 입력창에 붙여넣기
3. "워터마크 감지" 버튼 클릭하여 워터마크 확인
4. "워터마크 제거" 버튼 클릭하여 워터마크 제거
5. "결과 복사" 버튼으로 정리된 텍스트 복사

## 설치 및 실행

### 로컬에서 실행
```bash
# 리포지토리 클론
git clone https://github.com/[your-username]/chatgpt-watermark-detector.git
cd chatgpt-watermark-detector

# 웹 브라우저에서 index.html 파일 열기
# 또는 로컬 서버 실행 (선택사항)
python -m http.server 8000
# 브라우저에서 http://localhost:8000 접속
```

### GitHub Pages로 배포
1. GitHub 리포지토리 Settings > Pages
2. Source를 "Deploy from a branch" 선택
3. Branch를 "main" 선택
4. 배포된 URL로 접속하여 사용

## 파일 구조

```
chatgpt-watermark-detector/
├── index.html          # 메인 HTML 파일
├── style.css           # CSS 스타일시트
├── script.js           # JavaScript 로직
└── README.md           # 프로젝트 설명서
```

## 기술적 세부사항

### 워터마크 감지 원리
- 정규표현식을 사용하여 특수 유니코드 문자 패턴 검색
- 이모지와 변형 선택자의 조합 패턴 분석
- 중복 감지 방지를 위한 위치 추적 시스템

### 브라우저 호환성
- 모든 최신 웹 브라우저에서 동작
- ES6+ JavaScript 기능 사용
- 반응형 디자인으로 모바일 지원

## 주의사항

- 이 도구는 알려진 워터마크 패턴만 감지할 수 있습니다
- 새로운 형태의 워터마크는 감지되지 않을 수 있