# Duolingo

Sigue tu racha de Duolingo, el objetivo diario y la XP en Gladys.

## Instalación

En Gladys, abre **Integraciones**, luego la tienda de integraciones externas, busca **Duolingo** y haz clic en **Instalar**.

## Configuración

Abre la pestaña **Configuración** e indica tu **usuario de Duolingo**. Solo se lee el perfil público (sin contraseña ni token): el perfil debe ser público. Opcionalmente ajusta la **zona horaria** (define el inicio del día para el objetivo diario) y el **intervalo de actualización** (mínimo 5 minutos). El botón **Probar la conexión** lo comprueba. La integración es solo en la nube: Duolingo no tiene API local.

## Dispositivos

La integración crea un dispositivo, _Duolingo (usuario)_, con tres sensores: **Racha** (días), **Objetivo diario cumplido** (1 cuando la racha se amplió hoy) y **XP total**.

## Escenas y paneles

**Disparadores**: _Objetivo diario cumplido_ (variables `streak`, `total_xp`) y _Racha perdida_ (variable `previous_streak`). **Acción**: _Actualizar Duolingo_ lee el perfil ahora y devuelve `streak`, `goal_reached` y `total_xp`. **Widget**: _Progreso de Duolingo_ muestra la racha, la XP, el objetivo diario, el curso y un botón de actualización.

## Ayuda

¿Una pregunta o un problema? Pregunta en el [foro de la comunidad de Gladys](https://community.gladysassistant.com) o abre un issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-duolingo/issues).
