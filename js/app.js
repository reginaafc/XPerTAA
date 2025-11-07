/**
 * Inicialización de funciones no dependientes del DOMContentLoaded
 */

// 1. Actualizar año en el footer
document.getElementById("year").textContent = new Date().getFullYear();

// 2. Lógica del cambio de idioma (Internacionalización)
const langEn = document.getElementById("lang-en");
const langEs = document.getElementById("lang-es");

// Función para guardar idioma y recargar
function setLanguage(lang) {
  localStorage.setItem("lang", lang);
  location.reload();
}

if (langEn) {
  langEn.addEventListener("click", () => setLanguage("en"));
}
if (langEs) {
  langEs.addEventListener("click", () => setLanguage("es"));
}

const currentLang = localStorage.getItem("lang") || "en";

// Carga el archivo de localización y aplica las traducciones
fetch(`locales/${currentLang}.json`)
  .then((res) => res.json())
  .then((data) => {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const text = key.split(".").reduce((o, i) => (o ? o[i] : null), data);
      if (text) el.textContent = text;
    });
  })
  .catch((error) => console.error("Error cargando la localización:", error));


/**
 * Funciones dependientes del DOM 
 */
document.addEventListener("DOMContentLoaded", function () {
  
  // ====================================================================
  // 3. MENÚ MÓVIL 
  // ====================================================================
  const menuToggle = document.getElementById("menu-toggle");
  const menuMobile = document.getElementById("menu-mobile");

  if (menuToggle && menuMobile) {

    const toggleMenu = () => {
      menuMobile.classList.toggle("hidden");
      menuMobile.classList.toggle("animate-fadeIn"); 
    };

    menuToggle.addEventListener("click", toggleMenu);


    document.querySelectorAll("#menu-mobile a").forEach((item) => {
      item.addEventListener("click", () => {
        if (!menuMobile.classList.contains("hidden")) {
          toggleMenu(); 
        }
      });
    });
  }
  
  // ====================================================================
  // 4. LÓGICA GENERAL DE CARRUSEL
  // ====================================================================

  /**
   * @param {string[]} imageIds - Array de IDs de las imágenes del carrusel
   * @param {string} prevBtnId - ID del botón anterior
   * @param {string} nextBtnId - ID del botón siguiente
   * @param {number} [intervalTime=0] - Intervalo de tiempo para auto-slide (en ms). 0 para deshabilitar.
   * @param {string} [activeClass='opacity-100'] - Clase para mostrar la imagen activa.
   * @param {string} [inactiveClass='opacity-0'] - Clase para ocultar la imagen inactiva.
   */
  function setupCarousel(imageIds, prevBtnId, nextBtnId, intervalTime = 0, activeClass = 'opacity-100', inactiveClass = 'opacity-0') {
    const images = imageIds.map(id => document.getElementById(id)).filter(el => el);
    const prevButton = document.getElementById(prevBtnId);
    const nextButton = document.getElementById(nextBtnId);

    if (images.length === 0 || !prevButton || !nextButton) {
      return; 
    }

    let currentIndex = 0;
    const totalImages = images.length;
    let autoSlideInterval;
    let isUserControlled = false; 

    function showImage(index) {
      images.forEach((img, i) => {
        img.classList.remove(activeClass, inactiveClass);
        img.classList.add(i === index ? activeClass : inactiveClass);
      });
  
      images.forEach((img, i) => {
        img.style.opacity = i === index ? '1' : '0';
      });
    }

    function stopAutoSlide() {
      if (autoSlideInterval) {
        clearInterval(autoSlideInterval);
      }
    }
    
    function startAutoSlide() {
      if (intervalTime > 0 && !isUserControlled) {
        stopAutoSlide(); 
        autoSlideInterval = setInterval(() => {
          currentIndex = (currentIndex + 1) % totalImages;
          showImage(currentIndex);
        }, intervalTime);
      }
    }

    function goToNextImage() {
      if (intervalTime > 0) {
        if (!isUserControlled) {
          stopAutoSlide();
          isUserControlled = true; 
        }
      }
      currentIndex = (currentIndex + 1) % totalImages;
      showImage(currentIndex);
    }

    function goToPrevImage() {
      if (intervalTime > 0) {
        if (!isUserControlled) {
          stopAutoSlide();
          isUserControlled = true; 
        }
      }
      currentIndex = (currentIndex - 1 + totalImages) % totalImages;
      showImage(currentIndex);
    }

    nextButton.addEventListener('click', goToNextImage);
    prevButton.addEventListener('click', goToPrevImage);

    showImage(currentIndex);
    startAutoSlide();
  }


  setupCarousel(
    ['carousel-img-1', 'carousel-img-2', 'carousel-img-3', 'carousel-img-4'],
    'carousel-prev', 
    'carousel-next', 
    4000
  );

  setupCarousel(
    ['delivery-img-1', 'delivery-img-2'],
    'delivery-carousel-prev', 
    'delivery-carousel-next', 
    4000
  );

  // ====================================================================
  // 5. ENVÍO DEL FORMULARIO AJAX
  // ====================================================================
  const form = document.getElementById("quote-form");
  const submitButton = document.getElementById("submit-button");
  
  if (form && submitButton) { 
      const originalButtonText = submitButton.textContent;
      
      // Función para validar campos requeridos
      function validateForm() {
          let isValid = true;
          const requiredFields = form.querySelectorAll('[required]');

          requiredFields.forEach(field => {
              const errorClass = 'border-red-500'; 
              const normalClass = 'border-gray-300';

              if (field.value.trim() === "") {
                  isValid = false;
                  field.classList.add(errorClass);
                  field.classList.remove(normalClass);
              } else {
                  field.classList.remove(errorClass);
                  field.classList.remove(errorClass);
                  field.classList.add(normalClass);
              }
          });
          return isValid;
      }

      // Función auxiliar para mostrar mensaje de error de validación temporal
      function showValidationError(message) {
          let errorDiv = document.getElementById('validation-error-msg');
          if (!errorDiv) {
              errorDiv = document.createElement('div');
              errorDiv.id = 'validation-error-msg';
              errorDiv.className = 'text-sm font-medium text-center py-2 rounded-lg bg-red-100 text-red-700 mt-4 mb-4';
              submitButton.parentNode.insertBefore(errorDiv, submitButton); 
          }
          errorDiv.textContent = message;
          errorDiv.style.display = 'block';

          // Ocultar mensaje de error después de 5 segundos
          setTimeout(() => {
              if (errorDiv.parentNode) { // Verificar que no haya sido removido
                  errorDiv.remove(); 
              }
          }, 5000); 
      }

      form.addEventListener("submit", function(event) {
          
          event.preventDefault(); 
          
          // 1. VALIDACIÓN
          if (!validateForm()) {
              showValidationError("Por favor, llene todos los campos obligatorios (*).");
              return; 
          }

          const data = new FormData(form);
          const url = form.action; 

          // 2. Bloquear el botón y cambiar texto
          submitButton.disabled = true;
          submitButton.textContent = 'Enviando...';
          
          // 3. Enviar la petición AJAX
          fetch(url, {
              method: 'POST',
              body: data,
              headers: {
                  'Accept': 'application/json' 
              }
          })
          .then(response => {
              // 4. Resetear solo si es exitoso (código HTTP 2xx)
              if (response.ok) {
                  form.reset(); 
                  // Quitar clases de error después del reset
                  form.querySelectorAll('[required]').forEach(field => {
                      field.classList.remove('border-red-500');
                      field.classList.add('border-gray-300');
                  });
              } else {
                  // Manejar errores de servidor (ej: 404, 500)
                  console.error('Error al enviar el formulario. Código de estado:', response.status);
                  // Puedes agregar una notificación de error genérica aquí si lo deseas
              }
              
          })
          .catch(error => {
              // Manejar fallos de red
              console.error('Fallo de red o error de procesamiento:', error);
          })
          .finally(() => {
              // 5. Reactivar y RESTABLECER el texto del botón (SIEMPRE se ejecuta)
              submitButton.disabled = false;
              submitButton.textContent = originalButtonText;
          });
      });
  }
});