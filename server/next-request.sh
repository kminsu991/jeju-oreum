#!/bin/bash
# 하위 에이전트용: 아직 답하지 않은 요청이 생길 때까지 기다렸다가 그 파일 경로를 출력합니다.
# 사용: bash server/next-request.sh [기다릴_초(기본 540)]
cd "$(dirname "$0")/queue" || exit 1
end=$((SECONDS + ${1:-540}))
while [ $SECONDS -lt $end ]; do
  for f in inbox/*.json; do
    [ -e "$f" ] || continue
    id=$(basename "$f" .json)
    if [ ! -e "outbox/$id.txt" ] && [ ! -e "outbox/$id.wip" ]; then echo "$PWD/$f"; exit 0; fi
  done
  sleep 1
done
echo NONE
