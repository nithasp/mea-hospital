export interface Service {
	id?: string;
	title: string;
	phone_no: string;
	ext: string;
	desc: string;
	createdAt?: string;
	updatedAt?: string;
}

export interface ServiceDepartment {
	id?: string;
	ext1: string;
	// ext2: string,
	name: string;
	icons: string;
	noted: string;
	phone1: string;
	phone2: string;
	details: string;
	work_time: string;
}

export interface ServiceUpdateRequest {
	title: string;
	department: ServiceDepartment;
}

export interface ContactUs {
	contact?: string;
	contact_type?: ContactType;
	postal_code?: string;
	province?: string;
	distict?: string;
	address_detail?: string;
	start_working_date: string;
	end_working_date: string;
	start_working_time: string;
	end_working_time: string;
}

export interface ContactType {}

export interface Clinic {
	settings?: ClinicSettings[];
}

export interface ClinicSettings {
	title: string;
	primary_contact_number: string;
	primary_contact_ext: string;
	secondary_contact_number?: string;
	secondary_contact_ext?: string;
	description: string;
}

export interface ClinicResponse {
	title: string;
	primary_contact_number: string;
	primary_contact_ext: string;
	secondary_contact_number?: string;
	secondary_contact_ext?: string;
	description: string;
}

export interface ClinicResponseArray extends Array<ClinicResponse> {}

export interface ClinicRequest {
	settings: ClinicSettings[];
}

export interface FAQ {
	settings: FAQSetting[];
}

export interface FAQSetting {
	id?: number;
	title: string;
	answer: string;
}

export interface FAQSettingArray extends Array<FAQSetting> {}

export interface HowToUse {
	id: number;
	title: string;
	file: HowToUseFile[];
	created_at: string;
	updated_at: string;
}

export interface HowToUseFile {
	path: string;
}

export interface HowToUseSetting {
	title: string;
	file: HowToUseFile[];
}
