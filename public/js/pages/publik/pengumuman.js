/* Daftar dan detail pengumuman serta berita publik */
"use strict";

{
  Actions["open-post"] = async (el) => {
    Modal.open(Modal.head(postType(el.dataset.type).toUpperCase(), "Memuat…") + '<div class="facility-form">' + loadingBlock() + "</div>", "facility-modal rt-wide");
    try {
      const p = (await Api.get("/publik/" + el.dataset.type + "/" + encodeURIComponent(el.dataset.slug))).data;
      Modal.open(
        Modal.head(postType(el.dataset.type).toUpperCase() + " • " + fmtTglPanjang(p.published_at), p.title) +
        '<div class="facility-form post-body">' + (p.cover_url ? '<img class="post-cover large" src="' + esc(p.cover_url) + '" alt="" />' : "") + paragraphs(p.body) +
        (p.author ? '<p class="post-by">Ditulis oleh ' + esc(p.author.name) + "</p>" : "") + "</div>" +
        '<div class="modal-actions"><button class="btn btn-white" data-action="modal-close">Tutup</button></div>', "facility-modal rt-wide");
    } catch (e) { Modal.close(); toastError(e, "Tidak dapat membuka"); }
  };

  const postState = { tab: "semua", q: "", page: 1 };
  async function fetchPosts() {
    const base = { q: postState.q };
    if (postState.tab === "semua") {
      const [b, p] = await Promise.all([
        Api.get("/publik/berita", { ...base, per_page: 6 }),
        Api.get("/publik/pengumuman", { ...base, per_page: 6 }),
      ]);
      const items = [...b.data.map((x) => ({ ...x, _type: "berita" })), ...p.data.map((x) => ({ ...x, _type: "pengumuman" }))]
        .sort((x, y) => new Date(y.published_at) - new Date(x.published_at));
      return { items, meta: null };
    }
    const res = await Api.get("/publik/" + postState.tab, { ...base, per_page: 9, page: postState.page });
    return { items: res.data.map((x) => ({ ...x, _type: postState.tab })), meta: res.meta };
  }
  function postsHTML(r) {
    if (!r.items.length) return emptyLarge("megaphone", "Belum ada berita atau pengumuman.", postState.q ? "Tidak ada hasil untuk pencarian Anda." : "Konten resmi akan tampil setelah pengurus memublikasikan berita atau pengumuman yang telah disetujui mitra.");
    return '<div class="news-list-grid">' + r.items.map(postCard).join("") + "</div>" + (r.meta ? pagination(r.meta, "post-page") : "");
  }
  Pages.pengumuman = {
    title: "Pengumuman & Berita",
    load: fetchPosts,
    view(r) {
      return (
        '<div class="public-inner"><div class="public-content-page">' +
        contentHeader("PUSAT INFORMASI", "Pengumuman & Berita", "Ikuti informasi resmi, kabar lingkungan, dan pembaruan layanan " + RT.name + ".") +
        '<div class="news-toolbar">' + tabsHTML([{ key: "semua", label: "Semua" }, { key: "berita", label: "Berita" }, { key: "pengumuman", label: "Pengumuman" }], postState.tab, "post-tab") +
        '<label class="search-box">' + icon("search", 17) + '<input data-input="post-search" placeholder="Cari berita..." value="' + esc(postState.q) + '" aria-label="Cari" /></label></div>' +
        '<div id="post-results">' + postsHTML(r) + "</div></div></div>"
      );
    },
  };
  async function refreshPosts() {
    App.region("post-results", loadingBlock());
    try { App.data = await fetchPosts(); App.region("post-results", postsHTML(App.data)); }
    catch (e) { App.region("post-results", errorBlock(e.message)); }
  }
  Actions["post-tab"] = (el) => {
    postState.tab = el.dataset.tab; postState.page = 1;
    document.querySelectorAll(".rt-tabs button").forEach((b) => b.classList.toggle("active", b.dataset.tab === postState.tab));
    refreshPosts();
  };
  Actions["post-search"] = debounce((el) => { postState.q = el.value.trim(); postState.page = 1; refreshPosts(); });
  Actions["post-page"] = (el) => { postState.page = +el.dataset.page; refreshPosts(); };
}
