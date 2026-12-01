import { isArray } from "lodash";

import { PaymentTypeEnum } from "@shared/enums/payment-type.enum";
import { concatDateTime, convertTo24Hour, formatDateTime, getCurrentDateTime } from "@shared/functions/date.functions";
import { getFullName, getName } from "@shared/functions/translation.functions";
import { isNullOrUndefined, sortCollection } from "@shared/functions/utility.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { ProgressStatus } from "@shared/models/computed-classes/progress-status";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { IChangedData } from "@shared/models/interfaces/http/ILog";
import {
	IPatient,
	IPatientContactDetails,
	IPatientContactNumbers,
	IPatientDocument,
	IPatientPregnancyDetail,
	IProfileLevelPatientData
} from "@shared/models/interfaces/http/IPatient";
import { IPersonDetail } from "@shared/models/interfaces/http/IPersonDetail";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { AddressViewModel } from "@shared/models/view/address.view";
import { RelativeContactPersonViewModel } from "@shared/models/view/contact-person.view";
import { SwiperItemViewModel } from "@shared/models/view/image-swiper.view";
import { Person } from "@shared/models/view/person.view";
import { IChipSet } from "@ui/chips/chips.interfaces";

import { ICardDetail, IPatientPaymentMethod, ISelfPayMode } from "../interfaces/http/IPaymentTypes";

export class PatientViewModel extends Person {
	patientId: string;
	patientFullName: string;
	alertNoteCount: number;
	paymentType: Array<string>;
	paymentTypeChips: IChipSet[];
	paymentPlanChips: IChipSet[];
	dob: string;
	doctorUlid: string;
	doctorName: string;
	patientStatus: string;
	patientStatusId: number;
	note: string;
	patientStatusNote: string;
	relativeDetails: RelativeContactPersonViewModel[];
	branchEmployee: string;
	employeePosition: string;
	latestVisitNo: string;
	registrationNote: string;
	appointmentType: string;
	appointmentId: string;
	appointmentTime: string;
	nurseStation: string;
	billingCodeId: number | null;
	billingCodeValue: string;
	orgPatientBillingCodeTitle: string;
	address: AddressViewModel[];
	patientDocuments: Array<PatientDocumentViewModel>;
	patientPaymentMethods: Array<PatientMedBenefitViewModel>; //Array<PatientMedBenefitViewModel>;
	masPatientBillingCode: number | null;
	planList?: Array<string>;
	createdAt: string;
	profilePicDocIdUlid: string;
	isBirthdayUnknown: boolean;
	dod: string;
	dobTime: string;
	deathTime: string;
	ethnicityId: number;
	ethnicityValue: string;
	maritalStatusValue: string;
	maritalStatusId: number;
	email: string;
	mobileCountryCode: string;
	mobile: string;
	nationalityId: number;
	nationalityValue: string;
	genderId: number;
	gender: string;
	religionId: number;
	religionValue: string;
	bloodGroupId: number;
	rhFactorId: number;
	bloodGroupValue: string;
	rhFactorValue: string;
	title: string;
	titleId: number;
	hasAllergy: boolean | null;
	hasChronicDisease: boolean | null;
	isPregnant: boolean | null;
	patientHealthStatus: { hasAllergyAsked: boolean; hasChronicDiseaseAsked: boolean; isPregnantAsked: boolean };
	profileLevelPatientData: ProfileLevelPatientDataViewModel;
	phoneNumberWithCountryCode: string;
	recordVersion?: number;
	updatedBy: IRecordedBy;
	updatedAt: string;
	isAllergyNotKnown: boolean;
	//required form merged patient
	hasMerged: boolean;
	contactDetails: PatientContactDetailViewModel;
	contactNumber: string | null;
	primaryContactWithCountryCode: string;
	mergePatientUpdatedBy: Person;
	mergePatientUpdatedAt: string;
	patientVisitIdUlid: string | null;
	patientVisit: {
		admissionNo: number | null;
		admitRequestId: number | null;
		id: string | null;
		idUlid: string | null;
	} | null;
	age: string; // to show age in merge patient
	isDeleting: boolean; // to show loade while deleting patient
	changedKeys?: string[]; // used in merge patient
	patientRegistrationStatus: string | null;
	msoIdUlid: string;
	tempHn: string | null;
	patientFullNameTH: string;
	patientFullNameEN: string;

