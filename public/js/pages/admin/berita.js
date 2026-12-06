/* Kelola berita */
"use strict";

crudPage(postCfg({
  id: "berita", title: "Kelola Berita",
  subtitle: "Tulis, ubah, dan publikasikan berita kegiatan lingkungan.",
  endpoint: "/admin/berita", noun: "Berita", addLabel: "Tambah berita",
}));
