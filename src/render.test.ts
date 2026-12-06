import { describe, expect, it } from 'vitest';
import { links } from './links.ts';
import { renderDoors, renderRedirect, safeUrl, shortLinks } from './render.ts';

describe('the doors', () => {
  it('render the real links', () => {
    const html = renderDoors(links);
    expect(html).toContain(`href="${safeUrl(links.map)}"`);
    expect(html.match(/class="door"/g)).toHaveLength(4);
    expect(html).toContain(`href="${safeUrl(links.manual)}"`);
    // with a link, the whole row is the link: no link nested inside it
    expect(html).toMatch(new RegExp(`<a class="door" href="${safeUrl(links.map)}">[^]*?The map[^]*?</a>`));
    expect(html.match(/<a /g)?.length).toBe(html.match(/<a class="door"/g)?.length);
  });

  it('say "soon…" until a link is filled in', () => {
    const html = renderDoors({ map: 'https://gardeninsound.website', manual: 'https://manual.gardeninsound.org', discord: null, newsletter: null });
    expect(html.match(/class="soon"/g)).toHaveLength(2);
  });

  it('link to Discord and show an email form once they exist', () => {
    const html = renderDoors({
      map: 'https://gardeninsound.website',
      manual: 'https://manual.gardeninsound.org',
      discord: 'https://discord.gg/abc123',
      newsletter: { form: 'https://buttondown.com/api/emails/embed-subscribe/garden' },
    });
    expect(html).not.toContain('class="soon"');
    expect(html).toContain('href="https://discord.gg/abc123"');
    expect(html).toContain('action="https://buttondown.com/api/emails/embed-subscribe/garden"');
    expect(html).toContain('type="email"');
  });

  it('refuse anything but https links', () => {
    expect(() => renderDoors({ ...links, discord: 'javascript:alert(1)' })).toThrow(/https/);
    expect(() => renderDoors({ ...links, newsletter: { page: 'http://example.com' } })).toThrow(/https/);
  });
});

describe('short links', () => {
  it('exist only for links that are filled in', () => {
    expect(Object.keys(shortLinks({ map: 'https://gardeninsound.website', manual: 'https://manual.gardeninsound.org', discord: null, newsletter: null }))).toEqual(['map', 'manual']);
    expect(Object.keys(shortLinks({ ...links, discord: 'https://discord.gg/abc', newsletter: { page: 'https://x.substack.com' } }))).toEqual(['map', 'manual', 'discord', 'letters']);
  });

  it('send you straight on', () => {
    const html = renderRedirect('https://discord.gg/abc', 'the club');
    expect(html).toContain('<meta http-equiv="refresh" content="0; url=https://discord.gg/abc" />');
    expect(html).toContain('noindex');
    expect(() => renderRedirect('javascript:alert(1)', 'x')).toThrow(/https/);
  });
});
