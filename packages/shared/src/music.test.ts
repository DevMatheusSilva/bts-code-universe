import { describe, expect, it } from 'vitest';
import { btsFocusedQuery, parseYoutubeVideoId, youtubeSearchUrl } from './music.js';

describe('parseYoutubeVideoId', () => {
  const id = 'abcDEF12_-3';
  it.each([
    [id],
    [`https://www.youtube.com/watch?v=${id}`],
    [`https://youtube.com/watch?feature=share&v=${id}&t=30`],
    [`https://m.youtube.com/watch?v=${id}`],
    [`https://music.youtube.com/watch?v=${id}`],
    [`https://youtu.be/${id}?si=xyz`],
    [`youtu.be/${id}`],
    [`https://www.youtube.com/shorts/${id}`],
    [`https://www.youtube.com/embed/${id}`],
    [`https://www.youtube-nocookie.com/embed/${id}`],
    [`https://www.youtube.com/live/${id}`],
  ])('reconhece %s', (input) => expect(parseYoutubeVideoId(input)).toBe(id));

  it.each([[''], ['bts dynamite'], ['https://vimeo.com/123'], ['https://www.youtube.com/watch?v=curto'], ['https://evil.com/watch?v=abcDEF12_-3'], ['https://youtube.com.evil.com/watch?v=abcDEF12_-3']])(
    'recusa %s',
    (input) => expect(parseYoutubeVideoId(input)).toBeNull(),
  );
});

describe('busca', () => {
  it('foca em BTS sem duplicar', () => {
    expect(btsFocusedQuery('  spring   day ')).toBe('BTS spring day');
    expect(btsFocusedQuery('BTS Dynamite')).toBe('BTS Dynamite');
    expect(btsFocusedQuery('방탄소년단 봄날')).toBe('방탄소년단 봄날');
  });
  it('monta a URL do modo alternativo', () => {
    expect(youtubeSearchUrl('BTS spring day')).toBe('https://www.youtube.com/results?search_query=BTS%20spring%20day');
  });
});
