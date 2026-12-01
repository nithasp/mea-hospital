//export const NAME_REGEXP = "^([\\w\\s\\.\\-])+$";
export const NAME_REGEXP = /^[\.\-\s,ก-๙a-zA-Z]{1,50}$/;

export const NUMBER_REGEXP = "^[0-9]\\d*(\\.\\d+)?$";
export const NUMBER_WITHOUT_DECIMAL_REGEXP = "^\\d*$";
export const ALPHA_NUMERIC_REGEXP = /^[a-zA-Z0-9]+$/;
export const SEQUENCE_REGEXP = "^d+.?d*(.d+)*(?:s*(s*d+s*))?$";
export const TIME_REGEX = /^(0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/;
export const EMAIL_PATTERN = "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,6}$";
export const URL_PATTERN = /^(http:\/\/www\.|https:\/\/www\.|http:\/\/|https:\/\/)[a-z0-9]+([\-\.]{1}[a-z0-9]+)*\.[a-z]{2,5}(:[0-9]{1,5})?(\/.*)?$/;
export const MOBILE_NUMBER = /^\+?[0-9]+$/;
export const FAX_NUMBER = /^\+[0-9]+$/;