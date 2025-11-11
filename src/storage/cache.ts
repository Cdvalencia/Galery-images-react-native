import RNFS from 'react-native-fs';

const CACHE_FOLDER = `${RNFS.CachesDirectoryPath}/galeria-NTT-Data`;

const pendingDownloads: Record<string, Promise<string>> = {};
let hasEnsuredDirectory = false;

const ensureCacheDirectory = async () => {
  if (hasEnsuredDirectory) {
    return;
  }

  const exists = await RNFS.exists(CACHE_FOLDER);
  if (!exists) {
    await RNFS.mkdir(CACHE_FOLDER);
  }

  hasEnsuredDirectory = true;
};

const buildFilePath = (id: string) => `${CACHE_FOLDER}/${id}.jpg`;

export const getCachedImageUri = async (
  id: string,
  remoteUrl: string,
): Promise<string> => {
  try {
    await ensureCacheDirectory();
    const targetPath = buildFilePath(id);
    const exists = await RNFS.exists(targetPath);

    if (exists) {
      return `file://${targetPath}`;
    }

    if (!pendingDownloads[id]) {
      console.log('downloading new image', remoteUrl);
      pendingDownloads[id] = RNFS.downloadFile({
        fromUrl: remoteUrl,
        toFile: targetPath,
      })
        .promise.then(result => {
          if (result.statusCode === 200) {
            return `file://${targetPath}`;
          }

          return remoteUrl;
        })
        .catch(async () => {
          const existsAfterError = await RNFS.exists(targetPath);
          if (existsAfterError) {
            await RNFS.unlink(targetPath);
          }
          return remoteUrl;
        })
        .finally(() => {
          delete pendingDownloads[id];
        });
    }

    return pendingDownloads[id];
  } catch (error) {
    return remoteUrl;
  }
};

export const clearImageCache = async () => {
  try {
    const exists = await RNFS.exists(CACHE_FOLDER);
    if (exists) {
      await RNFS.unlink(CACHE_FOLDER);
    }
    hasEnsuredDirectory = false;
  } catch (error) {
    // ignore cleanup errors
  }
};