	static mapFromHttpModel(httpData: IPatient): PatientViewModel {
		let viewData = new PatientViewModel();
		viewData.idUlid = httpData.idUlid;
		viewData.patientId = httpData.id;
		viewData.occupation = httpData.occupation;
		if (httpData.patientStatus) {
			viewData.patientStatus = httpData.patientStatus.label;
			viewData.patientStatusId = httpData.patientStatus.idInt;
		}
		viewData.registrationNote = httpData.note;
		viewData.employeeId = httpData.employeeId;
		if (httpData.patientStatusRecordedBy) {
			viewData.doctorUlid = httpData.patientStatusRecordedBy.idUlid;
			viewData.doctorName = getName(
				httpData?.patientStatusRecordedBy?.initial || "",
				httpData?.patientStatusRecordedBy?.firstName || "",
				httpData?.patientStatusRecordedBy?.lastName || ""
			);
		}
		viewData.hasMerged = httpData?.hasMergedPatient;
		viewData.patientStatusNote = httpData.patientStatusNote;
		viewData.billingCodeId = httpData.masPatientBillingCodeId;
		if (httpData.patientPersonDetail?.contactDetails) {
			viewData.contactDetails = PatientContactDetailViewModel.mapFromHttpModel(
				httpData.patientPersonDetail.contactDetails
			);
		}
		if (httpData.patientPersonDetail?.contactDetails?.contactNumbers?.length) {
			const priorityContact = httpData.patientPersonDetail?.contactDetails?.contactNumbers.find(
				item => item.isPriorityContact
			);
			if (priorityContact) {
				viewData.primaryContactWithCountryCode = `${priorityContact.countryCode} ${priorityContact.phoneNumber}`;
				viewData.contactNumber = priorityContact.phoneNumber;
			} else {
				viewData.contactNumber = httpData.patientPersonDetail?.contactDetails?.contactNumbers[0].phoneNumber;
			}
		} else {
			viewData.contactNumber = null;
		}

		if (httpData.masPatientBillingCode) {
			viewData.billingCodeValue = httpData.masPatientBillingCode.code_id;
			viewData.orgPatientBillingCodeTitle = httpData.masPatientBillingCode.english_name;
		}
		viewData.patientPaymentMethods = Array.isArray(httpData.patientPaymentMethods)
			? sortCollection(
					httpData.patientPaymentMethods.map(items => PatientMedBenefitViewModel.mapFromHttpModel(items)),
					"paymentPriority"
			  )
			: [];
		//viewData.patientPaymentMethods = httpData.patientPaymentMethods;
		viewData.planList = [];
		viewData.patientPaymentMethods.map(item => {
			if (item.paymentTypeValue !== "Self Pay") {
				viewData.planList?.push(item.planName as string);
			}
		});
		viewData.patientDocuments = Array.isArray(httpData.patientDocuments)
			? httpData.patientDocuments.map(items => PatientDocumentViewModel.mapFromHttpModel(items))
			: [];
		viewData.branchEmployee = httpData?.branchEmployee;
		viewData.isConcealPatient = !!httpData?.isConcealPatient;
		viewData.latestVisitNo = "";
		if (httpData?.addresses?.length) {
			viewData.address = httpData.addresses.map(item => AddressViewModel.mapFromHttpModel(item));
		}
		viewData.relativeDetails = Array.isArray(httpData.patientRelations)
			? httpData.patientRelations.map(item => RelativeContactPersonViewModel.mapFromHttpModel(item))
			: [];
		if (httpData.patientPersonDetail) {
			const personInfo = Person.mapFromPersonDetail(httpData.patientPersonDetail, httpData.deceasedOn);
			viewData = { ...personInfo, ...viewData };
			const {
				citizenId,
				passport,
				nonThaiId,
				profilePicDocIdUlid,
				isBirthdayUnknown,
				dod,
				ethnicity,
				maritalStatus,
				email,
				mobileCountryCode,
				mobile,
				nationality,
				dob,
				gender,
				religion,
				bloodGroup,
				rhFactor,
				dodTime,
				dobTime,
				generalAppearance,
				employerInformation,
				typesOfEmployers,
				registeredUnit
			} = httpData.patientPersonDetail;
			viewData.title = personInfo?.personTitle?.label;
			viewData.titleId = personInfo?.personTitle?.idInt;
			viewData.citizenId = citizenId;
			viewData.passport = passport;
			viewData.nonThaiId = nonThaiId;
			viewData.profilePicDocIdUlid = profilePicDocIdUlid;
			viewData.isBirthdayUnknown = isBirthdayUnknown;
			viewData.dod = dod;
			if (ethnicity) {
				viewData.ethnicityValue = ethnicity.label;
				viewData.ethnicityId = ethnicity.idInt;
			}
			if (maritalStatus) {
				viewData.maritalStatusValue = maritalStatus.label;
				viewData.maritalStatusId = maritalStatus.idInt;
			}
			viewData.email = email;
			viewData.mobileCountryCode = mobileCountryCode;
			viewData.mobile = mobile;
			viewData.citizenId = citizenId;
			viewData.isDeleting = false;
			viewData.nonThaiId = nonThaiId;
			viewData.dob = dob || "";
			viewData.dobTime = dobTime
				? convertTo24Hour(
						formatDateTime(concatDateTime((dob as string) || getCurrentDateTime(), dobTime as string), "HH:mm")
				  )
				: "";
			viewData.deathTime = dodTime || "";
			viewData.generalAppearance = generalAppearance;
			viewData.employerInformation = employerInformation;
			viewData.typesOfEmployers = typesOfEmployers;
			viewData.registeredUnit = registeredUnit;
			if (nationality) {
				viewData.nationalityId = nationality.idInt;
				viewData.nationalityValue = nationality.label;
			}
			if (gender) {
				viewData.genderId = gender.idInt;
				viewData.gender = gender.label;
			}
			if (religion) {
				viewData.religionId = religion.idInt;
				viewData.religionValue = religion.label;
			}
			if (bloodGroup) {
				viewData.bloodGroupId = bloodGroup.idInt;
				viewData.bloodGroupValue = bloodGroup.label;
			}
			if (rhFactor) {
				viewData.rhFactorId = rhFactor.idInt;
				viewData.rhFactorValue = rhFactor.label;
			}
			if (httpData.employeePosition) {
				viewData.employeePosition = httpData.employeePosition;
			}
		}
		viewData.paymentType = [];
		viewData.paymentTypeChips =
			viewData.patientPaymentMethods &&
			viewData.patientPaymentMethods.reduce((acc, type) => {
				const insuranceInfo =
					type.paymentTypeValue === PaymentTypeEnum.INSURANCE ? type.patientMedBenefitInsurance : null;
				const companyContractInfo =
					type.paymentTypeValue === PaymentTypeEnum.CORPORATE_COMPANY_CONTRACT
						? type.patientMedBenefitCompanyContract
						: null;
				const governmentContractInfo =
					type.paymentTypeValue === PaymentTypeEnum.GOVERNMENT_MANAGEMENT ? type.patientMedBenefitGovernment : null;
				const selfPay = type.paymentTypeValue === PaymentTypeEnum.SELF_PAY;

				const id = selfPay
					? (type.idUlid as string)
					: insuranceInfo?.planId ?? companyContractInfo?.companyPlanId ?? governmentContractInfo?.planId ?? "";
				const value = type.paymentMethodShortCode;

				const isExisting = acc.some(
					(obj: any) => obj.value === value && type.paymentTypeValue !== PaymentTypeEnum.INSURANCE
				);
				return isExisting ? acc : [...acc, { id, value }];
			}, [] as IChipSet[]);
		viewData.paymentPlanChips =
			viewData.patientPaymentMethods &&
			viewData.patientPaymentMethods.reduce((acc, type) => {
				const insuranceInfo =
					type.paymentTypeValue === PaymentTypeEnum.INSURANCE ? type.patientMedBenefitInsurance : null;
				const companyContractInfo =
					type.paymentTypeValue === PaymentTypeEnum.CORPORATE_COMPANY_CONTRACT
						? type.patientMedBenefitCompanyContract
						: null;
				const governmentContractInfo =
					type.paymentTypeValue === PaymentTypeEnum.GOVERNMENT_MANAGEMENT ? type.patientMedBenefitGovernment : null;
				const selfPay = type.paymentTypeValue === PaymentTypeEnum.SELF_PAY;

				const id = selfPay
					? (type.idUlid as string)
					: insuranceInfo?.planId ?? companyContractInfo?.companyPlanId ?? governmentContractInfo?.planId ?? "";
				const value = selfPay
					? PaymentTypeEnum.SELF_PAY_SHORT_CODE
					: insuranceInfo?.planName ??
					  companyContractInfo?.companyPlanName ??
					  governmentContractInfo?.planName ??
					  undefined;

				if (!value) {
					return acc;
				}

				const isExisting = acc.some(
					(obj: any) => obj.value === value && type.paymentTypeValue !== PaymentTypeEnum.INSURANCE
				);

				return isExisting ? acc : [...acc, { id, value }];
			}, [] as IChipSet[]);
		if (httpData?.mergePatientRefs?.length) {
			viewData.mergePatientUpdatedBy = Person.mapFromPersonDetail(
				httpData.mergePatientRefs[0].recordedBy.personDetail as IPersonDetail,
				httpData.deceasedOn
			);
			viewData.mergePatientUpdatedAt = formatDateTime(httpData.mergePatientRefs[0].recordedAt, "DD-MM-YYYY, HH:mm");
		}
		viewData.dob = httpData.patientPersonDetail.dob;
		viewData.profileLevelPatientData =
			httpData.profileLevelPatientData &&
			ProfileLevelPatientDataViewModel.mapFromHttpModel(httpData.profileLevelPatientData);
		viewData.hasAllergy = httpData.hasAllergy;
		viewData.isAllergyNotKnown = isNullOrUndefined(httpData?.hasAllergy);
		viewData.hasChronicDisease = httpData.hasChronicDisease;
		viewData.isPregnant = httpData.isPregnant;
		viewData.patientHealthStatus = {
			hasAllergyAsked: isNullOrUndefined(viewData.hasAllergy),
			hasChronicDiseaseAsked: isNullOrUndefined(viewData.hasChronicDisease),
			isPregnantAsked: isNullOrUndefined(viewData.isPregnant)
		};
		viewData.createdAt = httpData.registeredOn;
		viewData.recordVersion = httpData?.recordVersion;
		viewData.phoneNumberWithCountryCode =
			viewData.mobile && viewData.mobileCountryCode ? `${viewData.mobileCountryCode} ${viewData.mobile}` : "";
		viewData.updatedBy = httpData.updatedBy;
		viewData.updatedAt = httpData?.updatedAt;

		viewData.patientFullName = httpData?.patientPersonDetail.firstName
			? getFullName(
					"",
					httpData?.patientPersonDetail?.firstName,
					httpData?.patientPersonDetail?.middleName,
					httpData?.patientPersonDetail?.lastName
			  )
			: "";
		viewData.patientFullName = viewData.patientFullName.length
			? viewData.patientFullName
			: httpData?.patientPersonDetail?.firstName_th
			? getFullName(
					"",
					httpData?.patientPersonDetail?.firstName_th,
					httpData?.patientPersonDetail?.middleName_th,
					httpData?.patientPersonDetail?.lastName_th
			  )
			: "";
		viewData.patientFullNameTH = getFullName(
			"",
			httpData?.patientPersonDetail?.firstName_th,
			httpData?.patientPersonDetail?.middleName_th,
			httpData?.patientPersonDetail?.lastName_th
		);
		viewData.patientFullNameEN = getFullName(
			"",
			httpData?.patientPersonDetail?.firstName,
			httpData?.patientPersonDetail?.middleName,
			httpData?.patientPersonDetail?.lastName
		);

		viewData.patientVisitIdUlid = httpData.patientVisitIdUlid;
		viewData.patientVisit = httpData.patientVisit;
		viewData.patientRegistrationStatus = httpData.patientRegistrationStatus;
		viewData.msoIdUlid = httpData.msoIdUlid;
		viewData.deceasedOn = httpData.deceasedOn;
		viewData.tempHn = httpData.tempHn;

		return viewData;
	}
}

