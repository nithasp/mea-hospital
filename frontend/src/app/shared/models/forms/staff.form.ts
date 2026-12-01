import { FormControl, Validators } from "@angular/forms";
import { ProgressStatus } from "@shared/models/computed-classes/progress-status";
import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { SwiperItemViewModel } from "@shared/models/view/image-swiper.view";
import {
	StaffAssignViewModel,
	StaffBasicInfoViewModel,
	StaffRegistrationViewModel
} from "@shared/models/view/staff.view";
import { Age } from "@ui/controls/input-formatted/input-age/input-age.type";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

interface IStaffBasicInfoForm {
	idUlid: FormControl<string | null> | string | null;
	logoPath: FormControl<string | null> | string | null;
	logoDocIdUlid: FormControl<IAttachment | null> | IAttachment | null;
	staffUID: FormControl<string | null> | string | null;
	staffId: FormControl<string | null> | string | null;
	staffType: FormControl<number | null> | number | null;
	staffTypeValue: FormControl<string | null> | string | null;
	professionalNumber: FormControl<string | null> | string | null;
	titleTh: FormControl<number | null> | number | null;
	firstNameTh: FormControl<string | null> | string | null;
	middleNameTh: FormControl<string | null> | string | null;
	lastNameTh: FormControl<string | null> | string | null;
	titleEn: FormControl<number | null> | number | null;
	firstNameEn: FormControl<string | null> | string | null;
	middleNameEn: FormControl<string | null> | string | null;
	lastNameEn: FormControl<string | null> | string | null;
	dateOfBirth: FormControl<string | null> | string | null;
	age: FormControl<Age | null> | Age | null;
	administrativeSex: FormControl<number | null> | number | null;
	nationality: FormControl<number | null> | number | null;
	nationalityValue: FormControl<string | null> | string | null;
	otherNationalityLabel: FormControl<string | null> | string | null;
	ethnicity: FormControl<number | null> | number | null;
	religion: FormControl<number | null> | number | null;
	bloodGroup: FormControl<number | null> | number | null;
	organizationStaffType: FormControl<number | null> | number | null;
	recordVersion?: FormControl<number | null> | number;
}

export class StaffBasicInfoForm implements IStaffBasicInfoForm {
	idUlid = new FormControl<string | null>(null);
	logoPath = new FormControl<string | null>(null);
	logoDocIdUlid = new FormControl<IAttachment | null>(null);
	staffUID = new FormControl<string | null>(null);
	staffId = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	staffType = new FormControl<number | null>(null);
	staffTypeValue = new FormControl<string | null>(null);
	professionalNumber = new FormControl<string | null>(null, {
		nonNullable: true
	});
	titleTh = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	firstNameTh = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	middleNameTh = new FormControl<string | null>(null);
	lastNameTh = new FormControl<string | null>(null);
	titleEn = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	firstNameEn = new FormControl<string | null>(null, {
		nonNullable: true
	});
	middleNameEn = new FormControl<string | null>(null);
	lastNameEn = new FormControl<string | null>(null);
	dateOfBirth = new FormControl<string | null>(null, {
		nonNullable: true
	});
	age = new FormControl<Age | null>(null);
	administrativeSex = new FormControl<number | null>(null);
	nationality = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	nationalityValue = new FormControl<string | null>(null);
	otherNationalityLabel = new FormControl<string | null>(null);
	ethnicity = new FormControl<number | null>(null);
	religion = new FormControl<number | null>(null);
	bloodGroup = new FormControl<number | null>(null);
	rhFactor = new FormControl<number | null>(null);
	organizationStaffType = new FormControl<number | null>(null);
	recordVersion = new FormControl<number | null>(null);
}

export class StaffBasicInfoFormModel implements IStaffBasicInfoForm {
	idUlid: string | null;
	logoPath: string | null;
	logoDocIdUlid: IAttachment | null;
	staffUID: string | null;
	staffId: string | null;
	staffType: number | null;
	staffTypeValue: string | null;
	professionalNumber: string | null;
	titleTh: number | null;
	firstNameTh: string | null;
	middleNameTh: string | null;
	lastNameTh: string | null;
	titleEn: number | null;
	firstNameEn: string | null;
	middleNameEn: string | null;
	lastNameEn: string | null;
	dateOfBirth: string | null;
	age: Age | null;
	administrativeSex: number | null;
	nationality: number | null;
	nationalityValue: string | null;
	otherNationalityLabel: string | null;
	ethnicity: number | null;
	religion: number | null;
	bloodGroup: number | null;
	rhFactor: number | null;
	organizationStaffType: number | null;
	recordVersion: number | undefined;

