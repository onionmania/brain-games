블록 굴리기 효과음 넣는 법

1) 이 폴더(block-roll/sounds)에 소리 파일(mp3, ogg, wav 모두 가능)을 넣어요.
2) sounds.json 의 "files" 에 "소리 이름": "파일 이름" 으로 적어요. 예:
   {
     "volume": 1,
     "files": {
       "stone-stand": "stone-stand.mp3",
       "metal-lie": "metal-lie.mp3"
     }
   }
3) 적어 둔 소리만 직접 만든 파일로 바뀌고, 나머지는 기본 소리가 나요.

소리 이름
- stone-stand : 돌 블록이 세워진 채로 닿을 때
- stone-lie   : 돌 블록이 누운 채로 닿을 때
- metal-stand : 금속 블록이 세워진 채로 닿을 때
- metal-lie   : 금속 블록이 누운 채로 닿을 때
- wood-stand  : 나무 블록이 세워진 채로 닿을 때
- wood-lie    : 나무 블록이 누운 채로 닿을 때
- fall        : 판 밖으로 떨어질 때
- win         : 구멍에 들어갈 때
- break       : 약한 칸이 부서질 때

"volume" 은 전체 소리 크기예요 (1 = 그대로, 0.5 = 절반, 최대 2).
파일은 짧게(0.2~1초) 만들어야 연속으로 굴릴 때 소리가 겹치지 않아요.

[현재 설정] 돌·금속은 세웠을 때도 "넓은 면이 닿는 소리(lie)" 파일을 쓴다 (sounds.json 에서 stone-stand→stone-lie.mp3, metal-stand→metal-lie.mp3). 나무는 wood.mp3 하나.