export class ProfileLevelPatientDataViewModel {
	allergiesChips: IChipSet[] = [];
	allergyCount: number;
	chronicDiseaseCount: number;
	chronicDiseasesChip: IChipSet[] = [];
	isPregnant: boolean | null;

	static mapFromHttpModel(httpData: IProfileLevelPatientData) {
		const viewData = new ProfileLevelPatientDataViewModel();
		if (httpData.allergies?.length) {
			// httpData.allergies.forEach(item =>
			// 	viewData.allergiesChips.push({ id: item.idInt, value: item.title } as IChipSet)
			// );
			viewData.allergiesChips.push({ id: 1, value: httpData.allergies?.length });
		}
		viewData.allergyCount = httpData.allergyCount;
		viewData.chronicDiseaseCount = httpData.chronicDiseaseCount;
		if (httpData.chronicDiseases?.length) {
			httpData.chronicDiseases.forEach(item =>
				viewData.chronicDiseasesChip.push({
					id: item.idInt,
					value: item.title
				} as IChipSet)
			);
		}
		viewData.isPregnant = httpData.isPregnant || false;
		return viewData;
	}
}

export class PatientDocumentViewModel extends ProgressStatus {
	idUlid: string;
	documentName: string;
	evidenceId: number;
	evidenceValue: string;
	imageUrl: string;
	swiperImages: Array<SwiperItemViewModel>;
	documents: Array<IAttachment>;
	recordedVersion: number;
	updatedBy: IRecordedBy;
	updatedAt: string;