	static mapFromViewModel(viewData: StaffBasicInfoViewModel): StaffBasicInfoFormModel {
		const formData = new StaffBasicInfoFormModel();
		formData.idUlid = viewData.idUlid;
		formData.logoPath = viewData.avatarSrc;
		if (viewData.profilePicDocIdUlid) {
			formData.logoDocIdUlid = {
				idUlid: viewData.profilePicDocIdUlid,
				path: viewData.avatarSrc
			} as IAttachment;
		}
		formData.staffUID = viewData.employmentNo;
		formData.staffId = viewData.staffId;
		formData.titleTh = viewData.personTitle?.idInt;
		formData.firstNameTh = viewData.firstName_th;
		formData.middleNameTh = viewData.middleName_th;
		formData.lastNameTh = viewData.lastName_th;
		formData.titleEn = viewData.personTitle?.idInt;
		formData.firstNameEn = viewData.firstName;
		formData.middleNameEn = viewData.middleName;
		formData.professionalNumber = viewData.professionalNumber;
		formData.lastNameEn = viewData.lastName;
		formData.administrativeSex = viewData.genderId;
		formData.bloodGroup = viewData.bloodGroupId;
		formData.rhFactor = viewData.rhFactorId;
		formData.dateOfBirth = viewData.dob;
		formData.nationality = viewData.nationalityId;
		formData.ethnicity = viewData.ethnicityId;
		formData.religion = viewData.religionId;
		formData.nationalityValue = viewData.nationalityValue;
		formData.otherNationalityLabel = viewData.otherNationalityLabel;
		formData.recordVersion = viewData.recordVersion;
		return formData;
	}
}

interface IStaffRegistrationForm {
	number: FormControl<string | null> | string | null;
	idUlid: FormControl<string | null> | string | null;
	title: FormControl<string | null> | string | null;
	documents: FormControl<Array<IAttachment>> | Array<IAttachment>;
	deletedRegistration: FormControl<Array<string> | null> | Array<string> | null;
	addedRegistration: FormControl<Array<string> | null> | Array<string> | null;
	recordVersion?: FormControl<number | null> | number | null;
}

export class StaffRegistrationForm implements IStaffRegistrationForm {
	documents = new FormControl<Array<IAttachment>>([], {
		nonNullable: true
	});
	number = new FormControl<string | null>(null, {
		nonNullable: true
	});
	idUlid = new FormControl<string | null>(null);
	title = new FormControl<string | null>(null, {
		nonNullable: true
	});
	deletedRegistration = new FormControl<Array<string> | null>([]);
	addedRegistration = new FormControl<Array<string> | null>([]);
	recordVersion = new FormControl<number | null>(0);
}

export class StaffRegistrationFormModel extends ProgressStatus implements IStaffRegistrationForm, IConcurrencyRequest {
	documents: Array<IAttachment>;
	deletedID: Array<string> | null;
	idUlid: string | null;
	number: string | null;
	title: string | null;
	images: Array<SwiperItemViewModel>;
	addedRegistration: Array<string>;
	deletedRegistration: Array<string>;
	updatedBy?: IRecordedBy;
	updatedAt?: string;
	recordVersion: number | undefined;

	mapImages(documents: IAttachment[]) {
		this.images = Array.isArray(documents) ? documents.map(doc => SwiperItemViewModel.mapFromHttpModel(doc)) : [];
		this.addedRegistration = this.images.map(item => item.id) as string[];
	}

