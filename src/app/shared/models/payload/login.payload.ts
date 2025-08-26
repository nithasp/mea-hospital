import { LoginFormModel } from "@shared/models/forms/login.form";

export class LoginPayload {
	userName: string;
	password: string;

	static mapFromFormModel(formData: LoginFormModel): LoginPayload {
		const payload = new LoginPayload();
		payload.userName = formData.username;
		payload.password = formData.password;
		return payload;
	}
}
