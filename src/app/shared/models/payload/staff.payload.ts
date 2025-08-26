import { formatDate } from "@shared/functions/date.functions";
import { AddressFormModel } from "@shared/models/forms/address.form";
import { CertificateFormModel } from "@shared/models/forms/certificate.form";
import { RelativeContactPersonFormModel, StaffContactPersonFormModel } from "@shared/models/forms/contact-person.form";
import { ContactTypeFormModel } from "@shared/models/forms/contact-type.form";
import { IdentificationFormModel } from "@shared/models/forms/identification.form";
import { QualificationFormModel } from "@shared/models/forms/qualification.form";
import {
	StaffAssignFormModel,
	StaffBasicInfoFormModel,
	StaffRegistrationFormModel
} from "@shared/models/forms/staff.form";
import { IDeletableEntity } from "@shared/models/interfaces/base/IBase";
import { AddressPayload } from "@shared/models/payload/address.payload";
import { CertificatePayload } from "@shared/models/payload/certificate.payload";
import { ConcurrencyPayload } from "@shared/models/payload/concurrency.payload";
import { RelativeContactPersonPayload, StaffContactPersonPayload } from "@shared/models/payload/contact-person.payload";
import { IdentificationPayload } from "@shared/models/payload/identification.payload";
import { QualificationPayload } from "@shared/models/payload/qualification.payload";
import { StaffBasicInfoViewModel } from "@shared/models/view/staff.view";
import { IStaffAssignCustomItem } from "../interfaces/http/IStaff";

export class StaffPayload extends ConcurrencyPayload {
	staffIdUlid: string | null;
	profilePicDocIdUlid: string | null;
	staffId: string | null;
	initial: number | null;
	firstName: string | null;
	middleName: string | null;
	lastName: string | null;
	firstName_th: string | null;
	middleName_th: string | null;
	lastName_th: string | null;
	professionalNumber: string | null;
	dob: string | null;
	nationality: number | null;
	otherNationalityLabel: string | null;
	gender: number | null;
	religion: number | null;
	ethnicity: number | null;
	bloodGroup: number | null;
	rhFactor: number | null;
	organizationStaffType: number | null;
	medicalPartyType: number | null;
	nonMedicalPartyType: number | null;
	contactDetails: StaffContactPersonPayload;
	emergencyContactDetails: IDeletableEntity<RelativeContactPersonPayload, string>;
	addresses: IDeletableEntity<AddressPayload, string>;
  note: string | null;

	static mapFromFormModel(formData: StaffBasicInfoFormModel, isMedicalParty: boolean): StaffPayload {
		const payload = new StaffPayload();
		payload.staffIdUlid = formData.idUlid;
		payload.profilePicDocIdUlid = formData.logoDocIdUlid ? formData.logoDocIdUlid.idUlid : null;
		payload.staffId = formData.staffId;
		payload.initial = formData.titleEn;
		payload.firstName = formData.firstNameEn;
		payload.middleName = formData.middleNameEn;
		payload.lastName = formData.lastNameEn;
		payload.firstName_th = formData.firstNameTh;
		payload.middleName_th = formData.middleNameTh;
		payload.lastName_th = formData.lastNameTh;
		if (formData.professionalNumber) {
			payload.professionalNumber = formData.professionalNumber;
		}
		payload.dob = formData.dateOfBirth ? formatDate(formData.dateOfBirth as string) : null;
		payload.nationality = formData.nationality;
		payload.otherNationalityLabel = formData.otherNationalityLabel;
		payload.gender = formData.administrativeSex;
		payload.religion = formData.religion;
		payload.ethnicity = formData.ethnicity;
		payload.bloodGroup = formData.bloodGroup;
		payload.rhFactor = formData.rhFactor;
		payload.organizationStaffType = formData.organizationStaffType;
		payload.medicalPartyType = isMedicalParty ? formData.staffType : null;
		payload.nonMedicalPartyType = !isMedicalParty ? formData.staffType : null;
		payload.recordVersion = formData.recordVersion;
		return payload;
	}