	static mapFromViewModel(viewData: StaffRegistrationViewModel): StaffRegistrationFormModel {
		const formData = new StaffRegistrationFormModel();
		formData.idUlid = viewData.idUlid;
		formData.number = viewData.number;
		formData.title = viewData.title;
		if (Array.isArray(viewData.documents)) {
			formData.documents = [...viewData.documents];
		}
		if (viewData.documents) {
			formData.images = viewData.documents.map(doc => SwiperItemViewModel.mapFromHttpModel(doc));
			formData.addedRegistration = formData.images.map(item => item.id) as string[];
		} else {
			formData.images = [];
			formData.addedRegistration = [];
		}
		formData.deletedRegistration = [];
		formData.updatedBy = viewData.updatedBy;
		formData.updatedAt = viewData.updatedAt;
		formData.recordVersion = viewData.recordVersion;
		return formData;
	}
}

interface IStaffAssignForm {
	idUlid: FormControl<string | null> | string | null;
	orgStaffType: FormControl<number | null> | number | null;
	medicalPartyType: FormControl<number | null> | number | null;
	nonMedicalPartyType: FormControl<number | null> | number | null;
	staffIdUlid?: FormControl<string | null> | string | null;
	parentMsoTypeId: FormControl<number | null> | number | null;
	parentMsoTypeValue: FormControl<string | null> | string | null;
	institution: FormControl<string | null> | string | null;
	institutionValue: FormControl<string | null> | string | null;
	affiliation: FormControl<Array<string>> | Array<string>;
	affiliationText: FormControl<string | null> | string | null;
	deletedAffiliations: FormControl<Array<string>> | Array<string>;
	affiliationChip: FormControl<Array<AutoCompleteOption<IMasterData>>> | Array<AutoCompleteOption<IMasterData>>;
	departments: FormControl<Array<string>> | Array<string>;
	deletedDepartments: FormControl<Array<string>> | Array<string>;
	departmentsChip: FormControl<Array<AutoCompleteOption<IMasterData>>> | Array<AutoCompleteOption<IMasterData>>;
	position: FormControl<Array<string>> | Array<string>;
	positionText: FormControl<string | null> | string | null;
	deletedPosition: FormControl<Array<string>> | Array<string>;
	positionChip: FormControl<Array<AutoCompleteOption<IMasterData>>> | Array<AutoCompleteOption<IMasterData>>;
	specializations: FormControl<Array<string>> | Array<string>;
	deletedSpecializations: FormControl<Array<string>> | Array<string>;
	specializationsChip: FormControl<Array<AutoCompleteOption<IMasterData>>> | Array<AutoCompleteOption<IMasterData>>;
	level: FormControl<Array<string>> | Array<string>;
	levelText: FormControl<string | null> | string | null;
	deletedLevels: FormControl<Array<string>> | Array<string>;
	levelChip: FormControl<Array<AutoCompleteOption<IMasterData>>> | Array<AutoCompleteOption<IMasterData>>;
	employmentMsoTypeId: FormControl<number | null> | number | null;
	employmentMsoTypeValue: FormControl<string | null> | string | null;
	workStartDate: FormControl<string | null> | string | null;
	note: FormControl<string> | string;
	recordVersion?: FormControl<number | null> | number | null;
}

export class StaffAssignForm implements IStaffAssignForm {
	idUlid = new FormControl<string | null>(null);
	orgStaffType = new FormControl<number | null>(null);
	medicalPartyType = new FormControl<number | null>(null);
	nonMedicalPartyType = new FormControl<number | null>(null);
	staffIdUlid = new FormControl<string | null>(null);
	parentMsoTypeId = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	parentMsoTypeValue = new FormControl<string | null>(null);
	institution = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	institutionValue = new FormControl<string | null>(null, {
		nonNullable: true
	});
	affiliation = new FormControl<Array<string>>([], { nonNullable: true });
	affiliationText = new FormControl<string | null>(null);
	deletedAffiliations = new FormControl<Array<string>>([], {
		nonNullable: true
	});
	affiliationChip = new FormControl<Array<AutoCompleteOption<IMasterData>>>([], {
		nonNullable: true
	});

