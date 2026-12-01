import { MedicalRecordStatusEnum } from "@shared/enums/medical-record-doc-status.enum";
import { getMedicalRecordStatusColorV2 } from "@shared/functions/medical-record-utility.function";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IPatientContactDetails } from "@shared/models/interfaces/http/IPatient";
import { IPersonDetail, IPersonMinified } from "@shared/models/interfaces/http/IPersonDetail";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

import { AddressViewModel } from "./address.view";
import { MedicalRecordViewModel } from "./medical-record.view";
import { IPatientDetails } from "../interfaces/http/IAdmitRequest";

export class Person {
	id: string;
	idUlid: string;
	firstName: string;
	firstName_th: string;
	middleName: string;
	middleName_th: string;
	lastName: string;
	lastName_th: string;
  generalAppearance: string;
	personTitle: IMasterData;
	dateOfBirth: string;
	contactPersonDetails: IPatientContactDetails;
	isEnglishPrimaryLang: boolean;
	avatarSrc: string;
	profilePicPath?: string;
	employmentNo: string;
	licenseNo: string | null;
	roleOrPosition: string;
	addresses: AddressViewModel[];
	//For duplicate id validation we use app-person and response from BE is IPersonMinified so added this keys
	passport: string;
	citizenId: string;
	nonThaiId: string;
	specialty: string;
	isConcealPatient: boolean;

	// medicalRecord Status
	medRecordStatusId: number;
	medRecordStatusLabel: string;
	occupation: string;
	medRecordStatusColor: StatusEnum;
	professionalNo?: string;
	employeeId: string;
  employerInformation: string;
  typesOfEmployers: IMasterData;
  registeredUnit: string;
	deceasedOn: string | null;

	static mapFromMinifiedPatientDetails(httpData: IPersonMinified) {
		const viewData = new Person();
		viewData.idUlid = httpData?.idUlid;
		viewData.firstName = httpData?.firstName;
		viewData.firstName_th = httpData?.firstName_th;
		viewData.middleName = httpData?.middleName;
		viewData.occupation = httpData?.occupation;
		viewData.middleName_th = httpData?.middleName_th;
		viewData.lastName = httpData?.lastName;
    viewData.generalAppearance = httpData?.generalAppearance;
		viewData.dateOfBirth = httpData?.dob;
		viewData.contactPersonDetails = httpData?.contactDetails;
		viewData.lastName_th = httpData?.lastName_th;
		viewData.personTitle = httpData?.personTitle;
		viewData.avatarSrc = httpData?.profilePicPath;
		viewData.addresses = httpData?.addresses
			? httpData?.addresses.map(item => AddressViewModel.mapFromHttpModel(item))
			: [];
		viewData.passport = httpData?.passport;
		viewData.citizenId = httpData?.citizenId;
		viewData.nonThaiId = httpData?.nonThaiId;
		viewData.employmentNo = httpData?.employmentNo;
		viewData.roleOrPosition = httpData?.roleOrPosition;
		viewData.licenseNo = httpData?.licenseNo || null;
		viewData.professionalNo = httpData?.professionalNo;
		viewData.isConcealPatient = httpData?.isConcealPatient;
		viewData.employeeId = httpData?.employeeId;
    viewData.employerInformation = httpData?.employerInformation;
    viewData.typesOfEmployers = httpData?.typesOfEmployers;
    viewData.registeredUnit = httpData?.registeredUnit;
		viewData.specialty = httpData?.specialty;
		if (httpData?.medicalRecordDocStatus) {
			viewData.medRecordStatusId = httpData?.medicalRecordDocStatus.idInt;
			viewData.medRecordStatusLabel = httpData?.medicalRecordDocStatus.label;
			viewData.medRecordStatusColor = getMedicalRecordStatusColorV2(
				viewData?.medRecordStatusLabel as MedicalRecordStatusEnum
			);
		}
		return viewData;
	}

	static mapFromPersonDetail(httpData: IPersonDetail, deceasedOn: string | null = null): Person {
		const viewData = new Person();
		viewData.idUlid = httpData?.idUlid;
		viewData.firstName = httpData.firstName;
		viewData.firstName_th = httpData.firstName_th;
		viewData.middleName = httpData.middleName;
		viewData.middleName_th = httpData.middleName_th;
		viewData.lastName = httpData.lastName;
		viewData.lastName_th = httpData.lastName_th;
    viewData.generalAppearance = httpData?.generalAppearance;
		viewData.personTitle = httpData.personTitle;
		viewData.isEnglishPrimaryLang = httpData.isEnglishPrimaryLang;
		viewData.avatarSrc = httpData.profilePicPath;
		viewData.isConcealPatient = httpData?.isConcealPatient;
		if (httpData.medicalRecordDocStatus) {
			viewData.medRecordStatusId = httpData.medicalRecordDocStatus.idInt;
			viewData.medRecordStatusLabel = httpData.medicalRecordDocStatus.label;
			viewData.medRecordStatusColor = getMedicalRecordStatusColorV2(
				viewData.medRecordStatusLabel as MedicalRecordStatusEnum
			);
		}
    viewData.employerInformation = httpData?.employerInformation;
    viewData.typesOfEmployers = httpData?.typesOfEmployers;
    viewData.registeredUnit = httpData?.registeredUnit;
		viewData.deceasedOn = deceasedOn;

		return viewData;
	}

