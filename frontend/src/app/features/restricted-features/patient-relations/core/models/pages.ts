/* eslint-disable prettier/prettier */
export interface PageResponse {
	status: {
		code: number;
		header: string;
		description: string;
	};
	data: PageContent;
}

export interface PageContent {
	page_name?: string;
	content: AboutUsContent | ServicesContent | EmergencyContent | ContactUs | FAQContent | HowToUseContent;
	updated_at: string;
	created_at: string;
}

export interface AboutUsContent {
	title: string;
	cover_img: string;
	content: string;
}

export interface ServicesContent {
	title: string;
	department: Department[];
}

export interface Department {
	id?: any;
	ext1: string;
	ext2?: string;
	name: string;
	icon_src?: string;
	icon_url?: string;
	noted: string;
	phone1: string;
	phone2?: string;
	details: string;
	work_time: string;
	cover_img: string;
}

export interface EmergencyContent {
	id?: string;
	title: string;
	phone_no: string;
	ext: string;
	desc: string;
	createdAt?: string;
	updatedAt?: string;
}

export class FAQContent {
	title?: string;
	qna!: QnaItem[];
}

export class QnaItem {
	id?: number;
	question!: string;
	answer!: string;
}

export interface FileItem {
	id?: number;
	title: string;
	path_file: string;
}

export interface HowToUseItem {
	id?: number;
	title: string;
	file: FileItem[];
}

export interface HowToUseContent {
	title: string;
	file: HowToUseItem[];
}

export interface ContactUs {
	title?: string;
	email: string;
	address: string;
	work_date?: string;
	work_time?: string;
	clinics: Clinic[];
}

export interface Clinic {
	name: string;
	phone1: string;
	ext1: string;
	noted?: string;
}
