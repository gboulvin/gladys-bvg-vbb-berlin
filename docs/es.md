# BVG / VBB Berlin

Próximas salidas BVG / VBB en Berlín (bus, tranvía, U-Bahn, S-Bahn) en Gladys.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **BVG / VBB Berlín** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor.

## Configuración

Abra la pestaña **Configuración**:

- **Id de la parada**: el id VBB de su parada (por defecto `900100003`, Alexanderplatz). La acción **Buscar una parada** lo encuentra por nombre.
- **Tiempo a pie**: se ignoran las salidas más próximas.
- **Líneas** y **Modos de transporte**: limitan las salidas mostradas.
- **Umbral de retraso**: retraso a partir del cual se activa el disparador _Salida retrasada_.
- **Intervalo de actualización**: mínimo 60 s.

La acción **Probar la API de VBB** comprueba la conexión. Los datos vienen de la API pública gratuita transport.rest (nube, sin cuenta ni clave); el servicio solo cubre Berlín-Brandeburgo (VBB).

## Uso

La integración crea un dispositivo **BVG / VBB** por parada con cuatro sensores: minutos hasta la próxima salida, su retraso, su línea y su dirección.

## Escenas y paneles

- **Disparadores**: _Salida retrasada_ y _Salida cancelada_, filtrables por parada y línea; variables: línea, dirección, retraso, minutos.
- **Acción**: _Leer la próxima salida_ (opcionalmente de una línea) devuelve encontrada, minutos, línea, dirección y retraso a las siguientes acciones de la escena.
- **Widget**: _Próximas salidas_ lista las próximas salidas con sus retrasos y un botón para actualizar.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-bvg-vbb-berlin/issues).