	static mapFromHttpModel(httpData: IPatientDocument) {
		const viewData = new PatientDocumentViewModel();
		viewData.idUlid = httpData.idUlid;
		viewData.documentName = httpData.title;
		viewData.evidenceId = httpData.patientDocumentDetailType.idInt;
		viewData.evidenceValue = httpData.patientDocumentDetailType.label;
		viewData.imageUrl = "";
		viewData.documents = Array.isArray(httpData.attachments) ? httpData.attachments : [];
		viewData.recordedVersion = httpData.recordVersion;
		viewData.updatedBy = httpData.updatedBy;
		viewData.updatedAt = httpData.updatedAt;
		if (httpData.attachments) {
			viewData.swiperImages = httpData.attachments.map(doc => SwiperItemViewModel.mapFromHttpModel(doc));
		}
		return viewData;
	}
}

export class PatientContactDetailViewModel {
	email: string;
	contactNumbers: PatientContactNumbersViewModel[] = [];

	static mapFromHttpModel(httpData: IPatientContactDetails): PatientContactDetailViewModel {
		const viewModel = new PatientContactDetailViewModel();

		viewModel.email = httpData?.email;
		viewModel.contactNumbers =
			httpData?.contactNumbers?.map(number => PatientContactNumbersViewModel.mapFromHttpModel(number)) ?? [];

		return viewModel;
	}
}

