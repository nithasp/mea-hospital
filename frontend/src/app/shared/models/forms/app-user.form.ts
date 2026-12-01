import { FormControl, FormGroup, Validators } from "@angular/forms";
import { EMAIL_PATTERN } from "@shared/constants/form-field";
import { formatDate } from "@shared/functions/date.functions";
import { ProgressStatus } from "@shared/models/computed-classes/progress-status";
import { AppUserAutoTimeoutConfigViewModel, AppUserViewModel } from "@shared/models/view/app-user.view";
import { TeamViewModel } from "@shared/models/view/team.view";
import { patternValidator } from "@shared/validators/pattern-validator";
import {
	GroupSelectSearchForm,
	GroupSelectSearchFormModel
} from "@ui/controls/group-select-search/group-select-search.form";
import { TimeoutDurationEnum } from "@shared/enums/timeout-duration.enum";

/* Staff */
interface IUserStaffDetailsForm {
	staffIdUlid: FormControl<string | null> | string | null;
}

export class UserStaffDetailsForm implements IUserStaffDetailsForm {
	staffIdUlid = new FormControl<string | null>(null, Validators.required);
}

/*Assign Teams*/
interface IAssignTeamsForm {
	/* Teams */
	parentMsoTypeId: FormControl<number | null> | number | null;
	parentMsoTypeLabel: FormControl<string | null> | string | null;
	institutionId: FormControl<string | null> | string | null;
	institutionLabel: FormControl<string | null> | string | null;
	teamId: FormControl<string | null> | string | null;
	teamLabel: FormControl<string | null> | string | null;
}

export class AssignTeamsForm implements IAssignTeamsForm {
	/* Teams */
	parentMsoTypeId = new FormControl<number | null>(null, { nonNullable: true });
	parentMsoTypeLabel = new FormControl<string | null>(null, { nonNullable: true });
	institutionId = new FormControl<string | null>(null, { nonNullable: true });
	institutionLabel = new FormControl<string | null>(null, { nonNullable: true });
	teamId = new FormControl<string | null>(null, { nonNullable: true });
	teamLabel = new FormControl<string | null>(null);
}

export class AssignTeamsFormModel extends ProgressStatus implements IAssignTeamsForm {
	/* Teams */
	parentMsoTypeId: number;
	parentMsoTypeLabel: string;
	institutionId: string;
	institutionLabel: string;
	teamId: string | null;
	teamLabel: string | null;

	static mapFromViewModel(viewData: TeamViewModel): AssignTeamsFormModel {
		const formData = new AssignTeamsFormModel();

		formData.parentMsoTypeId = viewData.msoTypeId;
		formData.parentMsoTypeLabel = viewData.msoTypeValue;
		formData.institutionId = viewData.entityId;
		formData.institutionLabel = viewData.entityName;
		formData.teamId = viewData.idUlid;
		formData.teamLabel = viewData.teamName;

		return formData;
	}
}

/* Login Details */
interface IUserLoginDetailsForm {
	email: FormControl<string | null> | string | null;
	staffId: FormControl<string | null> | string | null;
	custom: FormControl<string | null> | string | null;
	username: FormControl<string | null> | string | null;
	usernameType: FormControl<number | null> | number | null;
	password: FormControl<string | null> | string | null;
	confirmPassword: FormControl<string | null> | string | null;
	changePasswordCheckbox: FormControl<boolean | null> | boolean | null;
	status: FormControl<boolean | null> | boolean | null;
	startActiveDate: FormControl<string | null> | string | null;
	endActiveDate: FormControl<string | null> | string | null;
}

export class UserLoginDetailsForm implements IUserLoginDetailsForm {
	email = new FormControl<string | null>(null, Validators.pattern(EMAIL_PATTERN));
	staffId = new FormControl<string | null>(null);
	custom = new FormControl<string | null>(null, Validators.required);
	username = new FormControl<string | null>(null);
	usernameType = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	password = new FormControl<string | null>(null, {
		validators: [
			Validators.required,
			Validators.minLength(8),
			patternValidator(/\d/, {
				hasNumber: true
			}),
			patternValidator(/[A-Z]/, {
				hasCapitalCase: true
			}),
			patternValidator(/[a-z]/, {
				hasSmallCase: true
			}),
			patternValidator(/[ !@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/, {
				hasSpecialCharacters: true
			})
		],
		nonNullable: true
	});
	confirmPassword = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	changePasswordCheckbox = new FormControl<boolean | null>(false);
	status = new FormControl<boolean | null>(true, { validators: [Validators.required], nonNullable: true });
	startActiveDate = new FormControl<string | null>(null);
	endActiveDate = new FormControl<string | null>(null);
}

export class UserLoginDetailsFormModel extends ProgressStatus implements IUserLoginDetailsForm {
	email: string | null;
	staffId: string | null;
	custom: string | null;
	username: string | null;
	usernameType: number;
	password: string;
	confirmPassword: string;
	changePasswordCheckbox: boolean | null;
	status: boolean;
	startActiveDate: string | null;
	endActiveDate: string | null;

