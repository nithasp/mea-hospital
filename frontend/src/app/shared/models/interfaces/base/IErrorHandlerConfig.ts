export interface IErrorHandlerConfig {
	scope: string;
	type: "UI" | "Snackbar";
	additionalConfig: Partial<IErrorAdditionalConfig>;
}

interface IErrorAdditionalConfig {
	showImage: boolean;
}