	static mapFromViewModel(viewData: StaffBasicInfoViewModel): StaffPayload {
		const payload = new StaffPayload();
		payload.staffIdUlid = viewData.idUlid;
		payload.profilePicDocIdUlid = viewData.profilePicDocIdUlid;
		payload.staffId = viewData.staffId;
		payload.initial = viewData.personTitle?.idInt;
		payload.firstName = viewData.firstName;
		payload.middleName = viewData.middleName;
		payload.lastName = viewData.lastName;
		payload.firstName_th = viewData.firstName_th;
		payload.middleName_th = viewData.middleName_th;
		payload.lastName_th = viewData.lastName_th;
		if (viewData.professionalNumber) {
			payload.professionalNumber = viewData.professionalNumber;
		}
		payload.dob = viewData.dob ? formatDate(viewData.dob as string) : null;
		payload.nationality = viewData.nationalityId;
		payload.otherNationalityLabel = viewData.otherNationalityLabel;
		payload.gender = viewData.genderId;
		payload.religion = viewData.religionId;
		payload.ethnicity = viewData.ethnicityId;
		payload.bloodGroup = viewData.bloodGroupId;
		payload.rhFactor = viewData.rhFactorId;
		payload.organizationStaffType = viewData.organizationStaffTypeId;
		payload.medicalPartyType = viewData.isMedicalParty ? viewData.medicalPartyTypeId : null;
		payload.nonMedicalPartyType = !viewData.isMedicalParty ? viewData.nonMedicalPartyTypeId : null;
		payload.recordVersion = viewData.recordVersion;
		return payload;
	}

	mapContactDetails(
		contact: StaffContactPersonFormModel,
		addedPhoneNumbers: ContactTypeFormModel[],
		addedSocialMedia: ContactTypeFormModel[]
	) {
		this.contactDetails = StaffContactPersonPayload.mapFromFormModel(contact, addedPhoneNumbers, addedSocialMedia);
	}

	mapEmergencyContactDetails(emergencyContact: RelativeContactPersonFormModel[], deletedItems: string[]) {
		this.emergencyContactDetails = {
			items: emergencyContact.map(emergencyContact => RelativeContactPersonPayload.mapFromFormModel(emergencyContact)),
			deletedItems: deletedItems || []
		};
	}

	mapAddresses(addresses: AddressFormModel[], deletedItems: string[]) {
		this.addresses = {
			items: addresses.map(address => AddressPayload.mapFromFormModel(address)),
			deletedItems: deletedItems || []
		};
	}
}

export class StaffIdentificationPayload {
	identifications: IDeletableEntity<IdentificationPayload, string>;
	registrations: IDeletableEntity<StaffRegistrationPayload, string>;

	mapIdentification(identifications: IdentificationFormModel[],deletedItems: string[]) {
		this.identifications = {
			items: identifications.map(identification => IdentificationPayload.mapFromFormModel(identification)),
			deletedItems: deletedItems || []
		};
	}

	deleteIdentification(identificationId: string) {
		this.identifications = {
			deletedItems: [identificationId],
			items: []
		};
	}

	mapRegistration(registration: StaffRegistrationFormModel[],deletedItems: string[]) {
		this.registrations = {
			items: Array.isArray(registration) ? registration.map(reg => StaffRegistrationPayload.mapFromFormModel(reg)) : [],
			deletedItems: deletedItems || []
		};
	}

	deleteRegistration(registrationId: string) {
		this.registrations = {
			items: [],
			deletedItems: [registrationId]
		};
	}

