# Pizza Deprizza Dashboard

Dashboard de resultados digitales de Pizza Deprizza.

## Estado

Repositorio inicializado. La implementación está pendiente de importar el ZIP original de Mega Alimentos seleccionado como base. Aún no contiene una aplicación ejecutable.

## Alcance acordado

- Una sola marca: Pizza Deprizza.
- Lectura de las pestañas Facebook, Instagram, TikTok, Proyección, Campañas, Top Post, Sentiment, sentiment_capturas y Competencia del Google Sheet de Pizza Deprizza.
- Sin sección de Google Ads.
- Hallazgos editables desde el dashboard, agrupados en popovers con iconos de foquito, formato de texto e imágenes opcionales.
- Aprendizajes y recomendaciones editables y siempre visibles en su sección.
- Acceso por contraseña con roles de cliente (lectura) y asesor (edición), validados en servidor.
- Guardado compartido de contenido para que el cliente pueda consultar los cambios desde otro dispositivo.
- Conservación de las funciones y reglas del ZIP original salvo las adecuaciones solicitadas.

## Configuración y secretos

Las contraseñas y credenciales se configurarán mediante variables de entorno del servidor. No deben incluirse en archivos versionados ni en variables públicas del frontend.
