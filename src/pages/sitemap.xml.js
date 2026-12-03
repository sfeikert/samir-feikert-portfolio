import { getAllProjects } from '../data/projects.js';
import { loadMedienProjects } from '../utils/loadMedien.js';

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function isIndexableImage(src) {
  return Boolean(src && !src.endsWith('placeholder-black.svg'));
}

function resolveSlideImagePath(item) {
  if (!item) return null;
  if (item.type === 'video') {
    return item.posterWebp || item.poster || null;
  }
  return item.stageSrc || item.thumbSrc || item.src || null;
}

function addUniqueImage(list, seen, pathOrUrl, title, baseOrigin) {
  if (!isIndexableImage(pathOrUrl)) return;
  const loc = new URL(pathOrUrl, baseOrigin).href;
  if (seen.has(loc)) return;
  seen.add(loc);
  list.push({ loc, title });
}

export function GET({ site }) {
  const baseOrigin = site || 'https://samirfeikert.com';
  const medienData = loadMedienProjects();
  const projects = medienData?.projects?.length ? medienData.projects : getAllProjects();
  const lastmod = new Date().toISOString().slice(0, 10);

  const entries = [];

  // 1. Homepage (/) with cover images from start-page rows
  const homeImages = [];
  const homeSeen = new Set();
  for (const row of medienData?.rows || []) {
    for (const slide of row.slides || []) {
      const imgPath =
        slide.type === 'video'
          ? slide.posterWebp || slide.poster
          : slide.thumbSrc || slide.src;
      addUniqueImage(
        homeImages,
        homeSeen,
        imgPath,
        slide.label || 'Samir Feikert — Fotografie',
        baseOrigin
      );
    }
  }
  entries.push({
    loc: new URL('/', baseOrigin).href,
    lastmod,
    images: homeImages,
  });

  // 2. Exhibition (/exhibition) with exhibition cover images
  const exhibitionImages = [];
  const exhibitionSeen = new Set();
  for (const item of medienData?.exhibitionItems || []) {
    const imgPath =
      item.type === 'video'
        ? item.posterWebp || item.poster
        : item.thumbSrc || item.src;
    addUniqueImage(
      exhibitionImages,
      exhibitionSeen,
      imgPath,
      item.title || 'Exhibition — Samir Feikert',
      baseOrigin
    );
  }
  entries.push({
    loc: new URL('/exhibition', baseOrigin).href,
    lastmod,
    images: exhibitionImages,
  });

  // 3. About (/about) with portrait image
  entries.push({
    loc: new URL('/about', baseOrigin).href,
    lastmod,
    images: [
      {
        loc: new URL('/media/about-samir-1400.webp', baseOrigin).href,
        title: 'Samir Feikert — Fotograf in Düsseldorf',
      },
    ],
  });

  // 4. Individual project galleries (/projects/[slug]) with their series images
  const seenSlugs = new Set();
  for (const project of projects) {
    if (!project?.slug || seenSlugs.has(project.slug)) continue;
    seenSlugs.add(project.slug);

    const projectImages = [];
    const projectSeen = new Set();
    for (const item of project.images || []) {
      const imgPath = resolveSlideImagePath(item);
      addUniqueImage(
        projectImages,
        projectSeen,
        imgPath,
        project.label || project.slug,
        baseOrigin
      );
    }

    entries.push({
      loc: new URL(`/projects/${encodeURIComponent(project.slug)}`, baseOrigin).href,
      lastmod,
      images: projectImages,
    });
  }

  const urlBlocks = entries.map((entry) => {
    const imageLines = entry.images.map(
      (img) =>
        `    <image:image><image:loc>${escapeXml(img.loc)}</image:loc><image:title>${escapeXml(img.title)}</image:title></image:image>`
    );
    return [
      `  <url>`,
      `    <loc>${escapeXml(entry.loc)}</loc>`,
      `    <lastmod>${entry.lastmod}</lastmod>`,
      ...imageLines,
      `  </url>`,
    ].join('\n');
  });

  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...urlBlocks,
    '</urlset>',
    '',
  ].join('\n');

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
}
