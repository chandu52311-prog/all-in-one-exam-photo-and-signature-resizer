const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');

class FakeElement {
  constructor(id) {
    this.id = id;
    this.attributes = {};
    this.style = {};
    this.children = [];
    this.innerText = '';
    this._innerHTML = '';
    this.classNames = new Set();
    this.classList = {
      add: (...names) => names.forEach(name => this.classNames.add(name)),
      remove: (...names) => names.forEach(name => this.classNames.delete(name)),
      contains: name => this.classNames.has(name),
      toggle: (name, force) => {
        const selected = force === undefined ? !this.classNames.has(name) : force;
        if (selected) this.classNames.add(name);
        else this.classNames.delete(name);
        return selected;
      }
    };
  }

  set className(value) {
    this.classNames = new Set(String(value).split(/\s+/).filter(Boolean));
  }

  get className() {
    return [...this.classNames].join(' ');
  }

  set innerHTML(value) {
    this._innerHTML = String(value);
    this.children = [];
    const buttons = this._innerHTML.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g);
    for (const match of buttons) {
      const button = new FakeElement('');
      for (const attr of match[1].matchAll(/([\w-]+)="([^"]*)"/g)) {
        button.setAttribute(attr[1], attr[2]);
      }
      button.className = button.getAttribute('class') || '';
      this.children.push(button);
    }
  }

  get innerHTML() {
    return this._innerHTML;
  }

  setAttribute(name, value) {
    this.attributes[name] = String(value);
  }

  getAttribute(name) {
    return this.attributes[name] ?? null;
  }

  removeAttribute(name) {
    delete this.attributes[name];
  }

  querySelectorAll(selector) {
    const attribute = selector.match(/^\[([^\]]+)\]$/)?.[1];
    return attribute
      ? this.children.filter(child => child.getAttribute(attribute) !== null)
      : [];
  }
}

function createPyqContext() {
  const ids = [
    'pyq-zone',
    'authorityTabsNav',
    'streamSubButtonsContainer',
    'activeAuthorityTitle',
    'activeAuthorityDesc',
    'activeAuthorityCount',
    'papersStackContainer',
    'pyqSectorGuideTitle',
    'pyqSectorGuideOverview'
  ];
  const elements = Object.fromEntries(ids.map(id => [id, new FakeElement(id)]));
  elements['activeAuthorityTitle'].innerText = '';
  elements['activeAuthorityDesc'].innerText = '';
  const document = {
    readyState: 'loading',
    addEventListener() {},
    getElementById(id) {
      return elements[id] || null;
    }
  };
  const window = {
    getComputedStyle() {
      return { display: 'block', visibility: 'visible' };
    }
  };
  const source = `${fs.readFileSync(path.join(root, 'js', 'pyq-hub.js'), 'utf8')}\nglobalThis.__catalog = COMPREHENSIVE_AUTHORITY_CATALOG;`;
  const context = { document, window, console, URL, URLSearchParams, fetch, Promise, setTimeout };
  vm.createContext(context);
  vm.runInContext(source, context);
  return { context, elements, catalog: context.__catalog };
}

function clickDelegated(container, button) {
  container.onclick({ target: { closest: () => button } });
}

test('PYQ catalog buttons stay synchronized with every discovered sector and category', () => {
  const { context, elements, catalog } = createPyqContext();
  const authorityContainer = elements.authorityTabsNav;
  const streamContainer = elements.streamSubButtonsContainer;
  const sectors = Object.keys(catalog);
  context.window.switchAuthority('GATE');
  assert.equal(sectors.length, authorityContainer.children.length);

  let testedCategories = 0;
  for (const sector of sectors) {
    const sectorButton = authorityContainer.children.find(
      button => button.getAttribute('data-authority-key') === sector
    );
    clickDelegated(authorityContainer, sectorButton);
    assert.deepEqual(
      authorityContainer.children.filter(button => button.classList.contains('active'))
        .map(button => button.getAttribute('data-authority-key')),
      [sector]
    );
    assert.equal(
      authorityContainer.children.find(button => button.classList.contains('active'))
        .getAttribute('aria-pressed'),
      'true'
    );
    assert.equal(elements.activeAuthorityTitle.innerText, catalog[sector].title);

    const streams = Object.keys(catalog[sector].subStreams || {});
    assert.equal(streamContainer.children.length, streams.length);
    assert.ok(streams.length, "Only populated authorities should be published");
    if (!streams.length) {
      assert.match(elements.papersStackContainer.innerHTML, /No question papers currently cataloged/);
      continue;
    }

    for (const stream of streams) {
      const streamButton = streamContainer.children.find(
        button => button.getAttribute('data-stream-name') === stream
      );
      clickDelegated(streamContainer, streamButton);
      assert.deepEqual(
        streamContainer.children.filter(button => button.classList.contains('active'))
          .map(button => button.getAttribute('data-stream-name')),
        [stream]
      );
      assert.equal(streamButton.getAttribute('aria-pressed'), 'true');
      clickDelegated(streamContainer, streamButton);
      assert.equal(streamContainer.children.filter(button => button.classList.contains('active')).length, 1);

      const papers = catalog[sector].subStreams[stream];
      assert.ok(papers.length);
      for (const entry of papers) assert.match(entry.source, /^https:\/\//);
      assert.equal((elements.papersStackContainer.innerHTML.match(/<h4\b/g) || []).length, papers.length);
      for (const paper of papers) {
        const title = String(paper.exam || stream)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
        assert.ok(elements.papersStackContainer.innerHTML.includes(title), `${sector} / ${stream} is displaying its catalog papers`);
      }
      assert.match(elements.activeAuthorityCount.innerText, new RegExp(`Category: ${papers.length} official source`));
      testedCategories++;
    }

    const selected = selectedStream(context);
    const otherSector = sectors.find(key => key !== sector);
    context.window.switchAuthority(otherSector);
    context.window.switchAuthority(sector);
    assert.equal(selectedStream(context), selected);
  }

  const catalogCategoryCount = sectors.reduce(
    (count, sector) => count + Object.keys(catalog[sector].subStreams || {}).length,
    0
  );
  assert.equal(testedCategories, catalogCategoryCount);
  assert.ok(testedCategories > 0);
});

function selectedStream(context) {
  return vm.runInContext('currentStreamKey', context);
}
