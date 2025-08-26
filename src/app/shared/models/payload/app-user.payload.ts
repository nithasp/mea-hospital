import { getUTCEndOfDay, getUTCStartOfDay } from "@shared/functions/date.functions";
import {
	AppUserTimeoutConfigModel,
	ResetPasswordFormModel,
	UserLoginDetailsFormModel
} from "@shared/models/forms/app-user.form";
import { ConcurrencyPayload } from "@shared/models/payload/concurrency.payload";
import { AppUserViewModel } from "@shared/models/view/app-user.view";

export class UserAccountPayload extends ConcurrencyPayload {
	idUlid: string | null;
	userName: string | null;
	userNameType: number;
	password: string;
	confirmPassword: string;
	personDetailIdUlid: string | null;
	isActive: boolean;
	activeStartDatetime: string | null;
	activeEndDatetime: string | null;
	changeSecretKeyAfterFirstLogin: boolean | null;
	teams: Array<string>;

	mapUserLoginDetails(formData: UserLoginDetailsFormModel) {
		if (formData.custom) {
			this.userName = formData.custom;
		} else {
			this.userName = formData.username;
		}
		this.password = formData.password;
		this.confirmPassword = formData.confirmPassword;
		this.isActive = formData.status;
		this.activeStartDatetime = formData.startActiveDate ? getUTCStartOfDay(formData.startActiveDate as string) : null;
		this.activeEndDatetime = formData.endActiveDate ? getUTCEndOfDay(formData.endActiveDate as string) : null;
		this.userNameType = formData.usernameType;
		this.changeSecretKeyAfterFirstLogin = formData.changePasswordCheckbox;
	}

	mapUserDetails(data: AppUserViewModel) {
		this.idUlid = data.idUlid;
		this.personDetailIdUlid = data.personDetailIdUlid;
		this.userName = data.username;
		this.isActive = data.isActiveUser;
		this.activeStartDatetime = data.employmentStartDate;
		this.activeEndDatetime = data.employmentEndDate;
		this.userNameType = data.userNameType;
		this.changeSecretKeyAfterFirstLogin = data.changeSecretKeyAfterFirstLogin;
	}

	mapTeams(teams: string[] | null) {
		this.teams = teams || [];
	}
}

export class ResetPasswordPayload extends ConcurrencyPayload {
	newPassword: string;
	changeSecretKeyAfterFirstLogin: boolean;
	isSecretKeyAfterFirstLoginChanged: boolean;

	static mapFromFormModel(formData: ResetPasswordFormModel, isSecretKeyAfterFirstLoginChanged: boolean) {
		const payload = new ResetPasswordPayload();
		payload.newPassword = formData.newPassword;
		payload.changeSecretKeyAfterFirstLogin = Boolean(formData.changePasswordCheckbox);
		payload.isSecretKeyAfterFirstLoginChanged = isSecretKeyAfterFirstLoginChanged;

		return payload;
	}
}

export class AppUserAutoTimeoutConfig {
	isTimeOutCnf: boolean;
	timeOutDuration: number | null;
	id: number;
	organizationIdUlid: string;

	static mapForPayload(formData: AppUserTimeoutConfigModel) {
		const payload = new AppUserAutoTimeoutConfig();
		payload.isTimeOutCnf = formData.isTimeOutCnf;
		payload.id = formData.id;
		if (formData.timeOutDuration) {
			payload.timeOutDuration = formData.isTimeOutCnf ? (formData.timeOutDuration.searchText as number) : null;
		}
		return payload;
	}
}
