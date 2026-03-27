import type { Metadata } from 'next';

export const metadata: Metadata = { title: '개인정보처리방침' };

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto prose dark:prose-invert">
      <h1>개인정보처리방침</h1>
      <p>최종 수정일: 2026년 3월 23일</p>

      <h2>1. 수집하는 개인정보</h2>
      <p>AI 데일리는 서비스 이용 과정에서 최소한의 정보만을 수집합니다.</p>
      <ul>
        <li>자동 수집 정보: 접속 IP, 브라우저 정보, 접속 시간</li>
        <li>서비스 이용 기록, 접속 로그</li>
      </ul>

      <h2>2. 개인정보의 이용 목적</h2>
      <ul>
        <li>서비스 제공 및 운영</li>
        <li>서비스 개선을 위한 통계 분석</li>
      </ul>

      <h2>3. 개인정보의 보유 및 파기</h2>
      <p>수집된 정보는 목적 달성 후 지체 없이 파기합니다.</p>

      <h2>4. 문의</h2>
      <p>개인정보 관련 문의: contact@aidaily.kr</p>
    </div>
  );
}