	static mapFromFormModel(
		identification: IdentificationFormModel,
		registration: StaffRegistrationFormModel[]
	): StaffIdentificationPayload {
		const payload = new StaffIdentificationPayload();
		payload.identifications = { items: [IdentificationPayload.mapFromFormModel(identification)], deletedItems: [] };
		payload.registrations = {
			items: Array.isArray(registration) ? registration.map(reg => StaffRegistrationPayload.mapFromFormModel(reg)) : [],
			deletedItems: []
		};
		return payload;
	}
}

export class StaffRegistrationPayload extends ConcurrencyPayload {
	idUlid: string | null;
	number: string | null;
	title: string | null;
	documents: IDeletableEntity<string, string>;

	static mapFromFormModel(formData: StaffRegistrationFormModel): StaffRegistrationPayload {
		const payload = new StaffRegistrationPayload();
		payload.idUlid = formData.idUlid;
		payload.number = formData.number;
		payload.title = formData.title;
		payload.documents = {
			items: formData.addedRegistration || [],
			deletedItems: formData.deletedRegistration || []
		};
		payload.recordVersion = formData.recordVersion;
		return payload;
	}
}

export class StaffQualificationPayload extends ConcurrencyPayload {
	idUlid: string;
	qualifications: IDeletableEntity<QualificationPayload, number>;
	certificates: IDeletableEntity<CertificatePayload, string>;

	mapQualification(qualifications: QualificationFormModel[], deletedItems: number[]) {
		this.qualifications = {
			items: Array.isArray(qualifications)
				? qualifications.map(qualification => QualificationPayload.mapFromFormModel(qualification))
				: [],
			deletedItems: deletedItems || []
		};
	}

	mapCertificates(certificates: CertificateFormModel[], deletedItems: string[]) {
		this.certificates = {
			items: Array.isArray(certificates)
				? certificates.map(certificate => CertificatePayload.mapFromFormModel(certificate))
				: [],
			deletedItems: deletedItems || []
		};
	}
}

export class StaffAssignPayload extends ConcurrencyPayload {
	idUlid: string | null;
	orgStaffType: number;
	staffWorkType: number;
	medicalPartyType: number;
	nonMedicalPartyType: number;
	workStartDate: string | null;
	note: string;
	msoIdUlid: string;
	departments: IDeletableEntity<string, string>;
	affiliations: IDeletableEntity<string, string> | IStaffAssignCustomItem;
	positions: IDeletableEntity<string, string> | IStaffAssignCustomItem;
	levels: IDeletableEntity<string, string> | IStaffAssignCustomItem;
	specializations: IDeletableEntity<string, string>;

	static mapFromFormModel(formData: StaffAssignFormModel): StaffAssignPayload {
		const payload = new StaffAssignPayload();
		payload.idUlid = formData.idUlid;
		payload.orgStaffType = formData.orgStaffType as number;
		payload.staffWorkType = formData.employmentMsoTypeId;
		payload.medicalPartyType = formData.medicalPartyType as number;
		payload.nonMedicalPartyType = formData.nonMedicalPartyType as number;
		payload.workStartDate = formData.workStartDate ? formatDate(formData.workStartDate as string) : null;
		payload.note = formData.note;
		payload.msoIdUlid = formData.institution;
		payload.departments = { items: formData.departments || [], deletedItems: formData.deletedDepartments || [] };
		payload.affiliations = {
			items: formData.affiliation || [],
			deletedItems: formData.deletedAffiliations || []
		};
		payload.positions = {
			items: formData.position || [],
			deletedItems: formData.deletedPosition || []
		};
		payload.levels = {
			items: formData.level || [],
			deletedItems: formData.deletedLevels || []
		};
		payload.specializations = {
			items: formData.specializations || [],
			deletedItems: formData.deletedSpecializations || []
		};
		payload.recordVersion = formData.recordVersion;

    if(formData.affiliationText && formData.positionText && formData.levelText){
      payload.affiliations = {
        companyItems: formData.affiliationText
      };

      payload.positions = {
        companyItems: formData.positionText
      };

      payload.levels = {
        companyItems: formData.levelText
      };
    }
		return payload;
	}
}
