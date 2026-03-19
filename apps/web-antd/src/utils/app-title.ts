import { useAppConfig } from '@vben/hooks';
import { preferences, updatePreferences } from '@vben/preferences';

import { baseRequestClient } from '#/api/request';

const APP_TITLE_CONFIG_KEY = 'sys.index.title';

type ConfigValueResponse = {
  code?: number;
  data?: string;
  msg?: string;
};

type RawConfigValueResponse = {
  data?: ConfigValueResponse;
};

export async function syncAppTitleFromConfig(accessToken?: null | string) {
  const { clientId } = useAppConfig(import.meta.env, import.meta.env.PROD);
  const language = preferences.app.locale.replace('-', '_');

  try {
    const response = await baseRequestClient.get<RawConfigValueResponse>(
      `/system/config/configKey/${APP_TITLE_CONFIG_KEY}`,
      {
        headers: {
          'Accept-Language': language,
          Authorization: accessToken ? `Bearer ${accessToken}` : undefined,
          ClientID: clientId,
          'Content-Language': language,
        },
        timeout: 3000,
      },
    );

    const appTitle = response?.data?.data?.trim();
    if (!appTitle) {
      return;
    }

    updatePreferences({
      app: {
        name: appTitle,
      },
    });
    document.title = appTitle;
  } catch (error) {
    console.warn(
      `[app-title] Failed to load app title from config key "${APP_TITLE_CONFIG_KEY}".`,
      error,
    );
  }
}
