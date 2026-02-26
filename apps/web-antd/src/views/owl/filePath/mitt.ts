import { mitt } from '@vben/utils';

/**
 * filePath: FilePath
 */
type Events = {
  rowClick: import('#/api/owl/filePath/model').FilePath;
};

export const emitter = mitt<Events>();