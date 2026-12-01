(() => {
  'use strict';

  const repository = 'https://github.com/storinoz/koalaclock-releases';
  const apiUrl = 'https://api.github.com/repos/storinoz/koalaclock-releases/releases/latest';
  const latestUrl = repository + '/releases/latest';
  const version = document.getElementById('active-version');
  const status = document.getElementById('download-status');
  const button = document.getElementById('android-download');
  const label = document.getElementById('download-label');
  const info = document.getElementById('android-info');
  const notes = document.getElementById('release-notes');
  const retry = document.getElementById('retry');
  let loading = false;

  function fallback() {
    button.href = latestUrl;
    label.textContent = 'Abrir último release';
    info.textContent = 'Android 8 ou superior · APK';
    notes.href = latestUrl;
  }

  function canonicalDownloadUrl(url) {
    const prefix = repository + '/';
    if (typeof url !== 'string' || url.slice(0, prefix.length).toLowerCase() !== prefix) return '';
    return prefix + url.slice(prefix.length);
  }

  async function load() {
    if (loading) return;
    loading = true;
    retry.hidden = true;
    version.textContent = 'Consultando versão…';
    status.textContent = 'Consultando o último release oficial…';
    fallback();

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch(apiUrl, {
        headers: { Accept: 'application/vnd.github+json' },
        cache: 'no-store',
        signal: controller.signal
      });
      if (!response.ok) throw new Error('Release indisponível.');
      const text = await response.text();
      if (text.length > 262144) throw new Error('Resposta inválida.');
      const release = JSON.parse(text);

      if (release.draft !== false || release.prerelease !== false
        || typeof release.tag_name !== 'string'
        || !/^v\d+\.\d+\.\d+$/.test(release.tag_name)
        || !Array.isArray(release.assets)) throw new Error('Release inválido.');

      const name = release.tag_name.slice(1);
      const assets = release.assets.filter(asset => asset.name === 'KoalaClock-' + name + '.apk');
      if (assets.length !== 1) throw new Error('APK indisponível.');
      const apk = assets[0];
      const expectedUrl = repository + '/releases/download/' + release.tag_name + '/KoalaClock-' + name + '.apk';
      if (canonicalDownloadUrl(apk.browser_download_url) !== expectedUrl
        || !Number.isSafeInteger(apk.size) || apk.size <= 0) throw new Error('APK inválido.');

      const size = (apk.size / (1024 * 1024)).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
      version.textContent = 'Versão ' + name;
      button.href = expectedUrl;
      label.textContent = 'Baixar para Android';
      info.textContent = 'Android 8 ou superior · APK · ' + size + ' MB';
      notes.href = repository + '/releases/tag/' + release.tag_name;
      status.textContent = 'Download oficial pelo GitHub. Instale sobre o aplicativo existente para atualizar.';
    } catch {
      fallback();
      version.textContent = 'Versão disponível nos releases';
      status.textContent = 'Não foi possível consultar a versão. Use o botão para abrir o último release ou tente novamente.';
      retry.hidden = false;
    } finally {
      clearTimeout(timeout);
      loading = false;
    }
  }

  retry.addEventListener('click', load);
  load();
})();
