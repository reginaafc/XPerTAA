// js/app.js
document.getElementById("year").textContent = new Date().getFullYear();

const langEn = document.getElementById("lang-en");
const langEs = document.getElementById("lang-es");

// Guardar idioma en localStorage
langEn.addEventListener("click", () => {
  localStorage.setItem("lang", "en");
  location.reload();
});
langEs.addEventListener("click", () => {
  localStorage.setItem("lang", "es");
  location.reload();
});

const currentLang = localStorage.getItem("lang") || "en";

fetch(`locales/${currentLang}.json`)
  .then((res) => res.json())
  .then((data) => {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const text = key.split(".").reduce((o, i) => o[i], data);
      if (text) el.textContent = text;
    });
  });

  // ===== MOBILE MENU =====
const menuToggle = document.getElementById("menu-toggle");
const menuMobile = document.getElementById("menu-mobile");

if (menuToggle && menuMobile) {
  menuToggle.addEventListener("click", () => {
    menuMobile.classList.toggle("hidden");
    menuMobile.classList.toggle("animate-fadeIn");
  });
}

// Carrousel Dinámico
document.addEventListener("DOMContentLoaded", function () {
  const images = [
    document.getElementById('carousel-img-1'),
    document.getElementById('carousel-img-2'),
    document.getElementById('carousel-img-3'),
    document.getElementById('carousel-img-4')
  ];
  const prevButton = document.getElementById('carousel-prev');
  const nextButton = document.getElementById('carousel-next');

  let currentIndex = 0;
  const totalImages = images.length;
  const intervalTime = 4000; // Cambia de imagen cada 5 segundos
  let autoSlideInterval; // Para almacenar la referencia al intervalo
  let isUserControlled = false; // Nuevo flag para el control del usuario

  function showImage(index) {
    // Oculta todas las imágenes
    images.forEach(img => {
      img.classList.remove('opacity-100');
      img.classList.add('opacity-0');
    });

    // Muestra la imagen actual
    images[index].classList.remove('opacity-0');
    images[index].classList.add('opacity-100');
  }

  function stopAutoSlide() {
    clearInterval(autoSlideInterval);
  }
  
  // Función para iniciar el auto-slide (solo si aún no ha sido controlado por el usuario)
  function startAutoSlide() {
      if (!isUserControlled) {
          autoSlideInterval = setInterval(() => {
              currentIndex = (currentIndex + 1) % totalImages;
              showImage(currentIndex);
          }, intervalTime);
      }
  }


  function goToNextImage() {
    // 1. Detener el auto-slide (si no se ha detenido ya)
    if (!isUserControlled) {
      stopAutoSlide();
      isUserControlled = true; // Marca que el usuario ha tomado el control
    }

    // 2. Cambiar la imagen
    currentIndex = (currentIndex + 1) % totalImages;
    showImage(currentIndex);
    
    // 3. Importante: NO se llama a startAutoSlide() de nuevo.
  }

  function goToPrevImage() {
    // 1. Detener el auto-slide (si no se ha detenido ya)
    if (!isUserControlled) {
      stopAutoSlide();
      isUserControlled = true; // Marca que el usuario ha tomado el control
    }

    // 2. Cambiar la imagen
    currentIndex = (currentIndex - 1 + totalImages) % totalImages;
    showImage(currentIndex);
    
    // 3. Importante: NO se llama a startAutoSlide() de nuevo.
  }

  // Event Listeners para los botones
  nextButton.addEventListener('click', goToNextImage);
  prevButton.addEventListener('click', goToPrevImage);

  // Inicia el carrusel automático al cargar la página
  showImage(currentIndex); // Muestra la primera imagen
  startAutoSlide(); // Inicia el auto-slide
});

// Carrousel 2
document.addEventListener("DOMContentLoaded", function () {
  const images = [
    document.getElementById('delivery-img-1'),
    document.getElementById('delivery-img-2')
  ];
  const prevButton = document.getElementById('delivery-carousel-prev');
  const nextButton = document.getElementById('delivery-carousel-next');

  let currentIndex = 0;
  const totalImages = images.length;
  const intervalTime = 4000; // Cambia de imagen cada 5 segundos
  let autoSlideInterval;
  let isUserControlled = false; 

  function showImage(index) {
    // Oculta todas las imágenes
    images.forEach(img => {
      img.classList.remove('opacity-100');
      img.classList.add('opacity-0');
    });

    // Muestra la imagen actual
    images[index].classList.remove('opacity-0');
    images[index].classList.add('opacity-100');
  }

  function stopAutoSlide() {
    clearInterval(autoSlideInterval);
  }
  
  function startAutoSlide() {
      if (!isUserControlled) {
          autoSlideInterval = setInterval(() => {
              currentIndex = (currentIndex + 1) % totalImages;
              showImage(currentIndex);
          }, intervalTime);
      }
  }


  function goToNextImage() {
    // Detener y marcar como controlado por el usuario (si es la primera interacción)
    if (!isUserControlled) {
      stopAutoSlide();
      isUserControlled = true; 
    }

    currentIndex = (currentIndex + 1) % totalImages;
    showImage(currentIndex);
  }

  function goToPrevImage() {
    // Detener y marcar como controlado por el usuario (si es la primera interacción)
    if (!isUserControlled) {
      stopAutoSlide();
      isUserControlled = true; 
    }

    currentIndex = (currentIndex - 1 + totalImages) % totalImages;
    showImage(currentIndex);
  }

  // Event Listeners para los botones
  nextButton.addEventListener('click', goToNextImage);
  prevButton.addEventListener('click', goToPrevImage);

  // Inicia el carrusel automático al cargar la página
  showImage(currentIndex);
  startAutoSlide();
});

// Form
