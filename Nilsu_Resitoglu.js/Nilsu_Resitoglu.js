(() => {
  "use strict";

  const config = {
    API_URL:
      "https://gist.githubusercontent.com/sevindi/8bcbde9f02c1d4abe112809c974e1f49/raw/9bf93b58df623a9b16f1db721cd0a7a539296cf0/products.json",
    TARGET_SELECTOR: 'cx-page-slot[position="Section2A"]',
  };

  const state = {
    products: [],
    favorites: (JSON.parse(localStorage.getItem("userFavorites")) || []).map(
      String
    ),
  };

  const init = () => {
    const currentPath = window.location.pathname;
    if (currentPath !== "/" && currentPath !== "") {
      console.log("wrong page");
      return;
    }
    loadProducts();
  };

  const loadProducts = async () => {
    const storedProducts = localStorage.getItem("carouselProducts");
    if (storedProducts && storedProducts !== "undefined") {
      console.log("Ürünler Local Storage'dan yüklendi.");
      state.products = JSON.parse(storedProducts);
    } else {
      console.log("Ürünler API'den çekiliyor...");
      try {
        const response = await fetch(config.API_URL);
        if (!response.ok) throw new Error(`API Not Found: ${response.status}`);
        const data = await response.json();
        state.products = Array.isArray(data) ? data : [];
        localStorage.setItem(
          "carouselProducts",
          JSON.stringify(state.products)
        );
      } catch (error) {
        console.error("Ürünler çekilirken bir hata oluştu:", error);
        return;
      }
    }
    renderUI();
  };

  const renderUI = () => {
    if (state.products.length === 0) return;
    buildCSS();
    buildHTML();
    setEvents();
  };

  const buildHTML = () => {
    const targetElement = document.querySelector(config.TARGET_SELECTOR);
    if (!targetElement) {
      console.error(
        "Hedef element bulunamadı. Sayfa yapısı değişmiş olabilir."
      );
      return;
    }

    document.getElementById("ins-product-carousel-container")?.remove();

    const carouselContainer = document.createElement("div");
    carouselContainer.id = "ins-product-carousel-container";

    const productCardsHTML = state.products.map(createProductCardHTML).join("");

    carouselContainer.innerHTML = `
          <h2 class="ins-carousel-title">Beğenebileceğinizi düşündüklerimiz</h2>
          <div class="ins-carousel-wrapper">
              <button class="ins-carousel-arrow prev" aria-label="Önceki ürünler">←</button>
              <div class="ins-carousel-slider-container">
                  <div class="ins-carousel-slider">${productCardsHTML}</div>
              </div>
              <button class="ins-carousel-arrow next" aria-label="Sonraki ürünler">→</button>
          </div>
        `;

    targetElement.before(carouselContainer);
  };

  const createProductCardHTML = (product) => {
    const isFavorite = state.favorites.includes(String(product.id));

    const hasDiscount =
      product.original_price && product.original_price !== product.price;
    const discount = hasDiscount
      ? Math.round(
          ((product.original_price - product.price) / product.original_price) *
            100
        )
      : 0;
    const priceClass = hasDiscount
      ? "ins-current-price discounted"
      : "ins-current-price";

    return `
          <div class="ins-product-card">
              <a href="${product.url}" target="_blank" class="ins-product-link">
                  <div class="ins-product-image-container">
                      <img src="${product.img}" alt="${
      product.name
    }" class="ins-product-image">
                  </div>
                  <div class="ins-product-info">
                      <h3 class="ins-product-name">${product.name}</h3>
                      <div class="ins-product-price-container">
                          <div class="ins-price-wrapper">
                              ${
                                hasDiscount
                                  ? `
                                <span class="ins-original-price">${formatPrice(
                                  product.original_price
                                )} TL</span>
                                <span class="ins-price-discount-badge">%${discount}</span>
                              `
                                  : ""
                              }
                          </div>
                          <span class="${priceClass}">${formatPrice(
      product.price
    )} TL</span>
                      </div>
                  </div>
              </a>
              <button class="ins-favorite-button ${
                isFavorite ? "favorited" : ""
              }" data-product-id="${product.id}" aria-label="Favoriye ekle">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12.39 20.87a.696.696 0 0 1-.78 0C9.764 19.637 2 14.27 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 5.77-7.764 11.137-9.61 12.37z" stroke-width="1.5"/>
                  </svg>
              </button>
              <button class="ins-add-to-cart-button" aria-label="Sepete ekle">+</button>
          </div>
        `;
  };

  const buildCSS = () => {
    if (document.getElementById("ins-carousel-styles")) return;

    const styleSheet = document.createElement("style");
    styleSheet.id = "ins-carousel-styles";
    styleSheet.innerHTML = `
          #ins-product-carousel-container { width: 100%; max-width: 1200px; margin: 40px auto; padding: 0 15px; box-sizing: border-box; font-family: Quicksand-Medium, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; }
          .ins-carousel-title { font-size: 24px; font-weight: 700; margin-bottom: 8px; text-align: left; color: #000;}
          .ins-carousel-wrapper { position: relative; }
          .ins-carousel-slider-container { overflow: hidden; }
          .ins-carousel-slider { display: flex; scroll-behavior: smooth; padding: 20px 0; gap: 16px; transition: transform 0.4s ease-in-out; }
          .ins-product-card { flex: 0 0 calc(25% - 12px); border-radius: 8px; overflow: hidden; transition: border-color 0.2s ease; position: relative; display: flex; flex-direction: column; background: #fff; border: 1px solid #E1E6EA; }
          .ins-product-card:hover { border-color: #C1CCD4; }
          .ins-product-link { text-decoration: none; color: inherit; display: flex; flex-direction: column; flex-grow: 1; }
          .ins-product-image-container { position: relative; overflow: hidden; height: 203px; }
          .ins-product-image { width: 100%; height: 100%; object-fit: contain; background-color: #fff; padding: 10px; box-sizing: border-box; }
          .ins-product-info { padding: 16px; flex-grow: 1; display: flex; flex-direction: column; text-align: left; }
          .ins-product-name { font-size: 12px; font-weight: 500; height: 36px; line-height: 1.5; overflow: hidden; margin: 0 0 10px; color: #2B2F33; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
          .ins-product-price-container { margin-top: auto; display: flex; flex-direction: column; align-items: flex-start; gap: 1px; }
          .ins-price-wrapper { display: flex; align-items: center; gap: 1px; }
          .ins-original-price { font-size: 12px; color: #A2B1BC; }
          .ins-price-discount-badge { background-color: #00A365; color: #fff; padding: 0px 4px; border-radius: 16px; font-size: 11px; font-weight: 700; }
          .ins-current-price { font-size: 20px; font-weight: 700;  color: #000; }
          .ins-current-price.discounted { color: #00A365; }
          .ins-favorite-button { position: absolute; top: 8px; right: 8px; background: transparent; border: none; width: 32px; height: 32px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: transform 0.2s; padding:0; z-index: 2; }
          .ins-favorite-button svg { width: 15px; height: 15px; }
          .ins-favorite-button svg path { stroke: #b0b0b0; stroke-width: 2; transition: all 0.2s ease; fill: none; }
          .ins-favorite-button:hover svg path { stroke: #FF8A00; }
          .ins-favorite-button.favorited svg path { fill: #FF8A00; stroke: #FF8A00; }
          .ins-add-to-cart-button { position: absolute; bottom: 6px; right: 6px; background-color: #fff; border: 1px solid #e0e0e0; border-radius: 50%; width: 40px; height: 40px; font-size: 24px; font-weight: 400; color: #0091D5; cursor: pointer; transition: all 0.2s; display: flex; align-items: center; justify-content: center; padding-bottom: 4px;}
          .ins-add-to-cart-button:hover { background-color: #0091D5; color: #fff; border-color: #0091D5; }
          .ins-carousel-arrow { position: absolute; top: 50%; transform: translateY(-50%); background-color: #fff; border-radius: 50%; width: 48px; height: 48px; font-size: 20px; font-weight: normal; color: #000; cursor: pointer; z-index: 10; display: flex; align-items: center; justify-content: center; box-shadow: 6 6px 6px rgba(0,0,0,0.1); }
          .ins-carousel-arrow:hover { background-color: #f9f9f9; }
          .ins-carousel-arrow.prev { left: -65px; }
          .ins-carousel-arrow.next { right: -65px; }
          @media(max-width: 1100px) { .ins-product-card { flex-basis: calc(33.333% - 11px); } }
          @media(max-width: 992px) { .ins-carousel-slider-container { overflow-x: auto; } }
          @media(max-width: 768px) { .ins-product-card { flex-basis: calc(50% - 8px); } @media(max-width: 480px) { .ins-carousel-title { font-size: 20px; } }
    `;
    document.head.appendChild(styleSheet);
  };

  const setEvents = () => {
    const carousel = document.getElementById("ins-product-carousel-container");
    if (!carousel) return;

    carousel.addEventListener("click", (event) => {
      const favoriteButton = event.target.closest(".ins-favorite-button");
      if (favoriteButton) {
        toggleFavorite(favoriteButton);
        return;
      }

      const cartButton = event.target.closest(".ins-add-to-cart-button");
      if (cartButton) {
        console.log("Sepete eklendi!");
        return;
      }

      const arrowButton = event.target.closest(".ins-carousel-arrow");
      if (arrowButton) {
        handleArrowClick(arrowButton);
      }
    });
  };

  const toggleFavorite = (button) => {
    const productId = button.dataset.productId;
    const isFavorited = state.favorites.includes(productId);

    if (isFavorited) {
      state.favorites = state.favorites.filter((id) => id !== productId);
    } else {
      state.favorites.push(productId);
    }
    button.classList.toggle("favorited");
    localStorage.setItem("userFavorites", JSON.stringify(state.favorites));
  };

  const handleArrowClick = (arrow) => {
    const slider = arrow
      .closest(".ins-carousel-wrapper")
      .querySelector(".ins-carousel-slider");
    const scrollAmount =
      slider.querySelector(".ins-product-card").offsetWidth + 16;

    let currentScroll = slider.style.transform
      ? parseInt(slider.style.transform.split("(")[1])
      : 0;
    let newScroll;

    if (arrow.classList.contains("next")) {
      newScroll = currentScroll - scrollAmount;
    } else {
      newScroll = currentScroll + scrollAmount;
    }

    const maxScroll = -(slider.scrollWidth - slider.parentElement.clientWidth);
    if (newScroll > 0) newScroll = 0;
    if (newScroll < maxScroll) newScroll = maxScroll;

    slider.style.transform = `translateX(${newScroll}px)`;
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("tr-TR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price);
  };

  const waitForElement = (selector, callback) => {
    const interval = setInterval(() => {
      if (document.querySelector(selector)) {
        clearInterval(interval);
        setTimeout(callback, 500);
      }
    }, 100);
    setTimeout(() => clearInterval(interval), 10000);
  };

  waitForElement(config.TARGET_SELECTOR, init);
})();
