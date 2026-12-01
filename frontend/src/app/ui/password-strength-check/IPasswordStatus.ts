export interface IPasswordStatus {
	name: "minLength" | "lowerCase" | "upperCase" | "number" | "symbol";
	icon: "true" | "false";
	classRoot: "text-green-500" | "text-warn-default";
	message: string;
	regex: RegExp;
}
