# Jugueteria Pizzico - Sitio Web Oficial

Sitio web oficial de Jugueteria Pizzico, una jugueteria con tres sucursales en Santa Fe, Argentina. Desarrollado como proyecto freelance con foco en experiencia de usuario, rendimiento y presencia digital.

## Descripcion

La plataforma permite a los clientes explorar el catalogo de productos, agregar items al carrito de compras y contactar a la tienda para concretar la compra. El sitio esta optimizado para funcionar en dispositivos moviles y de escritorio, e incluye un sistema de imagenes autocurativo para garantizar la disponibilidad del contenido visual en cualquier entorno de hosting.

## Tecnologias utilizadas

- HTML5 semantico
- CSS3 con variables personalizadas y diseno responsivo
- JavaScript vanilla (sin frameworks)
- Google Fonts (Fredoka One, Nunito)
- Optimizado para GitHub Pages

## Funcionalidades

- Catalogo de productos organizado por categorias
- Carrito de compras con persistencia en localStorage
- Sistema de fallback automatico para imagenes rotas
- Diseno adaptable a dispositivos moviles y escritorio
- SEO basico con meta tags y Open Graph
- Informacion de tres sucursales con datos de contacto y horarios

## Estructura del proyecto

```
pizzico-jugueteria/
├── index.html          # Pagina principal
├── css/
│   └── styles.css      # Estilos globales
├── js/
│   ├── app.js          # Logica principal y catalogo
│   ├── cart.js         # Logica del carrito de compras
│   └── data.js         # Datos de productos
└── img/                # Imagenes y assets
```

## Instalacion y uso local

No requiere instalacion. Clonar el repositorio y abrir `index.html` en cualquier navegador moderno.

```bash
git clone https://github.com/tu-usuario/pizzico-jugueteria.git
cd pizzico-jugueteria
```

Luego abrir el archivo `index.html` directamente en el navegador.

## Demo en vivo

El sitio esta desplegado en GitHub Pages:

[Ver sitio en vivo](https://tu-usuario.github.io/pizzico-jugueteria)

## Autor

Desarrollado por Agustin.
