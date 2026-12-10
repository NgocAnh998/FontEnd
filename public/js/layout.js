const params = new URLSearchParams(location.search);

const fmt = (n) => n.toLocaleString("vi-VN") + "đ";

const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[c]);

const navItems = [
    ["/", "Trang chủ"],
    ["/products", "Sản phẩm"],
    ["/search.html", "Tìm kiếm"],
    ["/sale.html", "Khuyến mãi"],
    ["/best-sellers.html", "Bán chạy"],
    ["/new-arrivals.html", "Hàng mới"],
    ["/compare.html", "So sánh"]
];

function renderLayout() {
    const path = location.pathname;

    document.getElementById("header").innerHTML = `
<nav class="navbar navbar-expand-md sticky-top shadow-sm">
    <div class="container">
        <a class="navbar-brand d-flex align-items-center gap-2" href="/">
            <i class="bi bi-bag-heart-fill"></i><span>My Shop</span>
        </a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav" aria-label="Mở menu">
            <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="mainNav">
            <ul class="navbar-nav ms-auto align-items-md-center">
                ${navItems.map(([href, label]) => `
                <li class="nav-item">
                    <a class="nav-link px-3 ${href === path ? "active fw-semibold" : ""}" href="${href}">${label}</a>
                </li>`).join("")}
            </ul>
        </div>
    </div>
</nav>`;

    document.getElementById("footer").innerHTML = `
<footer class="footer mt-5 pt-5 pb-3">
    <div class="container">
        <hr class="my-4 border-light opacity-25" />
        <p class="text-center small mb-0">© 2026 My Shop. All rights reserved.</p>
    </div>
</footer>`;
}

function renderHead(title, subtitle, icon, crumbs, count) {
    return `
<nav aria-label="breadcrumb">
    <ol class="breadcrumb">
        ${crumbs.map((c) => c.href
        ? `<li class="breadcrumb-item"><a href="${c.href}" class="text-decoration-none">${esc(c.label)}</a></li>`
        : `<li class="breadcrumb-item active">${esc(c.label)}</li>`).join("")}
    </ol>
</nav>
<div class="d-flex flex-wrap align-items-end justify-content-between gap-2 mb-4">
    <div>
        <h2 class="section-title mb-1"><i class="bi ${icon} me-2"></i>${esc(title)}</h2>
        <p class="section-subtitle mb-0">${esc(subtitle)}</p>
    </div>
    <span class="badge badge-handmade rounded-pill px-3 py-2">${count} sản phẩm</span>
</div>`;
}

function productCard(p) {
    const discount = p.originalPrice ? Math.round((1 - p.price / p.originalPrice) * 100) : 0;

    return `
<div class="col-12 col-sm-6 col-lg-3">
    <div class="card card-product h-100 shadow-sm position-relative">
        ${discount > 0 ? `<span class="badge badge-sale position-absolute top-0 start-0 m-3">-${discount}%</span>` : ""}
        <a href="/products/${esc(p.id)}">
            <img src="${esc(p.image)}" class="card-img-top product-img" alt="${esc(p.name)}" />
        </a>
        <div class="card-body d-flex flex-column">
            <span class="badge badge-handmade align-self-start mb-2">${esc(p.category)}</span>
            <h5 class="card-title product-title">${esc(p.name)}</h5>
            <div class="d-flex justify-content-between small text-muted-custom mb-2">
                <span><i class="bi bi-star-fill text-warning me-1"></i>${p.rating}</span>
                <span>Đã bán ${p.soldCount}</span>
            </div>
            <div class="d-flex align-items-baseline gap-2 mb-2">
                <span class="fs-5 fw-bold text-danger">${fmt(p.price)}</span>
                ${p.originalPrice ? `<del class="small text-muted-custom">${fmt(p.originalPrice)}</del>` : ""}
            </div>
            <span class="small mb-3 ${p.inStock ? "text-success" : "text-danger"}">
                <i class="bi me-1 ${p.inStock ? "bi-check-circle" : "bi-x-circle"}"></i>${p.inStock ? "Còn hàng" : "Hết hàng"}
            </span>
            <a href="/products/${esc(p.id)}" class="btn btn-outline-primary mt-auto">Xem chi tiết</a>
        </div>
    </div>
</div>`;
}

function productGrid(list, emptyTitle = "Không tìm thấy sản phẩm", emptyText = "Hãy thử từ khóa hoặc danh mục khác.") {
    if (list.length === 0) {
        return `
<div class="text-center py-5">
    <i class="bi bi-search empty-state-icon"></i>
    <h5 class="mt-3">${emptyTitle}</h5>
    <p class="text-muted-custom">${emptyText}</p>
    <a href="/products" class="btn btn-primary mt-2">Xem tất cả sản phẩm</a>
</div>`;
    }

    return `<div class="row g-4">${list.map(productCard).join("")}</div>`;
}