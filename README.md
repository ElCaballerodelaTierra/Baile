# 💃 Videoteca de baile - Catálogo y Práctica de Coreografías

Una aplicación web móvil, moderna y elegante diseñada para catalogar y practicar secuencias de baile de **Bachata**, **Cumbia**, **Salsa Cubana** y **Salsa Lineal**.

Construida con HTML5, Tailwind CSS y JavaScript Vanilla, lista para desplegarse gratis en **GitHub Pages** sin costo de almacenamiento ni límites pesados.

---

## ✨ Características pensadas para bailarines

- **📱 Enfoque Mobile-First:** Diseñada para usarse cómodamente con una mano desde el teléfono móvil mientras practicas en casa o en la sala.
- **🪞 Modo Espejo (Flip Horizontal):** Voltea el video con un solo toque. Si tu profesor grabó la coreografía de frente a la cámara, el modo espejo te permite seguir los pasos como si estuvieras en un salón con espejo.
- **🔄 Adaptador Vertical (9:16) y Horizontal (16:9):** Ideal tanto para videos grabados en vertical con el celular como para tomas panorámicas.
- **🏷️ Filtros por Ritmo:** Pestañas directas con códigos de color para Bachata, Cumbia, Salsa Cubana y Salsa Lineal.
- **📅 Orden Cronológico:** Ordena por fecha reciente o más antigua.
- **🔍 Buscador de Pasos:** Encuentra cualquier combinación buscando nombres de figuras (ej. *Enchufla*, *Sombrero*, *Onda*, *Giro*), notas o nombres de instructores.
- **💡 Notas Técnicas y Tips:** Anota los detalles clave de cada clase (ej. *"Cuidar el tiempo 5"*, *"Mantener la tensión en los dedos"*).
- **✅ Estado de Dominio:** Marca qué coreografías ya dominas y cuáles tienes pendientes por repasar.

---

## 📹 Cómo alojar tus videos (Google Drive, OneDrive o YouTube)

Para no saturar el almacenamiento de GitHub, tus videos se alojan externamente y la aplicación los incrusta automáticamente:

### 1. Google Drive
1. Sube tu video a una carpeta de tu Google Drive.
2. Haz clic derecho en el video > **Compartir** > Cambia el acceso general a **"Cualquier persona con el enlace puede ver"**.
3. Copia el enlace y pégalo directamente en la aplicación. La web lo adaptará automáticamente para su reproducción.

### 2. YouTube (Recomendado para práctica)
1. Sube el video desde la app de YouTube en tu teléfono y selecciona visibilidad: **"No listado"** (u *Oculto*).
2. De esta forma el video es totalmente privado (solo tú lo ves) y tienes **control de velocidad nativo** (0.5x, 0.75x) para aprender pasos a cámara lenta.
3. Copia el enlace de YouTube y pégalo en la aplicación.

### 3. OneDrive
1. Sube el video a OneDrive y genera el enlace para compartir con permisos de lectura.
2. Pega el enlace en el formulario de la aplicación.

---

## 🚀 Cómo publicar en GitHub Pages

1. Sube este repositorio a tu cuenta de GitHub.
2. Ve a la pestaña **Settings** (Configuración) de tu repositorio en GitHub.
3. En el menú lateral izquierdo, haz clic en **Pages**.
4. En **Build and deployment > Source**, selecciona **Deploy from a branch**.
5. Selecciona la rama **`main`** y la carpeta **`/(root)`**, y haz clic en **Save**.
6. ¡Listo! En 1-2 minutos GitHub te dará una URL pública con HTTPS (ej. `https://tu-usuario.github.io/Baile/`).

---

## 📝 Cómo registrar una nueva clase

1. Abre tu página y toca el botón **"Nueva Clase"** en la esquina superior derecha.
2. Ingresa la fecha, ritmo, título, enlace del video, figuras y notas.
3. Toca **"Guardar en mi catálogo"**: la clase estará disponible de inmediato en tu navegador.
4. Para que tus nuevas clases se sincronicen en todos tus dispositivos y queden fijas en GitHub:
   - Haz clic en **"Ver / Copiar código JSON"** al final del formulario.
   - Pega ese contenido en el archivo `data/videos.json` de tu repositorio en GitHub.
