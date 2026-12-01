export interface IMemberLevelList {
	detail: string;
	id: number;
	name: string;
}

export interface IMemberLevelDetail {
	conditions: IMemberLevelCondition[];
	detail: string;
	id: number;
	name: string;
}

export interface IMemberLevelCondition {
	amount: number;
	average_type: string;
	average_type_text: string;
	condition: IMemberLevelConditionDetail[];
	id: number;
}

export interface IMemberLevelConditionDetail {
	id: number;
	name: string;
	unit_en: string;
	unit_th: string;
}

export interface IAddMemberLevel {
	member_level_id: number;
	condition_id: number;
	amount: number;
	average_type: string;
}

export interface IManageUsersList {
	county: string;
	employee_code: string;
	employee_name: string;
	id: number;
	status: number;
	status_id: number;
}

export interface IAddManageUsers {
	county_id: number;
	status_id: number;
	users: IAddManageUsersId[];
}

export interface IAddManageUsersId {
	id: number;
}

export interface IManageUserInfo {
	county: string;
	county_id: number;
	status: string;
	status_id: number;
	users: IManageUserInfoUser[];
}

export interface IManageUserInfoUser {
	employee_code: string;
	employee_id: number;
	employee_name: string;
	id: number;
}
