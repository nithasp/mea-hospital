import { ButtonSizeEnum, ButtonTypeEnum, ButtonVariantEnum } from "./button.enum";

export type ButtonVariant = keyof typeof ButtonVariantEnum;
export type ButtonSize = keyof typeof ButtonSizeEnum;
export type ButtonType = keyof typeof ButtonTypeEnum;