export class PatientContactNumbersViewModel {
	id?: number;
	idInt: number;
	personDetailIdUlid: string;
	personContactGroupIdUlid: any;
	countryCode: string;
	phoneNumber: string;
	phoneWithCountryCode: string | null;
	phoneType: IMasterData | any;
	contactType: IMasterData;
	phoneExtension: any;
	isActive: boolean;
	isPriorityContact: boolean;
	recordVersion: number;
	updatedBy: any;
	updatedAt: string;

	static mapFromHttpModel(httpData: IPatientContactNumbers): PatientContactNumbersViewModel {
		const viewModel = new PatientContactNumbersViewModel();

		viewModel.idInt = httpData.idInt;
		viewModel.personDetailIdUlid = httpData.personDetailIdUlid;
		viewModel.personContactGroupIdUlid = httpData.personContactGroupIdUlid;
		viewModel.countryCode = httpData.countryCode;
		viewModel.phoneNumber = httpData.phoneNumber;
		viewModel.phoneType = httpData.phoneType;
		viewModel.phoneWithCountryCode =
			viewModel.phoneNumber && viewModel.countryCode ? `${viewModel.countryCode} ${viewModel.phoneNumber}` : null;
		viewModel.contactType = httpData.contactType;
		viewModel.phoneExtension = httpData.phoneExtension;
		viewModel.isActive = httpData.isActive;
		viewModel.isPriorityContact = httpData.isPriorityContact;
		viewModel.recordVersion = httpData.recordVersion;
		viewModel.updatedBy = httpData.updatedBy;
		viewModel.updatedAt = httpData.updatedAt;

		return viewModel;
	}
}

export class PatientMedBenefitViewModel extends ConcurrencyRequest {
	idUlid: string | null;
	paymentTypeId: number | null;
	paymentTypeValue: string | null;
	paymentTypeLocalValue: string | null;
	parentPpmIdUlid: string | null;
	coverageAmount: number | null;
	patientPaymentMethodIdUlid: string | null;
	orgPaymentMethodIdUlid: string | null;
	paymentTypeViewModel: PatientMedBenefitInsuranceViewModel | PatientMedBenefitCompanyContractViewModel;
	note: string | null;
	isSelectedForVisit: boolean | null;
	selfPayPaymentModes: SelfPayModesViewModel[];
	isActive?: boolean | null;
	attachmentIdUlid: Array<IAttachment>;
	paymentMethodShortCode: string;
	// attachmentIdUlid: Array<IAttachment>;
	documents: Array<IAttachment>;
	images: Array<SwiperItemViewModel>;
	patientMedBenefitInsurance: PatientMedBenefitInsuranceViewModel;
	patientMedBenefitCompanyContract: PatientMedBenefitCompanyContractViewModel;
	patientMedBenefitGovernment: PatientMedBenefitGovermentViewModel;
	isHidden: boolean;
	mainEditIndex: number;
	patientIdUlid?: string;
	paymentPriority?: number;
	planName?: string;
	paymentTypeExpireMessage?: string;
	payerTypeLink: string;

