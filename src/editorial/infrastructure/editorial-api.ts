import { request, query } from '../../shared/infrastructure/http'
import type { Article, ArticleInput, ArticlePage } from '../domain/models'
export const editorialApi = {
  feed: (filters: Record<string, string | number>, signal?: AbortSignal) =>
    request<ArticlePage>('/articles' + query(filters), { signal }),
  find: (id: string, signal?: AbortSignal) =>
    request<Article>('/articles/' + encodeURIComponent(id), { signal }),
  submit: (body: ArticleInput) => request<Article>('/articles', { method: 'POST', body }),
  mine: (offset = 0, signal?: AbortSignal) =>
    request<ArticlePage>('/articles/mine' + query({ offset }), { signal }),
  pending: (offset = 0, signal?: AbortSignal) =>
    request<ArticlePage>('/articles/pending' + query({ offset }), { signal }),
  review: (id: string, decision: string) =>
    request<Article>('/articles/' + encodeURIComponent(id) + '/review', {
      method: 'POST',
      body: { decision },
    }),
}