	static mapFromJavaPersonDetail(httpData: IPatientDetails) {
		const viewData = new Person();

		viewData.idUlid = httpData?.id_ulid;

		viewData.firstName = httpData?.person_detail?.first_name;
		viewData.middleName = httpData?.person_detail?.middle_name;
		viewData.lastName = httpData?.person_detail?.last_name;

		viewData.firstName_th = httpData?.person_detail?.translation_detail?.first_name;
		viewData.middleName_th = httpData?.person_detail?.translation_detail?.middle_name;
		viewData.lastName_th = httpData?.person_detail?.translation_detail?.last_name;

		viewData.personTitle = httpData?.person_detail?.person_title;
		viewData.profilePicPath = httpData?.person_detail?.profilepicdocid_ulid?.path;

		return viewData;
	}
}

export class PersonMinified {
	idUlid: string;
	id: string;
	firstName: string;
	firstName_th: string;
	middleName: string;
	middleName_th: string;
	lastName: string;
	lastName_th: string;
  generalAppearnce: string;
	personTitle: IMasterData;
	dateOfBirth: string;
	contactPersonDetails: IPatientContactDetails;
	isEnglishPrimaryLang: boolean;
	avatarSrc: string;
	profilePicPath?: string;
	// for medical record management
	ipdMedicalRecordDoc: MedicalRecordViewModel;
	opdMedicalRecordDoc: MedicalRecordViewModel;
	ipdStatusId: number;
	ipdStatusLabel: string;
	ipdStatusColor: StatusEnum;
	opdStatusId: number;
	opdStatusLabel: string;
	opdStatusColor: StatusEnum;
	citizenId: string;
	employeeId: string;
  employerInformation:string;
  typesOfEmployers: IMasterData;
  registeredUnit: string;
  note:string;

	static mapFromPersonDetail(httpData: IPersonDetail): PersonMinified {
		const viewData = new PersonMinified();
		viewData.idUlid = httpData?.idUlid;
		viewData.id = httpData?.id;
		viewData.firstName = httpData.firstName;
		viewData.firstName_th = httpData.firstName_th;
		viewData.middleName = httpData.middleName;
		viewData.middleName_th = httpData.middleName_th;
		viewData.lastName = httpData.lastName;
		viewData.lastName_th = httpData.lastName_th;
    viewData.generalAppearnce = httpData?.generalAppearance;
		viewData.personTitle = httpData.personTitle;
		viewData.isEnglishPrimaryLang = httpData.isEnglishPrimaryLang;
		viewData.avatarSrc = httpData.profilePicPath;
		viewData.citizenId = httpData?.citizenId;
		viewData.employeeId = httpData?.employeeId;
    viewData.employerInformation = httpData?.employerInformation;
    viewData.typesOfEmployers = httpData?.typesOfEmployers;
    viewData.registeredUnit = httpData.registeredUnit;
		if (httpData?.ipdMedicalRecordDocStatus) {
			viewData.ipdStatusId = httpData.ipdMedicalRecordDocStatus.idInt;
			viewData.ipdStatusLabel = httpData.ipdMedicalRecordDocStatus.label;
			viewData.ipdStatusColor = getMedicalRecordStatusColorV2(viewData.ipdStatusLabel as MedicalRecordStatusEnum);
		}
		if (httpData?.ipdMedicalRecordDoc) {
			viewData.ipdMedicalRecordDoc = MedicalRecordViewModel.mapFromHttpModel(httpData.ipdMedicalRecordDoc);
      viewData.note = httpData?.ipdMedicalRecordDoc?.note;
		}
		if (httpData?.opdMedicalRecordDocStatus) {
			viewData.opdStatusId = httpData.opdMedicalRecordDocStatus.idInt;
			viewData.opdStatusLabel = httpData.opdMedicalRecordDocStatus.label;
			viewData.opdStatusColor = getMedicalRecordStatusColorV2(viewData.opdStatusLabel as MedicalRecordStatusEnum);
      viewData.note = httpData?.opdMedicalRecordDoc?.note;
		}
		if (httpData?.opdMedicalRecordDoc) {
			viewData.opdMedicalRecordDoc = MedicalRecordViewModel.mapFromHttpModel(httpData.opdMedicalRecordDoc);
		}
		return viewData;
	}
}