	static mapFromViewModel(viewData: AppUserViewModel): UserLoginDetailsFormModel {
		const formData = new UserLoginDetailsFormModel();
		formData.username = viewData.username;
		formData.password = viewData.password;
		formData.status = Boolean(viewData.isActiveUser);
		formData.startActiveDate = viewData.employmentStartDate ? formatDate(viewData.employmentStartDate) : null;
		formData.endActiveDate = viewData.employmentEndDate ? formatDate(viewData.employmentEndDate) : null;
		formData.usernameType = viewData.userNameType;
		formData.changePasswordCheckbox = viewData.changeSecretKeyAfterFirstLogin;
		return formData;
	}
}

interface IAppUserTimeoutConfig {
	id: FormControl<number | null> | number | null;
	isTimeOutCnf: FormControl<boolean> | boolean;
	timeOutDuration: FormGroup<GroupSelectSearchForm> | GroupSelectSearchFormModel;
}

export class AppUserTimeoutConfig implements IAppUserTimeoutConfig {
	id = new FormControl<number | null>(null);
	isTimeOutCnf = new FormControl<boolean>(false, { nonNullable: true });
	timeOutDuration = new FormGroup<GroupSelectSearchForm>(new GroupSelectSearchForm());
}

export class AppUserTimeoutConfigModel implements IAppUserTimeoutConfig {
	isTimeOutCnf: boolean;
	timeOutDuration: GroupSelectSearchFormModel;
	organizationId: string;
	id: number;

	static mapFromModel(viewData: AppUserAutoTimeoutConfigViewModel) {
		const formData = new AppUserTimeoutConfigModel();
		formData.isTimeOutCnf = viewData.isTimeOutCnf;
		formData.id = viewData.id;
		formData.timeOutDuration = {
			searchText: viewData.timeOutDuration as number,
			selectedItemId: TimeoutDurationEnum.MINUTES,
			selectedItemIds: null
		} as GroupSelectSearchFormModel;
		formData.organizationId = viewData.organizationIdUlid;
		return formData;
	}
}

interface IResetPasswordForm {
	newPassword: FormControl<string | null> | string | null;
	confirmNewPassword: FormControl<string | null> | string | null;
	changePasswordCheckbox: FormControl<boolean | null> | boolean | null;
}

export class ResetPasswordForm implements IResetPasswordForm {
	newPassword = new FormControl<string | null>(null, {
		validators: [
			Validators.required,
			Validators.minLength(8),
			patternValidator(/\d/, {
				hasNumber: true
			}),
			patternValidator(/[A-Z]/, {
				hasCapitalCase: true
			}),
			patternValidator(/[a-z]/, {
				hasSmallCase: true
			}),
			patternValidator(/[ !@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/, {
				hasSpecialCharacters: true
			})
		],

		nonNullable: true
	});
	confirmNewPassword = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	changePasswordCheckbox = new FormControl<boolean | null>(null, {
		nonNullable: true
	});
}

export class ResetPasswordFormModel implements IResetPasswordForm {
	newPassword: string;
	confirmNewPassword: string;
	changePasswordCheckbox: boolean | null;
}

export interface ICreateNewPasswordForm {
	password: string | null | FormControl<string | null>;
	confirmPassword: string | null | FormControl<string | null>;
}

export class CreateNewPasswordForm implements ICreateNewPasswordForm {
	password = new FormControl<string | null>(null, {
		validators: [
			Validators.required,
			Validators.minLength(8),
			patternValidator(/\d/, {
				hasNumber: true
			}),
			patternValidator(/[A-Z]/, {
				hasCapitalCase: true
			}),
			patternValidator(/[a-z]/, {
				hasSmallCase: true
			}),
			patternValidator(/[ !@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/, {
				hasSpecialCharacters: true
			})
		]
	});
	confirmPassword = new FormControl<string | null>(null, [Validators.required, Validators.min(8)]);
}
