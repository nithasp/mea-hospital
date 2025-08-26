import { getFullName } from "@shared/functions/translation.functions";
import { isArray } from "@shared/functions/utility.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { IDepartment } from "@shared/models/interfaces/http/IDepartment";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import {
	IStaff,
	IStaffAssign,
	IStaffAssignType,
	IStaffBasicInfo,
	IStaffIdentificationInfo,
	IStaffQualificationInfo,
	IStaffRegistrationInfo
} from "@shared/models/interfaces/http/IStaff";
import { AddressViewModel } from "@shared/models/view/address.view";
import { CertificateViewModel } from "@shared/models/view/certificate.view";
import { RelativeContactPersonViewModel, StaffContactPersonViewModel } from "@shared/models/view/contact-person.view";
import { IdentificationViewModel } from "@shared/models/view/identification.view";
import { SwiperItemViewModel } from "@shared/models/view/image-swiper.view";
import { Person } from "@shared/models/view/person.view";
import { QualificationViewModel } from "@shared/models/view/qualification.view";
import { IChipSet } from "@ui/chips/chips.interfaces";

import { ILoggedInLocation } from "../interfaces/http/IAppUser";

export class StaffListViewModel extends Person {
	staffId: string;
	fullName: string;
	registrationNoChips: IChipSet[];
	positionsChips: IChipSet[];
	degreeChips: IChipSet[];
	gender: string;
	dob: string;
	nationalId: string;
	nationalIdValue: string;
	employmentStartDate: string;
	employmentEndDate: string;
	status: boolean;
	personDetailIdUlid: string;
	medicalPartyTypeId: number;
	medicalPartyTypeLabel: string;
	nonMedicalPartyTypeId: number;
	nonMedicalPartyTypeLabel: string;
	professionalNumber: string;
	departments: Array<IDepartment>;
	staffPostions?: StaffAssignViewModel[];
	loginLocation: ILoggedInLocation | null;

	static mapFromHttpModel(httpData: IStaff): StaffListViewModel {
		let viewData = new StaffListViewModel();

		viewData.idUlid = httpData.idUlid;
		viewData.employmentNo = httpData.employmentNo;
		viewData.staffId = httpData.oldStaffId;
		viewData.personDetailIdUlid = httpData.personDetailIdUlid;
		if (httpData.personDetail) {
			viewData.fullName = getFullName(
				httpData.personDetail.personTitle?.label || "",
				httpData.personDetail.firstName || httpData.personDetail.firstName_th,
				httpData.personDetail.middleName || httpData.personDetail.middleName_th,
				httpData.personDetail.lastName || httpData.personDetail.lastName_th
			);
			const personInfo = Person.mapFromPersonDetail(httpData.personDetail);
			viewData = { ...personInfo, ...viewData };
			viewData.dob = httpData.personDetail.Dob || httpData.personDetail.dob;
			if (httpData.personDetail.gender) {
				viewData.gender = httpData.personDetail.gender.label;
			}
			if (httpData.personDetail.personIdentityDetail) {
				viewData.nationalId = httpData.personDetail.personIdentityDetail.id;
				if (httpData.personDetail.personIdentityDetail.personIdentityType) {
					viewData.nationalIdValue = httpData.personDetail.personIdentityDetail.personIdentityType.label;
				}
			}
		}
		viewData.avatarSrc = httpData.profilePicPath;
		viewData.registrationNoChips = Array.isArray(httpData.registrations)
			? httpData.registrations.map(reg => ({ id: reg.idUlid, value: reg.number }))
			: [];
		viewData.positionsChips = Array.isArray(httpData.positions)
			? httpData.positions.map(position => ({ id: position.idUlid, value: position.staffAttributeValue }))
			: [];
		viewData.degreeChips = Array.isArray(httpData.qualifications)
			? httpData.qualifications.map(qualification => ({ id: qualification.idInt, value: qualification.degree }))
			: [];
		viewData.employmentStartDate = httpData.activeStartDT;
		viewData.employmentEndDate = httpData.activeEndDT;
		viewData.status = httpData.status;

		if (httpData.medicalPartyType) {
			viewData.medicalPartyTypeId = httpData.medicalPartyType.idInt;
			viewData.medicalPartyTypeLabel = httpData.medicalPartyType.label;
		}
		if (httpData.nonMedicalPartyType) {
			viewData.nonMedicalPartyTypeId = httpData.nonMedicalPartyType.idInt;
			viewData.nonMedicalPartyTypeLabel = httpData.nonMedicalPartyType.label;
		}
		viewData.professionalNumber = httpData.professionalNumber;
		viewData.departments = httpData.departments;
		viewData.staffPostions = Array.isArray(httpData.staffPostions)
			? httpData.staffPostions.map(positions => StaffAssignViewModel.mapFromHttpModel(positions))
			: [];

		viewData.loginLocation = httpData.relationLoadedAppUser?.loginLocation ?? null;
		return viewData;
	}
}

