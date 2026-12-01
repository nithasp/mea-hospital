import { CountryCode } from "libphonenumber-js";

export interface IPhoneNumberParserConfig {
	defaultCountry?: CountryCode;
	defaultCallingCode?: string;
	extract?: boolean;
}