	static mapFromHttpModel(httpData: IPatientPaymentMethod, patientIdUlid?: string) {
		const viewData = new PatientMedBenefitViewModel();
		viewData.idUlid = httpData.idUlid;
		viewData.orgPaymentMethodIdUlid = httpData.orgPaymentMethodIdUlid;
		viewData.isHidden = false;
		viewData.patientIdUlid = patientIdUlid;
		viewData.parentPpmIdUlid = httpData.parentPpmIdUlid;
		viewData.paymentMethodShortCode = httpData.paymentMethodShortCode;
		viewData.paymentPriority = httpData.paymentPriority;
		viewData.paymentTypeExpireMessage = httpData.paymentTypeExpireMessage;
		if (httpData.paymentMethod.label === PaymentTypeEnum.SELF_PAY) {
			viewData.paymentTypeId = httpData.paymentMethod.idInt;
			viewData.paymentTypeValue = httpData.paymentMethod.label;
			viewData.paymentTypeLocalValue = httpData.paymentMethod.thaiLabel;
			viewData.patientPaymentMethodIdUlid = httpData.idUlid;
			viewData.isSelectedForVisit = true;
			viewData.selfPayPaymentModes = isArray(httpData.selfPayPaymentModes)
				? httpData.selfPayPaymentModes.map(item => SelfPayModesViewModel.mapFromHttpModel(item))
				: [];

			return viewData;
		}
		viewData.isActive = httpData.isActive || false;
		viewData.paymentTypeId = httpData.paymentMethod.idInt;
		viewData.paymentTypeValue = httpData.paymentMethod.label;
		viewData.coverageAmount = httpData.coverageAmount;
		viewData.note = httpData.note;
		viewData.isSelectedForVisit = httpData.isSelectedForVisit || false;
		viewData.documents = Array.isArray(httpData.documents) ? httpData.documents : [];
		if (httpData.documents) {
			viewData.images = httpData.documents.map(doc => SwiperItemViewModel.mapFromHttpModel(doc));
		}

		if (httpData.paymentMethod.label === PaymentTypeEnum.INSURANCE) {
			if (!httpData.insurance) {
				return viewData;
			}
			const insuranceData = PatientMedBenefitInsuranceViewModel.mapFromHttpModel(httpData);
			viewData.patientMedBenefitInsurance = insuranceData;
			viewData.planName = insuranceData.planName as string;
			viewData.paymentTypeViewModel = insuranceData;
		} else if (httpData.paymentMethod.label === PaymentTypeEnum.CORPORATE_COMPANY_CONTRACT) {
			if (!httpData.companyContract) {
				return viewData;
			}
			const contractData = PatientMedBenefitCompanyContractViewModel.mapFromHttpModel(httpData);
			viewData.paymentTypeViewModel = contractData;
			viewData.planName = contractData.companyPlanName as string;
			viewData.patientMedBenefitCompanyContract = contractData;
			viewData.isSelectedForVisit = contractData.isSelectedForVisit || false;
		} else if (httpData.paymentMethod.label === PaymentTypeEnum.GOVERNMENT_MANAGEMENT) {
			if (!httpData.government) {
				return viewData;
			}
			const contractData: any = PatientMedBenefitGovermentViewModel.mapFromHttpModel(httpData);
			viewData.paymentTypeViewModel = contractData;
			viewData.planName = contractData.planName as string;
			viewData.patientMedBenefitGovernment = contractData;
			viewData.isSelectedForVisit = contractData.isSelectedForVisit || false;
			viewData.payerTypeLink = httpData.payerTypeLink;
		}
		return viewData;
	}
}

export class SelfPayModesViewModel extends ConcurrencyRequest {
	idUlid: string;
	patientPaymentMethodIdUlid: string;
	paymentModeId: number;
	paymentModeLabel: string;
	cardsData: CardDetailViewModel[];
	walletBalance: string;
	walletIdUlid: string;
	isDefault: boolean;
	isActive: boolean;

	static mapFromHttpModel(httpData: ISelfPayMode): SelfPayModesViewModel {
		const viewData = new SelfPayModesViewModel();
		viewData.idUlid = httpData.idUlid;
		viewData.patientPaymentMethodIdUlid = httpData.patientPaymentMethodIdUlid;
		viewData.paymentModeId = httpData.paymentMode.idInt;
		viewData.paymentModeLabel = httpData.paymentMode.label;
		viewData.cardsData = isArray(httpData.cards)
			? httpData.cards.map(item => CardDetailViewModel.mapFromHttpModel(item))
			: [];
		if (httpData?.wallet) {
			viewData.walletBalance = httpData.wallet.balance;
			viewData.walletIdUlid = httpData.walletIdUlid;
		}
		viewData.isDefault = httpData.isDefault;
		viewData.isActive = httpData.isActive;
		viewData.recordVersion = httpData.recordVersion;
		viewData.updatedAt = httpData.updatedAt;
		viewData.updatedBy = httpData.updatedBy;
		return viewData;
	}
}

export class CardDetailViewModel extends ConcurrencyRequest {
	idInt: number;
	ppmSelfPayIdUlid: string;
	cardNumber: string;
	cardValidFrom: string;
	cardValidTo: string;
	cvv: string;