export class StaffBasicInfoViewModel extends Person implements IConcurrencyRequest {
	staffId: string;
	profilePicDocIdUlid: string;
	organizationIdUlid: string;
	personDetailIdUlid: string;
	organizationStaffTypeId: number;
	medicalPartyTypeId: number;
	nonMedicalPartyTypeId: number;
	professionalNumber: string;
	bloodGroupId: number;
	bloodGroupValue: string;
	rhFactorId: number;
	rhFactorValue: string;
	dob: string;
	genderId: number;
	genderValue: string;
	nationalityId: number;
	nationalityValue: string;
	otherNationalityLabel: string;
	ethnicityId: number;
	ethnicityValue: string;
	religionId: number;
	religionValue: string;
	email: string;
	updatedAt?: string;
	recordVersion: number | undefined;
	personDetailRecordVersion: number | undefined;
	isMedicalParty: boolean;
	contactDetails: StaffContactPersonViewModel;
	emergencyContactDetails: Array<RelativeContactPersonViewModel>;
	override addresses: Array<AddressViewModel>;
	status: boolean;
	staffPostions: StaffAssignViewModel[];
	note: string;

	static mapFromHttpModel(httpData: IStaffBasicInfo): StaffBasicInfoViewModel {
		let viewData = new StaffBasicInfoViewModel();
		viewData.idUlid = httpData.idUlid;
		viewData.staffId = httpData.staffId;
		if (httpData.staffPersonDetail) {
			const personDetail = Person.mapFromPersonDetail(httpData.staffPersonDetail);
			viewData = { ...personDetail, ...viewData };
			if (httpData.staffPersonDetail.bloodGroup) {
				viewData.bloodGroupId = httpData.staffPersonDetail.bloodGroup.idInt;
				viewData.bloodGroupValue = httpData.staffPersonDetail.bloodGroup.label;
			}
			if (httpData.staffPersonDetail.rhFactor) {
				viewData.rhFactorId = httpData.staffPersonDetail.rhFactor.idInt;
				viewData.rhFactorValue = httpData.staffPersonDetail.rhFactor.label;
			}
			viewData.dob = httpData.staffPersonDetail.Dob || httpData.staffPersonDetail.dob;
			if (httpData.staffPersonDetail.gender) {
				viewData.genderId = httpData.staffPersonDetail.gender.idInt;
				viewData.genderValue = httpData.staffPersonDetail.gender.label;
			}
			if (httpData.staffPersonDetail.nationality) {
				viewData.nationalityId = httpData.staffPersonDetail.nationality.idInt;
				viewData.nationalityValue = httpData.staffPersonDetail.nationality.label;
			}
			viewData.otherNationalityLabel = httpData.staffPersonDetail.otherNationalityLabel;
			if (httpData.staffPersonDetail.ethnicity) {
				viewData.ethnicityId = httpData.staffPersonDetail.ethnicity.idInt;
				viewData.ethnicityValue = httpData.staffPersonDetail.ethnicity.label;
			}
			if (httpData.staffPersonDetail.religion) {
				viewData.religionId = httpData.staffPersonDetail.religion.idInt;
				viewData.religionValue = httpData.staffPersonDetail.religion.label;
			}
			viewData.personDetailRecordVersion = httpData.staffPersonDetail.recordVersion;
		}
		viewData.profilePicDocIdUlid = httpData.profilePicDocIdUlid;
		viewData.organizationIdUlid = httpData.organizationIdUlid;
		viewData.personDetailIdUlid = httpData.personDetailIdUlid;
		if (httpData.organizationStaffType) {
			viewData.organizationStaffTypeId = httpData.organizationStaffType.idInt;
		}
		if (httpData.medicalPartyType) {
			viewData.medicalPartyTypeId = httpData.medicalPartyType.idInt;
		}
		if (httpData.nonMedicalPartyType) {
			viewData.nonMedicalPartyTypeId = httpData.nonMedicalPartyType.idInt;
		}
		viewData.isMedicalParty = !!viewData.medicalPartyTypeId;
		viewData.employmentNo = httpData.employmentNo;
		viewData.professionalNumber = httpData.professionalNumber;
		viewData.contactDetails = httpData.contactDetails
			? StaffContactPersonViewModel.mapFromHttpModel(httpData.contactDetails)
			: new StaffContactPersonViewModel();
		viewData.emergencyContactDetails = Array.isArray(httpData.emergencyContactDetails)
			? httpData.emergencyContactDetails.map(emergencyContact =>
					RelativeContactPersonViewModel.mapFromHttpModel(emergencyContact)
			  )
			: [];
		viewData.addresses = Array.isArray(httpData.addresses)
			? httpData.addresses.map(address => AddressViewModel.mapFromHttpModel(address))
			: [];
		viewData.updatedAt = httpData.updatedAt;
		viewData.recordVersion = httpData.recordVersion;
		viewData.status = httpData.status;
		viewData.staffPostions = Array.isArray(httpData.staffPostions)
			? httpData.staffPostions.map(positions => StaffAssignViewModel.mapFromHttpModel(positions))
			: [];
		viewData.note = httpData.note;
		return viewData;
	}
}

