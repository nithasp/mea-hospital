import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

export interface IInsuranceCcCompanies {
	idUlid: string;
	id: string;
	logoDocIdUlid: string;
	logoPath: string;
	title: string;
	note: string;
	taxId: string;
	type: IMasterData;
	startDate: string;
	website: string;
	socialMediaId: string;
	category: IMasterData;
	email: string;
	phone: string;
	recordVersion: number;
	userAgent: string;
	organizationAddress: string;
	contactPerson: string;
}

export interface IInsuranceCcPlans {
	idUlid: string;
	title: string;
	title_th: string | null;
	description: string;
	planShortCode: string;
	selectedOnVisit: boolean;
	orgPlanType: number;
	orgContractIdUlid: string;
	organizationIdUlid: string;
	orgContract: IInsuranceContract;
	organization: IInsuranceCcCompanies;
	note: string;
	validFrom: string;
	validTo: string;
}

export interface IInsuranceContract {
	idUlid: string;
	title: string;
	organizationIdUlid: string;
	msoIdUlid: string;
	note: string;
	startDate: string;
	endDate: string;
	approvedBy: string;
	approvedByStaff: string;
	approvedDateTime: string;
}

export interface IPaymentTypes {
	idUlid: string;
	organizationIdUlid: string;
	title: string;
	paymentMethod: IMasterData;
	isActive: boolean;
}

export interface IPaymentTypeExpire {
	parentPpmIdUlid: string;
	message: string;
}

export interface IBillingCode {
	idUlid: string;
	title: string;
	percentAdd: number;
	isActive: boolean;
}

export interface IPatientPaymentMethod extends IConcurrencyRequest {
	idUlid: string;
	orgPaymentMethodIdUlid: string;
	patientIdUlid: string;
	parentPpmIdUlid: string;
	paymentMethodShortCode: string;
	paymentMethod: IMasterData;
	selfPayPaymentModes: ISelfPayMode[];
	coverageAmount: number;
	insurance: ICompanyContractAndInsurance;
	companyContract: ICompanyContractAndInsurance;
	government: ICompanyContractAndInsurance ;
	description: string;
	documents: Array<IAttachment>;
	note: string;
	isActive?: boolean;
	isSelectedForVisit?: boolean;
	paymentPriority?: number;
	paymentTypeExpireMessage?: string;
	updatedBy: IRecordedBy;
  payerTypeLink: string;
}

export interface ISelfPayMode {
	idUlid: string;
	patientPaymentMethodIdUlid: string;
	paymentMode: IMasterData;
	cards: ICardDetail[];
	isDefault: boolean;
	isActive: boolean;
	recordVersion: number;
	wallet: IWalletDetail;
	walletIdUlid: string;
	updatedBy: IRecordedBy;
	updatedAt: string;
}

export interface IWalletDetail {
	idUlid: string;
	patientIdUlid: string;
	balance: string;
	recordVersion: number;
	updatedBy: any;
	updatedAt: string;
}

export interface ICardDetail {
	idInt: number;
	ppmSelfPayIdUlid: string;
	cardNumber: string;
	cardValidFrom: string;
	cardValidTo: string;
	cvv: string;
	recordVersion: number;
	updatedBy: IRecordedBy;
	updatedAt: string;
}

export interface ICompanyContractAndInsurance extends IConcurrencyRequest {
	idInt: number;
	organizationIdUlid: string;
	employeeId: string | number;
	updatedBy: IRecordedBy;
	orgPlanIdUlid: string;
	orgPlan: IInsuranceCcPlans;
	patientPaymentMethodIdUlid: string;
	validFrom: string;
	validTo: string;
	masPlan:any;
}
