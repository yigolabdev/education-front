# 배포 문제 해결 가이드

## 문제: 사이트에 연결할 수 없음

### 증상
- S3 URL 접속 시 "사이트에 연결할 수 없음" 오류
- "This site can't be reached" 메시지

### 원인 및 해결 방법

#### 1. GitHub Actions 배포가 진행 중
**확인 방법:**
```
https://github.com/yigolabchoi/learning-elevate/actions
```

**해결:**
- 배포 완료까지 2-3분 대기
- 노란색 동그라미 → 초록색 체크마크로 변경되면 완료

#### 2. S3 Static Website Hosting 미설정
**확인 방법:**
1. AWS S3 콘솔 접속
2. `learning-elevate-frontend` 버킷 선택
3. **속성(Properties)** 탭
4. 맨 아래 **정적 웹 사이트 호스팅** 확인

**해결:**
1. **편집** 클릭
2. **활성화** 선택
3. **인덱스 문서**: `index.html`
4. **오류 문서**: `index.html`
5. **저장**

#### 3. S3 버킷 정책 문제
**확인 방법:**
1. S3 버킷 선택
2. **권한(Permissions)** 탭
3. **버킷 정책(Bucket Policy)** 확인

**올바른 정책:**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::learning-elevate-frontend/*"
    }
  ]
}
```

#### 4. 잘못된 URL 사용
**올바른 URL 형식:**
```
http://learning-elevate-frontend.s3-website.ap-northeast-2.amazonaws.com
또는
http://learning-elevate-frontend.s3-website-ap-northeast-2.amazonaws.com
```

**잘못된 URL:**
```
❌ https://learning-elevate-frontend.s3.amazonaws.com
❌ http://learning-elevate-frontend.s3.ap-northeast-2.amazonaws.com
```

#### 5. AWS Secrets 미설정
**확인 방법:**
```
GitHub 저장소 → Settings → Secrets and variables → Actions
```

**필수 Secrets:**
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `AWS_REGION`: `ap-northeast-2`
- `AWS_S3_BUCKET`: `learning-elevate-frontend`

#### 6. 배포 실패
**확인 방법:**
GitHub Actions에서 빨간색 X 표시

**해결:**
1. Actions 탭에서 실패한 워크플로우 클릭
2. 에러 로그 확인
3. 문제 해결 후 다시 push

---

## 빠른 재배포 방법

### 방법 1: 수동 워크플로우 실행
1. GitHub 저장소 → Actions 탭
2. "Deploy to AWS S3" 워크플로우 선택
3. **Run workflow** 버튼 클릭
4. **Run workflow** 확인

### 방법 2: 빈 커밋 push
```bash
cd "/Users/hyojoonchoi/Hyojoon Drive/Cursor-Project/Learning"
git commit --allow-empty -m "chore: trigger deployment"
git push
```

---

## S3 URL 찾기

### AWS Console에서:
1. S3 버킷 선택
2. **속성(Properties)** 탭
3. 맨 아래 **정적 웹 사이트 호스팅** 섹션
4. **버킷 웹 사이트 엔드포인트** 복사

### CLI로:
```bash
aws s3api get-bucket-website --bucket learning-elevate-frontend --region ap-northeast-2
```

---

## 배포 상태 확인

### GitHub Actions:
```
https://github.com/yigolabchoi/learning-elevate/actions
```

### AWS S3 파일 확인:
```bash
aws s3 ls s3://learning-elevate-frontend/ --region ap-northeast-2
```

### 최신 배포 시간 확인:
```bash
aws s3api list-objects-v2 \
  --bucket learning-elevate-frontend \
  --region ap-northeast-2 \
  --query 'sort_by(Contents, &LastModified)[-1].LastModified' \
  --output text
```

---

## 로컬에서 테스트

### 빌드 테스트:
```bash
cd frontend
npm run build
```

### 로컬 서버로 확인:
```bash
cd frontend
npm run preview
```
브라우저에서 `http://localhost:4173` 접속

---

## 도움이 필요하면

1. GitHub Actions 로그 확인
2. AWS CloudWatch 로그 확인
3. 브라우저 개발자 도구 콘솔 확인

