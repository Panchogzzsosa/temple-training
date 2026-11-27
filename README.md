# Temple

Entrenador personal para Android y web en español de México. Genera un plan de fuerza con cinco niveles y permite registrar cada serie, revisar la próxima semana, consultar el progreso y llevar un registro local de cardio, alimentación, medidas y fotos.

[Descargar Temple para Android 11 o posterior](https://github.com/Panchogzzsosa/temple-training/releases/latest/download/Temple.apk)

## Abrir en desarrollo

```sh
npm run dev
```

Abre `http://127.0.0.1:8040`. En Perfil puedes cargar como ejemplo los datos de 180 cm y 80 kg antes de guardar. En web, el contenido principal se almacena en caché después de la primera visita. El APK incluye el contenido principal. Las fichas con video abren un reproductor integrado de YouTube cuando lo solicitas. Los videos requieren internet.

## Cómo se adapta el plan

- **Hoy** usa la fecha del dispositivo. Al crear el perfil, la primera semana empieza en los días disponibles que quedan. La vista **Ver próxima semana** muestra una propuesta basada en las sesiones registradas y permite revisarla.
- La frecuencia considera días distintos de entrenamiento. La técnica, la recuperación y las molestias ajustan la exigencia. Las semanas con sesiones iniciadas conservan el plan que se usó.
- Con cargas registradas, Temple sugiere un peso en ejercicios con equipo. Para proponer un aumento compara dos días con el mismo peso, el máximo de repeticiones, técnica controlada y recuperación. El salto de carga se configura por ejercicio y la sugerencia se aplica al tocar **Usar**.

## Construir Android

```sh
bash android/build.sh
```

Requiere Android SDK plataforma 35, Build Tools 35, JDK y `zip`. Configura `ANDROID_HOME` o indica `TEMPLE_PLATFORM_JAR` y `TEMPLE_BUILD_TOOLS`. Consulta las variables de firma en [el script de compilación](android/build.sh). Al construir versiones sucesivas, conserva la misma clave para permitir actualizaciones sobre Temple.

Para firmar una compilación propia desde un clon nuevo, crea una clave local una sola vez. El identificador de paquete es el mismo que el del APK publicado, por lo que Android exige la firma original para instalarlo como actualización.

```sh
umask 077
export TEMPLE_SIGNING_DIR="$(git rev-parse --path-format=absolute --git-common-dir)/temple-signing"
mkdir -p "$TEMPLE_SIGNING_DIR"
test ! -e "$TEMPLE_SIGNING_DIR/temple.p12" &&
  test ! -e "$TEMPLE_SIGNING_DIR/password" &&
  openssl rand -hex 24 > "$TEMPLE_SIGNING_DIR/password" &&
  keytool -genkeypair -storetype PKCS12 -alias temple -keyalg RSA -keysize 2048 \
    -validity 10000 -dname "CN=Temple Local" -keystore "$TEMPLE_SIGNING_DIR/temple.p12" \
    -storepass:file "$TEMPLE_SIGNING_DIR/password"
```

## Verificar

```sh
npm test
```

Los registros viven en el dispositivo. En Perfil puedes exportar los datos de entrenamiento y Bienestar en JSON. Las fotos de progreso se conservan aparte en IndexedDB y se gestionan desde Progreso.

- [Metodología de entrenamiento](docs/metodologia.md)
- [Comparativo de producto](docs/benchmark.md)
- [Arquitectura y siguientes etapas](docs/architecture.md)