export class StaffIdentificationViewModel extends ConcurrencyRequest {
	idUlid: string;
	identifications: Array<IdentificationViewModel>;
	registrations: Array<StaffRegistrationViewModel>;

	static mapFromHttpModel(httpData: IStaffIdentificationInfo): StaffIdentificationViewModel {
		const viewData = new StaffIdentificationViewModel();
		viewData.idUlid = httpData.idUlid;
		viewData.identifications = isArray(httpData.identifications)
			? httpData.identifications.map(item => IdentificationViewModel.mapFromHttpModel(item))
			: [];
		viewData.registrations = Array.isArray(httpData.registrations)
			? httpData.registrations.map(registration => StaffRegistrationViewModel.mapFromHttpModel(registration))
			: [];
		return viewData;
	}
}

export class StaffRegistrationViewModel extends ConcurrencyRequest {
	idUlid: string;
	number: string;
	title: string;
	documents: Array<IAttachment>;
	images: Array<SwiperItemViewModel>;

	static mapFromHttpModel(httpData: IStaffRegistrationInfo): StaffRegistrationViewModel {
		const viewData = new StaffRegistrationViewModel();
		viewData.idUlid = httpData.idUlid;
		viewData.number = httpData.number;
		viewData.title = httpData.title;
		viewData.documents = Array.isArray(httpData.documents) ? httpData.documents : [];
		if (httpData.documents.length) {
			viewData.images = httpData.documents.map(doc => SwiperItemViewModel.mapFromHttpModel(doc));
		}
		viewData.updatedBy = httpData.updatedBy;
		viewData.updatedAt = httpData.updatedAt as string;
		viewData.recordVersion = httpData.recordVersion;
		return viewData;
	}
}

export class StaffQualificationViewModel extends ConcurrencyRequest {
	idUlid: string;
	certificates: Array<CertificateViewModel>;
	qualifications: Array<QualificationViewModel>;

	static mapFromHttpModel(httpData: IStaffQualificationInfo): StaffQualificationViewModel {
		const viewData = new StaffQualificationViewModel();
		viewData.idUlid = httpData.idUlid;
		viewData.certificates = Array.isArray(httpData.certificates)
			? httpData.certificates.map(certificate => CertificateViewModel.mapFromHttpModel(certificate))
			: [];
		viewData.qualifications = Array.isArray(httpData.qualifications)
			? httpData.qualifications.map(qualification => QualificationViewModel.mapFromHttpModel(qualification))
			: [];
		return viewData;
	}
}