	departments = new FormControl<Array<string>>([], {
		validators: [Validators.required],
		nonNullable: true
	});
	deletedDepartments = new FormControl<Array<string>>([], {
		nonNullable: true
	});
	departmentsChip = new FormControl<Array<AutoCompleteOption<IMasterData>>>([], {
		nonNullable: true
	});
	position = new FormControl<Array<string>>([], { nonNullable: true });
	positionText = new FormControl<string | null>(null);
	deletedPosition = new FormControl<Array<string>>([], { nonNullable: true });
	positionChip = new FormControl<Array<AutoCompleteOption<IMasterData>>>([], {
		nonNullable: true
	});
	specializations = new FormControl<Array<string>>([], { nonNullable: true });
	deletedSpecializations = new FormControl<Array<string>>([], {
		nonNullable: true
	});
	specializationsChip = new FormControl<Array<AutoCompleteOption<IMasterData>>>([], {
		nonNullable: true
	});
	level = new FormControl<Array<string>>([], { nonNullable: true });
	levelText = new FormControl<string | null>(null);
	deletedLevels = new FormControl<Array<string>>([], { nonNullable: true });
	levelChip = new FormControl<Array<AutoCompleteOption<IMasterData>>>([], {
		nonNullable: true
	});

	workStartDate = new FormControl<string | null>(null, {
		nonNullable: true
	});
	employmentMsoTypeId = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	employmentMsoTypeValue = new FormControl<string | null>(null);
	note = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	recordVersion = new FormControl<number | null>(0);
}

export class StaffAssignFormModel extends ProgressStatus implements IStaffAssignForm {
	idUlid: string | null;
	orgStaffType: number | null;
	medicalPartyType: number | null;
	nonMedicalPartyType: number | null;
	parentMsoTypeId: number;
	parentMsoTypeValue: string | null;
	institution: string;
	deletedInstitution: Array<string>;
	institutionValue: string;
	affiliation: Array<string>;
	affiliationText: string | null;
	deletedAffiliations: Array<string>;
	affiliationChip: Array<AutoCompleteOption<IMasterData>>;
	departments: Array<string>;
	deletedDepartments: Array<string>;
	departmentsChip: Array<AutoCompleteOption<IMasterData>>;
	position: Array<string>;
	positionText: string | null;
	deletedPosition: Array<string>;
	positionChip: Array<AutoCompleteOption<IMasterData>>;
	specializations: Array<string>;
	deletedSpecializations: Array<string>;
	specializationsChip: Array<AutoCompleteOption<IMasterData>>;
	level: Array<string>;
	levelText: string | null;
	deletedLevels: Array<string>;
	levelChip: Array<AutoCompleteOption<IMasterData>>;
	employmentMsoTypeId: number;
	employmentMsoTypeValue: string;
	workStartDate: string;
	note: string;
	recordVersion: number | undefined;

	static mapFromViewModel(viewData: StaffAssignViewModel): StaffAssignFormModel {
		const formData = new StaffAssignFormModel();
		formData.idUlid = viewData.idUlid;
		formData.parentMsoTypeId = viewData.institutionType;
		formData.parentMsoTypeValue = viewData.institutionTypeLabel;
		formData.institution = viewData.institutionId;
		formData.institutionValue = viewData.entityName || viewData.institutionName;
		formData.affiliation = viewData.affiliationChips.map(value => value.id) as string[];
		formData.affiliationChip = viewData.affiliationChips.map(value => {
			return { id: value.id, value: value.value };
		}) as [];
		formData.departments = viewData.departmentsChips.map(value => value.id) as string[];
		formData.departmentsChip = viewData.departmentsChips.map(value => {
			return { id: value.id, value: value.value };
		}) as [];
		formData.position = viewData.positionChips.map(value => value.id) as string[];
		formData.positionChip = viewData.positionChips.map(value => {
			return { id: value.id, value: value.value };
		}) as [];
		formData.specializations = viewData.specializationChips.map(value => value.id) as string[];
		formData.specializationsChip = viewData.specializationChips.map(value => {
			return { id: value.id, value: value.value };
		}) as [];
		formData.level = viewData.levelChips.map(value => value.id) as string[];
		formData.levelChip = viewData.levelChips.map(value => {
			return { id: value.id, value: value.value };
		}) as [];

		formData.employmentMsoTypeId = viewData.staffWorkType;
		formData.employmentMsoTypeValue = viewData.staffWorkTypeValue;
		formData.workStartDate = viewData.workStartDate;
		formData.note = viewData.note;
		formData.recordVersion = viewData.recordVersion;
		return formData;
	}
}
