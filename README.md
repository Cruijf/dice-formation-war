# 주사위 진형전
주사위 눈 = 병력 수(1기병 2극병 3검병 4연노병 5창병 6궁병)로 진형을 짜 싸우는 레트로 도트 웹게임. **이미지 파일 없이 전부 Canvas 코드로 그립니다.**

- `index.html` 진입점 (`src/*.js` 로드), `src/shell.js` 가로형 UI, `src/game.js` 전투·굴림 로직, `src/pix.js` 폰트·아이콘, `src/scene.js` 전장 배경
- `src/sprites.js` 병종 도트 스프라이트 생성기
- `tools/build.py` → `dist/game.html` 단일 파일(오프라인 배포용) 생성

## GitHub Pages로 실행
`python3 tools/build.py`를 실행하면 `docs/index.html`(단일 파일)이 갱신됩니다. 저장소 Settings → Pages → Source: `main` 브랜치, `/docs` 폴더로 지정하면 `https://<계정>.github.io/dice-formation-war/` 에서 바로 실행됩니다. (비공개 저장소는 유료 플랜에서만 Pages를 지원합니다.)
