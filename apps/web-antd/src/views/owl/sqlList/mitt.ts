import { mitt } from '@vben/utils';

/**
 * listId: string
 */
type Events = {
  rowClick: string;
};

export const emitter = mitt<Events>();