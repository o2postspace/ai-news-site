import type { Metadata } from 'next';

export const metadata: Metadata = { title: '이용약관' };

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto prose dark:prose-invert">
      <h1>이용약관</h1>
      <p>최종 수정일: 2026년 3월 23일</p>

      <h2>제1조 (목적)</h2>
      <p>이 약관은 AI 데일리(이하 &quot;서비스&quot;)의 이용에 관한 기본적인 사항을 규정합니다.</p>

      <h2>제2조 (서비스의 내용)</h2>
      <p>AI 데일리는 AI 기술을 활용하여 뉴스 및 정보 콘텐츠를 제공하는 서비스입니다.</p>

      <h2>제3조 (저작권)</h2>
      <p>서비스에 게시된 콘텐츠의 저작권은 AI 데일리에 있으며, 무단 복제 및 배포를 금지합니다.</p>

      <h2>제4조 (면책)</h2>
      <p>AI가 생성한 콘텐츠는 참고용이며, 정확성을 완전히 보장하지 않습니다. 중요한 결정에는 반드시 전문가의 조언을 구하시기 바랍니다.</p>
    </div>
  );
}