export class StaffAssignViewModel implements IConcurrencyRequest {
	idUlid: string;
	institutionType: number;
	institutionId: string;
	entityName: string;
	institutionTypeLabel: string;
	institutionName: string;
	affiliationChips: IChipSet[];
	affiliation: Array<IStaffAssignType>;
	departments: Array<IDepartment>;
	departmentsChips: IChipSet[];
	departmentsChipsFiltered: IChipSet[];
	positionChips: IChipSet[];
	position: Array<IStaffAssignType>;
	specializationChips: IChipSet[];
	specialization: Array<IStaffAssignType>;
	levelChips: IChipSet[];
	level: Array<IStaffAssignType>;
	staffWorkType: number;
	staffWorkTypeValue: string;
	workStartDate: string;
	note: string;
	recordVersion: number | undefined;
	updatedAt?: string;
	updatedBy?: IRecordedBy;
	departmentId?: string;
	preferredLocStatus: boolean;
	preferredLocation: {};
	queueSlot?: number | null;
	stationQueueIdUlid?: string | null;

	static mapFromHttpModel(httpData: IStaffAssign): StaffAssignViewModel {
		const viewData = new StaffAssignViewModel();
		viewData.idUlid = httpData.idUlid;
		viewData.institutionType = httpData.msoType?.idInt;
		viewData.institutionTypeLabel = httpData.msoType?.label;
		viewData.institutionId = httpData.msoIdUlid;
		viewData.institutionName = httpData.msoTitle;
		viewData.affiliation = Array.isArray(httpData.affiliations) ? httpData.affiliations : [];
		viewData.departments = Array.isArray(httpData.departments) ? httpData.departments : [];
		viewData.position = Array.isArray(httpData.positions) ? httpData.positions : [];
		viewData.specialization = Array.isArray(httpData.specializations) ? httpData.specializations : [];
		viewData.level = Array.isArray(httpData.levels) ? httpData.levels : [];
		viewData.affiliationChips = Array.isArray(httpData.affiliations)
			? httpData.affiliations.map(affiliation => ({
					id: affiliation.idUlid,
					value: affiliation.staffAttributeValue
			  }))
			: [];
		viewData.departmentsChips = Array.isArray(httpData.departments)
			? httpData.departments.map(department => ({
					id: department.idUlid,
					value: department.title
			  }))
			: [];
		viewData.departmentsChipsFiltered = Array.isArray(httpData.departments)
			? httpData.departments
					.filter(_x => _x.idUlid === httpData.MsoDeptIdUlid)
					.map(department => ({
						id: department.idUlid,
						value: department.title
					}))
			: [];
		viewData.positionChips = Array.isArray(httpData.positions)
			? httpData.positions.map(position => ({
					id: position.idUlid,
					value: position.staffAttributeValue
			  }))
			: [];
		viewData.specializationChips = Array.isArray(httpData.specializations)
			? httpData.specializations.map(specialization => ({
					id: specialization.idUlid,
					value: specialization.staffAttributeValue
			  }))
			: [];
		viewData.levelChips = Array.isArray(httpData.levels)
			? httpData.levels.map(levels => ({
					id: levels.idUlid,
					value: levels.staffAttributeValue
			  }))
			: [];

		if (httpData.staffWorkType) {
			viewData.staffWorkType = httpData.staffWorkType.idInt;
			viewData.staffWorkTypeValue = httpData.staffWorkType.label;
		}
		viewData.workStartDate = httpData.workStartDate;
		viewData.note = httpData.note;
		viewData.updatedAt = httpData.updatedAt;
		viewData.updatedBy = httpData.updatedBy;
		viewData.recordVersion = httpData.recordVersion;
		viewData.departmentId = httpData.MsoDeptIdUlid;
		viewData.preferredLocStatus = !!httpData.PreferredLocationStatus;
		viewData.preferredLocation = httpData.PreferredLocation;
		viewData.queueSlot = httpData.queueSlot;
		viewData.stationQueueIdUlid = httpData.stationQueueIdUlid;
		return viewData;
	}
}
