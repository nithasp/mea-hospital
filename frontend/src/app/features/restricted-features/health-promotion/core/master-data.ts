import { APP_SETTINGS } from "@shared/constants/app-settings";
// export const uploadApiUrl = `https://api-dev-mea-health-care.wisdomcloud.net/v1/upload/image`;
// export const uploadMultipleImgUrl = `https://api-dev-mea-health-care.wisdomcloud.net/v1/upload/multi-file`;

export const uploadApiUrl = `${APP_SETTINGS.gateway_api_url}${APP_SETTINGS.gateway_api_v1}upload/image`;
export const uploadMultipleImgUrl = `${APP_SETTINGS.gateway_api_url}${APP_SETTINGS.gateway_api_v1}upload/multi-file`;