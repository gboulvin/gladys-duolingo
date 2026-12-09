// -----------------------------------------------------------------------------
// Dashboard widgets: the content is pulled by Gladys (onWidgetGet) and the taps
// on its buttons are relayed (onWidgetAction). See index.js for the wiring.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { FEATURE, profile } from './devices/profile.js';
import { fetchProfile } from './duolingo.js';

const logger = createLogger({ name: 'widgets' });

export const PROGRESS_WIDGET = 'duolingo_progress';
const ACTIONS = { REFRESH: 'refresh' };

const t = (en, fr, de, es) => ({ en, fr, de, es });

export const WIDGETS = {
  [PROGRESS_WIDGET]: {
    async get(gladys, { config, fetchImpl }) {
      logger.debug(`onWidgetGet <- ${PROGRESS_WIDGET}`);
      if (!config.username) {
        return {
          ttl_seconds: 300,
          components: [
            {
              type: 'text',
              text: t(
                'Set your Duolingo username in the integration configuration.',
                "Renseignez votre nom d'utilisateur Duolingo dans la configuration.",
                'Trage deinen Duolingo-Benutzernamen in der Konfiguration ein.',
                'Indica tu usuario de Duolingo en la configuración.',
              ),
            },
          ],
        };
      }
      const ids = gladys.externalIds(profile.key, config.username.toLowerCase());
      // Live tiles follow the published states; the status rows are computed.
      const components = [
        {
          type: 'value',
          label: t('Day streak', 'Série', 'Serie', 'Racha'),
          icon: 'zap',
          device_feature: ids.feature(FEATURE.STREAK),
        },
        {
          type: 'value',
          label: t('Total XP', 'XP total', 'Gesamt-XP', 'XP total'),
          icon: 'award',
          device_feature: ids.feature(FEATURE.XP),
        },
      ];
      try {
        const data = await fetchProfile(config, fetchImpl);
        components.push({
          type: 'status',
          items: [
            {
              label: t('Daily goal', 'Objectif du jour', 'Tagesziel', 'Objetivo diario'),
              icon: 'target',
              value: data.goalReached
                ? t('Reached', 'Atteint', 'Erreicht', 'Cumplido')
                : t('Not yet', 'Pas encore', 'Noch nicht', 'Aún no'),
              color: data.goalReached ? WIDGET_COLORS.SUCCESS : WIDGET_COLORS.WARNING,
            },
            ...(data.course
              ? [
                  {
                    label: t('Course', 'Cours', 'Kurs', 'Curso'),
                    icon: 'book-open',
                    value: data.course.slice(0, 40),
                    color: WIDGET_COLORS.NEUTRAL,
                  },
                ]
              : []),
          ],
        });
      } catch (err) {
        logger.error('Widget profile read failed', err);
        components.push({
          type: 'status',
          items: [
            {
              label: t('Connection', 'Connexion', 'Verbindung', 'Conexión'),
              icon: 'wifi',
              value: t(
                'Cloud unreachable',
                'Cloud injoignable',
                'Cloud nicht erreichbar',
                'Nube inaccesible',
              ),
              color: WIDGET_COLORS.DANGER,
            },
          ],
        });
      }
      components.push({
        type: 'button',
        label: t('Refresh', 'Actualiser', 'Aktualisieren', 'Actualizar'),
        icon: 'refresh-cw',
        style: 'secondary',
        action: { key: ACTIONS.REFRESH },
      });
      return { ttl_seconds: 300, components };
    },

    async action(gladys, { actionKey, config, fetchImpl }) {
      logger.info(`onWidgetAction <- ${PROGRESS_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        const data = await profile.refresh(gladys, config, fetchImpl);
        return t(
          `Refreshed: ${data.streak}-day streak.`,
          `Actualisé : série de ${data.streak} jours.`,
          `Aktualisiert: Serie von ${data.streak} Tagen.`,
          `Actualizado: racha de ${data.streak} días.`,
        );
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
