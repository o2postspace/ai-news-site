import type { Metadata } from 'next';
import { SITE_NAME } from '@/lib/config';

export const metadata: Metadata = {
  title: '소개',
  description: `${SITE_NAME} - AI 기술을 활용한 뉴스 큐레이션 서비스`,
};

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">매체 소개</h1>

      <section className="mb-8">
        <h2 className="text-xl font-bold mb-4">AI 데일리란?</h2>
        <p className="text-body leading-relaxed text-gray-700 dark:text-gray-300">
          AI 데일리는 인공지능 기술을 활용하여 최신 트렌드와 유용한 정보를 전달하는
          디지털 뉴스 매거진입니다. 기술, 경제, 생활정보, 여행, 과학 등 다양한 분야의
          최신 소식을 AI 기반으로 큐레이션하여 독자들에게 제공합니다.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold mb-4">편집 방침</h2>
        <ul className="list-disc pl-6 space-y-2 text-gray-700 dark:text-gray-300">
          <li>정확하고 신뢰할 수 있는 정보 전달을 최우선으로 합니다.</li>
          <li>AI 기술을 활용하되, 편집진의 검수를 거쳐 품질을 보장합니다.</li>
          <li>독자에게 실질적으로 도움이 되는 콘텐츠를 추구합니다.</li>
          <li>광고보다 콘텐츠 품질을 우선시합니다.</li>
        </ul>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold mb-4">편집진</h2>
        <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-6">
          <h3 className="font-bold mb-2">AI 에디터팀</h3>
          <p className="text-gray-600 dark:text-gray-400">
            최신 AI 기술을 활용하여 다양한 분야의 뉴스를 생성하고 큐레이션합니다.
            모든 기사는 편집진의 검토를 거쳐 발행됩니다.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold mb-4">연락처</h2>
        <p className="text-gray-700 dark:text-gray-300">
          이메일: contact@aidaily.kr<br />
          문의사항은 이메일로 보내주시면 빠르게 답변드리겠습니다.
        </p>
      </section>
    </div>
  );
}
