import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, Search } from 'lucide-react';
import type { ArticlePartCode } from '../types/journey';
import { ARTICLE_TOPICS, ARTICLES } from '../data/articleData';
import { filterArticles } from '../utils/journeyState';
import { playWaterDrop } from '../utils/soundEffects';
import { ArticleReader } from './ArticleReader';

interface KnowledgeLibraryProps {
  readArticleIds: string[];
  onMarkArticleRead: (articleId: string) => void;
  onCompleteStage: () => void;
}

export function KnowledgeLibrary({
  readArticleIds,
  onMarkArticleRead,
  onCompleteStage,
}: KnowledgeLibraryProps) {
  const [selectedPart, setSelectedPart] = useState<ArticlePartCode | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeArticleId, setActiveArticleId] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const filteredArticles = useMemo(
    () => filterArticles(ARTICLES, selectedPart, searchQuery),
    [selectedPart, searchQuery]
  );

  const activeArticleIndex = activeArticleId
    ? ARTICLES.findIndex((a) => a.id === activeArticleId)
    : -1;
  const activeArticle =
    activeArticleIndex >= 0 ? ARTICLES[activeArticleIndex] : null;
  const nextArticle =
    activeArticleIndex >= 0 && activeArticleIndex < ARTICLES.length - 1
      ? ARTICLES[activeArticleIndex + 1]
      : null;

  const openArticle = (id: string) => {
    playWaterDrop();
    setActiveArticleId(id);
    onMarkArticleRead(id);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  if (activeArticle) {
    return (
      <ArticleReader
        article={activeArticle}
        nextArticle={nextArticle}
        totalParts={ARTICLES.length}
        isStageCompleted={readArticleIds.includes(activeArticle.id)}
        onMarkArticleRead={onMarkArticleRead}
        onBackToLibrary={() => setActiveArticleId(null)}
        onNextArticle={() => {
          if (nextArticle) {
            openArticle(nextArticle.id);
          }
        }}
        onCompleteLibrary={onCompleteStage}
      />
    );
  }

  return (
    <section
      aria-labelledby="library-heading"
      className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10 pb-safe"
    >
      <div className="mb-4">
        <button
          type="button"
          onClick={() => {
            playWaterDrop();
            onCompleteStage();
          }}
          className="min-h-[44px] inline-flex items-center gap-2 rounded-full border border-[#B9E5F5] bg-white px-4 py-2 text-xs font-semibold text-[#173B52] hover:bg-[#DDF3FC]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Quay lại hành trình</span>
        </button>
      </div>

      {/* Header & Search */}
      <div className="flex flex-col gap-4 border-b border-[#B9E5F5] pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1
            id="library-heading"
            className="font-display text-2xl font-semibold text-[#173B52] sm:text-3xl lg:text-4xl"
          >
            Kho Tri Thức Nguồn Nước Quảng Ninh
          </h1>
          <p className="mt-1.5 text-sm text-[#557386]">
            Tra cứu nhanh toàn bộ 5 bài chuyên đề về môi trường, nguồn nước, thực trạng, hệ quả và giải pháp tại Quảng Ninh.
          </p>
        </div>

        <div className="relative w-full lg:w-72 shrink-0">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#557386]"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Tìm kiếm bài viết theo chủ đề"
            placeholder="Tìm kiếm trong 5 chuyên đề..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="min-h-[44px] w-full rounded-full border border-[#B9E5F5] bg-white pl-10 pr-4 text-sm text-[#173B52] placeholder:text-[#557386] focus:border-[#91D5ED] focus:outline-none"
          />
        </div>
      </div>

      {/* Topic Tabs */}
      <div
        role="tablist"
        aria-label="Năm chuyên đề tri thức tại Quảng Ninh"
        className="mt-5 flex flex-wrap items-center gap-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedPart === 'ALL'}
          onClick={() => {
            playWaterDrop();
            setSelectedPart('ALL');
          }}
          className={`min-h-[44px] rounded-full px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            selectedPart === 'ALL'
              ? 'bg-[#91D5ED] text-[#173B52] font-semibold shadow-xs'
              : 'bg-white border border-[#B9E5F5] text-[#557386] hover:text-[#173B52] hover:border-[#91D5ED]'
          }`}
        >
          Tất cả ({ARTICLES.length})
        </button>
        {ARTICLE_TOPICS.map((topic) => (
          <button
            key={topic.code}
            type="button"
            role="tab"
            aria-selected={selectedPart === topic.code}
            onClick={() => {
              playWaterDrop();
              setSelectedPart(topic.code);
            }}
            className={`min-h-[44px] rounded-full px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              selectedPart === topic.code
                ? 'bg-[#91D5ED] text-[#173B52] font-semibold shadow-xs'
                : 'bg-white border border-[#B9E5F5] text-[#557386] hover:text-[#173B52] hover:border-[#91D5ED]'
            }`}
          >
            {topic.title}
          </button>
        ))}
      </div>

      {/* Articles Feed */}
      {filteredArticles.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-[#B9E5F5] bg-white p-8 text-center">
          <p className="text-sm font-medium text-[#173B52]">
            Không tìm thấy nội dung phù hợp với từ khóa “{searchQuery}”.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedPart('ALL');
            }}
            className="mt-4 min-h-[44px] rounded-full border border-[#91D5ED] bg-[#DDF3FC] px-5 py-2 text-xs font-semibold text-[#173B52] hover:bg-[#B9E5F5]"
          >
            Xem toàn bộ 5 chuyên đề
          </button>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredArticles.map((article) => {
            const isRead = readArticleIds.includes(article.id);
            return (
              <article
                key={article.id}
                className="flex flex-col justify-between rounded-3xl border border-[#B9E5F5]/80 bg-white p-5 shadow-[0_8px_24px_-12px_rgba(23,59,82,0.08)] transition-colors hover:border-[#91D5ED]"
              >
                <div>
                  <div className="mb-4 aspect-[16/9] w-full overflow-hidden rounded-2xl bg-[#DDF3FC]">
                    {!brokenImages[article.id] ? (
                      <img
                        src={article.imageUrl}
                        alt={article.imageCaption}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        onError={() =>
                          setBrokenImages((prev) => ({
                            ...prev,
                            [article.id]: true,
                          }))
                        }
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-[#DDF3FC] p-4 text-xs text-[#557386]">
                        {article.title}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#557386]">
                    <span className="font-semibold text-[#173B52]">
                      {article.topicTitle}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      {article.readTimeMinutes} phút đọc
                    </span>
                    {isRead && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-semibold text-[#125C45]">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Đã đọc
                        </span>
                      </>
                    )}
                  </div>

                  <h2 className="mt-2.5 font-display text-lg font-semibold leading-snug text-[#173B52]">
                    {article.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#557386]">
                    {article.summary}
                  </p>
                </div>

                <div className="mt-5 border-t border-[#DDF3FC] pt-3">
                  <button
                    type="button"
                    onClick={() => openArticle(article.id)}
                    className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-semibold text-[#173B52] transition-colors hover:text-[#237B9E]"
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Đọc chi tiết</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
