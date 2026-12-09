(() => {
  'use strict';
  const papers = window.PUBLICATIONS || [];
  const isCV = document.body.classList.contains('cv-body');
  const list = document.querySelector('#publication-list');
  const state = { language: 'en' };
  let toastTimer;
  try {
    const savedLanguage = localStorage.getItem('jia-li-language');
    if (savedLanguage === 'zh' || savedLanguage === 'en') state.language = savedLanguage;
  } catch {}
  const translate = (chinese, english) => state.language === 'zh' ? chinese : english;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function showToast(message) {
    const toast = document.querySelector('#toast');
    if (!toast) return;
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('visible');
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 2500);
  }

  async function copyCitation(paper) {
    const authorText = paper.authors.map(author => author.text).join('').replace(/[†*]/g, '').trim();
    const text = `${authorText}\n${paper.title}. ${paper.venue}, ${paper.year}.`;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = element('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        document.body.append(textarea);
        textarea.select();
        const copied = document.execCommand('copy');
        textarea.remove();
        if (!copied) throw new Error('Copy unavailable');
      }
      showToast(translate('论文引用已复制', 'Citation copied'));
    } catch {
      showToast(translate('请手动选择引用文字进行复制。', 'Please select and copy the citation text.'));
    }
  }

  function renderPaper(paper) {
    const article = element('article', 'publication');
    article.dataset.paperId = paper.id;
    const scholarURL = `https://scholar.google.com/scholar?q=${encodeURIComponent(paper.title)}`;
    const heading = element('h3', 'publication-title');
    const titleLink = element('a', '', paper.title);
    titleLink.href = scholarURL;
    titleLink.target = '_blank';
    titleLink.rel = 'noopener noreferrer';
    heading.append(titleLink);
    const authors = element('p', 'publication-authors');
    paper.authors.forEach(author => authors.append(author.self ? element('strong', '', author.text) : document.createTextNode(author.text)));
    if (paper.role === 'corresponding') authors.append(document.createTextNode(translate('（† 通讯作者）', ' († Corresponding author)')));
    if (paper.role === 'co-first') authors.append(document.createTextNode(translate('（* 共同第一作者）', ' (* Equal contribution)')));
    const metadata = element('div', 'publication-meta');
    metadata.append(element('span', 'venue-name', `${paper.venue} ${paper.year}`));
    if (paper.rank) metadata.append(element('span', 'rank-label', paper.rank));
    const links = element('span', 'paper-links');
    const scholar = element('a', '', '[Scholar]');
    scholar.href = scholarURL;
    scholar.target = '_blank';
    scholar.rel = 'noopener noreferrer';
    scholar.setAttribute('aria-label', translate(`检索论文：${paper.title}`, `Find paper: ${paper.title}`));
    const citation = element('button', 'cite-button', translate('[引用]', '[Cite]'));
    citation.type = 'button';
    citation.setAttribute('aria-label', translate(`复制引用：${paper.title}`, `Copy citation: ${paper.title}`));
    citation.addEventListener('click', () => copyCitation(paper));
    links.append(scholar, citation);
    metadata.append(links);
    article.append(heading, authors, metadata);
    return article;
  }

  function renderPublications() {
    if (!list) return;
    const visible = [...papers].sort((first, second) => second.year - first.year);
    const years = [...new Set(visible.map(paper => paper.year))];
    list.replaceChildren(...years.map(year => {
      const group = element('div', 'publication-year-group');
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', translate(`${year} 年论文`, `${year} publications`));
      const heading = element('h3', 'publication-year', year);
      const entries = element('div', 'publication-year-entries');
      entries.append(...visible.filter(paper => paper.year === year).map(renderPaper));
      group.append(heading, entries);
      return group;
    }));
  }

  function applyLanguage() {
    document.documentElement.lang = state.language === 'zh' ? 'zh-CN' : 'en';
    document.querySelectorAll('[data-zh][data-en]').forEach(node => { node.textContent = node.dataset[state.language]; });
    document.querySelectorAll('.language-button').forEach(button => {
      button.textContent = translate('English', '中文');
      button.lang = translate('en', 'zh-CN');
      button.setAttribute('aria-label', translate('Switch to English', '切换到中文'));
    });
    document.querySelector('#main-nav')?.setAttribute('aria-label', translate('主导航', 'Main navigation'));
    document.title = isCV ? translate('学术简历 · 李佳 Jia Li', 'Curriculum Vitae · Jia Li') : translate('李佳 Jia Li — 武汉大学', 'Jia Li (李佳) — Wuhan University');
    renderPublications();
  }
  document.querySelectorAll('.language-button').forEach(button => button.addEventListener('click', () => {
    state.language = state.language === 'zh' ? 'en' : 'zh';
    try { localStorage.setItem('jia-li-language', state.language); } catch {}
    applyLanguage();
  }));
  document.querySelector('#print-cv')?.addEventListener('click', () => window.print());
  applyLanguage();
})();