	static mapFromHttpModel(httpData: ICardDetail): CardDetailViewModel {
		const viewData = new CardDetailViewModel();
		viewData.idInt = httpData.idInt;
		viewData.ppmSelfPayIdUlid = httpData.ppmSelfPayIdUlid;
		viewData.cardNumber = httpData.cardNumber;
		viewData.cardValidFrom = httpData.cardValidFrom;
		viewData.cardValidTo = httpData.cardValidTo;
		viewData.cvv = httpData.cvv;
		return viewData;
	}
}

export class PatientMedBenefitInsuranceViewModel extends ConcurrencyRequest {
	insuranceCompanyId: string | null;
	insuranceCompanyName: string | null;
	contractId: string | null;
	contractName: string | null;
	coverageAmount: number | null;
	planId: string | null;
	planName: string | null;
	planNameTh: string | null;
	planShortCode: string | null;
	selectedOnVisit: boolean;
	isSelectedForVisit: boolean;
	validityStartDate: string | null;
	validityEndDate: string | null;
	patientPaymentMethodIdUlid: string | null;
	document: Array<IAttachment> = [];
	images: Array<SwiperItemViewModel> = [];
	note: string | null;

	static mapFromHttpModel(httpData: IPatientPaymentMethod) {
		const viewData = new PatientMedBenefitInsuranceViewModel();
		viewData.insuranceCompanyId = httpData.insurance.masPlan?.masInformation.company_id;
		viewData.patientPaymentMethodIdUlid = httpData.insurance.patientPaymentMethodIdUlid;
		viewData.insuranceCompanyName = httpData.insurance.masPlan?.masInformation.company_name;
		viewData.contractId = httpData.insurance.orgPlan?.orgContractIdUlid;
		viewData.contractName = httpData.insurance.orgPlan?.orgContract?.title;
		viewData.planId = httpData.insurance.masPlan?.id;
		viewData.planName = httpData.insurance.masPlan?.plan_name;
		viewData.planNameTh = httpData.insurance.masPlan?.plan_name_local;
		viewData.planShortCode = httpData.insurance?.orgPlan?.planShortCode;
		viewData.selectedOnVisit = httpData.isSelectedForVisit ?? false;
		viewData.isSelectedForVisit = httpData.isSelectedForVisit ?? false;
		viewData.validityStartDate = httpData.insurance.validFrom as string;
		viewData.validityEndDate = httpData.insurance.validTo as string;
		viewData.coverageAmount = httpData.coverageAmount;
		viewData.note = httpData.note;
		viewData.document = Array.isArray(httpData.documents) ? httpData.documents : [];
		viewData.images = httpData.documents
			? httpData.documents.map(doc => SwiperItemViewModel.mapFromHttpModel(doc))
			: [];
		return viewData;
	}
}

export class PatientMedBenefitCompanyContractViewModel extends ConcurrencyRequest {
	companyId: string | null;
	companyName: string | null;
	companyPlanId: string | null;
	companyPlanName: string | null;
	complanyPlanNameTh: string | null;
	planShortCode: string | null;
	isSelectedForVisit: boolean;
	coverageAmount: number | null;
	employeeId: string | null;
	validityStartDate: string | null;
	validityEndDate: string | null;
	patientPaymentMethodIdUlid: string | null;
	document: Array<IAttachment> = [];
	images: Array<SwiperItemViewModel> = [];
	note: string | null;

	static mapFromHttpModel(httpData: IPatientPaymentMethod) {
		const viewData = new PatientMedBenefitCompanyContractViewModel();
		viewData.companyId = httpData.companyContract.masPlan?.masInformation.company_id;
		viewData.companyName = httpData.companyContract.masPlan?.masInformation.company_name;
		viewData.patientPaymentMethodIdUlid = httpData.companyContract?.patientPaymentMethodIdUlid;
		viewData.companyPlanId = httpData.companyContract?.masPlan?.id;
		viewData.coverageAmount = httpData.coverageAmount;
		viewData.companyPlanName = httpData.companyContract?.masPlan?.plan_name;
		viewData.complanyPlanNameTh = httpData.companyContract?.masPlan?.plan_name_local;
		viewData.planShortCode = httpData.companyContract?.orgPlan?.planShortCode;
		viewData.isSelectedForVisit = httpData.isSelectedForVisit ?? false;
		viewData.employeeId = httpData.companyContract?.employeeId as string;
		viewData.validityStartDate = httpData.companyContract?.validFrom;
		viewData.validityEndDate = httpData.companyContract?.validTo;
		viewData.note = httpData.note;
		viewData.document = Array.isArray(httpData.documents) ? httpData.documents : [];
		viewData.images = httpData.documents
			? httpData.documents.map(doc => SwiperItemViewModel.mapFromHttpModel(doc))
			: [];
		return viewData;
	}
}

export class PatientMedBenefitGovermentViewModel extends ConcurrencyRequest {
	governmentId: string | null;
	governmentName: string | null;
	planId: string | null;
	planName: string | null;
	planNameTh: string | null;
	planShortCode: string | null;
	isSelectedForVisit: boolean;
	patientPaymentMethodIdUlid: string | null;
	document: Array<IAttachment> = [];
	images: Array<SwiperItemViewModel> = [];
	note: string | null;
	payerTypeLink: string | null;

	static mapFromHttpModel(httpData: IPatientPaymentMethod) {
		const viewData = new PatientMedBenefitGovermentViewModel();
		viewData.governmentId = httpData.government.masPlan?.masInformation.company_id;
		viewData.governmentName = httpData.government.masPlan?.masInformation.company_name;
		viewData.patientPaymentMethodIdUlid = httpData.government?.patientPaymentMethodIdUlid;
		viewData.planId = httpData.government?.masPlan?.id;
		viewData.planName = httpData.government?.masPlan?.plan_name;
		viewData.planNameTh = httpData.government?.masPlan?.plan_name_local;
		viewData.planShortCode = httpData.government?.orgPlan?.planShortCode;
		viewData.isSelectedForVisit = httpData.isSelectedForVisit ?? false;
		viewData.note = httpData.note;
		viewData.document = Array.isArray(httpData.documents) ? httpData.documents : [];
		viewData.images = httpData.documents
			? httpData.documents.map(doc => SwiperItemViewModel.mapFromHttpModel(doc))
			: [];
		viewData.payerTypeLink = httpData.government?.masPlan?.masInformation.payer_Type_Link;
		return viewData;
	}
}

export class MergePatientModel extends Person {
	patientId: string;
	dob: string;
	profilePicDocIdUlid: string;
	dod: string;
	dobTime: string;
	nationalityId: number;
	nationalityValue: string;
	genderId: number;
	gender: string;
	title: string;
	titleId: number;
	phoneNumberWithCountryCode: string;
	hasMerged: boolean;
	logs: IChangedData[];
	changedKeys?: string[]; // used in merge patient
	recordVersion?: number;

	static mapFromHttpModel(httpData: IPatient, logs?: IChangedData[]) {
		let viewData = new MergePatientModel();
		viewData.patientId = httpData.id;
		viewData.idUlid = httpData.idUlid;
		if (httpData.patientPersonDetail) {
			const personInfo = Person.mapFromPersonDetail(httpData?.patientPersonDetail, httpData.deceasedOn);
			viewData = { ...personInfo, ...viewData };
			const { citizenId, passport, nonThaiId, profilePicDocIdUlid, nationality, dob, gender, dobTime } =
				httpData?.patientPersonDetail;
			viewData.title = personInfo?.personTitle?.label;
			viewData.titleId = personInfo?.personTitle?.idInt;
			viewData.citizenId = citizenId;
			viewData.passport = passport;
			viewData.nonThaiId = nonThaiId;
			viewData.profilePicDocIdUlid = profilePicDocIdUlid;
			viewData.citizenId = citizenId;
			viewData.nonThaiId = nonThaiId;
			viewData.dob = dob;
			viewData.dobTime = dobTime
				? convertTo24Hour(
						formatDateTime(concatDateTime((dob as string) || getCurrentDateTime(), dobTime as string), "HH:mm")
				  )
				: "";
			if (nationality) {
				viewData.nationalityId = nationality.idInt;
				viewData.nationalityValue = nationality.label;
			}
			if (gender) {
				viewData.genderId = gender.idInt;
				viewData.gender = gender.label;
			}
		}
		if (logs?.length) {
			viewData.logs = logs;
		}
		return viewData;
	}
}

export class PatientPregnancyDetailViewModel {
	symptoms: IChipSet[];
	gestationalAge: string;
	youngestChildAge: string;

	static mapFromHttpModel(httpData: IPatientPregnancyDetail): PatientPregnancyDetailViewModel {
		const viewData = new PatientPregnancyDetailViewModel();
		viewData.symptoms = Array.isArray(httpData.symptoms)
			? httpData.symptoms.map(s => ({
					id: s.idInt,
					value: s.label
			  }))
			: [];
		viewData.gestationalAge = httpData.gestationalAge;
		viewData.youngestChildAge = httpData.youngestChildAge;
		return viewData;
	}
}
